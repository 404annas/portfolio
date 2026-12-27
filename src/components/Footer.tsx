"use client";

import { useSyncExternalStore } from "react";
import { sections, site } from "@/content/site";
import { Icon } from "./Icon";

const clock = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" });
const subscribe = (cb: () => void) => {
  const id = setInterval(cb, 10_000);
  return () => clearInterval(id);
};

export function Footer() {
  const time = useSyncExternalStore(subscribe, () => clock.format(new Date()), () => "");
  return (
    <footer className="foot">
      <div className="foot-top">
        <p className="foot-time"><span>{time || "\u00a0"}</span>in {site.city}</p>
        <nav aria-label="Footer">
          <ul>
            {sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}
          </ul>
          <ul>
            <li><a href={site.github} target="_blank" rel="noopener noreferrer"><Icon name="github" />GitHub</a></li>
            <li><a href={site.linkedin} target="_blank" rel="noopener noreferrer"><Icon name="linkedin" />LinkedIn</a></li>
            <li><a href={`mailto:${site.email}`}><Icon name="mail" />Email</a></li>
          </ul>
        </nav>
        <a href="#top" className="to-top" aria-label="Back to top"><Icon name="up" /></a>
      </div>
      <p className="foot-name" aria-label={site.name}>
        {[..."Annas Khan"].map((c, i) => <span key={i} aria-hidden="true">{c === " " ? "\u00a0" : c}</span>)}
      </p>
    </footer>
  );
}
