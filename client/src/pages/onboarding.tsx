import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Upload, Github, Globe, FileText, Plus, Zap } from "lucide-react";

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const githubMutation = useMutation({
    mutationFn: async (repoUrl: string) => {
      const response = await apiRequest("POST", "/api/ingest/github", { repoUrl });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "GitHub Repository Added",
        description: "Analysis started. Check your dashboard for progress.",
      });
      // Force clear all cache and refetch
      queryClient.removeQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setTimeout(() => setLocation("/dashboard"), 1500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add GitHub repository. Please try again.",
        variant: "destructive",
      });
    },
  });

  const urlMutation = useMutation({
    mutationFn: async (appUrl: string) => {
      const response = await apiRequest("POST", "/api/ingest/url", { appUrl });
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Live URL Added",
        description: "Analysis started. Check your dashboard for progress.",
      });
      // Force clear all cache and refetch
      queryClient.removeQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setTimeout(() => setLocation("/dashboard"), 1500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add live URL. Please try again.",
        variant: "destructive",
      });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: { fileName: string; fileType: string }) => {
      const response = await apiRequest("POST", "/api/upload", formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "File Uploaded",
        description: "Your project has been uploaded successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setTimeout(() => setLocation("/dashboard"), 1500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    },
  });

  const agentMutation = useMutation({
    mutationFn: async (agentData: { mode: string; url?: string; repo_url?: string; visibility: string }) => {
      const response = await apiRequest("POST", "/api/agent/run", agentData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Agent Analysis Started",
        description: "Autonomous analysis is running. Check your dashboard for results.",
      });
      queryClient.removeQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setTimeout(() => setLocation("/dashboard"), 1500);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start agent analysis. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGithubSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const repoUrl = formData.get("repoUrl") as string;
    if (repoUrl) {
      githubMutation.mutate(repoUrl);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const appUrl = formData.get("appUrl") as string;
    if (appUrl) {
      urlMutation.mutate(appUrl);
    }
  };

  const handleUploadSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const fileName = formData.get("fileName") as string;
    const fileType = formData.get("fileType") as string;
    if (fileName && fileType) {
      uploadMutation.mutate({ fileName, fileType });
    }
  };

  const handleAgentSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const url = formData.get("agentUrl") as string;
    const repo_url = formData.get("agentRepoUrl") as string;
    
    if (url || repo_url) {
      agentMutation.mutate({ 
        mode: "auto", 
        url: url || undefined,
        repo_url: repo_url || undefined,
        visibility: "PRIVATE" 
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
            Choose your starting point
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Multiple ways to showcase your work. Analysis is opt-in and private by default.
          </p>
          <div className="inline-flex items-center space-x-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 text-accent mt-6">
            <i className="fas fa-lock text-sm"></i>
            <span className="text-sm font-medium">You're in control • Analysis is opt-in and private by default</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          
          {/* Agent Auto Analysis Card */}
          <Card className={`cursor-pointer transition-all duration-300 hover:scale-105 gradient-border glass-effect ${activeCard === 'agent' ? 'ring-2 ring-primary' : ''} md:col-span-2 lg:col-span-1`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">Run Agent (Auto)</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4 text-center">
                Autonomous analysis of live apps and repositories
              </p>
              
              {activeCard === 'agent' ? (
                <form onSubmit={handleAgentSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="agentUrl">Live URL (Optional)</Label>
                    <Input
                      id="agentUrl"
                      name="agentUrl"
                      placeholder="https://your-app.com"
                      data-testid="input-agent-url"
                    />
                  </div>
                  <div>
                    <Label htmlFor="agentRepoUrl">Repo URL (Optional)</Label>
                    <Input
                      id="agentRepoUrl"
                      name="agentRepoUrl"
                      placeholder="https://github.com/user/repo"
                      data-testid="input-agent-repo"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700" 
                    disabled={agentMutation.isPending}
                    data-testid="button-agent-submit"
                  >
                    {agentMutation.isPending ? "Agent Running..." : "Run Agent Analysis"}
                  </Button>
                </form>
              ) : (
                <Button 
                  onClick={() => setActiveCard('agent')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-agent-connect"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Run Agent (Auto)
                </Button>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mt-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Autonomous planning</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Multi-tool orchestration</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Comprehensive reports</span>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* GitHub Profile Card */}
          <Card className={`cursor-pointer transition-all duration-300 hover:scale-105 gradient-border glass-effect ${activeCard === 'github' ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/70 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Github className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">GitHub Repository</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4 text-center">
                Add a specific repository URL for detailed code analysis
              </p>
              
              {activeCard === 'github' ? (
                <form onSubmit={handleGithubSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="repoUrl">Repository URL</Label>
                    <Input
                      id="repoUrl"
                      name="repoUrl"
                      placeholder="https://github.com/username/repo"
                      required
                      data-testid="input-github-url"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={githubMutation.isPending}
                    data-testid="button-github-submit"
                  >
                    {githubMutation.isPending ? "Analyzing..." : "Analyze Repository"}
                  </Button>
                </form>
              ) : (
                <Button 
                  onClick={() => setActiveCard('github')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-github-connect"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Connect Repository
                </Button>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mt-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Code complexity analysis</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Best practices detection</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Skill extraction</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Live URL Card */}
          <Card className={`cursor-pointer transition-all duration-300 hover:scale-105 gradient-border glass-effect ${activeCard === 'url' ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">Live URL</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4 text-center">
                Test deployed applications with automated checks
              </p>
              
              {activeCard === 'url' ? (
                <form onSubmit={handleUrlSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="appUrl">Application URL</Label>
                    <Input
                      id="appUrl"
                      name="appUrl"
                      placeholder="https://your-app.com"
                      required
                      data-testid="input-live-url"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={urlMutation.isPending}
                    data-testid="button-url-submit"
                  >
                    {urlMutation.isPending ? "Testing..." : "Test Deployment"}
                  </Button>
                </form>
              ) : (
                <Button 
                  onClick={() => setActiveCard('url')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-url-connect"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Live URL
                </Button>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mt-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Performance metrics</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>SSL verification</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Route discovery</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upload Project Card */}
          <Card className={`cursor-pointer transition-all duration-300 hover:scale-105 gradient-border glass-effect ${activeCard === 'upload' ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">Upload Project</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4 text-center">
                Upload project files or documentation for analysis
              </p>
              
              {activeCard === 'upload' ? (
                <form onSubmit={handleUploadSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="fileName">File Name</Label>
                    <Input
                      id="fileName"
                      name="fileName"
                      placeholder="my-awesome-project.zip"
                      required
                      data-testid="input-upload-filename"
                    />
                  </div>
                  <div>
                    <Label htmlFor="fileType">File Type</Label>
                    <Input
                      id="fileType"
                      name="fileType"
                      placeholder="application/zip"
                      required
                      data-testid="input-upload-filetype"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={uploadMutation.isPending}
                    data-testid="button-upload-submit"
                  >
                    {uploadMutation.isPending ? "Uploading..." : "Upload Project"}
                  </Button>
                </form>
              ) : (
                <Button 
                  onClick={() => setActiveCard('upload')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-upload-connect"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Upload Files
                </Button>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mt-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>ZIP, PDF, DOCX, IPYNB</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Secure file processing</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Privacy-first analysis</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* PRD Upload Card */}
          <Card className={`cursor-pointer transition-all duration-300 hover:scale-105 gradient-border glass-effect ${activeCard === 'prd' ? 'ring-2 ring-primary' : ''}`}>
            <CardHeader className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <CardTitle className="text-xl">PRD Upload</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm mb-4 text-center">
                Get constructive feedback on Product Requirements Documents
              </p>
              
              {activeCard === 'prd' ? (
                <form onSubmit={handleUploadSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="prdFile">PRD Document</Label>
                    <Input
                      id="prdFile"
                      name="fileName"
                      placeholder="product-requirements.pdf"
                      required
                      data-testid="input-prd-filename"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Brief Description (Optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Brief description of your PRD..."
                      data-testid="textarea-prd-description"
                    />
                  </div>
                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={uploadMutation.isPending}
                    data-testid="button-prd-submit"
                  >
                    {uploadMutation.isPending ? "Uploading..." : "Upload PRD"}
                  </Button>
                </form>
              ) : (
                <Button 
                  onClick={() => setActiveCard('prd')} 
                  variant="outline" 
                  className="w-full"
                  data-testid="button-prd-connect"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Upload PRD
                </Button>
              )}

              <div className="space-y-2 text-xs text-muted-foreground mt-4">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Structure review</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Content analysis</span>
                </div>
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-2"></div>
                  <span>Improvement suggestions</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-12">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/dashboard")}
            data-testid="button-skip-onboarding"
          >
            Skip for now
          </Button>
        </div>
      </div>
    </div>
  );
}
