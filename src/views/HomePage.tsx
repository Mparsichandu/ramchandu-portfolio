'use client';

import React from 'react';
import { AboutStats } from '@/components/AboutStats';
import { CapabilitiesRibbon } from '@/components/CapabilitiesRibbon';
import { ContactFooter } from '@/components/ContactFooter';
import { Hero } from '@/components/Hero';
import { JourneySection } from '@/components/JourneySection';
import { KineticStatement } from '@/components/KineticStatement';
import { WaveMarquee } from '@/components/WaveMarquee';
import { WorksSection } from '@/components/WorksSection';
import { useRevealObserver } from '@/hooks/useReveal';

export const HomePage: React.FC = () => {
  useRevealObserver('home');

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
