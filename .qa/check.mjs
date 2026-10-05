import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const BASE = "http://localhost:3100";
const OUT = fileURLToPath(new URL("./shots/", import.meta.url));
await mkdir(OUT, { recursive: true });
const outPath = (name) => path.join(OUT, name);

const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch();
let hadOverflow = false;

for (const vp of viewports) {
  const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
  const consoleErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  // Full page screenshot
  await page.screenshot({ path: outPath(`full-${vp.name}.png`), fullPage: true });

  // Overflow check
  const overflow = await page.evaluate(() => {
    const docWidth = document.documentElement.scrollWidth;
    const winWidth = window.innerWidth;
    const offenders = [];
    if (docWidth > winWidth) {
      document.querySelectorAll("body *").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.right > winWidth + 1 || rect.left < -1) {
          offenders.push({
            tag: el.tagName,
            cls: el.className?.toString().slice(0, 60),
            right: Math.round(rect.right),
            left: Math.round(rect.left),
          });
        }
      });
    }
    return { docWidth, winWidth, offenders: offenders.slice(0, 10) };
  });

  console.log(`\n[${vp.name}] ${vp.width}x${vp.height}`);
  console.log(`  doc width=${overflow.docWidth} win width=${overflow.winWidth}`);
  if (overflow.docWidth > overflow.winWidth) {
    hadOverflow = true;
    console.log("  OVERFLOW DETECTED. Offending elements:");
    console.table(overflow.offenders);
  } else {
    console.log("  No horizontal overflow.");
  }

  if (consoleErrors.length) {
    console.log("  Console errors:", consoleErrors);
  } else {
    console.log("  No console errors.");
  }

  // Scroll through each section and screenshot sections individually (desktop only)
  if (vp.name === "desktop") {
    const sections = ["hero", "about", "skills", "work", "certifications", "experience", "achievements", "contact"];
    for (const id of sections) {
      const el = await page.$(`#${id}`);
      if (el) {
        await el.scrollIntoViewIfNeeded();
        await page.waitForTimeout(700);
        await page.screenshot({ path: outPath(`section-${id}.png`) });
      }
    }
  }

  await page.close();
}

await browser.close();

if (hadOverflow) {
  console.log("\nRESULT: FAIL (horizontal overflow found)");
  process.exit(1);
} else {
  console.log("\nRESULT: PASS");
}
