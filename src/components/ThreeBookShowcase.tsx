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
  FileText,
  X,
} from 'lucide-react';
import { CHROMATIC_POSTERS, ILLUSTRATIONS } from '@/data/portfolio';
import {
  BookArtwork,
  BookVolumeConfig,
  createBlankPageCanvasTexture,
  createColophonTexture,
  createCoverRoughnessTexture,
  createFrontCoverTexture,
} from './bookTextures';

// Exact Wawa Sensei 3D Book dimensions & skeletal bone curve constants
const PAGE_WIDTH = 1.28;
const PAGE_HEIGHT = 1.71;
// Increased depth separation prevents mid-turn page merging & Z-fighting at all angles
const PAGE_DEPTH = 0.011;
const PAGE_SEGMENTS = 30;
const SEGMENT_WIDTH = PAGE_WIDTH / PAGE_SEGMENTS;

// Smooth non-intersecting gull-wing book arch + silky cardstock turn bend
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
  back: { kind: 'back-cover' } | { kind: 'art'; art: BookArtwork } | { kind: 'colophon' };
}

function buildLeaves(artworks: BookArtwork[]): BookLeafSpec[] {
  const leaves: BookLeafSpec[] = [];
  if (artworks.length === 0) return leaves;

  // Sheet 0: Front Hardcover | Artwork 01 (full-bleed inside left)
  leaves.push({
    front: { kind: 'front-cover' },
    back: { kind: 'art', art: artworks[0] },
  });

  // Middle sheets pairing remaining artworks across right/left full-bleed spreads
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

export const ThreeBookShowcase: React.FC = () => {
  const [activeVolId, setActiveVolId] = useState<'chromatic' | 'ink'>('chromatic');
  const [inkInverted, setInkInverted] = useState(true);
  const [page, setPage] = useState(0); // 0 = Cover, 1..leaves.length-1 = spreads
  const [inspectIdx, setInspectIdx] = useState<number | null>(null);
  const [bookSwitching, setBookSwitching] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [shouldMountGL, setShouldMountGL] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const pageTargetRef = useRef(0);

  // Defer WebGL initialization until user scrolls near #work-books -> ZERO intro lag!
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
  const maxSpread = Math.max(0, leaves.length - 1); // No BACK cover stop!

  useEffect(() => {
    pageTargetRef.current = page;
  }, [page]);

  const switchVolume = (id: 'chromatic' | 'ink') => {
    if (id === activeVolId) return;
    setBookSwitching(true);
    setDrawerOpen(false);
    window.setTimeout(() => {
      setActiveVolId(id);
      setPage(0);
      pageTargetRef.current = 0;
      setInspectIdx(null);
      setBookSwitching(false);
    }, 200);
  };

  // Active spread artwork chips for quick Inspect & Save
  const visibleArtIndices = useMemo(() => {
    if (page === 0) return [];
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

  // Lightbox keyboard navigation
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

  // Real Skeletal SkinnedMesh Three.js 3D Book Engine with Manual Cursor Page Grab & Drag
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

    const hemi = new THREE.HemisphereLight('#f4f2ea', '#121310', 0.58);
    scene.add(hemi);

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

    const floatGroup = new THREE.Group();
    floatGroup.rotation.x = -Math.PI / 22;
    scene.add(floatGroup);

    const bookGroup = new THREE.Group();
    bookGroup.rotation.y = -Math.PI / 2;
    floatGroup.add(bookGroup);

    const sharedGeo = buildPageGeometry();
    const coverRoughTex = createCoverRoughnessTexture();
    const frontCoverTex = createFrontCoverTexture(vol);
    const colophonLeftTex = createColophonTexture(vol, 'left');
    const colophonRightTex = createColophonTexture(vol, 'right');

    const whiteEdgeMat = new THREE.MeshStandardMaterial({
      color: vol.id === 'ink' && inkInverted ? '#191a16' : '#e4dfd4',
      roughness: 0.85,
    });
    const spineEdgeMat = new THREE.MeshStandardMaterial({
      color: '#121410',
      roughness: 0.7,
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
      colophonLeftTex,
      colophonRightTex,
    ];
    const disposableMaterials: THREE.Material[] = [whiteEdgeMat, spineEdgeMat];

    leaves.forEach((leaf, idx) => {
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
        backMap = colophonLeftTex;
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

    // Interactive Manual Page Grab & Drag Turning + Empty-Space 360° Orbit!
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const dragState: {
      active: boolean;
      leafIdx: number;
      startX: number;
      startY: number;
      openedAtStart: boolean;
      progress: number; // 0 = closed (right), 1 = opened (left)
      moved: boolean;
      pointerId: number;
    } = {
      active: false,
      leafIdx: -1,
      startX: 0,
      startY: 0,
      openedAtStart: false,
      progress: 0,
      moved: false,
      pointerId: -1,
    };

    const domEl = renderer.domElement;

    const getHitLeaf = (clientX: number, clientY: number): number => {
      const rect = domEl.getBoundingClientRect();
      ndc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      ndc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(
        runtimes.map((r) => r.mesh),
        false
      );
      if (hits.length === 0) return -1;
      return hits[0].object.userData.pageIndex as number;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const hitIdx = getHitLeaf(e.clientX, e.clientY);
      if (hitIdx < 0) return; // empty background -> OrbitControls handles 360° rotation!

      // Determine top grabbable leaf on the clicked side so dragging feels natural
      const cur = pageTargetRef.current;
      const isLeftSide = cur > hitIdx;
      const grabIdx = isLeftSide ? Math.max(0, cur - 1) : Math.min(maxSpread - 1, cur);
      if (grabIdx < 0 || grabIdx >= leaves.length) return;
      // Don't allow turning past final artwork spread
      if (!isLeftSide && cur >= maxSpread) return;

      dragState.active = true;
      dragState.leafIdx = grabIdx;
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
        // ignore if unsupported
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragState.active || e.pointerId !== dragState.pointerId) {
        // Subtle hover cursor affordance
        if (!dragState.active) {
          const hit = getHitLeaf(e.clientX, e.clientY);
          domEl.style.cursor = hit >= 0 ? 'grab' : 'move';
        }
        return;
      }

      const dx = e.clientX - dragState.startX;
      const dy = e.clientY - dragState.startY;
      if (Math.hypot(dx, dy) > 5) dragState.moved = true;

      // Map horizontal drag smoothly onto [0..1] page flip progress!
      const dragSpan = Math.min(320, Math.max(170, container.clientWidth * 0.28));
      if (!dragState.openedAtStart) {
        // Dragging right-to-left turns closed page open (0 -> 1)
        dragState.progress = Math.max(0, Math.min(1, -dx / dragSpan));
      } else {
        // Dragging left-to-right turns open page back closed (1 -> 0)
        dragState.progress = Math.max(0, Math.min(1, 1 - dx / dragSpan));
      }
    };

    let delayedPage = pageTargetRef.current;
    let stepTimer: number | null = null;
    const scheduleStep = () => {
      if (stepTimer !== null || dragState.active) return;
      const target = pageTargetRef.current;
      if (delayedPage === target) return;
      const delay = Math.abs(target - delayedPage) > 2 ? 70 : 145;
      stepTimer = window.setTimeout(() => {
        stepTimer = null;
        if (delayedPage < pageTargetRef.current) delayedPage += 1;
        else if (delayedPage > pageTargetRef.current) delayedPage -= 1;
        scheduleStep();
      }, delay);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragState.active || e.pointerId !== dragState.pointerId) return;

      const { leafIdx, openedAtStart, progress, moved } = dragState;
      dragState.active = false;
      dragState.leafIdx = -1;
      controls.enabled = true;
      domEl.style.cursor = 'grab';
      try {
        domEl.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }

      let nextStop = pageTargetRef.current;
      if (!moved) {
        // Quick click toggles the grabbed page cleanly
        nextStop = openedAtStart ? leafIdx : Math.min(maxSpread, leafIdx + 1);
      } else if (!openedAtStart) {
        // Commit forward if dragged past 36% across spine
        nextStop = progress > 0.36 ? Math.min(maxSpread, leafIdx + 1) : leafIdx;
      } else {
        // Commit backward if dragged past 36% back toward right
        nextStop = progress < 0.64 ? leafIdx : Math.min(maxSpread, leafIdx + 1);
      }
      pageTargetRef.current = nextStop;
      // Immediately advance delayedPage for single-leaf drags so there is ZERO snap-back stutter
      if (Math.abs(nextStop - delayedPage) === 1) {
        delayedPage = nextStop;
      }
      setPage(nextStop);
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

      scheduleStep();
      controls.update();

      const isClosedFront =
        delayedPage === 0 && (!dragState.active || dragState.progress < 0.15);
      const targetFloatX = isClosedFront ? -PAGE_WIDTH * 0.48 : 0.0;
      floatGroup.position.y = Math.sin(elapsed * 1.15) * 0.036 + 0.03;
      floatGroup.position.x = damp(floatGroup.position.x, targetFloatX, 5.2, dt);

      runtimes.forEach((rt) => {
        const isDragged = dragState.active && dragState.leafIdx === rt.index;
        const opened = delayedPage > rt.index;
        const bookClosed = delayedPage === 0 && !dragState.active;

        if (!isDragged && rt.lastOpened !== opened) {
          rt.turnedAt = now;
          rt.lastOpened = opened;
        }

        // Exact non-intersecting resting fan angle:
        // top right = +90° (deeper right sheets fan backward into -Z)
        // top left  = -90° (deeper left sheets fan backward into -Z)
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
              targetRotation += (rt.index - delayedPage) * 0.0045;
            } else {
              targetRotation -= Math.max(0, delayedPage - 1 - rt.index) * 0.0045;
            }
          }
        }

        // Signed world-+Z lift: sin(curRot) flips sign across 0° so the turning leaf
        // ALWAYS lifts toward the camera OVER both the right stack AND left stack (never merges!)
        const baseZ = -rt.index * PAGE_DEPTH + delayedPage * PAGE_DEPTH;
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

        // Smooth parallel gull-wing arch (ALL resting sheets share identical curve -> ZERO clipping!)
        const bones = rt.bones;
        const openSign = Math.max(-1, Math.min(1, targetRotation / (Math.PI / 2)));
        const archScale = bookClosed && !isDragged ? 0 : Math.max(0, 1 - turningTime * 0.85);
        const turnSign = Math.sign(targetRotation || 1);

        // Hinge root (i === 0) rotates rt.group
        rt.group.rotation.y = damp(
          rt.group.rotation.y,
          targetRotation,
          isDragged ? 24 : 11,
          dt
        );

        // Child bones (i = 1..PAGE_SEGMENTS) apply small bounded delta angles (~14° arch, ~17° turn flex)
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
      if (stepTimer !== null) window.clearTimeout(stepTimer);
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
  }, [shouldMountGL, vol, leaves, inkInverted, maxSpread]);

  const lbArt = inspectIdx !== null ? vol.artworks[inspectIdx] : null;

  return (
    <section
      ref={sectionRef}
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
            Hold &amp; drag any page to turn it by hand, click to flip, or drag the background
            to orbit 360°.
          </p>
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

      {/* Seamless Borderless Full-Bleed 3D Book Stage + Right-Side Hover Pill Drawer */}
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

        {/* Right-Side Floating Pill Drawer — Hover (or click) to reveal page numbers! */}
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
            <FileText size={14} aria-hidden="true" />
            <span className="mono">
              {page === 0 ? 'COVER' : `${String(page).padStart(2, '0')}/${String(maxSpread).padStart(2, '0')}`}
            </span>
          </button>

          <div className="book-side-panel" role="tablist" aria-label="Jump to page">
            <button
              type="button"
              role="tab"
              aria-selected={page === 0}
              className={`book-side-num ${page === 0 ? 'active' : ''}`}
              onClick={() => {
                setPage(0);
                setDrawerOpen(false);
              }}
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
                  aria-selected={page === p}
                  className={`book-side-num ${page === p ? 'active' : ''}`}
                  onClick={() => {
                    setPage(p);
                    setDrawerOpen(false);
                  }}
                >
                  {String(p).padStart(2, '0')}
                </button>
              );
            })}
          </div>
        </aside>

        <span className="book-hint mono" aria-hidden="true">
          Hold &amp; drag page to turn · Drag background to orbit
        </span>
      </div>

      {/* Minimal Active Spread Inspector / Save Chips (bottom page numbers & Back cover removed!) */}
      {visibleArtIndices.length > 0 && (
        <div className="wrap book-controls">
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
        </div>
      )}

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
