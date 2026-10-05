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
  "Hi, I’m",
  "Full-stack by trade, curious by default.",
  "A periodic table of the stack.",
  "82 elements, grouped by family. Tap or focus any tile for details.",
  "Projects worth a closer look.",
  "Credentials, verified.",
  "Five years, four chapters.",
  "Numbers from the field.",
  "Let’s build something worth shipping.",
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
  // Tooltips and image alt text count as content too (skill names lived in `title`).
  const attrs = [...clone.querySelectorAll("[title], [alt], [aria-label]")].flatMap((n) =>
    ["title", "alt", "aria-label"].map((a) => n.getAttribute(a) ?? "")
  );
  return {
    text: (clone.textContent ?? "") + " " + attrs.join(" "),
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
