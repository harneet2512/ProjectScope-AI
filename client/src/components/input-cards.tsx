import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, Globe, Upload, FileText, CheckCircle } from "lucide-react";

const inputOptions = [
  {
    id: "github",
    title: "GitHub Profile",
    icon: Github,
    gradient: "from-primary to-primary/70",
    description: "Connect your GitHub to analyze repositories and contribution patterns",
    features: ["Repository metrics", "Commit analysis", "Language detection"]
  },
  {
    id: "repo",
    title: "Repository Link", 
    icon: Github,
    gradient: "from-accent to-accent/70",
    description: "Add a specific repository URL for detailed code analysis",
    features: ["Code complexity", "Best practices", "Skill extraction"]
  },
  {
    id: "url",
    title: "Live URL",
    icon: Globe,
    gradient: "from-green-500 to-green-600", 
    description: "Test deployed applications with automated checks",
    features: ["Performance metrics", "SSL verification", "Route discovery"]
  },
  {
    id: "prd",
    title: "PRD Upload",
    icon: FileText,
    gradient: "from-orange-500 to-orange-600",
    description: "Get constructive feedback on Product Requirements Documents", 
    features: ["Structure review", "Content analysis", "Improvement suggestions"]
  }
];

export function InputCards() {
  return (
    <section id="features" className="py-24 bg-gradient-to-b from-background to-muted/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4" data-testid="text-input-cards-title">
            Choose your starting point
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-input-cards-subtitle">
            Multiple ways to showcase your work. Analysis is opt-in and private by default.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {inputOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <Link key={option.id} href="/onboarding">
                <Card className="group gradient-border hover:scale-105 transition-all duration-300 cursor-pointer glass-effect h-full" data-testid={`card-input-${option.id}`}>
                  <CardHeader className="text-center">
                    <div className={`w-16 h-16 bg-gradient-to-br ${option.gradient} rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                      <IconComponent className="w-8 h-8 text-white" />
                    </div>
                    <CardTitle className="text-xl">{option.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm mb-4 text-center">
                      {option.description}
                    </p>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      {option.features.map((feature, index) => (
                        <div key={index} className="flex items-center">
                          <CheckCircle className="w-3 h-3 text-accent mr-2 flex-shrink-0" />
                          <span>{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
