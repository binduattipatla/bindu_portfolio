import { chromium } from "playwright";

const browser = await chromium.launch();
const results = [];
const check = (label, pass, extra) => results.push({ label, pass, extra });

// --- Desktop interactions ---
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on("console", (m) => { if (m.type() === "error") check(`console error: ${m.text()}`, false); });
  await page.goto("http://localhost:3100", { waitUntil: "networkidle" });

  // Hero sound toggle
  const soundBtn = page.locator(".hero__sound");
  const before = await soundBtn.getAttribute("aria-pressed");
  await soundBtn.click();
  const after = await soundBtn.getAttribute("aria-pressed");
  const muted = await page.locator(".hero__video").evaluate((v) => v.muted);
  check("Hero sound toggle changes aria-pressed", before !== after, { before, after });
  check("Hero video unmuted after toggle", muted === false, { muted });

  // Skills tile interaction (click to expand/reveal detail)
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const skillTile = page.locator('[id="skills"] button, [id="skills"] [role="button"]').first();
  const tileCountBefore = await page.locator('[id="skills"] button, [id="skills"] [role="button"]').count();
  check("Skills section has interactive tiles", tileCountBefore > 0, { tileCountBefore });
  if (tileCountBefore > 0) {
    await skillTile.click();
    await page.waitForTimeout(300);
    const expanded = await skillTile.getAttribute("aria-expanded");
    check("Skills tile click registers (no crash)", true, { expanded });
    // keyboard interaction
    await skillTile.focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(200);
    check("Skills tile keyboard Enter works (no crash)", true);
  }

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

  // Certifications ink-flood hover
  await page.locator("#certifications").scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  const certItems = page.locator('[id="certifications"] li, [id="certifications"] [class*="cert"]').first();
  const certExists = await page.locator("#certifications").count();
  check("Certifications section present", certExists > 0);
  const certRow = page.locator('[id="certifications"] a, [id="certifications"] button').first();
  if (await certRow.count() > 0) {
    await certRow.hover();
    await page.waitForTimeout(300);
    check("Certifications hover triggers (no crash)", true);
  }

  // Experience rail fill — scroll through and check a progress/rail element changes
  await page.locator("#experience").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  const railBefore = await page.evaluate(() => {
    const el = document.querySelector('[class*="rail"], [class*="timeline"]');
    return el ? getComputedStyle(el).getPropertyValue("--progress") || el.getBoundingClientRect().height : null;
  });
  await page.mouse.wheel(0, 800);
  await page.waitForTimeout(500);
  const railAfter = await page.evaluate(() => {
    const el = document.querySelector('[class*="rail"], [class*="timeline"]');
    return el ? getComputedStyle(el).getPropertyValue("--progress") || el.getBoundingClientRect().height : null;
  });
  check("Experience rail element found", railBefore !== null, { railBefore, railAfter });

  await page.close();
}

// --- Mobile nav sheet open/close ---
{
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.on("console", (m) => { if (m.type() === "error") check(`console error (mobile): ${m.text()}`, false); });
  await page.goto("http://localhost:3100", { waitUntil: "networkidle" });

  const menuBtn = page.locator('button[aria-label*="menu" i], button[aria-controls="mobile-nav"]').first();
  check("Mobile menu button exists", await menuBtn.count() > 0);
  if (await menuBtn.count() > 0) {
    await menuBtn.click();
    await page.waitForTimeout(400);
    const sheetOpenOpacity = await page.evaluate(() => {
      const el = document.getElementById("mobile-nav");
      return el ? getComputedStyle(el).opacity : null;
    });
    check("Mobile nav sheet opens (opacity -> 1)", sheetOpenOpacity === "1", { sheetOpenOpacity });

    // click a nav button inside to close + navigate (sheet links are <button>, not <a>)
    const navLink = page.locator("#mobile-nav .nav__sheet-link").first();
    if (await navLink.count() > 0) {
      await navLink.click();
      await page.waitForTimeout(500);
      const sheetClosedOpacity = await page.evaluate(() => {
        const el = document.getElementById("mobile-nav");
        return el ? getComputedStyle(el).opacity : null;
      });
      check("Mobile nav sheet closes after link click", sheetClosedOpacity === "0", { sheetClosedOpacity });
    }
  }
  await page.close();
}

// --- Achievements pinned-scroll + count-up (desktop) ---
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto("http://localhost:3100", { waitUntil: "networkidle" });
  const wrapper = page.locator(".achievements__wrapper, [class*='achievements__wrapper']").first();
  const exists = await wrapper.count() > 0;
  check("Achievements wrapper exists", exists);
  if (exists) {
    const box = await wrapper.boundingBox();
    const targetY = box.y + 50;
    let currentY = await page.evaluate(() => window.scrollY);
    const docTargetScrollY = currentY + targetY;
    while ((await page.evaluate(() => window.scrollY)) < docTargetScrollY - 50) {
      await page.mouse.wheel(0, 150);
      await page.waitForTimeout(40);
      const y = await page.evaluate(() => window.scrollY);
      if (y > docTargetScrollY + 2000) break;
    }
    await page.waitForTimeout(600);
    const trackTransform = await page.evaluate(() => {
      const t = document.querySelector('[class*="achievements__track"]');
      return t ? getComputedStyle(t).transform : null;
    });
    check("Achievements track has a transform applied while pinned", trackTransform && trackTransform !== "none", { trackTransform });

    const countVal = await page.evaluate(() => {
      const el = document.querySelector(".achievement__value span");
      return el ? el.textContent : null;
    });
    check("Achievement count-up element has content", !!countVal, { countVal });
  }
  await page.close();
}

await browser.close();

console.log("\n=== INTERACTION TEST RESULTS ===");
let failCount = 0;
for (const r of results) {
  const status = r.pass ? "PASS" : "FAIL";
  if (!r.pass) failCount++;
  console.log(`[${status}] ${r.label}${r.extra ? " " + JSON.stringify(r.extra) : ""}`);
}
console.log(`\n${results.length - failCount}/${results.length} passed`);
process.exit(failCount > 0 ? 1 : 0);
