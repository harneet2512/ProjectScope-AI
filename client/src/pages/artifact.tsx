import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Navbar } from "@/components/navbar";
import { ArtifactWithDetails } from "@shared/schema";
import { 
  Server, 
  Globe, 
  Fingerprint, 
  Brain, 
  FileText, 
  Share, 
  CheckCircle, 
  XCircle,
  Clock,
  Code,
  Database,
  Shield,
  TriangleAlert,
  NotebookPen
} from "lucide-react";

export default function Artifact() {
  const [match, params] = useRoute("/artifact/:id");
  const artifactId = params?.id;

  const { data: artifact, isLoading } = useQuery<ArtifactWithDetails>({
    queryKey: ["/api/artifact", artifactId],
    enabled: !!artifactId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-muted rounded w-1/3"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-64 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!artifact) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Artifact not found</h1>
            <p className="text-muted-foreground">The requested artifact could not be found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-artifact-title">{artifact.title}</h1>
            <div className="flex items-center space-x-4 mt-2">
              <Badge variant="secondary" data-testid="badge-artifact-source">{artifact.source}</Badge>
              <Badge 
                variant={artifact.visibility === 'PUBLIC' ? 'default' : 'outline'}
                data-testid="badge-artifact-visibility"
              >
                {artifact.visibility}
              </Badge>
              {artifact.url && (
                <a 
                  href={artifact.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-accent hover:underline"
                  data-testid="link-artifact-url"
                >
                  View Source →
                </a>
              )}
            </div>
          </div>
          <Button data-testid="button-share-artifact">
            <Share className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="infra" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5" data-testid="tabs-artifact-details">
            <TabsTrigger value="infra">Infra</TabsTrigger>
            <TabsTrigger value="live">Live</TabsTrigger>
            <TabsTrigger value="provenance">Provenance</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="prd">PRD</TabsTrigger>
          </TabsList>

          {/* Infra Tab */}
          <TabsContent value="infra" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Server className="w-5 h-5" />
                    <span>Repository Metrics</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lines of Code</span>
                    <span className="font-semibold" data-testid="text-lines-of-code">2,847</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Complexity</span>
                    <Badge variant="outline" className="text-green-500 border-green-500" data-testid="badge-complexity">
                      Low
                    </Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Owner %</span>
                    <span className="font-semibold" data-testid="text-owner-percentage">87%</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Code className="w-5 h-5" />
                    <span>Languages</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>TypeScript</span>
                      <span className="text-sm text-muted-foreground">64%</span>
                    </div>
                    <Progress value={64} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Python</span>
                      <span className="text-sm text-muted-foreground">28%</span>
                    </div>
                    <Progress value={28} className="h-2" />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>CSS</span>
                      <span className="text-sm text-muted-foreground">8%</span>
                    </div>
                    <Progress value={8} className="h-2" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CheckCircle className="w-5 h-5" />
                    <span>Best Practices</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">Tests Present</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span className="text-sm">CI/CD Pipeline</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-blue-500" />
                      <span className="text-sm">Docker Ready</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <XCircle className="w-4 h-4 text-red-500" />
                      <span className="text-sm">Linting Config</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Notebook Insights Card */}
              {(artifact.notebooksFound && artifact.notebooksFound > 0) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <NotebookPen className="w-5 h-5" />
                      <span>Notebook Insights</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Code LOC (code cells only)</span>
                      <span className="font-semibold" data-testid="text-notebook-code-loc">
                        {artifact.notebookCodeLocTotal?.toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Notebooks found</span>
                      <span className="font-semibold" data-testid="text-notebooks-found">
                        {artifact.notebooksFound}
                      </span>
                    </div>
                    {artifact.notebookSummary && artifact.notebookSummary.length > 0 && (
                      <div>
                        <h5 className="text-sm font-medium mb-2">Top files by code LOC:</h5>
                        <div className="space-y-1">
                          {artifact.notebookSummary
                            .sort((a, b) => b.codeLoc - a.codeLoc)
                            .slice(0, 3)
                            .map((nb, index) => (
                              <div key={index} className="flex items-center justify-between text-xs">
                                <span className="text-muted-foreground truncate mr-2" title={nb.path}>
                                  {nb.path.split('/').pop()}
                                </span>
                                <span className="font-medium">{nb.codeLoc} LOC</span>
                              </div>
                            ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-2" data-testid="text-notebook-disclaimer">
                          💡 Markdown, outputs, and error tracebacks were ignored.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Live Tab */}
          <TabsContent value="live" className="space-y-6">
            {artifact.liveCheck ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Globe className="w-5 h-5" />
                      <span>Deployment Status</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Status Code</span>
                      <Badge 
                        variant={artifact.liveCheck.statusCode === 200 ? "default" : "destructive"}
                        data-testid="badge-status-code"
                      >
                        {artifact.liveCheck.statusCode} {artifact.liveCheck.statusCode === 200 ? "OK" : "Error"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">SSL</span>
                      <Badge 
                        variant={artifact.liveCheck.sslOk ? "default" : "destructive"}
                        data-testid="badge-ssl-status"
                      >
                        {artifact.liveCheck.sslOk ? "Valid" : "Invalid"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Load Time</span>
                      <span className="font-semibold" data-testid="text-load-time">
                        {artifact.liveCheck.ttfbMs}ms
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Type</span>
                      <Badge variant="outline" data-testid="badge-app-type">
                        {artifact.liveCheck.isFullstack ? "Full-stack" : "Static"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Routes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {artifact.liveCheck.routes?.map((route: any, index: number) => (
                        <div key={index} className="flex items-center justify-between text-sm">
                          <span className="font-mono" data-testid={`text-route-path-${index}`}>{route.path}</span>
                          <Badge 
                            variant={route.status === "OK" ? "default" : "destructive"}
                            data-testid={`badge-route-status-${index}`}
                          >
                            {route.status === "OK" ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                          </Badge>
                        </div>
                      ))}
                    </div>
                    
                    {artifact.liveCheck.apiEndpoints && artifact.liveCheck.apiEndpoints.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-medium mb-2">API Endpoints</h4>
                        <div className="space-y-1">
                          {artifact.liveCheck.apiEndpoints.map((endpoint: string, index: number) => (
                            <div key={index} className="text-sm font-mono text-muted-foreground" data-testid={`text-api-endpoint-${index}`}>
                              {endpoint}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-16">
                  <Globe className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No live deployment data</h3>
                  <p className="text-muted-foreground">Add a live URL to see deployment analysis</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Provenance Tab */}
          <TabsContent value="provenance" className="space-y-6">
            {artifact.provenance ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Fingerprint className="w-5 h-5" />
                    <span>Build Origin Analysis</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-medium">Classification</span>
                    <Badge 
                      variant={artifact.provenance.classification === 'HAND_BUILT' ? 'default' : 'secondary'}
                      data-testid="badge-provenance-classification"
                    >
                      {artifact.provenance.classification.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">AI Tool Detection</h4>
                    {artifact.provenance.fingerprints?.aiToolSignatures ? (
                      <div className="space-y-3">
                        {Object.entries(artifact.provenance.fingerprints.aiToolSignatures).map(([tool, sig]) => (
                          <div key={tool} className="border border-border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <span className="font-medium capitalize">{tool}</span>
                              <Badge 
                                variant={sig.detected ? "destructive" : "outline"}
                                className="text-xs"
                              >
                                {sig.detected ? 'DETECTED' : 'Not Found'}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Confidence: {Math.round(sig.confidence * 100)}%
                            </div>
                            {sig.patterns.length > 0 && (
                              <div className="mt-2">
                                <details className="text-xs">
                                  <summary className="cursor-pointer text-accent hover:text-accent/80">
                                    Show patterns ({sig.patterns.length})
                                  </summary>
                                  <ul className="mt-1 space-y-1 text-muted-foreground ml-4">
                                    {sig.patterns.slice(0, 3).map((pattern, i) => (
                                      <li key={i}>• {pattern}</li>
                                    ))}
                                  </ul>
                                </details>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-sm text-muted-foreground">
                        No AI tool signatures detected in available code.
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Confidence Score</h4>
                    <Progress value={(artifact.provenance.confidence || 0) * 100} className="h-3" />
                    <p className="text-sm text-muted-foreground mt-2">
                      {Math.round((artifact.provenance.confidence || 0) * 100)}% confidence
                    </p>
                  </div>

                  {artifact.provenance.notes && (
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <p className="text-sm" data-testid="text-provenance-notes">{artifact.provenance.notes}</p>
                    </div>
                  )}

                  {/* Suspicious Patterns */}
                  {artifact.provenance.fingerprints?.suspiciousPatterns && 
                   artifact.provenance.fingerprints.suspiciousPatterns.length > 0 && (
                    <div className="bg-yellow-500/10 border border-yellow-500/20 p-4 rounded-lg">
                      <h5 className="font-medium mb-2 text-yellow-700 dark:text-yellow-400">
                        <TriangleAlert className="w-4 h-4 inline mr-2" />
                        Suspicious Patterns
                      </h5>
                      <ul className="text-sm text-yellow-600 dark:text-yellow-300 space-y-1">
                        {artifact.provenance.fingerprints.suspiciousPatterns.slice(0, 3).map((pattern, i) => (
                          <li key={i}>• {pattern}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="bg-accent/10 border border-accent/20 p-4 rounded-lg">
                    <p className="text-sm text-accent">
                      <Shield className="w-4 h-4 inline mr-2" />
                      {artifact.provenance.classification === 'VIBECODED' 
                        ? 'AI-generated code can still demonstrate technical understanding when customized.' 
                        : 'Great products are hand-built, AI-assisted, or both.'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="text-center py-16">
                  <Fingerprint className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No provenance analysis</h3>
                  <p className="text-muted-foreground">Provenance detection is in progress</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Summary Tab */}
          <TabsContent value="summary" className="space-y-6">
            {artifact.summary ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Brain className="w-5 h-5" />
                      <span>AI Analysis</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-medium mb-2">Project Summary</h4>
                      <p className="text-muted-foreground" data-testid="text-ai-summary">
                        {artifact.summary.oneLiner}
                      </p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Key Evidence</h4>
                      <div className="space-y-2">
                        {artifact.summary.bullets?.map((bullet: string, index: number) => (
                          <div key={index} className="flex items-start space-x-2">
                            <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-sm" data-testid={`text-evidence-${index}`}>{bullet}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium mb-3">Skills Identified</h4>
                      <div className="flex flex-wrap gap-2">
                        {artifact.summary.skills?.map((skill: string, index: number) => (
                          <Badge key={index} variant="secondary" data-testid={`badge-skill-${index}`}>
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {artifact.summary.explanations && (
                      <div>
                        <h4 className="font-medium mb-3">Skill Explanations</h4>
                        <div className="space-y-3">
                          {Object.entries(artifact.summary.explanations).map(([skill, explanation]) => (
                            <div key={skill} className="bg-muted/50 p-3 rounded-lg">
                              <div className="font-medium text-sm text-accent mb-1">{skill}</div>
                              <p className="text-xs text-muted-foreground" data-testid={`text-skill-explanation-${skill}`}>
                                {explanation}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {artifact.evidence && artifact.evidence.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Evidence Details</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {artifact.evidence.map((evidence) => (
                          <div key={evidence.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                            <div className="flex items-center space-x-3">
                              <Badge variant="outline" data-testid={`badge-evidence-skill-${evidence.id}`}>
                                {evidence.skill.name}
                              </Badge>
                              <Badge 
                                variant={
                                  evidence.confidence === 'HIGH' ? 'default' : 
                                  evidence.confidence === 'MEDIUM' ? 'secondary' : 'outline'
                                }
                                data-testid={`badge-evidence-confidence-${evidence.id}`}
                              >
                                {evidence.confidence}
                              </Badge>
                            </div>
                            <Badge variant="outline" data-testid={`badge-evidence-visibility-${evidence.id}`}>
                              {evidence.visibility}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-16">
                  <Brain className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">AI analysis in progress</h3>
                  <p className="text-muted-foreground">Summary will be available shortly</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* PRD Tab */}
          <TabsContent value="prd" className="space-y-6">
            {artifact.prdReview ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <FileText className="w-5 h-5" />
                      <span>PRD Review</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      { key: 'problem', label: 'Problem Definition', icon: '🎯' },
                      { key: 'userJourney', label: 'User Journey', icon: '👤' },
                      { key: 'scope', label: 'Scope & Requirements', icon: '📋' },
                      { key: 'metrics', label: 'Success Metrics', icon: '📊' },
                      { key: 'risks', label: 'Risk Analysis', icon: '⚠️' },
                      { key: 'nextSteps', label: 'Next Steps', icon: '🚀' },
                      { key: 'strengths', label: 'Noteworthy Strengths', icon: '💪' },
                    ].map(({ key, label, icon }) => {
                      const content = artifact.prdReview?.[key as keyof typeof artifact.prdReview];
                      return content ? (
                        <div key={key} className="space-y-2">
                          <h4 className="font-medium flex items-center space-x-2">
                            <span>{icon}</span>
                            <span>{label}</span>
                          </h4>
                          <div className="bg-muted/50 p-4 rounded-lg">
                            <p className="text-sm" data-testid={`text-prd-${key}`}>{String(content)}</p>
                          </div>
                        </div>
                      ) : null;
                    })}
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-16">
                  <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No PRD uploaded</h3>
                  <p className="text-muted-foreground">Upload a PRD document to get detailed feedback</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
