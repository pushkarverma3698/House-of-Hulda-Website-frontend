'use client';

import { useEffect } from 'react';
import type Lenis from 'lenis';
import gsap from 'gsap';
import { useNight, actFor } from '@/lib/store/night';
import { getSolarState } from '@/lib/astro/sun';

/** Page scroll, for render loops that must not go through React. */
export const scrollState = {
  /** 0 to 1 */
  progress: 0,
  /** px since the last scroll event */
  velocity: 0,
  /** 1 = down, -1 = up */
  direction: 1,
};

let globalLenis: Lenis | null = null;

export function getLenis(): Lenis | null {
  return globalLenis;
}

/**
 * The page is scrolled by the document, never by a box inside it. On iOS only
 * the document gets the system's own momentum, a toolbar that folds away and
 * tap-the-clock-to-go-up, and a finger that lands on a pinned layer always
 * finds it.
 *
 * Touch screens are left entirely to the browser. A mouse wheel moves in steps,
 * so there, and only there, Lenis smooths them out.
 */
export function useScrollRig() {
  useEffect(() => {
    const touch = window.matchMedia('(pointer: coarse)').matches;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let limit = 0;
    let lastY = window.scrollY;
    let lastP = -1;
    const onScroll = () => {
      const y = window.scrollY;
      const p = limit > 0 ? Math.max(0, Math.min(1, y / limit)) : 0;
      scrollState.progress = p;
      scrollState.velocity = y - lastY;
      if (y !== lastY) scrollState.direction = y > lastY ? 1 : -1;
      lastY = y;
      if (Math.abs(p - lastP) < 1 / 4096) return;
      lastP = p;
      const { altitude } = getSolarState(p);
      useNight.setState({
        t: p,
        act: actFor(p),
        sunAlt: altitude,
        nightBlend: altitude < -12 ? 1 : altitude > 2 ? 0 : (2 - altitude) / 14,
      });
    };
    // Measured when the page changes size, not on every scroll event.
    const measure = () => {
      limit = document.documentElement.scrollHeight - window.innerHeight;
      onScroll();
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });

    /**
     * One phone screen, with the toolbars showing, in pixels. CSS has svh for
     * this, but some iOS browsers resize the whole view when their bar folds
     * and svh moves with it. Words laid out on it would jump in mid-scroll, so
     * only a turn of the phone or a new window size may change it.
     */
    let heldW = 0;
    let heldH = 0;
    const hold = () => {
      const probe = document.createElement('div');
      probe.style.cssText = 'position:fixed;top:0;visibility:hidden;height:100vh;height:100svh';
      document.body.appendChild(probe);
      const h = probe.offsetHeight;
      probe.remove();
      if (window.innerWidth === heldW && Math.abs(h - heldH) < heldH * 0.2) return;
      heldW = window.innerWidth;
      heldH = h;
      document.documentElement.style.setProperty('--screen', `${h}px`);
    };
    if (touch) {
      hold();
      window.addEventListener('resize', hold);
    }

    let gone = false;
    const raf = (time: number) => globalLenis?.raf(time * 1000);
    if (!touch && !still) {
      import('lenis').then(({ default: Lenis }) => {
        if (gone) return;
        globalLenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.95 });
        window.__lenis = globalLenis;
        gsap.ticker.add(raf);
      });
    }
    gsap.ticker.lagSmoothing(0);

    return () => {
      gone = true;
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', hold);
      gsap.ticker.remove(raf);
      globalLenis?.destroy();
      globalLenis = null;
      window.__lenis = undefined;
    };
  }, []);
}

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}
