"use client";

import { useState } from "react";
import { PROJECTS, SKILL_GROUPS, type Skill } from "@/lib/data";
import { TechLogo } from "@/components/ui/TechLogo";

/**
 * Skills — "periodic table of the stack". Each family is a row of element
 * tiles (z-number, symbol, logo). Clicking/focusing a tile pins it in the
 * readout panel below with its note and the real projects that used it.
 */
export function Skills() {
  const [active, setActive] = useState<Skill>(SKILL_GROUPS[0].skills[0]);

  const usedInProjects = (ids?: string[]) =>
    (ids ?? []).map((id) => PROJECTS.find((p) => p.id === id)).filter((p): p is (typeof PROJECTS)[number] => !!p);

  return (
    <section id="skills" className="section skills">
      <div className="shell">
        <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
          02 — Skills
        </p>
        <h2 className="skills__heading rv" style={{ ["--i" as string]: 1 }}>
          A periodic table of the <span className="accent">stack</span>.
        </h2>
        <p className="skills__lede rv" style={{ ["--i" as string]: 2 }}>
          82 elements, grouped by family. Tap or focus any tile for details.
        </p>

        <div className="skills__readout card card--active rv" style={{ ["--i" as string]: 3 }}>
          <div className="skills__readout-logo">
            <TechLogo logo={active.logo} glyph={active.glyph} label={active.name} size={34} glow />
          </div>
          <div className="skills__readout-body">
            <div className="skills__readout-head">
              <span className="skills__readout-z">#{active.z}</span>
              <span className="skills__readout-symbol">{active.symbol}</span>
              <h3>{active.name}</h3>
            </div>
            {active.note && <p className="skills__readout-note">{active.note}</p>}
            {usedInProjects(active.usedIn).length > 0 && (
              <p className="skills__readout-used">
                Used in{" "}
                {usedInProjects(active.usedIn)
                  .map((p) => p.title)
                  .join(", ")}
              </p>
            )}
          </div>
        </div>

        <div className="skills__groups">
          {SKILL_GROUPS.map((group, gi) => (
            <div key={group.id} className="skills__group rv" style={{ ["--i" as string]: Math.min(gi + 4, 12) }}>
              <h3 className="skills__family">{group.family}</h3>
              <div className="skills__grid">
                {group.skills.map((skill) => (
                  <button
                    key={skill.z}
                    type="button"
                    className={`skills__tile ${active.z === skill.z ? "is-active" : ""}`}
                    onClick={() => setActive(skill)}
                    onFocus={() => setActive(skill)}
                    onMouseEnter={() => setActive(skill)}
                    title={skill.name}
                  >
                    <span className="skills__tile-z">{skill.z}</span>
                    <TechLogo
                      logo={skill.logo}
                      glyph={skill.glyph}
                      label={skill.name}
                      size={20}
                      glow={active.z === skill.z}
                      className="skills__tile-logo"
                    />
                    <span className="skills__tile-symbol">{skill.symbol}</span>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        .skills__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0.3em;
          max-width: 18ch;
        }

        .skills__lede {
          color: var(--mute);
          max-width: 48ch;
          margin-bottom: 2.4em;
        }

        .skills__readout {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 24px;
          margin-bottom: 40px;
          min-height: 96px;
        }

        .skills__readout-logo {
          flex-shrink: 0;
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skills__readout-head {
          display: flex;
          align-items: baseline;
          gap: 10px;
          flex-wrap: wrap;
        }

        .skills__readout-head h3 {
          font-size: 1.1rem;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .skills__readout-z {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--faint);
        }

        .skills__readout-symbol {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--mute);
        }

        .skills__readout-note,
        .skills__readout-used {
          margin-top: 4px;
          font-size: 0.86rem;
          color: var(--mute);
        }

        .skills__groups {
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .skills__family {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--faint);
          margin-bottom: 12px;
        }

        .skills__grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(58px, 1fr));
          gap: 6px;
        }

        .skills__tile {
          position: relative;
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 4px;
          border-radius: 10px;
          background: var(--card);
          box-shadow: inset 0 0 0 1px var(--line);
          transition: transform 0.25s var(--ease), box-shadow 0.25s var(--ease), background-color 0.25s var(--ease);
        }

        .skills__tile:hover,
        .skills__tile:focus-visible {
          transform: translateY(-3px);
          box-shadow: inset 0 0 0 1px var(--line), 0 16px 28px -16px rgba(13, 13, 13, 0.3);
        }

        .skills__tile.is-active {
          background: var(--ink);
          box-shadow: none;
        }

        .skills__tile.is-active .skills__tile-symbol,
        .skills__tile.is-active .skills__tile-z {
          color: var(--paper);
        }

        .skills__tile-z {
          position: absolute;
          top: 4px;
          left: 6px;
          font-family: var(--font-mono);
          font-size: 0.55rem;
          color: var(--faint);
        }

        .skills__tile-symbol {
          font-family: var(--font-mono);
          font-size: 0.62rem;
          font-weight: 700;
          color: var(--ink-2);
        }
      `}</style>
    </section>
  );
}
