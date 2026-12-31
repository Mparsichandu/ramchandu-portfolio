'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Contrast,
  Download,
  Expand,
  X,
} from 'lucide-react';
import { CHROMATIC_POSTERS, ILLUSTRATIONS } from '@/data/portfolio';
import {
  BookArtwork,
  BookVolumeConfig,
  createBackCoverTexture,
  createBlankPageCanvasTexture,
  createColophonTexture,
  createCoverRoughnessTexture,
  createFrontCoverTexture,
} from './bookTextures';

// Exact Wawa Sensei 3D Book dimensions & skeletal bone curve constants
const PAGE_WIDTH = 1.28;
const PAGE_HEIGHT = 1.71;
const PAGE_DEPTH = 0.006;
const PAGE_SEGMENTS = 30;
const SEGMENT_WIDTH = PAGE_WIDTH / PAGE_SEGMENTS;

const INSIDE_CURVE_STRENGTH = 0.18;
const OUTSIDE_CURVE_STRENGTH = 0.05;
const TURNING_CURVE_STRENGTH = 0.09;

function damp(current: number, target: number, lambda: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function buildPageGeometry(): THREE.BoxGeometry {
  const geo = new THREE.BoxGeometry(
    PAGE_WIDTH,
    PAGE_HEIGHT,
    PAGE_DEPTH,
    PAGE_SEGMENTS,
    2
  );
  geo.translate(PAGE_WIDTH / 2, 0, 0);

  const pos = geo.attributes.position;
  const vertex = new THREE.Vector3();
  const skinIndexes: number[] = [];
  const skinWeights: number[] = [];

  for (let i = 0; i < pos.count; i++) {
    vertex.fromBufferAttribute(pos, i);
    const x = Math.max(0, Math.min(PAGE_WIDTH, vertex.x));
    const rawIdx = Math.floor(x / SEGMENT_WIDTH);
    const skinIndex = Math.min(PAGE_SEGMENTS - 1, Math.max(0, rawIdx));
    const skinWeight =
      rawIdx >= PAGE_SEGMENTS ? 1 : (x % SEGMENT_WIDTH) / SEGMENT_WIDTH;
    skinIndexes.push(skinIndex, skinIndex + 1, 0, 0);
    skinWeights.push(1 - skinWeight, skinWeight, 0, 0);
  }

  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndexes, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));
  return geo;
}

interface BookLeafSpec {
  front: { kind: 'front-cover' } | { kind: 'art'; art: BookArtwork } | { kind: 'colophon' };
  back: { kind: 'back-cover' } | { kind: 'art'; art: BookArtwork } | { kind: 'colophon' };
}

function buildLeaves(artworks: BookArtwork[]): BookLeafSpec[] {
  const leaves: BookLeafSpec[] = [];
  if (artworks.length === 0) return leaves;

  // Sheet 0: Front Hardcover | First artwork (inside left)
  leaves.push({
    front: { kind: 'front-cover' },
    back: { kind: 'art', art: artworks[0] },
  });

  // Middle sheets pairing remaining artworks across right/left spreads
  let i = 1;
  while (i < artworks.length) {
    const frontArt = artworks[i];
    const backArt = artworks[i + 1];
    leaves.push({
      front: { kind: 'art', art: frontArt },
      back: backArt ? { kind: 'art', art: backArt } : { kind: 'colophon' },
    });
    i += 2;
  }

  // Ensure the final leaf always closes on the Back Hardcover!
  const last = leaves[leaves.length - 1];
  if (last.back.kind === 'colophon') {
    last.back = { kind: 'back-cover' };
  } else {
    leaves.push({
      front: { kind: 'colophon' },
      back: { kind: 'back-cover' },
    });
  }
  return leaves;
}

