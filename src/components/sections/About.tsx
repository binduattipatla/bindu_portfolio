"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { PROFILE } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";

// The summary is shown as two paragraphs, split at its first sentence break.
const cut = PROFILE.resumeSummary.indexOf(". ");
const SUMMARY =
  cut === -1
    ? [PROFILE.resumeSummary]
    : [PROFILE.resumeSummary.slice(0, cut + 1), PROFILE.resumeSummary.slice(cut + 2)];

const TILT = { stiffness: 150, damping: 16 };

/**
 * The hanging ID badge. It sways on its lanyard (CSS), leans toward the
 * cursor (springs) and flips on click or Enter/Space to show contact details
 * on the back. Every printed value comes from PROFILE.
 */
function IdCard() {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const tiltX = useSpring(0, TILT);
  const tiltY = useSpring(0, TILT);
  const flip = useSpring(0, { stiffness: 110, damping: 17 });
  const rotateY = useTransform(() => tiltY.get() + flip.get());

  useEffect(() => {
    const target = flipped ? 180 : 0;
    if (reduced) flip.jump(target);
    else flip.set(target);
  }, [flipped, reduced, flip]);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - rect.left) / rect.width - 0.5) * 24);
    tiltX.set(((e.clientY - rect.top) / rect.height - 0.5) * -24);
  };

  const onLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <div className="badge">
      <div className="badge__strap" aria-hidden="true">
        <span className="badge__stitch" />
      </div>
      <div className="badge__clip" aria-hidden="true" />
      <button
        type="button"
        className="badge__flip"
        onClick={() => setFlipped((v) => !v)}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-pressed={flipped}
        aria-label={`ID card for ${PROFILE.name}. ${
          flipped ? "Showing the back. Press to show the front." : "Showing the front. Press to show the back."
        }`}
      >
        <motion.span className="badge__card" style={{ rotateX: tiltX, rotateY }}>
          <span className="badge__face badge__face--front">
            <span className="badge__head">
              <span className="badge__mono">{PROFILE.initials}</span>
              <span className="badge__org">BA / PORTFOLIO</span>
              <span className="badge__id">ID {PROFILE.gradYear}</span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="badge__photo" src="/portrait-bust.webp" alt={`Portrait of ${PROFILE.name}`} />
            <span className="badge__name">{PROFILE.name}</span>
            <span className="badge__role">{PROFILE.role}</span>
            <span className="badge__barcode" aria-hidden="true">
              {Array.from({ length: 28 }).map((_, i) => (
                <span key={i} style={{ width: i % 5 === 0 ? 3 : 1.5 }} />
              ))}
            </span>
            <span className="badge__footer">Est. class of {PROFILE.gradYear}</span>
          </span>

          <span className="badge__face badge__face--back">
            <span className="badge__mono badge__mono--lg">{PROFILE.initials}</span>
            <span className="badge__name">{PROFILE.name}</span>
            <span className="badge__rows">
              <span className="badge__row">
                <span>Email</span>
                <span>{PROFILE.email}</span>
              </span>
              <span className="badge__row">
                <span>Phone</span>
                <span>{PROFILE.phone}</span>
              </span>
              <span className="badge__row">
                <span>LinkedIn</span>
                <span>{PROFILE.linkedinLabel}</span>
              </span>
            </span>
          </span>
        </motion.span>
      </button>
    </div>
  );
}

