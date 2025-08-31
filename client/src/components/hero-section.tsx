import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Github, Upload, Shield } from "lucide-react";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-background to-accent/20"></div>
      
      {/* Floating elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-primary/10 rounded-full blur-xl animate-float"></div>
      <div className="absolute bottom-20 right-10 w-48 h-48 bg-accent/10 rounded-full blur-xl animate-float-delayed"></div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent" data-testid="text-hero-title">
            Proof, not just claims
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed" data-testid="text-hero-subtitle">
            Turn your GitHub repos, live projects, and PRDs into compelling proof cards. 
            <span className="text-accent font-medium"> You decide what to share.</span>
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <Link href="/onboarding">
            <Button 
              size="lg" 
              className="px-8 py-4 font-semibold text-lg transition-all transform hover:scale-105 shadow-lg"
              data-testid="button-hero-github"
            >
              <Github className="mr-2 w-5 h-5" />
              Connect GitHub
            </Button>
          </Link>
          <Link href="/onboarding">
            <Button 
              variant="outline" 
              size="lg" 
              className="px-8 py-4 font-semibold text-lg transition-all transform hover:scale-105"
              data-testid="button-hero-upload"
            >
              <Upload className="mr-2 w-5 h-5" />
              Upload Project
            </Button>
          </Link>
        </div>

        {/* Privacy Badge */}
        <div className="inline-flex items-center space-x-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-2 text-accent">
          <Shield className="w-4 h-4" />
          <span className="text-sm font-medium" data-testid="text-privacy-badge">
            Private by default • You control sharing
          </span>
        </div>
      </div>
    </section>
  );
}
