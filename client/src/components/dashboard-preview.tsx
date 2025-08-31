import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Server, 
  Globe, 
  Brain, 
  Fingerprint, 
  FileText, 
  Plus, 
  Share, 
  CheckCircle,
  TriangleAlert,
  Info
} from "lucide-react";

const mockProofCards = [
  {
    id: "infra",
    title: "E-commerce API",
    subtitle: "2 days ago",
    icon: Server,
    iconColor: "text-primary",
    iconBg: "bg-primary/10",
    status: { label: "Active", color: "bg-green-500/10 text-green-500" },
    technologies: [
      { name: "Python", color: "bg-blue-500/10 text-blue-500" },
      { name: "FastAPI", color: "bg-orange-500/10 text-orange-500" },
      { name: "PostgreSQL", color: "bg-green-500/10 text-green-500" }
    ],
    metrics: {
      loc: "2,847",
      complexity: { value: "Low", color: "text-green-500" }
    },
    badges: [
      { icon: CheckCircle, label: "Tests", color: "text-green-500" },
      { icon: CheckCircle, label: "CI/CD", color: "text-green-500" },
      { icon: "fab fa-docker", label: "Docker", color: "text-blue-500" }
    ]
  },
  {
    id: "live",
    title: "Portfolio Site",
    subtitle: "1 hour ago", 
    icon: Globe,
    iconColor: "text-green-500",
    iconBg: "bg-green-500/10",
    status: { label: "Live", color: "bg-green-500/10 text-green-500" },
    liveMetrics: {
      status: { value: "200 OK", color: "text-green-500" },
      loadTime: "1.2s",
      ssl: { value: "Valid", color: "text-green-500" }
    },
    routes: [
      { path: "/", status: "success" },
      { path: "/projects", status: "success" },
      { path: "/contact", status: "success" }
    ]
  },
  {
    id: "summary",
    title: "Task Manager App",
    subtitle: "3 days ago",
    icon: Brain,
    iconColor: "text-accent",
    iconBg: "bg-accent/10", 
    status: { label: "AI Analyzed", color: "bg-accent/10 text-accent" },
    summary: "Full-stack task management application with real-time updates, user authentication, and responsive design.",
    evidence: [
      { text: "React with TypeScript implementation", confidence: "high" },
      { text: "RESTful API design patterns", confidence: "high" },
      { text: "Database optimization techniques", confidence: "medium" }
    ],
    confidenceBadges: [
      { label: "High Confidence", color: "bg-green-500/10 text-green-500" },
      { label: "Medium", color: "bg-yellow-500/10 text-yellow-500" }
    ]
  },
  {
    id: "provenance",
    title: "E-commerce Site",
    subtitle: "2 days ago",
    icon: Fingerprint,
    iconColor: "text-purple-500",
    iconBg: "bg-purple-500/10",
    status: { label: "AI Generated", color: "bg-purple-500/10 text-purple-500" },
    description: "Vibecoding analysis detected AI tool signatures",
    provenanceChecks: [
      { text: "Lovable patterns detected", status: "warning" },
      { text: "Template-based structure", status: "warning" },
      { text: "No repository access for commit analysis", status: "neutral" }
    ],
    note: "AI-generated code can still demonstrate technical understanding when customized."
  },
  {
    id: "prd",
    title: "Mobile App PRD", 
    subtitle: "5 days ago",
    icon: FileText,
    iconColor: "text-purple-500",
    iconBg: "bg-purple-500/10",
    status: { label: "Reviewed", color: "bg-purple-500/10 text-purple-500" },
    prdChecks: [
      { text: "Problem defined", status: "success", icon: CheckCircle },
      { text: "User journey", status: "success", icon: CheckCircle },
      { text: "Success metrics", status: "warning", icon: TriangleAlert },
      { text: "Risk analysis", status: "success", icon: CheckCircle }
    ],
    feedback: "Strong problem definition and user research. Consider adding specific KPIs for measuring feature success."
  }
];

