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

// --- runner ---
const browser = await chromium.launch();
for (const [name, run] of Object.entries(suites)) {
  if (only && only !== name) continue;
  const before = results.length;
  try {
    await run(browser);
  } catch (e) {
    check(`${name} suite threw: ${String(e.message).split("\n")[0]}`, false);
  }
  console.log(`\n== ${name} ==`);
  for (const r of results.slice(before)) {
    console.log(`[${r.pass ? "PASS" : "FAIL"}] ${r.label}${r.extra !== undefined ? " " + JSON.stringify(r.extra) : ""}`);
  }
}
await browser.close();

const failed = results.filter((r) => !r.pass).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed > 0 || results.length === 0 ? 1 : 0);
