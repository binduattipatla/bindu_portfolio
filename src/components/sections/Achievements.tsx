"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ACHIEVEMENTS, type Achievement } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";
import { prefersReducedMotion, useCountUp, useMediaQuery } from "@/lib/hooks";

// Resting tilt and vertical offset per card, so the row reads as a dealt hand.
const FAN = [
  { rotate: -4, y: 10 },
  { rotate: 2.5, y: -14 },
  { rotate: -2, y: 18 },
  { rotate: 3.5, y: -6 },
  { rotate: -3, y: 14 },
  { rotate: 2, y: -10 },
];

// The deal: how much scroll it takes (in screens), and how long each card's
// flight lasts as a share of it. Cards leave the deck one after another.
const DEAL_SCREENS = 0.8;
const FLIGHT = 0.4;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

const pad = (n: number) => String(n).padStart(2, "0");

type CardProps = {
  item: Achievement;
  index: number;
  total: number;
  /** When set, the number counts up once this turns true, not when the card scrolls into view. */
  dealt?: boolean;
};

function AchievementCard({ item, index, total, dealt }: CardProps) {
  const { ref, value } = useCountUp(item.value, 1200, dealt);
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
 * Achievements — a hand of cards dealt on scroll. On desktop the section
 * pins: the cards start as a deck in the centre and fly out one by one to a
 * fanned, overlapping row, each number counting up as its card lands. If the
 * row is wider than the screen it then drifts sideways. The hold lasts
 * exactly as long as that motion, driven by a small rAF loop. Below 900px the
 * cards deal in once when the row comes into view and it is a swipeable row;
 * under prefers-reduced-motion they are simply shown.
 */
export function Achievements() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [dealt, setDealt] = useState(0);
  const pinned = useMediaQuery("(min-width: 900px) and (prefers-reduced-motion: no-preference)");

  // Phones: one staggered deal-in (CSS) the first time the row is on screen.
  useEffect(() => {
    const track = trackRef.current;
    const viewport = track?.parentElement;
    if (!track || !viewport) return;
    // Watch the screen-wide scroller, not the track: the track is several
    // screens wide, so only a sliver of it is ever visible on a phone.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          track.classList.add("is-in");
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    const sticky = track?.parentElement;
    if (!wrapper || !track || !sticky) return;

    const slots = Array.from(track.querySelectorAll<HTMLElement>(".achievement-slot"));
    const stagger = slots.length > 1 ? (1 - FLIGHT) / (slots.length - 1) : 0;
    const desktop = window.matchMedia("(min-width: 900px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!desktop.matches) {
        wrapper.style.height = "";
        track.style.transform = "";
        slots.forEach((slot) => (slot.style.transform = ""));
        return;
      }
      // A swipe made while this was a native scroller must not carry into the pinned layout.
      sticky.scrollLeft = 0;

      // Hold for the deal, plus however far the row has to drift to show its end.
      const vh = window.innerHeight;
      const dealPx = vh * DEAL_SCREENS;
      const driftPx = Math.max(0, track.offsetWidth - sticky.clientWidth);
      wrapper.style.height = `${vh + dealPx + driftPx}px`;
      const scrolled = Math.min(dealPx + driftPx, Math.max(0, -wrapper.getBoundingClientRect().top));
      const deal = Math.min(1, scrolled / dealPx);

      const centre = sticky.clientWidth / 2;
      let landed = 0;
      slots.forEach((slot, i) => {
        const t = Math.min(1, Math.max(0, (deal - i * stagger) / FLIGHT));
        const left = 1 - easeOut(t); // 1 in the deck, 0 in its place
        if (left === 0) {
          slot.style.transform = "";
        } else {
          const dx = (centre - (slot.offsetLeft + slot.offsetWidth / 2)) * left;
          slot.style.transform = `translate3d(${dx}px, ${28 * left}px, 0) scale(${1 - 0.06 * left})`;
        }
        if (t >= 0.7) landed = i + 1;
      });
      setDealt((prev) => Math.max(prev, landed));

      track.style.transform = `translateX(${-Math.max(0, scrolled - dealPx)}px)`;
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
              <div key={item.id} className="achievement-slot" style={{ ["--n" as string]: i }}>
                <AchievementCard
                  item={item}
                  index={i}
                  total={ACHIEVEMENTS.length}
                  dealt={pinned ? i < dealt : undefined}
                />
              </div>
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
          /* JS sets the exact height; this is the no-drift value until it runs. */
          .achievements__wrapper {
            position: relative;
            height: 180vh;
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

          /* Auto margins centre the hand when it fits and collapse when it overflows. */
          .achievements__track {
            gap: 0;
            margin-inline: auto;
            padding-left: calc(var(--gutter) + 24px);
            will-change: transform;
          }
        }
      `}</style>

      <style jsx global>{`
        .achievement-slot {
          position: relative;
          flex: 0 0 min(78vw, 300px);
          display: flex;
          scroll-snap-align: start;
        }

        .achievement-slot:hover {
          z-index: 5;
        }

        .achievement {
          flex: 1;
          display: flex;
          flex-direction: column;
          padding: 26px 26px 28px;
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
          .achievement-slot {
            min-height: 400px;
            will-change: transform;
          }

          .achievement-slot + .achievement-slot {
            margin-left: -16px;
          }
        }

        @media (max-width: 899px) and (prefers-reduced-motion: no-preference) {
          .achievement-slot {
            opacity: 0;
          }

          .achievements__track.is-in .achievement-slot {
            animation: achievementDeal 0.6s var(--ease) both;
            animation-delay: calc(var(--n) * 80ms);
          }

          @keyframes achievementDeal {
            from {
              opacity: 0;
              transform: translate(28px, 30px) rotate(4deg);
            }
            to {
              opacity: 1;
              transform: none;
            }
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
