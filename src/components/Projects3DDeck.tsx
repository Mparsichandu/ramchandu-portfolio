'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, Image as DreiImage, Lightformer } from '@react-three/drei';
import * as THREE from 'three';

interface DeckCard {
  slug: string;
  index: string;
  title: string;
  subtitle: string;
  webp: string;
  position: [number, number, number];
  rotY: number;
}

const DECK_CARDS: DeckCard[] = [
  {
    slug: 'soundsync',
    index: '01',
    title: 'SoundSync',
    subtitle: 'Mobile Redesign & Audio Flow',
    webp: '/images/projects/cards/soundsync.webp',
    position: [-5.3, -0.08, -1.05],
    rotY: 0.28,
  },
  {
    slug: 'storelens',
    index: '02',
    title: 'StoreLens',
    subtitle: 'Onboarding & Design System',
    webp: '/images/projects/cards/storelens.webp',
    position: [-2.75, 0.14, -0.25],
    rotY: 0.14,
  },
  {
    slug: 'juice-ordering-app',
    index: '03',
    title: 'Juice Ordering',
    subtitle: '7 Taps → 3 Steps Mobile UX',
    webp: '/images/projects/cards/juice.webp',
    position: [0, 0.28, 0.22],
    rotY: 0,
  },
  {
    slug: 'home-interior-wireframe',
    index: '04',
    title: 'Home Interior',
    subtitle: '9-Page Responsive Wireframes',
    webp: '/images/projects/cards/interior.webp',
    position: [2.75, 0.14, -0.25],
    rotY: -0.14,
  },
  {
    slug: 'studentnest',
    index: '05',
    title: 'StudentNest',
    subtitle: 'Calm Student Navigation UI',
    webp: '/images/projects/cards/studentnest.webp',
    position: [5.3, -0.08, -1.05],
    rotY: -0.28,
  },
];

function ObsidianGlassCard({
  card,
  activeSlug,
  onHover,
  onSelect,
}: {
  card: DeckCard;
  activeSlug: string;
  onHover: (slug: string | null) => void;
  onSelect: (slug: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const rimRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);
  const isFocused = hovered || activeSlug === card.slug;
  const targetVec = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const targetCol = useMemo(() => new THREE.Color('#2d3028'), []);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const dt = Math.min(0.05, delta);
    const k = 1 - Math.exp(-9 * dt);

    const s = hovered ? 1.1 : activeSlug === card.slug ? 1.04 : 0.96;
    targetVec.set(s, s, s);
    g.scale.lerp(targetVec, k);

    const tz = card.position[2] + (hovered ? 0.65 : activeSlug === card.slug ? 0.28 : 0);
    g.position.z = THREE.MathUtils.lerp(g.position.z, tz, k);

    const ry = card.rotY + (hovered ? state.pointer.x * 0.14 : 0);
    const rx = hovered ? -state.pointer.y * 0.1 : 0;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, ry, k);
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, rx, k);

    if (rimRef.current) {
      targetCol.set(isFocused ? '#c7ff3e' : '#31342c');
      rimRef.current.color.lerp(targetCol, k);
      rimRef.current.emissive.lerp(
        targetCol.set(hovered ? '#7ca610' : activeSlug === card.slug ? '#3c5200' : '#000000'),
        k
      );
    }
  });

  return (
    <Float speed={1.4} rotationIntensity={0.04} floatIntensity={0.18}>
      <group
        ref={groupRef}
        position={card.position}
        rotation={[0, card.rotY, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          onHover(card.slug);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(card.slug);
        }}
      >
        {/* Lightweight Obsidian Glass Rim Frame (zero multi-pass transmission lag!) */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[2.76, 1.62, 0.06]} />
          <meshStandardMaterial
            ref={rimRef}
            color="#31342c"
            roughness={0.32}
            metalness={0.55}
            emissive="#000000"
            emissiveIntensity={0.55}
          />
        </mesh>

        {/* Crisp 16:9 WebP Case Study Board */}
        <DreiImage
          url={card.webp}
          scale={[2.62, 1.48]}
          position={[0, 0, 0.005]}
          radius={0.06}
          toneMapped={false}
        />
      </group>
    </Float>
  );
}

export const Projects3DDeck: React.FC = () => {
  const router = useRouter();
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  const [focusedSlug, setFocusedSlug] = useState<string>('juice-ordering-app');
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
      document.body.style.cursor = 'auto';
    };
  }, []);

  const activeSlug = hoveredSlug ?? focusedSlug;
  const activeCard = DECK_CARDS.find((c) => c.slug === activeSlug) ?? DECK_CARDS[2];

  const handleOpen = (slug: string) => {
    document.body.style.cursor = 'auto';
    router.push(`/work/${slug}`);
  };

  return (
    <section className="p3d-sec" aria-label="Interactive 3D Case Study Deck">
      {/* Desktop R3F 3D Floating Obsidian & Lime Deck */}
      {isDesktop ? (
        <div className="p3d-stage">
          <Canvas
            camera={{ position: [0, 0.15, 7.6], fov: 38 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          >
            <ambientLight intensity={0.7} />
            <directionalLight position={[4, 5, 6]} intensity={1.1} color="#f4f2ea" />
            <directionalLight position={[-5, 2, 3]} intensity={0.45} color="#c7ff3e" />
            {/* Baked local 1-frame environment — ZERO external CDN fetch! */}
            <Environment resolution={128} frames={1}>
              <Lightformer intensity={2} position={[0, 4, 4]} scale={[10, 4, 1]} color="#f4f2ea" />
              <Lightformer intensity={1.4} position={[-6, 1, 2]} scale={[6, 4, 1]} color="#c7ff3e" />
              <Lightformer intensity={1.2} position={[6, -1, 2]} scale={[6, 4, 1]} color="#a7b490" />
            </Environment>
            {DECK_CARDS.map((card) => (
              <ObsidianGlassCard
                key={card.slug}
                card={card}
                activeSlug={activeSlug}
                onHover={setHoveredSlug}
                onSelect={handleOpen}
              />
            ))}
          </Canvas>
        </div>
      ) : (
        /* Mobile <768px Horizontal Swipeable Fallback Stack (Zero WebGL GPU Load!) */
        <div className="p3d-mobile-strip">
          {DECK_CARDS.map((card) => (
            <Link key={card.slug} href={`/work/${card.slug}`} className="p3d-m-card">
              <img src={card.webp} alt={card.title} loading="lazy" />
              <div className="p3d-m-meta">
                <span className="mono">{card.index}</span>
                <strong>{card.title}</strong>
                <small>{card.subtitle}</small>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Clean Obsidian & Lime Selector Bar */}
      <div className="p3d-bar">
        <div className="p3d-pills" role="tablist" aria-label="Select 3D case study">
          {DECK_CARDS.map((c) => (
            <button
              key={c.slug}
              type="button"
              role="tab"
              aria-selected={activeSlug === c.slug}
              className={`p3d-pill ${activeSlug === c.slug ? 'active' : ''}`}
              onMouseEnter={() => setFocusedSlug(c.slug)}
              onClick={() => handleOpen(c.slug)}
            >
              <span className="mono">{c.index}</span>
              <span>{c.title}</span>
            </button>
          ))}
        </div>
        <Link href={`/work/${activeCard.slug}`} className="pill pill-signal p3d-open-btn">
          Open {activeCard.title} →
        </Link>
      </div>
    </section>
  );
};
