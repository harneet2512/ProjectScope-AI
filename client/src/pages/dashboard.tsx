import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { ProofCard } from "@/components/proof-card";
import { ArtifactWithDetails } from "@shared/schema";
import { Plus, Share, Github, Globe, Upload, FileText } from "lucide-react";

export default function Dashboard() {
  const { data: artifacts = [], isLoading, refetch } = useQuery<ArtifactWithDetails[]>({
    queryKey: ["/api/portfolio"],
    staleTime: 0,
    gcTime: 0,
  });

  // Force refresh every time component mounts
  React.useEffect(() => {
    refetch();
  }, [refetch]);

  const getEmptyStateContent = () => (
    <div className="text-center py-16">
      <div className="w-24 h-24 bg-muted/50 rounded-full flex items-center justify-center mx-auto mb-6">
        <Plus className="w-12 h-12 text-muted-foreground" />
      </div>
      <h3 className="text-2xl font-semibold mb-4">Start building your proof portfolio</h3>
      <p className="text-muted-foreground mb-8 max-w-md mx-auto">
        Add your first project to generate proof cards that showcase your skills and experience.
      </p>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
        <Link href="/onboarding">
          <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center space-y-2" data-testid="button-add-github">
            <Github className="w-6 h-6" />
            <span className="text-xs">GitHub Repo</span>
          </Button>
        </Link>
        <Link href="/onboarding">
          <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center space-y-2" data-testid="button-add-url">
            <Globe className="w-6 h-6" />
            <span className="text-xs">Live URL</span>
          </Button>
        </Link>
        <Link href="/onboarding">
          <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center space-y-2" data-testid="button-add-upload">
            <Upload className="w-6 h-6" />
            <span className="text-xs">Upload</span>
          </Button>
        </Link>
        <Link href="/onboarding">
          <Button variant="outline" className="w-full h-auto p-4 flex flex-col items-center space-y-2" data-testid="button-add-prd">
            <FileText className="w-6 h-6" />
            <span className="text-xs">PRD Review</span>
          </Button>
        </Link>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 bg-muted rounded"></div>
                    <div className="h-3 bg-muted rounded w-5/6"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-dashboard-title">Your ProjectScope Portfolio</h1>
            <p className="text-muted-foreground">Showcase your technical skills with evidence-backed proof cards</p>
          </div>
          <div className="flex items-center space-x-4">
            <Link href="/onboarding">
              <Button data-testid="button-add-project">
                <Plus className="w-4 h-4 mr-2" />
                Add Project
              </Button>
            </Link>
            <Button variant="outline" data-testid="button-share-portfolio">
              <Share className="w-4 h-4 mr-2" />
              Share Portfolio
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        {artifacts.length > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary" data-testid="stat-total-projects">{artifacts.length}</div>
                <div className="text-xs text-muted-foreground">Total Projects</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-accent" data-testid="stat-live-deployments">
                  {artifacts.filter(a => a.liveCheck).length}
                </div>
                <div className="text-xs text-muted-foreground">Live Deployments</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-500" data-testid="stat-skills-identified">
                  {new Set(artifacts.flatMap(a => a.evidence?.map(e => e.skill.name) || [])).size}
                </div>
                <div className="text-xs text-muted-foreground">Skills Identified</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-500" data-testid="stat-proof-cards">
                  {artifacts.filter(a => a.summary || a.liveCheck || a.provenance).length}
                </div>
                <div className="text-xs text-muted-foreground">Proof Cards</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Proof Cards Grid */}
        {artifacts.length === 0 ? (
          <Card>{getEmptyStateContent()}</Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="grid-proof-cards">
            {artifacts.map((artifact) => (
              <ProofCard key={artifact.id} artifact={artifact} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
