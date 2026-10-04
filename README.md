# Bindu Attipatla — Portfolio

A single-page personal portfolio built with Next.js 15 (App Router), React 19,
TypeScript, and Tailwind CSS 4. Every fact on the page — names, dates,
employers, metrics, links — is pulled from [`src/lib/data.ts`](src/lib/data.ts),
which is itself transcribed verbatim from the résumé. Nothing is invented.

## Stack

- **Next.js 15 / React 19 / TypeScript** — App Router, static export-friendly.
- **Tailwind CSS 4** for layout utilities; bespoke visual treatment per
  section lives in component-scoped `<style jsx>` blocks, driven by the CSS
  custom properties in [`src/app/globals.css`](src/app/globals.css) (`--paper`,
  `--ink`, `--mute`, etc.).
- **Lenis** is the only animation dependency — it drives smooth scrolling and
  nothing else. Every other motion (reveal-on-scroll, count-up numbers, the
  periodic-table readout, the ink-flood hover, the pinned achievements
  gallery) is plain CSS transitions/keyframes plus `IntersectionObserver` and
  small `requestAnimationFrame` loops. No GSAP, no three.js, no WebGL, no
  cursor-tracking 3D.
- **Fonts are self-hosted**: Inter Tight (variable), Instrument Serif
  (regular + italic), and JetBrains Mono (variable) ship as local `.woff2`
  files under [`src/fonts`](src/fonts) and are loaded with `next/font/local`.
  No Google Fonts, no CDN.
- **Brand logos are real, licensed SVGs** under [`public/logos`](public/logos),
  sourced from the [devicon](https://github.com/devicons/devicon) (MIT) and
  [simple-icons](https://simpleicons.org/) (CC0) projects — see the
  `LICENSE-*.txt` files in that folder. `TechLogo` renders these with their
  official colors and an optional soft tint glow; everything else in the UI
  is white/black/gray.

## Getting started

```bash
npm install
npm run dev
```

Build/lint/typecheck:

```bash
npm run build   # next build (also type-checks and lints)
npm run lint    # eslint only
```

## Project structure

```
src/
  app/            # root layout, global styles, the single page route
  components/
    Navigation.tsx
    App.tsx       # assembles the 8 sections in order
    hero/Hero.tsx
    sections/     # About, Skills, Work, Certifications, Experience,
                   # Achievements, Contact (+ footer)
    ui/TechLogo.tsx
  lib/
    data.ts       # single source of truth for all résumé content
    hooks.ts      # prefersReducedMotion, useInView, useScrollProgress, useCountUp
    scroll.tsx    # Lenis provider + global reveal-on-scroll observer
  fonts/          # self-hosted woff2 files + OFL licenses
scripts/
  build-hero-assets.py   # rebuilds the hero video + stills from a source clip
public/
  hero/hero.mp4, hero.webm, poster.jpg
  portrait-bust.webp, og.jpg
  logos/          # real brand SVGs + LICENSE files
  Bindu_Sree_Attipatla_Resume.pdf
```

## Sections (in order)

1. **Hero** — looping self-intro video (muted autoplay per browser policy,
   with an explicit sound toggle since the clip has real audio), name, role,
   CTAs, and contact line.
2. **About** — presented as a hanging ID badge (lanyard + clip + portrait)
   next to the résumé summary and quick facts.
3. **Skills** — a "periodic table" of 82 tiles across 7 families. Tapping or
   focusing a tile pins it in a readout panel with its note and which real
   project used it.
4. **Work** — an accordion gallery over the two résumé projects, each
   expanding to show description, features, and tech chips.
5. **Certifications** — an "ink-flood" index: each row floods black from the
   left on hover/focus, pure CSS, no cursor tracking.
6. **Experience** — work + education merged into one chronological timeline
   with a rail that fills as you scroll (`useScrollProgress`).
7. **Achievements** — a "pinned" horizontal gallery: the section holds
   scroll for a stretch of vertical distance while a sticky track translates
   horizontally via a small rAF loop; falls back to a plain swipeable row
   under `prefers-reduced-motion`.
8. **Contact + footer** — direct contact CTA, résumé download, and the site
   colophon.

## Rebuilding the hero assets

The hero video/stills are derived from a single static-camera self-intro
clip using ffmpeg + numpy. To regenerate them from a new source clip:

```bash
python scripts/build-hero-assets.py --input path/to/intro.mp4
```

This will:

1. Detect the subject's bounding box across sampled frames (or use
   `--crop w:h:x:y` to override) and crop tightly, head to toe, centered.
2. Whiten the backdrop with `colorlevels` so it blends into `--paper`.
3. Build a seamless loop: the last 0.5s of picture crossfades into the first
   0.5s via ffmpeg's `xfade`, and the matching audio crossfade is done
   sample-accurately in numpy (an equal-power cosine/sine blend) rather than
   ffmpeg's `acrossfade`, which can drop audio. Nothing is retimed, so
   lip-sync is preserved.
4. Export `public/hero/hero.mp4` (H.264/AAC, `+faststart`) and
   `public/hero/hero.webm` (VP9/Opus), plus `public/portrait-bust.webp`
   (480×600) and `public/og.jpg` (1200×630) composited onto a `--paper`
   canvas.

Requires `ffmpeg`/`ffprobe` on `PATH` and `numpy` + `pillow`
(`python -m pip install numpy pillow`).

## Credits

- Fonts: Inter Tight, Instrument Serif, JetBrains Mono — SIL Open Font
  License (see `src/fonts/LICENSES`).
- Brand logos: devicon (MIT) and simple-icons (CC0) — see
  `public/logos/LICENSE-*.txt`.
- Smooth scroll: [Lenis](https://github.com/darkroomengineering/lenis) (MIT).
