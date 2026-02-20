import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileJson, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { z } from "zod";
import { sanitizeError } from "@/lib/sanitize-error";

// Validation schemas
const httpsUrlSchema = z.string().url().refine(url => url.startsWith('https://'), {
  message: "URL must use HTTPS protocol"
});

const countrySchema = z.object({
  name: z.string().min(2).max(100),
  iso2: z.string().length(2).toUpperCase(),
  flag_url: httpsUrlSchema,
  region: z.string().min(2).max(50),
  program_status: z.enum(["active", "paused", "closed", "not_available"]).optional(),
  primary_city: z.string().min(2).max(100).optional(),
});

const programSchema = z.object({
  program_name: z.string().min(3).max(200),
  program_type: z.string().min(2).max(100),
  duration_months_min: z.number().int().positive().max(120),
  duration_months_max: z.number().int().positive().max(120),
  renewal_available: z.boolean().optional(),
  family_allowed: z.boolean().optional(),
  dependant_rules: z.string().max(1000).optional(),
  official_portal_url: httpsUrlSchema,
  application_fee_currency: z.string().length(3), // ISO 4217
  application_fee_amount_min: z.number().min(0).max(1000000),
  application_fee_amount_max: z.number().min(0).max(1000000),
  processing_days_min: z.number().int().min(1).max(365),
  processing_days_max: z.number().int().min(1).max(365),
  notes: z.string().max(2000).optional(),
});

const eligibilitySchema = z.object({
  income_min_amount: z.union([z.string(), z.number()]).transform(val => String(val)),
  income_min_currency: z.string().length(3).optional(),
  employment_types_allowed: z.array(z.string().max(100)).optional(),
  insurance_required: z.boolean().optional(),
  police_clearance_required: z.boolean().optional(),
  medical_required: z.boolean().optional(),
  education_required: z.boolean().optional(),
  age_min: z.number().int().min(0).max(150).optional(),
  age_max: z.number().int().min(0).max(150).optional(),
  locale_notes_for_pk_in_bd: z.string().max(1000).optional(),
});

const documentSchema = z.object({
  name: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  required: z.boolean().optional(),
  sample_url: z.union([httpsUrlSchema, z.literal("")]).optional(),
});

const stepSchema = z.object({
  step_no: z.number().int().min(1).max(100),
  title: z.string().min(3).max(200),
  description: z.string().max(2000).optional(),
  external_link: z.union([httpsUrlSchema, z.literal("")]).optional(),
});

const costOfLivingItemSchema = z.object({
  city: z.string().min(2).max(100),
  rent_1br_usd: z.number().int().min(0).max(100000).optional(),
  groceries_usd: z.number().int().min(0).max(10000).optional(),
  transport_usd: z.number().int().min(0).max(10000).optional(),
  internet_usd: z.number().int().min(0).max(1000).optional(),
  healthcare_usd: z.number().int().min(0).max(10000).optional(),
  lifestyle_index_0_100: z.number().int().min(0).max(100).optional(),
  source_url: z.union([httpsUrlSchema, z.literal("")]).optional(),
});

const taxInfoSchema = z.object({
  foreign_income_tax_treatment: z.string().max(500).optional(),
  residency_rules: z.string().max(2000).optional(),
  double_tax_treaties_notes: z.string().max(1000).optional(),
  local_tax_notes: z.string().max(1000).optional(),
  official_tax_link: z.union([httpsUrlSchema, z.literal("")]).optional(),
});

const faqSchema = z.object({
  question: z.string().min(5).max(500),
  answer: z.string().min(5).max(2000),
});

const verificationSchema = z.object({
  status: z.enum(["verified", "pending", "needs_review"]),
  verifier_notes: z.string().max(1000).optional(),
  source_url_primary: z.union([httpsUrlSchema, z.literal("")]).optional(),
  source_url_secondary: z.union([httpsUrlSchema, z.literal("")]).optional(),
});