export function DashboardPreview() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4" data-testid="text-dashboard-preview-title">
            Your proof cards, organized
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto" data-testid="text-dashboard-preview-subtitle">
            Get 5 types of evidence cards that showcase your technical skills and experience
          </p>
        </div>

        {/* Dashboard Layout */}
        <div className="bg-card border border-border rounded-xl p-6">
          {/* Dashboard Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-2xl font-semibold" data-testid="text-demo-user-name">Alex Chen</h3>
              <p className="text-muted-foreground">Software Engineering Student</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button data-testid="button-demo-add-project">
                <Plus className="mr-2 w-4 h-4" />
                Add Project
              </Button>
              <Button variant="outline" data-testid="button-demo-share-portfolio">
                <Share className="mr-2 w-4 h-4" />
                Share Portfolio
              </Button>
            </div>
          </div>

          {/* Proof Cards Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {mockProofCards.map((card) => {
              const IconComponent = card.icon;
              
              return (
                <Link key={card.id} href={`/artifact/${card.id}`}>
                  <Card className="border border-border hover:border-primary/50 transition-colors" data-testid={`card-demo-${card.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-3">
                        <div className={`w-10 h-10 ${card.iconBg} rounded-lg flex items-center justify-center`}>
                          <IconComponent className={`w-5 h-5 ${card.iconColor}`} />
                        </div>
                        <div>
                          <CardTitle className="text-base">{card.title}</CardTitle>
                          <p className="text-xs text-muted-foreground">{card.subtitle}</p>
                        </div>
                      </div>
                      <Badge className={card.status.color}>{card.status.label}</Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    {/* Infra Card Content */}
                    {card.id === "infra" && (
                      <>
                        <div className="flex items-center space-x-2">
                          {card.technologies?.map((tech, index) => (
                            <Badge key={index} variant="outline" className={tech.color}>
                              {tech.name}
                            </Badge>
                          ))}
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Lines of Code</span>
                            <p className="font-semibold">{card.metrics?.loc}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Complexity</span>
                            <p className={`font-semibold ${card.metrics?.complexity.color}`}>
                              {card.metrics?.complexity.value}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-4 text-xs">
                          {card.badges?.map((badge, index) => (
                            <span key={index} className={`flex items-center ${badge.color}`}>
                              {typeof badge.icon === 'string' ? (
                                <i className={`${badge.icon} mr-1`}></i>
                              ) : (
                                <badge.icon className="w-3 h-3 mr-1" />
                              )}
                              {badge.label}
                            </span>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Live Card Content */}
                    {card.id === "live" && (
                      <>
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Status</span>
                          <span className={`font-medium ${card.liveMetrics?.status.color}`}>
                            {card.liveMetrics?.status.value}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Load Time</span>
                            <p className="font-semibold">{card.liveMetrics?.loadTime}</p>
                          </div>
                          <div>
                            <span className="text-muted-foreground">SSL</span>
                            <p className={`font-semibold ${card.liveMetrics?.ssl.color}`}>
                              {card.liveMetrics?.ssl.value}
                            </p>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {card.routes?.map((route, index) => (
                            <div key={index} className="flex items-center justify-between text-xs">
                              <span>{route.path}</span>
                              <CheckCircle className="w-3 h-3 text-green-500" />
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {/* AI Summary Card Content */}
                    {card.id === "summary" && (
                      <>
                        <p className="text-sm text-muted-foreground">
                          "{card.summary}"
                        </p>
                        
                        <div className="space-y-2">
                          {card.evidence?.map((evidence, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <span className={`w-2 h-2 rounded-full ${
                                evidence.confidence === 'high' ? 'bg-green-500' : 'bg-yellow-500'
                              }`}></span>
                              <span className="text-xs">{evidence.text}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex items-center space-x-2 mt-4">
                          {card.confidenceBadges?.map((badge, index) => (
                            <Badge key={index} variant="outline" className={badge.color}>
                              {badge.label}
                            </Badge>
                          ))}
                        </div>
                      </>
                    )}

                    {/* Provenance Card Content */}
                    {card.id === "provenance" && (
                      <>
                        <p className="text-sm text-muted-foreground">
                          {card.description}
                        </p>
                        
                        <div className="space-y-2 text-xs">
                          {card.provenanceChecks?.map((check, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <CheckCircle className="w-3 h-3 text-green-500" />
                              <span>{check.text}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="mt-4">
                          <p className="text-xs text-muted-foreground">
                            <Info className="w-3 h-3 inline mr-1" />
                            {card.note}
                          </p>
                        </div>
                      </>
                    )}

                    {/* PRD Review Card Content */}
                    {card.id === "prd" && (
                      <>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {card.prdChecks?.map((check, index) => (
                            <div key={index} className="flex items-center space-x-1">
                              <check.icon className={`w-3 h-3 ${
                                check.status === 'success' ? 'text-green-500' : 
                                check.status === 'warning' ? 'text-yellow-500' : 'text-red-500'
                              }`} />
                              <span>{check.text}</span>
                            </div>
                          ))}
                        </div>
                        
                        <div className="bg-muted/50 p-3 rounded-lg">
                          <p className="text-xs text-muted-foreground">
                            "{card.feedback}"
                          </p>
                        </div>
                        
                        <button className="w-full text-xs text-accent hover:text-accent/80 transition-colors">
                          View Full Review →
                        </button>
                      </>
                    )}
                  </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
