# Ram Chandu — UI/UX Designer Portfolio

Personal portfolio website for **Mudedla Parsi Ram Chandu**, a Computer Science graduate (2026) and UI/UX Designer focused on turning complex workflows into clear, accessible web and mobile experiences backed by scalable Figma design systems.

- **Live Site:** https://ramchandu.pages.dev/
- **Repository:** https://github.com/Mparsichandu/ramchandu-portfolio
- **LinkedIn:** https://www.linkedin.com/in/mudedla-parsi-ram-chandu-1753782b1
- **Email:** parsiramchandu@gmail.com

---

## Highlights & Interactive Experience

- **Cinematic Kinetic Intro (`CinematicIntro.tsx`):** Obsidian `#0c0d0b` + warm cream `#f2f0e8` + electric lime `#c7ff3e` opening sequence featuring a bouncing lime orb, exclamation-bar pendulum reveal (`RAM` | `C` | `HANDU`), vertical `scaleY` squash morph (`RAMCHANDU` → `PORTFOLIO`), `Montserrat 900` chrome-lime wordmark, and a vortex halftone particle portrait with cursor repulsion. Holds cleanly until you click **Enter Portfolio →** (or press `Enter` / `Escape`).
- **3-Layer Parallax Hero (`Hero.tsx`):** Multi-depth pointer and scroll parallax scene with rotating headline word, circular spinning stamp, and floating cursor pill (`About Me ↗` / `Woof woof ↗`).
- **Scroll-Driven Search Browser Showcase (`WorksSection.tsx`):** Sticky browser search bar inside `My works` that opens centered on scroll, auto-types each project name (`SoundSync` → `StoreLens` → `Juice Ordering` → `Home Interior` → `StudentNest`), and smoothly opens a preview window with live Figma mockups, KPIs, and case-study links. Also supports manual search and quick-jump tabs (`01`–`05`).
- **Full Case Study Pages (`/work/:slug`):** Structured around **Existing vs. Mine** comparison tables, **What We Did** process steps, **What We Achieved**, impact metrics, and zoomable Figma screen galleries (`Escape` to close).
- **Smooth Navigation & Transitions:** Lenis smooth scrolling synced with GSAP `ScrollTrigger`, circular button-burst CTA transition into `/inquire`, and lightweight route transitions (`Preloader.tsx`).
- **SEO & Discovery:** Includes Google Search Console verification tag in `index.html`, [`public/sitemap.xml`](public/sitemap.xml), [`public/robots.txt`](public/robots.txt), and [`public/_redirects`](public/_redirects) for SPA routing on Cloudflare Pages.

---

## Featured Projects

| # | Project | Focus | Case Study | Figma |
| --- | --- | --- | --- | --- |
| 01 | **SoundSync – Opportunities Redesign** | Mobile-First UI & IA Redesign | [/work/soundsync](https://ramchandu.pages.dev/work/soundsync) | [Open Figma](https://www.figma.com/design/Oa2Aut54rwQWB48LtuogmH/soundsync) |
| 02 | **StoreLens – Onboarding & Design System** | SaaS Onboarding & Token System | [/work/storelens](https://ramchandu.pages.dev/work/storelens) | [Open Figma](https://www.figma.com/design/7WevVObp11uMq3zV4whCmT/StoreLens---Onboarding-Design-System---Flow?node-id=1-5&t=e1Z9e0wtp7LtOzCY-1) |
| 03 | **Juice Ordering App** | End-to-End Mobile App (8 Screens + Design System + Studio Bottle Mockups) | [/work/juice-ordering-app](https://ramchandu.pages.dev/work/juice-ordering-app) | [Open Figma](https://www.figma.com/design/EMy6r9ym7lfSO77LFl54Wx/Juice-Order---End-to-End-Mobile-App) |
| 04 | **Home Interior Design Website Wireframe** | 9-Page Responsive Web Wireframe & IA | [/work/home-interior-wireframe](https://ramchandu.pages.dev/work/home-interior-wireframe) | [Open Figma](https://www.figma.com/design/HmZHRFG40aZnxTShU8wUno/Home-Interior-Design-Website-Wireframe--Community-?node-id=0-1&t=e0E73OdZ7EGlPIA2-1) |
| 05 | **StudentNest** | Student-Focused UI & Navigation | [/work/studentnest](https://ramchandu.pages.dev/work/studentnest) | — |

---

## Tech Stack

- **Framework:** React 18, TypeScript, Vite 6
- **Routing:** React Router 6
- **Motion & Scrolling:** GSAP (`ScrollTrigger`), Lenis
- **Icons:** Lucide React
- **Typography:** General Sans, Montserrat (intro wordmark), Quicksand, IBM Plex Mono
- **Hosting:** Cloudflare Pages

---

## Project Structure

```text
├── index.html                  # Fonts, favicons, metadata & Google verification tag
├── public/
│   ├── _redirects              # Cloudflare Pages SPA fallback
│   ├── robots.txt              # Crawler directives + sitemap pointer
│   ├── sitemap.xml             # All 8 portfolio & case-study routes
│   ├── favicon*.png
│   └── images/                 # Hero/loader assets & Figma project mockups
├── src/
│   ├── components/
│   │   ├── CinematicIntro.tsx  # Video-matched kinetic + halftone particle intro
│   │   ├── Preloader.tsx       # Fast lime route-transition overlay
│   │   ├── Header.tsx          # Floating pill navbar & full-screen menu
│   │   ├── Hero.tsx            # 3-layer parallax hero & cursor pill
│   │   ├── WaveMarquee.tsx     # Scroll-linked kinetic marquee ribbon
│   │   ├── KineticStatement.tsx
│   │   ├── AboutStats.tsx
│   │   ├── CapabilitiesRibbon.tsx
│   │   ├── WorksSection.tsx    # Scroll-driven search browser showcase
│   │   ├── ProjectMockups.tsx  # Figma screenshot & fallback mockup renderer
│   │   ├── JourneySection.tsx  # Experience & education cards
│   │   └── ContactFooter.tsx
│   ├── context/
│   │   └── TransitionContext.tsx
│   ├── data/
│   │   └── portfolio.ts        # Profile, projects, case studies & capabilities
│   ├── hooks/
│   │   └── useReveal.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── WorkArchivePage.tsx
│   │   ├── CaseStudyPage.tsx
│   │   └── InquirePage.tsx
│   └── styles/
│       ├── tokens.css
│       └── global.css
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Local Development

```bash
# Install dependencies
npm install

# Start the local dev server (http://localhost:5173)
npm run dev

# Type-check and build for production into dist/
npm run build

# Preview the production build locally
npm run preview
```

---

## Deployment (Cloudflare Pages)

The site is deployed on **Cloudflare Pages** at https://ramchandu.pages.dev/.

- **Build command:** `npm run build`
- **Build output directory:** `dist`
- Static files in `public/` (`sitemap.xml`, `robots.txt`, `_redirects`, favicons, and images) are copied directly into `dist/` on build.

---

## License

Portfolio source and original case-study content © Mudedla Parsi Ram Chandu.
