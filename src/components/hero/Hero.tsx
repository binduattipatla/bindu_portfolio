"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

// The role is set over two lines, broken after the ampersand.
const amp = PROFILE.role.indexOf("&");
const ROLE_LINES =
  amp === -1 ? [PROFILE.role] : [PROFILE.role.slice(0, amp + 1), PROFILE.role.slice(amp + 1).trim()];

/**
 * Hero: the first name as a giant watermark, the looping self-intro video
 * standing in front of it (the clip has a white studio backdrop, not
 * transparency, so it is multiplied into a cream backing with feathered edges), the role bottom-left and the CTAs bottom-right.
 * The clip has real audio, so the floating button toggles sound.
 */
export function Hero() {
  const scrollTo = useScrollTo();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    if (!next) {
      el.play().catch(() => {});
    }
    setMuted(next);
  };

  return (
    <section id="hero" className="hero" ref={sectionRef}>
      <div className="hero__watermark" aria-hidden="true">
        {PROFILE.firstName}
      </div>

      <div className="hero__stage">
        <motion.div className="hero__figure" style={reduced ? undefined : { scale, y }}>
          <video
            ref={videoRef}
            className="hero__video"
            width={768}
            height={960}
            autoPlay
            muted
            loop
            playsInline
            poster="/hero/poster.jpg"
            aria-label={`${PROFILE.name} introducing herself`}
          >
            <source src="/hero/hero.webm" type="video/webm" />
            <source src="/hero/hero.mp4" type="video/mp4" />
          </video>
        </motion.div>
      </div>

      <button
        type="button"
        className="hero__sound"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            <path d="m16 9 5 6M21 9l-5 6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
          </svg>
        )}
      </button>

      <div className="shell hero__foot">
        <div className="hero__id">
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            Hi, I&rsquo;m {PROFILE.name}
          </p>
          <h1 className="hero__title">
            {ROLE_LINES.map((line, i) => (
              <span key={line} className="rv-mask" style={{ ["--i" as string]: i + 1 }}>
                <span>
                  {line}
                  {i === ROLE_LINES.length - 1 ? (
                    <span className="accent" aria-hidden="true">
                      .
                    </span>
                  ) : (
                    " "
                  )}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div className="hero__cta rv" style={{ ["--i" as string]: 3 }}>
          <button type="button" className="btn btn-primary" onClick={() => scrollTo("work")}>
            View Work <span aria-hidden="true">→</span>
          </button>
          <div className="hero__links">
            <button type="button" onClick={() => scrollTo("contact")}>
              Contact
            </button>
            <a href={PROFILE.resumeHref} download>
              Résumé ↓
            </a>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero {
          position: relative;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
          padding-bottom: clamp(28px, 5vh, 56px);
        }

        .hero__watermark {
          position: absolute;
          left: 50%;
          top: 42%;
          transform: translate(-50%, -50%);
          z-index: 0;
          font-size: 27vw;
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 0.8;
          text-transform: uppercase;
          white-space: nowrap;
          color: var(--soft);
          user-select: none;
          pointer-events: none;
        }

        .hero__stage {
          position: absolute;
          inset: 64px 0 clamp(220px, 32svh, 280px) 0;
          z-index: 1;
          display: flex;
          justify-content: center;
          align-items: flex-end;
          pointer-events: none;
        }

        .hero__video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          /* The clip's studio backdrop is lifted to pure white, then multiplied into
             the cream behind it, where white disappears. */
          filter: brightness(1.08);
          mix-blend-mode: multiply;
        }

        .hero__sound {
          position: absolute;
          top: 88px;
          right: var(--gutter);
          z-index: 3;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--navy);
          color: var(--paper);
          box-shadow: 0 14px 30px -12px rgba(30, 34, 53, 0.5);
          transition: transform 0.3s var(--ease);
        }

        .hero__sound:hover {
          transform: translateY(-2px);
        }

        .hero__foot {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .hero__title {
          font-size: clamp(2rem, 3.3vw, 3.3rem);
          margin-top: 0.45em;
          line-height: 1.02;
        }

        .hero__title .rv-mask {
          display: block;
          padding-bottom: 0.08em;
        }

        .hero__cta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }

        .hero__links {
          display: flex;
          gap: 22px;
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--ink-2);
        }

        .hero__links :global(a:hover),
        .hero__links button:hover {
          color: var(--ink);
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        @media (min-width: 900px) {
          .hero__stage {
            inset: 5svh 0 0 0;
          }

          .hero__foot {
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-end;
          }

          .hero__id {
            max-width: min(34vw, 470px);
          }

          .hero__cta {
            align-items: flex-end;
          }
        }
      `}</style>

      <style jsx global>{`
        .hero__figure {
          height: 100%;
          aspect-ratio: 4 / 5;
          max-width: 100%;
          transform-origin: 50% 100%;
          will-change: transform;
          /* A cream backing of its own, so the video multiplies against paper and
             not against the watermark letters (which would show through the shirt). */
          isolation: isolate;
          background: linear-gradient(to bottom, color-mix(in srgb, var(--paper-glow) 70%, var(--paper)) 0%, var(--paper) 75%);
          /* Narrow on phones, where the frame spans the screen, so the watermark shows either side. */
          -webkit-mask-image: radial-gradient(ellipse 40% 74% at 50% 50%, #000 62%, transparent 100%);
          mask-image: radial-gradient(ellipse 40% 74% at 50% 50%, #000 62%, transparent 100%);
        }

        @media (min-width: 900px) {
          .hero__figure {
            -webkit-mask-image: radial-gradient(ellipse 48% 74% at 50% 50%, #000 66%, transparent 100%);
            mask-image: radial-gradient(ellipse 48% 74% at 50% 50%, #000 66%, transparent 100%);
          }
        }
      `}</style>
    </section>
  );
}
