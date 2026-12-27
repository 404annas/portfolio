import Image from "next/image";
import { lead, projects, type DemoId } from "@/content/site";
import { Icon, Roll } from "./Icon";
import { Board, Ledger, Seats } from "./demos/Demos";

function Demo({ id }: { id: DemoId }) {
  if (id === "seats") return <Seats />;
  if (id === "ledger") return <Ledger />;
  if (id === "board") return <Board />;
  return (
    <div className="shot">
      <Image src="/work/dairy-drop.png" alt="Dairy Drop home page: Fresh dairy products delivered to your door" width={1440} height={900} sizes="(min-width: 1024px) 55vw, 92vw" />
    </div>
  );
}

/** The title waits inside the block tunnel while the page flies through it. */
export function Portal() {
  return (
    <section id="work" className="portal" data-form="6" aria-labelledby="work-title">
      <div className="portal-view">
        <div className="portal-title">
          <h2 id="work-title">Selected work</h2>
          <p>{lead.work}</p>
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section className="work" aria-label="Projects">
      {projects.map((p) => (
        <article key={p.name} className="project">
          <div className={`card tone-${p.tone}`}>
            <div className="card-text">
              <h3>{p.name}</h3>
              <p className="card-line">{p.line}</p>
              <p>{p.body}</p>
              <p className="card-stack">{p.stack}</p>
              {p.href && (
                <a href={p.href} className="button button-ink" target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name}`}>
                  <Roll>Open the live site</Roll><Icon name="out" />
                </a>
              )}
            </div>
            <div className="card-demo"><Demo id={p.demo} /></div>
          </div>
        </article>
      ))}
    </section>
  );
}
