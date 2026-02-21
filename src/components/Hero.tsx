import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const Hero = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/countries?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <section className="relative overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-hero opacity-10" />
      
      <div className="container relative py-20 md:py-32">
        <div className="mx-auto max-w-4xl text-center space-y-8 animate-fade-in">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
            Your Digital Nomad <br />
            <span className="bg-gradient-hero bg-clip-text text-transparent">
              Visa Assistant
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto">
            Verified visa information, official links, and step-by-step application guides for 40+ countries.
          </p>

          <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search country..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-14 text-base shadow-lg"
                />
              </div>
              <Button type="submit" variant="hero" size="lg">
                Explore
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <Button variant="hero" size="lg" asChild>
              <a href="#countries">Explore Countries</a>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a href="#how-it-works">Watch Demo</a>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
