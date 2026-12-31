import type { Metadata, Viewport } from 'next';
import '@/styles/tokens.css';
import '@/styles/global.css';
import { ClientShell } from '@/components/ClientShell';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#10110f',
};

export const metadata: Metadata = {
  metadataBase: new URL('https://ramchandu.pages.dev'),
  title: 'Ram Chandu — UI/UX Designer | Mudedla Parsi Ram Chandu Portfolio',
  description:
    'Portfolio of Mudedla Parsi Ram Chandu — UI/UX Designer & Computer Science graduate (2026) based in Madhapur, Hyderabad, India. Case studies in mobile UX, SaaS onboarding, Figma design systems, wireframing, developer handoff, and Three.js visual artbooks.',
  keywords: [
    'Ram Chandu',
    'Mudedla Parsi Ram Chandu',
    'UI/UX Designer',
    'Product Designer',
    'Figma Design Systems',
    'UX Researcher',
    'Hyderabad',
    'Madhapur',
    'India',
    'SoundSync',
    'StoreLens',
    'Juice Ordering App',
    'StudentNest',
    'Chromatic Editions',
    'Portfolio',
  ],
  authors: [{ name: 'Mudedla Parsi Ram Chandu' }],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  verification: {
    google: 'uqmIg0CVfvRRepsbUeXZpvLha8Fx7lzWJ0Aacir7DHg',
  },
  alternates: {
    canonical: 'https://ramchandu.pages.dev/',
  },
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.png', sizes: '128x128', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
  openGraph: {
    type: 'website',
    siteName: 'RAMCHANDU.DESIGN',
    locale: 'en_IN',
    title: 'Ram Chandu — UI/UX Designer | Mudedla Parsi Ram Chandu Portfolio',
    description:
      'UI/UX Designer transforming complex workflows into clear, accessible web and mobile experiences, developer-ready Figma design systems, and interactive visual editions.',
    url: 'https://ramchandu.pages.dev/',
    images: [
      {
        url: 'https://ramchandu.pages.dev/og-preview.jpg',
        width: 1200,
        height: 630,
        alt: 'Ram Chandu — UI/UX Designer Portfolio',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ram Chandu — UI/UX Designer | Mudedla Parsi Ram Chandu Portfolio',
    description:
      'UI/UX case studies, SaaS onboarding, Figma design systems, wireframes, and Chromatic graphic editions by Mudedla Parsi Ram Chandu.',
    images: ['https://ramchandu.pages.dev/og-preview.jpg'],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': 'https://ramchandu.pages.dev/#person',
      name: 'Mudedla Parsi Ram Chandu',
      alternateName: ['Ram Chandu', 'ramchandu.design'],
      jobTitle: 'UI/UX Designer',
      description:
        'Computer Science graduate (2026) and UI/UX Designer specializing in user research, wireframing, interactive prototyping, mobile-first interfaces, and scalable Figma design systems.',
      url: 'https://ramchandu.pages.dev/',
      image: 'https://ramchandu.pages.dev/og-preview.jpg',
      email: 'mailto:parsiramchandu@gmail.com',
      telephone: '+91-9361921485',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Madhapur, Hyderabad',
        addressRegion: 'Telangana',
        addressCountry: 'IN',
      },
      alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Dhanalakshmi Srinivasan University, Trichy',
      },
      knowsLanguage: ['English', 'Telugu', 'Tamil'],
      knowsAbout: [
        'UI/UX Design',
        'User Research',
        'Wireframing',
        'Information Architecture',
        'Figma',
        'Design Systems',
        'Design Tokens',
        'Interactive Prototyping',
        'Next.js',
        'Three.js',
        'React.js',
      ],
      sameAs: [
        'https://www.linkedin.com/in/mudedla-parsi-ram-chandu-1753782b1',
        'https://github.com/Mparsichandu',
        'https://ramchanduportfolio.framer.website',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://ramchandu.pages.dev/#website',
      url: 'https://ramchandu.pages.dev/',
      name: 'RAMCHANDU.DESIGN — Ram Chandu UI/UX Portfolio',
      description: 'Portfolio and UI/UX case studies of Mudedla Parsi Ram Chandu.',
      inLanguage: 'en-IN',
      publisher: { '@id': 'https://ramchandu.pages.dev/#person' },
    },
    {
      '@type': 'ItemList',
      name: 'Selected UI/UX Case Studies & Creative Editions',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'SoundSync – Opportunities Redesign', url: 'https://ramchandu.pages.dev/work/soundsync' },
        { '@type': 'ListItem', position: 2, name: 'StoreLens – Onboarding & Design System', url: 'https://ramchandu.pages.dev/work/storelens' },
        { '@type': 'ListItem', position: 3, name: 'Juice Ordering App', url: 'https://ramchandu.pages.dev/work/juice-ordering-app' },
        { '@type': 'ListItem', position: 4, name: 'Home Interior Design Website Wireframe', url: 'https://ramchandu.pages.dev/work/home-interior-wireframe' },
        { '@type': 'ListItem', position: 5, name: 'StudentNest', url: 'https://ramchandu.pages.dev/work/studentnest' },
        { '@type': 'ListItem', position: 6, name: 'Chromatic Editions – Graphic Poster Series', url: 'https://ramchandu.pages.dev/work/chromatic-editions' },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://api.fontshare.com/v2/css?f[]=general-sans@500,600,700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Montserrat:wght@800;900&family=Quicksand:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </head>
      <body>
        <ClientShell>{children}</ClientShell>
      </body>
    </html>
  );
}
