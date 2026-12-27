"use client";

import { useState } from "react";
import { lead, site } from "@/content/site";
import { ContactForm } from "./ContactForm";
import { Icon } from "./Icon";

export function Contact() {
  const [label, setLabel] = useState("Copy email");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setLabel("Copied");
    } catch {
      setLabel("Copy failed, select it above");
    }
    setTimeout(() => setLabel("Copy email"), 2200);
  };

  return (
    <section id="contact" className="contact" data-form="7" aria-labelledby="contact-title">
      <div className="wrap contact-grid">
        <div className="contact-text" data-reveal>
        <h2 id="contact-title">What is your team still doing by hand?</h2>
        <p className="lead">{lead.contact}</p>
        <a href={`mailto:${site.email}`} className="mail">{site.email}</a>
        <div className="actions">
          <button type="button" className="button button-split" onClick={copy} aria-live="polite">{label}<Icon name={label === "Copied" ? "check" : "copy"} /></button>
          <a href={site.linkedin} className="button button-line" target="_blank" rel="noopener noreferrer">LinkedIn<Icon name="linkedin" /></a>
          <a href={site.github} className="button button-line" target="_blank" rel="noopener noreferrer">GitHub<Icon name="github" /></a>
        </div>
        </div>
        <div data-reveal><ContactForm /></div>
      </div>
    </section>
  );
}
