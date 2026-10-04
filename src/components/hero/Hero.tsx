"use client";

import { useRef, useState } from "react";
import { PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

/**
 * Hero: looping self-intro video (muted autoplay per browser policy, with an
 * explicit sound toggle since the clip has real audio), name/role, CTAs, and
 * contact line. No cursor-tracking or 3D — the video itself carries the
 * motion.
 */
export function Hero() {
  const scrollTo = useScrollTo();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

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
    <section id="hero" className="hero">
      <div className="shell hero__grid">
        <div className="hero__copy">
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            {PROFILE.role}
          </p>

          <h1 className="hero__title">
            <span className="rv-mask" style={{ ["--i" as string]: 1 }}>
              <span>Hi, I&rsquo;m</span>
            </span>
            <span className="rv-mask" style={{ ["--i" as string]: 2 }}>
              <span>
                {PROFILE.name.split(" ")[0]} <span className="accent">{PROFILE.name.split(" ").slice(1).join(" ")}</span>
              </span>
            </span>
          </h1>

          <p className="hero__summary rv" style={{ ["--i" as string]: 3 }}>
            {PROFILE.resumeSummary}
          </p>

          <div className="hero__actions rv" style={{ ["--i" as string]: 4 }}>
            <button type="button" className="btn btn-primary" onClick={() => scrollTo("work")}>
              View Work
            </button>
            <a href={PROFILE.resumeHref} download className="btn btn-secondary">
              Résumé ↓
            </a>
          </div>

          <dl className="hero__contact rv" style={{ ["--i" as string]: 5 }}>
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
              </dd>
            </div>
            <div>
              <dt>LinkedIn</dt>
              <dd>
                <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                  {PROFILE.linkedinLabel}
                </a>
              </dd>
            </div>
          </dl>
        </div>

        <div className="hero__media rv" style={{ ["--i" as string]: 2 }}>
          <div className="hero__frame">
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
            <button
              type="button"
              className="hero__sound"
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label={muted ? "Turn sound on" : "Turn sound off"}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
                  <path d="m16 9 5 6M21 9l-5 6" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
                  <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
                </svg>
              )}
              <span>{muted ? "Sound off" : "Sound on"}</span>
            </button>
          </div>
        </div>
      </div>

      <button type="button" className="hero__scroll" onClick={() => scrollTo("about")} aria-label="Scroll to About">
        <span className="hero__scroll-line" />
        Scroll
      </button>

      <style jsx>{`
        .hero {
          position: relative;
          padding-top: calc(72px + clamp(48px, 8vh, 96px));
          padding-bottom: clamp(64px, 10vh, 120px);
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .hero__grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 48px;
          align-items: center;
        }

        .hero__title {
          font-size: clamp(2.6rem, 7vw, 4.75rem);
          margin: 0.4em 0 0.5em;
        }

        .hero__title .rv-mask {
          display: block;
        }

        .hero__summary {
          max-width: 56ch;
          color: var(--ink-2);
          font-size: 1.05rem;
          line-height: 1.65;
        }

        .hero__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 2em;
        }

        .hero__contact {
          display: flex;
          flex-wrap: wrap;
          gap: 28px;
          margin-top: 2.6em;
          padding-top: 1.6em;
          border-top: 1px solid var(--line);
        }

        .hero__contact dt {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--faint);
          margin-bottom: 0.35em;
        }

        .hero__contact dd {
          margin: 0;
          font-size: 0.9rem;
        }

        .hero__contact a:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .hero__media {
          display: flex;
          justify-content: center;
        }

        .hero__frame {
          position: relative;
          width: min(100%, 380px);
          aspect-ratio: 4 / 5;
          border-radius: 28px;
          overflow: hidden;
          background: var(--card);
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .hero__video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          mix-blend-mode: multiply;
        }

        .hero__sound {
          position: absolute;
          left: 14px;
          bottom: 14px;
          display: inline-flex;
          align-items: center;
          gap: 0.5em;
          padding: 0.55em 0.9em;
          font-size: 0.74rem;
          font-weight: 600;
          color: var(--ink);
          background: color-mix(in srgb, var(--paper) 88%, transparent);
          backdrop-filter: blur(6px);
          border-radius: 999px;
          box-shadow: inset 0 0 0 1px var(--line);
          transition: transform 0.3s var(--ease), background-color 0.3s var(--ease);
        }

        .hero__sound:hover {
          transform: translateY(-2px);
        }

        .hero__scroll {
          position: absolute;
          left: var(--gutter);
          bottom: clamp(20px, 4vh, 40px);
          display: inline-flex;
          align-items: center;
          gap: 10px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .hero__scroll-line {
          width: 28px;
          height: 1px;
          background: var(--faint);
          position: relative;
          overflow: hidden;
        }

        .hero__scroll-line::after {
          content: "";
          position: absolute;
          inset: 0;
          background: var(--ink);
          transform: translateX(-100%);
          animation: scrollLine 2.4s var(--ease) infinite;
        }

        @keyframes scrollLine {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(100%);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .hero__scroll-line::after {
            animation: none;
            transform: translateX(0);
          }
        }

        @media (min-width: 960px) {
          .hero__grid {
            grid-template-columns: 1.15fr 0.85fr;
            gap: 64px;
          }

          .hero__frame {
            width: 100%;
            max-width: 420px;
            margin-left: auto;
          }
        }
      `}</style>
    </section>
  );
}
