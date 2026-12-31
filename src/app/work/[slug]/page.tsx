import type { Metadata } from 'next';
import { PROJECTS } from '@/data/portfolio';
import { CaseStudyPage } from '@/views/CaseStudyPage';

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const project = PROJECTS.find((p) => p.slug === params.slug) ?? PROJECTS[0];
  return {
    title: `${project.title} — Case Study | Ram Chandu`,
    description: `${project.summary} Designed by Mudedla Parsi Ram Chandu (${project.role}).`,
    alternates: { canonical: `https://ramchandu.pages.dev/work/${project.slug}` },
    openGraph: {
      title: `${project.title} — Case Study | Ram Chandu`,
      description: project.summary,
      url: `https://ramchandu.pages.dev/work/${project.slug}`,
      images: project.image.startsWith('/images/projects/')
        ? [{ url: `https://ramchandu.pages.dev${project.image}` }]
        : undefined,
    },
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  return <CaseStudyPage slug={params.slug} />;
}
