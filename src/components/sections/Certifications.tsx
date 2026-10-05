"use client";

import { CERTIFICATIONS } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";

/**
 * Certifications — the heading stays pinned on the left while the numbered
 * list scrolls on the right. Each row floods navy from the left on
 * hover/focus (pure CSS transform) and its text flips to cream.
 */
export function Certifications() {
  return (
    <section id="certifications" className="section certs">
      <div className="shell certs__grid">
        <div className="certs__head">
          <SectionTag index="04" label="Certifications" />
          <h2 className="certs__heading rv" style={{ ["--i" as string]: 1 }}>
            Credentials, <span className="accent">verified</span>.
          </h2>
        </div>

        <ul className="certs__list">
          {CERTIFICATIONS.map((cert, i) => (
            <li key={cert.id} className="certs__row rv" style={{ ["--i" as string]: i + 2 }}>
              <span className="certs__flood" aria-hidden="true" />
              <span className="certs__index">{String(i + 1).padStart(2, "0")}</span>
              <span className="certs__logo">
                <TechLogo logo={cert.logo} label={cert.issuer} size={26} />
              </span>
              <span className="certs__text">
                <span className="certs__title">{cert.title}</span>
                <span className="certs__issuer">{cert.issuer}</span>
              </span>
              <span className="certs__mark" aria-hidden="true">
                ✓
              </span>
            </li>
          ))}
        </ul>
      </div>

      <style jsx>{`
        .certs__grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 40px;
          align-items: start;
        }

        .certs__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0;
          max-width: 12ch;
        }

        .certs__list {
          border-top: 1px solid var(--line);
        }

        .certs__row {
          position: relative;
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 24px 18px;
          border-bottom: 1px solid var(--line);
          overflow: hidden;
          cursor: default;
          color: var(--ink);
          transition: color 0.45s var(--ease) 0.08s;
        }

        .certs__row:hover,
        .certs__row:focus-within {
          color: var(--paper);
        }

        /* Thin accent line on the leading edge of the flooded row. */
        .certs__row::before {
          content: "";
          position: absolute;
          inset: 0 auto 0 0;
          width: 3px;
          background: var(--sand);
          z-index: 1;
          transform: scaleY(0);
          transition: transform 0.4s var(--ease);
        }

        .certs__row:hover::before,
        .certs__row:focus-within::before {
          transform: scaleY(1);
        }

        .certs__flood {
          position: absolute;
          inset: 0;
          background: var(--navy);
          transform: scaleX(0);
          transform-origin: left center;
          transition: transform 0.5s var(--ease);
          z-index: 0;
        }

        .certs__row:hover .certs__flood,
        .certs__row:focus-within .certs__flood {
          transform: scaleX(1);
        }

        .certs__index,
        .certs__logo,
        .certs__text,
        .certs__mark {
          position: relative;
          z-index: 1;
        }

        .certs__index {
          font-family: var(--font-mono);
          font-size: 0.78rem;
          color: inherit;
          opacity: 0.6;
          flex-shrink: 0;
        }

        .certs__logo {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 26px;
          height: 26px;
        }

        .certs__text {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
          min-width: 0;
        }

        .certs__title {
          font-size: clamp(0.95rem, 2vw, 1.1rem);
          font-weight: 600;
          letter-spacing: -0.01em;
        }

        .certs__issuer {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          opacity: 0.6;
        }

        .certs__mark {
          font-size: 1rem;
          opacity: 0;
          transform: scale(0.6);
          transition: opacity 0.3s var(--ease) 0.2s, transform 0.3s var(--ease) 0.2s;
        }

        .certs__row:hover .certs__mark,
        .certs__row:focus-within .certs__mark {
          opacity: 1;
          transform: scale(1);
        }

        @media (min-width: 900px) {
          .certs__grid {
            grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
            gap: 64px;
          }

          .certs__head {
            position: sticky;
            top: 120px;
          }
        }
      `}</style>
    </section>
  );
}
