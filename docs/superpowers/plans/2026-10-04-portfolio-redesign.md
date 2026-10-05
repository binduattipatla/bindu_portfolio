# Portfolio Visual Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle every section of the portfolio to the approved design brief (cream and navy palette, new layouts, new interactions) without changing any site content.

**Architecture:** Each section component is rewritten in place and keeps reading from `src/lib/data.ts`, which is never edited. Styling stays in `globals.css` tokens plus per-component styled-jsx. Framer Motion is added for springs and scroll-linked motion; the existing `.rv` reveal observer and Lenis stay. Every task is gated by two Playwright scripts: a content-preservation check that must pass before and after every change, and a per-section structural check written before the component.

**Tech Stack:** Next.js 15, React 19, TypeScript, Tailwind 4, styled-jsx, Lenis, framer-motion (new), Playwright (new dev dependency, for the `.qa` scripts only).

**Spec:** `docs/superpowers/specs/2026-10-04-portfolio-redesign-design.md`

## Global Constraints

- `src/lib/data.ts` is not edited. No file under `public/` is edited.
- No copy is added except: the hero "Contact" link label, the "Illustrative UI" label, the "→" on View Work, and the `01 / 06` card counters.
- No copy is removed except: the hero summary paragraph, the hero email/phone/LinkedIn row, the hero "Scroll" cue, the nav index numbers and the nav Résumé button. The greeting "Hi, I'm" is kept as part of the hero eyebrow.
- Palette values, exact: `--paper #F5F1E3`, `--card #FBF8EF`, `--navy #1E2235`, `--ink #111318`, `--ink-2 #3A3A48`, `--mute #6F645E`, `--taupe #8C7F78`, `--sand #CFC6BC`, `--soft #E8E2D6`, `--line rgba(30, 34, 53, 0.1)`.
- Breakpoints: nav pill at 860px, Work/Experience/Certifications/Achievements desktop layouts at 900px, About two columns at 720px and three at 1100px, Skills side panel at 1100px.
- styled-jsx scoped styles do not reach `motion.*` elements or elements rendered by a sub-component. Any class on such an element is styled in a `<style jsx global>` block, as `Achievements.tsx` already does.
- Reduced motion: `MotionConfig reducedMotion="user"` wraps the app; CSS animations are already neutralised in `globals.css`.
- No react-three-fiber, no rapier.
- Deviation from the spec, deliberate: skill-tile text is cream on the three darkest families and ink on the other four (the spec says four and three). Cream on `#8C7F78` is 3.4:1, which fails for the tiny tile label; ink on it is 4.7:1.
- Deviation from the spec, deliberate: Achievement cards lift on hover only, not on focus. They are not interactive, and making six non-interactive cards focusable adds tab stops with no function.

## Review Focus

1. **Reduced motion.** With the OS setting on, every section's content must be visible without scrolling tricks: no pinned Achievements scroll, no card left at opacity 0. Tests: `reduced` suite (Task 10) and the Experience suite (Task 9).
2. **Keyboard only.** The ID card must flip with Enter, a focused skill tile must update the preview, and a Work panel must open from the keyboard. Tests: About (Task 5), Skills (Task 6), Work (Task 7).
3. **Touch, no hover.** Work panels must open on tap and all Work content must be visible on a phone; the ID card must flip on tap. Tests: Work mobile check (Task 7), About check uses click (Task 5).
4. **Narrow and in-between widths.** No horizontal page overflow at 390px and 820px, including while Experience cards are mid-slide and with the 734px skills grid. Test: `check.mjs` gains an 820px viewport (Task 1) and runs in every task.
5. **Resizing across 900px while Achievements is pinned.** The track must drop its translate instead of staying shifted off-screen. Test: Achievements suite (Task 10).

---

## File map

| File | Responsibility after this plan |
|---|---|
| `src/app/globals.css` | Tokens, page glow, shared `.btn`, `.card`, `.section-tag`, `.accent`, reveal classes |
| `src/app/layout.tsx` | Only `themeColor` changes |
| `src/lib/scroll.tsx` | Lenis, reveal observer, `MotionConfig`; progress-bar updater removed |
| `src/lib/hooks.ts` | Gains `useMediaQuery` |
| `src/components/ui/SectionTag.tsx` | New. The `01 —— ABOUT` eyebrow |
| `src/components/Navigation.tsx` | Monogram + name, frosted pill, mobile sheet |
| `src/components/hero/Hero.tsx` | Watermark, soft-faded video, role, CTAs, sound button |
| `src/components/sections/*.tsx` | One section each, restyled |
| `.qa/check-content.mjs` | New. Asserts every string from `data.ts` and every fixed heading is still on the page |
| `.qa/check-redesign.mjs` | New. Per-section structural and interaction assertions |
| `.qa/check.mjs`, `.qa/check-interactions.mjs` | Updated for the tablet viewport and new Work behaviour |
| `README.md` | Stack and section descriptions updated |

All commands run from the repo root, `D:\Bindu\bindu-portfoliowebsite`, in Git Bash.

---

### Task 1: Branch, dependencies and the test harness

**Files:**
- Modify: `package.json` (via npm)
- Create: `.qa/check-content.mjs`
- Create: `.qa/check-redesign.mjs`
- Modify: `.qa/check.mjs:11-14`

**Interfaces:**
- Produces: `node .qa/check-content.mjs` (exit 0 when all content is present); `node .qa/check-redesign.mjs [suite]` (runs one named suite or all; exit 1 on any failure); the helpers `open`, `cols`, `scrollToId`, `check` and the `suites` object inside `check-redesign.mjs`, which later tasks add to above the `// --- runner ---` line.

- [ ] **Step 1: Create the branch**

```bash
git checkout -b redesign
```

- [ ] **Step 2: Install dependencies**

```bash
npm install framer-motion
npm install -D playwright
npx playwright install chromium
```

Expected: `package.json` gains `framer-motion` under `dependencies` and `playwright` under `devDependencies`.

- [ ] **Step 3: Write the content-preservation check**

Create `.qa/check-content.mjs`:

```js
// Asserts that every piece of site content is still on the page. It must pass
// before the redesign starts and after every task. Comparison ignores case
// and all whitespace, so CSS uppercase and re-wrapped paragraphs do not matter.
import { chromium } from "playwright";
import {
  PROFILE,
  NAV,
  SKILL_GROUPS,
  EXPERIENCE,
  PROJECTS,
  CERTIFICATIONS,
  ACHIEVEMENTS,
} from "../src/lib/data.ts";

const BASE = process.env.BASE ?? "http://localhost:3100";
const squash = (s) => s.replace(/\s+/g, "").toLowerCase();

const FIXED = [
  "Hi, I\u2019m",
  "Full-stack by trade, curious by default.",
  "A periodic table of the stack.",
  "82 elements, grouped by family. Tap or focus any tile for details.",
  "Projects worth a closer look.",
  "Credentials, verified.",
  "Five years, four chapters.",
  "Numbers from the field.",
  "Let\u2019s build something worth shipping.",
  "Open to full-stack and applied-AI roles, collaborations, and a good technical conversation.",
  "View Work",
  "Download Résumé",
  "BA / PORTFOLIO",
  `ID ${PROFILE.gradYear}`,
  `Est. class of ${PROFILE.gradYear}`,
  "Built with Next.js, Tailwind CSS & Lenis.",
  "01", "02", "03", "04", "05", "06", "07",
  "About", "Skills", "Work", "Certifications", "Experience", "Achievements", "Contact",
  "Education",
];

const expected = [
  ...FIXED,
  PROFILE.name,
  PROFILE.role,
  PROFILE.email,
  PROFILE.phone,
  PROFILE.linkedinLabel,
  PROFILE.portfolioLabel,
  PROFILE.resumeSummary,
  ...NAV.map((n) => n.label),
  ...SKILL_GROUPS.flatMap((g) => [g.family, ...g.skills.flatMap((s) => [s.name, s.symbol])]),
  ...EXPERIENCE.flatMap((e) => [e.range, e.title, e.place, e.detail, ...e.bullets]),
  ...PROJECTS.flatMap((p) => [p.index, p.kicker, p.title, p.description, ...p.features, ...p.tech.map((t) => t.label)]),
  ...CERTIFICATIONS.flatMap((c) => [c.title, c.issuer]),
  ...ACHIEVEMENTS.flatMap((a) => [a.label, a.caption, a.detail]),
];

const expectedHrefs = [
  `mailto:${PROFILE.email}`,
  PROFILE.phoneHref,
  PROFILE.linkedin,
  PROFILE.portfolio,
  PROFILE.resumeHref,
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE, { waitUntil: "networkidle" });

const { text, hrefs } = await page.evaluate(() => {
  const clone = document.body.cloneNode(true);
  clone.querySelectorAll("script, style, noscript").forEach((n) => n.remove());
  return {
    text: clone.textContent ?? "",
    hrefs: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")),
  };
});
await browser.close();

const haystack = squash(text);
const missing = expected.filter((s) => !haystack.includes(squash(s)));
const missingHrefs = expectedHrefs.filter((h) => !hrefs.includes(h));

console.log(`checked ${expected.length} strings and ${expectedHrefs.length} links`);
if (missing.length || missingHrefs.length) {
  console.log("MISSING TEXT:", missing);
  console.log("MISSING LINKS:", missingHrefs);
  console.log("RESULT: FAIL");
  process.exit(1);
}
console.log("RESULT: PASS");
```

- [ ] **Step 4: Write the redesign check runner**

Create `.qa/check-redesign.mjs`:

```js
// Structural and interaction checks for the redesign. One suite per section.
// Usage: node .qa/check-redesign.mjs [suite]
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3100";
const only = process.argv[2];
const NAVY = "rgb(30, 34, 53)";
const results = [];
const check = (label, pass, extra) => results.push({ label, pass: !!pass, extra });

async function open(browser, { width = 1440, height = 900, reducedMotion = "no-preference" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, reducedMotion });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => check(`page error: ${e.message}`, false));
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  return page;
}

const cols = (page, sel) =>
  page.evaluate((s) => getComputedStyle(document.querySelector(s)).gridTemplateColumns.split(" ").length, sel);

const scrollToId = async (page, id) => {
  await page.evaluate((i) => document.getElementById(i).scrollIntoView({ block: "start" }), id);
  await page.waitForTimeout(700);
};

const suites = {};

// --- runner ---
const browser = await chromium.launch();
for (const [name, run] of Object.entries(suites)) {
  if (only && only !== name) continue;
  const before = results.length;
  await run(browser);
  console.log(`\n== ${name} ==`);
  for (const r of results.slice(before)) {
    console.log(`[${r.pass ? "PASS" : "FAIL"}] ${r.label}${r.extra !== undefined ? " " + JSON.stringify(r.extra) : ""}`);
  }
}
await browser.close();

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed > 0 || results.length === 0 ? 1 : 0);
```

