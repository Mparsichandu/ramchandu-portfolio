export type ProjectCategory =
  | 'Mobile'
  | 'Web'
  | 'Design System'
  | 'Research'
  | 'Wireframe'
  | 'Illustration';

export interface ProjectGalleryItem {
  src: string;
  caption: string;
  bg?: string;
}

export interface ComparisonRow {
  dimension: string;
  existing: string;
  mine: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  detail: string;
}

export interface ImpactStat {
  value: string;
  label: string;
}

export interface ProjectCaseStudy {
  impactStats: ImpactStat[];
  whatWeDid: ProcessStep[];
  whatWeAchieved: string[];
  comparison: ComparisonRow[];
  takeaway: string;
}

export interface Project {
  slug: string;
  index: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  date?: string;
  yearLabel: string;
  categories: ProjectCategory[];
  tags: string[];
  image: string;
  coverFit?: 'cover' | 'contain' | 'contain-flush';
  coverBg?: string;
  gallery?: ProjectGalleryItem[];
  figmaUrl?: string;
  isLiveFigma: boolean;
  role: string;
  scope: string;
  summary: string;
  problem: string;
  solution: string;
  highlights: string[];
  tools: string[];
  caseStudy: ProjectCaseStudy;
}

export interface Capability {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  glyph: 'spark' | 'tri' | 'clover' | 'sqcirc' | 'orbit' | 'cross';
  skills: { name: string; detail: string }[];
}

export const PROFILE = {
  fullName: 'Mudedla Parsi Ram Chandu',
  shortName: 'Ram Chandu',
  brandPrefix: 'ramchandu',
  brandExt: 'design',
  role: 'UI/UX Designer',
  tagline: 'Computer Science Graduate (2026) · UI/UX Designer',
  email: 'parsiramchandu@gmail.com',
  emailUser: 'parsiramchandu',
  emailDomain: 'gmail',
  emailTld: '.com',
  phone: '+91-9361921485',
  phoneHref: 'tel:+919361921485',
  location: 'Madhapur, Hyderabad, India · IST (GMT+5:30)',
  locationShort: 'Hyderabad, Madhapur · IST',
  linkedin: 'https://www.linkedin.com/in/mudedla-parsi-ram-chandu-1753782b1',
  framerPortfolio: 'https://ramchanduportfolio.framer.website',
  education: {
    degree: 'B.Tech, Computer Science & Engineering',
    school: 'Dhanalakshmi Srinivasan University, Trichy',
    period: '2022 – 2026',
    cgpa: '7.89',
  },
  languages: ['English', 'Telugu', 'Tamil'],
  summary:
    'Computer Science graduate (2026) and UI/UX Designer who transforms complex workflows into clear, accessible web and mobile experiences. Skilled in user research, wireframing, interactive prototyping, and scalable design systems in Figma. A strong technical foundation lets me bridge design and engineering, delivering developer-ready handoffs through Dev Mode that stay true to the design intent.',
  availability: [
    'UI/UX Internships',
    'Full-time Designer',
    'Freelance Projects',
    'Design Systems',
  ],
};

