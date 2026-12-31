import type { Metadata } from 'next';
import { WorkArchivePage } from '@/views/WorkArchivePage';

export const metadata: Metadata = {
  title: 'Projects & Case Studies — Ram Chandu | UI/UX Designer',
  description:
    'Explore 6 UI/UX case studies and Chromatic visual editions by Mudedla Parsi Ram Chandu covering mobile-first redesigns, SaaS onboarding, Figma design systems, wireframes, and full-color graphic poster art.',
  alternates: { canonical: 'https://ramchandu.pages.dev/work' },
};

export default function Page() {
  return <WorkArchivePage />;
}
