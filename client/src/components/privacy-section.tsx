import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EyeOff, ShieldQuestion, Trash2, Shield, CheckCircle, XCircle, AlertTriangle } from "lucide-react";

const privacyFeatures = [
  {
    icon: EyeOff,
    title: "Private by Default",
    description: "All analysis starts private. Share skills without exposing code unless you choose to.",
    iconColor: "text-accent",
    iconBg: "bg-accent/10"
  },
  {
    icon: ShieldQuestion,
    title: "You Control Sharing",
    description: "Choose \"Skill-Only\" to show capabilities, or \"Full Proof\" to include selected code snippets.",
    iconColor: "text-green-500",
    iconBg: "bg-green-500/10"
  },
  {
    icon: Trash2,
    title: "One-Click Delete",
    description: "Completely remove all data including analysis, storage, and cached results.",
    iconColor: "text-red-500",
    iconBg: "bg-red-500/10"
  }
];

const skillOnlyFeatures = [
  { text: "Skills and confidence levels", included: true },
  { text: "Project descriptions", included: true },
  { text: "Technology stacks", included: true },
  { text: "Code snippets hidden", included: false },
  { text: "Repository details hidden", included: false }
];

const fullProofFeatures = [
  { text: "Everything from Skill-Only", included: true },
  { text: "Selected code snippets", included: true },
  { text: "Repository metrics", included: true },
  { text: "You choose what to include", included: "warning" },
  { text: "PII automatically redacted", included: "info" }
];

export function PrivacySection() {
  return (
    <section id="privacy" className="py-24 bg-gradient-to-b from-muted/20 to-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4" data-testid="text-privacy-title">
            Privacy-first by design
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-privacy-subtitle">
            You control what gets analyzed and what gets shared. No surprises, no gotchas.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {privacyFeatures.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <div key={feature.title} className="text-center" data-testid={`feature-${feature.title.toLowerCase().replace(' ', '-')}`}>
                <div className={`w-16 h-16 ${feature.iconBg} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                  <IconComponent className={`${feature.iconColor} w-8 h-8`} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>

        {/* Privacy Demo */}
        <div className="max-w-4xl mx-auto">
          <Card className="bg-card border border-border">
            <CardHeader>
              <CardTitle className="text-xl text-center" data-testid="text-sharing-preview-title">
                Sharing Preview
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Skill-Only Mode */}
                <div className="border border-accent/20 rounded-lg p-4 bg-accent/5">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium text-accent">Skill-Only Mode (Default)</h4>
                    <Badge className="bg-accent/10 text-accent" data-testid="badge-recommended">
                      Recommended
                    </Badge>
                  </div>
                  <div className="space-y-3 text-sm">
                    {skillOnlyFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2" data-testid={`skill-only-feature-${index}`}>
                        {feature.included ? (
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        )}
                        <span>{feature.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Full Proof Mode */}
                <div className="border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Full Proof Mode</h4>
                    <Badge variant="outline" className="text-muted-foreground" data-testid="badge-optional">
                      Optional
                    </Badge>
                  </div>
                  <div className="space-y-3 text-sm">
                    {fullProofFeatures.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2" data-testid={`full-proof-feature-${index}`}>
                        {feature.included === true && (
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                        )}
                        {feature.included === "warning" && (
                          <AlertTriangle className="w-4 h-4 text-yellow-500 flex-shrink-0" />
                        )}
                        {feature.included === "info" && (
                          <Shield className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        )}
                        <span>{feature.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 text-center">
                <p className="text-sm text-muted-foreground" data-testid="text-sharing-note">
                  <Shield className="w-4 h-4 inline mr-1" />
                  Before you share: review exactly what others will see
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
