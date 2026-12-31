'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CinematicIntro } from '@/components/CinematicIntro';
import { Preloader } from '@/components/Preloader';

gsap.registerPlugin(ScrollTrigger);

const LIME_SCENES = ['#c9f943', '#cff746', '#d1f74d', '#cef345'];

interface TransitionContextValue {
  navigateWithTransition: (to: string, opts?: { burstFromEl?: HTMLElement | null }) => void;
  introDone: boolean;
  scrollTo: (target: string | number) => void;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithTransition: () => {},
  introDone: true,
  scrollTo: () => {},
});

export const useAppTransition = () => useContext(TransitionContext);

export const TransitionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname() || '/';

  const lenisRef = useRef<Lenis | null>(null);
  const lastSceneIdxRef = useRef<number>(-1);
  const navStartRef = useRef<number>(0);
  const isRouteTransitionRef = useRef<boolean>(false);
  const waitPathChangeRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);

  const [useCinematic, setUseCinematic] = useState<boolean>(false);
  const [cinematicLeaving, setCinematicLeaving] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState<boolean>(false);
  const [loaderLeaving, setLoaderLeaving] = useState(false);
  const [loaderPre, setLoaderPre] = useState(false);
  const [loaderSceneBg, setLoaderSceneBg] = useState(LIME_SCENES[0]);
  const [loaderComplete, setLoaderComplete] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  // Sync intro mode after mount to avoid Next.js SSR hydration mismatch
  useEffect(() => {
    if (window.location.pathname === '/') {
      setUseCinematic(true);
      setLoaderVisible(false);
    } else {
      setUseCinematic(false);
      setLoaderVisible(true);
    }
  }, []);

  const pickSceneBg = useCallback(() => {
    let idx = Math.floor(Math.random() * LIME_SCENES.length);
    if (idx === lastSceneIdxRef.current) {
      idx = (idx + 1) % LIME_SCENES.length;
    }
    lastSceneIdxRef.current = idx;
    return LIME_SCENES[idx];
  }, []);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  // Connect Lenis smooth scroll with GSAP ScrollTrigger 1:1
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Lock page & Lenis while either cinematic intro or lime loader is actively covering screen
  useEffect(() => {
    const html = document.documentElement;
    const blocking =
      (useCinematic && !cinematicLeaving) || (loaderVisible && !loaderLeaving);
    if (blocking) {
      html.classList.add('is-loading');
      lenisRef.current?.stop();
    } else {
      html.classList.remove('is-loading');
      lenisRef.current?.start();
    }
  }, [useCinematic, cinematicLeaving, loaderVisible, loaderLeaving]);

  const finishCinematic = useCallback(() => {
    setCinematicLeaving(true);
    setIntroDone(true);
    ScrollTrigger.refresh();
    const t = window.setTimeout(() => {
      setUseCinematic(false);
    }, 760);
    timersRef.current.push(t);
  }, []);

  // Initial load preloader timing (skip when full CinematicIntro plays on '/')
  useEffect(() => {
    if (useCinematic) {
      return () => {
        clearTimers();
      };
    }

    const t0 = performance.now();
    const bg = pickSceneBg();
    setLoaderSceneBg(bg);

    const finishInitial = () => {
      const wait = Math.max(0, 1950 - (performance.now() - t0));
      const t1 = window.setTimeout(() => {
        setLoaderComplete(true);
        setLoaderLeaving(true);
        setIntroDone(true);
        ScrollTrigger.refresh();
        const t2 = window.setTimeout(() => {
          setLoaderVisible(false);
        }, 720);
        timersRef.current.push(t2);
      }, wait);
      timersRef.current.push(t1);
    };

    if (document.readyState === 'complete') {
      finishInitial();
    } else {
      window.addEventListener('load', finishInitial, { once: true });
      const safety = window.setTimeout(finishInitial, 2400);
      timersRef.current.push(safety);
    }

    return () => {
      window.removeEventListener('load', finishInitial);
      clearTimers();
    };
  }, [pickSceneBg, useCinematic]);

  // Complete route transition once pathname updates (min 1100ms hold + 700ms fade)
  useEffect(() => {
    const hardResetTop = () => {
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    if (!isRouteTransitionRef.current) {
      hardResetTop();
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    if (waitPathChangeRef.current && pathname === waitPathChangeRef.current) {
      waitPathChangeRef.current = null;
      hardResetTop();
      requestAnimationFrame(hardResetTop);
      const elapsed = performance.now() - navStartRef.current;
      const hold = Math.max(0, 1000 - elapsed);
      const t1 = window.setTimeout(() => {
        hardResetTop();
        setLoaderComplete(true);
        setLoaderLeaving(true);
        ScrollTrigger.refresh();
        const t2 = window.setTimeout(() => {
          setLoaderVisible(false);
          isRouteTransitionRef.current = false;
        }, 720);
        timersRef.current.push(t2);
      }, hold);
      timersRef.current.push(t1);
    }
  }, [pathname]);

  const navigateWithTransition = useCallback(
    (to: string, opts?: { burstFromEl?: HTMLElement | null }) => {
      const targetPath = to.split('#')[0] || '/';
      if (targetPath === pathname && !to.includes('#')) {
        lenisRef.current?.scrollTo(0, { duration: 0.9 });
        return;
      }

      if (to.startsWith('#')) {
        lenisRef.current?.scrollTo(to, { duration: 1.0 });
        return;
      }

      clearTimers();
      isRouteTransitionRef.current = true;
      waitPathChangeRef.current = targetPath;
      navStartRef.current = performance.now();

      const nextBg = pickSceneBg();
      const burstEl = opts?.burstFromEl;

      if (burstEl) {
        // 1:1 Burst Circle expansion from clicked button center -> /inquire
        const rect = burstEl.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const R = Math.hypot(
          Math.max(cx, window.innerWidth - cx),
          Math.max(cy, window.innerHeight - cy)
        );
        const startR = Math.max(rect.width, rect.height) / 2;

        const burst = document.createElement('div');
        burst.className = 'burst';
        burst.style.background = '#c7ff3e';
        document.body.appendChild(burst);

        const anim = burst.animate(
          [
            { clipPath: `circle(${startR}px at ${cx}px ${cy}px)` },
            { clipPath: `circle(${R + 40}px at ${cx}px ${cy}px)` },
          ],
          { duration: 620, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', fill: 'forwards' }
        );

        anim.onfinish = () => {
          setLoaderSceneBg(nextBg);
          setLoaderComplete(false);
          setLoaderLeaving(false);
          setLoaderPre(false);
          setLoaderVisible(true);
          router.push(targetPath);

          const fade = burst.animate([{ opacity: 1 }, { opacity: 0 }], {
            duration: 260,
            easing: 'ease-out',
            fill: 'forwards',
          });
          fade.onfinish = () => burst.remove();
        };
      } else {
        // 1:1 Standard internal route fade-in lime loader -> navigate after 380ms
        setLoaderSceneBg(nextBg);
        setLoaderComplete(false);
        setLoaderLeaving(false);
        setLoaderPre(true);
        setLoaderVisible(true);

        requestAnimationFrame(() => {
          requestAnimationFrame(() => setLoaderPre(false));
        });

        const tNav = window.setTimeout(() => {
          router.push(targetPath);
        }, 380);
        timersRef.current.push(tNav);
      }
    },
    [pathname, router, pickSceneBg]
  );

  // Intercept internal <a> clicks globally so EVERY Link automatically triggers the reference transition
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const anchor = (e.target as HTMLElement | null)?.closest('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      if (
        href.startsWith('http') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        href.startsWith('#')
      ) {
        return;
      }

      e.preventDefault();
      const useBurst = anchor.hasAttribute('data-burst');
      navigateWithTransition(href, { burstFromEl: useBurst ? anchor : null });
    };

    document.addEventListener('click', onDocClick, true);
    return () => document.removeEventListener('click', onDocClick, true);
  }, [navigateWithTransition]);

  const scrollTo = useCallback((target: string | number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { duration: 1.05 });
    } else if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: 'smooth' });
    } else {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <TransitionContext.Provider value={{ navigateWithTransition, introDone, scrollTo }}>
      {children}
      {useCinematic && (
        <CinematicIntro leaving={cinematicLeaving} onComplete={finishCinematic} />
      )}
      {loaderVisible && (
        <Preloader
          sceneBg={loaderSceneBg}
          pre={loaderPre}
          leaving={loaderLeaving}
          complete={loaderComplete}
        />
      )}
    </TransitionContext.Provider>
  );
};
