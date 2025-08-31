import { HeroSection } from "@/components/hero-section";
import { InputCards } from "@/components/input-cards";
import { DashboardPreview } from "@/components/dashboard-preview";
import { PrivacySection } from "@/components/privacy-section";
import { SkillVisualization } from "@/components/skill-visualization";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSection />
      <InputCards />
      <DashboardPreview />
      <PrivacySection />
      <SkillVisualization />
      <Footer />
    </div>
  );
}