export const PROJECTS: Project[] = [
  {
    slug: 'soundsync',
    index: '01',
    title: 'SoundSync – Opportunities Redesign',
    shortTitle: 'SoundSync',
    subtitle: 'End-to-End Mobile App, System & Pitch',
    date: 'Aug 2026',
    yearLabel: '2026',
    categories: ['Mobile', 'Research', 'Design System'],
    tags: ['Mobile App', 'Design System', 'Prototype', 'Redesign'],
    image: '/images/projects/soundsync-showcase.jpg',
    coverFit: 'cover',
    coverBg: '#0b0c10',
    gallery: [
      {
        src: '/images/projects/soundsync-showcase.jpg',
        caption: '4-Screen End-to-End Mobile Prototype — Opportunities Feed, Detail, 80% Match & Audio Preview, and Quick Apply Sheet',
        bg: '#0b0c10',
      },
      {
        src: '/images/projects/soundsync-flow.jpg',
        caption: 'Pitch, UX Research & 5-Stage Flow Architecture — Discover → Filter → Match & Audio → Quick Apply → Track & Inbox',
        bg: '#0b0c10',
      },
      {
        src: '/images/projects/soundsync-ds.jpg',
        caption: 'SoundSync Design System — Obsidian/Indigo/Signal-Lime tokens, Plus Jakarta Sans type scale & reusable UI components',
        bg: '#0b0c10',
      },
      {
        src: '/images/projects/soundsync-cover.png',
        caption: 'Original Figma exploration — Looking For: Bass Guitarist, 80% Match & Email Verification',
        bg: '#ececec',
      },
      {
        src: '/images/projects/soundsync-desktop.png',
        caption: 'Original Desktop Community Discussions — channel filters, trending topics & embedded audio player',
        bg: '#ececec',
      },
    ],
    figmaUrl: 'https://www.figma.com/design/Oa2Aut54rwQWB48LtuogmH/soundsync',
    isLiveFigma: true,
    role: 'UI/UX & Systems Designer',
    scope: 'Pitch, Design System & 8-Screen Prototype Flow',
    summary:
      'End-to-end redesign of SoundSync’s Opportunities experience — pairing a dark-studio design system, match-score breakdown, 30s audio demo preview, and a 2-tap Quick Apply sheet tailored for working musicians.',
    problem:
      'Musicians wasted time digging through dense gig paragraphs with hidden ₹ pay, zero compatibility context, no band audio clip to evaluate fit, and slow 6-step desktop-style application forms.',
    solution:
      'Re-architected discovery into a 5-stage pitch-to-apply flow (Discover → Filter → Match & Audio → Quick Apply → Track & Inbox) backed by Obsidian/Indigo/Lime semantic tokens, structured 2×3 decision tiles, and a single-sheet application experience.',
    highlights: [
      'Pitch & Product Framing: Defined musician personas (session bassist & indie band lead), pain points, and KPI targets (6 → 2 apply taps, 2.4× faster gig triage, 80%+ match clarity).',
      'Design System & Tokens: Unified Obsidian (#0B0C10), Surface (#14161D), Indigo (#7B61FF), Signal Lime (#C7FF3E), Cyan & Coral tokens with Plus Jakarta Sans scale and reusable GigCard, MatchBadge, Chip & BottomNav components.',
      'Interactive Prototype Flow: Connected Feed, Filters, Opportunity Detail, Match Analysis & 30s Audio Waveform Preview, Quick Apply Sheet, Confirmation & Inbox Tracking.',
    ],
    tools: ['Figma', 'Design Tokens', 'Component Systems', 'Interactive Prototyping', 'UX Research'],
    caseStudy: {
      impactStats: [
        { value: '6 → 2 Taps', label: 'Quick Apply flow reduction from detail to submit' },
        { value: '80%+', label: 'Match compatibility surfaced upfront with breakdown' },
        { value: '2.4×', label: 'Faster gig triage with structured metadata tiles' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Pitch, Product Framing & Friction Audit',
          detail:
            'Articulated what SoundSync solves (verified paid gigs for indie bands & session musicians) and audited legacy listings to isolate four blockers: buried pay, missing genre fit, zero audio clips, and heavy multi-step forms.',
        },
        {
          step: '02',
          title: '5-Stage End-to-End Flow Architecture',
          detail:
            'Mapped the complete journey — Discover → Filter → Match & Audio Preview → 2-Tap Quick Apply → Track & Inbox — ensuring every decision cue appears right before the user commits.',
        },
        {
          step: '03',
          title: 'Dark Studio Design System & Component Kit',
          detail:
            'Established semantic color tokens (Obsidian, Surface, Indigo, Signal Lime, Cyan, Coral), Plus Jakarta Sans type hierarchy, 8px spacing grid, and modular Gig Cards, Match Badges, Filter Chips, and 5-tab Bottom Navigation.',
        },
        {
          step: '04',
          title: 'High-Fidelity Mockups & Audio-First Detail UX',
          detail:
            'Crafted mobile screens pairing a 2×3 spec grid (City, Pay, Level, Date, Duration, Genre) with live Match Analysis bars (Genre 95%, Skill 88%, Timing 75%), an inline 30s waveform demo player, and a single bottom-sheet Quick Apply flow.',
        },
      ],
      whatWeAchieved: [
        'Replaced dense gig paragraphs with scannable cards surfacing Match %, ₹15,000/show pay, city, and role tags at a single glance.',
        'Built trust before applying by pairing compatibility bars with an embedded 30-second band audition demo player.',
        'Cut application friction from 6 jumps to a 2-tap Quick Apply bottom sheet with attached audio riff and short pitch note.',
        'Documented the complete product story from Pitch & Personas through Design Tokens, UI Components, and End-to-End Prototype Flow.',
      ],
      comparison: [
        {
          dimension: 'List Scannability',
          existing: 'Dense, text-heavy listings hiding pay, city, and genre tags inside prose paragraphs.',
          mine: 'High-contrast dark studio cards elevating Match % badge, role title, ₹ pay, and quick filter tags.',
        },
        {
          dimension: 'Match & Trust Proof',
          existing: 'No compatibility score or way to hear the band before sending an application.',
          mine: 'Upfront 80%+ Match breakdown (Genre, Skill, Timing) plus an embedded 30s Audition Demo waveform player.',
        },
        {
          dimension: 'Apply Workflow',
          existing: '6-step desktop-style form jumps causing friction and abandoned musician pitches.',
          mine: 'Single Quick Apply bottom sheet attaching demo riff + short pitch note in just 2 taps.',
        },
        {
          dimension: 'System & Handoff',
          existing: 'Inconsistent one-off screen layouts without reusable token rules.',
          mine: 'Unified Dark Studio token sheet, Plus Jakarta Sans type scale, and modular component library ready for dev.',
        },
      ],
      takeaway:
        'When creative professionals can verify fit, pay, and sound inside one calm screen, applying stops feeling like a chore and starts driving real collaborations.',
    },
  },
  {
    slug: 'storelens',
    index: '02',
    title: 'StoreLens – Onboarding & Design System',
    shortTitle: 'StoreLens',
    subtitle: 'End-to-End SaaS Onboarding & Token System',
    date: 'Jul 2026',
    yearLabel: '2026',
    categories: ['Web', 'Design System'],
    tags: ['Onboarding', 'Design System', 'Shopify', 'Prototype'],
    image: '/images/projects/storelens-showcase-v2.png',
    coverFit: 'cover',
    coverBg: '#0b0d14',
    gallery: [
      {
        src: '/images/projects/storelens-showcase-v2.png',
        caption: '4-Screen Onboarding Showcase — Welcome, Transparent Read-Only OAuth, Live Sync Checklist & Personalized Dashboard ($48,210)',
        bg: '#0b0d14',
      },
      {
        src: '/images/projects/storelens-system-v2.png',
        caption: 'StoreLens Design System v2.0 — 9 Color Tokens, 7 Type Styles, Spacing/Radius Specs & 8+ Reusable Stateful Components',
        bg: '#f4f6fa',
      },
      {
        src: '/images/projects/storelens-architecture-v2.png',
        caption: 'Product Architecture & UX Flow — Before vs After (41% Drop-off → <3 min), Rejected vs Final OAuth & Prototype Logic',
        bg: '#0d111a',
      },
      {
        src: '/images/projects/storelens-hero-screen.png',
        caption: 'Original Figma Full Dashboard screen — $48,210 revenue, metrics & goal-tied loyalty insight',
        bg: '#f9fafb',
      },
      {
        src: '/images/projects/storelens-cover.png',
        caption: 'Original Figma Lifecycle screens — First Insight, Guided Tour, Settings & Disconnect Confirmation',
        bg: '#f3f4f6',
      },
    ],
    figmaUrl:
      'https://www.figma.com/design/7WevVObp11uMq3zV4whCmT/StoreLens---Onboarding-Design-System---Flow?node-id=1-5&t=e1Z9e0wtp7LtOzCY-1',
    isLiveFigma: true,
    role: 'UI/UX & Systems Designer',
    scope: '6-Screen Interactive Prototype + 8+ Component Library',
    summary:
      'End-to-end first-session onboarding redesign for a Shopify merchant analytics app — pairing a clickable 6-screen flow, transparent OAuth trust model, and tokenized Dev Mode design system.',
    problem:
      'New merchants faced scary jargon-heavy OAuth permissions upfront, waited on a blank sync screen, and landed on a generic empty dashboard — causing a 41% drop-off before their first meaningful insight.',
    solution:
      'Deferred account friction until after first value across 6 guided screens (Welcome, Read-Only OAuth, Live Sync Checklist, 2-Tap Goal Selection, First Insight, Guided Home) backed by 12 semantic color tokens and 8+ reusable stateful components.',
    highlights: [
      'Tokens & System: Brand Indigo (#4F46E5 / #3730A3 / #EEF2FF), Emerald (#10B981), Slate neutrals & Amber/Red semantic tokens across an 8px spacing grid.',
      'Components Built (8+ Sets): Primary/Secondary/Ghost/Danger Buttons, Default/Focus/Error Inputs, Metric & Insight Cards, Progress Dots, Sync Status Rows, Permission Checklist & Bottom Tab Nav.',
      'How the Prototype Works: Interactive 6-screen flow lets merchants pick a goal while data syncs and dynamically adapts the $48,210 dashboard recommendation card.',
    ],
    tools: ['Figma', 'Design Tokens', 'Component Variants', 'Interactive Prototype', 'Dev Mode'],
    caseStudy: {
      impactStats: [
        { value: '41%', label: 'Drop-off problem targeted before first insight' },
        { value: '<3 min', label: 'Goal from install to first meaningful insight' },
        { value: '8+', label: 'Reusable Figma components with Dev Mode specs' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Problem & Drop-Off Diagnosis',
          detail:
            'Documented the existing merchant onboarding flow and identified four friction points driving a 41% drop-off: blank dashboard, jargon-heavy OAuth prompt, missing goal setting, and zero early "aha moment."',
        },
        {
          step: '02',
          title: 'Flow Re-Architecture',
          detail:
            'Deferred account creation until after first value and re-sequenced onboarding into 6 guided steps: Welcome, Transparent Permissions, Live Sync Checklist, Goal Selection, First Insight, and Guided Tour.',
        },
        {
          step: '03',
          title: 'Iteration: Rejected vs Final Permissions',
          detail:
            'Compared an intimidating generic OAuth screen against a calm, read-only permission breakdown explaining exactly which store data is accessed and why.',
        },
        {
          step: '04',
          title: 'Design System & Dev Mode Handoff',
          detail:
            'Built Brand/Neutral/Semantic color styles, a full Type Scale (Display/32 Bold to Caption/12 Regular), spacing/elevation/radius tokens, and 8+ reusable components (Buttons, Inputs, Metric Cards, Progress Dots).',
        },
      ],
      whatWeAchieved: [
        'Replaced a dead-end blank sync screen with a live, visible sync checklist that reassures merchants during data loading.',
        'Personalized the first dashboard insight ($48,210 revenue card & goal-tied recommendation) in just 2 taps via Goal Selection.',
        'Expanded the core onboarding into 15+ complete lifecycle screens including Settings, Disconnect confirmation, Empty, and Error states.',
        'Delivered a tokenized Figma design system with variants, states, and Dev Mode specs ready for consistent engineering handoff.',
      ],
      comparison: [
        {
          dimension: 'First-Session Flow',
          existing: 'Install → Generic OAuth → Blank Dashboard → Confused Merchant (41% drop-off before insight).',
          mine: 'Install → Transparent Permissions → Live Sync → 2-Tap Goal Setup → Personalized Insight (<3 min target).',
        },
        {
          dimension: 'OAuth Permission Trust',
          existing: 'Risky, jargon-heavy permission request with unclear data scope causing abandoned installs.',
          mine: 'Iterated read-only checklist ("Rejected vs Final") stating clearly what is read and reassuring merchants.',
        },
        {
          dimension: 'Sync Wait Experience',
          existing: 'Blank screen with zero feedback while Shopify data loaded.',
          mine: 'Visible live progress bar and step-by-step sync checklist showing real status.',
        },
        {
          dimension: 'UI Consistency & Handoff',
          existing: 'One-off screens without shared component rules or developer specs.',
          mine: 'Tokenized color, type, spacing, elevation & radius styles plus 8+ reusable Figma components with Dev Mode specs.',
        },
      ],
      takeaway:
        'Deferring friction until after users experience real value—and replacing silence with transparent progress—turns anxious setup into confident activation.',
    },
  },
  {
    slug: 'juice-ordering-app',
    index: '03',
    title: 'Juice Ordering App',
    shortTitle: 'Juice Ordering',
    subtitle: 'End-to-End Mobile App & Checkout UX',
    date: 'Jan 2025 – Mar 2025',
    yearLabel: '2025',
    categories: ['Mobile', 'Research', 'Design System'],
    tags: ['Mobile App', 'UX Research', 'Design System', 'Figma'],
    image: '/images/projects/juice-mobile-showcase.png',
    coverFit: 'contain-flush',
    coverBg: '#10110f',
    gallery: [
      {
        src: '/images/projects/juice-mobile-showcase.png',
        caption: 'JUICY — 4-screen Figma mobile showcase with photorealistic bottles (Splash, Home Browse, Berry Detail & Customize)',
        bg: '#10110f',
      },
      {
        src: '/images/projects/juice-system-v2.png',
        caption: 'JUICY Architecture & System — 7 Taps → 3 Steps Flow, Flavor Palette Tokens & 5 Reusable Components',
        bg: '#10110f',
      },
      {
        src: '/images/projects/juice-studio-photos.jpg',
        caption: 'High-resolution studio bottle mockups — Berry Smoothie, Guava Fresh, Mango Glow & Iced Coffee',
        bg: '#10110f',
      },
      {
        src: '/images/projects/juicy-duo-photo.jpg',
        caption: 'Dark studio Splash hero photography — chilled cold-pressed Berry & Guava glass bottles',
        bg: '#121310',
      },
      {
        src: '/images/projects/juice-ux-flow.png',
        caption: 'UX Research, Target Persona (Arjun, 22) & 7-Tap Legacy vs 3-Step Flow Comparison',
        bg: '#10110f',
      },
      {
        src: '/images/projects/juice-design-system.png',
        caption: 'JUICY Design System — color variables, Plus Jakarta Sans type scale & 5 reusable Figma components',
        bg: '#faf9f5',
      },
    ],
    figmaUrl:
      'https://www.figma.com/design/EMy6r9ym7lfSO77LFl54Wx/Juice-Order---End-to-End-Mobile-App',
    isLiveFigma: true,
    role: 'UI/UX Designer',
    scope: 'End-to-End Mobile App (8 Screens + Design System)',
    summary:
      'End-to-end mobile juice ordering app designed in Figma across 8 iPhone 15 screens and a tokenized design system, streamlining checkout from 7 taps down to 3 (Browse → Customize → Confirm).',
    problem:
      'Task analysis and usability audits revealed repetitive checkout steps and unnecessary screen jumps that slowed repeat orders and increased cart abandonment friction.',
    solution:
      'Created user personas and journey maps to pinpoint bottlenecks, then designed a complete 8-screen mobile app and reusable Figma variable/component system around a crisp 3-step flow: Browse → Customize → Confirm.',
    highlights: [
      'Designed 8 complete iPhone 15 screens (390×844): Splash & Onboarding, Home Browse, Berry Detail, Customize, Cart, Checkout, Live Order Tracking, and Profile & Favorites.',
      'Built the JUICY Figma design system with 21 semantic variables (15 colors + 6 spacing/radius numbers), Plus Jakarta Sans scale, and 5 reusable components.',
      'Cut ordering taps from 7 down to 3 across Browse, Customize, and Confirm screens grounded by persona and flow comparison boards.',
    ],
    tools: ['Figma', 'Design Tokens', 'Component Variants', 'Task Analysis', 'Mobile App UI'],
    caseStudy: {
      impactStats: [
        { value: '7 → 3', label: 'Checkout taps reduced (~57% fewer steps)' },
        { value: '8', label: 'End-to-end iPhone 15 screens (390×844) designed' },
        { value: '3 Steps', label: 'Streamlined Browse → Customize → Confirm flow' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Task Analysis & Usability Audit',
          detail:
            'Audited every tap required to discover a drink, pick flavor/options, and reach checkout—exposing unnecessary screen jumps and repetitive confirmations totaling 7 taps.',
        },
        {
          step: '02',
          title: 'Personas & Journey Mapping',
          detail:
            'Documented target persona Arjun (22, College Student & Runner) and mapped Before (7-tap legacy) vs After (3-step flow) boards inside Figma.',
        },
        {
          step: '03',
          title: 'JUICY Design System & Variables',
          detail:
            'Created the JUICY Tokens variable collection (15 color + 6 number variables), Plus Jakarta Sans type scale, and 5 reusable components (Primary/Accent/Secondary Buttons, Filter Chip, Quantity Stepper).',
        },
        {
          step: '04',
          title: '8-Screen End-to-End Mobile App',
          detail:
            'Designed 8 complete 390×844 iPhone 15 screens—Splash & Onboarding, Home & Browse, Berry Detail, Customize, Cart, Checkout, Live Order Tracking, and Profile & Favorites—with INR pricing and campus pickup/delivery.',
        },
      ],
      whatWeAchieved: [
        'Cut total ordering interaction steps from 7 taps down to 3—making repeat orders noticeably faster and simpler.',
        'Delivered a complete 3-page editable Figma project covering Research & Flow, Design System & Components, and 8 End-to-End Mobile App Screens.',
        'Created instant flavor recognition through vibrant color-coded bottle themes (Berry, Guava, Mango/Citrus, Coffee) paired with crisp dark/light visual hierarchy.',
        'Built reusable Figma components and token variables so flavor detail cards, filter chips, quantity steppers, and CTAs stay consistent across all 8 screens.',
      ],
      comparison: [
        {
          dimension: 'Checkout Effort',
          existing: 'Fragmented 7-tap ordering path with repetitive confirmation screens.',
          mine: 'Streamlined 3-step sequence (Browse → Customize → Confirm), cutting taps from 7 to 3.',
        },
        {
          dimension: 'Flow Coverage',
          existing: 'Disconnected concept screens missing cart, checkout, tracking, or account states.',
          mine: 'Full 8-screen end-to-end journey from Splash & Onboarding through Live Order Tracking and Profile & Favorites.',
        },
        {
          dimension: 'Customization Controls',
          existing: 'Scattered option inputs adding cognitive load mid-order.',
          mine: 'Dedicated Customize screen with reusable filter chips, sweetness/ice controls, and quantity stepper.',
        },
        {
          dimension: 'System Consistency',
          existing: 'One-off styling with no shared variables or reusable components.',
          mine: 'JUICY Tokens collection (21 variables) plus Plus Jakarta Sans scale and 5 reusable components in Figma.',
        },
      ],
      takeaway:
        'Combining usability audits with a real token-driven mobile design system turns a 7-tap ordering chore into a fast, cohesive 8-screen experience.',
    },
  },
  {
    slug: 'home-interior-wireframe',
    index: '04',
    title: 'Home Interior Design Website Wireframe',
    shortTitle: 'Home Interior',
    subtitle: 'Responsive Web Wireframing & IA',
    yearLabel: 'Figma',
    categories: ['Web', 'Wireframe'],
    tags: ['Wireframing', 'Responsive Web', 'IA', 'Figma'],
    image: '/images/projects/interior-showcase.png',
    coverFit: 'cover',
    coverBg: '#10110f',
    gallery: [
      {
        src: '/images/projects/interior-showcase.png',
        caption: '9-Page Responsive Wireframe Blueprint — Complete Sitemap, Section Rhythm & Before/After Strategy',
        bg: '#10110f',
      },
      {
        src: '/images/projects/interior-cover.png',
        caption: 'Complete 9-page wireframe architecture — Homepage, About, Services, Projects, Gallery, FAQ, Blog, Post & 404',
        bg: '#e8e8e8',
      },
      {
        src: '/images/projects/interior-detail.png',
        caption: 'Close-up of Homepage, About Us & Our Services wireframe hierarchy (HOMCO)',
        bg: '#e8e8e8',
      },
    ],
    figmaUrl:
      'https://www.figma.com/design/HmZHRFG40aZnxTShU8wUno/Home-Interior-Design-Website-Wireframe--Community-?node-id=0-1&t=e0E73OdZ7EGlPIA2-1',
    isLiveFigma: true,
    role: 'UX Designer',
    scope: 'Low-to-Mid Fidelity Web Wireframes',
    summary:
      'Structured low-to-mid fidelity responsive web wireframes focusing on layout hierarchy, content flow, and information architecture.',
    problem:
      'Interior design showcases often drown visitors in visual clutter without clear content rhythm or scalable responsive structure before high-fidelity styling begins.',
    solution:
      'Developed clean blueprint-style low-to-mid fidelity wireframes organizing editorial imagery, service sections, and navigation into an intuitive responsive hierarchy.',
    highlights: [
      'Established clear section rhythm and editorial grid balance across desktop and smaller viewports.',
      'Mapped intuitive content flow and information architecture prior to visual skinning.',
      'Delivered crisp Figma wireframes ready for stakeholder review and rapid iteration.',
    ],
    tools: ['Figma', 'Wireframing', 'Information Architecture', 'Responsive Grid', 'Content Flow'],
    caseStudy: {
      impactStats: [
        { value: '9', label: 'Complete website pages mapped in wireframe' },
        { value: 'Lo–Mid', label: 'Fidelity built to validate layout before polish' },
        { value: 'IA First', label: 'Content rhythm structured prior to visual styling' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Sitemap & Page Inventory',
          detail:
            'Mapped every core destination an interior design studio website requires: Homepage, About Us, Our Services, Projects, Portfolio Gallery, FAQ, Blog, Single Post, and 404 Page.',
        },
        {
          step: '02',
          title: 'Layout Hierarchy & Grid Rhythm',
          detail:
            'Structured consistent grayscale desktop wireframe blocks using repeating section cadence (Hero → Value Props → Procedure → Proof/Gallery → CTA Footer) for rapid stakeholder review.',
        },
        {
          step: '03',
          title: 'Content Flow Design',
          detail:
            'Balanced editorial image placeholders against concise copy zones so visitors naturally progress from inspiration ("Build Your Dream Home Interior") to consultation booking.',
        },
        {
          step: '04',
          title: 'Edge & Supporting Pages',
          detail:
            'Completed supporting templates including FAQ accordions, Blog grid, Single Post article reading layout, and a helpful Error 404 recovery page.',
        },
      ],
      whatWeAchieved: [
        'Delivered a cohesive 9-page grayscale wireframe blueprint keeping attention purely on layout, hierarchy, and navigation before committing to photography or brand colors.',
        'Established repeatable navigation headers, CTA bands, and multi-column footer anchors across every template.',
        'Clarified storytelling flow across Homepage, About Us, and Our Services—balancing trust signals, work procedure, and consultation CTAs.',
        'Note: Built using the HOMCO Community wireframe kit in Figma to practice structured multi-page information architecture and layout planning.',
      ],
      comparison: [
        {
          dimension: 'Design Sequence',
          existing: 'Jumping straight into high-fidelity visuals and photos before validating page structure.',
          mine: 'Low-to-mid fidelity grayscale wireframes proving hierarchy, section balance, and content flow first.',
        },
        {
          dimension: 'Site Coverage',
          existing: 'Isolated single landing-page mockup ignoring inner reading or error states.',
          mine: 'Full 9-page architecture covering Homepage, About, Services, Projects, Gallery, FAQ, Blog, Post & 404.',
        },
        {
          dimension: 'Content Rhythm',
          existing: 'Unstructured image dumps competing for attention with inquiry CTAs.',
          mine: 'Alternating image-and-copy grid sections guiding visitors logically toward consultation.',
        },
        {
          dimension: 'Team Review Speed',
          existing: 'Subjective feedback focused on colors/fonts instead of usability and flow.',
          mine: 'Neutral blueprint placeholders keeping feedback focused strictly on IA and user journey.',
        },
      ],
      takeaway:
        'Disciplined wireframing saves rework later: locking information architecture across all 9 pages makes visual design faster and far more coherent.',
    },
  },
  {
    slug: 'studentnest',
    index: '05',
    title: 'StudentNest',
    shortTitle: 'StudentNest',
    subtitle: 'Student-Focused UI & Navigation',
    yearLabel: 'Figma',
    categories: ['Web', 'Mobile'],
    tags: ['UI Design', 'Navigation', 'Visual Hierarchy', 'Figma'],
    image: '/images/projects/studentnest-showcase.png',
    coverFit: 'cover',
    coverBg: '#10110f',
    gallery: [
      {
        src: '/images/projects/studentnest-showcase.png',
        caption: 'StudentNest — Desktop + Mobile Responsive Student Browsing Concept & Clear Navigation Landmark Shell',
        bg: '#10110f',
      },
    ],
    figmaUrl:
      'https://www.figma.com/design/bWee368ZfRBlXizShhCabw/BatterySmart-Assignment---Ram-Chandu?node-id=0-1&t=0dJ7MzZ6OKq77O2J-1',
    isLiveFigma: true,
    role: 'UI/UX Designer',
    scope: 'Core Screens & Navigation Flow',
    summary:
      'Structured core screens, navigation flow, and visual hierarchy in Figma for a clear, student-focused browsing experience.',
    problem:
      'Student-facing browsing tools often feel fragmented and dense, making it harder to scan options, filter quickly, and maintain orientation between screens.',
    solution:
      'Designed clean, approachable core UI screens with consistent navigation landmarks, balanced card hierarchy, and effortless browsing paths tailored for students.',
    highlights: [
      'Structured core screens around clarity, scannable cards, and low cognitive load.',
      'Defined predictable navigation flows helping students jump between views effortlessly.',
      'Applied disciplined spacing, typography, and visual hierarchy in Figma.',
    ],
    tools: ['Figma', 'UI Design', 'User Flows', 'Visual Hierarchy', 'Auto Layout'],
    caseStudy: {
      impactStats: [
        { value: 'Core UI', label: 'Student-focused browsing screens structured' },
        { value: 'Clear Nav', label: 'Predictable navigation flow mapped across views' },
        { value: 'Figma', label: 'Assignment prototype built with clean hierarchy' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Student Browsing Needs Review',
          detail:
            'Identified what students prioritize when scanning options quickly: clear titles, simple filters, low visual clutter, and effortless orientation between screens.',
        },
        {
          step: '02',
          title: 'Core Screen Architecture',
          detail:
            'Structured core browsing screens in Figma around scannable cards, balanced whitespace, and calm typographic hierarchy.',
        },
        {
          step: '03',
          title: 'Navigation Flow Mapping',
          detail:
            'Organized predictable navigation paths between primary views (Explore, Saved, Campus/Details, Guides) so users never lose context.',
        },
        {
          step: '04',
          title: 'Visual Hierarchy Refinement',
          detail:
            'Applied consistent spacing, contrast, and clean alignment rules to keep dense student listings comfortable to read.',
        },
      ],
      whatWeAchieved: [
        'Delivered a calm, student-centered UI concept reducing visual overwhelm on dense browsing views.',
        'Established predictable navigation landmarks and scannable card layouts supporting quick comparison.',
        'Demonstrated clean Figma hierarchy, Auto Layout structure, and assignment-ready visual polish.',
        'Note: The original BatterySmart Figma link currently returns HTTP 404, so this page uses a representative UI summary until an updated file link is shared.',
      ],
      comparison: [
        {
          dimension: 'Screen Clarity',
          existing: 'Crowded student browsing layouts mixing navigation, dense metadata, and competing actions.',
          mine: 'Structured card grid with generous whitespace and clear headline-to-detail hierarchy.',
        },
        {
          dimension: 'Navigation Orientation',
          existing: 'Fragmented links making it harder to switch between saved items and browsing views.',
          mine: 'Dedicated, predictable navigation shell keeping core views one click away.',
        },
        {
          dimension: 'Cognitive Load',
          existing: 'Heavy walls of text requiring slow reading to compare options.',
          mine: 'Scannable grouping and concise visual tags tailored for fast student browsing.',
        },
        {
          dimension: 'Component Consistency',
          existing: 'Inconsistent card paddings and typography across separate screens.',
          mine: 'Unified Figma spacing and typographic scale applied evenly across core screens.',
        },
      ],
      takeaway:
        'When designing for busy students, clarity beats cleverness—predictable navigation and calm spacing make browsing feel effortless.',
    },
  },
  {
    slug: 'chromatic-editions',
    index: '06',
    title: 'Chromatic Editions – Graphic Poster Series',
    shortTitle: 'Chromatic Editions',
    subtitle: 'Full-Color Graphic Illustration Series',
    date: 'Dec 2026',
    yearLabel: '2026',
    categories: ['Illustration'],
    tags: ['Graphic Art', 'Illustration', 'Color Theory', 'Posters'],
    image: '/images/projects/chromatic-showcase.jpg',
    coverFit: 'cover',
    coverBg: '#141512',
    gallery: [
      {
        src: '/images/chromatic/chromatic-01.jpg',
        caption: '01 · Tidal Peak — Ukiyo-e Neo-Woodblock Landscape (Prussian indigo, cyan-teal, crimson ridge & warm cream)',
        bg: '#141512',
      },
      {
        src: '/images/chromatic/chromatic-02.jpg',
        caption: '02 · Solar Spirit Mask — Symmetrical Folk-Art Vector (Turquoise feathers, saffron gold, marigold & bronze filigree)',
        bg: '#141512',
      },
      {
        src: '/images/chromatic/chromatic-03.jpg',
        caption: '03 · Prism Muse — WPAP-Inspired Geometric Pop-Art Portrait (Electric magenta, cobalt, citrus lime & coral facets)',
        bg: '#141512',
      },
      {
        src: '/images/chromatic/chromatic-04.jpg',
        caption: '04 · Botanical Courtyard — Mid-Century Risograph & Bauhaus Poster (Terracotta arch, emerald palms & saffron sun)',
        bg: '#141512',
      },
      {
        src: '/images/chromatic/chromatic-05.jpg',
        caption: '05 · Neon Vinyl Pulse — Retro-Futuristic Sound Vector Collage (Midnight indigo, acid lime #c7ff3e & coral ribbons)',
        bg: '#141512',
      },
    ],
    isLiveFigma: false,
    role: 'Visual & Graphic Designer',
    scope: '5-Piece Multi-Style Color Poster Collection',
    summary:
      'A standalone 5-piece full-color graphic poster series exploring five distinct visual languages—neo-woodblock prints, symmetrical folk art, faceted geometric pop-art, architectural risograph, and synth-vector music collage.',
    problem:
      'Digital product portfolios can quickly feel monochrome and template-bound without demonstrating expressive color theory, compositional rhythm, and cross-style visual craft outside UI wireframes.',
    solution:
      'Curated a dedicated full-color visual identity project separate from the B&W Ink Portraits study—pairing disciplined color harmonies, zero-text poster clarity, and cohesive 3:4 museum framing across five contrasting art movements.',
    highlights: [
      'Crafted 5 original full-bleed 3:4 graphic posters spanning woodblock, folk-art, WPAP geometric, Bauhaus risograph, and retro-futuristic sound design.',
      'Engineered distinct 4-swatch palettes per piece with strong figure-ground contrast so every illustration holds up at thumbnail and lightbox scale.',
      'Kept zero watermarks and zero distracting typography so color rhythm, silhouette, and form carry each composition.',
    ],
    tools: ['Color Theory', 'Visual Direction', 'Vector Composition', 'Print Hierarchy', 'Art Curation'],
    caseStudy: {
      impactStats: [
        { value: '5', label: 'Original full-color graphic posters created' },
        { value: '5 Styles', label: 'Woodblock, Folk, Pop-Art, Riso & Synth Vector' },
        { value: '20+', label: 'Curated palette swatches mapped across plates' },
      ],
      whatWeDid: [
        {
          step: '01',
          title: 'Visual Movement Research',
          detail:
            'Studied contrasting graphic traditions—Japanese woodblock waves, symmetrical festival folk masks, and faceted geometric pop-art—then expanded the brief with mid-century architectural risograph and music-inspired synth vector art.',
        },
        {
          step: '02',
          title: 'Palette Engineering & Balance',
          detail:
            'Locked a 4-color anchor harmony per poster (dominant ground, cool anchor, warm focal burst, and crisp highlight) so each plate feels saturated yet harmonious instead of chaotic.',
        },
        {
          step: '03',
          title: 'Original Zero-Watermark Execution',
          detail:
            'Composed five clean full-bleed 3:4 plates free of signatures, watermarks, or borrowed text—letting pure linework, hard-edged facets, and layered depth do the storytelling.',
        },
        {
          step: '04',
          title: 'Editorial Gallery & Spotlight Integration',
          detail:
            'Showcased the collection separately from B&W Ink Portraits (`03.2`) as its own Project `06` inside the Warm Frosted Cream search browser, complete with palette swatch cards and keyboard-friendly lightbox inspection.',
        },
      ],
      whatWeAchieved: [
        'Expanded the portfolio beyond SaaS/mobile UX into vibrant editorial illustration, color systems, and art direction.',
        'Connected the fifth plate ("Neon Vinyl Pulse") directly back to the portfolio’s `#c7ff3e` acid-lime brand accent for cohesive visual storytelling.',
        'Delivered crisp museum-grade 3:4 poster frames with interactive swatch metadata and full-screen lightbox browsing.',
        'Kept the B&W Ink Portraits study cleanly separated so each visual medium maintains strong gallery cohesion.',
      ],
      comparison: [
        {
          dimension: 'Color Strategy',
          existing: 'Single-style monochrome gallery or uncoordinated mixed visuals with harsh color clashes.',
          mine: 'Dedicated full-color project with intentionally paired 4-swatch palettes and balanced warm/cool contrast per plate.',
        },
        {
          dimension: 'Style Range',
          existing: 'Repeating one visual filter across every artwork.',
          mine: 'Five distinct graphic traditions—Ukiyo-e woodblock, symmetrical folk vector, WPAP facets, Bauhaus risograph, and synth sound collage.',
        },
        {
          dimension: 'Clean Presentation',
          existing: 'Reference pieces carrying stray watermarks, corner logos, or mismatched aspect ratios.',
          mine: '100% original full-bleed 3:4 poster series with zero text artifacts or watermarks.',
        },
        {
          dimension: 'Portfolio Structure',
          existing: 'Dumping colored posters directly inside the B&W Ink Portraits grid.',
          mine: 'Clean separation as Project 06 with its own search browser tab, case study page, and `03.3` swatch gallery.',
        },
      ],
      takeaway:
        'Strong color palettes feel effortless when every hue earns its job—pairing bold saturation with disciplined geometry turns diverse styles into one coherent body of work.',
    },
  },
];

