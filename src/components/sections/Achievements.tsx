"use client";

import { useEffect, useRef } from "react";
import { ACHIEVEMENTS, type Achievement } from "@/lib/data";
import { TechLogo } from "@/components/ui/TechLogo";
import { prefersReducedMotion, useCountUp } from "@/lib/hooks";

function AchievementCard({ item }: { item: Achievement }) {
  const { ref, value } = useCountUp(item.value, 1200);
  const display = item.value % 1 === 0 ? Math.round(value) : value.toFixed(1);

  return (
    <article className="achievement card card--active">
      <div className="achievement__logo">
        <TechLogo logo={item.logo} glyph={item.glyph} label={item.label} size={26} glow />
      </div>
      <p className="achievement__value">
        {item.prefix}
        <span ref={ref}>{display}</span>
        {item.suffix}
      </p>
      <p className="achievement__label">{item.label}</p>
      <p className="achievement__caption">{item.caption}</p>
      <p className="achievement__detail">{item.detail}</p>
    </article>
  );
}

/**
 * Achievements — a "pinned" horizontal gallery: the section holds scroll for
 * a stretch of vertical distance while a CSS-sticky track translates
 * horizontally, driven by a small rAF loop (no GSAP/ScrollTrigger). Falls
 * back to a plain swipeable row under prefers-reduced-motion.
 */
export function Achievements() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = rect.height - vh;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      const viewportWidth = track.parentElement?.clientWidth ?? track.clientWidth;
      const maxTranslate = Math.max(0, track.scrollWidth - viewportWidth);
      track.style.transform = `translateX(${-progress * maxTranslate}px)`;
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="achievements" className="achievements">
      <div className="shell achievements__head">
        <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
          06 — Achievements
        </p>
        <h2 className="achievements__heading rv" style={{ ["--i" as string]: 1 }}>
          Numbers from the <span className="accent">field</span>.
        </h2>
      </div>

      <div ref={wrapperRef} className="achievements__wrapper">
        <div className="achievements__sticky">
          <div ref={trackRef} className="achievements__track">
            {ACHIEVEMENTS.map((item) => (
              <AchievementCard key={item.id} item={item} />
            ))}
            <div className="achievements__spacer" aria-hidden="true" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .achievements__head {
          padding-bottom: clamp(32px, 6vh, 56px);
        }

        .achievements__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0;
          max-width: 18ch;
        }

        .achievements__wrapper {
          position: relative;
          height: 260vh;
        }

        .achievements__sticky {
          position: sticky;
          top: 0;
          height: 100vh;
          display: flex;
          align-items: center;
          overflow: hidden;
        }

        .achievements__track {
          display: flex;
          gap: 20px;
          padding-left: var(--gutter);
          will-change: transform;
        }

        .achievements__spacer {
          flex: 0 0 var(--gutter);
        }

        @media (prefers-reduced-motion: reduce) {
          .achievements__wrapper {
            height: auto;
          }

          .achievements__sticky {
            position: static;
            height: auto;
            overflow-x: auto;
            scroll-snap-type: x mandatory;
            padding-bottom: 12px;
          }

          .achievements__track {
            transform: none !important;
          }
        }
      `}</style>

      <style jsx global>{`
        .achievement {
          flex: 0 0 min(78vw, 320px);
          padding: 32px 28px;
          scroll-snap-align: start;
        }

        .achievement__logo {
          width: 44px;
          height: 44px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 20px;
        }

        .achievement__value {
          font-family: var(--font-display);
          font-size: clamp(2.4rem, 5vw, 3.2rem);
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1;
        }

        .achievement__label {
          margin-top: 10px;
          font-size: 1rem;
          color: var(--ink-2);
          font-weight: 600;
        }

        .achievement__caption {
          margin-top: 14px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--faint);
        }

        .achievement__detail {
          margin-top: 10px;
          font-size: 0.84rem;
          color: var(--mute);
          line-height: 1.55;
        }
      `}</style>
    </section>
  );
}
