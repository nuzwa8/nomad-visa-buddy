import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { 
  DollarSign, 
  Clock, 
  FileText, 
  Users, 
  RefreshCw, 
  ExternalLink,
  CheckCircle2,
  Download
} from "lucide-react";
import { generateChecklistPdf } from "@/lib/generate-checklist-pdf";

interface CountryData {
  id: string;
  name: string;
  flag: string;
  iso2: string;
  region: string;
  slug: string;
  visa_programs: Array<{
    id: string;
    visa_name: string;
    visa_type: string;
    duration: string;
    renewal: boolean;
    family_allowed: boolean;
    processing_time: string;
    application_fee: string;
    overview: string;
  }>;
  eligibility: Array<{
    income_amount: string;
    income_currency: string;
    remote_work_proof: boolean;
    insurance: boolean;
    police_clearance: boolean;
    additional_requirements: string;
  }>;
  documents: Array<{
    document_name: string;
    description: string;
    is_required: boolean;
    display_order: number;
  }>;
  application_steps: Array<{
    step_no: number;
    step_title: string;
    step_description: string;
    external_link: string;
  }>;
  faqs: Array<{
    question: string;
    answer: string;
    display_order: number;
  }>;
}

const CountryDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const [country, setCountry] = useState<CountryData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCountryData = async () => {
      if (!slug) return;

      const { data: countryData, error: countryError } = await supabase
        .from("countries")
        .select("*")
        .eq("slug", slug)
        .single();

      if (countryError || !countryData) {
        setLoading(false);
        return;
      }

      const { data: programs } = await supabase
        .from("visa_programs")
        .select("*")
        .eq("country_id", countryData.id);

      const programId = programs?.[0]?.id;

      let eligibility = [];
      let documents = [];
      let steps = [];
      let faqs = [];

      if (programId) {
        const [eligibilityRes, documentsRes, stepsRes, faqsRes] = await Promise.all([
          supabase.from("eligibility").select("*").eq("program_id", programId),
          supabase.from("documents").select("*").eq("program_id", programId).order("display_order"),
          supabase.from("application_steps").select("*").eq("program_id", programId).order("step_no"),
          supabase.from("faqs").select("*").eq("program_id", programId).order("display_order"),
        ]);

        eligibility = eligibilityRes.data || [];
        documents = documentsRes.data || [];
        steps = stepsRes.data || [];
        faqs = faqsRes.data || [];
      }

      setCountry({
        ...countryData,
        visa_programs: programs || [],
        eligibility,
        documents,
        application_steps: steps,
        faqs,
      });
      setLoading(false);
    };

    fetchCountryData();
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!country || !country.visa_programs[0]) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Country Not Found</h1>
            <Button asChild>
              <Link to="/countries">Browse Countries</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const program = country.visa_programs[0];
  const eligibility = country.eligibility[0];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="py-12 border-b bg-gradient-hero/10">
          <div className="container">
            <div className="flex items-center gap-4 mb-6">
              <span className="text-6xl">{country.flag}</span>
              <div>
                <h1 className="text-4xl md:text-5xl font-bold mb-2">{country.name}</h1>
                <p className="text-xl text-muted-foreground">{program.visa_name}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {country.application_steps[0]?.external_link && (
                <Button variant="hero" size="lg" asChild>
                  <a href={country.application_steps[0].external_link} target="_blank" rel="noopener noreferrer">
                    Start Application
                    <ExternalLink className="h-4 w-4 ml-2" />
                  </a>
                </Button>
              )}
              <Button variant="outline" size="lg" onClick={() => generateChecklistPdf({
                countryName: country.name,
                flag: country.flag,
                visaName: program.visa_name,
                documents: country.documents,
              })}>
                <Download className="h-4 w-4 mr-2" />
                Download Checklist
              </Button>
            </div>
          </div>
        </section>

        {/* Key Info Cards */}
        <section className="py-12">
          <div className="container">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {eligibility && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <DollarSign className="h-5 w-5 text-primary" />
                      Income Requirement
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">
                      {eligibility.income_amount} {eligibility.income_currency || "USD"}
                    </p>
                  </CardContent>
                </Card>
              )}

              {program.processing_time && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock className="h-5 w-5 text-primary" />
                      Processing Time
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{program.processing_time}</p>
                  </CardContent>
                </Card>
              )}

              {program.application_fee && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <FileText className="h-5 w-5 text-primary" />
                      Application Fee
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{program.application_fee}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="h-5 w-5 text-primary" />
                    Visa Duration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{program.duration}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Users className="h-5 w-5 text-primary" />
                    Family Allowed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{program.family_allowed ? "Yes" : "No"}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <RefreshCw className="h-5 w-5 text-primary" />
                    Renewable
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{program.renewal ? "Yes" : "No"}</p>
                </CardContent>
              </Card>
            </div>

            {/* Detailed Tabs */}
            <Tabs defaultValue="overview" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 md:grid-cols-5 h-auto">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="eligibility">Eligibility</TabsTrigger>
                <TabsTrigger value="requirements">Requirements</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
                <TabsTrigger value="faqs">FAQs</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Program Overview</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground">
                      {program.overview || `The ${country.name} ${program.visa_name} allows remote workers, freelancers, and digital entrepreneurs to live and work in ${country.name} while maintaining employment or business activities with clients or companies outside the country.`}
                    </p>
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                        Key Benefits
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-7">
                        <li>Legal residency in {country.name}</li>
                        <li>Visa duration: {program.duration}</li>
                        {program.family_allowed && <li>Possibility to bring family members</li>}
                        {program.renewal && <li>Renewable after initial period</li>}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="eligibility" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Eligibility Criteria</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {eligibility ? (
                      <div className="space-y-3">
                        {eligibility.remote_work_proof && (
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                            <div>
                              <p className="font-medium">Remote Work Proof Required</p>
                              <p className="text-sm text-muted-foreground">
                                Must provide proof of remote employment or business
                              </p>
                            </div>
                          </div>
                        )}
                        <div className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                          <div>
                            <p className="font-medium">Minimum Income</p>
                            <p className="text-sm text-muted-foreground">
                              {eligibility.income_amount} {eligibility.income_currency || "USD"} per month
                            </p>
                          </div>
                        </div>
                        {eligibility.insurance && (
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                            <div>
                              <p className="font-medium">Health Insurance</p>
                              <p className="text-sm text-muted-foreground">
                                Valid international health insurance coverage required
                              </p>
                            </div>
                          </div>
                        )}
                        {eligibility.police_clearance && (
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                            <div>
                              <p className="font-medium">Police Clearance</p>
                              <p className="text-sm text-muted-foreground">
                                Criminal background check required
                              </p>
                            </div>
                          </div>
                        )}
                        {eligibility.additional_requirements && (
                          <div className="flex items-start gap-3">
                            <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                            <div>
                              <p className="font-medium">Additional Requirements</p>
                              <p className="text-sm text-muted-foreground">
                                {eligibility.additional_requirements}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No eligibility information available.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="requirements" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Steps</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {country.application_steps.length > 0 ? (
                      <div className="space-y-4">
                        {country.application_steps.map((step) => (
                          <div key={step.step_no} className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                              {step.step_no}
                            </div>
                            <div className="flex-1">
                              <h4 className="font-semibold mb-1">{step.step_title}</h4>
                              {step.step_description && (
                                <p className="text-sm text-muted-foreground mb-2">
                                  {step.step_description}
                                </p>
                              )}
                              {step.external_link && (
                                <a
                                  href={step.external_link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-primary hover:underline inline-flex items-center gap-1"
                                >
                                  Learn more <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-muted-foreground">No application steps available.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Required Documents Checklist</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {country.documents.length > 0 ? (
                      <>
                        <p className="text-muted-foreground">
                          Ensure all documents are translated to English or the local language and properly notarized where required.
                        </p>
                        <div className="space-y-2">
                          {country.documents.map((doc, index) => (
                            <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                              <div className="flex-1">
                                <span className="font-medium">{doc.document_name}</span>
                                {doc.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {doc.description}
                                  </p>
                                )}
                              </div>
                              <Badge variant={doc.is_required ? "default" : "secondary"}>
                                {doc.is_required ? "Required" : "Optional"}
                              </Badge>
                            </div>
                          ))}
                        </div>
                        <Button className="w-full" variant="outline" onClick={() => generateChecklistPdf({
                          countryName: country.name,
                          flag: country.flag,
                          visaName: program.visa_name,
                          documents: country.documents,
                        })}>
                          <Download className="h-4 w-4 mr-2" />
                          Download Complete Checklist PDF
                        </Button>
                      </>
                    ) : (
                      <p className="text-muted-foreground">No document requirements available.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="faqs" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {country.faqs.length > 0 ? (
                      <Accordion type="single" collapsible className="w-full">
                        {country.faqs.map((faq, index) => (
                          <AccordionItem key={index} value={`faq-${index}`}>
                            <AccordionTrigger className="text-left font-semibold">
                              {faq.question}
                            </AccordionTrigger>
                            <AccordionContent className="text-muted-foreground">
                              {faq.answer}
                            </AccordionContent>
                          </AccordionItem>
                        ))}
                      </Accordion>
                    ) : (
                      <p className="text-muted-foreground">No FAQs available yet.</p>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* CTA Section */}
            <Card className="mt-12 bg-gradient-hero/5 border-primary/20">
              <CardContent className="p-8 text-center space-y-4">
                <h3 className="text-2xl font-bold">Ready to Apply?</h3>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Start your digital nomad journey in {country.name} today. Follow the official application process.
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  {country.application_steps[0]?.external_link && (
                    <Button variant="hero" size="lg" asChild>
                      <a href={country.application_steps[0].external_link} target="_blank" rel="noopener noreferrer">
                        Apply on Official Website
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </a>
                    </Button>
                  )}
                  <Button variant="outline" size="lg" asChild>
                    <Link to="/countries">
                      Browse Other Countries
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default CountryDetail;