export const CAPABILITIES: Capability[] = [
  {
    id: 'research',
    index: '01',
    title: 'UX Research & Strategy',
    shortTitle: 'UX Research & Strategy',
    description:
      'Grounded user research, competitor reviews, task analysis, and usability audits that turn guesswork into clear, evidence-backed design decisions.',
    image: '/images/cap-research.png',
    glyph: 'spark',
    skills: [
      { name: 'Task Analysis', detail: 'Breaking multi-step flows down to remove unnecessary taps and friction.' },
      { name: 'Usability Audits', detail: 'Spotting hesitation, hierarchy gaps, and edge cases before build.' },
      { name: 'Personas', detail: 'Capturing real user goals, contexts, and pain points succinctly.' },
      { name: 'Heuristic Eval', detail: 'Evaluating screens against proven usability and clarity principles.' },
    ],
  },
  {
    id: 'wireframes',
    index: '02',
    title: 'Wireframing & Flows',
    shortTitle: 'Wireframing & Flows',
    description:
      'Low-to-mid fidelity responsive wireframes, information architecture, and user flows that validate layout hierarchy and content structure early.',
    image: '/images/cap-wireframe.png',
    glyph: 'tri',
    skills: [
      { name: 'Info Architecture', detail: 'Organizing dense content into intuitive, scannable screen hierarchies.' },
      { name: 'User Flows', detail: 'Mapping happy paths, states, and recovery steps cleanly.' },
      { name: 'Wireframes', detail: 'Validating grid structure and rhythm before committing to polish.' },
      { name: 'Journey Maps', detail: 'Tracing end-to-end emotion, touchpoints, and drop-off opportunities.' },
    ],
  },
  {
    id: 'ui-design',
    index: '03',
    title: 'UI & Visual Design',
    shortTitle: 'UI & Visual Design',
    description:
      'Accessible, mobile-first web and app interfaces shaped by thoughtful typography, color theory, spacing rhythm, and unmistakable visual hierarchy.',
    image: '/images/cap-ui.png',
    glyph: 'clover',
    skills: [
      { name: 'Visual Hierarchy', detail: 'Guiding eyes naturally toward primary content and key actions.' },
      { name: 'Mobile-First', detail: 'Designing comfortably for thumb reach and small-screen clarity.' },
      { name: 'Color & Type', detail: 'Expressive palettes paired with crisp contrast and legibility.' },
      { name: 'Accessible UI', detail: 'Ensuring inclusive readability, focus, and balanced spacing.' },
    ],
  },
  {
    id: 'design-systems',
    index: '04',
    title: 'Design Systems',
    shortTitle: 'Design Systems',
    description:
      'Scalable Figma component libraries built with Auto Layout, variants, states, and semantic design tokens for color, type, spacing, elevation, and radius.',
    image: '/images/cap-system.png',
    glyph: 'sqcirc',
    skills: [
      { name: 'Design Tokens', detail: 'Structured color, spacing, radius, type, and elevation foundations.' },
      { name: 'Variants', detail: 'Interactive component states covering default, hover, active, and empty.' },
      { name: 'Auto Layout', detail: 'Responsive Figma frames that mirror real flexbox behavior in code.' },
      { name: 'Libraries', detail: 'Reusable building blocks keeping multi-screen products coherent.' },
    ],
  },
  {
    id: 'prototyping',
    index: '05',
    title: 'Interactive Prototyping',
    shortTitle: 'Interactive Prototyping',
    description:
      'Clickable Figma prototypes and thoughtful motion cues that let teams test real flows, validate micro-interactions, and experience products early.',
    image: '/images/cap-prototype.png',
    glyph: 'orbit',
    skills: [
      { name: 'Figma Flows', detail: 'Connected multi-screen prototypes simulating authentic navigation.' },
      { name: 'Interaction Design', detail: 'Feedback states and transitions that explain what just happened.' },
      { name: 'Adobe XD', detail: 'Rapid interactive screen exploration across web and mobile canvases.' },
      { name: 'Motion & Video', detail: 'Clear pacing and animated demos explaining complex product intent.' },
    ],
  },
  {
    id: 'handoff',
    index: '06',
    title: 'Developer Handoff',
    shortTitle: 'Developer Handoff',
    description:
      'A Computer Science foundation enables developer-ready specs in Figma Dev Mode, front-end slicing, and smooth collaboration with React/HTML/CSS teams.',
    image: '/images/cap-handoff.png',
    glyph: 'cross',
    skills: [
      { name: 'Dev Mode', detail: 'Clean redlines, tokens, and inspectable spacing ready for implementation.' },
      { name: 'Front-end Slicing', detail: 'Translating layouts accurately with HTML5, CSS3, and JavaScript.' },
      { name: 'React.js', detail: 'Component thinking that matches how modern engineering teams ship.' },
      { name: 'Collaboration', detail: 'Iterative QA feedback keeping shipped pixels true to intent.' },
    ],
  },
];

