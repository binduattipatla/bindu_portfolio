"use client";

import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { createContext, useContext, useEffect, useRef } from "react";
import { prefersReducedMotion } from "./hooks";

type LenisContextValue = {
  scrollToTarget: (id: string) => void;
};

const LenisContext = createContext<LenisContextValue>({
  scrollToTarget: (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  },
});

export function useScrollTo() {
  return useContext(LenisContext).scrollToTarget;
}

/**
 * Mounts Lenis smooth scrolling (skipped entirely under prefers-reduced-motion),
 * tells Framer Motion to honour the OS reduced-motion setting, and runs the global
 * reveal-on-scroll observer that adds `.is-in` to any `.rv` / `.rv-mask` node
 * once it enters the viewport. Animates each element once only.
 */
export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = prefersReducedMotion();

    if (!reduced) {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      let raf = 0;
      const update = (time: number) => {
        lenis.raf(time);
        raf = requestAnimationFrame(update);
      };
      raf = requestAnimationFrame(update);

      return () => {
        cancelAnimationFrame(raf);
        lenis.destroy();
        lenisRef.current = null;
      };
    }
  }, []);

  // Global reveal observer. Every section is mounted up front (no lazy
  // sections, per the no-loader constraint), so a single scan after mount
  // covers every `.rv`/`.rv-mask` node — no MutationObserver needed.
  useEffect(() => {
    if (prefersReducedMotion()) {
      document.querySelectorAll(".rv, .rv-mask").forEach((n) => n.classList.add("is-in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );

    // The hero's copy is anchored to the bottom edge of the first screen, inside
    // the margin the main observer ignores, so it gets an observer without one.
    const heroObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          heroObserver.unobserve(entry.target);
        }
      }
    });

    document.querySelectorAll(".rv:not(.is-in), .rv-mask:not(.is-in)").forEach((n) => {
      (n.closest("#hero") ? heroObserver : observer).observe(n);
    });

    return () => {
      observer.disconnect();
      heroObserver.disconnect();
    };
  }, []);

  const scrollToTarget = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -88 });
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <LenisContext.Provider value={{ scrollToTarget }}>{children}</LenisContext.Provider>
    </MotionConfig>
  );
}
