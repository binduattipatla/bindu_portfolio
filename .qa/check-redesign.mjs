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
      mask: getComputedStyle(q(".hero__figure")).maskImage || getComputedStyle(q(".hero__figure")).webkitMaskImage,
      blend: vcs.mixBlendMode,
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
  check("figure edges are feathered with a mask", String(h.mask).includes("gradient"), h.mask);
  check("video's white backdrop is multiplied into the cream", h.blend === "multiply", h.blend);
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

  await page.locator(".badge__flip").click({ force: true }); // the badge sways forever, so it is never "stable"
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
    await page.waitForTimeout(1500); // let the last spring settle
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

suites.achievements = async (browser) => {
  // Scroll to a point measured from where the section pins. The deal takes 0.8 of a screen.
  const pin = async (page, offset) => {
    const top = await page.evaluate(() => document.querySelector(".achievements__wrapper").getBoundingClientRect().top + window.scrollY);
    await page.evaluate((y) => window.scrollTo(0, y), top + offset);
    await page.waitForTimeout(900);
  };
  const trackX = (page) =>
    page.evaluate(() => {
      const m = getComputedStyle(document.querySelector(".achievements__track")).transform;
      return m === "none" ? 0 : Number(m.replace("matrix(", "").split(",")[4]);
    });
  const slotCentres = (page) =>
    page.evaluate(() =>
      [...document.querySelectorAll(".achievement-slot")].map((s) => {
        const r = s.getBoundingClientRect();
        return Math.round(r.left + r.width / 2);
      })
    );

  const page = await open(browser);
  await pin(page, 2);
  const deck = await slotCentres(page);
  check("cards start stacked as a deck in the centre", deck.every((c) => Math.abs(c - 720) < 40), deck);
  const early = await page.evaluate(() => document.querySelectorAll(".achievement__value span")[10].textContent);
  check("a card's number waits until it is dealt", early === "0", early);

  await pin(page, 360);
  const mid = await slotCentres(page);
  check("halfway through, the first card has landed and the last is still in the deck", mid[0] < 300 && Math.abs(mid[5] - 720) < 40, mid);

  await pin(page, 0.8 * 900 + 4);
  await page.waitForTimeout(1500);
  const a = await page.evaluate(() => {
    const slots = [...document.querySelectorAll(".achievement-slot")];
    const cards = [...document.querySelectorAll(".achievement")];
    return {
      count: cards.length,
      counters: cards.map((c) => c.querySelector(".achievement__count")?.textContent),
      atRest: slots.every((s) => getComputedStyle(s).transform === "none"),
      overlap: slots[1].offsetLeft < slots[0].offsetLeft + slots[0].offsetWidth,
      rotated: getComputedStyle(cards[0]).transform !== "none",
      valueLast: cards[0].lastElementChild.classList.contains("achievement__value"),
      lastValue: cards[5].querySelector(".achievement__value span").textContent,
    };
  });
  check("six cards", a.count === 6, a.count);
  check("counters run 01 / 06 to 06 / 06", a.counters[0] === "01 / 06" && a.counters[5] === "06 / 06", a.counters);
  check("after the deal every card is in its place", a.atRest);
  check("cards overlap like a dealt hand", a.overlap);
  check("cards are fanned", a.rotated);
  check("the big number sits at the bottom of the card", a.valueLast);
  check("the last card's number has counted up once dealt", a.lastValue === "40", a.lastValue);
  check("the row does not drift until the deal is done", Math.abs(await trackX(page)) < 10, await trackX(page));

  await pin(page, 0.8 * 900 + 200);
  check("then the row drifts sideways", (await trackX(page)) < -50, await trackX(page));

  await page.locator(".achievement-slot").nth(3).hover();
  await page.waitForTimeout(500);
  const z = await page.evaluate(() => getComputedStyle(document.querySelectorAll(".achievement-slot")[3]).zIndex);
  check("hovered card rises above its neighbours", z === "5", z);

  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(600);
  const small = await page.evaluate(() => ({
    track: getComputedStyle(document.querySelector(".achievements__track")).transform,
    slot: getComputedStyle(document.querySelector(".achievement-slot")).transform,
    wrapper: document.querySelector(".achievements__wrapper").style.height,
  }));
  check("resizing below 900px drops the pinned layout", small.track === "none" && small.wrapper === "", small);
  await page.context().close();

  // A screen wide enough to show the whole hand: the hold lasts only as long as the deal.
  const wide = await open(browser, { width: 2560, height: 1300 });
  await pin(wide, 0.8 * 1300 + 4);
  const w = await wide.evaluate(() => {
    const slots = [...document.querySelectorAll(".achievement-slot")].map((s) => s.getBoundingClientRect());
    return {
      wrapperH: document.querySelector(".achievements__wrapper").getBoundingClientRect().height,
      left: Math.round(slots[0].left),
      right: Math.round(window.innerWidth - slots[5].right),
    };
  });
  check("wide screen: the hold ends when the deal ends", Math.abs(w.wrapperH - 1.8 * 1300) < 4, w.wrapperH);
  check("wide screen: the hand is centred", Math.abs(w.left - w.right) < 60 && w.left > 0, w);
  await wide.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  const before = await mobile.evaluate(() => getComputedStyle(document.querySelector(".achievement-slot")).opacity);
  check("mobile: cards wait off-stage until the row is in view", before === "0", before);
  await scrollToId(mobile, "achievements");
  await mobile.waitForTimeout(1600);
  const m = await mobile.evaluate(() => ({
    wrapperH: document.querySelector(".achievements__wrapper").getBoundingClientRect().height,
    overflowX: getComputedStyle(document.querySelector(".achievements__sticky")).overflowX,
    cardTransform: getComputedStyle(document.querySelector(".achievement")).transform,
    opacities: [...document.querySelectorAll(".achievement-slot")].map((s) => getComputedStyle(s).opacity),
  }));
  check("mobile is a swipe row, not a pinned scroll", m.wrapperH < 844 && m.overflowX === "auto", m);
  check("mobile cards are not rotated", m.cardTransform === "none", m.cardTransform);
  check("mobile: every card has dealt in", m.opacities.every((o) => o === "1"), m.opacities);
  await mobile.context().close();

  // Narrow phones: the row is several screens wide, so the reveal must not depend on how much of it is visible.
  for (const [width, height] of [[320, 568], [375, 667], [430, 932]]) {
    const phone = await open(browser, { width, height });
    await scrollToId(phone, "achievements");
    await phone.waitForTimeout(1600);
    const shown = await phone.evaluate(() =>
      [...document.querySelectorAll(".achievement-slot")].map((s) => getComputedStyle(s).opacity)
    );
    check(`${width}px phone: every card has dealt in`, shown.every((o) => o === "1"), shown);
    await phone.context().close();
  }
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
  const slots = await page.evaluate(() =>
    [...document.querySelectorAll(".achievement-slot")].map((s) => getComputedStyle(s).opacity + getComputedStyle(s).transform)
  );
  check("Achievement cards are shown in place with no deal animation", slots.length === 6 && slots.every((v) => v === "1none"), slots);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(500);
  const fig = await page.evaluate(() => getComputedStyle(document.querySelector(".hero__figure")).transform);
  check("hero figure does not scale on scroll", fig === "none" || fig === "matrix(1, 0, 0, 1, 0, 0)", fig);
  await page.context().close();
};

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

