'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Expand,
  LayoutGrid,
  Sparkles,
  X,
} from 'lucide-react';
import { useAppTransition } from '@/context/TransitionContext';

export interface GalleryStageItem {
  id: string;
  index: string;
  title: string;
  tag: string;
  style: string;
  src: string;
  aspect: number; // width / height
  sizeLabel: string;
  palette?: string[];
  featured?: boolean;
}

interface ThreeGalleryStageProps {
  id: string;
  items: GalleryStageItem[];
  invert?: boolean;
  lightPaperBg?: boolean;
  accentHex?: string;
  toolbarLeft?: React.ReactNode;
  toolbarRight?: React.ReactNode;
  emptyLabel?: string;
  scrollPerItemVh?: number;
}

const VERT = /* glsl */ `
  uniform float uTime;
  uniform float uWave;
  uniform float uFocus;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float curve = sin(uv.x * 3.14159265) * 0.08 * (1.0 - uFocus * 0.45);
    float ripple = sin(uv.y * 5.0 + uTime * 2.1 + p.x * 0.6) * uWave * 0.16;
    p.z += curve + ripple;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uInvert;
  uniform float uFocus;
  uniform float uHasTex;
  uniform vec2 uSize;
  varying vec2 vUv;

  float roundBoxSDF(vec2 p, vec2 b, float r) {
    return length(max(abs(p) - b + r, 0.0)) - r;
  }

  void main() {
    vec2 centered = (vUv - 0.5) * uSize;
    float r = min(uSize.x, uSize.y) * 0.036;
    float dist = roundBoxSDF(centered, uSize * 0.5 - vec2(0.002), r);
    float alphaMask = 1.0 - smoothstep(-0.015, 0.015, dist);
    if (alphaMask <= 0.01) discard;

    vec3 col;
    if (uHasTex > 0.5) {
      vec4 tex = texture2D(uMap, vUv);
      col = tex.rgb;
      if (uInvert > 0.001) {
        vec3 inv = vec3(1.0) - col;
        inv = clamp((inv - 0.5) * 1.12 + 0.5, 0.0, 1.0);
        // Subtle obsidian tint matching #0d0e0c gallery background
        inv = mix(vec3(0.051, 0.055, 0.047), inv, smoothstep(0.06, 0.92, dot(inv, vec3(0.333))));
        col = mix(col, inv, uInvert);
      }
    } else {
      col = mix(vec3(0.09, 0.1, 0.08), vec3(0.14, 0.15, 0.12), vUv.y);
    }

    // Subtle depth dimming on side plates + crisp focus lift on center plate
    float dim = mix(0.56, 1.0, uFocus);
    col *= dim;

    // Gentle soft museum-glass sheen on active plate
    float sheen = smoothstep(0.62, 1.0, 1.0 - abs(vUv.x - 0.18 - vUv.y * 0.28)) * 0.052 * uFocus;
    col += sheen;

    gl_FragColor = vec4(col, alphaMask * uOpacity);
  }
`;