export const SKILLS_RIBBON = [
  'Figma',
  'Auto Layout',
  'Variants',
  'Dev Mode',
  'Adobe XD',
  'Photoshop',
  'Illustrator',
  'Canva',
  'User Research',
  'Task Analysis',
  'Usability Audits',
  'Information Architecture',
  'Wireframing',
  'Journey Mapping',
  'Heuristic Evaluation',
  'Design Systems',
  'Design Tokens',
  'Accessible UI',
  'Mobile-First',
  'HTML5',
  'CSS3',
  'JavaScript',
  'React.js',
  'AI Design Tools',
  'Animation & Video',
];

export const MARKS_ITEMS = [
  'Figma',
  'Zaalima Dev',
  'SoundSync',
  'StoreLens',
  'Juice App',
  'StudentNest',
  'Home Interior',
  'DSU Trichy',
  'Adobe XD',
  'Photoshop',
  'Illustrator',
  'Dev Mode',
  'Design Tokens',
  'React.js',
  'HTML5 / CSS3',
  'Auto Layout',
  'Canva',
  'UCD Methods',
  'Mobile-First',
  'Prototyping',
];

export const EXPERIENCE_CARD = {
  badge: 'Experience',
  date: 'Jul 2025 – Sep 2025',
  title: 'UI/UX Design Intern',
  sub: 'Zaalima Development (Remote)',
  bullets: [
    'Designed responsive web and mobile UI screens and interactive Figma prototypes for client products.',
    'Created wireframes, user flows, and heuristic evaluations to identify usability gaps and guide design iterations.',
    'Partnered with developers on design handoff and front-end slicing to support accurate implementation.',
  ],
  tags: ['Responsive UI', 'Figma Prototypes', 'Heuristic Evaluation', 'Dev Handoff', 'Front-end Slicing'],
};