// Regressions found in the whole-branch review.
suites.review = async (browser) => {
  const tall = await open(browser, { width: 1024, height: 1366 });
  await tall.waitForTimeout(1500);
  const hero = await tall.evaluate(() => ({
    hidden: document.querySelectorAll("#hero .rv:not(.is-in), #hero .rv-mask:not(.is-in)").length,
    h1: document.querySelector("#hero h1").textContent,
  }));
  check("tall viewport: every hero reveal shows without scrolling", hero.hidden === 0, hero.hidden);
  check("h1 reads with a space between its two lines", hero.h1.includes("Software & Applied"), hero.h1);
  await tall.context().close();

  const mobile = await open(browser, { width: 390, height: 844 });
  await scrollToId(mobile, "achievements");
  const left = await mobile.evaluate(() => document.querySelector(".achievement").getBoundingClientRect().left);
  check("swipe row keeps the first card off the screen edge", left >= 16, left);
  await mobile.context().close();

  const page = await open(browser);
  await page.setViewportSize({ width: 880, height: 900 });
  await page.waitForTimeout(400);
  await page.evaluate(() => (document.querySelector(".achievements__sticky").scrollLeft = 400));
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(600);
  const sl = await page.evaluate(() => document.querySelector(".achievements__sticky").scrollLeft);
  check("widening past 900px after a swipe resets the row", sl === 0, sl);
  await page.context().close();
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
