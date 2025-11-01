import { useParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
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

// Mock data - in real app this would come from a database
const countryData: Record<string, any> = {
  portugal: {
    code: "PT",
    flag: "🇵🇹",
    name: "Portugal",
    program: "Digital Nomad Visa",
    income: "$2,800/mo",
    processing: "60-120 days",
    fee: "€90",
    duration: "1 year",
    familyAllowed: true,
    renewable: true,
    officialUrl: "https://www.vistos.mne.gov.pt/en/",
  },
  spain: {
    code: "ES",
    flag: "🇪🇸",
    name: "Spain",
    program: "Digital Nomad Visa",
    income: "$2,400/mo",
    processing: "90-180 days",
    fee: "€80",
    duration: "1 year",
    familyAllowed: true,
    renewable: true,
    officialUrl: "https://www.exteriores.gob.es/",
  },
};

const CountryDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const country = countryData[slug || ""] || countryData.portugal;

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
                <p className="text-xl text-muted-foreground">{country.program}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button variant="hero" size="lg" asChild>
                <a href={country.officialUrl} target="_blank" rel="noopener noreferrer">
                  Start Application
                  <ExternalLink className="h-4 w-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" size="lg">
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
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Income Requirement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{country.income}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="h-5 w-5 text-primary" />
                    Processing Time
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{country.processing}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <FileText className="h-5 w-5 text-primary" />
                    Application Fee
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{country.fee}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Clock className="h-5 w-5 text-primary" />
                    Visa Duration
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">{country.duration}</p>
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
                  <p className="text-2xl font-bold">{country.familyAllowed ? "Yes" : "No"}</p>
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
                  <p className="text-2xl font-bold">{country.renewable ? "Yes" : "No"}</p>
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
                      The {country.name} Digital Nomad Visa allows remote workers, freelancers, and digital 
                      entrepreneurs to live and work in {country.name} while maintaining employment or business 
                      activities with clients or companies outside the country.
                    </p>
                    <div className="space-y-2">
                      <h4 className="font-semibold flex items-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                        Key Benefits
                      </h4>
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-7">
                        <li>Legal residency in {country.name}</li>
                        <li>Access to Schengen Area (if applicable)</li>
                        <li>Possibility to bring family members</li>
                        <li>Renewable after initial period</li>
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
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                        <div>
                          <p className="font-medium">Remote Work or Business</p>
                          <p className="text-sm text-muted-foreground">
                            Must have remote employment or own a business that operates primarily outside {country.name}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                        <div>
                          <p className="font-medium">Minimum Income</p>
                          <p className="text-sm text-muted-foreground">
                            Proof of stable income of at least {country.income}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                        <div>
                          <p className="font-medium">Health Insurance</p>
                          <p className="text-sm text-muted-foreground">
                            Valid international health insurance coverage
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <CheckCircle2 className="h-5 w-5 text-success mt-0.5" />
                        <div>
                          <p className="font-medium">Clean Criminal Record</p>
                          <p className="text-sm text-muted-foreground">
                            No serious criminal convictions
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="requirements" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Application Requirements</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {[
                        "Valid passport (at least 6 months validity)",
                        "Proof of remote employment or business ownership",
                        "Bank statements showing minimum income",
                        "Health insurance certificate",
                        "Criminal background check",
                        "Proof of accommodation in " + country.name,
                        "Completed application form",
                        "Passport-sized photos",
                      ].map((req, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                          <span>{req}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Required Documents Checklist</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground">
                      Ensure all documents are translated to English or the local language and properly notarized where required.
                    </p>
                    <div className="space-y-2">
                      {[
                        { doc: "Passport copy", required: true },
                        { doc: "Employment contract / Business registration", required: true },
                        { doc: "3-6 months bank statements", required: true },
                        { doc: "Health insurance policy", required: true },
                        { doc: "Criminal background check", required: true },
                        { doc: "Rental agreement / Hotel booking", required: true },
                        { doc: "Tax returns (last year)", required: false },
                        { doc: "Marriage certificate (if applicable)", required: false },
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                          <span>{item.doc}</span>
                          <Badge variant={item.required ? "default" : "secondary"}>
                            {item.required ? "Required" : "Optional"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    <Button className="w-full" variant="outline">
                      <Download className="h-4 w-4 mr-2" />
                      Download Complete Checklist PDF
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="faqs" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Frequently Asked Questions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      {
                        q: "Can I work for local companies?",
                        a: "No, the digital nomad visa requires you to work remotely for companies or clients outside of " + country.name + "."
                      },
                      {
                        q: "Can I bring my family?",
                        a: country.familyAllowed 
                          ? "Yes, you can bring your spouse and dependent children. They will need to apply for dependent visas."
                          : "Family members are generally not covered under this visa type. Check with the consulate for specific cases."
                      },
                      {
                        q: "Do I need to pay local taxes?",
                        a: "Tax obligations vary. Generally, if you stay more than 183 days per year, you may become a tax resident. Consult a tax advisor."
                      },
                      {
                        q: "Can I travel to other countries?",
                        a: "Yes, if " + country.name + " is part of the Schengen Area, you can travel freely within Schengen countries."
                      },
                    ].map((faq, index) => (
                      <div key={index} className="space-y-2">
                        <h4 className="font-semibold">{faq.q}</h4>
                        <p className="text-muted-foreground">{faq.a}</p>
                      </div>
                    ))}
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
                  <Button variant="hero" size="lg" asChild>
                    <a href={country.officialUrl} target="_blank" rel="noopener noreferrer">
                      Apply on Official Website
                      <ExternalLink className="h-4 w-4 ml-2" />
                    </a>
                  </Button>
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