export interface IllustrationItem {
  id: string;
  index: string;
  title: string;
  style: string;
  src: string;
  featured?: boolean;
}

export const ILLUSTRATIONS: IllustrationItem[] = [
  {
    id: 'ink-01',
    index: '01',
    title: 'Wavy Hair & Blazer',
    style: 'Ink Bust · Original Reference',
    src: '/images/illustrations/ink-portrait-01.jpg',
    featured: true,
  },
  {
    id: 'ink-02',
    index: '02',
    title: 'Designer in Glasses',
    style: 'Ink Bust · Editorial Line Art',
    src: '/images/illustrations/ink-portrait-02.jpg',
  },
  {
    id: 'ink-03',
    index: '03',
    title: 'Cap & Hoodie',
    style: 'Ink Bust · Streetwear Series',
    src: '/images/illustrations/ink-portrait-03.jpg',
  },
  {
    id: 'ink-04',
    index: '04',
    title: 'Curly Artist',
    style: 'Ink Bust · Expressive Contour',
    src: '/images/illustrations/ink-portrait-04.jpg',
  },
  {
    id: 'ink-05',
    index: '05',
    title: 'Studio Headphones',
    style: 'Ink Bust · Sound & Focus',
    src: '/images/illustrations/ink-portrait-05.jpg',
  },
  {
    id: 'ink-06',
    index: '06',
    title: 'Tailored Collar',
    style: 'Ink Bust · Clean Contrast',
    src: '/images/illustrations/ink-portrait-06.jpg',
  },
  {
    id: 'ink-07',
    index: '07',
    title: 'Sleek Bob & Coat',
    style: 'Ink Bust · Minimal Silhouette',
    src: '/images/illustrations/ink-portrait-07.jpg',
  },
  {
    id: 'ink-08',
    index: '08',
    title: 'Dachshund in Sweater',
    style: 'Ink Study · Companion Series',
    src: '/images/illustrations/ink-portrait-08.jpg',
  },
  {
    id: 'ink-09',
    index: '09',
    title: 'Sleeping Cat & Ferns',
    style: 'Ink Study · Botanical Pet',
    src: '/images/illustrations/ink-portrait-09.jpg',
  },
  {
    id: 'ink-10',
    index: '10',
    title: 'Shiba Inu Portrait',
    style: 'Ink Study · Expressive Fauna',
    src: '/images/illustrations/ink-portrait-10.jpg',
  },
  {
    id: 'ink-11',
    index: '11',
    title: 'Botanical Fox',
    style: 'Ink Study · Woodland Series',
    src: '/images/illustrations/ink-portrait-11.jpg',
  },
];

