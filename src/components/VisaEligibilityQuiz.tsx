import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  ClipboardCheck, 
  DollarSign, 
  Briefcase, 
  Calendar, 
  Shield, 
  FileText,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Globe,
  CheckCircle2
} from "lucide-react";

interface QuizData {
  monthlyIncome: number;
  employmentType: string;
  age: number;
  hasRemoteWorkProof: boolean;
  hasHealthInsurance: boolean;
  hasPoliceClearance: boolean;
}

interface MatchedCountry {
  id: string;
  name: string;
  flag: string;
  slug: string;
  visa_name: string;
  income_requirement: string;
  match_score: number;
}

const STEPS = [
  { id: 1, title: "Monthly Income", icon: DollarSign },
  { id: 2, title: "Employment Type", icon: Briefcase },
  { id: 3, title: "Your Age", icon: Calendar },
  { id: 4, title: "Documents Ready", icon: FileText },
];

const VisaEligibilityQuiz = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [showResults, setShowResults] = useState(false);
  const [matchedCountries, setMatchedCountries] = useState<MatchedCountry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const [quizData, setQuizData] = useState<QuizData>({
    monthlyIncome: 0,
    employmentType: "",
    age: 0,
    hasRemoteWorkProof: false,
    hasHealthInsurance: false,
    hasPoliceClearance: false,
  });

  const parseIncomeRequirement = (incomeStr: string): number => {
    if (!incomeStr) return 0;
    const match = incomeStr.match(/[\d,]+/);
    if (match) {
      return parseInt(match[0].replace(/,/g, ""), 10);
    }
    return 0;
  };

  const findMatchingCountries = async () => {
    setIsLoading(true);
    
    const { data } = await supabase
      .from("countries")
      .select(`
        id, name, flag, slug,
        visa_programs(
          id, visa_name,
          eligibility(
            income_min_amount,
            income_min_currency,
            remote_work_proof,
            insurance_required,
            police_clearance,
            age_min,
            age_max,
            employment_types_allowed
          )
        )
      `)
      .order("name");

    if (!data) {
      setIsLoading(false);
      return;
    }

    const matches: MatchedCountry[] = [];

    for (const country of data) {
      const program = country.visa_programs?.[0];
      const eligibility = program?.eligibility?.[0];
      
      if (!program || !eligibility) continue;

      let matchScore = 0;
      let totalCriteria = 0;

      // Income check
      const requiredIncome = parseIncomeRequirement(eligibility.income_min_amount);
      if (requiredIncome > 0) {
        totalCriteria++;
        if (quizData.monthlyIncome >= requiredIncome) {
          matchScore++;
        }
      }

      // Age check
      if (eligibility.age_min || eligibility.age_max) {
        totalCriteria++;
        const meetsMinAge = !eligibility.age_min || quizData.age >= eligibility.age_min;
        const meetsMaxAge = !eligibility.age_max || quizData.age <= eligibility.age_max;
        if (meetsMinAge && meetsMaxAge) {
          matchScore++;
        }
      }

      // Remote work proof check
      if (eligibility.remote_work_proof) {
        totalCriteria++;
        if (quizData.hasRemoteWorkProof) {
          matchScore++;
        }
      }

      // Insurance check
      if (eligibility.insurance_required) {
        totalCriteria++;
        if (quizData.hasHealthInsurance) {
          matchScore++;
        }
      }

      // Police clearance check
      if (eligibility.police_clearance) {
        totalCriteria++;
        if (quizData.hasPoliceClearance) {
          matchScore++;
        }
      }

      // Employment type check
      if (eligibility.employment_types_allowed && eligibility.employment_types_allowed.length > 0) {
        totalCriteria++;
        if (eligibility.employment_types_allowed.includes(quizData.employmentType)) {
          matchScore++;
        }
      }

      const scorePercentage = totalCriteria > 0 ? (matchScore / totalCriteria) * 100 : 100;

      // Only include countries with at least 50% match
      if (scorePercentage >= 50) {
        matches.push({
          id: country.id,
          name: country.name,
          flag: country.flag,
          slug: country.slug,
          visa_name: program.visa_name,
          income_requirement: eligibility.income_min_amount || "Not specified",
          match_score: Math.round(scorePercentage),
        });
      }
    }

    // Sort by match score descending
    matches.sort((a, b) => b.match_score - a.match_score);
    
    setMatchedCountries(matches);
    setShowResults(true);
    setIsLoading(false);
  };

  const handleNext = () => {
    if (currentStep < STEPS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      findMatchingCountries();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const resetQuiz = () => {
    setCurrentStep(1);
    setShowResults(false);
    setMatchedCountries([]);
    setQuizData({
      monthlyIncome: 0,
      employmentType: "",
      age: 0,
      hasRemoteWorkProof: false,
      hasHealthInsurance: false,
      hasPoliceClearance: false,
    });
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 1:
        return quizData.monthlyIncome > 0;
      case 2:
        return quizData.employmentType !== "";
      case 3:
        return quizData.age >= 18;
      case 4:
        return true; // Documents are optional
      default:
        return true;
    }
  };

  const progress = (currentStep / STEPS.length) * 100;

  if (showResults) {
    return (
      <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-muted/30">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl">Your Matching Countries</CardTitle>
          <CardDescription>
            Based on your profile, here are the visa programs you may qualify for
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {matchedCountries.length === 0 ? (
            <div className="text-center py-8">
              <Globe className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">
                No exact matches found. Try adjusting your criteria or explore all countries.
              </p>
              <Button className="mt-4" onClick={() => navigate("/countries")}>
                Browse All Countries
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {matchedCountries.slice(0, 10).map((country) => (
                  <div
                    key={country.id}
                    className="flex items-center justify-between p-4 rounded-xl border bg-card hover:bg-accent/50 transition-colors cursor-pointer group"
                    onClick={() => navigate(`/country/${country.slug}`)}
                  >
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{country.flag}</span>
                      <div>
                        <h4 className="font-semibold">{country.name}</h4>
                        <p className="text-sm text-muted-foreground">{country.visa_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge 
                        variant={country.match_score >= 80 ? "default" : "secondary"}
                        className="font-semibold"
                      >
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        {country.match_score}% Match
                      </Badge>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex gap-3 pt-4">
                <Button variant="outline" onClick={resetQuiz} className="flex-1">
                  Take Quiz Again
                </Button>
                <Button onClick={() => navigate("/countries")} className="flex-1">
                  View All Countries
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-2 border-primary/20 bg-gradient-to-br from-background to-muted/30">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
            <ClipboardCheck className="h-5 w-5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-xl">Visa Eligibility Quiz</CardTitle>
            <CardDescription>Find your perfect digital nomad destination</CardDescription>
          </div>
        </div>
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          {STEPS.map((step) => (
            <span 
              key={step.id} 
              className={currentStep >= step.id ? "text-primary font-medium" : ""}
            >
              {step.title}
            </span>
          ))}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {currentStep === 1 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <DollarSign className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-lg font-semibold mb-2">What's your monthly income?</h3>
              <p className="text-sm text-muted-foreground">Enter your gross monthly income in USD</p>
            </div>
            <div className="max-w-xs mx-auto">
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">$</span>
                <Input
                  type="number"
                  placeholder="3000"
                  value={quizData.monthlyIncome || ""}
                  onChange={(e) => setQuizData({ ...quizData, monthlyIncome: parseInt(e.target.value) || 0 })}
                  className="pl-8 h-12 text-lg text-center"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">/month</span>
              </div>
            </div>
            <div className="flex justify-center gap-2 flex-wrap">
              {[1500, 2500, 3500, 5000].map((amount) => (
                <Button
                  key={amount}
                  variant="outline"
                  size="sm"
                  onClick={() => setQuizData({ ...quizData, monthlyIncome: amount })}
                  className={quizData.monthlyIncome === amount ? "border-primary bg-primary/5" : ""}
                >
                  ${amount.toLocaleString()}
                </Button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <Briefcase className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-lg font-semibold mb-2">What's your employment type?</h3>
              <p className="text-sm text-muted-foreground">Select the option that best describes your work</p>
            </div>
            <RadioGroup
              value={quizData.employmentType}
              onValueChange={(value) => setQuizData({ ...quizData, employmentType: value })}
              className="grid gap-3"
            >
              {[
                { value: "freelancer", label: "Freelancer", desc: "Self-employed, work with multiple clients" },
                { value: "remote_employee", label: "Remote Employee", desc: "Work for a company remotely" },
                { value: "business_owner", label: "Business Owner", desc: "Own and operate a business" },
                { value: "entrepreneur", label: "Entrepreneur/Startup", desc: "Building a startup or venture" },
              ].map((option) => (
                <Label
                  key={option.value}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    quizData.employmentType === option.value 
                      ? "border-primary bg-primary/5" 
                      : "hover:bg-accent/50"
                  }`}
                >
                  <RadioGroupItem value={option.value} />
                  <div>
                    <p className="font-medium">{option.label}</p>
                    <p className="text-sm text-muted-foreground">{option.desc}</p>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <Calendar className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-lg font-semibold mb-2">What's your age?</h3>
              <p className="text-sm text-muted-foreground">Some visa programs have age restrictions</p>
            </div>
            <div className="max-w-xs mx-auto">
              <Input
                type="number"
                placeholder="30"
                value={quizData.age || ""}
                onChange={(e) => setQuizData({ ...quizData, age: parseInt(e.target.value) || 0 })}
                className="h-12 text-lg text-center"
                min={18}
                max={100}
              />
            </div>
            <div className="flex justify-center gap-2 flex-wrap">
              {[25, 30, 35, 40, 45].map((age) => (
                <Button
                  key={age}
                  variant="outline"
                  size="sm"
                  onClick={() => setQuizData({ ...quizData, age })}
                  className={quizData.age === age ? "border-primary bg-primary/5" : ""}
                >
                  {age} years
                </Button>
              ))}
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-4">
            <div className="text-center py-4">
              <FileText className="h-12 w-12 mx-auto text-primary mb-3" />
              <h3 className="text-lg font-semibold mb-2">Which documents can you provide?</h3>
              <p className="text-sm text-muted-foreground">Select all that apply</p>
            </div>
            <div className="grid gap-3">
              {[
                { key: "hasRemoteWorkProof", label: "Remote Work Proof", desc: "Employment contract or client contracts", icon: Briefcase },
                { key: "hasHealthInsurance", label: "Health Insurance", desc: "Valid international health coverage", icon: Shield },
                { key: "hasPoliceClearance", label: "Police Clearance", desc: "Criminal background check certificate", icon: FileText },
              ].map((doc) => (
                <Label
                  key={doc.key}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    quizData[doc.key as keyof QuizData] 
                      ? "border-primary bg-primary/5" 
                      : "hover:bg-accent/50"
                  }`}
                  onClick={() => setQuizData({ 
                    ...quizData, 
                    [doc.key]: !quizData[doc.key as keyof QuizData] 
                  })}
                >
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    quizData[doc.key as keyof QuizData] ? "bg-primary text-primary-foreground" : "bg-muted"
                  }`}>
                    <doc.icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{doc.label}</p>
                    <p className="text-sm text-muted-foreground">{doc.desc}</p>
                  </div>
                  <CheckCircle2 className={`h-5 w-5 ${
                    quizData[doc.key as keyof QuizData] ? "text-primary" : "text-muted-foreground/30"
                  }`} />
                </Label>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-3 pt-4">
          {currentStep > 1 && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          )}
          <Button 
            onClick={handleNext} 
            disabled={!isStepValid() || isLoading}
            className="flex-1"
          >
            {isLoading ? (
              "Finding matches..."
            ) : currentStep === STEPS.length ? (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Find My Matches
              </>
            ) : (
              <>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default VisaEligibilityQuiz;
