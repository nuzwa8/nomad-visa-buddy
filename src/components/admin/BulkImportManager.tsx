import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Upload, FileJson, Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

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
    return lines.map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`Invalid JSON on line ${index + 1}`);
      }
    });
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
            income_min_amount: bundle.eligibility.income_min_amount.toString(),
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
        console.error("Failed imports:", failedCountries);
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
        description: error.message,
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
            Import multiple countries with complete visa data using JSONL format. Each line should be a complete country bundle.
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
          <CardTitle>Import Instructions</CardTitle>
        </CardHeader>
        <CardContent className="prose prose-sm max-w-none">
          <h4>JSONL Format Requirements:</h4>
          <ul>
            <li>Each line must be a valid JSON object representing one country bundle</li>
            <li>Required fields: country, program, eligibility, documents, application_steps</li>
            <li>All URLs must be HTTPS from official sources</li>
            <li>Currency fields must use ISO currency codes (USD, EUR, etc.)</li>
          </ul>
          
          <h4>Data Validation:</h4>
          <ul>
            <li>ISO2 codes must be unique and 2 characters</li>
            <li>Documents array must have at least 5 entries</li>
            <li>Application steps must have at least 5 steps</li>
            <li>Income amounts must be numeric</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkImportManager;