export type ChromaticFormat = 'Poster' | 'Laptop' | 'Phone' | 'Square';

export interface ChromaticPoster {
  id: string;
  index: string;
  title: string;
  tag: string;
  format: ChromaticFormat;
  sizeLabel: string;
  aspect: number;
  style: string;
  src: string;
  palette: string[];
}

export const CHROMATIC_POSTERS: ChromaticPoster[] = [
  // 5 Original 3:4 Graphic Posters
  {
    id: 'chro-poster-01',
    index: '01',
    title: 'Tidal Peak',
    tag: 'Woodblock Poster',
    format: 'Poster',
    sizeLabel: '3:4 Poster',
    aspect: 0.75,
    style: 'Neo-Ukiyo-e layered wave & volcano poster',
    src: '/images/chromatic/chromatic-01.jpg',
    palette: ['#0E3B5E', '#2FA4A9', '#C94456', '#F4E9D5'],
  },
  {
    id: 'chro-poster-02',
    index: '02',
    title: 'Solar Spirit Mask',
    tag: 'Folk Vector Poster',
    format: 'Poster',
    sizeLabel: '3:4 Poster',
    aspect: 0.75,
    style: 'Symmetrical celestial guardian on bronze filigree',
    src: '/images/chromatic/chromatic-02.jpg',
    palette: ['#1393A2', '#F0B429', '#D64032', '#5C3C22'],
  },
  {
    id: 'chro-poster-03',
    index: '03',
    title: 'Prism Muse',
    tag: 'Pop-Art Poster',
    format: 'Poster',
    sizeLabel: '3:4 Poster',
    aspect: 0.75,
    style: 'Hard-edged faceted geometric portrait',
    src: '/images/chromatic/chromatic-03.jpg',
    palette: ['#E91E7C', '#2B4C9B', '#F4A623', '#B8E946'],
  },
  {
    id: 'chro-poster-04',
    index: '04',
    title: 'Botanical Courtyard',
    tag: 'Risograph Poster',
    format: 'Poster',
    sizeLabel: '3:4 Poster',
    aspect: 0.75,
    style: 'Mid-century Bauhaus archway & palm reflection',
    src: '/images/chromatic/chromatic-04.jpg',
    palette: ['#DA6A4B', '#276B59', '#2A5C8A', '#F3B44B'],
  },
  {
    id: 'chro-poster-05',
    index: '05',
    title: 'Neon Vinyl Pulse',
    tag: 'Synth Vector Poster',
    format: 'Poster',
    sizeLabel: '3:4 Poster',
    aspect: 0.75,
    style: 'Retro-futuristic soundwaves & studio headphones',
    src: '/images/chromatic/chromatic-05.jpg',
    palette: ['#1E1848', '#C7FF3E', '#FF6B78', '#38D4D6'],
  },

  // 6 Laptop / Desktop Wallpapers (16:9 · 1920×1080)
  {
    id: 'chro-laptop-01',
    index: '06',
    title: 'Prism Wave',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Original WPAP-inspired geometric wave on matte obsidian',
    src: '/images/chromatic/laptop-01.jpg',
    palette: ['#E91E7C', '#00A8B5', '#C7FF3E', '#0A0B0D'],
  },
  {
    id: 'chro-laptop-02',
    index: '07',
    title: 'Desert Pavilion',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Original minimalist dunes & dusk sanctuary with risograph grain',
    src: '/images/chromatic/laptop-02.jpg',
    palette: ['#C86B47', '#F2B857', '#D9E5DF', '#2E2B43'],
  },
  {
    id: 'chro-laptop-03',
    index: '08',
    title: 'Tidal Horizon',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Widescreen navy-framed edition of Tidal Peak',
    src: '/images/chromatic/laptop-03.jpg',
    palette: ['#091F30', '#2FA4A9', '#C94456', '#F4E9D5'],
  },
  {
    id: 'chro-laptop-04',
    index: '09',
    title: 'Solar Sanctuary',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Widescreen bronze-amber edition of Solar Spirit Mask',
    src: '/images/chromatic/laptop-04.jpg',
    palette: ['#2D1C10', '#1393A2', '#F0B429', '#D64032'],
  },
  {
    id: 'chro-laptop-05',
    index: '10',
    title: 'Courtyard Dusk',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Widescreen terracotta-slate edition of Botanical Courtyard',
    src: '/images/chromatic/laptop-05.jpg',
    palette: ['#1B3545', '#DA6A4B', '#276B59', '#F3B44B'],
  },
  {
    id: 'chro-laptop-06',
    index: '11',
    title: 'Chromatic Studio Desk',
    tag: 'Laptop Wallpaper',
    format: 'Laptop',
    sizeLabel: '16:9 · 1920×1080',
    aspect: 16 / 9,
    style: 'Full 5-poster fanned editorial desk collection wallpaper',
    src: '/images/chromatic/laptop-06.jpg',
    palette: ['#141512', '#C7FF3E', '#E91E7C', '#2FA4A9'],
  },

  // 6 Mobile / Phone Wallpapers (9:16 · 1080×1920)
  {
    id: 'chro-phone-01',
    index: '12',
    title: 'Wave Crest Lockscreen',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Full-bleed vertical prism wave mobile lockscreen',
    src: '/images/chromatic/phone-01.jpg',
    palette: ['#0A0B0D', '#E91E7C', '#00A8B5', '#C7FF3E'],
  },
  {
    id: 'chro-phone-02',
    index: '13',
    title: 'Dune Solitude Mobile',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Full-bleed desert pavilion & sun vertical wallpaper',
    src: '/images/chromatic/phone-02.jpg',
    palette: ['#D9E5DF', '#F2B857', '#C86B47', '#2E2B43'],
  },
  {
    id: 'chro-phone-03',
    index: '14',
    title: 'Ukiyo-e Peak Mobile',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Deep navy lockscreen with calm top clock zone',
    src: '/images/chromatic/phone-03.jpg',
    palette: ['#0A2234', '#2FA4A9', '#C94456', '#F4E9D5'],
  },
  {
    id: 'chro-phone-04',
    index: '15',
    title: 'Guardian Folk Mobile',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Warm umber lockscreen framing the spirit mask plate',
    src: '/images/chromatic/phone-04.jpg',
    palette: ['#24170C', '#1393A2', '#F0B429', '#D64032'],
  },
  {
    id: 'chro-phone-05',
    index: '16',
    title: 'Prism Muse Mobile',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Vibrant plum-violet lockscreen with bold geometric portrait',
    src: '/images/chromatic/phone-05.jpg',
    palette: ['#1F163B', '#E91E7C', '#F4A623', '#B8E946'],
  },
  {
    id: 'chro-phone-06',
    index: '17',
    title: 'Vinyl Synth Glow',
    tag: 'Phone Wallpaper',
    format: 'Phone',
    sizeLabel: '9:16 · 1080×1920',
    aspect: 9 / 16,
    style: 'Midnight indigo soundwave lockscreen with acid-lime accent',
    src: '/images/chromatic/phone-06.jpg',
    palette: ['#0F0C29', '#C7FF3E', '#FF6B78', '#38D4D6'],
  },

  // 4 Square Cotton-Paper Art Prints & Craft Editions (1:1 · 1200×1200)
  {
    id: 'chro-square-01',
    index: '18',
    title: 'Prism Crest Print',
    tag: 'Square Art Print',
    format: 'Square',
    sizeLabel: '1:1 · 1200×1200',
    aspect: 1,
    style: 'Textured cotton-paper gallery mat print with pigment dots',
    src: '/images/chromatic/square-01.jpg',
    palette: ['#E91E7C', '#2FA4A9', '#C7FF3E', '#F4A623'],
  },
  {
    id: 'chro-square-02',
    index: '19',
    title: 'Archway Riso Print',
    tag: 'Square Craft Print',
    format: 'Square',
    sizeLabel: '1:1 · 1200×1200',
    aspect: 1,
    style: 'Warm archival cotton-mat botanical courtyard print',
    src: '/images/chromatic/square-02.jpg',
    palette: ['#DA6A4B', '#276B59', '#2A5C8A', '#F3B44B'],
  },
  {
    id: 'chro-square-03',
    index: '20',
    title: 'Solar Folk Print',
    tag: 'Square Craft Print',
    format: 'Square',
    sizeLabel: '1:1 · 1200×1200',
    aspect: 1,
    style: 'Collector square folk-art print on cream rag paper',
    src: '/images/chromatic/square-03.jpg',
    palette: ['#1393A2', '#F0B429', '#D64032', '#5C3C22'],
  },
  {
    id: 'chro-square-04',
    index: '21',
    title: 'Midnight Vinyl Print',
    tag: 'Square Art Print',
    format: 'Square',
    sizeLabel: '1:1 · 1200×1200',
    aspect: 1,
    style: 'Square framed synth-wave music print with swatch stamp',
    src: '/images/chromatic/square-04.jpg',
    palette: ['#1E1848', '#C7FF3E', '#FF6B78', '#38D4D6'],
  },
];

export const EDUCATION_CARD = {
  badge: 'Education',
  date: '2022 – 2026',
  title: 'B.Tech, Computer Science & Engineering',
  sub: 'Dhanalakshmi Srinivasan University, Trichy',
  bullets: [
    'CGPA: 7.89 — bridging strong technical CS fundamentals with human-centered UI/UX craft.',
    'Fluent in English, Telugu, and Tamil for clear cross-functional team communication.',
    'Hands-on foundation in HTML5, CSS3, JavaScript, React.js, and AI-assisted design workflows.',
  ],
  tags: ['CGPA: 7.89', 'English', 'Telugu', 'Tamil', 'CSE 2026'],
};
