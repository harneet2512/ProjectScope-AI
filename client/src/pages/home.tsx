import { HeroSection } from "@/components/hero-section";
import { InputCards } from "@/components/input-cards";
import { DashboardPreview } from "@/components/dashboard-preview";
import { PrivacySection } from "@/components/privacy-section";
import { SkillVisualization } from "@/components/skill-visualization";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { useQuery } from "@tanstack/react-query";
import { ArtifactWithDetails } from "@/lib/types";

export default function Home() {
  // Fetch real portfolio data for skill visualization
  const { data: artifacts = [] } = useQuery<ArtifactWithDetails[]>({
    queryKey: ["/api/portfolio"],
    staleTime: 0,
    gcTime: 0,
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <InputCards />
      <DashboardPreview />
      <PrivacySection />
      <SkillVisualization artifacts={artifacts} />
      <Footer />
    </div>
  );
}
