import { CheckCircle2, Globe, Users, MapPin } from "lucide-react";

const features = [
  {
    icon: CheckCircle2,
    title: "Verified Data",
    description: "All visa information verified and up-to-date",
  },
  {
    icon: Globe,
    title: "Government Links",
    description: "Direct links to official application portals",
  },
  {
    icon: Users,
    title: "Freelancer-Friendly",
    description: "Perfect for remote workers and freelancers",
  },
  {
    icon: MapPin,
    title: "Asia Support",
    description: "Extensive coverage of Asian destinations",
  },
];

const TrustSection = () => {
  return (
    <section className="py-16 border-y bg-muted/30">
      <div className="container">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center text-center space-y-3 animate-fade-in">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold text-lg">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TrustSection;
