"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { PROJECTS, type Project } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";
import { useMediaQuery } from "@/lib/hooks";

/**
 * Decorative schematic for the open panel. It is drawn only from the
 * project's own tech list, so it shows nothing the résumé does not say.
 */
function ProjectMock({ project }: { project: Project }) {
  return (
    <div className="work__mock" aria-hidden="true">
      <div className="work__mock-bar">
        <span />
        <span />
        <span />
        <span className="work__mock-label">Illustrative UI</span>
      </div>
      <ul className="work__mock-flow">
        {project.tech.map((tech) => (
          <li key={tech.label} className="work__mock-node">
            <span className="work__mock-tile">
              <TechLogo logo={tech.logo} glyph={tech.glyph} label={tech.label} size={22} />
            </span>
            <span className="work__mock-name">{tech.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Work — an expanding gallery. On desktop the panels sit in a row: the open
 * one takes the free width, the rest collapse to strips with a rotated
 * title. Hover or click opens a panel and one is always open. Below 900px
 * the panels stack and all of them show their content.
 */
export function Work() {
  const [openId, setOpenId] = useState<string>(PROJECTS[0].id);
  const desktop = useMediaQuery("(min-width: 900px)");
  const reduced = useReducedMotion();

  return (
    <section id="work" className="section work">
      <div className="shell">
        <SectionTag index="03" label="Work" />
        <h2 className="work__heading rv" style={{ ["--i" as string]: 1 }}>
          Projects worth a <span className="accent">closer</span> look.
        </h2>

        <div className="work__row rv" style={{ ["--i" as string]: 2, ["--n" as string]: PROJECTS.length }}>
          {PROJECTS.map((project) => {
            const isOpen = openId === project.id;
            const shown = !desktop || isOpen;
            return (
              <motion.div
                key={project.id}
                className={`work__panel ${isOpen ? "is-open" : ""}`}
                initial={false}
                animate={{ flexGrow: isOpen ? 1 : 0 }}
                transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 170, damping: 26 }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") setOpenId(project.id);
                }}
              >
                <button
                  type="button"
                  className="work__strip"
                  onClick={() => setOpenId(project.id)}
                  aria-expanded={shown}
                  aria-controls={`work-panel-${project.id}`}
                >
                  <span className="work__index">{project.index}</span>
                  <span className="work__strip-title">{project.title}</span>
                  <span className="work__plus" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                </button>

                <div id={`work-panel-${project.id}`} className="work__body" aria-hidden={!shown}>
                  <div className="work__copy">
                    <p className="work__kicker">{project.kicker}</p>
                    <h3 className="work__title">{project.title}</h3>
                    <p className="work__description">{project.description}</p>

                    <ul className="work__features">
                      {project.features.map((feature) => (
                        <li key={feature}>{feature}</li>
                      ))}
                    </ul>

                    <div className="work__tech">
                      {project.tech.map((tech) => (
                        <span key={tech.label} className="work__tech-chip">
                          <TechLogo logo={tech.logo} glyph={tech.glyph} label={tech.label} size={16} />
                          {tech.label}
                        </span>
                      ))}
                    </div>

                    {project.github && (
                      <a href={project.github} target="_blank" rel="noreferrer" className="btn btn-primary work__github">
                        View on GitHub ↗
                      </a>
                    )}
                  </div>

                  <ProjectMock project={project} />
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <style jsx global>{`
        .work__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 1.2em;
          max-width: 20ch;
        }

        .work__row {
          display: flex;
          flex-direction: column;
          gap: 16px;
          container-type: inline-size;
        }

        .work__panel {
          position: relative;
          overflow: hidden;
          background: var(--card);
          border-radius: 26px;
          box-shadow: inset 0 0 0 1px var(--line), var(--shadow-float);
        }

        .work__strip {
          display: flex;
          align-items: baseline;
          gap: 14px;
          width: 100%;
          padding: 24px 22px 0;
          text-align: left;
        }

        .work__index {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--mute);
          flex-shrink: 0;
        }

        .work__strip-title {
          flex: 1;
          font-size: 1.2rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.15;
        }

        .work__plus {
          display: none;
        }

        .work__body {
          display: grid;
          gap: 24px;
          padding: 14px 22px 24px;
        }

        .work__kicker {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .work__title {
          display: none;
        }

        .work__description {
          margin-top: 12px;
          color: var(--ink-2);
          line-height: 1.65;
          font-size: 0.96rem;
        }

        .work__features {
          display: grid;
          gap: 10px 20px;
          margin-top: 18px;
        }

        .work__features li {
          position: relative;
          padding-left: 18px;
          font-size: 0.88rem;
          line-height: 1.45;
          color: var(--ink-2);
        }

        .work__features li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.6em;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--sand);
        }

        .work__tech {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 20px;
        }

        .work__tech-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0.45em 0.85em;
          font-size: 0.78rem;
          font-weight: 500;
          border-radius: 999px;
          background: var(--soft);
        }

        .work__github {
          margin-top: 22px;
        }

        .work__mock {
          padding: 16px 18px 20px;
          background: var(--paper);
          border-radius: 20px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .work__mock-bar {
          display: flex;
          align-items: center;
          gap: 6px;
          margin-bottom: 14px;
        }

        .work__mock-bar > span:not(.work__mock-label) {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: var(--sand);
        }

        .work__mock-label {
          margin-left: auto;
          font-family: var(--font-mono);
          font-size: 0.58rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .work__mock-node {
          position: relative;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 9px 0;
        }

        /* Thin connector between one tile and the next. */
        .work__mock-node + .work__mock-node::before {
          content: "";
          position: absolute;
          left: 19.5px;
          top: -9px;
          width: 1px;
          height: 18px;
          background: var(--sand);
        }

        .work__mock-tile {
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--card);
          border-radius: 12px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .work__mock-name {
          font-size: 0.82rem;
          font-weight: 500;
        }

        @media (max-width: 899px) {
          /* Framer animates flex-grow inline; it has no effect in a column of auto-height cards. */
          .work__panel {
            flex-basis: auto;
          }
        }

        @media (min-width: 900px) {
          .work__row {
            flex-direction: row;
            gap: 12px;
            height: clamp(560px, 70vh, 720px);
          }

          .work__panel {
            flex-shrink: 0;
            flex-basis: 96px;
            min-width: 0;
          }

          .work__strip {
            position: absolute;
            inset: 0 auto 0 0;
            z-index: 1;
            width: 96px;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            padding: 28px 0;
          }

          .work__strip-title {
            flex: none;
            writing-mode: vertical-rl;
            transform: rotate(180deg);
            white-space: nowrap;
            font-size: 1.05rem;
            transition: opacity 0.3s var(--ease);
          }

          .work__panel.is-open .work__strip-title {
            opacity: 0;
          }

          .work__plus {
            display: block;
            position: relative;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            box-shadow: inset 0 0 0 1px var(--sand);
            transition: background-color 0.3s var(--ease);
          }

          .work__plus span {
            position: absolute;
            top: 50%;
            left: 50%;
            background: var(--ink);
            transition: transform 0.35s var(--ease), opacity 0.35s var(--ease), background-color 0.3s var(--ease);
          }

          .work__plus span:first-child {
            width: 14px;
            height: 1.5px;
            transform: translate(-50%, -50%);
          }

          .work__plus span:last-child {
            width: 1.5px;
            height: 14px;
            transform: translate(-50%, -50%);
          }

          .work__panel.is-open .work__plus {
            background: var(--navy);
          }

          .work__panel.is-open .work__plus span {
            background: var(--paper);
          }

          .work__panel.is-open .work__plus span:last-child {
            transform: translate(-50%, -50%) rotate(90deg);
            opacity: 0;
          }

          /* Fixed to the open width so text never reflows while the panel grows. */
          .work__body {
            position: absolute;
            top: 0;
            bottom: 0;
            left: 96px;
            width: calc(100cqw - var(--n) * 96px - (var(--n) - 1) * 12px);
            grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
            gap: 32px;
            align-items: center;
            padding: 36px 36px 36px 8px;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.3s var(--ease), visibility 0s 0.3s;
          }

          .work__panel.is-open .work__body {
            opacity: 1;
            visibility: visible;
            transition: opacity 0.5s var(--ease) 0.15s, visibility 0s;
          }

          .work__title {
            display: block;
            margin-top: 10px;
            font-size: clamp(1.4rem, 2.2vw, 1.9rem);
            letter-spacing: -0.03em;
            line-height: 1.05;
          }

          .work__features {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }
      `}</style>
    </section>
  );
}
