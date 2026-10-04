import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 412, height: 823 } });

page.on("console", (m) => console.log("[console]", m.text()));

const t0 = Date.now();
await page.goto("http://localhost:3100", { waitUntil: "commit" });

const sample = async (label) => {
  const info = await page.evaluate(() => {
    const sheet = document.getElementById("mobile-nav");
    if (!sheet) return null;
    const cs = getComputedStyle(sheet);
    return { opacity: cs.opacity, transform: cs.transform };
  });
  console.log(label, Date.now() - t0, "ms:", JSON.stringify(info));
};

for (const delay of [0, 50, 100, 200, 400, 800, 1500, 2500, 3500, 5000]) {
  await page.waitForTimeout(delay === 0 ? 0 : delay - (Date.now() - t0 > delay ? 0 : 0));
  await page.waitForTimeout(Math.max(0, delay - (Date.now() - t0)));
  await sample(`t=${delay}`);
}

await browser.close();
