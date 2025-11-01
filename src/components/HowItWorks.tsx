import { Search, FileText, CheckCircle } from "lucide-react";

const steps = [
  {
    icon: Search,
    number: "01",
    title: "Select Country",
    description: "Browse our directory and choose your destination",
  },
  {
    icon: FileText,
    number: "02",
    title: "Get Requirements",
    description: "Access detailed visa requirements and checklists",
  },
  {
    icon: CheckCircle,
    number: "03",
    title: "Apply With Guide",
    description: "Follow our step-by-step guide to complete your application",
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-20 bg-muted/30">
      <div className="container">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">How It Works</h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Simple, streamlined process to get your visa
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {steps.map((step, index) => (
            <div key={step.number} className="relative">
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-16 left-1/2 w-full h-0.5 bg-border z-0">
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/50 to-transparent" />
                </div>
              )}
              
              <div className="relative bg-background rounded-2xl p-8 shadow-card hover:shadow-card-hover transition-all duration-300 space-y-4 text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 relative">
                  <step.icon className="h-8 w-8 text-primary" />
                  <span className="absolute -top-2 -right-2 h-8 w-8 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center">
                    {step.number}
                  </span>
                </div>
                
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
