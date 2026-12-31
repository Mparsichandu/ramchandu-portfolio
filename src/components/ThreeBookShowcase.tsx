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
  Expand,
  FileText,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CHROMATIC_POSTERS, ILLUSTRATIONS } from '@/data/portfolio';
import { ARTWORK_NOTES } from '@/data/artbookNotes';
import {
  BookArtwork,
  BookVolumeConfig,
  createArtworkPageTexture,
  createBackCoverTexture,
  createCoverRoughnessTexture,
  createDetailsPageTexture,
  createFrontCoverTexture,
  drawArtworkPageTexture,
  drawDetailsPageTexture,
} from './bookTextures';

// Real hardcover coffee-table monograph geometry & weighted cotton-rag physics
const PAGE_WIDTH = 1.28;
const PAGE_HEIGHT = 1.71;
const PAGE_DEPTH = 0.0068;
const PAGE_SEGMENTS = 30;
const SEGMENT_WIDTH = PAGE_WIDTH / PAGE_SEGMENTS;
const TURN_DURATION_MS = 920;

function openSlope(u: number): number {
  return 0.24 * (1 - u / 0.36) * Math.exp(-u * 1.65);
}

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

type LeafSide =
  | { kind: 'front-cover' }
  | { kind: 'back-cover' }
  | { kind: 'art'; art: BookArtwork }
  | { kind: 'details'; art: BookArtwork };

interface BookLeafSpec {
  front: LeafSide;
  back: LeafSide;
}

function buildMonographLeaves(artworks: BookArtwork[]): BookLeafSpec[] {
  const leaves: BookLeafSpec[] = [];
  const n = artworks.length;
  if (n === 0) return leaves;

  leaves.push({
    front: { kind: 'front-cover' },
    back: { kind: 'art', art: artworks[0] },
  });

  for (let i = 1; i < n; i++) {
    leaves.push({
      front: { kind: 'details', art: artworks[i - 1] },
      back: { kind: 'art', art: artworks[i] },
    });
  }

  leaves.push({
    front: { kind: 'details', art: artworks[n - 1] },
    back: { kind: 'back-cover' },
  });

  return leaves;
}

interface PageRuntime {
  index: number;
  group: THREE.Group;
  mesh: THREE.SkinnedMesh;
  bones: THREE.Bone[];
  turnedAt: number;
  lastOpened: boolean;
}

interface InkTextureRef {
  tex: THREE.CanvasTexture;
  kind: 'art' | 'details';
  art: BookArtwork;
}

interface VolumeRuntime {
  id: 'chromatic' | 'ink';
  floatGroup: THREE.Group;
  bookGroup: THREE.Group;
  runtimes: PageRuntime[];
  maxSpread: number;
  delayedPage: number;
  targetPage: number;
  stepTimer: number | null;
  inkRefs: InkTextureRef[];
  totalCount: number;
  edgeMat: THREE.MeshStandardMaterial;
}

