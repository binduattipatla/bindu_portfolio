"use client";

import { useEffect, useState } from "react";
import { NAV, PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

/**
 * Fixed header: brand mark, numbered section links, résumé download, and a
 * 2px scroll-progress hairline fed by the `--scroll-progress` CSS var that
 * ScrollProvider updates on every frame. Mobile gets a full-screen index-card
 * style menu instead of a dropdown.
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
      <div className="nav__progress" style={{ transform: "scaleX(var(--scroll-progress))" }} aria-hidden="true" />
      <div className="shell nav__bar">
        <button
          type="button"
          className="nav__brand"
          onClick={() => go("hero")}
          aria-label={`${PROFILE.name} — back to top`}
        >
          {PROFILE.initials}
        </button>

        <nav className="nav__links" aria-label="Primary">
          {NAV.map((item) => (
            <button
              key={item.href}
              type="button"
              className={`nav__link ${active === item.href ? "is-active" : ""}`}
              onClick={() => go(item.href)}
            >
              <span className="nav__link-index">{item.index}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <a
          href={PROFILE.resumeHref}
          download
          className="btn btn-secondary nav__resume"
        >
          Résumé ↓
        </a>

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
          top: 0;
          left: 0;
          right: 0;
          z-index: 100;
          background: color-mix(in srgb, var(--paper) 88%, transparent);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          border-bottom: 1px solid transparent;
          transition: border-color 0.4s var(--ease), background-color 0.4s var(--ease);
        }

        .nav--scrolled {
          border-bottom-color: var(--line);
        }

        .nav__progress {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: var(--ink);
          transform-origin: left center;
          will-change: transform;
        }

        .nav__bar {
          display: flex;
          align-items: center;
          gap: 24px;
          height: 72px;
        }

        .nav__brand {
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 0.95rem;
          letter-spacing: 0.04em;
          border: 1px solid var(--line);
          border-radius: 50%;
          width: 38px;
          height: 38px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background-color 0.3s var(--ease), color 0.3s var(--ease), transform 0.3s var(--ease);
        }

        .nav__brand:hover {
          background: var(--ink);
          color: var(--paper);
          transform: translateY(-1px);
        }

        .nav__links {
          display: none;
          align-items: center;
          gap: 4px;
          margin-right: auto;
        }

        .nav__link {
          display: inline-flex;
          align-items: center;
          gap: 0.5em;
          padding: 0.5em 0.9em;
          font-size: 0.86rem;
          font-weight: 500;
          color: var(--mute);
          border-radius: 999px;
          transition: color 0.25s var(--ease), background-color 0.25s var(--ease);
        }

        .nav__link:hover {
          color: var(--ink);
        }

        .nav__link.is-active {
          color: var(--ink);
          background: var(--soft);
        }

        .nav__link-index {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          color: var(--faint);
        }

        .nav__link.is-active .nav__link-index {
          color: var(--mute);
        }

        .nav__resume {
          display: none;
          padding: 0.65em 1.3em;
          font-size: 0.82rem;
        }

        .nav__toggle {
          display: inline-flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 38px;
          height: 38px;
          margin-left: auto;
        }

        .nav__toggle span {
          display: block;
          width: 20px;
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
          inset: 72px 0 0 0;
          background: var(--paper);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 32px var(--gutter) 48px;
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
          color: var(--faint);
        }

        .nav__sheet-resume {
          width: 100%;
        }

        @media (min-width: 860px) {
          .nav__links {
            display: inline-flex;
          }

          .nav__resume {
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
