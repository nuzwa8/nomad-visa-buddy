import { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { ArrowRight, Clock, DollarSign } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

interface FeaturedCountry {
  id: string;
  name: string;
  flag: string;
  slug: string;
  visa_programs: Array<{
    processing_time: string;
    eligibility: Array<{
      income_min_amount: string;
    }>;
  }>;
}

const FeaturedCountries = () => {
  const [countries, setCountries] = useState<FeaturedCountry[]>([]);

  useEffect(() => {
    const fetchFeaturedCountries = async () => {
      const { data } = await supabase
        .from("countries")
        .select(`
          *,
          visa_programs(
          processing_time,
          eligibility(income_min_amount)
          )
        `)
        .order("name")
        .limit(6);

      if (data) setCountries(data);
    };

    fetchFeaturedCountries();
  }, []);
  return (
    <section id="countries" className="py-20">
      <div className="container">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl md:text-4xl font-bold">Featured Countries</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Explore popular digital nomad visa programs
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {countries.map((country) => {
            const program = country.visa_programs[0];
            return (
              <Card 
                key={country.id} 
                className="group hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 cursor-pointer"
              >
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{country.flag}</span>
                      <div>
                        <h3 className="font-semibold text-lg">{country.name}</h3>
                        <p className="text-xs text-muted-foreground">Digital Nomad Visa</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <span className="text-muted-foreground">Income:</span>
                      <span className="font-medium">{program?.eligibility?.[0]?.income_min_amount || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-primary" />
                      <span className="text-muted-foreground">Processing:</span>
                      <span className="font-medium">{program?.processing_time || "N/A"}</span>
                    </div>
                  </div>

                  <Button 
                    variant="outline" 
                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground"
                    asChild
                  >
                    <Link to={`/country/${country.slug}`}>
                      View Guide
                      <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Button variant="hero" size="lg" asChild>
            <Link to="/countries">
              View All Countries
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedCountries;
