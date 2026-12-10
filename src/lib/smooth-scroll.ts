import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis;
    __lenisCreated?: number;
  }
}

let lenis: Lenis | null = null;

/**
 * One shared Lenis instance for the whole page. Islands are separate React
 * roots, so they can't share a context; they call this instead.
 */
export function getLenis(): Lenis | null {
  if (typeof window === "undefined") return null;
  if (lenis) return lenis;

  gsap.registerPlugin(ScrollTrigger);

  const instance = new Lenis({
    duration: 1.2,
    easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: true,
    touchMultiplier: 2,
  });

  // Keep ScrollTrigger in sync with Lenis and drive Lenis from GSAP's ticker
  instance.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => instance.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis = instance;
  window.__lenis = instance;
  window.__lenisCreated = (window.__lenisCreated ?? 0) + 1;
  return instance;
}
