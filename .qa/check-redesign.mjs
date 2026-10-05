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
