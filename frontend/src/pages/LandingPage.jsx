import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../components/landing/HeroSection';
import AboutSection from '../components/landing/AboutSection';
import FeaturesSection from '../components/landing/FeaturesSection';
import PortfolioSection from '../components/landing/PortfolioSection';
import HowItWorksSection from '../components/landing/HowItWorksSection';
import ResearchSection from '../components/landing/ResearchSection';
import ContactSection from '../components/landing/ContactSection';
import Footer from '../components/landing/Footer';
import { scrollToSectionById, unlockBodyScroll } from '../utils/scrollToSection';

export default function LandingPage({ selectedFeature, onSelectFeature }) {
  const location = useLocation();
  const [prefilledEnquiry, setPrefilledEnquiry] = useState(null);

  useEffect(() => {
    document.title = 'Vivega Builders | Construction Cost Estimation & Delay Risk Platform';
    unlockBodyScroll();
    if (location.hash) {
      const targetId = location.hash.slice(1);
      scrollToSectionById(targetId, { delayMs: 60, focusTarget: false });
    }
  }, [location.hash]);

  return (
    <>
      <main id="main-content" tabIndex={-1}>
        <HeroSection />
        <AboutSection />
        <FeaturesSection
          selectedFeature={selectedFeature}
          onSelectFeature={onSelectFeature}
        />
        <PortfolioSection onUseEnquiryTemplate={setPrefilledEnquiry} />
        <HowItWorksSection />
        <ResearchSection />
        <ContactSection prefilledEnquiry={prefilledEnquiry} />
      </main>
      <Footer />
    </>
  );
}
