import type { Metadata } from 'next';
import { InquirePage } from '@/views/InquirePage';

export const metadata: Metadata = {
  title: 'Contact & Hire Ram Chandu — UI/UX Designer',
  description:
    'Reach out to Mudedla Parsi Ram Chandu for UI/UX internships, full-time designer roles, freelance product redesigns, or Figma design systems.',
  alternates: { canonical: 'https://ramchandu.pages.dev/inquire' },
};

export default function Page() {
  return <InquirePage />;
}