const countryBundleSchema = z.object({
  country: countrySchema,
  program: programSchema,
  eligibility: eligibilitySchema,
  documents: z.array(documentSchema).min(1).max(50),
  application_steps: z.array(stepSchema).min(1).max(50),
  tax_info: taxInfoSchema.optional(),
  cost_of_living: z.array(costOfLivingItemSchema).optional(),
  faqs: z.array(faqSchema).optional(),
  verification: verificationSchema.optional(),
});

interface CountryBundle {
  country: {
    name: string;
    iso2: string;
    flag_url: string;
    region: string;
    program_status: string;
    primary_city: string;
  };
  program: any;
  eligibility: any;
  documents: any[];
  application_steps: any[];
  tax_info: any;
  cost_of_living: any[];
  faqs: any[];
  verification: any;
}

const BulkImportManager = () => {
  const [jsonlInput, setJsonlInput] = useState("");
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [importStats, setImportStats] = useState({ success: 0, failed: 0, total: 0 });
  const { toast } = useToast();

  const parseJSONL = (text: string): CountryBundle[] => {
    const lines = text.trim().split('\n');
    const bundles: CountryBundle[] = [];
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      if (!trimmed) return;
      
      try {
        const parsed = JSON.parse(trimmed);
        const validated = countryBundleSchema.parse(parsed);
        bundles.push(validated as CountryBundle);
      } catch (error) {
        if (error instanceof z.ZodError) {
          const errorMessages = error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
          throw new Error(`Validation error on line ${index + 1}: ${errorMessages}`);
        }
        throw new Error(`JSON parse error on line ${index + 1}: ${error}`);
      }
    });
    
    return bundles;
  };

  const importCountryBundle = async (bundle: CountryBundle) => {
    try {
      // 1. Insert country
      const { data: countryData, error: countryError } = await supabase
        .from("countries")
        .insert({
          name: bundle.country.name,
          iso2: bundle.country.iso2,
          flag: bundle.country.flag_url,
          region: bundle.country.region,
          program_status: bundle.country.program_status,
          primary_city: bundle.country.primary_city,
          slug: bundle.country.name.toLowerCase().replace(/\s+/g, '-')
        })
        .select()
        .single();

      if (countryError) throw countryError;
      const countryId = countryData.id;

      // 2. Insert visa program
      const { data: programData, error: programError } = await supabase
        .from("visa_programs")
        .insert({
          country_id: countryId,
          visa_name: bundle.program.program_name,
          visa_type: bundle.program.program_type,
          program_type: bundle.program.program_type,
          duration: `${bundle.program.duration_months_min}-${bundle.program.duration_months_max} months`,
          duration_months_min: bundle.program.duration_months_min,
          duration_months_max: bundle.program.duration_months_max,
          renewal: bundle.program.renewal_available,
          family_allowed: bundle.program.family_allowed,
          dependant_rules: bundle.program.dependant_rules,
          official_portal_url: bundle.program.official_portal_url,
          application_fee: `${bundle.program.application_fee_currency} ${bundle.program.application_fee_amount_min}-${bundle.program.application_fee_amount_max}`,
          application_fee_currency: bundle.program.application_fee_currency,
          application_fee_amount_min: bundle.program.application_fee_amount_min,
          application_fee_amount_max: bundle.program.application_fee_amount_max,
          processing_time: `${bundle.program.processing_days_min}-${bundle.program.processing_days_max} days`,
          processing_days_min: bundle.program.processing_days_min,
          processing_days_max: bundle.program.processing_days_max,
          notes: bundle.program.notes,
          overview: bundle.program.notes
        })
        .select()
        .single();

      if (programError) throw programError;
      const programId = programData.id;

      // 3. Insert eligibility
      if (bundle.eligibility) {
        const { error: eligibilityError } = await supabase
          .from("eligibility")
          .insert({
            program_id: programId,
            income_min_amount: bundle.eligibility.income_min_amount,
            income_min_currency: bundle.eligibility.income_min_currency,
            employment_types_allowed: bundle.eligibility.employment_types_allowed,
            remote_work_proof: bundle.eligibility.employment_types_allowed?.includes('freelancer'),
            insurance: bundle.eligibility.insurance_required,
            insurance_required: bundle.eligibility.insurance_required,
            police_clearance: bundle.eligibility.police_clearance_required,
            medical_required: bundle.eligibility.medical_required,
            education_required: bundle.eligibility.education_required,
            age_min: bundle.eligibility.age_min,
            age_max: bundle.eligibility.age_max,
            locale_notes_for_pk_in_bd: bundle.eligibility.locale_notes_for_pk_in_bd
          });

        if (eligibilityError) throw eligibilityError;
      }

      // 4. Insert documents
      if (bundle.documents && bundle.documents.length > 0) {
        const documentsToInsert = bundle.documents.map((doc, index) => ({
          program_id: programId,
          document_name: doc.name,
          description: doc.description,
          is_required: doc.required,
          sample_file_link: doc.sample_url,
          display_order: index + 1
        }));

        const { error: docsError } = await supabase
          .from("documents")
          .insert(documentsToInsert);

        if (docsError) throw docsError;
      }

      // 5. Insert application steps
      if (bundle.application_steps && bundle.application_steps.length > 0) {
        const stepsToInsert = bundle.application_steps.map((step) => ({
          program_id: programId,
          step_no: step.step_no,
          step_title: step.title,
          step_description: step.description,
          external_link: step.external_link
        }));

        const { error: stepsError } = await supabase
          .from("application_steps")
          .insert(stepsToInsert);

        if (stepsError) throw stepsError;
      }

      // 6. Insert tax info
      if (bundle.tax_info) {
        const { error: taxError } = await supabase
          .from("tax_rules")
          .insert({
            country_id: countryId,
            foreign_income_tax: bundle.tax_info.foreign_income_tax_treatment?.toLowerCase().includes('required') || false,
            tax_notes: bundle.tax_info.residency_rules,
            residency_rules: bundle.tax_info.residency_rules,
            double_tax_treaties_notes: bundle.tax_info.double_tax_treaties_notes,
            local_tax_notes: bundle.tax_info.local_tax_notes,
            official_tax_link: bundle.tax_info.official_tax_link
          });

        if (taxError) throw taxError;
      }

      // 7. Insert cost of living
      if (bundle.cost_of_living && bundle.cost_of_living.length > 0) {
        const colToInsert = bundle.cost_of_living.map((col) => ({
          country_id: countryId,
          city: col.city,
          rent_1br_usd: col.rent_1br_usd,
          groceries_usd: col.groceries_usd,
          transport_usd: col.transport_usd,
          internet_usd: col.internet_usd,
          healthcare_usd: col.healthcare_usd,
          lifestyle_index_0_100: col.lifestyle_index_0_100,
          lifestyle_score: col.lifestyle_index_0_100,
          weather_score: 75,
          safety_score: 80,
          source_url: col.source_url,
          last_verified_at: new Date().toISOString()
        }));

        const { error: colError } = await supabase
          .from("cost_of_living")
          .insert(colToInsert);

        if (colError) throw colError;
      }

      // 8. Insert FAQs
      if (bundle.faqs && bundle.faqs.length > 0) {
        const faqsToInsert = bundle.faqs.map((faq, index) => ({
          program_id: programId,
          question: faq.question,
          answer: faq.answer,
          display_order: index + 1
        }));

        const { error: faqsError } = await supabase
          .from("faqs")
          .insert(faqsToInsert);

        if (faqsError) throw faqsError;
      }

      // 9. Insert verification record
      if (bundle.verification) {
        const { error: verificationError } = await supabase
          .from("verification")
          .insert({
            table_name: 'countries',
            row_id: countryId,
            status: bundle.verification.status,
            verifier_notes: bundle.verification.verifier_notes,
            source_url_primary: bundle.verification.source_url_primary,
            source_url_secondary: bundle.verification.source_url_secondary,
            last_verified_at: new Date().toISOString()
          });

        if (verificationError) throw verificationError;
      }

      return { success: true, country: bundle.country.name };
    } catch (error: any) {
      return { success: false, country: bundle.country.name, error: error.message };
    }
  };

  const handleBulkImport = async () => {
    if (!jsonlInput.trim()) {
      toast({ title: "Please paste JSONL data", variant: "destructive" });
      return;
    }

    setIsImporting(true);
    setProgress(0);
    setImportStats({ success: 0, failed: 0, total: 0 });

    try {
      const bundles = parseJSONL(jsonlInput);
      setImportStats({ success: 0, failed: 0, total: bundles.length });

      const results = [];
      for (let i = 0; i < bundles.length; i++) {
        const result = await importCountryBundle(bundles[i]);
        results.push(result);
        
        setProgress(((i + 1) / bundles.length) * 100);
        setImportStats(prev => ({
          ...prev,
          success: prev.success + (result.success ? 1 : 0),
          failed: prev.failed + (result.success ? 0 : 1)
        }));
      }

      const failedCountries = results.filter(r => !r.success);
      
      if (failedCountries.length > 0) {
        toast({
          title: "Import completed with errors",
          description: `${results.filter(r => r.success).length} succeeded, ${failedCountries.length} failed`,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Bulk import completed successfully",
          description: `Successfully imported ${bundles.length} countries`
        });
        setJsonlInput("");
      }
    } catch (error: any) {
      toast({
        title: "Import failed",
        description: sanitizeError(error),
        variant: "destructive"
      });
    } finally {
      setIsImporting(false);
    }
  };

  const loadSampleData = async () => {
    try {
      const response = await fetch('/data/seed/40-countries.jsonl');
      const text = await response.text();
      setJsonlInput(text);
      toast({ title: "Sample data loaded" });
    } catch (error) {
      toast({
        title: "Could not load sample data",
        description: "Please paste your JSONL data manually",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            Bulk Import Countries (JSONL)
          </CardTitle>
          <CardDescription>
            Import multiple countries with complete visa data using JSONL format. All data is validated before import.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="jsonl-input">JSONL Data</Label>
            <Textarea
              id="jsonl-input"
              value={jsonlInput}
              onChange={(e) => setJsonlInput(e.target.value)}
              rows={15}
              placeholder='{"country": {...}, "program": {...}, ...}\n{"country": {...}, "program": {...}, ...}'
              className="font-mono text-sm"
              disabled={isImporting}
            />
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleBulkImport}
              disabled={isImporting || !jsonlInput.trim()}
              className="flex-1"
            >
              {isImporting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Importing...
                </>
              ) : (
                <>
                  <Upload className="h-4 w-4 mr-2" />
                  Import Countries
                </>
              )}
            </Button>
            <Button
              variant="outline"
              onClick={loadSampleData}
              disabled={isImporting}
            >
              Load 40 Countries
            </Button>
          </div>

          {isImporting && (
            <div className="space-y-2">
              <Progress value={progress} />
              <div className="text-sm text-muted-foreground text-center">
                Progress: {importStats.success + importStats.failed} / {importStats.total} countries
                (Success: {importStats.success}, Failed: {importStats.failed})
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Import Instructions & Validation</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <h4>Security & Validation:</h4>
          <ul>
            <li><strong>All URLs must use HTTPS</strong> - HTTP URLs will be rejected</li>
            <li><strong>Currency codes validated</strong> - Must be exactly 3 characters (ISO 4217)</li>
            <li><strong>Field length limits enforced</strong> - Prevents data corruption and DoS</li>
            <li><strong>Type checking</strong> - All numeric fields validated for proper ranges</li>
          </ul>
          
          <h4>Data Requirements:</h4>
          <ul>
            <li>ISO2 codes must be unique and exactly 2 characters</li>
            <li>At least 1 document and 1 application step required</li>
            <li>Income amounts automatically converted to strings</li>
            <li>Program durations limited to 120 months maximum</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkImportManager;
