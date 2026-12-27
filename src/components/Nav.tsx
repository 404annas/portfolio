"use client";

import { useEffect, useRef, useState } from "react";
import { sections, site } from "@/content/site";
import { Icon, Mark, Roll } from "./Icon";

/** Full-width at the top of the page, then folds into a glass bar that tracks the current section. */
export function Nav() {
  const [folded, setFolded] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let raf = 0;
    const read = () => {
      raf = 0;
      setFolded(scrollY > 60);
      const line = innerHeight * 0.45;
      const current = [...sections, { id: "contact" }].filter((s) => {
        const el = document.getElementById(s.id);
        return el && el.getBoundingClientRect().top <= line;
      });
      setActive(current.at(-1)?.id ?? "");
    };
    const onScroll = () => { raf ||= requestAnimationFrame(read); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Slide the highlight to a link, or back to the current section.
  const highlight = (el?: HTMLElement | null) => {
    const box = list.current;
    if (!box) return;
    const to = el ?? box.querySelector<HTMLElement>(`[href="#${active}"]`);
    box.style.setProperty("--o", to ? "1" : "0");
    if (!to) return;
    box.style.setProperty("--x", `${to.offsetLeft}px`);
    box.style.setProperty("--w", `${to.offsetWidth}px`);
  };
  useEffect(() => { highlight(); });

  useEffect(() => {
    document.documentElement.toggleAttribute("data-menu", open);
    if (!open) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const wide = matchMedia("(min-width: 861px)");
    const shut = () => setOpen(false);
    window.addEventListener("keydown", esc);
    wide.addEventListener("change", shut);
    return () => {
      window.removeEventListener("keydown", esc);
      wide.removeEventListener("change", shut);
    };
  }, [open]);

  return (
    <header className="nav" data-folded={folded || undefined} data-open={open || undefined}>
      <div className="nav-bar">
        <a href="#top" className="nav-brand" aria-label="Annas Khan, back to top" onClick={() => setOpen(false)}>
          <Mark /><span>Annas Khan</span>
        </a>
        <nav className="nav-links" aria-label="Main">
          <div ref={list} onPointerLeave={() => highlight()}>
            {sections.map((s) => (
              <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined} onPointerEnter={(e) => highlight(e.currentTarget)}>
                {s.label}
              </a>
            ))}
          </div>
        </nav>
        <a href="#contact" className="button nav-cta"><Roll>Let’s talk</Roll><Icon name="out" /></a>
        <button ref={toggle} type="button" className="nav-toggle" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <div id="menu" className="menu" inert={!open} data-lenis-prevent>
        <nav aria-label="Menu">
          {[...sections, { id: "contact", label: "Contact" }].map((s) => (
            <a key={s.id} href={`#${s.id}`} onClick={() => setOpen(false)}>{s.label}<Icon name="out" /></a>
          ))}
        </nav>
        <div className="actions">
          <a href={`mailto:${site.email}`} className="button">Email me<Icon name="mail" /></a>
          <a href={site.linkedin} className="button button-line" target="_blank" rel="noopener noreferrer">LinkedIn<Icon name="linkedin" /></a>
        </div>
      </div>
    </header>
  );
}