export const ThreeBookShowcase: React.FC = () => {
  const [activeVolId, setActiveVolId] = useState<'chromatic' | 'ink'>('chromatic');
  const [inkInverted, setInkInverted] = useState(true);
  const [page, setPage] = useState(0); // 0 = Cover, 1..N-1 = spreads, N = Back Cover
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);
  const [bookSwitching, setBookSwitching] = useState(false);

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const pageTargetRef = useRef(0);

  const volumes = useMemo<BookVolumeConfig[]>(
    () => [
      {
        id: 'chromatic',
        volLabel: 'VOLUME 01',
        title: 'Chromatic Editions',
        subtitle: 'Posters, Wallpapers & Archival Prints',
        marqueeWords: [
          'Chromatic',
          'Editions',
          'Woodblock',
          'Pop-Art',
          'Wallpapers',
          'Prints',
        ],
        accentHex: '#c7ff3e',
        countLabel: `${CHROMATIC_POSTERS.length} PLATES`,
        caseStudyHref: '/work/chromatic-editions',
        artworks: CHROMATIC_POSTERS.map((p) => ({
          id: p.id,
          index: p.index,
          title: p.title,
          tag: p.tag,
          sizeLabel: p.sizeLabel,
          style: p.style,
          src: p.src,
          palette: p.palette,
        })),
      },
      {
        id: 'ink',
        volLabel: 'VOLUME 02',
        title: 'Ink Portraits',
        subtitle: 'Monochrome Editorial Bust Studies',
        marqueeWords: [
          'Ink Portraits',
          'Monochrome',
          'Editorial',
          'Line Art',
          'Contrast',
          'Archive',
        ],
        accentHex: '#c7ff3e',
        countLabel: `${ILLUSTRATIONS.length} PLATES`,
        inverted: inkInverted,
        artworks: ILLUSTRATIONS.map((item) => ({
          id: item.id,
          index: item.index,
          title: item.title,
          tag: item.featured ? 'Featured Ink Bust' : 'Ink Bust',
          sizeLabel: '1:1 · 1024×1024',
          style: item.style,
          src: item.src,
        })),
      },
    ],
    [inkInverted]
  );

  const vol = volumes.find((v) => v.id === activeVolId) ?? volumes[0];
  const leaves = useMemo(() => buildLeaves(vol.artworks), [vol.artworks]);
  const totalStops = leaves.length; // 0=Cover, 1..leaves.length-1=Spreads, leaves.length=Back Cover

  useEffect(() => {
    pageTargetRef.current = page;
  }, [page]);

  const switchVolume = (id: 'chromatic' | 'ink') => {
    if (id === activeVolId) return;
    setBookSwitching(true);
    window.setTimeout(() => {
      setActiveVolId(id);
      setPage(0);
      pageTargetRef.current = 0;
      setInspectIdx(null);
      setBookSwitching(false);
    }, 220);
  };

  // Determine artworks visible on current spread for bottom Inspector / Download strip
  const visibleArtIndices = useMemo(() => {
    if (page === 0 || page >= leaves.length) return [];
    const leftLeaf = leaves[page - 1];
    const rightLeaf = leaves[page];
    const res: number[] = [];
    if (leftLeaf?.back.kind === 'art') {
      const id = leftLeaf.back.art.id;
      const realIdx = vol.artworks.findIndex((a) => a.id === id);
      if (realIdx >= 0) res.push(realIdx);
    }
    if (rightLeaf?.front.kind === 'art') {
      const id = rightLeaf.front.art.id;
      const realIdx = vol.artworks.findIndex((a) => a.id === id);
      if (realIdx >= 0) res.push(realIdx);
    }
    return res;
  }, [page, leaves, vol.artworks]);

  // Lightbox keyboard controls
  useEffect(() => {
    if (inspectIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInspectIdx(null);
      if (e.key === 'ArrowRight') {
        setInspectIdx((i) => (i === null ? 0 : (i + 1) % vol.artworks.length));
      }
      if (e.key === 'ArrowLeft') {
        setInspectIdx((i) =>
          i === null ? 0 : (i - 1 + vol.artworks.length) % vol.artworks.length
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [inspectIdx, vol.artworks.length]);

  // Real Wawa Sensei Skeletal SkinnedMesh Three.js 3D Book Engine
  useEffect(() => {
    const container = canvasWrapRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // Soft studio environment reflection map (makes glossy lime foil gleam without washing obsidian grey!)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.42;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 50);
    camera.position.set(0, 0.4, 4.15);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false; // keep page scrolling silky-smooth!
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0, 0);
    controls.update();

    // Studio Lighting + Soft Shadow Catcher
    const hemi = new THREE.HemisphereLight('#f4f2ea', '#121310', 0.55);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.65);
    keyLight.position.set(2.2, 4.8, 3.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const sc = 3.4;
    keyLight.shadow.camera.left = -sc;
    keyLight.shadow.camera.right = sc;
    keyLight.shadow.camera.top = sc;
    keyLight.shadow.camera.bottom = -sc;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 5;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c7ff3e', 0.36);
    rimLight.position.set(-3.2, 1.8, -2.5);
    scene.add(rimLight);

    // Seamless transparent shadow-catching floor plane floating beneath the book
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.26;
    floor.receiveShadow = true;
    scene.add(floor);

    // Root book float group (soft idle float + gentle editorial lean)
    const floatGroup = new THREE.Group();
    floatGroup.rotation.x = -Math.PI / 20;
    scene.add(floatGroup);

    const bookGroup = new THREE.Group();
    bookGroup.rotation.y = -Math.PI / 2;
    floatGroup.add(bookGroup);

    const sharedGeo = buildPageGeometry();
    const coverRoughTex = createCoverRoughnessTexture();
    const frontCoverTex = createFrontCoverTexture(vol);
    const backCoverTex = createBackCoverTexture(vol);
    const colophonLeftTex = createColophonTexture(vol, 'left');
    const colophonRightTex = createColophonTexture(vol, 'right');

    const whiteEdgeMat = new THREE.MeshStandardMaterial({
      color: vol.id === 'ink' && inkInverted ? '#1b1c18' : '#e8e4da',
      roughness: 0.85,
    });
    const spineEdgeMat = new THREE.MeshStandardMaterial({
      color: '#161814',
      roughness: 0.65,
    });

    interface PageRuntime {
      index: number;
      group: THREE.Group;
      mesh: THREE.SkinnedMesh;
      bones: THREE.Bone[];
      turnedAt: number;
      lastOpened: boolean;
    }

    const runtimes: PageRuntime[] = [];
    const disposableTextures: THREE.Texture[] = [
      coverRoughTex,
      frontCoverTex,
      backCoverTex,
      colophonLeftTex,
      colophonRightTex,
    ];
    const disposableMaterials: THREE.Material[] = [whiteEdgeMat, spineEdgeMat];

    leaves.forEach((leaf, idx) => {
      const leafGroup = new THREE.Group();
      leafGroup.userData = { pageIndex: idx };

      // Create 31 chained horizontal bones along the page width
      const bones: THREE.Bone[] = [];
      for (let b = 0; b <= PAGE_SEGMENTS; b++) {
        const bone = new THREE.Bone();
        bones.push(bone);
        bone.position.x = b === 0 ? 0 : SEGMENT_WIDTH;
        if (b > 0) bones[b - 1].add(bone);
      }
      const skeleton = new THREE.Skeleton(bones);

      const isFrontCover = leaf.front.kind === 'front-cover';
      const isBackCover = leaf.back.kind === 'back-cover';

      let frontMap: THREE.Texture;
      if (leaf.front.kind === 'front-cover') {
        frontMap = frontCoverTex;
      } else if (leaf.front.kind === 'colophon') {
        frontMap = colophonRightTex;
      } else {
        frontMap = createBlankPageCanvasTexture(
          leaf.front.art,
          'right',
          vol.id === 'ink',
          !!vol.inverted
        );
        disposableTextures.push(frontMap);
      }

      let backMap: THREE.Texture;
      if (leaf.back.kind === 'back-cover') {
        backMap = backCoverTex;
      } else if (leaf.back.kind === 'colophon') {
        backMap = colophonLeftTex;
      } else {
        backMap = createBlankPageCanvasTexture(
          leaf.back.art,
          'left',
          vol.id === 'ink',
          !!vol.inverted
        );
        disposableTextures.push(backMap);
      }

      const frontMat = new THREE.MeshStandardMaterial({
        map: frontMap,
        roughness: isFrontCover ? 0.85 : 0.78,
        roughnessMap: isFrontCover ? coverRoughTex : null,
        metalness: isFrontCover ? 0.14 : 0.0,
      });
      const backMat = new THREE.MeshStandardMaterial({
        map: backMap,
        roughness: isBackCover ? 0.85 : 0.78,
        roughnessMap: isBackCover ? coverRoughTex : null,
        metalness: isBackCover ? 0.14 : 0.0,
      });
      disposableMaterials.push(frontMat, backMat);

      const mesh = new THREE.SkinnedMesh(sharedGeo, [
        whiteEdgeMat,
        spineEdgeMat,
        whiteEdgeMat,
        whiteEdgeMat,
        frontMat,
        backMat,
      ]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      mesh.userData = { pageIndex: idx };
      mesh.add(bones[0]);
      mesh.bind(skeleton);

      leafGroup.add(mesh);
      bookGroup.add(leafGroup);

      runtimes.push({
        index: idx,
        group: leafGroup,
        mesh,
        bones,
        turnedAt: 0,
        lastOpened: false,
      });
    });

    // Resize observer
    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 5.6 : w < 1024 ? 4.8 : 4.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Click-vs-drag detection to flip pages directly on click while preserving 360° orbit drag!
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };
    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // user dragged to orbit 360°!
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.x = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        runtimes.map((r) => r.mesh),
        false
      );
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.pageIndex as number;
        const cur = pageTargetRef.current;
        const isOpened = cur > hitIdx;
        const nextStop = isOpened ? hitIdx : Math.min(leaves.length, hitIdx + 1);
        pageTargetRef.current = nextStop;
        setPage(nextStop);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointerup', onPointerUp);

    // Staggered Wawa Sensei delayedPage fanning timer
    let delayedPage = pageTargetRef.current;
    let stepTimer: number | null = null;
    const scheduleStep = () => {
      if (stepTimer !== null) return;
      const target = pageTargetRef.current;
      if (delayedPage === target) return;
      const delay = Math.abs(target - delayedPage) > 2 ? 55 : 140;
      stepTimer = window.setTimeout(() => {
        stepTimer = null;
        if (delayedPage < pageTargetRef.current) delayedPage += 1;
        else if (delayedPage > pageTargetRef.current) delayedPage -= 1;
        scheduleStep();
      }, delay);
    };

    // Main 60fps skeletal animation loop
    let raf = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) * 0.001;

      scheduleStep();
      controls.update();

      // Gentle hover float + exact world-space horizontal re-centering!
      // When closed on Cover (front), pages span world x in [0, +PAGE_WIDTH] -> shift -PAGE_WIDTH/2.
      // When closed on Back, pages span world x in [-PAGE_WIDTH, 0] -> shift +PAGE_WIDTH/2.
      const isClosedFront = delayedPage === 0;
      const isClosedBack = delayedPage === leaves.length;
      const targetFloatX = isClosedFront
        ? -PAGE_WIDTH * 0.48
        : isClosedBack
          ? PAGE_WIDTH * 0.48
          : 0.0;
      floatGroup.position.y = Math.sin(elapsed * 1.15) * 0.042 + 0.04;
      floatGroup.position.x = damp(floatGroup.position.x, targetFloatX, 5.2, dt);

      // Update every leaf's skeletal bone chain (exact Wawa Sensei curve formula!)
      runtimes.forEach((rt) => {
        const opened = delayedPage > rt.index;
        const bookClosed = delayedPage === 0 || delayedPage === leaves.length;

        if (rt.lastOpened !== opened) {
          rt.turnedAt = now;
          rt.lastOpened = opened;
        }

        // CRITICAL: offset mesh.position.z in the PAGE'S OWN ROTATED NORMAL space
        // (NOT group.position.z, which points sideways inside bookGroup rotation.y = -PI/2!).
        // This guarantees zero Z-fighting on closed covers & open spreads + real stack thickness!
        const targetZ = -rt.index * PAGE_DEPTH + delayedPage * PAGE_DEPTH;
        rt.mesh.position.z = targetZ;

        let turningTime = Math.min(400, now - rt.turnedAt) / 400;
        turningTime = Math.sin(turningTime * Math.PI);

        let targetRotation = opened ? -Math.PI / 2 : Math.PI / 2;
        if (!bookClosed) {
          targetRotation += (rt.index * 0.8 * Math.PI) / 180;
        }

        const bones = rt.bones;
        for (let i = 0; i < bones.length; i++) {
          const target = i === 0 ? rt.group : bones[i];

          const insideCurveIntensity = i < 8 ? Math.sin(i * 0.2 + 0.25) : 0;
          const outsideCurveIntensity = i >= 8 ? Math.cos(i * 0.3 + 0.09) : 0;
          const turningIntensity =
            Math.sin(i * Math.PI * (1 / bones.length)) * turningTime;

          let rotationAngle =
            INSIDE_CURVE_STRENGTH * insideCurveIntensity * targetRotation -
            OUTSIDE_CURVE_STRENGTH * outsideCurveIntensity * targetRotation +
            TURNING_CURVE_STRENGTH * turningIntensity * targetRotation;

          let foldRotationAngle = Math.sign(targetRotation) * ((2 * Math.PI) / 180);

          if (bookClosed) {
            if (i === 0) {
              rotationAngle = targetRotation;
              foldRotationAngle = 0;
            } else {
              rotationAngle = 0;
              foldRotationAngle = 0;
            }
          }

          const foldIntensity =
            i > 8
              ? Math.sin(i * Math.PI * (1 / bones.length) - 0.5) * turningTime
              : 0;

          target.rotation.y = damp(
            target.rotation.y,
            rotationAngle,
            i === 0 ? 10 : 12,
            dt
          );
          if (i > 0) {
            bones[i].rotation.x = damp(
              bones[i].rotation.x,
              foldRotationAngle * foldIntensity,
              12,
              dt
            );
          }
        }
      });

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      if (stepTimer !== null) window.clearTimeout(stepTimer);
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      sharedGeo.dispose();
      floor.geometry.dispose();
      (floor.material as THREE.Material).dispose();
      disposableMaterials.forEach((m) => m.dispose());
      disposableTextures.forEach((t) => t.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, [vol, leaves, inkInverted]);

  const lbArt = inspectIdx !== null ? vol.artworks[inspectIdx] : null;

  return (
    <section
      id="work-books"
      className="book-sec"
      aria-label="Interactive 3D Artbooks — Chromatic Editions and Ink Portraits"
    >
      {/* Header + 2-Book Switcher */}
      <div className="wrap book-head">
        <div>
          <div className="sec-eyebrow" style={{ marginBottom: 10 }}>
            <span className="live-dot" />
            <span>03.2 · Visual Artbooks</span>
          </div>
          <h3 className="book-title">
            {vol.title}
            <span>.</span>
          </h3>
          <p className="book-sub">
            Click any page to flip through the curved hardcover edition, drag to inspect in
            360°, or switch books anytime.
          </p>
        </div>

        <div className="book-head-actions">
          {/* Two-Book Switcher */}
          <div className="book-switcher" role="tablist" aria-label="Switch 3D Artbook">
            <button
              type="button"
              role="tab"
              aria-selected={activeVolId === 'chromatic'}
              className={`book-sw-btn ${activeVolId === 'chromatic' ? 'active' : ''}`}
              onClick={() => switchVolume('chromatic')}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Chromatic Editions</span>
              <sup className="mono">{CHROMATIC_POSTERS.length}</sup>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeVolId === 'ink'}
              className={`book-sw-btn ${activeVolId === 'ink' ? 'active' : ''}`}
              onClick={() => switchVolume('ink')}
            >
              <BookOpen size={14} aria-hidden="true" />
              <span>Ink Portraits</span>
              <sup className="mono">{ILLUSTRATIONS.length}</sup>
            </button>
          </div>

          {activeVolId === 'ink' ? (
            <button
              type="button"
              className={`illu-mode-btn ${inkInverted ? 'active' : ''}`}
              onClick={() => setInkInverted((v) => !v)}
              aria-pressed={inkInverted}
            >
              <Contrast size={15} aria-hidden="true" />
              <span>{inkInverted ? 'Chalk on Obsidian' : 'Ink on Paper'}</span>
            </button>
          ) : (
            vol.caseStudyHref && (
              <Link href={vol.caseStudyHref} className="pill pill-line book-cs-link">
                <span>Case Study</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            )
          )}
        </div>
      </div>

      {/* Seamless Borderless 3D Book Stage with Giant Translucent Marquee Behind */}
      <div className={`book-stage ${bookSwitching ? 'switching' : ''}`}>
        <div className="book-marquee" aria-hidden="true">
          <div className="book-marquee-track">
            {[...vol.marqueeWords, ...vol.marqueeWords].map((word, idx) => (
              <span
                key={`${vol.id}-${idx}`}
                className={idx % 2 === 1 ? 'bm-outline' : 'bm-solid'}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div
          ref={canvasWrapRef}
          className="book-canvas-wrap"
          aria-label={`${vol.title} interactive 3D book`}
        />

        <span className="book-hint mono" aria-hidden="true">
          Click page to flip · Drag to orbit 360°
        </span>
      </div>

      {/* Exact Wawa Sensei Bottom Pill Pagination Bar */}
      <div className="wrap book-controls">
        <div className="book-pills" role="tablist" aria-label="Book pages">
          <button
            type="button"
            role="tab"
            aria-selected={page === 0}
            className={`book-pill ${page === 0 ? 'active' : ''}`}
            onClick={() => setPage(0)}
          >
            Cover
          </button>
          {Array.from({ length: totalStops - 1 }, (_, i) => {
            const p = i + 1;
            return (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={page === p}
                className={`book-pill ${page === p ? 'active' : ''}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            );
          })}
          <button
            type="button"
            role="tab"
            aria-selected={page === totalStops}
            className={`book-pill ${page === totalStops ? 'active' : ''}`}
            onClick={() => setPage(totalStops)}
          >
            Back
          </button>
        </div>

        {/* Active Spread Plate Quick Inspect & Download Strip */}
        {visibleArtIndices.length > 0 && (
          <div className="book-spread-bar">
            {visibleArtIndices.map((artIdx) => {
              const art = vol.artworks[artIdx];
              return (
                <div key={art.id} className="book-plate-chip">
                  <div className="book-plate-meta">
                    <span className="mono book-plate-idx">{art.index}</span>
                    <strong>{art.title}</strong>
                    <span className="mono book-plate-size">{art.sizeLabel}</span>
                  </div>
                  <div className="book-plate-acts">
                    <button
                      type="button"
                      className="book-mini-btn"
                      onClick={() => setInspectIdx(artIdx)}
                      aria-label={`Inspect ${art.title}`}
                    >
                      <Expand size={13} aria-hidden="true" />
                      <span>Inspect</span>
                    </button>
                    <a
                      href={art.src}
                      download={`${art.id}.jpg`}
                      className="book-mini-btn dl"
                      aria-label={`Download ${art.title}`}
                    >
                      <Download size={13} aria-hidden="true" />
                      <span>Save</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Full-Screen Inspection Lightbox */}
      {lbArt && inspectIdx !== null && (
        <div
          className="illu-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lbArt.title}
          onClick={() => setInspectIdx(null)}
        >
          <div className="illu-lb-panel tg-lb-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="illu-lb-close"
              onClick={() => setInspectIdx(null)}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            <div
              className={`tg-lb-frame ${
                vol.id === 'ink' ? (inkInverted ? 'inverted' : 'paper') : ''
              }`}
            >
              <img src={lbArt.src} alt={lbArt.title} />
            </div>

            <div className="illu-lb-foot">
              <div>
                <span className="mono illu-lb-count">
                  {lbArt.index} / {String(vol.artworks.length).padStart(2, '0')} · {lbArt.tag} ·{' '}
                  {lbArt.sizeLabel}
                </span>
                <h4 className="illu-lb-title">{lbArt.title}</h4>
                <p className="illu-lb-style">{lbArt.style}</p>
                {lbArt.palette && (
                  <div className="chro-lb-palette">
                    {lbArt.palette.map((hex) => (
                      <span key={hex} className="chro-lb-chip">
                        <i style={{ background: hex }} />
                        <em className="mono">{hex}</em>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="illu-lb-nav">
                <a
                  href={lbArt.src}
                  download={`${lbArt.id}.jpg`}
                  className="illu-lb-btn"
                  aria-label="Download artwork"
                >
                  <Download size={17} />
                </a>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() =>
                    setInspectIdx((inspectIdx - 1 + vol.artworks.length) % vol.artworks.length)
                  }
                  aria-label="Previous artwork"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() => setInspectIdx((inspectIdx + 1) % vol.artworks.length)}
                  aria-label="Next artwork"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
