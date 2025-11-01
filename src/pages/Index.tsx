import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import TrustSection from "@/components/TrustSection";
import FeaturedCountries from "@/components/FeaturedCountries";
import HowItWorks from "@/components/HowItWorks";

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1">
        <Hero />
        <TrustSection />
        <FeaturedCountries />
        <HowItWorks />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
