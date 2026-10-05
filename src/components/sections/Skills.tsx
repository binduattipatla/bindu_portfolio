"use client";

import { useState } from "react";
import { PROJECTS, SKILL_GROUPS } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";

// One flat run of tiles in atomic-number order. `tone` is the family's
// position, which picks its colour on the navy-to-beige ramp.
const TILES = SKILL_GROUPS.flatMap((group, tone) =>
  group.skills.map((skill) => ({ skill, tone, groupId: group.id, family: group.family }))
);
type Tile = (typeof TILES)[number];

/**
 * Skills — "periodic table of the stack". One grid of element tiles coloured
 * by family. Hovering, focusing or tapping a tile shows it in the preview
 * panel; choosing a family chip dims every other family.
 */
export function Skills() {
  const [active, setActive] = useState<Tile>(TILES[0]);
  const [filter, setFilter] = useState<string | null>(null);

  const usedIn = (active.skill.usedIn ?? [])
    .map((id) => PROJECTS.find((p) => p.id === id))
    .filter((p): p is (typeof PROJECTS)[number] => !!p);

  return (
    <section id="skills" className="section skills">
      <div className="shell">
        <SectionTag index="02" label="Skills" />
        <h2 className="skills__heading rv" style={{ ["--i" as string]: 1 }}>
          A periodic table of the <span className="accent">stack</span>.
        </h2>
        <p className="skills__lede rv" style={{ ["--i" as string]: 2 }}>
          82 elements, grouped by family. Tap or focus any tile for details.
        </p>

        <div className="skills__chips rv" style={{ ["--i" as string]: 3 }}>
          {SKILL_GROUPS.map((group, tone) => (
            <button
              key={group.id}
              type="button"
              className={`skills__chip ${filter === group.id ? "is-on" : ""}`}
              aria-pressed={filter === group.id}
              onClick={() => setFilter(filter === group.id ? null : group.id)}
            >
              <span className="skills__swatch" data-tone={tone} aria-hidden="true" />
              {group.family}
            </button>
          ))}
        </div>

        <div className="skills__layout rv" style={{ ["--i" as string]: 4 }}>
          <div className="skills__preview card card--active" aria-live="polite">
            <div className="skills__preview-logo">
              <TechLogo
                logo={active.skill.logo}
                glyph={active.skill.glyph}
                label={active.skill.name}
                size={112}
                glow
              />
            </div>
            <div className="skills__preview-body">
              <p className="skills__preview-meta">
                <span>#{active.skill.z}</span>
                <span>{active.skill.symbol}</span>
              </p>
              <h3 className="skills__preview-name">{active.skill.name}</h3>
              <p className="skills__preview-family">{active.family}</p>
              {active.skill.note && <p className="skills__preview-note">{active.skill.note}</p>}
              {usedIn.length > 0 && (
                <p className="skills__preview-note">Used in {usedIn.map((p) => p.title).join(", ")}</p>
              )}
            </div>
          </div>

          <div className="skills__scroller">
            <div className="skills__grid">
              {TILES.map((tile) => (
                <button
                  key={tile.skill.z}
                  type="button"
                  data-tone={tile.tone}
                  className={`skills__tile ${active.skill.z === tile.skill.z ? "is-active" : ""} ${
                    filter && filter !== tile.groupId ? "is-dim" : ""
                  }`}
                  onClick={() => setActive(tile)}
                  onFocus={() => setActive(tile)}
                  onMouseEnter={() => setActive(tile)}
                  title={tile.skill.name}
                >
                  <span className="skills__tile-z">{tile.skill.z}</span>
                  <span className="skills__tile-symbol">{tile.skill.symbol}</span>
                  <span className="skills__tile-name">{tile.skill.name}</span>
                </button>
              ))}
            </div>
          </div>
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
          margin-bottom: 1.8em;
        }

        .skills__chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 32px;
        }

        .skills__chip {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 0.5em 0.95em;
          font-size: 0.8rem;
          font-weight: 500;
          border-radius: 999px;
          background: var(--card);
          box-shadow: inset 0 0 0 1px var(--line);
          transition: background-color 0.25s var(--ease), color 0.25s var(--ease), transform 0.25s var(--ease);
        }

        .skills__chip:hover {
          transform: translateY(-1px);
        }

        .skills__chip.is-on {
          background: var(--navy);
          color: var(--paper);
        }

        .skills__swatch {
          width: 10px;
          height: 10px;
          border-radius: 3px;
          background: var(--tile);
          box-shadow: 0 0 0 1px rgba(245, 241, 227, 0.5);
        }

        .skills__tile[data-tone="0"],
        .skills__swatch[data-tone="0"] {
          --tile: var(--navy);
          --tile-ink: var(--paper);
        }

        .skills__tile[data-tone="1"],
        .skills__swatch[data-tone="1"] {
          --tile: var(--ink-2);
          --tile-ink: var(--paper);
        }

        .skills__tile[data-tone="2"],
        .skills__swatch[data-tone="2"] {
          --tile: #5e5a63;
          --tile-ink: var(--paper);
        }

        .skills__tile[data-tone="3"],
        .skills__swatch[data-tone="3"] {
          --tile: var(--taupe);
          --tile-ink: var(--ink);
        }

        .skills__tile[data-tone="4"],
        .skills__swatch[data-tone="4"] {
          --tile: #b3a79d;
          --tile-ink: var(--ink);
        }

        .skills__tile[data-tone="5"],
        .skills__swatch[data-tone="5"] {
          --tile: var(--sand);
          --tile-ink: var(--ink);
        }

        .skills__tile[data-tone="6"],
        .skills__swatch[data-tone="6"] {
          --tile: var(--soft);
          --tile-ink: var(--ink);
        }

        .skills__layout {
          display: grid;
          gap: 28px;
        }

        .skills__preview {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 20px 24px;
          min-height: 150px;
        }

        .skills__preview-logo {
          flex-shrink: 0;
          width: 84px;
          height: 84px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .skills__preview-logo :global(.tech-logo) {
          width: 100% !important;
          height: 100% !important;
        }

        .skills__preview-meta {
          display: flex;
          gap: 10px;
          font-family: var(--font-mono);
          font-size: 0.72rem;
          color: var(--mute);
        }

        .skills__preview-name {
          margin-top: 6px;
          font-size: 1.35rem;
          letter-spacing: -0.02em;
          line-height: 1.1;
        }

        .skills__preview-family {
          margin-top: 6px;
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .skills__preview-note {
          margin-top: 10px;
          font-size: 0.86rem;
          line-height: 1.5;
          color: var(--ink-2);
        }

        .skills__scroller {
          overflow-x: auto;
          padding: 6px 6px 12px;
          margin: -6px;
        }

        .skills__grid {
          display: grid;
          grid-template-columns: repeat(10, 68px);
          gap: 6px;
          width: max-content;
        }

        .skills__tile {
          position: relative;
          aspect-ratio: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          justify-content: flex-end;
          padding: 6px 7px;
          border-radius: 10px;
          background: var(--tile);
          color: var(--tile-ink);
          text-align: left;
          transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease), opacity 0.35s var(--ease);
        }

        .skills__tile:hover,
        .skills__tile:focus-visible {
          transform: translateY(-3px);
          box-shadow: 0 16px 28px -16px rgba(30, 34, 53, 0.5);
        }

        .skills__tile.is-active {
          box-shadow: 0 0 0 2px var(--paper), 0 0 0 4px var(--navy);
        }

        .skills__tile.is-dim {
          opacity: 0.15;
        }

        .skills__tile-z {
          position: absolute;
          top: 5px;
          left: 7px;
          font-family: var(--font-mono);
          font-size: 0.55rem;
          opacity: 0.7;
        }

        .skills__tile-symbol {
          font-size: 1.25rem;
          font-weight: 700;
          letter-spacing: -0.03em;
          line-height: 1;
        }

        .skills__tile-name {
          max-width: 100%;
          margin-top: 3px;
          font-size: 0.5rem;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          opacity: 0.85;
        }

        @media (min-width: 1100px) {
          .skills__layout {
            grid-template-columns: minmax(0, 1fr) 320px;
            gap: 40px;
            align-items: start;
          }

          .skills__scroller {
            grid-column: 1;
            grid-row: 1;
            overflow: visible;
          }

          .skills__grid {
            grid-template-columns: repeat(10, minmax(0, 1fr));
            width: auto;
          }

          .skills__tile-symbol {
            font-size: 1.5rem;
          }

          .skills__tile-name {
            font-size: 0.56rem;
          }

          .skills__preview {
            grid-column: 2;
            grid-row: 1;
            position: sticky;
            top: 110px;
            flex-direction: column;
            align-items: flex-start;
            gap: 24px;
            padding: 32px 28px;
            min-height: 360px;
          }

          .skills__preview-logo {
            width: 112px;
            height: 112px;
          }
        }
      `}</style>
    </section>
  );
}
