"use client";

import { EXPERIENCE } from "@/lib/data";
import { useScrollProgress } from "@/lib/hooks";

/** Experience — work + education merged chronologically, with a scroll-filled timeline rail. */
export function Experience() {
  const { ref, progress } = useScrollProgress<HTMLDivElement>();

  return (
    <section id="experience" className="section experience">
      <div className="shell">
        <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
          05 — Experience
        </p>
        <h2 className="experience__heading rv" style={{ ["--i" as string]: 1 }}>
          Five years, <span className="accent">four</span> chapters.
        </h2>

        <div className="experience__timeline" ref={ref}>
          <div className="experience__rail">
            <div className="experience__rail-fill" style={{ transform: `scaleY(${progress})` }} />
          </div>

          <ol className="experience__list">
            {EXPERIENCE.map((item, i) => (
              <li key={item.id} className="experience__item rv" style={{ ["--i" as string]: i + 2 }}>
                <span className={`experience__node ${item.kind === "education" ? "is-education" : ""}`} />
                <div className="experience__card card">
                  <div className="experience__meta">
                    <span className="experience__range">{item.range}</span>
                    <span className="experience__kind">{item.kind === "education" ? "Education" : "Work"}</span>
                  </div>
                  <h3 className="experience__title">{item.title}</h3>
                  <p className="experience__place">{item.place}</p>
                  <p className="experience__detail">{item.detail}</p>

                  {item.bullets.length > 0 && (
                    <ul className="experience__bullets">
                      {item.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <style jsx>{`
        .experience__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 1.4em;
          max-width: 20ch;
        }

        .experience__timeline {
          position: relative;
        }

        .experience__rail {
          position: absolute;
          left: 7px;
          top: 6px;
          bottom: 6px;
          width: 2px;
          background: var(--line);
        }

        .experience__rail-fill {
          width: 100%;
          height: 100%;
          background: var(--ink);
          transform-origin: top center;
          transform: scaleY(0);
          will-change: transform;
        }

        .experience__list {
          display: flex;
          flex-direction: column;
          gap: 40px;
        }

        .experience__item {
          position: relative;
          padding-left: 36px;
        }

        .experience__node {
          position: absolute;
          left: 0;
          top: 6px;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--ink);
          box-shadow: 0 0 0 4px var(--paper);
        }

        .experience__node.is-education {
          background: var(--paper);
          box-shadow: 0 0 0 4px var(--paper), inset 0 0 0 2px var(--ink);
        }

        .experience__card {
          padding: 24px 26px;
        }

        .experience__meta {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          margin-bottom: 10px;
        }

        .experience__range {
          font-family: var(--font-mono);
          font-size: 0.76rem;
          color: var(--mute);
        }

        .experience__kind {
          font-family: var(--font-mono);
          font-size: 0.65rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--faint);
        }

        .experience__title {
          font-size: clamp(1.1rem, 2.2vw, 1.35rem);
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .experience__place {
          font-size: 0.92rem;
          color: var(--mute);
          margin-top: 2px;
        }

        .experience__detail {
          margin-top: 12px;
          color: var(--ink-2);
          line-height: 1.6;
          font-size: 0.94rem;
        }

        .experience__bullets {
          margin-top: 16px;
          display: grid;
          gap: 10px;
        }

        .experience__bullets li {
          position: relative;
          padding-left: 18px;
          font-size: 0.88rem;
          color: var(--ink-2);
          line-height: 1.55;
        }

        .experience__bullets li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.55em;
          width: 6px;
          height: 1.5px;
          background: var(--faint);
        }
      `}</style>
    </section>
  );
}
