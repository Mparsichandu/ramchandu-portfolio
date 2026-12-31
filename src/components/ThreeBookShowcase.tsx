'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ArrowUpRight, BookOpen, Contrast, FileText } from 'lucide-react';
import { CHROMATIC_POSTERS, ILLUSTRATIONS } from '@/data/portfolio';
import {
  BookArtwork,
  BookVolumeConfig,
  createBlankPageCanvasTexture,
  createColophonTexture,
  createCoverRoughnessTexture,
  createFrontCoverTexture,
  drawArtworkPageTexture,
} from './bookTextures';

// Exact 3D Book dimensions & skeletal bone curve constants
const PAGE_WIDTH = 1.28;
const PAGE_HEIGHT = 1.71;
const PAGE_DEPTH = 0.011;
const PAGE_SEGMENTS = 30;
const SEGMENT_WIDTH = PAGE_WIDTH / PAGE_SEGMENTS;

function openSlope(u: number): number {
  return 0.25 * (1 - u / 0.36) * Math.exp(-u * 1.65);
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

interface BookLeafSpec {
  front: { kind: 'front-cover' } | { kind: 'art'; art: BookArtwork } | { kind: 'colophon' };
  back: { kind: 'art'; art: BookArtwork } | { kind: 'colophon' };
}

function buildLeaves(artworks: BookArtwork[]): BookLeafSpec[] {
  const leaves: BookLeafSpec[] = [];
  if (artworks.length === 0) return leaves;

  leaves.push({
    front: { kind: 'front-cover' },
    back: { kind: 'art', art: artworks[0] },
  });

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

interface InkArtTextureRef {
  tex: THREE.CanvasTexture;
  art: BookArtwork;
  side: 'left' | 'right';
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
  inkArtRefs: InkArtTextureRef[];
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

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const activeVolRef = useRef<'chromatic' | 'ink'>('chromatic');
  const inkInvertedRef = useRef(true);
  const volMapRef = useRef<Partial<Record<'chromatic' | 'ink', VolumeRuntime>>>({});
  const triggerTextRef = useRef<HTMLSpanElement | null>(null);
  const pagesRef = useRef<{ chromatic: number; ink: number }>({ chromatic: 0, ink: 0 });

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
        subtitle: 'Faces, Pets & Editorial Ink Studies',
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
          tag: item.featured ? 'Featured Ink Study' : 'Ink Study',
          sizeLabel: '1:1 · 1024×1024',
          style: item.style,
          src: item.src,
        })),
      },
    ],
    []
  );

  const vol = volumes.find((v) => v.id === activeVolId) ?? volumes[0];
  const leavesByVol = useMemo(
    () => ({
      chromatic: buildLeaves(volumes[0].artworks),
      ink: buildLeaves(volumes[1].artworks),
    }),
    [volumes]
  );
  const maxSpread = Math.max(0, leavesByVol[activeVolId].length - 1);
  const currentPage = pages[activeVolId];

  const syncTriggerLabel = (volId: 'chromatic' | 'ink', p: number, maxP: number) => {
    const node = triggerTextRef.current;
    if (!node || activeVolRef.current !== volId) return;
    node.textContent =
      p === 0
        ? 'COVER'
        : `${String(p).padStart(2, '0')}/${String(maxP).padStart(2, '0')}`;
  };

  // ZERO-LAG instant switch (toggles pre-built groups inside ONE persistent WebGL scene!)
  const switchVolume = (id: 'chromatic' | 'ink') => {
    if (id === activeVolRef.current) return;
    activeVolRef.current = id;
    setDrawerOpen(false);
    setActiveVolId(id);
    const ch = volMapRef.current.chromatic;
    const ik = volMapRef.current.ink;
    if (ch) ch.floatGroup.visible = id === 'chromatic';
    if (ik) ik.floatGroup.visible = id === 'ink';
    const rt = volMapRef.current[id];
    if (rt) syncTriggerLabel(id, rt.delayedPage, rt.maxSpread);
  };

  const jumpToPage = (p: number) => {
    const rt = volMapRef.current[activeVolRef.current];
    if (rt) {
      rt.targetPage = Math.max(0, Math.min(rt.maxSpread, p));
    }
    pagesRef.current[activeVolRef.current] = p;
    setPages((prev) => ({ ...prev, [activeVolRef.current]: p }));
    setDrawerOpen(false);
  };

  // Instant polarity repaint for Ink Portraits via cached HTMLImageElement (no renderer rebuild!)
  useEffect(() => {
    inkInvertedRef.current = inkInverted;
    const inkRt = volMapRef.current.ink;
    if (!inkRt) return;
    inkRt.edgeMat.color.set(inkInverted ? '#191a16' : '#e4dfd4');
    inkRt.inkArtRefs.forEach((ref) => {
      drawArtworkPageTexture(ref.tex, ref.art, ref.side, true, inkInverted);
    });
  }, [inkInverted]);

  // ONE Persistent WebGL Scene hosting BOTH Artbooks -> ZERO 3-5s switch lag!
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
    scene.environmentIntensity = 0.36;

    const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 50);
    camera.position.set(0, 0.38, 4.1);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.minPolarAngle = Math.PI * 0.22;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.target.set(0, 0, 0);
    controls.update();

    scene.add(new THREE.HemisphereLight('#f4f2ea', '#121310', 0.58));

    const keyLight = new THREE.DirectionalLight('#ffffff', 1.55);
    keyLight.position.set(2.2, 4.8, 3.8);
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

    const rimLight = new THREE.DirectionalLight('#c7ff3e', 0.35);
    rimLight.position.set(-3.2, 1.8, -2.5);
    scene.add(rimLight);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 24),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -1.26;
    floor.receiveShadow = true;
    scene.add(floor);

    const sharedGeo = buildPageGeometry();
    const coverRoughTex = createCoverRoughnessTexture();
    const spineEdgeMat = new THREE.MeshStandardMaterial({
      color: '#121410',
      roughness: 0.7,
    });

    const disposableTextures: THREE.Texture[] = [coverRoughTex];
    const disposableMaterials: THREE.Material[] = [spineEdgeMat];

    const buildVolumeRuntime = (cfg: BookVolumeConfig): VolumeRuntime => {
      const floatGroup = new THREE.Group();
      floatGroup.rotation.x = -Math.PI / 22;
      floatGroup.visible = cfg.id === activeVolRef.current;
      scene.add(floatGroup);

      const bookGroup = new THREE.Group();
      bookGroup.rotation.y = -Math.PI / 2;
      floatGroup.add(bookGroup);

      const volLeaves = leavesByVol[cfg.id];
      const frontCoverTex = createFrontCoverTexture(cfg);
      const colophonLeftTex = createColophonTexture(cfg, 'left');
      const colophonRightTex = createColophonTexture(cfg, 'right');
      disposableTextures.push(frontCoverTex, colophonLeftTex, colophonRightTex);

      const edgeMat = new THREE.MeshStandardMaterial({
        color: cfg.id === 'ink' && inkInvertedRef.current ? '#191a16' : '#e4dfd4',
        roughness: 0.85,
      });
      disposableMaterials.push(edgeMat);

      const runtimes: PageRuntime[] = [];
      const inkArtRefs: InkArtTextureRef[] = [];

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

        let frontMap: THREE.Texture;
        if (leaf.front.kind === 'front-cover') {
          frontMap = frontCoverTex;
        } else if (leaf.front.kind === 'colophon') {
          frontMap = colophonRightTex;
        } else {
          const tex = createBlankPageCanvasTexture(
            leaf.front.art,
            'right',
            cfg.id === 'ink',
            cfg.id === 'ink' ? inkInvertedRef.current : false
          );
          disposableTextures.push(tex);
          if (cfg.id === 'ink') {
            inkArtRefs.push({ tex, art: leaf.front.art, side: 'right' });
          }
          frontMap = tex;
        }

        let backMap: THREE.Texture;
        if (leaf.back.kind === 'colophon') {
          backMap = colophonLeftTex;
        } else {
          const tex = createBlankPageCanvasTexture(
            leaf.back.art,
            'left',
            cfg.id === 'ink',
            cfg.id === 'ink' ? inkInvertedRef.current : false
          );
          disposableTextures.push(tex);
          if (cfg.id === 'ink') {
            inkArtRefs.push({ tex, art: leaf.back.art, side: 'left' });
          }
          backMap = tex;
        }

        const frontMat = new THREE.MeshStandardMaterial({
          map: frontMap,
          roughness: isFrontCover ? 0.85 : 0.78,
          roughnessMap: isFrontCover ? coverRoughTex : null,
          metalness: isFrontCover ? 0.12 : 0.0,
        });
        const backMat = new THREE.MeshStandardMaterial({
          map: backMap,
          roughness: 0.78,
          metalness: 0.0,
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
        maxSpread: Math.max(0, volLeaves.length - 1),
        delayedPage: initialPage,
        targetPage: initialPage,
        stepTimer: null,
        inkArtRefs,
        edgeMat,
      };
    };

    // Build BOTH volumes right into the persistent scene -> 0ms switch lag forever!
    const chromaticVol = buildVolumeRuntime(volumes[0]);
    const inkVol = buildVolumeRuntime(volumes[1]);
    volMapRef.current = { chromatic: chromaticVol, ink: inkVol };

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 5.45 : w < 1024 ? 4.65 : 4.05;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // Interactive Manual Page Grab & Drag Turning + Close from Last Spread!
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const dragState: {
      active: boolean;
      volId: 'chromatic' | 'ink';
      leafIdx: number;
      closingBook: boolean;
      startX: number;
      startY: number;
      openedAtStart: boolean;
      progress: number;
      moved: boolean;
      pointerId: number;
    } = {
      active: false,
      volId: 'chromatic',
      leafIdx: -1,
      closingBook: false,
      startX: 0,
      startY: 0,
      openedAtStart: false,
      progress: 0,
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
      const delay = diff > 3 ? 52 : diff > 1 ? 75 : 135;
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

      const cur = v.targetPage;
      const isLeftSide = cur > hitIdx;

      // On the VERY LAST spread, clicking/dragging the RIGHT page closes the book cleanly to Cover (0)!
      if (!isLeftSide && cur >= v.maxSpread) {
        dragState.active = true;
        dragState.volId = v.id;
        dragState.leafIdx = v.maxSpread;
        dragState.closingBook = true;
        dragState.startX = e.clientX;
        dragState.startY = e.clientY;
        dragState.openedAtStart = false;
        dragState.progress = 0;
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
      dragState.openedAtStart = isLeftSide;
      dragState.progress = isLeftSide ? 1 : 0;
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
      if (Math.hypot(dx, dy) > 5) dragState.moved = true;

      const dragSpan = Math.min(320, Math.max(170, container.clientWidth * 0.28));
      if (!dragState.openedAtStart) {
        dragState.progress = Math.max(0, Math.min(1, -dx / dragSpan));
      } else {
        dragState.progress = Math.max(0, Math.min(1, 1 - dx / dragSpan));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;
      const v = volMapRef.current[dragState.volId];

      const { leafIdx, openedAtStart, progress, moved, closingBook } = dragState;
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

      // Smoothly fan-close book back to COVER (0) when interacting with final right page
      if (closingBook) {
        if (!moved || progress > 0.28) {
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
        nextStop = progress > 0.36 ? Math.min(v.maxSpread, leafIdx + 1) : leafIdx;
      } else {
        nextStop = progress < 0.64 ? leafIdx : Math.min(v.maxSpread, leafIdx + 1);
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

      scheduleStep(v);
      controls.update();

      const isDraggingThis = dragState.active && dragState.volId === v.id;
      const isClosedFront =
        v.delayedPage === 0 && (!isDraggingThis || dragState.progress < 0.15);
      const targetFloatX = isClosedFront ? -PAGE_WIDTH * 0.48 : 0.0;
      v.floatGroup.position.y = Math.sin(elapsed * 1.15) * 0.036 + 0.03;
      v.floatGroup.position.x = damp(v.floatGroup.position.x, targetFloatX, 5.2, dt);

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
          targetRotation = Math.PI / 2 - dragState.progress * Math.PI;
          turningTime = Math.sin(dragState.progress * Math.PI);
        } else {
          const turnFrac = Math.min(480, now - rt.turnedAt) / 480;
          turningTime = rt.turnedAt > 0 ? Math.sin(turnFrac * Math.PI) : 0;
          if (!bookClosed) {
            if (!opened) {
              targetRotation += (rt.index - v.delayedPage) * 0.0045;
            } else {
              targetRotation -= Math.max(0, v.delayedPage - 1 - rt.index) * 0.0045;
            }
          }
        }

        const baseZ = -rt.index * PAGE_DEPTH + v.delayedPage * PAGE_DEPTH;
        const curRot = rt.group.rotation.y;
        const liftZ = Math.sin(curRot) * turningTime * 0.048;
        const targetZ = baseZ + liftZ;

        rt.group.position.x = damp(rt.group.position.x, turningTime * 0.024, 18, dt);
        rt.mesh.position.z = damp(
          rt.mesh.position.z,
          targetZ,
          isDragged ? 26 : 16,
          dt
        );
        rt.mesh.renderOrder = isDragged ? 60 : turningTime > 0.05 ? 40 + rt.index : rt.index;

        const bones = rt.bones;
        const openSign = Math.max(-1, Math.min(1, targetRotation / (Math.PI / 2)));
        const archScale = bookClosed && !isDragged ? 0 : Math.max(0, 1 - turningTime * 0.85);
        const turnSign = Math.sign(targetRotation || 1);

        rt.group.rotation.y = damp(
          rt.group.rotation.y,
          targetRotation,
          isDragged ? 24 : 11,
          dt
        );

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
          const turnFlexY = -turnSign * turningTime * 0.016 * Math.sin(u * Math.PI);
          const turnTwistX = turnSign * turningTime * 0.008 * Math.sin(u * Math.PI);

          bones[i].rotation.y = damp(
            bones[i].rotation.y,
            restingRotY + turnFlexY,
            isDragged ? 22 : 13,
            dt
          );
          bones[i].rotation.x = damp(
            bones[i].rotation.x,
            turnTwistX,
            isDragged ? 22 : 13,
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

  return (
    <section
      ref={sectionRef}
      id="work-books"
      className="book-sec"
      aria-label="Interactive 3D Artbooks — Chromatic Editions and Ink Portraits"
    >
      {/* Clean Header + Instant 2-Book Switcher (no extra hint lines!) */}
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

      {/* Seamless Clean Full-Bleed 3D Book Stage (zero hints, zero bottom bars!) */}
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

        {/* Compact Bouncy Right-Side Floating Pill Drawer */}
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
    </section>
  );
};
