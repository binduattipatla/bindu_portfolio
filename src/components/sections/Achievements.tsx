"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ACHIEVEMENTS, type Achievement } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";
import { prefersReducedMotion, useCountUp } from "@/lib/hooks";

// Resting tilt and vertical offset per card, so the row reads as a dealt hand.
const FAN = [
  { rotate: -4, y: 10 },
  { rotate: 2.5, y: -14 },
  { rotate: -2, y: 18 },
  { rotate: 3.5, y: -6 },
  { rotate: -3, y: 14 },
  { rotate: 2, y: -10 },
];

const pad = (n: number) => String(n).padStart(2, "0");

function AchievementCard({ item, index, total }: { item: Achievement; index: number; total: number }) {
  const { ref, value } = useCountUp(item.value, 1200);
  const display = item.value % 1 === 0 ? Math.round(value) : value.toFixed(1);
  const fan = FAN[index % FAN.length];

  return (
    <motion.article
      className="achievement card card--active"
      initial={false}
      animate={{ rotate: fan.rotate, y: fan.y, scale: 1 }}
      whileHover={{ rotate: 0, y: fan.y - 22, scale: 1.03 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <div className="achievement__top">
        <div className="achievement__logo">
          <TechLogo logo={item.logo} glyph={item.glyph} label={item.label} size={28} glow />
        </div>
        <span className="achievement__count">
          {pad(index + 1)} / {pad(total)}
        </span>
      </div>
      <p className="achievement__label">{item.label}</p>
      <p className="achievement__caption">{item.caption}</p>
      <p className="achievement__detail">{item.detail}</p>
      <p className="achievement__value">
        {item.prefix}
        <span ref={ref}>{display}</span>
        <span className="achievement__suffix">{item.suffix}</span>
      </p>
    </motion.article>
  );
}

/**
 * Achievements — a fanned row of overlapping cards. On desktop the section
 * pins while a CSS-sticky track drifts sideways, driven by a small rAF loop.
 * Below 900px, and under prefers-reduced-motion, it is a plain swipeable row
 * with no overlap or tilt.
 */
export function Achievements() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    const desktop = window.matchMedia("(min-width: 900px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!desktop.matches) {
        track.style.transform = "";
        return;
      }
      // A swipe made while this was a native scroller must not carry into the pinned layout.
      if (track.parentElement) track.parentElement.scrollLeft = 0;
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
        <SectionTag index="06" label="Achievements" />
        <h2 className="achievements__heading rv" style={{ ["--i" as string]: 1 }}>
          Numbers from the <span className="accent">field</span>.
        </h2>
      </div>

      <div ref={wrapperRef} className="achievements__wrapper">
        <div className="achievements__sticky">
          <div ref={trackRef} className="achievements__track">
            {ACHIEVEMENTS.map((item, i) => (
              <AchievementCard key={item.id} item={item} index={i} total={ACHIEVEMENTS.length} />
            ))}
            <div className="achievements__spacer" aria-hidden="true" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .achievements__head {
          padding-bottom: clamp(24px, 4vh, 40px);
        }

        .achievements__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0;
          max-width: 18ch;
        }

        .achievements__sticky {
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          scroll-padding-inline: var(--gutter);
          padding-block: 16px 48px;
        }

        .achievements__track {
          display: flex;
          gap: 14px;
          padding-left: var(--gutter);
          width: max-content;
        }

        .achievements__spacer {
          flex: 0 0 var(--gutter);
        }

        @media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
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
            scroll-snap-type: none;
            padding-block: 0;
          }

          .achievements__track {
            gap: 0;
            padding-left: calc(var(--gutter) + 24px);
            will-change: transform;
          }
        }
      `}</style>

      <style jsx global>{`
        .achievement {
          position: relative;
          flex: 0 0 min(78vw, 300px);
          display: flex;
          flex-direction: column;
          padding: 26px 26px 28px;
          scroll-snap-align: start;
        }

        .achievement:hover {
          z-index: 5;
        }

        .achievement__top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 22px;
        }

        .achievement__logo {
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--paper);
          border-radius: 16px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .achievement__count {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          color: var(--mute);
        }

        .achievement__label {
          font-size: 1.05rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }

        .achievement__caption {
          margin-top: 10px;
          font-family: var(--font-mono);
          font-size: 0.66rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .achievement__detail {
          margin-top: 10px;
          margin-bottom: 28px;
          font-size: 0.84rem;
          color: var(--mute);
          line-height: 1.55;
        }

        .achievement__value {
          margin-top: auto;
          font-family: var(--font-display);
          font-size: clamp(3.2rem, 6vw, 4.4rem);
          font-weight: 800;
          letter-spacing: -0.05em;
          line-height: 0.9;
        }

        .achievement__suffix {
          font-weight: 300;
          color: var(--taupe);
        }

        @media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
          .achievement {
            min-height: 400px;
          }

          .achievement + .achievement {
            margin-left: -16px;
          }
        }

        @media (max-width: 899px), (prefers-reduced-motion: reduce) {
          /* Flat, upright cards for the swipe row; overrides Framer's inline tilt. */
          .achievement {
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
}
