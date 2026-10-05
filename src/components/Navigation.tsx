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