/** About: summary and links, the ID badge, and the contact facts as a ruled list. */
export function About() {
  return (
    <section id="about" className="section about">
      <div className="shell about__grid">
        <div className="about__copy">
          <SectionTag index="01" label="About" />
          <h2 className="about__heading rv" style={{ ["--i" as string]: 1 }}>
            Full-stack by trade, <span className="accent">curious</span> by default.
          </h2>
          {SUMMARY.map((para, i) => (
            <p
              key={i}
              className={`about__text rv ${i > 0 ? "about__text--soft" : ""}`}
              style={{ ["--i" as string]: i + 2 }}
            >
              {para}
            </p>
          ))}
          <div className="about__actions rv" style={{ ["--i" as string]: 4 }}>
            <a href={PROFILE.resumeHref} download className="btn btn-primary">
              Résumé ↓
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-secondary">
              LinkedIn ↗
            </a>
          </div>
        </div>

        <div className="about__badge-wrap rv" style={{ ["--i" as string]: 2 }}>
          <IdCard />
        </div>

        <dl className="about__facts rv" style={{ ["--i" as string]: 3 }}>
          <div className="about__fact">
            <dt>Role</dt>
            <dd>{PROFILE.role}</dd>
          </div>
          <div className="about__fact">
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </dd>
          </div>
          <div className="about__fact">
            <dt>Phone</dt>
            <dd>
              <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
            </dd>
          </div>
          <div className="about__fact">
            <dt>LinkedIn</dt>
            <dd>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                {PROFILE.linkedinLabel}
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <style jsx>{`
        .about__grid {
          display: grid;
          grid-template-columns: 1fr;
          grid-template-areas: "copy" "badge" "facts";
          gap: 56px;
          align-items: start;
        }

        .about__copy {
          grid-area: copy;
        }

        .about__badge-wrap {
          grid-area: badge;
          display: flex;
          justify-content: center;
        }

        .about__facts {
          grid-area: facts;
          margin: 0;
        }

        .about__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0.6em;
          max-width: 16ch;
        }

        .about__text {
          color: var(--ink-2);
          font-size: 1rem;
          line-height: 1.7;
          max-width: 58ch;
        }

        .about__text--soft {
          color: var(--mute);
          margin-top: 1em;
        }

        .about__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 2em;
        }

        .about__fact {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding: 14px 0;
          border-top: 1px solid var(--line);
          font-size: 0.92rem;
        }

        .about__fact:last-child {
          border-bottom: 1px solid var(--line);
        }

        .about__fact dt {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
          flex-shrink: 0;
        }

        .about__fact dd {
          margin: 0;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .about__fact a:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        @media (min-width: 720px) {
          .about__grid {
            grid-template-columns: minmax(0, 1fr) auto;
            grid-template-areas:
              "copy badge"
              "facts badge";
            column-gap: 56px;
            row-gap: 40px;
          }
        }

        @media (min-width: 1100px) {
          .about__grid {
            grid-template-columns: minmax(0, 1.15fr) auto minmax(0, 0.85fr);
            grid-template-areas: "copy badge facts";
            gap: 64px;
          }

          /* Let the lanyard hang from the top edge of the section. */
          .about__badge-wrap {
            margin-top: calc(var(--section-pad) * -1);
          }

          .about__facts {
            margin-top: 3.2em;
          }
        }
      `}</style>

      <style jsx global>{`
        .badge {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
          animation: badgeSway 7s ease-in-out infinite;
        }

        @keyframes badgeSway {
          0%,
          100% {
            transform: rotate(-1.4deg);
          }
          50% {
            transform: rotate(1.4deg);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .badge {
            animation: none;
          }
        }

        .badge__strap {
          position: relative;
          width: 40px;
          height: 120px;
          background: repeating-linear-gradient(
            135deg,
            var(--navy) 0px,
            var(--navy) 10px,
            var(--ink-2) 10px,
            var(--ink-2) 20px
          );
          border-radius: 0 0 4px 4px;
        }

        .badge__stitch {
          position: absolute;
          inset: 0 6px 6px;
          border: 1px dashed rgba(245, 241, 227, 0.4);
          border-top: 0;
        }

        .badge__clip {
          width: 58px;
          height: 22px;
          margin-top: -4px;
          background: var(--taupe);
          border-radius: 5px;
          box-shadow: inset 0 0 0 1px var(--line), 0 6px 10px -6px rgba(30, 34, 53, 0.4);
        }

        .badge__flip {
          display: block;
          margin-top: 10px;
          perspective: 1000px;
          border-radius: 24px;
        }

        .badge__card {
          display: block;
          position: relative;
          width: min(290px, 74vw);
          transform-style: preserve-3d;
          will-change: transform;
        }

        .badge__face {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0 20px 20px;
          background: var(--card);
          border-radius: 24px;
          box-shadow: inset 0 0 0 1px var(--line), var(--shadow-float);
          overflow: hidden;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .badge__face--back {
          position: absolute;
          inset: 0;
          justify-content: center;
          padding: 24px 20px;
          transform: rotateY(180deg);
        }

        .badge__head {
          align-self: stretch;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 -20px 18px;
          padding: 14px 18px;
          background: var(--navy);
          color: var(--paper);
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .badge__id {
          margin-left: auto;
          opacity: 0.7;
        }

        .badge__mono {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 0.62rem;
          box-shadow: inset 0 0 0 1px rgba(245, 241, 227, 0.4);
        }

        .badge__mono--lg {
          width: 52px;
          height: 52px;
          font-size: 0.95rem;
          background: var(--navy);
          color: var(--paper);
        }

        .badge__photo {
          width: 132px;
          height: 165px;
          object-fit: cover;
          border-radius: 16px;
          box-shadow: 0 0 0 1px var(--line);
        }

        .badge__name {
          margin-top: 14px;
          font-weight: 700;
          font-size: 1.02rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .badge__role {
          margin-top: 4px;
          max-width: 24ch;
          font-size: 0.76rem;
          color: var(--mute);
        }

        .badge__barcode {
          display: flex;
          align-items: flex-end;
          gap: 2px;
          height: 28px;
          margin-top: 18px;
        }

        .badge__barcode span {
          display: block;
          height: 100%;
          background: var(--navy);
        }

        .badge__footer {
          margin-top: 8px;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .badge__rows {
          align-self: stretch;
          display: grid;
          margin-top: 16px;
        }

        .badge__row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          padding: 9px 0;
          border-top: 1px solid var(--line);
          font-size: 0.72rem;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .badge__row > span:first-child {
          flex-shrink: 0;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        @media (min-width: 1100px) {
          .badge__strap {
            height: calc(var(--section-pad) + 70px);
          }
        }
      `}</style>
    </section>
  );
}
