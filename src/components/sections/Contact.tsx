"use client";

import { NAV, PROFILE } from "@/lib/data";
import { useScrollTo } from "@/lib/scroll";

/** Contact + footer — the closing CTA and site colophon. */
export function Contact() {
  const scrollTo = useScrollTo();
  const year = new Date().getFullYear();

  return (
    <>
      <section id="contact" className="section contact">
        <div className="shell contact__inner">
          <p className="section-tag rv" style={{ ["--i" as string]: 0 }}>
            07 — Contact
          </p>
          <h2 className="contact__heading rv" style={{ ["--i" as string]: 1 }}>
            Let&rsquo;s build something <span className="accent">worth shipping</span>.
          </h2>
          <p className="contact__lede rv" style={{ ["--i" as string]: 2 }}>
            Open to full-stack and applied-AI roles, collaborations, and a good technical conversation.
          </p>

          <a href={`mailto:${PROFILE.email}`} className="contact__email rv" style={{ ["--i" as string]: 3 }}>
            {PROFILE.email}
            <span aria-hidden="true">↗</span>
          </a>

          <div className="contact__row rv" style={{ ["--i" as string]: 4 }}>
            <a href={PROFILE.phoneHref} className="contact__link">
              {PROFILE.phone}
            </a>
            <a href={PROFILE.linkedin} target="_blank" rel="noreferrer" className="contact__link">
              {PROFILE.linkedinLabel}
            </a>
            <a href={PROFILE.portfolio} target="_blank" rel="noreferrer" className="contact__link">
              {PROFILE.portfolioLabel}
            </a>
          </div>

          <a href={PROFILE.resumeHref} download className="btn btn-primary contact__resume rv" style={{ ["--i" as string]: 5 }}>
            Download Résumé
          </a>
        </div>
      </section>

      <footer className="footer">
        <div className="shell footer__inner">
          <button type="button" className="footer__brand" onClick={() => scrollTo("hero")}>
            {PROFILE.initials}
          </button>

          <nav className="footer__nav" aria-label="Footer">
            {NAV.map((item) => (
              <button key={item.href} type="button" onClick={() => scrollTo(item.href)}>
                {item.label}
              </button>
            ))}
          </nav>

          <p className="footer__meta">
            © {year} {PROFILE.name}. Built with Next.js, Tailwind CSS &amp; Lenis.
          </p>
        </div>
      </footer>

      <style jsx>{`
        .contact {
          min-height: 72vh;
          display: flex;
          align-items: center;
        }

        .contact__inner {
          max-width: 760px;
        }

        .contact__heading {
          font-size: clamp(2.2rem, 6vw, 3.6rem);
          margin: 0.5em 0 0.4em;
        }

        .contact__lede {
          color: var(--mute);
          font-size: 1.05rem;
          max-width: 48ch;
        }

        .contact__email {
          display: inline-flex;
          align-items: center;
          gap: 0.4em;
          margin-top: 1.4em;
          font-size: clamp(1.4rem, 4vw, 2rem);
          font-weight: 700;
          letter-spacing: -0.02em;
          border-bottom: 2px solid var(--ink);
          padding-bottom: 0.1em;
          transition: color 0.3s var(--ease), border-color 0.3s var(--ease), gap 0.3s var(--ease);
        }

        .contact__email:hover {
          color: var(--mute);
          border-color: var(--mute);
          gap: 0.6em;
        }

        .contact__row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px 24px;
          margin-top: 2em;
        }

        .contact__link {
          font-size: 0.92rem;
          color: var(--ink-2);
        }

        .contact__link:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }

        .contact__resume {
          margin-top: 2.6em;
        }

        .footer {
          border-top: 1px solid var(--line);
          padding-block: 32px;
        }

        .footer__inner {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 20px 32px;
        }

        .footer__brand {
          font-family: var(--font-mono);
          font-weight: 700;
          font-size: 0.85rem;
          border: 1px solid var(--line);
          border-radius: 50%;
          width: 34px;
          height: 34px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          transition: background-color 0.3s var(--ease), color 0.3s var(--ease);
        }

        .footer__brand:hover {
          background: var(--ink);
          color: var(--paper);
        }

        .footer__nav {
          display: flex;
          flex-wrap: wrap;
          gap: 16px 20px;
          margin-right: auto;
        }

        .footer__nav button {
          font-size: 0.82rem;
          color: var(--mute);
        }

        .footer__nav button:hover {
          color: var(--ink);
        }

        .footer__meta {
          font-size: 0.76rem;
          color: var(--faint);
        }

        @media (max-width: 640px) {
          .footer__inner {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </>
  );
}
