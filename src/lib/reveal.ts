import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let initialized = false;

/**
 * Scroll reveal for every `[data-reveal]` element. Replaces the old
 * useScrollReveal hook, whose cleanup killed every ScrollTrigger on the page
 * (including the work reel's pin). This runs once and never kills or reverts
 * anything, so no other trigger is touched.
 */
export function initReveal(): void {
  if (initialized) return;
  initialized = true;

  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
    gsap.set(el, { opacity: 0, y: 30 });
    gsap.to(el, {
      opacity: 1,
      y: 0,
      duration: 0.6,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 80%",
        toggleActions: "play none none none",
      },
    });
  });

  document.fonts.ready.then(() => ScrollTrigger.refresh());
}
