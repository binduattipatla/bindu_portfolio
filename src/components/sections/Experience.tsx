"use client";

import { motion } from "framer-motion";
import { EXPERIENCE } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { useScrollProgress } from "@/lib/hooks";

/**
 * Experience — work and education on one chronological timeline. On desktop
 * the line runs down the centre, cards alternate sides and each start year
 * is set large opposite its card. The line draws with scroll and each card
 * slides in from its own side. Below 900px the line moves to the left edge.
 */
export function Experience() {
  const { ref, progress } = useScrollProgress<HTMLDivElement>();

  return (
    <section id="experience" className="section experience">
      <div className="shell">
        <SectionTag index="05" label="Experience" />
        <h2 className="experience__heading rv" style={{ ["--i" as string]: 1 }}>
          Five years, <span className="accent">four</span> chapters.
        </h2>

        <div className="experience__timeline" ref={ref}>
          <div className="experience__rail">
            <div className="experience__rail-fill" style={{ transform: `scaleY(${progress})` }} />
          </div>

          <ol className="experience__list">
            {EXPERIENCE.map((item, i) => {
              const side = i % 2 === 0 ? -1 : 1;
              return (
                <li key={item.id} className={`experience__item ${side === -1 ? "is-left" : "is-right"}`}>
                  <span className={`experience__node ${item.kind === "education" ? "is-education" : ""}`} />
                  <span className="experience__year" aria-hidden="true">
                    {item.start.slice(0, 4)}
                  </span>
                  <motion.div
                    className="experience__card card card--active"
                    initial={{ opacity: 0, x: side * 32 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ type: "spring", stiffness: 90, damping: 20 }}
                  >
                    <div className="experience__meta">
                      <span className="experience__kind">{item.kind === "education" ? "Education" : "Work"}</span>
                      <span className="experience__range">{item.range}</span>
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
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <style jsx global>{`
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
          background: var(--navy);
          transform-origin: top center;
          transform: scaleY(0);
          will-change: transform;
        }

        .experience__list {
          display: flex;
          flex-direction: column;
          gap: 48px;
        }

        .experience__item {
          position: relative;
          padding-left: 36px;
        }

        .experience__node {
          position: absolute;
          left: 0;
          top: 14px;
          z-index: 1;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: var(--navy);
          box-shadow: 0 0 0 4px var(--paper);
        }

        .experience__node.is-education {
          background: var(--paper);
          box-shadow: 0 0 0 4px var(--paper), inset 0 0 0 2px var(--navy);
        }

        /* Embossed numerals: a lit top edge, a darker lower edge, a soft cast shadow. */
        .experience__year {
          display: block;
          margin-bottom: 10px;
          font-size: 3rem;
          font-weight: 800;
          letter-spacing: -0.05em;
          line-height: 0.9;
          color: var(--soft);
          text-shadow: 0 -1px 0 #fffdf6, 0 2px 0 var(--sand), 0 18px 28px rgba(30, 34, 53, 0.16);
        }

        .experience__card {
          padding: 24px 26px;
        }

        .experience__meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .experience__kind {
          padding: 0.4em 0.9em;
          font-family: var(--font-mono);
          font-size: 0.62rem;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          border-radius: 999px;
          background: var(--navy);
          color: var(--paper);
        }

        .experience__range {
          font-family: var(--font-mono);
          font-size: 0.74rem;
          color: var(--mute);
        }

        .experience__title {
          font-size: clamp(1.1rem, 2.2vw, 1.35rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.15;
        }

        .experience__place {
          font-size: 0.92rem;
          color: var(--mute);
          margin-top: 4px;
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
          top: 0.6em;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--sand);
        }

        @media (max-width: 899px) {
          /* Fade only: a sideways slide would push the page wider than the phone. */
          .experience__card {
            transform: none !important;
          }
        }

        @media (min-width: 900px) {
          .experience__rail {
            left: 50%;
            margin-left: -1px;
          }

          .experience__list {
            gap: 72px;
          }

          .experience__item {
            padding-left: 0;
            display: grid;
            grid-template-columns: minmax(0, 1fr) 72px minmax(0, 1fr);
            align-items: start;
          }

          .experience__node {
            position: relative;
            left: auto;
            top: auto;
            grid-column: 2;
            grid-row: 1;
            justify-self: center;
            margin-top: 30px;
          }

          .experience__card,
          .experience__year {
            grid-row: 1;
          }

          .experience__year {
            margin: 0;
            font-size: clamp(4rem, 9vw, 7.5rem);
          }

          .experience__item.is-left .experience__card {
            grid-column: 1;
          }

          .experience__item.is-left .experience__year {
            grid-column: 3;
            padding-left: 8px;
          }

          .experience__item.is-right .experience__card {
            grid-column: 3;
          }

          .experience__item.is-right .experience__year {
            grid-column: 1;
            padding-right: 8px;
            text-align: right;
          }
        }
      `}</style>
    </section>
  );
}
