import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArtifactWithDetails } from "@shared/schema";
import { 
  Server, 
  Globe, 
  Brain, 
  Fingerprint, 
  FileText, 
  ExternalLink,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Shield,
  NotebookPen
} from "lucide-react";

interface ProofCardProps {
  artifact: ArtifactWithDetails;
}

const getSourceIcon = (source: string) => {
  switch (source) {
    case 'github':
      return Server;
    case 'url':
      return Globe;
    case 'upload':
      return FileText;
    default:
      return FileText;
  }
};

const getVisibilityColor = (visibility: string) => {
  switch (visibility) {
    case 'PUBLIC':
      return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'SKILL_ONLY':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'PRIVATE':
      return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
    default:
      return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const getConfidenceColor = (confidence: string) => {
  switch (confidence) {
    case 'HIGH':
      return 'text-green-500';
    case 'MEDIUM': 
      return 'text-yellow-500';
    case 'EMERGING':
      return 'text-orange-500';
    default:
      return 'text-gray-500';
  }
};

const getClassificationColor = (classification: string) => {
  switch (classification) {
    case 'HAND_BUILT':
      return 'bg-green-500/10 text-green-500 border-green-500/20';
    case 'AI_SEEDED_CUSTOMIZED':
      return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'VIBECODED':
      return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    case 'GENERATED':
      return 'bg-orange-500/10 text-orange-500 border-orange-500/20';
    default:
      return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
};

const formatTimeAgo = (date: Date | string) => {
  const now = new Date();
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  const diffInHours = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60));
  
  if (diffInHours < 1) return 'Just now';
  if (diffInHours < 24) return `${diffInHours}h ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  const diffInWeeks = Math.floor(diffInDays / 7);
  return `${diffInWeeks}w ago`;
};

export function ProofCard({ artifact }: ProofCardProps) {
  const SourceIcon = getSourceIcon(artifact.source);
  const hasAnalysis = artifact.summary || artifact.liveCheck || artifact.provenance || artifact.prdReview;

  return (
    <Card className="group hover:shadow-lg hover:border-primary/50 transition-all duration-300" data-testid={`card-proof-${artifact.id}`}>
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
              <SourceIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base font-semibold" data-testid={`text-artifact-title-${artifact.id}`}>
                {artifact.title}
              </CardTitle>
              <p className="text-xs text-muted-foreground" data-testid={`text-artifact-date-${artifact.id}`}>
                {artifact.createdAt ? formatTimeAgo(artifact.createdAt) : 'Recently'}
              </p>
            </div>
          </div>
          <Badge 
            variant="outline" 
            className={getVisibilityColor(artifact.visibility)}
            data-testid={`badge-visibility-${artifact.id}`}
          >
            {artifact.visibility}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* URL Link */}
        {artifact.url && (
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground truncate mr-2">Source:</span>
            <a 
              href={artifact.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-accent hover:text-accent/80 flex items-center space-x-1 transition-colors"
              data-testid={`link-artifact-url-${artifact.id}`}
            >
              <span className="truncate">View</span>
              <ExternalLink className="w-3 h-3 flex-shrink-0" />
            </a>
          </div>
        )}

        {/* Analysis Status */}
        <div className="space-y-2">
          <h4 className="text-sm font-medium">Analysis Status</h4>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center space-x-2" data-testid={`status-infra-${artifact.id}`}>
              <Server className="w-3 h-3" />
              <span>Infra</span>
              {artifact.summary ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <Clock className="w-3 h-3 text-yellow-500" />
              )}
            </div>
            
            <div className="flex items-center space-x-2" data-testid={`status-live-${artifact.id}`}>
              <Globe className="w-3 h-3" />
              <span>Live</span>
              {artifact.liveCheck ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <XCircle className="w-3 h-3 text-gray-400" />
              )}
            </div>
            
            <div className="flex items-center space-x-2" data-testid={`status-ai-${artifact.id}`}>
              <Brain className="w-3 h-3" />
              <span>AI</span>
              {artifact.summary ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <Clock className="w-3 h-3 text-yellow-500" />
              )}
            </div>
            
            <div className="flex items-center space-x-2" data-testid={`status-provenance-${artifact.id}`}>
              <Fingerprint className="w-3 h-3" />
              <span>Origin</span>
              {artifact.provenance ? (
                <CheckCircle className="w-3 h-3 text-green-500" />
              ) : (
                <Clock className="w-3 h-3 text-yellow-500" />
              )}
            </div>
          </div>
        </div>

        {/* Quick Insights */}
        {hasAnalysis && (
          <div className="space-y-3">
            {/* Live Check Insights */}
            {artifact.liveCheck && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">Live Status</span>
                  <Badge 
                    variant={artifact.liveCheck.statusCode === 200 ? "default" : "destructive"}
                    className="text-xs px-2 py-0"
                    data-testid={`badge-live-status-${artifact.id}`}
                  >
                    {artifact.liveCheck.statusCode}
                  </Badge>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-muted-foreground">Load time:</span>
                    <span className="ml-1 font-medium" data-testid={`text-load-time-${artifact.id}`}>
                      {artifact.liveCheck.ttfbMs}ms
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">SSL:</span>
                    <span className={`ml-1 font-medium ${artifact.liveCheck.sslOk ? 'text-green-500' : 'text-red-500'}`}>
                      {artifact.liveCheck.sslOk ? 'Valid' : 'Invalid'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Infra Insights */}
            {artifact.liveCheck && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">Infrastructure</span>
                  <Badge variant="outline" className="text-xs px-2 py-0">
                    {artifact.source === 'github' ? 'Repository' : 'Live Site'}
                  </Badge>
                </div>
                
                {artifact.source === 'github' ? (
                  // Show repository metrics for GitHub sources
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Commits:</span>
                      <span className="ml-1 font-medium">
                        {artifact.provenance?.commitProfile?.totalCommits || 'Unknown'}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Authors:</span>
                      <span className="ml-1 font-medium">
                        {artifact.provenance?.commitProfile?.authorCount || 'Unknown'}
                      </span>
                    </div>
                  </div>
                ) : (
                  // Show honest message for URL sources
                  <div className="text-xs text-muted-foreground">
                    <div className="mb-1">🔗 No linked repository found</div>
                    <div>Repository may be private or not connected</div>
                  </div>
                )}
              </div>
            )}

            {/* AI Summary Insights */}
            {artifact.summary && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">AI Analysis</span>
                  <Badge variant="outline" className="text-xs px-2 py-0 bg-accent/10 text-accent">
                    Complete
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2" data-testid={`text-ai-summary-${artifact.id}`}>
                  {artifact.summary.oneLiner}
                </p>
                <div className="flex flex-wrap gap-1">
                  {artifact.summary.skills?.slice(0, 3).map((skill, index) => (
                    <Badge key={index} variant="outline" className="text-xs px-2 py-0" data-testid={`badge-skill-${artifact.id}-${index}`}>
                      {skill}
                    </Badge>
                  ))}
                  {(artifact.summary.skills?.length || 0) > 3 && (
                    <Badge variant="outline" className="text-xs px-2 py-0">
                      +{(artifact.summary.skills?.length || 0) - 3}
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Provenance Insights */}
            {artifact.provenance && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium">Build Origin</span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs px-2 py-0 ${getClassificationColor(artifact.provenance.classification)}`}
                    data-testid={`badge-provenance-${artifact.id}`}
                  >
                    {artifact.provenance.classification === 'VIBECODED' ? 'AI Generated' : 
                     artifact.provenance.classification.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex-1">
                    <Progress 
                      value={(artifact.provenance.confidence || 0) * 100} 
                      className="h-2" 
                    />
                  </div>
                  <span className="text-xs text-muted-foreground" data-testid={`text-confidence-${artifact.id}`}>
                    {Math.round((artifact.provenance.confidence || 0) * 100)}%
                  </span>
                </div>
              </div>
            )}

            {/* Evidence Count */}
            {artifact.evidence && artifact.evidence.length > 0 && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Evidence found:</span>
                <div className="flex items-center space-x-1">
                  <span className="font-medium" data-testid={`text-evidence-count-${artifact.id}`}>
                    {artifact.evidence.length} skills
                  </span>
                  <div className="flex items-center space-x-1">
                    {artifact.evidence.filter(e => e.confidence === 'HIGH').length > 0 && (
                      <div className="w-2 h-2 bg-green-500 rounded-full" title="High confidence"></div>
                    )}
                    {artifact.evidence.filter(e => e.confidence === 'MEDIUM').length > 0 && (
                      <div className="w-2 h-2 bg-yellow-500 rounded-full" title="Medium confidence"></div>
                    )}
                    {artifact.evidence.filter(e => e.confidence === 'EMERGING').length > 0 && (
                      <div className="w-2 h-2 bg-orange-500 rounded-full" title="Emerging skill"></div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Notebook Insights */}
            {(artifact.notebooksFound && artifact.notebooksFound > 0) && (
              <div className="bg-muted/50 p-3 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium flex items-center space-x-1">
                    <NotebookPen className="w-3 h-3" />
                    <span>Notebooks</span>
                  </span>
                  <Badge variant="outline" className="text-xs px-2 py-0">
                    {artifact.notebooksFound} · {artifact.notebookCodeLocTotal} LOC
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  Code cells only, markdown and outputs ignored
                </div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center space-x-2 pt-2">
          <Link href={`/artifact/${artifact.id}`} className="flex-1">
            <Button variant="outline" size="sm" className="w-full" data-testid={`button-view-details-${artifact.id}`}>
              View Details
            </Button>
          </Link>
          <Button variant="ghost" size="sm" data-testid={`button-share-${artifact.id}`}>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