`NAVY`, `cols` and `scrollToId` are unused until later tasks add suites; that is expected.

- [ ] **Step 5: Add a tablet viewport to the overflow check**

In `.qa/check.mjs`, replace the `viewports` array:

```js
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];
```

- [ ] **Step 6: Start the dev server and record the baseline**

Start the server in a second terminal (or in the background) and leave it running for the whole plan:

```bash
npx next dev -p 3100
```

Then:

```bash
node .qa/check-content.mjs
node .qa/check.mjs
```

Expected: `check-content` prints `RESULT: PASS` against the untouched site. `check.mjs` prints `RESULT: PASS` for all three viewports. If `check-content` fails here, the list in the script is wrong, not the site: fix the script until it passes before going on.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .qa/check-content.mjs .qa/check-redesign.mjs .qa/check.mjs docs/superpowers
git commit -m "chore: add framer-motion, playwright and redesign check harness"
```

---

### Task 2: Design tokens, shared styles and the section eyebrow

**Files:**
- Modify: `src/app/globals.css` (whole file)
- Modify: `src/app/layout.tsx:59`
- Modify: `src/lib/scroll.tsx`
- Modify: `src/lib/hooks.ts` (append)
- Create: `src/components/ui/SectionTag.tsx`
- Modify: the eyebrow line in each of `src/components/sections/{About,Skills,Work,Certifications,Experience,Achievements,Contact}.tsx`
- Test: `.qa/check-redesign.mjs` (`tokens` suite)

**Interfaces:**
- Produces: CSS custom properties `--paper --paper-glow --card --navy --ink --ink-2 --mute --faint --accent --taupe --sand --soft --line --shadow-float --ease --gutter --section-pad`; classes `.shell .section .section-tag .section-tag__rule .accent .btn .btn-primary .btn-secondary .card .card--active .rv .rv-mask`.
- Produces: `SectionTag({ index: string; label: string; i?: number })` from `@/components/ui/SectionTag`.
- Produces: `useMediaQuery(query: string): boolean` from `@/lib/hooks` (false on the server and first client render).
- Note: `--glow` is already used by `TechLogo` for brand tints, so the page highlight token is named `--paper-glow`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---` in `.qa/check-redesign.mjs`:

```js
suites.tokens = async (browser) => {
  const page = await open(browser);
  const t = await page.evaluate(() => {
    const cs = getComputedStyle(document.documentElement);
    const btn = document.querySelector(".btn-primary");
    return {
      paper: cs.getPropertyValue("--paper").trim().toLowerCase(),
      navy: cs.getPropertyValue("--navy").trim().toLowerCase(),
      btnBg: btn ? getComputedStyle(btn).backgroundColor : null,
      rules: document.querySelectorAll(".section-tag__rule").length,
      theme: document.querySelector('meta[name="theme-color"]')?.getAttribute("content"),
      progressVar: document.documentElement.style.getPropertyValue("--scroll-progress"),
    };
  });
  check("--paper is #f5f1e3", t.paper === "#f5f1e3", t.paper);
  check("--navy is #1e2235", t.navy === "#1e2235", t.navy);
  check("primary button is navy", t.btnBg === NAVY, t.btnBg);
  check("seven section eyebrows have a rule", t.rules === 7, t.rules);
  check("theme-color matches paper", t.theme === "#f5f1e3", t.theme);
  check("scroll-progress updater is gone", t.progressVar === "", t.progressVar);
  await page.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs tokens`
Expected: FAIL on all six checks (`--paper` is `#f4f2ee`, `--navy` is empty, no rules).

- [ ] **Step 3: Replace `src/app/globals.css`**

```css
@import "tailwindcss";

:root {
  --paper: #f5f1e3;
  --paper-glow: #fcfaf1;
  --card: #fbf8ef;
  --navy: #1e2235;
  --ink: #111318;
  --ink-2: #3a3a48;
  --mute: #6f645e;
  --faint: #6f645e;
  --accent: #8c7f78;
  --taupe: #8c7f78;
  --sand: #cfc6bc;
  --soft: #e8e2d6;
  --line: rgba(30, 34, 53, 0.1);
  --shadow-float: 0 40px 80px -40px rgba(30, 34, 53, 0.25);
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --gutter: clamp(18px, 4vw, 64px);
  --section-pad: clamp(96px, 14vh, 160px);

  --font-display: var(--font-inter-tight), ui-sans-serif, system-ui, sans-serif;
  --font-serif-accent: var(--font-instrument-serif), Georgia, serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, "SFMono-Regular", monospace;
}

@theme inline {
  --color-paper: var(--paper);
  --color-card: var(--card);
  --color-navy: var(--navy);
  --color-ink: var(--ink);
  --color-ink-2: var(--ink-2);
  --color-mute: var(--mute);
  --color-faint: var(--faint);
  --color-soft: var(--soft);
  --font-display-theme: var(--font-display);
  --font-serif-theme: var(--font-serif-accent);
  --font-mono-theme: var(--font-mono);
}

@layer base {
  * {
    box-sizing: border-box;
  }

  html {
    background: var(--paper);
    scroll-behavior: auto;
    max-width: 100vw;
    overflow-x: hidden;
  }

  body {
    max-width: 100vw;
    background: transparent;
    color: var(--ink);
    font-family: var(--font-display);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  /* Paper under a lamp: one soft, fixed highlight behind everything. */
  body::before {
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    pointer-events: none;
    background: radial-gradient(90% 70% at 50% 12%, var(--paper-glow) 0%, transparent 70%);
  }

  a {
    color: inherit;
    text-decoration: none;
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
  }

  img,
  video {
    max-width: 100%;
    display: block;
  }

  ::selection {
    background: var(--navy);
    color: var(--paper);
  }

  :focus-visible {
    outline: 2px solid var(--navy);
    outline-offset: 3px;
    border-radius: 2px;
  }

  h1,
  h2,
  h3,
  h4 {
    font-weight: 700;
    letter-spacing: -0.045em;
    line-height: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
      animation-duration: 0.001ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.001ms !important;
      scroll-behavior: auto !important;
    }
  }
}

@layer components {
  .shell {
    width: 100%;
    max-width: 1320px;
    margin-inline: auto;
    padding-inline: var(--gutter);
  }

  .section {
    padding-block: var(--section-pad);
    position: relative;
    scroll-margin-top: 88px;
  }

  .section-tag {
    display: inline-flex;
    align-items: center;
    gap: 0.9em;
    font-family: var(--font-mono);
    font-size: 0.74rem;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--mute);
  }

  .section-tag__rule {
    width: 40px;
    height: 1px;
    background: var(--sand);
  }

  .accent {
    font-family: var(--font-serif-accent);
    font-style: italic;
    font-weight: 400;
    letter-spacing: -0.01em;
    color: var(--accent);
  }

  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.5em;
    border-radius: 999px;
    padding: 0.85em 1.6em;
    font-size: 0.92rem;
    font-weight: 600;
    white-space: nowrap;
    transition: transform 0.4s var(--ease), background-color 0.3s var(--ease), color 0.3s var(--ease),
      border-color 0.3s var(--ease), box-shadow 0.3s var(--ease);
    will-change: transform;
  }

  .btn:hover {
    transform: translateY(-2px);
  }

  .btn-primary {
    background: var(--navy);
    color: var(--paper);
  }

  .btn-primary:hover {
    box-shadow: 0 14px 30px -10px rgba(30, 34, 53, 0.5);
  }

  .btn-secondary {
    background: transparent;
    color: var(--ink);
    border: 1px solid var(--sand);
  }

  .btn-secondary:hover {
    background: var(--navy);
    color: var(--paper);
    border-color: var(--navy);
  }

  .card {
    background: var(--card);
    border-radius: 24px;
    box-shadow: inset 0 0 0 1px var(--line);
  }

  .card--active {
    box-shadow: inset 0 0 0 1px var(--line), var(--shadow-float);
  }

  .tech-logo {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
    position: relative;
    flex-shrink: 0;
  }

  .tech-logo img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .tech-logo--brand[data-glow="true"]::before {
    content: "";
    position: absolute;
    inset: -30%;
    background: radial-gradient(circle, color-mix(in srgb, var(--glow) 35%, transparent) 0%, transparent 70%);
    z-index: -1;
  }

  .tech-logo--concept {
    color: var(--mute);
  }

  .tech-logo__glyph {
    width: 62%;
    height: 62%;
  }

  /* Reveal-on-scroll: fade + rise, staggered via --i. Runs once. */
  .rv {
    opacity: 0;
    transform: translateY(24px);
    transition: opacity 0.9s var(--ease), transform 0.9s var(--ease);
    transition-delay: calc(var(--i, 0) * 70ms);
  }

  .rv.is-in {
    opacity: 1;
    transform: translateY(0);
  }

  .rv-mask {
    position: relative;
    overflow: hidden;
  }

  .rv-mask > * {
    display: inline-block;
    transform: translateY(100%);
    transition: transform 0.85s var(--ease);
    transition-delay: calc(var(--i, 0) * 70ms);
  }

  .rv-mask.is-in > * {
    transform: translateY(0);
  }
}
```

- [ ] **Step 4: Update `themeColor`**

In `src/app/layout.tsx`, change `themeColor: "#f4f2ee",` to:

```ts
  themeColor: "#f5f1e3",
```

- [ ] **Step 5: Update `src/lib/scroll.tsx`**

Add the import below the Lenis import:

```ts
import { MotionConfig } from "framer-motion";
```

Delete the whole second `useEffect` (the one that begins with the comment `// Top scroll-progress bar.` and sets `--scroll-progress`).

In the doc comment above `ScrollProvider`, replace `drives the top scroll-progress bar via a CSS variable, and runs` with `tells Framer Motion to honour the OS reduced-motion setting, and runs`.

Replace the final `return` with:

```tsx
  return (
    <MotionConfig reducedMotion="user">
      <LenisContext.Provider value={{ scrollToTarget }}>{children}</LenisContext.Provider>
    </MotionConfig>
  );
```

- [ ] **Step 6: Add `useMediaQuery` to `src/lib/hooks.ts`**

Append:

```ts
/** Live result of a CSS media query. False on the server and on the first client render. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
```

- [ ] **Step 7: Create `src/components/ui/SectionTag.tsx`**

```tsx
/** Section eyebrow: number, thin rule, label. Reveals with the global `.rv` observer. */
export function SectionTag({ index, label, i = 0 }: { index: string; label: string; i?: number }) {
  return (
    <p className="section-tag rv" style={{ ["--i" as string]: i }}>
      <span>{index}</span>
      <span className="section-tag__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  );
}
```

- [ ] **Step 8: Use `SectionTag` in all seven sections**

In each file below, add `import { SectionTag } from "@/components/ui/SectionTag";` after the existing imports, and replace the three-line eyebrow paragraph

