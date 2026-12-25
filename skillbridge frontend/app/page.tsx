import type { Metadata } from "next";

import {
  LandingNavbar,
  HeroSection,
  ValueStrip,
  ProblemSection,
  HowItWorks,
  FeaturesSection,
  CareerPathwayPreview,
  SkillGapPreview,
  SimulatorPreview,
  LearningRoadmapPreview,
  WhySkillBridge,
  FinalCTA,
  FAQSection,
  LandingFooter,
} from "@/components/landing";

export const metadata: Metadata = {
  title: "SkillBridge AI — Intelligent Skill-to-Career Discovery & Transition Platform",
  description:
    "Discover your existing skills, explore career opportunities, identify skill gaps, and build a personalized path toward your next career.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-surface-main text-text-primary">
      <LandingNavbar />

      <main>
        <HeroSection />
        <ValueStrip />
        <ProblemSection />
        <HowItWorks />
        <FeaturesSection />
        <CareerPathwayPreview />
        <SkillGapPreview />
        <SimulatorPreview />
        <LearningRoadmapPreview />
        <WhySkillBridge />
        <FinalCTA />
        <FAQSection />
        <LandingFooter />
      </main>
    </div>
  );
}
