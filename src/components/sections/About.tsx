"use client";

import { PROFILE } from "@/lib/data";

/**
 * About — presented as a hanging ID badge: lanyard strap + clip, portrait,
 * and real resume fields (role, email, grad year) printed like badge copy.
 * The only "invented" visual is the badge chrome itself; every printed value
 * traces back to PROFILE.
 */
export function About() {
  return (
    <section id="about" className="section about">
      <div className="shell about__grid">
        <div className="about__copy">
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            01 — About
          </p>
          <h2 className="about__heading rv" style={{ ["--i" as string]: 1 }}>
            Full-stack by trade, <span className="accent">curious</span> by default.
          </h2>
          <p className="about__text rv" style={{ ["--i" as string]: 2 }}>
            {PROFILE.resumeSummary}
          </p>

          <ul className="about__facts rv" style={{ ["--i" as string]: 3 }}>
            <li>
              <span className="about__fact-label">Role</span>
              <span>{PROFILE.role}</span>
            </li>
            <li>
              <span className="about__fact-label">Email</span>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </li>
            <li>
              <span className="about__fact-label">Phone</span>
              <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
            </li>
            <li>
              <span className="about__fact-label">LinkedIn</span>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                {PROFILE.linkedinLabel}
              </a>
            </li>
          </ul>
        </div>

        <div className="about__badge-wrap rv" style={{ ["--i" as string]: 2 }}>
          <div className="badge">
            <div className="badge__strap" aria-hidden="true">
              <span className="badge__stitch" />
            </div>
            <div className="badge__clip" aria-hidden="true" />
            <div className="badge__card card card--active">
              <div className="badge__card-top">
                <span className="badge__org">BA / PORTFOLIO</span>
                <span className="badge__id">ID {PROFILE.gradYear}</span>
              </div>

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="badge__photo" src="/portrait-bust.webp" alt={`Portrait of ${PROFILE.name}`} />

              <div className="badge__info">
                <span className="badge__name">{PROFILE.name}</span>
                <span className="badge__role">{PROFILE.role}</span>
              </div>

              <div className="badge__barcode" aria-hidden="true">
                {Array.from({ length: 28 }).map((_, i) => (
                  <span key={i} style={{ width: i % 5 === 0 ? 3 : 1.5 }} />
                ))}
              </div>
              <span className="badge__footer">Est. class of {PROFILE.gradYear}</span>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .about__grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 56px;
          align-items: start;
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

        .about__facts {
          margin-top: 2.2em;
          display: grid;
          gap: 14px;
          padding-top: 1.6em;
          border-top: 1px solid var(--line);
        }

        .about__facts li {
          display: flex;
          flex-wrap: wrap;
          gap: 6px 16px;
          font-size: 0.92rem;
        }

        .about__facts a:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .about__fact-label {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--faint);
          min-width: 72px;
        }

        .about__badge-wrap {
          display: flex;
          justify-content: center;
        }

        .badge {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
          animation: badgeSway 7s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .badge {
            animation: none;
          }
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

        .badge__strap {
          width: 46px;
          height: 110px;
          background: repeating-linear-gradient(
            135deg,
            var(--ink) 0px,
            var(--ink) 10px,
            var(--ink-2) 10px,
            var(--ink-2) 20px
          );
          border-radius: 6px 6px 0 0;
          position: relative;
        }

        .badge__stitch {
          position: absolute;
          inset: 6px;
          border: 1px dashed rgba(244, 242, 238, 0.4);
          border-radius: 4px 4px 0 0;
        }

        .badge__clip {
          width: 64px;
          height: 22px;
          background: var(--faint);
          border-radius: 4px;
          margin-top: -4px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .badge__card {
          width: min(280px, 72vw);
          margin-top: 10px;
          padding: 22px 20px 20px;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .badge__card-top {
          display: flex;
          justify-content: space-between;
          width: 100%;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--faint);
          margin-bottom: 14px;
        }

        .badge__photo {
          width: 128px;
          height: 160px;
          object-fit: cover;
          border-radius: 10px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .badge__info {
          margin-top: 14px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .badge__name {
          font-weight: 700;
          font-size: 1.05rem;
          letter-spacing: -0.02em;
        }

        .badge__role {
          font-size: 0.76rem;
          color: var(--mute);
          max-width: 24ch;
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
          background: var(--ink);
        }

        .badge__footer {
          margin-top: 8px;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--faint);
        }

        @media (min-width: 900px) {
          .about__grid {
            grid-template-columns: 1.2fr 0.8fr;
            gap: 64px;
          }
        }
      `}</style>
    </section>
  );
}