```tsx
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            01 — About
          </p>
```

with the matching line:

| File | Replacement |
|---|---|
| `About.tsx` | `<SectionTag index="01" label="About" />` |
| `Skills.tsx` | `<SectionTag index="02" label="Skills" />` |
| `Work.tsx` | `<SectionTag index="03" label="Work" />` |
| `Certifications.tsx` | `<SectionTag index="04" label="Certifications" />` |
| `Experience.tsx` | `<SectionTag index="05" label="Experience" />` |
| `Achievements.tsx` | `<SectionTag index="06" label="Achievements" />` |
| `Contact.tsx` | `<SectionTag index="07" label="Contact" />` |

- [ ] **Step 9: Run the checks**

```bash
node .qa/check-redesign.mjs tokens
node .qa/check-content.mjs
npm run lint
```

Expected: `tokens` 6/6 passed; content `RESULT: PASS`; lint clean. The page will look half-converted (old layouts in new colours, a dead progress bar in the nav). That is expected until the later tasks land.

- [ ] **Step 10: Commit**

```bash
git add src .qa/check-redesign.mjs
git commit -m "feat: cream and navy design tokens, section eyebrow, motion config"
```

---

### Task 3: Navigation

**Files:**
- Modify: `src/components/Navigation.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`nav` suite)

**Interfaces:**
- Consumes: `NAV`, `PROFILE` from `@/lib/data`; `useScrollTo` from `@/lib/scroll`.
- Produces: classes `.nav__brand .nav__mark .nav__name .nav__links .nav__link.is-active .nav__toggle #mobile-nav .nav__sheet-link` (the last three are used by `.qa/check-interactions.mjs`).

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.nav = async (browser) => {
  const page = await open(browser);
  const top = await page.evaluate(() => ({
    name: getComputedStyle(document.querySelector(".nav__name")).opacity,
    blur: getComputedStyle(document.querySelector(".nav__links")).backdropFilter,
    removed: document.querySelectorAll(".nav__progress, .nav__resume, .nav__link-index").length,
    links: document.querySelectorAll(".nav__link").length,
  }));
  check("name shows beside the monogram at the top", top.name === "1", top.name);
  check("link pill is frosted", top.blur.includes("blur"), top.blur);
  check("progress line, nav résumé and link numbers are gone", top.removed === 0, top.removed);
  check("six nav links", top.links === 6, top.links);

  await scrollToId(page, "skills");
  const scrolled = await page.evaluate(() => {
    const active = document.querySelector(".nav__link.is-active");
    return {
      name: getComputedStyle(document.querySelector(".nav__name")).opacity,
      activeText: active?.textContent,
      activeBg: active ? getComputedStyle(active).backgroundColor : null,
    };
  });
  check("name hides after scrolling", scrolled.name === "0", scrolled.name);
  check("active link is Skills", scrolled.activeText === "Skills", scrolled.activeText);
  check("active link is a navy pill", scrolled.activeBg === NAVY, scrolled.activeBg);
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  const m = await mobile.evaluate(() => ({
    pill: getComputedStyle(document.querySelector(".nav__links")).display,
    toggle: getComputedStyle(document.querySelector(".nav__toggle")).display,
  }));
  check("mobile hides the pill and shows the menu button", m.pill === "none" && m.toggle !== "none", m);
  await mobile.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs nav`
Expected: FAIL (`.nav__name` does not exist, so the first evaluate throws or the checks fail).

- [ ] **Step 3: Replace `src/components/Navigation.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { NAV, PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

/**
 * Fixed chrome: the monogram (with the full name beside it until the page
 * scrolls) on the left, and a frosted pill of section links on the right
 * whose active link fills navy. Below 860px the pill gives way to a
 * full-screen index-card style menu.
 */
export function Navigation() {
  const scrollTo = useScrollTo();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sections = NAV.map((item) => document.getElementById(item.href)).filter(
      (el): el is HTMLElement => !!el
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        }
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (href: string) => {
    setOpen(false);
    scrollTo(href);
  };

  return (
    <header className={`nav ${scrolled ? "nav--scrolled" : ""}`}>
      <div className="nav__bar">
        <button
          type="button"
          className="nav__brand"
          onClick={() => go("hero")}
          aria-label={`${PROFILE.name} — back to top`}
        >
          <span className="nav__mark">{PROFILE.initials}</span>
          <span className="nav__name">{PROFILE.name}</span>
        </button>

        <nav className="nav__links" aria-label="Primary">
          {NAV.map((item) => (
            <button
              key={item.href}
              type="button"
              className={`nav__link ${active === item.href ? "is-active" : ""}`}
              aria-current={active === item.href ? "true" : undefined}
              onClick={() => go(item.href)}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className={`nav__toggle ${open ? "is-open" : ""}`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          <span />
          <span />
        </button>
      </div>

      <div id="mobile-nav" className={`nav__sheet ${open ? "is-open" : ""}`}>
        <nav className="nav__sheet-links" aria-label="Mobile">
          {NAV.map((item) => (
            <button key={item.href} type="button" className="nav__sheet-link" onClick={() => go(item.href)}>
              <span className="nav__sheet-index">{item.index}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <a href={PROFILE.resumeHref} download className="btn btn-primary nav__sheet-resume">
          Download Résumé
        </a>
      </div>

      <style jsx>{`
        .nav {
          position: fixed;
          inset: 0 0 auto 0;
          z-index: 100;
          pointer-events: none;
        }

        .nav__bar {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          padding: 16px var(--gutter);
        }

        .nav__brand,
        .nav__links,
        .nav__toggle {
          pointer-events: auto;
        }

        .nav__brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
        }

        .nav__mark {
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 0.9rem;
          letter-spacing: 0.04em;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          background: color-mix(in srgb, var(--card) 80%, transparent);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: inset 0 0 0 1px var(--line);
          transition: background-color 0.3s var(--ease), color 0.3s var(--ease), transform 0.3s var(--ease);
        }

        .nav__brand:hover .nav__mark {
          background: var(--navy);
          color: var(--paper);
          transform: translateY(-1px);
        }

        .nav__name {
          font-weight: 600;
          font-size: 0.95rem;
          letter-spacing: -0.01em;
          white-space: nowrap;
          transition: opacity 0.4s var(--ease), transform 0.4s var(--ease);
        }

        .nav--scrolled .nav__name {
          opacity: 0;
          transform: translateX(-8px);
        }

        .nav__links {
          display: none;
          align-items: center;
          gap: 2px;
          padding: 5px;
          border-radius: 999px;
          background: color-mix(in srgb, var(--card) 72%, transparent);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: inset 0 0 0 1px var(--line), 0 18px 40px -24px rgba(30, 34, 53, 0.35);
        }

        .nav__link {
          padding: 0.55em 1em;
          font-size: 0.84rem;
          font-weight: 500;
          color: var(--ink-2);
          border-radius: 999px;
          transition: color 0.25s var(--ease), background-color 0.25s var(--ease);
        }

        .nav__link:hover {
          color: var(--ink);
          background: var(--soft);
        }

        .nav__link.is-active {
          color: var(--paper);
          background: var(--navy);
        }

        .nav__toggle {
          display: inline-flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 42px;
          height: 42px;
          border-radius: 50%;
          background: color-mix(in srgb, var(--card) 80%, transparent);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .nav__toggle span {
          display: block;
          width: 18px;
          height: 1.5px;
          background: var(--ink);
          transition: transform 0.3s var(--ease), opacity 0.3s var(--ease);
        }

        .nav__toggle.is-open span:first-child {
          transform: translateY(3.25px) rotate(45deg);
        }

        .nav__toggle.is-open span:last-child {
          transform: translateY(-3.25px) rotate(-45deg);
        }

        .nav__sheet {
          position: fixed;
          inset: 0;
          background: var(--paper);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 96px var(--gutter) 48px;
          transform: translateY(-8px);
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.35s var(--ease), transform 0.35s var(--ease);
        }

        .nav__sheet.is-open {
          opacity: 1;
          transform: translateY(0);
          pointer-events: auto;
        }

        .nav__sheet-links {
          display: flex;
          flex-direction: column;
        }

        .nav__sheet-link {
          display: flex;
          align-items: baseline;
          gap: 16px;
          padding: 18px 0;
          border-bottom: 1px solid var(--line);
          font-size: 1.6rem;
          font-weight: 700;
          letter-spacing: -0.03em;
          text-align: left;
        }

        .nav__sheet-index {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          font-weight: 400;
          color: var(--mute);
        }

        .nav__sheet-resume {
          width: 100%;
        }

        @media (min-width: 860px) {
          .nav__links {
            display: inline-flex;
          }

          .nav__toggle {
            display: none;
          }

          .nav__sheet {
            display: none;
          }
        }
      `}</style>
    </header>
  );
}
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs nav
node .qa/check-content.mjs
node .qa/check-interactions.mjs
npm run lint
```

Expected: `nav` 8/8 passed; content PASS; the mobile-sheet checks in `check-interactions` still pass (other checks in that file may fail until Task 7 updates it; only the three "Mobile" lines matter here); lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/Navigation.tsx .qa/check-redesign.mjs
git commit -m "feat: monogram and frosted pill navigation"
```

---

### Task 4: Hero

**Files:**
- Modify: `src/components/hero/Hero.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`hero` suite)

**Interfaces:**
- Consumes: `PROFILE`, `useScrollTo`, tokens and `.btn`, `.section-tag`, `.rv`, `.rv-mask`, `.accent` from Task 2.
- Produces: `.hero__sound` and `.hero__video` (both used by `.qa/check-interactions.mjs`), `.hero__watermark`, `.hero__figure`, `.hero__title`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.hero = async (browser) => {
  const page = await open(browser);
  const h = await page.evaluate(() => {
    const q = (s) => document.querySelector(s);
    const video = q(".hero__video");
    const vcs = getComputedStyle(video);
    const sound = q(".hero__sound");
    const title = q(".hero__title").getBoundingClientRect();
    const fig = q(".hero__figure").getBoundingClientRect();
    return {
      watermark: q(".hero__watermark")?.textContent,
      watermarkHidden: q(".hero__watermark")?.getAttribute("aria-hidden"),
      h1: q("#hero h1")?.textContent.replace(/\s+/g, ""),
      lines: document.querySelectorAll(".hero__title .rv-mask").length,
      removed: document.querySelectorAll(".hero__summary, .hero__contact, .hero__scroll, .hero__frame").length,
      mask: vcs.maskImage || vcs.webkitMaskImage,
      soundBg: getComputedStyle(sound).backgroundColor,
      soundW: sound.getBoundingClientRect().width,
      links: [...document.querySelectorAll(".hero__links > *")].map((n) => n.textContent.trim()),
      // The person fills roughly the middle third of the 4:5 frame.
      titleClearsPerson: title.right <= fig.left + fig.width * 0.34,
      heroH: q("#hero").getBoundingClientRect().height,
    };
  });
  check("watermark reads BINDU and is decorative", h.watermark === "BINDU" && h.watermarkHidden === "true", h.watermark);
  check("h1 is the role", h.h1.startsWith("FullStackSoftware&AppliedAIEngineer"), h.h1);
  check("role is set on two lines", h.lines === 2, h.lines);
  check("summary, contact row, scroll cue and frame are gone", h.removed === 0, h.removed);
  check("video edges are feathered with a mask", String(h.mask).includes("gradient"), h.mask);
  check("sound button is a navy circle", h.soundBg === NAVY && h.soundW <= 48, { bg: h.soundBg, w: h.soundW });
  check("text links are Contact and Résumé", h.links.join("|") === "Contact|Résumé ↓", h.links);
  check("role text does not sit on the figure", h.titleClearsPerson);
  check("hero fills the viewport", h.heroH >= 900, h.heroH);

  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(900);
  const scale = await page.evaluate(() => {
    const m = getComputedStyle(document.querySelector(".hero__figure")).transform;
    return m === "none" ? 1 : Number(m.replace("matrix(", "").split(",")[0]);
  });
  check("figure scales down on scroll", scale < 0.99, scale);
  await page.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs hero`
Expected: FAIL (`.hero__watermark` and `.hero__figure` do not exist).

- [ ] **Step 3: Replace `src/components/hero/Hero.tsx`**

```tsx
"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

// The role is set over two lines, broken after the ampersand.
const amp = PROFILE.role.indexOf("&");
const ROLE_LINES =
  amp === -1 ? [PROFILE.role] : [PROFILE.role.slice(0, amp + 1), PROFILE.role.slice(amp + 1).trim()];

/**
 * Hero: the first name as a giant watermark, the looping self-intro video
 * standing in front of it with feathered edges (the clip has a white studio
 * backdrop, not transparency), the role bottom-left and the CTAs bottom-right.
 * The clip has real audio, so the floating button toggles sound.
 */
export function Hero() {
  const scrollTo = useScrollTo();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92]);
  const y = useTransform(scrollYProgress, [0, 1], [0, 60]);

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    if (!next) {
      el.play().catch(() => {});
    }
    setMuted(next);
  };

  return (
    <section id="hero" className="hero" ref={sectionRef}>
      <div className="hero__watermark" aria-hidden="true">
        {PROFILE.firstName}
      </div>

      <div className="hero__stage">
        <motion.div className="hero__figure" style={reduced ? undefined : { scale, y }}>
          <video
            ref={videoRef}
            className="hero__video"
            width={768}
            height={960}
            autoPlay
            muted
            loop
            playsInline
            poster="/hero/poster.jpg"
            aria-label={`${PROFILE.name} introducing herself`}
          >
            <source src="/hero/hero.webm" type="video/webm" />
            <source src="/hero/hero.mp4" type="video/mp4" />
          </video>
        </motion.div>
      </div>

      <button
        type="button"
        className="hero__sound"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? "Turn sound on" : "Turn sound off"}
      >
        {muted ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            <path d="m16 9 5 6M21 9l-5 6" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M4 10v4h4l5 4V6l-5 4H4Z" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
          </svg>
        )}
      </button>

      <div className="shell hero__foot">
        <div className="hero__id">
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            Hi, I&rsquo;m {PROFILE.name}
          </p>
          <h1 className="hero__title">
            {ROLE_LINES.map((line, i) => (
              <span key={line} className="rv-mask" style={{ ["--i" as string]: i + 1 }}>
                <span>
                  {line}
                  {i === ROLE_LINES.length - 1 && (
                    <span className="accent" aria-hidden="true">
                      .
                    </span>
                  )}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div className="hero__cta rv" style={{ ["--i" as string]: 3 }}>
          <button type="button" className="btn btn-primary" onClick={() => scrollTo("work")}>
            View Work <span aria-hidden="true">→</span>
          </button>
          <div className="hero__links">
            <button type="button" onClick={() => scrollTo("contact")}>
              Contact
            </button>
            <a href={PROFILE.resumeHref} download>
              Résumé ↓
            </a>
          </div>
        </div>
      </div>

      <style jsx>{`
        .hero {
          position: relative;
          min-height: 100svh;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          overflow: hidden;
          padding-bottom: clamp(28px, 5vh, 56px);
        }

        .hero__watermark {
          position: absolute;
          left: 50%;
          top: 42%;
          transform: translate(-50%, -50%);
          z-index: 0;
          font-size: 27vw;
          font-weight: 800;
          letter-spacing: -0.04em;
          line-height: 0.8;
          text-transform: uppercase;
          white-space: nowrap;
          color: var(--soft);
          user-select: none;
          pointer-events: none;
        }

        .hero__stage {
          position: absolute;
          inset: 64px 0 clamp(220px, 32svh, 280px) 0;
          z-index: 1;
          display: flex;
          justify-content: center;
          align-items: flex-end;
          pointer-events: none;
        }

        .hero__video {
          width: 100%;
          height: 100%;
          object-fit: cover;
          -webkit-mask-image: radial-gradient(ellipse 48% 74% at 50% 50%, #000 66%, transparent 100%);
          mask-image: radial-gradient(ellipse 48% 74% at 50% 50%, #000 66%, transparent 100%);
        }

        .hero__sound {
          position: absolute;
          top: 88px;
          right: var(--gutter);
          z-index: 3;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          background: var(--navy);
          color: var(--paper);
          box-shadow: 0 14px 30px -12px rgba(30, 34, 53, 0.5);
          transition: transform 0.3s var(--ease);
        }

        .hero__sound:hover {
          transform: translateY(-2px);
        }

        .hero__foot {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .hero__title {
          font-size: clamp(2rem, 3.3vw, 3.3rem);
          margin-top: 0.45em;
          line-height: 1.02;
        }

        .hero__title .rv-mask {
          display: block;
          padding-bottom: 0.08em;
        }

        .hero__cta {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
        }

        .hero__links {
          display: flex;
          gap: 22px;
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--ink-2);
        }

        .hero__links :global(a:hover),
        .hero__links button:hover {
          color: var(--ink);
          text-decoration: underline;
          text-underline-offset: 4px;
        }

        @media (min-width: 900px) {
          .hero__stage {
            inset: 5svh 0 0 0;
          }

          .hero__foot {
            flex-direction: row;
            justify-content: space-between;
            align-items: flex-end;
          }

          .hero__id {
            max-width: min(34vw, 470px);
          }

          .hero__cta {
            align-items: flex-end;
          }
        }
      `}</style>

      <style jsx global>{`
        .hero__figure {
          height: 100%;
          aspect-ratio: 4 / 5;
          max-width: 100%;
          transform-origin: 50% 100%;
          will-change: transform;
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs hero
node .qa/check-content.mjs
npm run lint
```

Expected: `hero` 10/10 passed; content PASS; lint clean.

If "role text does not sit on the figure" fails, lower the upper bound of `.hero__title`'s `font-size` clamp (for example to `3rem`) or narrow `.hero__id`'s `max-width` until it passes. Do not move the figure off centre.

- [ ] **Step 5: Look at it**

```bash
node .qa/check.mjs
```

Open `.qa/shots/section-hero.png` and `.qa/shots/full-mobile.png`. Confirm: the watermark is visible either side of the figure; the white backdrop fades out with no hard rectangle; the role and CTAs are readable; on mobile nothing overlaps. If a hard edge shows along the top of the video, lower the mask's opaque stop from `66%` toward `58%`.

- [ ] **Step 6: Commit**

```bash
git add src/components/hero/Hero.tsx .qa/check-redesign.mjs
git commit -m "feat: watermark hero with soft-faded video"
```

---

### Task 5: About and the ID card

**Files:**
- Modify: `src/components/sections/About.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`about` suite)

**Interfaces:**
- Consumes: `PROFILE`, `SectionTag`, tokens, `.btn`, `.rv`.
- Produces: `.about__grid`, `.about__text`, `.about__fact`, `.badge__flip` (a `button` with `aria-pressed`), `.badge__face--back`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.about = async (browser) => {
  const page = await open(browser);
  await scrollToId(page, "about");
  const a = await page.evaluate(() => {
    const strip = (s) => s.replace(/\s+/g, "");
    const paras = [...document.querySelectorAll(".about__text")].map((p) => p.textContent);
    return {
      paras: paras.length,
      joined: strip(paras.join(" ")),
      facts: [...document.querySelectorAll(".about__fact dt")].map((n) => n.textContent),
      buttons: [...document.querySelectorAll(".about__actions a")].map((n) => n.textContent.trim()),
      pressed: document.querySelector(".badge__flip")?.getAttribute("aria-pressed"),
      back: document.querySelector(".badge__face--back")?.textContent ?? "",
      headBg: getComputedStyle(document.querySelector(".badge__head")).backgroundColor,
    };
  });
  check("summary is split into two paragraphs", a.paras === 2, a.paras);
  check("the two paragraphs are the unchanged summary", a.joined.startsWith("FullStackSoftwareEngineerwith5+years") && a.joined.endsWith("feedbackcapture."), a.joined.slice(0, 40));
  check("facts are Role, Email, Phone, LinkedIn", a.facts.join("|") === "Role|Email|Phone|LinkedIn", a.facts);
  check("buttons are Résumé and LinkedIn only", a.buttons.join("|") === "Résumé ↓|LinkedIn ↗", a.buttons);
  check("card starts on its front", a.pressed === "false", a.pressed);
  check("card back carries the contact details", a.back.includes("binduattipatla@gmail.com") && a.back.includes("(732) 306-1014"));
  check("card header strip is navy", a.headBg === NAVY, a.headBg);
  check("three columns at 1440", (await cols(page, ".about__grid")) === 3);

  await page.locator(".badge__flip").click();
  check("click flips the card", (await page.locator(".badge__flip").getAttribute("aria-pressed")) === "true");
  await page.locator(".badge__flip").focus();
  await page.keyboard.press("Enter");
  check("Enter flips it back", (await page.locator(".badge__flip").getAttribute("aria-pressed")) === "false");
  await page.context().close();

  const tablet = await open(browser, { width: 820, height: 1180 });
  check("two columns at 820", (await cols(tablet, ".about__grid")) === 2);
  await tablet.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  check("one column at 390", (await cols(mobile, ".about__grid")) === 1);
  await mobile.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs about`
Expected: FAIL (one `.about__text`, no `.badge__flip`).

- [ ] **Step 3: Replace `src/components/sections/About.tsx`**

```tsx
"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { PROFILE } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";

// The summary is shown as two paragraphs, split at its first sentence break.
const cut = PROFILE.resumeSummary.indexOf(". ");
const SUMMARY =
  cut === -1
    ? [PROFILE.resumeSummary]
    : [PROFILE.resumeSummary.slice(0, cut + 1), PROFILE.resumeSummary.slice(cut + 2)];

const TILT = { stiffness: 150, damping: 16 };

/**
 * The hanging ID badge. It sways on its lanyard (CSS), leans toward the
 * cursor (springs) and flips on click or Enter/Space to show contact details
 * on the back. Every printed value comes from PROFILE.
 */
function IdCard() {
  const reduced = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const tiltX = useSpring(0, TILT);
  const tiltY = useSpring(0, TILT);
  const flip = useSpring(0, { stiffness: 110, damping: 17 });
  const rotateY = useTransform(() => tiltY.get() + flip.get());

  useEffect(() => {
    const target = flipped ? 180 : 0;
    if (reduced) flip.jump(target);
    else flip.set(target);
  }, [flipped, reduced, flip]);

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    tiltY.set(((e.clientX - rect.left) / rect.width - 0.5) * 24);
    tiltX.set(((e.clientY - rect.top) / rect.height - 0.5) * -24);
  };

  const onLeave = () => {
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <div className="badge">
      <div className="badge__strap" aria-hidden="true">
        <span className="badge__stitch" />
      </div>
      <div className="badge__clip" aria-hidden="true" />
      <button
        type="button"
        className="badge__flip"
        onClick={() => setFlipped((v) => !v)}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        aria-pressed={flipped}
        aria-label={`ID card for ${PROFILE.name}. ${
          flipped ? "Showing the back. Press to show the front." : "Showing the front. Press to show the back."
        }`}
      >
        <motion.span className="badge__card" style={{ rotateX: tiltX, rotateY }}>
          <span className="badge__face badge__face--front">
            <span className="badge__head">
              <span className="badge__mono">{PROFILE.initials}</span>
              <span className="badge__org">BA / PORTFOLIO</span>
              <span className="badge__id">ID {PROFILE.gradYear}</span>
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="badge__photo" src="/portrait-bust.webp" alt={`Portrait of ${PROFILE.name}`} />
            <span className="badge__name">{PROFILE.name}</span>
            <span className="badge__role">{PROFILE.role}</span>
            <span className="badge__barcode" aria-hidden="true">
              {Array.from({ length: 28 }).map((_, i) => (
                <span key={i} style={{ width: i % 5 === 0 ? 3 : 1.5 }} />
              ))}
            </span>
            <span className="badge__footer">Est. class of {PROFILE.gradYear}</span>
          </span>

          <span className="badge__face badge__face--back">
            <span className="badge__mono badge__mono--lg">{PROFILE.initials}</span>
            <span className="badge__name">{PROFILE.name}</span>
            <span className="badge__rows">
              <span className="badge__row">
                <span>Email</span>
                <span>{PROFILE.email}</span>
              </span>
              <span className="badge__row">
                <span>Phone</span>
                <span>{PROFILE.phone}</span>
              </span>
              <span className="badge__row">
                <span>LinkedIn</span>
                <span>{PROFILE.linkedinLabel}</span>
              </span>
            </span>
          </span>
        </motion.span>
      </button>
    </div>
  );
}

/** About: summary and links, the ID badge, and the contact facts as a ruled list. */
export function About() {
  return (
    <section id="about" className="section about">
      <div className="shell about__grid">
        <div className="about__copy">
          <SectionTag index="01" label="About" />
          <h2 className="about__heading rv" style={{ ["--i" as string]: 1 }}>
            Full-stack by trade, <span className="accent">curious</span> by default.
          </h2>
          {SUMMARY.map((para, i) => (
            <p
              key={i}
              className={`about__text rv ${i > 0 ? "about__text--soft" : ""}`}
              style={{ ["--i" as string]: i + 2 }}
            >
              {para}
            </p>
          ))}
          <div className="about__actions rv" style={{ ["--i" as string]: 4 }}>
            <a href={PROFILE.resumeHref} download className="btn btn-primary">
              Résumé ↓
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-secondary">
              LinkedIn ↗
            </a>
          </div>
        </div>

        <div className="about__badge-wrap rv" style={{ ["--i" as string]: 2 }}>
          <IdCard />
        </div>

        <dl className="about__facts rv" style={{ ["--i" as string]: 3 }}>
          <div className="about__fact">
            <dt>Role</dt>
            <dd>{PROFILE.role}</dd>
          </div>
          <div className="about__fact">
            <dt>Email</dt>
            <dd>
              <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
            </dd>
          </div>
          <div className="about__fact">
            <dt>Phone</dt>
            <dd>
              <a href={PROFILE.phoneHref}>{PROFILE.phone}</a>
            </dd>
          </div>
          <div className="about__fact">
            <dt>LinkedIn</dt>
            <dd>
              <a href={PROFILE.linkedin} target="_blank" rel="noreferrer">
                {PROFILE.linkedinLabel}
              </a>
            </dd>
          </div>
        </dl>
      </div>

      <style jsx>{`
        .about__grid {
          display: grid;
          grid-template-columns: 1fr;
          grid-template-areas: "copy" "badge" "facts";
          gap: 56px;
          align-items: start;
        }

        .about__copy {
          grid-area: copy;
        }

        .about__badge-wrap {
          grid-area: badge;
          display: flex;
          justify-content: center;
        }

        .about__facts {
          grid-area: facts;
          margin: 0;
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

        .about__text--soft {
          color: var(--mute);
          margin-top: 1em;
        }

        .about__actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 2em;
        }

        .about__fact {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 16px;
          padding: 14px 0;
          border-top: 1px solid var(--line);
          font-size: 0.92rem;
        }

        .about__fact:last-child {
          border-bottom: 1px solid var(--line);
        }

        .about__fact dt {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
          flex-shrink: 0;
        }

        .about__fact dd {
          margin: 0;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .about__fact a:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        @media (min-width: 720px) {
          .about__grid {
            grid-template-columns: minmax(0, 1fr) auto;
            grid-template-areas:
              "copy badge"
              "facts badge";
            column-gap: 56px;
            row-gap: 40px;
          }
        }

        @media (min-width: 1100px) {
          .about__grid {
            grid-template-columns: minmax(0, 1.15fr) auto minmax(0, 0.85fr);
            grid-template-areas: "copy badge facts";
            gap: 64px;
          }

          /* Let the lanyard hang from the top edge of the section. */
          .about__badge-wrap {
            margin-top: calc(var(--section-pad) * -1);
          }

          .about__facts {
            margin-top: 3.2em;
          }
        }
      `}</style>

      <style jsx global>{`
        .badge {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          transform-origin: top center;
          animation: badgeSway 7s ease-in-out infinite;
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

        @media (prefers-reduced-motion: reduce) {
          .badge {
            animation: none;
          }
        }

        .badge__strap {
          position: relative;
          width: 40px;
          height: 120px;
          background: repeating-linear-gradient(
            135deg,
            var(--navy) 0px,
            var(--navy) 10px,
            var(--ink-2) 10px,
            var(--ink-2) 20px
          );
          border-radius: 0 0 4px 4px;
        }

        .badge__stitch {
          position: absolute;
          inset: 0 6px 6px;
          border: 1px dashed rgba(245, 241, 227, 0.4);
          border-top: 0;
        }

        .badge__clip {
          width: 58px;
          height: 22px;
          margin-top: -4px;
          background: var(--taupe);
          border-radius: 5px;
          box-shadow: inset 0 0 0 1px var(--line), 0 6px 10px -6px rgba(30, 34, 53, 0.4);
        }

        .badge__flip {
          display: block;
          margin-top: 10px;
          perspective: 1000px;
          border-radius: 24px;
        }

        .badge__card {
          display: block;
          position: relative;
          width: min(290px, 74vw);
          transform-style: preserve-3d;
          will-change: transform;
        }

        .badge__face {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 0 20px 20px;
          background: var(--card);
          border-radius: 24px;
          box-shadow: inset 0 0 0 1px var(--line), var(--shadow-float);
          overflow: hidden;
          backface-visibility: hidden;
          -webkit-backface-visibility: hidden;
        }

        .badge__face--back {
          position: absolute;
          inset: 0;
          justify-content: center;
          padding: 24px 20px;
          transform: rotateY(180deg);
        }

        .badge__head {
          align-self: stretch;
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 0 -20px 18px;
          padding: 14px 18px;
          background: var(--navy);
          color: var(--paper);
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .badge__id {
          margin-left: auto;
          opacity: 0.7;
        }

        .badge__mono {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 0.62rem;
          box-shadow: inset 0 0 0 1px rgba(245, 241, 227, 0.4);
        }

        .badge__mono--lg {
          width: 52px;
          height: 52px;
          font-size: 0.95rem;
          background: var(--navy);
          color: var(--paper);
        }

        .badge__photo {
          width: 132px;
          height: 165px;
          object-fit: cover;
          border-radius: 16px;
          box-shadow: 0 0 0 1px var(--line);
        }

        .badge__name {
          margin-top: 14px;
          font-weight: 700;
          font-size: 1.02rem;
          letter-spacing: 0.04em;
          text-transform: uppercase;
        }

        .badge__role {
          margin-top: 4px;
          max-width: 24ch;
          font-size: 0.76rem;
          color: var(--mute);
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
          background: var(--navy);
        }

        .badge__footer {
          margin-top: 8px;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .badge__rows {
          align-self: stretch;
          display: grid;
          margin-top: 16px;
        }

        .badge__row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          padding: 9px 0;
          border-top: 1px solid var(--line);
          font-size: 0.72rem;
          text-align: right;
          overflow-wrap: anywhere;
        }

        .badge__row > span:first-child {
          flex-shrink: 0;
          font-family: var(--font-mono);
          font-size: 0.6rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        @media (min-width: 1100px) {
          .badge__strap {
            height: calc(var(--section-pad) + 70px);
          }
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs about
node .qa/check-content.mjs
node .qa/check.mjs
npm run lint
```

Expected: `about` 12/12 passed; content PASS; no overflow at any of the three widths; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/About.tsx .qa/check-redesign.mjs
git commit -m "feat: three-column About with tilting, flipping ID card"
```

---

### Task 6: Skills periodic table

**Files:**
- Modify: `src/components/sections/Skills.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`skills` suite)

**Interfaces:**
- Consumes: `SKILL_GROUPS`, `PROJECTS`, `TechLogo`, `SectionTag`, tokens.
- Produces: `.skills__chip` (button, `aria-pressed`), `.skills__tile` (button, `data-tone="0".."6"`, `.is-dim`, `.is-active`), `.skills__grid`, `.skills__scroller`, `.skills__preview`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.skills = async (browser) => {
  const page = await open(browser);
  await scrollToId(page, "skills");
  check("82 tiles", (await page.locator(".skills__tile").count()) === 82);
  check("seven family chips", (await page.locator(".skills__chip").count()) === 7);
  check("ten columns at 1440", (await cols(page, ".skills__grid")) === 10);
  const side = await page.evaluate(() => {
    const g = document.querySelector(".skills__scroller").getBoundingClientRect();
    const p = document.querySelector(".skills__preview").getBoundingClientRect();
    return p.left >= g.right;
  });
  check("preview panel sits to the right of the grid", side);

  const chip = page.locator(".skills__chip").first();
  await chip.click();
  await page.waitForTimeout(500);
  const dim = await page.evaluate(() => {
    const d = [...document.querySelectorAll(".skills__tile.is-dim")];
    return { count: d.length, opacity: d[0] ? getComputedStyle(d[0]).opacity : null };
  });
  check("chip reports pressed", (await chip.getAttribute("aria-pressed")) === "true");
  check("choosing Languages dims the other 73 tiles to 15%", dim.count === 73 && dim.opacity === "0.15", dim);
  await chip.click();
  check("clicking the chip again clears the filter", (await page.locator(".skills__tile.is-dim").count()) === 0);

  await page.locator(".skills__tile").nth(11).hover();
  const hovered = await page.locator(".skills__preview").textContent();
  check("hovering FastAPI fills the preview", hovered.includes("FastAPI") && hovered.includes("Backend & APIs") && hovered.includes("Used in"), hovered);

  await page.locator(".skills__tile").nth(56).focus();
  const focused = await page.locator(".skills__preview").textContent();
  check("focusing Azure from the keyboard fills the preview", focused.includes("Azure") && focused.includes("App Services"), focused);
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  const scroll = await mobile.evaluate(() => {
    const s = document.querySelector(".skills__scroller");
    return { inner: s.scrollWidth, outer: s.clientWidth, doc: document.documentElement.scrollWidth, win: window.innerWidth };
  });
  check("grid scrolls sideways inside its own box on mobile", scroll.inner > scroll.outer && scroll.doc <= scroll.win, scroll);
  await mobile.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs skills`
Expected: FAIL (no `.skills__chip`, no `.skills__scroller`).

- [ ] **Step 3: Replace `src/components/sections/Skills.tsx`**

```tsx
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
```

`TechLogo` sets its own width and height inline, which is why the preview overrides them with `!important` to keep one component and two sizes.

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs skills
node .qa/check-content.mjs
node .qa/check.mjs
npm run lint
```

Expected: `skills` 10/10 passed; content PASS; no overflow at any width; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Skills.tsx .qa/check-redesign.mjs
git commit -m "feat: single periodic grid with family filters and preview panel"
```

---

### Task 7: Work panels

**Files:**
- Modify: `src/components/sections/Work.tsx` (whole file)
- Modify: `.qa/check-interactions.mjs:40-53`
- Test: `.qa/check-redesign.mjs` (`work` suite)

**Interfaces:**
- Consumes: `PROJECTS`, `Project`, `TechLogo`, `SectionTag`, `useMediaQuery` (Task 2), tokens.
- Produces: `.work__row`, `.work__panel(.is-open)`, `.work__strip` (button with `aria-expanded`, `aria-controls`), `.work__body`, `.work__mock`, `.work__mock-label`, `.work__mock-node`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.work = async (browser) => {
  const page = await open(browser);
  await scrollToId(page, "work");
  const widths = () =>
    page.evaluate(() => [...document.querySelectorAll(".work__panel")].map((p) => Math.round(p.getBoundingClientRect().width)));
  const expanded = () =>
    page.evaluate(() => [...document.querySelectorAll(".work__strip")].map((b) => b.getAttribute("aria-expanded")));

  const w0 = await widths();
  check("two panels, the first open and wide", w0.length === 2 && w0[0] > w0[1] * 3, w0);
  check("first reports expanded, second collapsed", (await expanded()).join() === "true,false", await expanded());
  const rowH = await page.evaluate(() => document.querySelector(".work__row").getBoundingClientRect().height);
  check("row is a tall gallery", rowH >= 560, rowH);

  const m = await page.evaluate(() => ({
    label: document.querySelector(".work__mock-label")?.textContent,
    nodes: document.querySelector(".work__panel").querySelectorAll(".work__mock-node").length,
    github: document.getElementById("work").textContent.includes("GitHub"),
    rotated: getComputedStyle(document.querySelector(".work__strip-title")).writingMode,
  }));
  check("mock is labelled Illustrative UI", m.label === "Illustrative UI", m.label);
  check("first mock has one node per tech entry (6)", m.nodes === 6, m.nodes);
  check("no GitHub button without a github link", m.github === false);
  check("strip title is set vertically", m.rotated === "vertical-rl", m.rotated);

  await page.locator(".work__strip").nth(1).click();
  await page.waitForTimeout(1200);
  const w1 = await widths();
  check("clicking the second strip opens it", (await expanded()).join() === "false,true" && w1[1] > w1[0] * 3, w1);

  await page.locator(".work__panel").first().hover();
  await page.waitForTimeout(1200);
  check("hovering the first panel opens it", (await expanded()).join() === "true,false");

  await page.mouse.move(5, 5);
  await page.locator(".work__strip").nth(1).focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(400);
  check("Enter on the second strip opens it", (await expanded()).join() === "false,true");
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  await scrollToId(mobile, "work");
  const mob = await mobile.evaluate(() => ({
    bodies: [...document.querySelectorAll(".work__body")].map((b) => {
      const cs = getComputedStyle(b);
      return cs.visibility === "visible" && cs.opacity === "1" && b.getBoundingClientRect().height > 100;
    }),
    expanded: [...document.querySelectorAll(".work__strip")].map((b) => b.getAttribute("aria-expanded")),
    stacked: (() => {
      const [a, b] = [...document.querySelectorAll(".work__panel")].map((p) => p.getBoundingClientRect());
      return b.top >= a.bottom;
    })(),
  }));
  check("mobile stacks the panels", mob.stacked);
  check("mobile shows every panel's content", mob.bodies.every(Boolean) && mob.expanded.join() === "true,true", mob);
  await mobile.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs work`
Expected: FAIL (no `.work__panel`).

- [ ] **Step 3: Replace `src/components/sections/Work.tsx`**

```tsx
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
```

The whole stylesheet is global because the panels are `motion.div`s and the mock is a sub-component.

- [ ] **Step 4: Update the old accordion check**

In `.qa/check-interactions.mjs`, replace the block from `// Work accordion open/close` down to the closing brace of its `if (accCount > 0)` with:

```js
  // Work panels: one is always open, clicking a collapsed strip opens it
  await page.locator("#work").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const accordionBtns = page.locator('[id="work"] button[aria-expanded]');
  const accCount = await accordionBtns.count();
  check("Work gallery has toggle buttons", accCount > 0, { accCount });
  if (accCount > 1) {
    const last = accordionBtns.last();
    const expBefore = await last.getAttribute("aria-expanded");
    await last.click();
    await page.waitForTimeout(400);
    const expAfter = await last.getAttribute("aria-expanded");
    check("Work strip opens on click", expBefore === "false" && expAfter === "true", { expBefore, expAfter });
  }
```

- [ ] **Step 5: Run the checks**

```bash
node .qa/check-redesign.mjs work
node .qa/check-content.mjs
node .qa/check.mjs
npm run lint
```

Expected: `work` 12/12 passed; content PASS; no overflow; lint clean.

- [ ] **Step 6: Commit**

```bash
git add src/components/sections/Work.tsx .qa/check-redesign.mjs .qa/check-interactions.mjs
git commit -m "feat: horizontal expanding Work gallery"
```

---

### Task 8: Certifications

**Files:**
- Modify: `src/components/sections/Certifications.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`certs` suite)

**Interfaces:**
- Consumes: `CERTIFICATIONS`, `TechLogo`, `SectionTag`, tokens.
- Produces: `.certs__grid`, `.certs__head`, `.certs__row`, `.certs__flood`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.certs = async (browser) => {
  const page = await open(browser);
  await scrollToId(page, "certifications");
  check("two columns at 1440", (await cols(page, ".certs__grid")) === 2);
  check("heading column is sticky", (await page.evaluate(() => getComputedStyle(document.querySelector(".certs__head")).position)) === "sticky");
  check("three rows", (await page.locator(".certs__row").count()) === 3);

  await page.locator(".certs__row").first().hover();
  await page.waitForTimeout(800);
  const hover = await page.evaluate(() => {
    const row = document.querySelector(".certs__row");
    const flood = row.querySelector(".certs__flood");
    return {
      bg: getComputedStyle(flood).backgroundColor,
      scaleX: Number(getComputedStyle(flood).transform.replace("matrix(", "").split(",")[0]),
      color: getComputedStyle(row).color,
      accent: getComputedStyle(row, "::before").width,
    };
  });
  check("hover floods the row navy", hover.bg === NAVY && hover.scaleX > 0.99, hover);
  check("hovered row text turns cream", hover.color === "rgb(245, 241, 227)", hover.color);
  check("hovered row has a 3px accent line", hover.accent === "3px", hover.accent);
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  check("one column at 390", (await cols(mobile, ".certs__grid")) === 1);
  await mobile.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs certs`
Expected: FAIL (no `.certs__grid`).

- [ ] **Step 3: Replace `src/components/sections/Certifications.tsx`**

```tsx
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
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs certs
node .qa/check-content.mjs
npm run lint
```

Expected: `certs` 7/7 passed; content PASS; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Certifications.tsx .qa/check-redesign.mjs
git commit -m "feat: sticky two-column Certifications with navy flood"
```

---

### Task 9: Experience timeline

**Files:**
- Modify: `src/components/sections/Experience.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`experience` suite)

**Interfaces:**
- Consumes: `EXPERIENCE`, `useScrollProgress`, `SectionTag`, `.card`, tokens.
- Produces: `.experience__timeline`, `.experience__rail`, `.experience__rail-fill`, `.experience__item(.is-left|.is-right)`, `.experience__year`, `.experience__card`.
- Note: the slide direction is set once in `initial`. Below 900px a CSS `transform: none !important` cancels the sideways slide (cards then only fade), which avoids both a hydration mismatch and horizontal overflow on phones.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.experience = async (browser) => {
  const sides = (page) =>
    page.evaluate(() => {
      const rail = document.querySelector(".experience__rail").getBoundingClientRect();
      const railX = rail.left + rail.width / 2;
      return [...document.querySelectorAll(".experience__card")].map((c) => {
        const r = c.getBoundingClientRect();
        return r.left + r.width / 2 < railX ? "L" : "R";
      });
    });
  const walk = async (page) => {
    const n = await page.locator(".experience__item").count();
    for (let i = 0; i < n; i++) {
      await page.locator(".experience__item").nth(i).scrollIntoViewIfNeeded();
      await page.waitForTimeout(900);
    }
    return page.evaluate(() => [...document.querySelectorAll(".experience__card")].map((c) => getComputedStyle(c).opacity));
  };

  const page = await open(browser);
  await scrollToId(page, "experience");
  const e = await page.evaluate(() => ({
    years: [...document.querySelectorAll(".experience__year")].map((y) => y.textContent),
    hidden: [...document.querySelectorAll(".experience__year")].every((y) => y.getAttribute("aria-hidden") === "true"),
    yearSize: parseFloat(getComputedStyle(document.querySelector(".experience__year")).fontSize),
    kindBg: getComputedStyle(document.querySelector(".experience__kind")).backgroundColor,
    bullets: document.querySelectorAll(".experience__bullets li").length,
  }));
  check("years are 2020, 2021, 2023, 2025", e.years.join() === "2020,2021,2023,2025", e.years);
  check("years are decorative", e.hidden);
  check("years are huge on desktop", e.yearSize >= 64, e.yearSize);
  check("kind tag is a navy pill", e.kindBg === NAVY, e.kindBg);
  check("all 18 bullets are present", e.bullets === 18, e.bullets);
  check("cards alternate left and right of the line", (await sides(page)).join("") === "LRLR", await sides(page));
  check("every card is fully visible after scrolling through", (await walk(page)).every((o) => o === "1"));
  const fill = await page.evaluate(() =>
    Number(getComputedStyle(document.querySelector(".experience__rail-fill")).transform.replace("matrix(", "").split(",")[3])
  );
  check("line has drawn with scroll", fill > 0.3, fill);
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  await scrollToId(mobile, "experience");
  check("mobile puts every card to the right of the line", (await sides(mobile)).join("") === "RRRR", await sides(mobile));
  await walk(mobile);
  const over = await mobile.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  check("no sideways overflow on mobile", over);
  await mobile.context().close();

  const reduced = await open(browser, { reducedMotion: "reduce" });
  await scrollToId(reduced, "experience");
  check("reduced motion still shows every card", (await walk(reduced)).every((o) => o === "1"));
  await reduced.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs experience`
Expected: FAIL (no `.experience__year`).

- [ ] **Step 3: Replace `src/components/sections/Experience.tsx`**

```tsx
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
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs experience
node .qa/check-content.mjs
node .qa/check.mjs
npm run lint
```

Expected: `experience` 11/11 passed; content PASS; no overflow at 1440, 820 and 390; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Experience.tsx .qa/check-redesign.mjs
git commit -m "feat: centre-line Experience timeline with embossed years"
```

---

### Task 10: Achievements

**Files:**
- Modify: `src/components/sections/Achievements.tsx` (whole file)
- Test: `.qa/check-redesign.mjs` (`achievements` and `reduced` suites)

**Interfaces:**
- Consumes: `ACHIEVEMENTS`, `Achievement`, `TechLogo`, `useCountUp`, `prefersReducedMotion`, `SectionTag`, `.card`, tokens.
- Produces: `.achievements__wrapper`, `.achievements__sticky`, `.achievements__track`, `.achievement`, `.achievement__count`, `.achievement__value span` (first span is the count-up number; `.qa/check-interactions.mjs` reads it).

- [ ] **Step 1: Write the failing tests**

Add above `// --- runner ---`:

```js
suites.achievements = async (browser) => {
  const pin = async (page) => {
    const top = await page.evaluate(() => document.querySelector(".achievements__wrapper").getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), top + 500);
    await page.waitForTimeout(900);
  };
  const trackTransform = (page) =>
    page.evaluate(() => getComputedStyle(document.querySelector(".achievements__track")).transform);

  const page = await open(browser);
  await pin(page);
  const a = await page.evaluate(() => {
    const cards = [...document.querySelectorAll(".achievement")];
    return {
      count: cards.length,
      counters: cards.map((c) => c.querySelector(".achievement__count")?.textContent),
      overlap: cards[1].offsetLeft < cards[0].offsetLeft + cards[0].offsetWidth,
      rotated: getComputedStyle(cards[0]).transform !== "none",
      valueLast: cards[0].lastElementChild.classList.contains("achievement__value"),
    };
  });
  check("six cards", a.count === 6, a.count);
  check("counters run 01 / 06 to 06 / 06", a.counters[0] === "01 / 06" && a.counters[5] === "06 / 06", a.counters);
  check("cards overlap like a dealt hand", a.overlap);
  check("cards are fanned", a.rotated);
  check("the big number sits at the bottom of the card", a.valueLast);
  check("track drifts while pinned", (await trackTransform(page)) !== "none", await trackTransform(page));

  await page.locator(".achievement").nth(1).hover();
  await page.waitForTimeout(500);
  const z = await page.evaluate(() => getComputedStyle(document.querySelectorAll(".achievement")[1]).zIndex);
  check("hovered card rises above its neighbours", z === "5", z);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  check("resizing below 900px drops the drift", (await trackTransform(page)) === "none", await trackTransform(page));
  await page.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  const m = await mobile.evaluate(() => ({
    wrapperH: document.querySelector(".achievements__wrapper").getBoundingClientRect().height,
    overflowX: getComputedStyle(document.querySelector(".achievements__sticky")).overflowX,
    cardTransform: getComputedStyle(document.querySelector(".achievement")).transform,
  }));
  check("mobile is a swipe row, not a pinned scroll", m.wrapperH < 844 && m.overflowX === "auto", m);
  check("mobile cards are not rotated", m.cardTransform === "none", m.cardTransform);
  await mobile.context().close();
};

suites.reduced = async (browser) => {
  const page = await open(browser, { reducedMotion: "reduce" });
  const r = await page.evaluate(() => ({
    hiddenReveals: document.querySelectorAll(".rv:not(.is-in), .rv-mask:not(.is-in)").length,
    wrapperH: document.querySelector(".achievements__wrapper").getBoundingClientRect().height,
    cardTransform: getComputedStyle(document.querySelector(".achievement")).transform,
    figure: getComputedStyle(document.querySelector(".hero__figure")).transform,
  }));
  check("every reveal is already shown", r.hiddenReveals === 0, r.hiddenReveals);
  check("Achievements is not pinned", r.wrapperH < 900, r.wrapperH);
  check("Achievement cards are not rotated", r.cardTransform === "none", r.cardTransform);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(500);
  const fig = await page.evaluate(() => getComputedStyle(document.querySelector(".hero__figure")).transform);
  check("hero figure does not scale on scroll", fig === "none" || fig === "matrix(1, 0, 0, 1, 0, 0)", fig);
  await page.context().close();
};
```

- [ ] **Step 2: Run them to see them fail**

Run: `node .qa/check-redesign.mjs achievements` and `node .qa/check-redesign.mjs reduced`
Expected: both FAIL (no `.achievement__count`; cards not fanned; wrapper is 260vh on mobile).

- [ ] **Step 3: Replace `src/components/sections/Achievements.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { ACHIEVEMENTS, type Achievement } from "@/lib/data";
import { SectionTag } from "@/components/ui/SectionTag";
import { TechLogo } from "@/components/ui/TechLogo";
import { prefersReducedMotion, useCountUp } from "@/lib/hooks";

// Resting tilt and vertical offset per card, so the row reads as a dealt hand.
const FAN = [
  { rotate: -4, y: 10 },
  { rotate: 2.5, y: -14 },
  { rotate: -2, y: 18 },
  { rotate: 3.5, y: -6 },
  { rotate: -3, y: 14 },
  { rotate: 2, y: -10 },
];

const pad = (n: number) => String(n).padStart(2, "0");

function AchievementCard({ item, index, total }: { item: Achievement; index: number; total: number }) {
  const { ref, value } = useCountUp(item.value, 1200);
  const display = item.value % 1 === 0 ? Math.round(value) : value.toFixed(1);
  const fan = FAN[index % FAN.length];

  return (
    <motion.article
      className="achievement card card--active"
      initial={false}
      animate={{ rotate: fan.rotate, y: fan.y, scale: 1 }}
      whileHover={{ rotate: 0, y: fan.y - 22, scale: 1.03 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
    >
      <div className="achievement__top">
        <div className="achievement__logo">
          <TechLogo logo={item.logo} glyph={item.glyph} label={item.label} size={28} glow />
        </div>
        <span className="achievement__count">
          {pad(index + 1)} / {pad(total)}
        </span>
      </div>
      <p className="achievement__label">{item.label}</p>
      <p className="achievement__caption">{item.caption}</p>
      <p className="achievement__detail">{item.detail}</p>
      <p className="achievement__value">
        {item.prefix}
        <span ref={ref}>{display}</span>
        <span className="achievement__suffix">{item.suffix}</span>
      </p>
    </motion.article>
  );
}

/**
 * Achievements — a fanned row of overlapping cards. On desktop the section
 * pins while a CSS-sticky track drifts sideways, driven by a small rAF loop.
 * Below 900px, and under prefers-reduced-motion, it is a plain swipeable row
 * with no overlap or tilt.
 */
export function Achievements() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const wrapper = wrapperRef.current;
    const track = trackRef.current;
    if (!wrapper || !track) return;

    const desktop = window.matchMedia("(min-width: 900px)");
    let raf = 0;
    const update = () => {
      raf = 0;
      if (!desktop.matches) {
        track.style.transform = "";
        return;
      }
      const rect = wrapper.getBoundingClientRect();
      const vh = window.innerHeight;
      const scrollable = rect.height - vh;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -rect.top / scrollable)) : 0;
      const viewportWidth = track.parentElement?.clientWidth ?? track.clientWidth;
      const maxTranslate = Math.max(0, track.scrollWidth - viewportWidth);
      track.style.transform = `translateX(${-progress * maxTranslate}px)`;
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="achievements" className="achievements">
      <div className="shell achievements__head">
        <SectionTag index="06" label="Achievements" />
        <h2 className="achievements__heading rv" style={{ ["--i" as string]: 1 }}>
          Numbers from the <span className="accent">field</span>.
        </h2>
      </div>

      <div ref={wrapperRef} className="achievements__wrapper">
        <div className="achievements__sticky">
          <div ref={trackRef} className="achievements__track">
            {ACHIEVEMENTS.map((item, i) => (
              <AchievementCard key={item.id} item={item} index={i} total={ACHIEVEMENTS.length} />
            ))}
            <div className="achievements__spacer" aria-hidden="true" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .achievements__head {
          padding-bottom: clamp(24px, 4vh, 40px);
        }

        .achievements__heading {
          font-size: clamp(1.9rem, 4vw, 2.6rem);
          margin: 0.5em 0 0;
          max-width: 18ch;
        }

        .achievements__sticky {
          overflow-x: auto;
          scroll-snap-type: x mandatory;
          padding-block: 16px 48px;
        }

        .achievements__track {
          display: flex;
          gap: 14px;
          padding-left: var(--gutter);
          width: max-content;
        }

        .achievements__spacer {
          flex: 0 0 var(--gutter);
        }

        @media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
          .achievements__wrapper {
            position: relative;
            height: 260vh;
          }

          .achievements__sticky {
            position: sticky;
            top: 0;
            height: 100vh;
            display: flex;
            align-items: center;
            overflow: hidden;
            scroll-snap-type: none;
            padding-block: 0;
          }

          .achievements__track {
            gap: 0;
            padding-left: calc(var(--gutter) + 24px);
            will-change: transform;
          }
        }
      `}</style>

      <style jsx global>{`
        .achievement {
          position: relative;
          flex: 0 0 min(78vw, 300px);
          display: flex;
          flex-direction: column;
          padding: 26px 26px 28px;
          scroll-snap-align: start;
        }

        .achievement:hover {
          z-index: 5;
        }

        .achievement__top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 22px;
        }

        .achievement__logo {
          width: 56px;
          height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--paper);
          border-radius: 16px;
          box-shadow: inset 0 0 0 1px var(--line);
        }

        .achievement__count {
          font-family: var(--font-mono);
          font-size: 0.68rem;
          letter-spacing: 0.08em;
          color: var(--mute);
        }

        .achievement__label {
          font-size: 1.05rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          line-height: 1.2;
        }

        .achievement__caption {
          margin-top: 10px;
          font-family: var(--font-mono);
          font-size: 0.66rem;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--mute);
        }

        .achievement__detail {
          margin-top: 10px;
          margin-bottom: 28px;
          font-size: 0.84rem;
          color: var(--mute);
          line-height: 1.55;
        }

        .achievement__value {
          margin-top: auto;
          font-family: var(--font-display);
          font-size: clamp(3.2rem, 6vw, 4.4rem);
          font-weight: 800;
          letter-spacing: -0.05em;
          line-height: 0.9;
        }

        .achievement__suffix {
          font-weight: 300;
          color: var(--taupe);
        }

        @media (min-width: 900px) and (prefers-reduced-motion: no-preference) {
          .achievement {
            min-height: 400px;
          }

          .achievement + .achievement {
            margin-left: -36px;
          }
        }

        @media (max-width: 899px), (prefers-reduced-motion: reduce) {
          /* Flat, upright cards for the swipe row; overrides Framer's inline tilt. */
          .achievement {
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
}
```

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs achievements
node .qa/check-redesign.mjs reduced
node .qa/check-content.mjs
node .qa/check.mjs
node .qa/check-interactions.mjs
npm run lint
```

Expected: `achievements` 10/10 passed; `reduced` 4/4 passed; content PASS; no overflow; every line of `check-interactions` passes; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Achievements.tsx .qa/check-redesign.mjs
git commit -m "feat: fanned Achievements cards with mobile swipe row"
```

---

### Task 11: Contact and footer

**Files:**
- Modify: `src/components/sections/Contact.tsx`
- Test: `.qa/check-redesign.mjs` (`contact` suite)

**Interfaces:**
- Consumes: `NAV`, `PROFILE`, `SectionTag`, `.btn`, `.btn-secondary`.
- Produces: `.contact__pill`.

- [ ] **Step 1: Write the failing test**

Add above `// --- runner ---`:

```js
suites.contact = async (browser) => {
  const page = await open(browser);
  await scrollToId(page, "contact");
  const c = await page.evaluate(() => {
    const pills = [...document.querySelectorAll(".contact__pill")];
    return {
      pills: pills.map((p) => p.textContent.trim()),
      radius: pills[0] ? parseFloat(getComputedStyle(pills[0]).borderTopLeftRadius) : 0,
      border: pills[0] ? getComputedStyle(pills[0]).borderTopWidth : null,
      email: document.querySelector(".contact__email")?.getAttribute("href"),
      meta: document.querySelector(".footer__meta")?.textContent ?? "",
      resumeBg: getComputedStyle(document.querySelector(".contact__resume")).backgroundColor,
    };
  });
  check("phone, LinkedIn and portfolio are pills", c.pills.join("|") === "(732) 306-1014|linkedin.com/in/bindu-a-a26811204|bindua-portfolio.vercel.app", c.pills);
  check("pills are outlined and fully rounded", c.radius >= 100 && c.border === "1px", { radius: c.radius, border: c.border });
  check("email is still the mailto link", c.email === "mailto:binduattipatla@gmail.com", c.email);
  check("footer line is unchanged", c.meta.includes("Built with Next.js, Tailwind CSS & Lenis."), c.meta);
  check("Download Résumé is navy", c.resumeBg === NAVY, c.resumeBg);
  await page.context().close();
};
```

- [ ] **Step 2: Run it to see it fail**

Run: `node .qa/check-redesign.mjs contact`
Expected: FAIL (no `.contact__pill`).

- [ ] **Step 3: Edit `src/components/sections/Contact.tsx`**

Replace the three links inside `.contact__row` so each carries the pill classes:

```tsx
          <div className="contact__row rv" style={{ ["--i" as string]: 4 }}>
            <a href={PROFILE.phoneHref} className="btn btn-secondary contact__pill">
              {PROFILE.phone}
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="btn btn-secondary contact__pill">
              {PROFILE.linkedinLabel}
            </a>
            <a href={PROFILE.portfolio} target="_blank" rel="noreferrer" className="btn btn-secondary contact__pill">
              {PROFILE.portfolioLabel}
            </a>
          </div>
```

In the `<style jsx>` block, replace the `.contact__row`, `.contact__link` and `.contact__link:hover` rules with:

```css
        .contact__row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 2em;
        }

        .contact__pill {
          padding: 0.65em 1.2em;
          font-size: 0.86rem;
          font-weight: 500;
        }
```

In the same block make these four value changes:

| Rule | Property | New value |
|---|---|---|
| `.contact__email` | `border-bottom` | `2px solid var(--navy)` |
| `.footer__brand` | `border` | `1px solid var(--sand)` |
| `.footer__brand:hover` | `background` | `var(--navy)` |
| `.footer__meta` | `color` | `var(--mute)` |

- [ ] **Step 4: Run the checks**

```bash
node .qa/check-redesign.mjs contact
node .qa/check-content.mjs
npm run lint
```

Expected: `contact` 5/5 passed; content PASS; lint clean.

- [ ] **Step 5: Commit**

```bash
git add src/components/sections/Contact.tsx .qa/check-redesign.mjs
git commit -m "feat: pill links in Contact"
```

---

### Task 12: README and full verification

**Files:**
- Modify: `README.md` (Stack and Sections)
- Modify: `.qa/shots/*` (regenerated)

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Update `README.md`**

Replace the Tailwind and Lenis bullets under `## Stack` with:

```markdown
- **Tailwind CSS 4** for layout utilities; bespoke visual treatment per
  section lives in component-scoped `<style jsx>` blocks, driven by the CSS
  custom properties in [`src/app/globals.css`](src/app/globals.css) (`--paper`,
  `--navy`, `--ink`, `--mute`, and the taupe ramp `--taupe`, `--sand`, `--soft`).
- **Lenis** drives smooth scrolling. **Framer Motion** drives the springy
  parts: the hero figure's scroll-linked scale, the ID card tilt and flip, the
  Work panel widths, the Experience slide-ins and the Achievements hover lift.
  Reveal-on-scroll, count-up numbers, the navy flood on certifications and
  the pinned achievements track are plain CSS plus `IntersectionObserver` and
  small `requestAnimationFrame` loops. No GSAP, no three.js, no WebGL.
```

In the brand-logos bullet, replace `everything else in the UI is white/black/gray.` with `everything else in the UI is cream, navy and taupe.`

Replace the eight items under `## Sections (in order)` with:

```markdown
1. **Hero** — the first name as a giant watermark, the looping self-intro
   video in front of it with feathered edges, the role, CTAs, and a sound
   toggle (the clip has real audio; autoplay is muted per browser policy).
2. **About** — summary and links, a hanging ID badge that tilts toward the
   cursor and flips to show contact details, and the contact facts as a
   ruled list.
3. **Skills** — a "periodic table" of 82 tiles coloured by family. Hovering
   or focusing a tile shows it in the preview panel; a family chip dims the
   other six families.
4. **Work** — a horizontal expanding gallery over the two résumé projects.
   The open panel shows description, features, tech chips and a schematic
   drawn from that project's tech list. Stacked cards on mobile.
5. **Certifications** — sticky heading, numbered list; each row floods navy
   from the left on hover/focus, pure CSS.
6. **Experience** — work + education on one centre-line timeline with
   alternating cards, large start years, and a line that draws as you
   scroll (`useScrollProgress`).
7. **Achievements** — fanned, overlapping cards. On desktop the section
   holds scroll while a sticky track drifts sideways via a small rAF loop;
   on mobile and under `prefers-reduced-motion` it is a swipeable row.
8. **Contact + footer** — direct contact CTA, pill links, résumé download,
   and the site colophon.
```

Under `## Project structure`, add `SectionTag.tsx` beside `TechLogo.tsx` (`ui/TechLogo.tsx, SectionTag.tsx`) and change the `hooks.ts` comment to `# prefersReducedMotion, useInView, useScrollProgress, useCountUp, useMediaQuery`. Under `## Credits`, add `- Motion: [Framer Motion](https://github.com/motiondivision/motion) (MIT).`

- [ ] **Step 2: Verify against a production build**

Stop the dev server, then:

```bash
npm run lint
npm run build
npx next start -p 3100
```

Expected: lint clean; build succeeds with no type errors. Leave `next start` running.

- [ ] **Step 3: Run every check against the build**

```bash
node .qa/check-content.mjs
node .qa/check-redesign.mjs
node .qa/check-interactions.mjs
node .qa/check.mjs
```

Expected: content `RESULT: PASS`; redesign `95/95 passed`; interactions all PASS; `check.mjs` `RESULT: PASS` with no overflow and no console errors at 1440, 820 and 390.

- [ ] **Step 4: Review the screenshots against the spec**

Open each file in `.qa/shots/` (`section-*.png`, `full-desktop.png`, `full-tablet.png`, `full-mobile.png`) and compare with the matching section of the spec. Check in particular:

- Hero: watermark visible, no hard rectangle around the video, role text clear of the figure.
- About: lanyard reaches the top of the section on desktop; card and facts do not collide at 820px.
- Skills: tile names legible, seven distinct tile colours, preview beside the grid.
- Work: open panel text and schematic both fit inside the panel height with no clipping.
- Experience: years do not overlap the cards; line passes through every dot.
- Achievements: overlap and tilt read as a fanned hand; numbers are not clipped.

Fix anything that does not match by adjusting CSS values only, re-run Step 3, and repeat until both the checks and the screenshots are right.

- [ ] **Step 5: Commit**

```bash
git add README.md .qa/shots
git commit -m "docs: describe the redesigned sections; refresh QA screenshots"
```

