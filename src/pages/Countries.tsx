import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, ArrowRight, DollarSign, Clock, Users } from "lucide-react";

const allCountries = [
  {
    code: "PT",
    flag: "🇵🇹",
    name: "Portugal",
    income: "$2,800/mo",
    processing: "60-120 days",
    slug: "portugal",
    familyFriendly: true,
    fastApproval: false,
    lowIncome: false,
  },
  {
    code: "ES",
    flag: "🇪🇸",
    name: "Spain",
    income: "$2,400/mo",
    processing: "90-180 days",
    slug: "spain",
    familyFriendly: true,
    fastApproval: false,
    lowIncome: false,
  },
  {
    code: "AE",
    flag: "🇦🇪",
    name: "UAE",
    income: "$3,500/mo",
    processing: "30-60 days",
    slug: "uae",
    familyFriendly: false,
    fastApproval: true,
    lowIncome: false,
  },
  {
    code: "MY",
    flag: "🇲🇾",
    name: "Malaysia",
    income: "Proof of funds",
    processing: "14-30 days",
    slug: "malaysia",
    familyFriendly: true,
    fastApproval: true,
    lowIncome: true,
  },
  {
    code: "GE",
    flag: "🇬🇪",
    name: "Georgia",
    income: "$2,000/mo",
    processing: "30-45 days",
    slug: "georgia",
    familyFriendly: false,
    fastApproval: true,
    lowIncome: true,
  },
  {
    code: "EE",
    flag: "🇪🇪",
    name: "Estonia",
    income: "$3,000/mo",
    processing: "30-60 days",
    slug: "estonia",
    familyFriendly: true,
    fastApproval: true,
    lowIncome: false,
  },
  {
    code: "CR",
    flag: "🇨🇷",
    name: "Costa Rica",
    income: "$3,000/mo",
    processing: "90-120 days",
    slug: "costa-rica",
    familyFriendly: true,
    fastApproval: false,
    lowIncome: false,
  },
  {
    code: "MX",
    flag: "🇲🇽",
    name: "Mexico",
    income: "$1,600/mo",
    processing: "30-45 days",
    slug: "mexico",
    familyFriendly: true,
    fastApproval: true,
    lowIncome: true,
  },
  {
    code: "TH",
    flag: "🇹🇭",
    name: "Thailand",
    income: "$2,500/mo",
    processing: "60-90 days",
    slug: "thailand",
    familyFriendly: false,
    fastApproval: false,
    lowIncome: false,
  },
];

const Countries = () => {
  const [searchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    familyFriendly: false,
    lowIncome: false,
    fastApproval: false,
  });

  const filteredCountries = allCountries.filter((country) => {
    const matchesSearch = country.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilters = 
      (!filters.familyFriendly || country.familyFriendly) &&
      (!filters.lowIncome || country.lowIncome) &&
      (!filters.fastApproval || country.fastApproval);
    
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
              {filteredCountries.map((country) => (
                <Card 
                  key={country.code}
                  className="group hover:shadow-card-hover transition-all duration-300"
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center gap-6">
                      <div className="flex items-center gap-4 flex-1">
                        <span className="text-5xl">{country.flag}</span>
                        <div>
                          <h3 className="text-xl font-semibold mb-1">{country.name}</h3>
                          <div className="flex flex-wrap gap-2">
                            {country.familyFriendly && (
                              <Badge variant="secondary" className="text-xs">
                                Family Friendly
                              </Badge>
                            )}
                            {country.fastApproval && (
                              <Badge variant="secondary" className="text-xs">
                                Fast Approval
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-8 text-sm">
                        <div>
                          <p className="text-muted-foreground mb-1">Income Requirement</p>
                          <p className="font-semibold">{country.income}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1">Processing Time</p>
                          <p className="font-semibold">{country.processing}</p>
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
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Countries;
