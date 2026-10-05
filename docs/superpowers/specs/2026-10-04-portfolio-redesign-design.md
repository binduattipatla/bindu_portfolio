# Portfolio visual redesign — design spec

Date: 2026-10-04
Status: awaiting review

## Goal

Restyle every section of the portfolio to the layout, palette and interactions of the design brief, without changing any content. Success means the site matches the brief's look at desktop, tablet and mobile widths while every word, number and link on the page is still one that exists in `src/lib/data.ts` or in the current components.

## Decisions already made

1. **Existing content only.** `src/lib/data.ts` is not edited. Headings, copy, the 82 skills in seven families and the two projects stay as they are. Slots in the brief that have no real content are left out (quote, "What I am" list, GitHub buttons, "Based in / Studying / Batch / Interned at" facts, ID No / Dept / Valid Till fields).
2. **Hero video is soft-faded.** The current clip is kept, unframed, with feathered edges so its white background reads as a glow on the cream page.
3. **Framer Motion is added.** No react-three-fiber or rapier. The ID card uses CSS 3D transforms.
4. **Styling stays in styled-jsx and `globals.css`**, matching the current code. Lenis stays.

## Visual system (`src/app/globals.css`)

Tokens replace the current grey/black set:

| Token | Value | Use |
|---|---|---|
| `--paper` | `#F5F1E3` | page background |
| `--card` | `#FBF8EF` | card surfaces |
| `--navy` | `#1E2235` | buttons, pills, active states, dark tiles |
| `--ink` | `#111318` | headings and body text |
| `--ink-2` | `#3A3A48` | secondary text, tile ramp step 2 |
| `--mute` | `#6F645E` | muted text at small sizes (darker than the brief's `#8C7F78` so it passes contrast on cream) |
| `--taupe` | `#8C7F78` | tile ramp, decorative only |
| `--sand` | `#CFC6BC` | tile ramp, borders |
| `--soft` | `#E8E2D6` | tile ramp, chips |
| `--line` | `rgba(30, 34, 53, 0.1)` | hairlines |

- Body background: `--paper` plus a fixed, very soft radial highlight near the top centre.
- `.card`: 24px radius, 1px `--line` border, shadow `0 40px 80px -40px rgba(30,34,53,.25)`.
- `.btn-primary` becomes navy; `.btn-secondary` outlined, fills navy on hover.
- `.section-tag` renders as number, a thin 40px rule, then the label: `01 —— ABOUT`. Labels are unchanged.
- `.accent` (italic serif, muted) is unchanged in role; colour moves to `--taupe`-range grey that passes contrast at heading size.
- `themeColor` in `layout.tsx` updates to the new paper colour. This is the only change to `layout.tsx`.

## Motion

- Framer Motion handles: spring hover lifts, Work panel width transitions (`layout`), Experience card slide-ins, hero scroll-linked scale, Achievements hover lift.
- The existing `.rv` / `.rv-mask` reveal system in `src/lib/scroll.tsx` stays for simple fade-and-rise reveals. It is not rewritten.
- Lenis configuration is unchanged.
- Under `prefers-reduced-motion`, all transforms resolve to their final state immediately, as today.

## Navigation (`src/components/Navigation.tsx`)

- Top-left, fixed: circular BA monogram. Before scrolling, "Bindu Attipatla" (`PROFILE.name`) sits beside it and fades out once `scrollY > 24`.
- Top-right, fixed: frosted pill container with the six existing `NAV` links. The active link is a filled navy pill. Scroll-spy logic is kept.
- Removed: the full-width bar background, the nav Résumé button, the scroll-progress hairline, and the `01`/`02` index numbers inside links.
- The `--scroll-progress` updater in `scroll.tsx` is removed with the hairline, since nothing else reads it.
- Below 860px: the pill is replaced by the existing hamburger and full-screen sheet, restyled to the new palette. The sheet keeps its numbered links and Download Résumé button.

## Hero (`src/components/hero/Hero.tsx`)

- Full viewport (`100svh`).
- Watermark layer: `PROFILE.firstName` ("BINDU") at about 25vw, uppercase, very light taupe, cropped by the viewport edges, `aria-hidden`.
- Centre: the existing video, no frame, bottom-anchored, with a radial/linear CSS mask feathering all edges. No blend mode.
- Bottom-left: eyebrow "Hi, I'm Bindu Attipatla" (the existing greeting plus `PROFILE.name`, so the greeting is not lost); below it `PROFILE.role` as the `h1` in huge bold type, broken after "&" into two lines, with a serif-italic period accent rendered as decoration.
- Bottom-right: navy "View Work" button (existing label) and two text links below: "Contact" (scrolls to contact) and "Résumé ↓".
- The summary paragraph and the email/phone/LinkedIn list are removed from the hero. Both remain in About and Contact.
- The "Scroll" cue is removed.
- Media button: a small circular navy button near the top-right of the hero, icon only, that toggles sound. It keeps the current `aria-label` and `aria-pressed` behaviour.
- On scroll, the figure scales down to about 0.92 and shifts down slightly over the first viewport of scroll.
- Mobile: watermark stays; role and CTAs stack at the bottom, figure sized to fit above them.

## About (`src/components/sections/About.tsx`)

Three columns at 1100px and up; two columns from 720px (text left, card right, facts below the text); one column below.

- **Left:** eyebrow, existing heading, `PROFILE.resumeSummary` split at its sentence boundary into two paragraphs with the second in muted colour. The split is done at render time; the string is not edited. Buttons: "Résumé ↓" (navy) and "LinkedIn ↗" (outlined).
- **Centre: ID card.**
  - Lanyard strap from the top of the column, clip, then the card.
  - Front: navy header strip with BA monogram, "BA / PORTFOLIO" and "ID 2025" (existing strings); rounded photo frame; name in caps; role; barcode; "Est. class of 2025".
  - Back: monogram, name, and email, phone and LinkedIn as label/value rows.
  - Behaviour: gentle idle sway; tilts toward the cursor (max about 12°) while hovered; click or Enter/Space flips it with a 3D rotation. It is a `button` with `aria-pressed` and a label describing the flip.
  - Touch devices: sway and tap-to-flip only.
- **Right:** the existing four facts (Role, Email, Phone, LinkedIn) as a definition list, label left in muted mono, value right-aligned, hairline dividers. No heading label and no quote.

## Skills (`src/components/sections/Skills.tsx`)

- Eyebrow, existing heading, existing lede.
- Filter chips: one per `SKILL_GROUPS` entry (seven), each with a small colour square in that family's tile colour. Clicking a chip selects it; clicking again clears. Chips are `button`s with `aria-pressed`.
- Grid: a single CSS grid of all 82 tiles in `z` order, ten columns at desktop. Each tile: number top-left, symbol large and bold, full name in tiny text at the bottom (truncated with ellipsis; full name in `title`).
- Family colours, in group order: navy, `--ink-2`, `#5E5A63`, `--taupe`, `#B3A79D`, `--sand`, `--soft`. Text is cream on the three darkest steps and ink on the other four (cream on `--taupe` is only 3.4:1, too low for the tiny tile label).
- With a filter active, non-matching tiles drop to 15% opacity.
- Preview panel: a card to the right of the grid, sticky within the section. Shows the hovered/focused/clicked skill's logo or glyph large, its name and family, and the existing note and "Used in" lines when present. Defaults to the first skill.
- Layout: grid plus 320px panel at 1100px and up. Below that the panel sits above the grid and the grid scrolls horizontally inside its container at a fixed tile size.

## Work (`src/components/sections/Work.tsx`)

- Eyebrow and existing heading.
- Desktop (900px and up): a horizontal row about 70vh tall with one panel per project. The open panel takes the remaining width (about 70% with two projects); collapsed panels are 96px strips. Width changes animate with Framer Motion `layout`. Hover or click opens a panel; one is always open.
- Collapsed strip: `project.index` at the top, title rotated 90°, circular "+" at the bottom.
- Open panel, left half: kicker as mono eyebrow, title, description, features in two columns, tech chips with logos.
- Open panel, right half: an inset card labelled "ILLUSTRATIVE UI" containing a simple schematic made only from that project's own `tech` entries (logo tiles joined by thin connector lines). No invented product names, numbers or screens.
- No GitHub button, since no project has a `github` value. If one is added to the data later, the button renders.
- Each panel header remains a `button` with `aria-expanded` and `aria-controls`.
- Mobile: vertically stacked cards, all content visible, schematic below the text.

## Certifications (`src/components/sections/Certifications.tsx`)

- Two columns at 900px and up: left column sticky with eyebrow and existing heading; right column the numbered list.
- Row: number, issuer logo, title, issuer, hairline divider.
- Hover or focus: row fills navy, text turns cream, a 3px accent line appears on the left edge, the existing ✓ fades in on the right.
- Mobile: single column, heading above the list.

## Experience (`src/components/sections/Experience.tsx`)

- Eyebrow and existing heading.
- Desktop (900px and up): a centre vertical line with a dot per item. Cards alternate left and right. The start year (first four characters of `item.start`) sits on the opposite side of the dot in huge bold type with a layered text-shadow for an embossed look.
- Card: small navy pill ("Work" or "Education", as now), title, place, date range, detail, and all existing bullets.
- The line fill draws with scroll using the existing `useScrollProgress`. Each card slides in from its own side on entering the viewport.
- Mobile: the line moves to the left edge, cards stack on the right, the year sits above each card at a smaller size.

## Achievements (`src/components/sections/Achievements.tsx`)

- Eyebrow and existing heading.
- Cards overlap by a negative margin and are fanned with small alternating rotations (about ±3°) and vertical offsets.
- Card: "01 / 06" counter top-right, rounded logo tile, `label`, `caption` in mono uppercase, `detail` in muted text, and the value in giant bold type with the suffix in a lighter weight. Count-up animation is kept.
- The pinned, scroll-linked horizontal drift is kept. The hovered card straightens, lifts and rises above its neighbours. Cards are not focusable, since they are not interactive.
- Mobile and reduced motion: a swipeable scroll-snap row with no overlap or rotation.

## Contact and footer (`src/components/sections/Contact.tsx`)

- Same content and order. Phone, LinkedIn and portfolio links become outlined pills. The email stays the large underlined link. "Download Résumé" stays the navy button.
- Footer keeps its monogram, nav links and the line "Built with Next.js, Tailwind CSS & Lenis." unchanged.

## Out of scope

- Any edit to `src/lib/data.ts`, the résumé PDF, images or video files.
- New sections, new copy, SEO or metadata changes beyond `themeColor`.
- react-three-fiber, rapier, or a mobile bottom-pill nav.

## Files

- Edit: `src/app/globals.css`, `src/app/layout.tsx` (`themeColor` only), `src/lib/scroll.tsx` (remove progress updater), `src/components/Navigation.tsx`, `src/components/hero/Hero.tsx`, all seven files in `src/components/sections/`.
- Add dependency: `framer-motion` in `package.json`. Add dev dependency: `playwright`, which the existing `.qa` scripts import but which is not currently installed.
- Add: `src/components/ui/SectionTag.tsx`, `.qa/check-content.mjs`, `.qa/check-redesign.mjs`.
- Update: `.qa/*.mjs` scripts where selectors change; `README.md` stack and section descriptions.

## Verification

- `npm run lint` and `npm run build` pass.
- The `.qa` scripts run clean after selector updates.
- Screenshots of every section at 1440px, 820px and 390px widths are reviewed against this spec.
- A text diff of the rendered page before and after shows no added or reworded copy, apart from the hero "Contact" link label and the "ILLUSTRATIVE UI" label, and no removed copy apart from the hero summary, hero contact row, "Scroll" cue, nav index numbers and nav Résumé button listed above.
- Keyboard pass: nav, skill tiles and chips, Work panels, ID card flip and the sound toggle are all reachable and operable.
- Reduced-motion pass: no pinned scroll, no sway, all content visible.