export const ThreeGalleryStage: React.FC<ThreeGalleryStageProps> = ({
  id,
  items,
  invert = false,
  lightPaperBg = false,
  accentHex = '#c7ff3e',
  toolbarLeft,
  toolbarRight,
  scrollPerItemVh = 48,
}) => {
  const { scrollTo } = useAppTransition();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<'3d' | 'grid'>('3d');
  const [activeIdx, setActiveIdx] = useState(0);
  const [webglOk, setWebglOk] = useState(true);
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [cssPos, setCssPos] = useState(0);

  const itemsRef = useRef(items);
  const invertRef = useRef(invert);
  const smoothPosRef = useRef(0);
  const prevActiveRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const manualJumpRef = useRef<number | null>(null);

  itemsRef.current = items;
  invertRef.current = invert;

  // Reset active position cleanly when filter list changes
  const itemsKey = items.map((i) => i.id).join('|');
  useEffect(() => {
    setActiveIdx(0);
    smoothPosRef.current = 0;
    prevActiveRef.current = 0;
    setCssPos(0);
    manualJumpRef.current = 0;
    setOpenIdx(null);
  }, [itemsKey]);

  // Lightbox keyboard controls
  useEffect(() => {
    if (openIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenIdx(null);
      if (e.key === 'ArrowRight') {
        setOpenIdx((i) => (i === null ? 0 : (i + 1) % items.length));
      }
      if (e.key === 'ArrowLeft') {
        setOpenIdx((i) => (i === null ? 0 : (i - 1 + items.length) % items.length));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIdx, items.length]);

  // Jump cleanly to any artwork index inside the sticky scroll track
  const jumpTo = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      manualJumpRef.current = clamped;
      setActiveIdx(clamped);
      const track = trackRef.current;
      if (!track || mode !== '3d' || items.length <= 1) return;
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const frac = clamped / Math.max(1, items.length - 1);
      const top = track.getBoundingClientRect().top + window.scrollY;
      scrollTo(Math.round(top + frac * scrollable));
    },
    [items.length, mode, scrollTo]
  );

  // Three.js WebGL Curved Gallery Stage
  useEffect(() => {
    if (mode !== '3d') return;
    const container = canvasWrapRef.current;
    if (!container || items.length === 0) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglOk(false);
      return;
    }

    setWebglOk(true);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 16 / 9, 0.1, 40);
    camera.position.set(0, 0.05, 5.4);

    // Subtle floating accent dust field for spatial depth
    const starCount = 90;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 14;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 6;
      starPos[i * 3 + 2] = -1.2 - Math.random() * 5.5;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: new THREE.Color(accentHex),
      size: 0.032,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin('anonymous');

    const meshes: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
    const textures: THREE.Texture[] = [];
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    // Create curved gallery planes preserving native aspect ratio (16:9, 9:16, 3:4, 1:1)
    items.forEach((item, idx) => {
      const a = Math.max(0.54, Math.min(1.85, item.aspect || 1));
      let pw = 2.6;
      let ph = pw / a;
      if (ph > 2.85) {
        ph = 2.85;
        pw = ph * a;
      }
      if (pw > 4.25) {
        pw = 4.25;
        ph = pw / a;
      }

      const geo = new THREE.PlaneGeometry(pw, ph, 24, 14);
      const mat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: null },
          uTime: { value: 0 },
          uWave: { value: 0 },
          uFocus: { value: idx === 0 ? 1 : 0 },
          uInvert: { value: invertRef.current ? 1 : 0 },
          uOpacity: { value: 1 },
          uHasTex: { value: 0 },
          uSize: { value: new THREE.Vector2(pw, ph) },
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        side: THREE.FrontSide,
      });

      const mesh = new THREE.Mesh(geo, mat);
      mesh.userData = { index: idx };
      scene.add(mesh);
      meshes.push(mesh);

      loader.load(item.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        mat.uniforms.uMap.value = tex;
        mat.uniforms.uHasTex.value = 1;
        textures.push(tex);
      });
    });

    const resize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 640 ? 6.9 : w < 1024 ? 6.0 : 5.35;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const r = container.getBoundingClientRect();
      pointerRef.current.tx = ((e.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2;
      pointerRef.current.ty = ((e.clientY - r.top) / Math.max(1, r.height) - 0.5) * 2;
    };
    const onPointerLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };
    const onCanvasClick = (e: MouseEvent) => {
      const r = container.getBoundingClientRect();
      ndc.x = ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
      ndc.y = -((e.clientY - r.top) / Math.max(1, r.height)) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(meshes, false);
      if (hits.length > 0) {
        const hitIdx = hits[0].object.userData.index as number;
        if (Math.abs(hitIdx - prevActiveRef.current) === 0) {
          setOpenIdx(hitIdx);
        } else {
          jumpTo(hitIdx);
        }
      }
    };

    const domEl = renderer.domElement;
    container.addEventListener('pointermove', onPointerMove);
    container.addEventListener('pointerleave', onPointerLeave);
    domEl.addEventListener('click', onCanvasClick);

    let raf = 0;
    let invertVal = invertRef.current ? 1 : 0;
    let lastPos = smoothPosRef.current;
    const t0 = performance.now();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const elapsed = (performance.now() - t0) * 0.001;

      const track = trackRef.current;
      const list = itemsRef.current;
      const maxIdx = Math.max(0, list.length - 1);

      let targetIdx = manualJumpRef.current ?? smoothPosRef.current;
      if (track && maxIdx > 0) {
        const rect = track.getBoundingClientRect();
        const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
        if (rect.top <= window.innerHeight * 0.25 && rect.bottom >= window.innerHeight * 0.75) {
          const frac = Math.max(0, Math.min(1, -rect.top / scrollable));
          targetIdx = frac * maxIdx;
          manualJumpRef.current = null;
        }
      }

      smoothPosRef.current += (targetIdx - smoothPosRef.current) * 0.11;
      const vel = Math.abs(smoothPosRef.current - lastPos);
      lastPos = smoothPosRef.current;
      const waveAmt = Math.min(1.0, vel * 5.2);

      invertVal += ((invertRef.current ? 1 : 0) - invertVal) * 0.12;

      pointerRef.current.x += (pointerRef.current.tx - pointerRef.current.x) * 0.08;
      pointerRef.current.y += (pointerRef.current.ty - pointerRef.current.y) * 0.08;

      camera.position.x = pointerRef.current.x * 0.18;
      camera.position.y = 0.05 - pointerRef.current.y * 0.11;
      camera.lookAt(0, 0, -0.4);

      stars.rotation.y = elapsed * 0.025 + smoothPosRef.current * 0.06;
      stars.rotation.x = Math.sin(elapsed * 0.2) * 0.03;

      const nearest = Math.round(Math.max(0, Math.min(maxIdx, smoothPosRef.current)));
      if (nearest !== prevActiveRef.current) {
        prevActiveRef.current = nearest;
        setActiveIdx(nearest);
      }

      // Position planes along a graceful 3D curved gallery arc
      const isNarrow = container.clientWidth < 680;
      const arcRadius = isNarrow ? 5.6 : 7.8;
      const stepAngle = isNarrow ? 0.56 : 0.44;

      meshes.forEach((mesh, idx) => {
        const delta = idx - smoothPosRef.current;
        const absD = Math.abs(delta);
        const angle = delta * stepAngle;

        const visible = absD < 3.15;
        mesh.visible = visible;
        if (!visible) return;

        const x = Math.sin(angle) * arcRadius;
        const z = Math.cos(angle) * arcRadius - arcRadius + (absD < 0.8 ? (1 - absD) * 0.65 : 0);
        const y = Math.sin(elapsed * 0.9 + idx * 0.7) * 0.035 - Math.min(0.45, absD * 0.08);
        const focus = Math.max(0, 1 - absD * 0.9);
        const scale = 0.78 + focus * 0.26;
        const opacity = Math.max(0, Math.min(1, 1 - Math.max(0, absD - 1.3) * 0.58));

        mesh.position.set(x, y, z);
        mesh.rotation.y = -angle * 0.88 + pointerRef.current.x * 0.04 * focus;
        mesh.rotation.x = -pointerRef.current.y * 0.03 * focus;
        mesh.scale.setScalar(scale);

        const u = mesh.material.uniforms;
        u.uTime.value = elapsed;
        u.uWave.value = waveAmt + 0.06;
        u.uFocus.value = focus;
        u.uInvert.value = invertVal;
        u.uOpacity.value = opacity;
      });

      renderer.render(scene, camera);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
      domEl.removeEventListener('click', onCanvasClick);
      meshes.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
      textures.forEach((t) => t.dispose());
      starGeo.dispose();
      starMat.dispose();
      renderer.dispose();
    };
  }, [itemsKey, mode, accentHex, jumpTo]);

  // Lightweight scroll sync for non-WebGL CSS 3D fallback
  useEffect(() => {
    if (webglOk || mode !== '3d' || items.length <= 1) return;
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const frac = Math.max(0, Math.min(1, -rect.top / scrollable));
      const target = frac * (items.length - 1);
      smoothPosRef.current += (target - smoothPosRef.current) * 0.12;
      setCssPos(smoothPosRef.current);
      const nearest = Math.round(smoothPosRef.current);
      if (nearest !== prevActiveRef.current) {
        prevActiveRef.current = nearest;
        setActiveIdx(nearest);
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [webglOk, mode, items.length]);

  const active = items[activeIdx] ?? items[0];
  const lbActive = openIdx !== null ? items[openIdx] : null;
  const trackVh = Math.max(140, Math.min(540, 120 + (items.length - 1) * scrollPerItemVh));

  if (!active) return null;

  return (
    <div id={id} className="tg-root">
      {/* Toolbar: filters + view mode switch */}
      <div className="wrap tg-toolbar">
        <div className="tg-toolbar-left">{toolbarLeft}</div>
        <div className="tg-toolbar-right">
          {toolbarRight}
          <div className="tg-mode-switch" role="group" aria-label="Gallery view mode">
            <button
              type="button"
              className={`tg-mode-btn ${mode === '3d' ? 'active' : ''}`}
              onClick={() => setMode('3d')}
            >
              <Sparkles size={13} aria-hidden="true" />
              <span>3D Scroll</span>
            </button>
            <button
              type="button"
              className={`tg-mode-btn ${mode === 'grid' ? 'active' : ''}`}
              onClick={() => setMode('grid')}
            >
              <LayoutGrid size={13} aria-hidden="true" />
              <span>Grid ({items.length})</span>
            </button>
          </div>
        </div>
      </div>

      {mode === '3d' ? (
        <div
          ref={trackRef}
          className="tg-track"
          style={{ height: `${trackVh}vh` }}
          aria-label="Scroll-driven Three.js 3D curved gallery"
        >
          <div className="tg-sticky">
            <div className="wrap tg-stage-inner">
              <div className="tg-canvas-shell">
                {webglOk ? (
                  <div
                    ref={canvasWrapRef}
                    className="tg-canvas-wrap"
                    aria-hidden="true"
                  />
                ) : (
                  <div className="tg-css3d-stage">
                    {items.map((item, idx) => {
                      const d = idx - cssPos;
                      if (Math.abs(d) > 2.4) return null;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          className={`tg-css3d-card ${invert ? 'inverted' : ''} ${
                            lightPaperBg ? 'paper' : ''
                          }`}
                          onClick={() => (idx === activeIdx ? setOpenIdx(idx) : jumpTo(idx))}
                          style={{
                            transform: `translate3d(${d * 62}%, 0, ${-Math.abs(d) * 180}px) rotateY(${
                              -d * 24
                            }deg) scale(${Math.max(0.72, 1 - Math.abs(d) * 0.16)})`,
                            opacity: Math.max(0, 1 - Math.abs(d) * 0.42),
                            zIndex: 20 - Math.round(Math.abs(d) * 5),
                            aspectRatio: `${item.aspect}`,
                          }}
                        >
                          <img src={item.src} alt={item.title} />
                        </button>
                      );
                    })}
                  </div>
                )}

                <span className="tg-stage-badge mono">
                  <Sparkles size={11} aria-hidden="true" />
                  {webglOk ? 'THREE.JS WEBGL 3D STAGE' : 'INTERACTIVE 3D STAGE'}
                </span>

                <button
                  type="button"
                  className="tg-nav-arrow prev"
                  onClick={() => jumpTo(Math.max(0, activeIdx - 1))}
                  disabled={activeIdx === 0}
                  aria-label="Previous artwork"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  type="button"
                  className="tg-nav-arrow next"
                  onClick={() => jumpTo(Math.min(items.length - 1, activeIdx + 1))}
                  disabled={activeIdx === items.length - 1}
                  aria-label="Next artwork"
                >
                  <ChevronRight size={20} />
                </button>
              </div>

              {/* Active Artwork Inspector Bar */}
              <div className="tg-hud">
                <div className="tg-hud-left">
                  <div className="tg-hud-eyebrow">
                    <span className="mono tg-hud-count">
                      {active.index} / {String(items.length).padStart(2, '0')}
                    </span>
                    <span className="tg-hud-pill">{active.tag}</span>
                    <span className="tg-hud-size mono">{active.sizeLabel}</span>
                  </div>
                  <h4 className="tg-hud-title">{active.title}</h4>
                  <p className="tg-hud-style">{active.style}</p>
                </div>

                <div className="tg-hud-right">
                  {active.palette && active.palette.length > 0 && (
                    <div className="tg-hud-swatches" aria-label="Color palette">
                      {active.palette.map((hex) => (
                        <span
                          key={hex}
                          className="tg-hud-dot"
                          style={{ background: hex }}
                          title={hex}
                        />
                      ))}
                    </div>
                  )}

                  <div className="tg-hud-actions">
                    <button
                      type="button"
                      className="pill pill-line tg-action-btn"
                      onClick={() => setOpenIdx(activeIdx)}
                    >
                      <Expand size={14} aria-hidden="true" />
                      <span>Inspect</span>
                    </button>
                    <a
                      href={active.src}
                      download={`${active.id}.jpg`}
                      className="pill pill-signal tg-action-btn"
                    >
                      <Download size={14} aria-hidden="true" />
                      <span>Download</span>
                    </a>
                  </div>
                </div>
              </div>

              {/* Compact Index Scrubber Dots */}
              <div className="tg-dots" role="tablist" aria-label="Jump to artwork">
                {items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === activeIdx}
                    aria-label={`${item.index} ${item.title}`}
                    title={`${item.index} · ${item.title} (${item.sizeLabel})`}
                    className={`tg-dot ${idx === activeIdx ? 'active' : ''}`}
                    onClick={() => jumpTo(idx)}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="wrap tg-grid-view">
          {items.map((item, idx) => (
            <div key={item.id} className="tg-grid-card">
              <button
                type="button"
                className={`tg-grid-media ${invert ? 'inverted' : ''} ${
                  lightPaperBg ? 'paper' : ''
                }`}
                style={{ aspectRatio: item.aspect >= 1.4 ? '16 / 9' : item.aspect <= 0.65 ? '9 / 16' : item.aspect === 1 ? '1 / 1' : '3 / 4' }}
                onClick={() => setOpenIdx(idx)}
                aria-label={`Inspect ${item.title}`}
              >
                <img src={item.src} alt={`${item.title} — ${item.style}`} loading="lazy" />
                <span className="tg-grid-tag">{item.sizeLabel}</span>
              </button>
              <div className="tg-grid-meta">
                <div className="tg-grid-title-row">
                  <span className="mono tg-hud-count">{item.index}</span>
                  <strong>{item.title}</strong>
                </div>
                <span className="tg-grid-style">{item.style}</span>
                <div className="tg-grid-foot">
                  <div className="tg-hud-swatches">
                    {item.palette?.map((hex) => (
                      <span key={hex} className="tg-hud-dot" style={{ background: hex }} title={hex} />
                    ))}
                  </div>
                  <a
                    href={item.src}
                    download={`${item.id}.jpg`}
                    className="tg-grid-dl mono"
                    aria-label={`Download ${item.title}`}
                  >
                    <Download size={12} aria-hidden="true" /> Save
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Full-Screen Inspection Lightbox */}
      {lbActive && openIdx !== null && (
        <div
          className="illu-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lbActive.title}
          onClick={() => setOpenIdx(null)}
        >
          <div className="illu-lb-panel tg-lb-panel" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="illu-lb-close"
              onClick={() => setOpenIdx(null)}
              aria-label="Close lightbox"
            >
              <X size={20} />
            </button>

            <div
              className={`tg-lb-frame ${invert ? 'inverted' : ''} ${
                lightPaperBg ? 'paper' : ''
              }`}
            >
              <img src={lbActive.src} alt={lbActive.title} />
            </div>

            <div className="illu-lb-foot">
              <div>
                <span className="mono illu-lb-count">
                  {lbActive.index} / {String(items.length).padStart(2, '0')} · {lbActive.tag} ·{' '}
                  {lbActive.sizeLabel}
                </span>
                <h4 className="illu-lb-title">{lbActive.title}</h4>
                <p className="illu-lb-style">{lbActive.style}</p>
                {lbActive.palette && (
                  <div className="chro-lb-palette">
                    {lbActive.palette.map((hex) => (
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
                  href={lbActive.src}
                  download={`${lbActive.id}.jpg`}
                  className="illu-lb-btn"
                  aria-label="Download artwork"
                  title="Download"
                >
                  <Download size={17} />
                </a>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() => setOpenIdx((openIdx - 1 + items.length) % items.length)}
                  aria-label="Previous artwork"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="illu-lb-btn"
                  onClick={() => setOpenIdx((openIdx + 1) % items.length)}
                  aria-label="Next artwork"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
