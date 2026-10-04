import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = "http://localhost:3100";
const OUT = fileURLToPath(new URL("./shots/", import.meta.url));
await mkdir(OUT, { recursive: true });
const outPath = (name) => path.join(OUT, name);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(BASE, { waitUntil: "networkidle" });
await page.waitForTimeout(300);

const geo = await page.evaluate(() => {
  const el = document.getElementById("achievements");
  const rect = el.getBoundingClientRect();
  return { achievementsTop: rect.top + window.scrollY, achievementsHeight: rect.height };
});
console.log("geo:", geo);
const target = geo.achievementsTop + 0.4 * (geo.achievementsHeight - 900);
console.log("target scrollY:", target);

let shot = 0;
while (true) {
  const y = await page.evaluate(() => window.scrollY);
  if (y >= target) break;
  await page.mouse.wheel(0, 150);
  await page.waitForTimeout(60);
}
await page.waitForTimeout(700);

const state = await page.evaluate(() => {
  const track = document.querySelector(".achievements__track");
  const sticky = document.querySelector(".achievements__sticky");
  const wrapper = document.querySelector(".achievements__wrapper");
  const card = document.querySelector(".achievement");
  const cs = (el) => el ? (({ display, visibility, opacity, height, width, overflow, position, zIndex, transform }) => ({ display, visibility, opacity, height, width, overflow, position, zIndex, transform }))(getComputedStyle(el)) : null;
  return {
    scrollY: window.scrollY,
    track: cs(track),
    sticky: cs(sticky),
    wrapper: cs(wrapper),
    card: cs(card),
    cardRect: card ? card.getBoundingClientRect() : null,
    stickyRect: sticky ? sticky.getBoundingClientRect() : null,
  };
});
console.log("final state:", JSON.stringify(state, null, 2));
await page.screenshot({ path: outPath("achievements-pin-mid.png") });

await browser.close();
