import type { ReactNode } from "react";
import { lead, process } from "@/content/site";
import { FeatureLoop } from "./demos/FeatureLoop";
import { Icon } from "./Icon";

const Part = ({ name, note }: { name: string; note: string }) => <div className="part"><strong>{name}</strong><span>{note}</span></div>;
const Choices = ({ rows }: { rows: [string, string, string][] }) => (
  <dl className="choices">{rows.map(([q, a, why]) => <div key={q}><dt>{q}</dt><dd><b>{a}</b>{why}</dd></div>)}</dl>
);

/** The habit behind each step, true for any project. */
const sheets: Record<(typeof process)[number]["id"], ReactNode> = {
  plan: (
    <div className="sheet sheet-paper">
      <p className="sheet-name">What my README always answers</p>
      <dl className="readme">
        <dt>Why</dt><dd>The problem, and what success looks like.</dd>
        <dt>Who</dt><dd>Each type of user and what they are allowed to do.</dd>
        <dt>What</dt><dd>Every feature, in the order it will be built.</dd>
        <dt>What not</dt><dd>What stays out for now, so the scope stays clear.</dd>
      </dl>
    </div>
  ),
  data: (
    <div className="sheet sheet-dark">
      <p className="sheet-name">How I decide</p>
      <Choices rows={[
        ["Which type?", "SQL or NoSQL", "SQL when records depend on each other, NoSQL when their shape keeps changing."],
        ["How many?", "One, by default", "A second database needs a real reason."],
        ["Redis?", "Only if it helps", "When the same data is read again and again."],
        ["Where?", "Free or paid cloud", "Free while it is enough, paid when traffic or data needs it."],
      ]} />
    </div>
  ),
  schema: (
    <div className="sheet sheet-mist">
      <p className="sheet-name">What I settle before coding</p>
      <div className="system schema">
        <div><Part name="Tables" note="What gets stored" /><Part name="Fields" note="And their types" /></div>
        <div><Part name="Relationships" note="How tables connect, drawn as an ERD" /></div>
        <div><Part name="Rules" note="What must be unique or required" /></div>
        <div><Part name="Indexes" note="What people will search and sort by" /></div>
      </div>
    </div>
  ),
  system: (
    <div className="sheet sheet-dark">
      <p className="sheet-name">How I think about speed and scale</p>
      <div className="system">
        <div><Part name="CDN" note="Pages and images load from nearby" /></div>
        <div><Part name="Load balancer" note="Shares visitors when one server is not enough" /></div>
        <div><Part name="App" note="Small builds, light pages" /><Part name="API" note="Only the data needed" /></div>
        <div><Part name="Cache" note="Repeat reads" /><Part name="Database" note="Saved records" /></div>
      </div>
    </div>
  ),
  build: <FeatureLoop />,
  test: (
    <div className="sheet sheet-paper">
      <p className="sheet-name">What each test is for</p>
      <Choices rows={[
        ["Automated", "Playwright", "Repeats the main user journeys after every change."],
        ["By hand", "Real devices", "Small phones, slow internet and input nobody expects."],
        ["Under load", "Load testing", "Many people at once, before launch day brings them."],
      ]} />
    </div>
  ),
  ship: (
    <div className="sheet sheet-amber">
      <p className="sheet-name">Before anything goes live</p>
      <ul className="checks">
        {["Every feature approved by the client", "All tests pass in GitHub Actions", "Build is small and pages load fast", "Database backed up", "Errors watched after launch"].map((t) => <li key={t}><Icon name="check" />{t}</li>)}
      </ul>
    </div>
  ),
};

export function Process() {
  return (
    <section id="process" className="process" aria-labelledby="process-title">
      <div className="process-head" data-reveal>
        <h2 id="process-title">Planned first, then built with AI</h2>
        <div>
          <p className="lead">{lead.process}</p>
          <ul className="ai-tools" aria-label="AI tools I build with">
            {["claude", "cursor"].map((t) => (
              <li key={t}><span className="glyph" style={{ maskImage: `url(/icons/${t}.svg)` }} />{t === "claude" ? "Claude" : "Cursor"}</li>
            ))}
          </ul>
        </div>
      </div>
      <ol className="steps">
        <li className="rail" aria-hidden="true"><span /></li>
        {process.map((s, i) => (
          <li key={s.id} className="step">
            <span className="node" aria-hidden="true">{i + 1}</span>
            <div className="step-text"><h3>{s.title}</h3><p>{s.body}</p></div>
            <div data-reveal>{sheets[s.id]}</div>
          </li>
        ))}
      </ol>
    </section>
  );
}
