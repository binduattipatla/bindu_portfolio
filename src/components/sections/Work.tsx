"use client";

import { useState } from "react";
import { PROJECTS } from "@/lib/data";
import { TechLogo } from "@/components/ui/TechLogo";

/** Work — expanding accordion gallery over the two real shipped/independent projects. */
export function Work() {
  const [openId, setOpenId] = useState<string | null>(PROJECTS[0]?.id ?? null);

  return (
    <section id="work" className="section work">
      <div className="shell">
        <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
          03 — Work
        </p>
        <h2 className="work__heading rv" style={{ ["--i" as string]: 1 }}>
          Projects worth a <span className="accent">closer</span> look.
        </h2>

        <div className="work__list">
          {PROJECTS.map((project, i) => {
            const open = openId === project.id;
            return (
              <div
                key={project.id}
                className={`work__item rv ${open ? "is-open" : ""}`}
                style={{ ["--i" as string]: i + 2 }}
              >
                <button
                  type="button"
                  className="work__header"
                  onClick={() => setOpenId(open ? null : project.id)}
                  aria-expanded={open}
                  aria-controls={`work-panel-${project.id}`}
                >
                  <span className="work__index">{project.index}</span>
                  <span className="work__header-text">
                    <span className="work__kicker">{project.kicker}</span>
                    <span className="work__title">{project.title}</span>
                  </span>
                  <span className="work__toggle" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                </button>

                <div
                  id={`work-panel-${project.id}`}
                  className="work__panel"
                  style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
                >
                  <div className="work__panel-inner">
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
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .work__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 1.2em;
          max-width: 20ch;
        }

        .work__list {
          display: flex;
          flex-direction: column;
        }

        .work__item {
          border-top: 1px solid var(--line);
        }

        .work__item:last-child {
          border-bottom: 1px solid var(--line);
        }

        .work__header {
          display: flex;
          align-items: center;
          gap: 20px;
          width: 100%;
          padding: 28px 4px;
          text-align: left;
        }

        .work__index {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--faint);
          flex-shrink: 0;
        }

        .work__header-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
          flex: 1;
        }

        .work__kicker {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .work__title {
          font-size: clamp(1.1rem, 2.4vw, 1.5rem);
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .work__toggle {
          position: relative;
          width: 28px;
          height: 28px;
          flex-shrink: 0;
        }

        .work__toggle span {
          position: absolute;
          top: 50%;
          left: 50%;
          background: var(--ink);
          transition: transform 0.35s var(--ease);
        }

        .work__toggle span:first-child {
          width: 14px;
          height: 1.5px;
          transform: translate(-50%, -50%);
        }

        .work__toggle span:last-child {
          width: 1.5px;
          height: 14px;
          transform: translate(-50%, -50%);
        }

        .work__item.is-open .work__toggle span:last-child {
          transform: translate(-50%, -50%) rotate(90deg);
          opacity: 0;
        }

        .work__panel {
          display: grid;
          transition: grid-template-rows 0.5s var(--ease);
        }

        .work__panel-inner {
          overflow: hidden;
        }

        .work__description {
          color: var(--ink-2);
          max-width: 64ch;
          line-height: 1.65;
          padding-bottom: 1.2em;
        }

        .work__features {
          display: grid;
          gap: 10px;
          padding-bottom: 1.4em;
          max-width: 64ch;
        }

        .work__features li {
          position: relative;
          padding-left: 20px;
          font-size: 0.92rem;
          color: var(--ink-2);
        }

        .work__features li::before {
          content: "";
          position: absolute;
          left: 0;
          top: 0.55em;
          width: 6px;
          height: 1.5px;
          background: var(--faint);
        }

        .work__tech {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          padding-bottom: 28px;
        }

        .work__tech-chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0.5em 0.9em;
          font-size: 0.8rem;
          font-weight: 500;
          border-radius: 999px;
          background: var(--soft);
        }
      `}</style>
    </section>
  );
}
