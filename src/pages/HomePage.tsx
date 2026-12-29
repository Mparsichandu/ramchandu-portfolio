import React from 'react';
import { AboutStats } from '../components/AboutStats';
import { CapabilitiesRibbon } from '../components/CapabilitiesRibbon';
import { ContactFooter } from '../components/ContactFooter';
import { Hero } from '../components/Hero';
import { JourneySection } from '../components/JourneySection';
import { KineticStatement } from '../components/KineticStatement';
import { WaveMarquee } from '../components/WaveMarquee';
import { WorksSection } from '../components/WorksSection';
import { useRevealObserver } from '../hooks/useReveal';
import { useSeo } from '../hooks/useSeo';

export const HomePage: React.FC = () => {
  useRevealObserver('home');
  useSeo({
    title: 'Ram Chandu — UI/UX Designer | Mudedla Parsi Ram Chandu Portfolio',
    description:
      'Portfolio of Mudedla Parsi Ram Chandu — UI/UX Designer & Computer Science graduate (2026) from Trichy, India. Case studies in mobile UX, SaaS onboarding, Figma design systems, wireframing, and developer handoff.',
    path: '/',
  });

  return (
    <main>
      <Hero />
      <WaveMarquee />
      <KineticStatement />
      <AboutStats />
      <CapabilitiesRibbon />
      <WorksSection />
      <JourneySection />
      <ContactFooter />
    </main>
  );
};
