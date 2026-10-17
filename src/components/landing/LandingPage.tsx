import React from 'react';
import { LandingNavbar } from './LandingNavbar';
import { HeroSection } from './HeroSection';
import { ProductShowcaseSection } from './ProductShowcaseSection';
import { KeyMetricsSection } from './KeyMetricsSection';
import { FeatureGridSection } from './FeatureGridSection';
import { HowItWorksSection } from './HowItWorksSection';
import { IntelligenceSection } from './IntelligenceSection';
import { AnalyticsSection } from './AnalyticsSection';
import { SecuritySection } from './SecuritySection';
import { TestimonialsSection } from './TestimonialsSection';
import { FaqSection } from './FaqSection';
import { FinalCtaSection } from './FinalCtaSection';
import { LandingFooter } from './LandingFooter';

interface LandingPageProps {
  onLaunchApp: () => void;
  onOpenAiChat?: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLaunchApp, onOpenAiChat }) => {
  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5] font-sans selection:bg-[#FF6A00]/30 selection:text-white">
      {/* 1. Floating Glassmorphic Navigation */}
      <LandingNavbar
        onLaunchApp={onLaunchApp}
        onNavigateSection={scrollToSection}
        onOpenAiChat={onOpenAiChat}
      />

      <main>
        {/* 2. Spectacular Hero Section */}
        <HeroSection
          onLaunchApp={onLaunchApp}
          onExploreSyllabus={() => scrollToSection('showcase')}
        />

        {/* 3. Product Showcase Section */}
        <ProductShowcaseSection onLaunchApp={onLaunchApp} />

        {/* 4. Key Metrics Section */}
        <KeyMetricsSection />

        {/* 5. Asymmetric Feature Grid Section */}
        <FeatureGridSection onLaunchApp={onLaunchApp} />

        {/* 6. How It Works Section */}
        <HowItWorksSection onLaunchApp={onLaunchApp} />

        {/* 7. AI & Intelligence Section */}
        <IntelligenceSection onLaunchApp={onLaunchApp} />

        {/* 8. Analytics & Data Visualization Section */}
        <AnalyticsSection onLaunchApp={onLaunchApp} />

        {/* 9. Security & Competition Grade Integrity Section */}
        <SecuritySection />

        {/* 10. Testimonials Section */}
        <TestimonialsSection />

        {/* 11. FAQ Section */}
        <FaqSection />

        {/* 12. Final CTA Banner */}
        <FinalCtaSection onLaunchApp={onLaunchApp} />
      </main>

      {/* 14. Comprehensive Sleek Dark Footer */}
      <LandingFooter
        onLaunchApp={onLaunchApp}
        onNavigateSection={scrollToSection}
      />
    </div>
  );
};
