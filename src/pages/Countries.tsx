import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VisaEligibilityQuiz from "@/components/VisaEligibilityQuiz";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowRight, DollarSign, Clock, Users, ClipboardCheck } from "lucide-react";

interface CountryData {
  id: string;
  name: string;
  iso2: string;
  flag: string;
  slug: string;
  visa_programs: Array<{
    processing_time: string;
    family_allowed: boolean;
    eligibility: Array<{
      income_min_amount: string;
    }>;
  }>;
}

const Countries = () => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [filters, setFilters] = useState({
    familyFriendly: false,
    lowIncome: false,
    fastApproval: false,
  });

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    const { data } = await supabase
      .from("countries")
      .select(`
        *,
        visa_programs(
          processing_time,
          family_allowed,
          eligibility(income_min_amount)
        )
      `)
      .order("name");
    
    if (data) setCountries(data);
  };

  const filteredCountries = countries.filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase());
    const program = country.visa_programs[0];
    const isFastApproval = program?.processing_time?.includes("14-30") || program?.processing_time?.includes("30-45") || program?.processing_time?.includes("30-60");
    const matchesFilters = 
      (!filters.familyFriendly || program?.family_allowed) &&
      (!filters.fastApproval || isFastApproval);
    
    return matchesSearch && matchesFilters;
  });

  useEffect(() => {
    const search = searchParams.get("search");
    if (search) {
      setSearchQuery(search);
    }
  }, [searchParams]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <section className="py-12 border-b bg-muted/30">
          <div className="container">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Country Visa Directory</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Browse digital nomad visa programs from around the world
            </p>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search country..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <Button
                variant={showQuiz ? "default" : "outline"}
                size="sm"
                onClick={() => setShowQuiz(!showQuiz)}
                className="border-primary/50"
              >
                <ClipboardCheck className="h-4 w-4 mr-2" />
                Eligibility Quiz
              </Button>
              <Button
                variant={filters.familyFriendly ? "default" : "outline"}
                size="sm"
                onClick={() => setFilters({ ...filters, familyFriendly: !filters.familyFriendly })}
              >
                <Users className="h-4 w-4 mr-2" />
                Family Friendly
              </Button>
              <Button
                variant={filters.lowIncome ? "default" : "outline"}
                size="sm"
                onClick={() => setFilters({ ...filters, lowIncome: !filters.lowIncome })}
              >
                <DollarSign className="h-4 w-4 mr-2" />
                Low Income Requirement
              </Button>
              <Button
                variant={filters.fastApproval ? "default" : "outline"}
                size="sm"
                onClick={() => setFilters({ ...filters, fastApproval: !filters.fastApproval })}
              >
                <Clock className="h-4 w-4 mr-2" />
                Fast Approval
              </Button>
            </div>

            {showQuiz && (
              <div className="mt-6">
                <VisaEligibilityQuiz />
              </div>
            )}
          </div>
        </section>

        <section className="py-12">
          <div className="container">
            <div className="mb-6">
              <p className="text-muted-foreground">
                Showing {filteredCountries.length} {filteredCountries.length === 1 ? 'country' : 'countries'}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {filteredCountries.map((country) => {
                const program = country.visa_programs[0];
                return (
                  <Card 
                    key={country.id}
                    className="group hover:shadow-card-hover transition-all duration-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center gap-6">
                        <div className="flex items-center gap-4 flex-1">
                          <span className="text-5xl">{country.flag}</span>
                          <div>
                            <h3 className="text-xl font-semibold mb-1">{country.name}</h3>
                            <div className="flex flex-wrap gap-2">
                              {program?.family_allowed && (
                                <Badge variant="secondary" className="text-xs">
                                  Family Friendly
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-8 text-sm">
                          <div>
                            <p className="text-muted-foreground mb-1">Income Requirement</p>
                            <p className="font-semibold">{program?.eligibility[0]?.income_min_amount || "N/A"}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground mb-1">Processing Time</p>
                            <p className="font-semibold">{program?.processing_time || "N/A"}</p>
                          </div>
                        </div>

                        <Button variant="default" asChild>
                          <Link to={`/country/${country.slug}`}>
                            View Guide
                            <ArrowRight className="h-4 w-4 ml-2" />
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Countries;
