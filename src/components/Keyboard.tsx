"use client";

import { useEffect, useRef } from "react";
import { keys, lead } from "@/content/site";

/** The toolkit as keycaps. Typing a letter presses every tool that starts with it. */
export function Keyboard() {
  const root = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k.length !== 1) return;
      root.current?.querySelectorAll<HTMLElement>(`[data-key="${CSS.escape(k)}"]`).forEach((el) => {
        el.toggleAttribute("data-down", e.type === "keydown");
      });
    };
    const lift = () => root.current?.querySelectorAll("[data-down]").forEach((el) => el.removeAttribute("data-down"));
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", press);
    window.addEventListener("blur", lift);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", press);
      window.removeEventListener("blur", lift);
    };
  }, []);

  return (
    <section className="wrap toolkit" aria-labelledby="tools-title">
      <div className="toolkit-head" data-reveal>
        <div>
          <h2 id="tools-title">Tools I reach for</h2>
          <p className="lead">{lead.tools}</p>
        </div>
        <p className="only-mouse">Type a letter to press its keys.</p>
      </div>
      <div className="deck">
        <ul className="keys" ref={root}>
          {keys.map((k) => (
            <li key={k.label} className={k.wide ? "key key-wide" : "key"} data-key={k.label[0].toLowerCase()}>
              <span className="cap">
                {k.icon && <span className="glyph" style={{ maskImage: `url(/icons/${k.icon}.svg)` }} />}
                {k.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