export const ThreeBookShowcase: React.FC = () => {
  const [activeVolId, setActiveVolId] = useState<'chromatic' | 'ink'>('chromatic');
  const [inkInverted, setInkInverted] = useState(true);
  const [pages, setPages] = useState<{ chromatic: number; ink: number }>({
    chromatic: 0,
    ink: 0,
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shouldMountGL, setShouldMountGL] = useState(false);

  // Full-Screen Unfolding Monograph Reader State (synced live with 3D book!)
  const [readerOpen, setReaderOpen] = useState(false);
  const [readerOpening, setReaderOpening] = useState(false);
  const [readerFlip, setReaderFlip] = useState<{
    dir: 'next' | 'prev';
    fromIdx: number;
    toIdx: number;
    running: boolean;
  } | null>(null);
  const [readerZoom, setReaderZoom] = useState(1);
  const [readerPan, setReaderPan] = useState({ x: 0, y: 0 });
  const flipTimeoutRef = useRef<number | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const activeVolRef = useRef<'chromatic' | 'ink'>('chromatic');
  const inkInvertedRef = useRef(true);
  const volMapRef = useRef<Partial<Record<'chromatic' | 'ink', VolumeRuntime>>>({});
  const triggerTextRef = useRef<HTMLSpanElement | null>(null);
  const pagesRef = useRef<{ chromatic: number; ink: number }>({ chromatic: 0, ink: 0 });
  const dragPanRef = useRef<{ active: boolean; sx: number; sy: number; px: number; py: number }>({
    active: false,
    sx: 0,
    sy: 0,
    px: 0,
    py: 0,
  });

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldMountGL) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldMountGL(true);
          io.disconnect();
        }
      },
      { rootMargin: '700px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldMountGL]);

  const volumes = useMemo<BookVolumeConfig[]>(
    () => [
      {
        id: 'chromatic',
        volLabel: 'VOLUME 01',
        title: 'Chromatic Editions',
        subtitle: 'Color Theory, Structure & Print Monograph',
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
          note: ARTWORK_NOTES[p.id],
        })),
      },
      {
        id: 'ink',
        volLabel: 'VOLUME 02',
        title: 'Ink Portraits',
        subtitle: 'Monochrome Contrast & Form Monograph',
        marqueeWords: [
          'Ink Portraits',
          'Monochrome',
          'Pets & Busts',
          'Line Art',
          'Contrast',
          'Archive',
        ],
        accentHex: '#c7ff3e',
        countLabel: `${ILLUSTRATIONS.length} PLATES`,
        inverted: true,
        artworks: ILLUSTRATIONS.map((item) => ({
          id: item.id,
          index: item.index,
          title: item.title,
          tag: item.featured ? 'Featured Ink Study' : 'Editorial Ink Study',
          sizeLabel: '1:1 · 1024×1024',
          style: item.style,
          src: item.src,
          note: ARTWORK_NOTES[item.id],
        })),
      },
    ],
    []
  );

  const vol = volumes.find((v) => v.id === activeVolId) ?? volumes[0];
  const leavesByVol = useMemo(
    () => ({
      chromatic: buildMonographLeaves(volumes[0].artworks),
      ink: buildMonographLeaves(volumes[1].artworks),
    }),
    [volumes]
  );
  const maxSpread = vol.artworks.length;
  const currentPage = pages[activeVolId];
  const readerArt =
    currentPage >= 1 && currentPage <= maxSpread ? vol.artworks[currentPage - 1] : null;
  const isLightReader = activeVolId === 'ink' && !inkInverted;

  const syncTriggerLabel = (volId: 'chromatic' | 'ink', p: number, maxP: number) => {
    const node = triggerTextRef.current;
    if (!node || activeVolRef.current !== volId) return;
    node.textContent =
      p === 0
        ? 'COVER'
        : `${String(p).padStart(2, '0')}/${String(maxP).padStart(2, '0')}`;
  };

  const switchVolume = (id: 'chromatic' | 'ink') => {
    if (id === activeVolRef.current) return;
    activeVolRef.current = id;
    setDrawerOpen(false);
    setReaderOpen(false);
    setReaderZoom(1);
    setReaderPan({ x: 0, y: 0 });
    setActiveVolId(id);
    const ch = volMapRef.current.chromatic;
    const ik = volMapRef.current.ink;
    if (ch) ch.floatGroup.visible = id === 'chromatic';
    if (ik) ik.floatGroup.visible = id === 'ink';
    const rt = volMapRef.current[id];
    if (rt) syncTriggerLabel(id, rt.delayedPage, rt.maxSpread);
  };

  const jumpToPage = (p: number) => {
    const clamped = Math.max(0, Math.min(maxSpread, p));
    const rt = volMapRef.current[activeVolRef.current];
    if (rt) {
      rt.targetPage = clamped;
    }
    pagesRef.current[activeVolRef.current] = clamped;
    setPages((prev) => ({ ...prev, [activeVolRef.current]: clamped }));
    setDrawerOpen(false);
  };

  const openMonographReader = () => {
    setReaderZoom(1);
    setReaderPan({ x: 0, y: 0 });
    setReaderFlip(null);
    setReaderOpening(true);
    setReaderOpen(true);
    window.setTimeout(() => setReaderOpening(false), 760);
  };

  const closeMonographReader = () => {
    if (flipTimeoutRef.current !== null) {
      window.clearTimeout(flipTimeoutRef.current);
      flipTimeoutRef.current = null;
    }
    setReaderFlip(null);
    setReaderOpen(false);
    setReaderZoom(1);
    setReaderPan({ x: 0, y: 0 });
  };

  const stepReader = (dir: 'prev' | 'next') => {
    if (readerFlip) return; // wait cleanly for real 3D page turn to finish!
    const fromIdx = currentPage;
    const toIdx =
      dir === 'next'
        ? currentPage >= maxSpread
          ? 1
          : currentPage + 1
        : currentPage <= 1
          ? maxSpread
          : currentPage - 1;
    setReaderZoom(1);
    setReaderPan({ x: 0, y: 0 });
    setReaderFlip({ dir, fromIdx, toIdx, running: false });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setReaderFlip((cur) => (cur ? { ...cur, running: true } : null));
      });
    });
    flipTimeoutRef.current = window.setTimeout(() => {
      flipTimeoutRef.current = null;
      jumpToPage(toIdx);
      setReaderFlip(null);
    }, 680);
  };

  // Lock body scroll & keyboard navigation inside full-screen unfolding reader
  useEffect(() => {
    if (!readerOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMonographReader();
      if (e.key === 'ArrowRight') stepReader('next');
      if (e.key === 'ArrowLeft') stepReader('prev');
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  });

  // Instant polarity repaint for Ink Portraits
  useEffect(() => {
    inkInvertedRef.current = inkInverted;
    const inkRt = volMapRef.current.ink;
    if (!inkRt) return;
    inkRt.edgeMat.color.set(inkInverted ? '#191a16' : '#e4dfd4');
    inkRt.inkRefs.forEach((ref) => {
      if (ref.kind === 'art') {
        drawArtworkPageTexture(ref.tex, ref.art, true, inkInverted);
      } else {
        drawDetailsPageTexture(ref.tex, ref.art, inkRt.totalCount, true, inkInverted);
      }
    });
  }, [inkInverted]);

  // ONE Persistent WebGL Scene hosting BOTH Monograph Artbooks + Silky Realistic Paper Physics
  useEffect(() => {
    if (!shouldMountGL) return;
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

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.35;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 50);
    camera.position.set(0, 0.3, 3.62);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0, 0);
    controls.update();

    scene.add(new THREE.HemisphereLight('#f4f2ea', '#121310', 0.62));

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.48);
    keyLight.position.set(2.0, 4.6, 4.0);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    const sc = 3.4;
    keyLight.shadow.camera.left = -sc;
    keyLight.shadow.camera.right = sc;
    keyLight.shadow.camera.top = sc;
    keyLight.shadow.camera.bottom = -sc;
    keyLight.shadow.bias = -0.0006;
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#c7ff3e', 0.32);
    rimLight.position.set(-3.2, 1.8, -2.5);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.24;
    floor.receiveShadow = true;
    scene.add(floor);

    const sharedGeo = buildPageGeometry();
    const coverRoughTex = createCoverRoughnessTexture();
    const spineEdgeMat = new THREE.MeshStandardMaterial({
      color: '#121410',
      roughness: 0.72,
    });

    const disposableTextures: THREE.Texture[] = [coverRoughTex];
    const disposableMaterials: THREE.Material[] = [spineEdgeMat];

    const buildVolumeRuntime = (cfg: BookVolumeConfig): VolumeRuntime => {
      const floatGroup = new THREE.Group();
      floatGroup.rotation.x = -Math.PI / 24;
      floatGroup.visible = cfg.id === activeVolRef.current;
      scene.add(floatGroup);

      const bookGroup = new THREE.Group();
      bookGroup.rotation.y = -Math.PI / 2;
      floatGroup.add(bookGroup);

      const volLeaves = leavesByVol[cfg.id];
      const totalCount = cfg.artworks.length;
      const frontCoverTex = createFrontCoverTexture(cfg);
      const backCoverTex = createBackCoverTexture(cfg);
      disposableTextures.push(frontCoverTex, backCoverTex);

      const edgeMat = new THREE.MeshStandardMaterial({
        color: cfg.id === 'ink' && inkInvertedRef.current ? '#191a16' : '#e4dfd4',
        roughness: 0.85,
      });
      disposableMaterials.push(edgeMat);

      const runtimes: PageRuntime[] = [];
      const inkRefs: InkTextureRef[] = [];

      const resolveTexture = (spec: LeafSide): THREE.Texture => {
        if (spec.kind === 'front-cover') return frontCoverTex;
        if (spec.kind === 'back-cover') return backCoverTex;
        const isInk = cfg.id === 'ink';
        const inv = isInk ? inkInvertedRef.current : false;
        const tex =
          spec.kind === 'art'
            ? createArtworkPageTexture(spec.art, isInk, inv)
            : createDetailsPageTexture(spec.art, totalCount, isInk, inv);
        disposableTextures.push(tex);
        if (isInk) {
          inkRefs.push({ tex, kind: spec.kind, art: spec.art });
        }
        return tex;
      };

      volLeaves.forEach((leaf, idx) => {
        const leafGroup = new THREE.Group();
        leafGroup.userData = { pageIndex: idx };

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

        const frontMap = resolveTexture(leaf.front);
        const backMap = resolveTexture(leaf.back);

        const frontMat = new THREE.MeshStandardMaterial({
          map: frontMap,
          roughness: isFrontCover ? 0.85 : 0.78,
          roughnessMap: isFrontCover ? coverRoughTex : null,
          metalness: isFrontCover ? 0.12 : 0.0,
        });
        const backMat = new THREE.MeshStandardMaterial({
          map: backMap,
          roughness: isBackCover ? 0.85 : 0.78,
          roughnessMap: isBackCover ? coverRoughTex : null,
          metalness: isBackCover ? 0.12 : 0.0,
        });
        disposableMaterials.push(frontMat, backMat);

        const mesh = new THREE.SkinnedMesh(sharedGeo, [
          edgeMat,
          spineEdgeMat,
          edgeMat,
          edgeMat,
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

      const initialPage = pagesRef.current[cfg.id];
      return {
        id: cfg.id,
        floatGroup,
        bookGroup,
        runtimes,
        maxSpread: totalCount,
        delayedPage: initialPage,
        targetPage: initialPage,
        stepTimer: null,
        inkRefs,
        totalCount,
        edgeMat,
      };
    };

    const chromaticVol = buildVolumeRuntime(volumes[0]);
    const inkVol = buildVolumeRuntime(volumes[1]);
    volMapRef.current = { chromatic: chromaticVol, ink: inkVol };

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 5.2 : w < 1024 ? 4.35 : 3.62;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const dragState = {
      active: false,
      volId: 'chromatic' as 'chromatic' | 'ink',
      leafIdx: -1,
      closingBook: false,
      startX: 0,
      startY: 0,
      cornerTilt: 0,
      openedAtStart: false,
      targetProgress: 0,
      smoothProgress: 0,
      moved: false,
      pointerId: -1,
    };

    const domEl = renderer.domElement;

    const getHitLeaf = (v: VolumeRuntime, clientX: number, clientY: number): number => {
      const rect = domEl.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        v.runtimes.map((r) => r.mesh),
        false
      );
      if (hits.length === 0) return -1;
      return hits[0].object.userData.pageIndex as number;
    };

    const scheduleStep = (v: VolumeRuntime) => {
      if (v.stepTimer !== null || (dragState.active && dragState.volId === v.id)) return;
      if (v.delayedPage === v.targetPage) return;
      const diff = Math.abs(v.targetPage - v.delayedPage);
      const delay = diff > 8 ? 72 : diff > 3 ? 110 : diff > 1 ? 155 : 220;
      v.stepTimer = window.setTimeout(() => {
        v.stepTimer = null;
        if (v.delayedPage < v.targetPage) v.delayedPage += 1;
        else if (v.delayedPage > v.targetPage) v.delayedPage -= 1;
        syncTriggerLabel(v.id, v.delayedPage, v.maxSpread);
        scheduleStep(v);
      }, delay);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const v = volMapRef.current[activeVolRef.current];
      if (!v) return;
      const hitIdx = getHitLeaf(v, e.clientX, e.clientY);
      if (hitIdx < 0) return;

      const rect = domEl.getBoundingClientRect();
      const normY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      const cornerTilt = Math.max(-1, Math.min(1, normY)) * 0.4;

      const cur = v.targetPage;
      const isLeftSide = cur > hitIdx;

      if (!isLeftSide && cur >= v.maxSpread) {
        dragState.active = true;
        dragState.volId = v.id;
        dragState.leafIdx = v.maxSpread;
        dragState.closingBook = true;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.cornerTilt = cornerTilt;
        dragState.openedAtStart = false;
        dragState.targetProgress = 0;
        dragState.smoothProgress = 0;
        dragState.moved = false;
        dragState.pointerId = e.pointerId;
        controls.enabled = false;
        domEl.style.cursor = 'grabbing';
        try {
          domEl.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        return;
      }

      const grabIdx = isLeftSide ? Math.max(0, cur - 1) : Math.min(v.maxSpread - 1, cur);
      if (grabIdx < 0 || grabIdx >= v.runtimes.length) return;

      dragState.active = true;
      dragState.volId = v.id;
      dragState.leafIdx = grabIdx;
      dragState.closingBook = false;
      dragState.startX = e.clientX;
      dragState.startY = e.clientY;
      dragState.cornerTilt = cornerTilt;
      dragState.openedAtStart = isLeftSide;
      dragState.targetProgress = isLeftSide ? 1 : 0;
      dragState.smoothProgress = isLeftSide ? 1 : 0;
      dragState.moved = false;
      dragState.pointerId = e.pointerId;

      controls.enabled = false;
      domEl.style.cursor = 'grabbing';
      try {
        domEl.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const v = volMapRef.current[activeVolRef.current];
      if (!v) return;
      if (!dragState.active || e.pointerId !== dragState.pointerId) {
        const hit = getHitLeaf(v, e.clientX, e.clientY);
        domEl.style.cursor = hit >= 0 ? 'grab' : 'move';
        return;
      }

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (Math.hypot(dx, dy) > 4) dragState.moved = true;

      const dragSpan = Math.min(360, Math.max(190, container.clientWidth * 0.3));
      if (!dragState.openedAtStart) {
        dragState.targetProgress = Math.max(0, Math.min(1, -dx / dragSpan));
      } else {
        dragState.targetProgress = Math.max(0, Math.min(1, 1 - dx / dragSpan));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;
      const v = volMapRef.current[dragState.volId];

      const { leafIdx, openedAtStart, smoothProgress, moved, closingBook } = dragState;
      dragState.active = false;
      dragState.leafIdx = -1;
      dragState.closingBook = false;
      controls.enabled = true;
      domEl.style.cursor = 'grab';
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      if (!v) return;

      if (closingBook) {
        if (!moved || smoothProgress > 0.25) {
          v.targetPage = 0;
          pagesRef.current[v.id] = 0;
          setPages((prev) => ({ ...prev, [v.id]: 0 }));
          scheduleStep(v);
        }
        return;
      }

      let nextStop = v.targetPage;
      if (!moved) {
        nextStop = openedAtStart ? leafIdx : Math.min(v.maxSpread, leafIdx + 1);
      } else if (!openedAtStart) {
        nextStop = smoothProgress > 0.3 ? Math.min(v.maxSpread, leafIdx + 1) : leafIdx;
      } else {
        nextStop = smoothProgress < 0.7 ? leafIdx : Math.min(v.maxSpread, leafIdx + 1);
      }
      v.targetPage = nextStop;
      if (Math.abs(nextStop - v.delayedPage) === 1) {
        v.delayedPage = nextStop;
      }
      pagesRef.current[v.id] = nextStop;
      syncTriggerLabel(v.id, v.delayedPage, v.maxSpread);
      setPages((prev) => ({ ...prev, [v.id]: nextStop }));
      scheduleStep(v);
    };

    domEl.addEventListener('pointerdown', onPointerDown);
    domEl.addEventListener('pointermove', onPointerMove);
    domEl.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('pointercancel', onPointerUp);

    let raf = 0;
    let lastTime = performance.now();
    const startTime = lastTime;

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const elapsed = (now - startTime) * 0.001;

      const v = volMapRef.current[activeVolRef.current];
      if (!v) return;

      if (dragState.active) {
        dragState.smoothProgress = damp(
          dragState.smoothProgress,
          dragState.targetProgress,
          14,
          dt
        );
      }

      scheduleStep(v);
      controls.update();

      const isDraggingThis = dragState.active && dragState.volId === v.id;
      const isClosedFront =
        v.delayedPage === 0 && (!isDraggingThis || dragState.smoothProgress < 0.12);
      const targetFloatX = isClosedFront ? -PAGE_WIDTH * 0.48 : 0.0;
      v.floatGroup.position.y = Math.sin(elapsed * 0.95) * 0.028 + 0.02;
      v.floatGroup.position.x = damp(v.floatGroup.position.x, targetFloatX, 3.2, dt);

      v.runtimes.forEach((rt) => {
        const isDragged =
          isDraggingThis && !dragState.closingBook && dragState.leafIdx === rt.index;
        const opened = v.delayedPage > rt.index;
        const bookClosed = v.delayedPage === 0 && !isDraggingThis;

        if (!isDragged && rt.lastOpened !== opened) {
          rt.turnedAt = now;
          rt.lastOpened = opened;
        }

        let turningTime = 0;
        let targetRotation = opened ? -Math.PI / 2 : Math.PI / 2;

        if (isDragged) {
          targetRotation = Math.PI / 2 - dragState.smoothProgress * Math.PI;
          turningTime = Math.sin(dragState.smoothProgress * Math.PI);
        } else {
          const turnFrac = Math.min(TURN_DURATION_MS, now - rt.turnedAt) / TURN_DURATION_MS;
          turningTime = rt.turnedAt > 0 ? Math.sin(turnFrac * Math.PI) : 0;
          if (!bookClosed) {
            if (!opened) {
              targetRotation += (rt.index - v.delayedPage) * 0.0028;
            } else {
              targetRotation -= Math.max(0, v.delayedPage - 1 - rt.index) * 0.0028;
            }
          }
        }

        const baseZ = -rt.index * PAGE_DEPTH + v.delayedPage * PAGE_DEPTH;
        const curRot = rt.group.rotation.y;
        const liftZ = Math.sin(curRot) * turningTime * 0.05;
        const targetZ = baseZ + liftZ;

        rt.group.position.x = damp(rt.group.position.x, turningTime * 0.026, 12, dt);
        rt.mesh.position.z = damp(rt.mesh.position.z, targetZ, isDragged ? 22 : 10, dt);
        rt.mesh.renderOrder = isDragged ? 80 : turningTime > 0.05 ? 40 + rt.index : rt.index;

        const bones = rt.bones;
        const openSign = Math.max(-1, Math.min(1, targetRotation / (Math.PI / 2)));
        const archScale = bookClosed && !isDragged ? 0 : Math.max(0, 1 - turningTime * 0.88);
        const turnSign = Math.sign(targetRotation || 1);

        rt.group.rotation.y = damp(
          rt.group.rotation.y,
          targetRotation,
          isDragged ? 15 : 5.4,
          dt
        );

        const peelBias = isDragged ? dragState.cornerTilt : 0;

        for (let i = 1; i < bones.length; i++) {
          const u = i / PAGE_SEGMENTS;
          const prevU = (i - 1) / PAGE_SEGMENTS;
          const deltaArch =
            i === 1
              ? openSlope(u) * 0.55
              : i === 2
                ? openSlope(u) * 0.45 + (openSlope(u) - openSlope(prevU))
                : openSlope(u) - openSlope(prevU);

          const restingRotY = -openSign * archScale * deltaArch;
          const turnFlexY = -turnSign * turningTime * 0.024 * Math.sin(u * Math.PI);
          const turnTwistX =
            (turnSign * 0.011 + peelBias * 0.015) * turningTime * Math.sin(u * Math.PI);

          bones[i].rotation.y = damp(
            bones[i].rotation.y,
            restingRotY + turnFlexY,
            isDragged ? 16 : 7.2,
            dt
          );
          bones[i].rotation.x = damp(
            bones[i].rotation.x,
            turnTwistX,
            isDragged ? 16 : 7.2,
            dt
          );
        }
      });

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      [chromaticVol, inkVol].forEach((v) => {
        if (v.stepTimer !== null) window.clearTimeout(v.stepTimer);
      });
      volMapRef.current = {};
      ro.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      domEl.removeEventListener('pointermove', onPointerMove);
      domEl.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('pointercancel', onPointerUp);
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
  }, [shouldMountGL, volumes, leavesByVol]);

  // Artwork zoom/pan handlers inside Full-Screen Reader
  const toggleReaderZoom = () => {
    setReaderZoom((z) => {
      if (z > 1) {
        setReaderPan({ x: 0, y: 0 });
        return 1;
      }
      return 2;
    });
  };

  return (
    <section
      ref={sectionRef}
      id="work-books"
      className="book-sec"
      aria-label="Interactive 3D Artbooks — Chromatic Editions and Ink Portraits"
    >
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
        </div>

        <div className="book-head-actions">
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

      <div className="book-stage">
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

        {/* Compact Right-Side Floating Controls: View Button + Bouncy Page Drawer */}
        <div className="book-side-rail">
          {currentPage > 0 && (
            <button
              type="button"
              className="book-view-btn"
              onClick={openMonographReader}
              aria-label="Open full-screen readable spread"
            >
              <Expand size={12} aria-hidden="true" />
              <span className="mono">View</span>
            </button>
          )}

          <aside
            className={`book-side-drawer ${drawerOpen ? 'open' : ''}`}
            onMouseEnter={() => setDrawerOpen(true)}
            onMouseLeave={() => setDrawerOpen(false)}
            aria-label="Page jump menu"
          >
            <button
              type="button"
              className="book-side-trigger"
              onClick={() => setDrawerOpen((o) => !o)}
              aria-expanded={drawerOpen}
              aria-label="Show page numbers"
            >
              <FileText size={11} aria-hidden="true" />
              <span ref={triggerTextRef} className="mono">
                {currentPage === 0
                  ? 'COVER'
                  : `${String(currentPage).padStart(2, '0')}/${String(maxSpread).padStart(2, '0')}`}
              </span>
            </button>

            <div className="book-side-panel" role="tablist" aria-label="Jump to page">
              <button
                type="button"
                role="tab"
                aria-selected={currentPage === 0}
                className={`book-side-num ${currentPage === 0 ? 'active' : ''}`}
                onClick={() => jumpToPage(0)}
              >
                Cover
              </button>
              {Array.from({ length: maxSpread }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    type="button"
                    role="tab"
                    aria-selected={currentPage === p}
                    className={`book-side-num ${currentPage === p ? 'active' : ''}`}
                    onClick={() => jumpToPage(p)}
                  >
                    {String(p).padStart(2, '0')}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>

      {/* Full-Screen Real Double-Wing Opening & 3D Hinged Page-Flip Monograph Reader */}
      {readerOpen && readerArt && (() => {
        const renderArtHalf = (art: BookArtwork, interactive: boolean) => (
          <div
            className={`mr-art-pane ${interactive && readerZoom > 1 ? 'zoomed' : ''}`}
            onClick={interactive ? toggleReaderZoom : undefined}
            onPointerDown={
              interactive
                ? (e) => {
                    if (readerZoom <= 1) return;
                    e.stopPropagation();
                    dragPanRef.current = {
                      active: true,
                      sx: e.clientX,
                      sy: e.clientY,
                      px: readerPan.x,
                      py: readerPan.y,
                    };
                    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                  }
                : undefined
            }
            onPointerMove={
              interactive
                ? (e) => {
                    if (!dragPanRef.current.active) return;
                    setReaderPan({
                      x: dragPanRef.current.px + (e.clientX - dragPanRef.current.sx),
                      y: dragPanRef.current.py + (e.clientY - dragPanRef.current.sy),
                    });
                  }
                : undefined
            }
            onPointerUp={
              interactive
                ? () => {
                    dragPanRef.current.active = false;
                  }
                : undefined
            }
          >
            <img
              src={art.src}
              alt={art.title}
              draggable={false}
              style={{
                transform: interactive
                  ? `translate3d(${readerPan.x}px, ${readerPan.y}px, 0) scale(${readerZoom})`
                  : undefined,
                filter:
                  activeVolId === 'ink' && inkInverted ? 'invert(1) contrast(1.08)' : 'none',
              }}
            />
          </div>
        );

        const renderNotesHalf = (art: BookArtwork) => (
          <div className="mr-notes-pane">
            <div className="mr-notes-head">
              <span className="mono mr-ratio">
                {(art.note?.ratioNote ?? art.sizeLabel).toUpperCase()}
              </span>
              <h4 className="mr-title">{art.title}</h4>
              <span className="mono mr-tag">{art.tag}</span>
            </div>

            <div className="mr-block">
              <h5 className="mono">
                {activeVolId === 'ink'
                  ? '01 · Contrast & Ink Tone'
                  : '01 · Why These Colors'}
              </h5>
              {art.note?.palette && art.note.palette.length > 0 ? (
                <div className="mr-swatches">
                  {art.note.palette.map((sw) => (
                    <div key={sw.hex} className="mr-swatch">
                      <i style={{ background: sw.hex }} />
                      <div>
                        <strong>{sw.name}</strong>
                        <span className="mono">{sw.hex}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mr-swatches">
                  {(inkInverted
                    ? [
                        { hex: '#0C0D0A', name: 'Obsidian Ground' },
                        { hex: '#F4F2EA', name: 'Chalk Ink Line' },
                      ]
                    : [
                        { hex: '#F7F6F2', name: 'Archival Paper' },
                        { hex: '#10110F', name: 'Sumi Black Ink' },
                      ]
                  ).map((sw) => (
                    <div key={sw.hex} className="mr-swatch">
                      <i style={{ background: sw.hex }} />
                      <div>
                        <strong>{sw.name}</strong>
                        <span className="mono">{sw.hex}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <p>{art.note?.whyColors ?? art.style}</p>
            </div>

            <div className="mr-block">
              <h5 className="mono">02 · Structure &amp; Composition</h5>
              <p>{art.note?.structure ?? art.style}</p>
            </div>

            <div className="mr-block">
              <h5 className="mono">03 · Purpose &amp; Concept</h5>
              <p>{art.note?.intent ?? art.style}</p>
            </div>
          </div>
        );

        const fromArt =
          readerFlip && readerFlip.fromIdx >= 1
            ? vol.artworks[readerFlip.fromIdx - 1]
            : readerArt;
        const toArt =
          readerFlip && readerFlip.toIdx >= 1
            ? vol.artworks[readerFlip.toIdx - 1]
            : readerArt;

        const leftBaseArt = readerFlip?.dir === 'prev' ? toArt : fromArt;
        const rightBaseArt = readerFlip?.dir === 'next' ? toArt : fromArt;
        const shownIdx = readerFlip?.running ? readerFlip.toIdx : currentPage;
        const shownArt = vol.artworks[Math.max(0, shownIdx - 1)] ?? readerArt;

        return (
          <div
            className={`mono-reader ${isLightReader ? 'light' : ''}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${shownArt.title} full-screen view`}
            onClick={closeMonographReader}
          >
            <div
              className={`mono-reader-sheet ${readerOpening ? 'opening' : ''}`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mr-topbar">
                <div className="mr-meta mono">
                  <span className="mr-plate">
                    {vol.volLabel} · PLATE {shownArt.index} / {String(maxSpread).padStart(2, '0')}
                  </span>
                </div>
                <div className="mr-top-actions">
                  {activeVolId === 'ink' && (
                    <button
                      type="button"
                      className="mr-ico-btn"
                      onClick={() => setInkInverted((v) => !v)}
                      aria-label="Toggle dark/light ink mode"
                    >
                      <Contrast size={15} />
                    </button>
                  )}
                  <button
                    type="button"
                    className="mr-ico-btn"
                    onClick={toggleReaderZoom}
                    aria-label={readerZoom > 1 ? 'Zoom out' : 'Zoom in artwork'}
                  >
                    {readerZoom > 1 ? <ZoomOut size={16} /> : <ZoomIn size={16} />}
                  </button>
                  <button
                    type="button"
                    className="mr-ico-btn close"
                    onClick={closeMonographReader}
                    aria-label="Close full-screen reader"
                  >
                    <X size={17} />
                  </button>
                </div>
              </div>

              {/* 3D Book Stage: Both wings open symmetrically from spine + hinged turning leaf! */}
              <div className="mr-book-stage">
                <div className="mr-wing mr-wing-left">
                  {renderArtHalf(leftBaseArt, !readerFlip)}
                </div>
                <div className="mr-wing mr-wing-right">
                  {renderNotesHalf(rightBaseArt)}
                </div>

                {/* Real Spine Crease */}
                <div className="mr-spine-crease" aria-hidden="true" />

                {/* Dynamic Double-Sided 3D Hinged Turning Sheet */}
                {readerFlip && (
                  <div
                    className={`mr-turn-leaf dir-${readerFlip.dir} ${readerFlip.running ? 'turn' : ''}`}
                    aria-hidden="true"
                  >
                    <div className="mr-leaf-face mr-leaf-front">
                      {readerFlip.dir === 'next'
                        ? renderNotesHalf(fromArt)
                        : renderArtHalf(fromArt, false)}
                      <div className="mr-leaf-shadow" />
                    </div>
                    <div className="mr-leaf-face mr-leaf-back">
                      {readerFlip.dir === 'next'
                        ? renderArtHalf(toArt, false)
                        : renderNotesHalf(toArt)}
                      <div className="mr-leaf-shadow" />
                    </div>
                  </div>
                )}
              </div>

              <div className="mr-foot">
                <button
                  type="button"
                  className="mr-nav-btn"
                  onClick={() => stepReader('prev')}
                  disabled={!!readerFlip}
                  aria-label="Previous plate"
                >
                  <ChevronLeft size={16} />
                  <span className="mono">Prev</span>
                </button>
                <span className="mono mr-count">
                  {String(shownIdx).padStart(2, '0')} / {String(maxSpread).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  className="mr-nav-btn next"
                  onClick={() => stepReader('next')}
                  disabled={!!readerFlip}
                  aria-label="Next plate"
                >
                  <span className="mono">Next</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
};
