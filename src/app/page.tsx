import { Contact } from "@/components/Contact";
import { Experience3D } from "@/components/Experience3D";
import { Footer } from "@/components/Footer";
import { Icon, Roll } from "@/components/Icon";
import { Keyboard } from "@/components/Keyboard";
import { Motion } from "@/components/Motion";
import { Nav } from "@/components/Nav";
import { Process } from "@/components/Process";
import { Portal, Projects } from "@/components/Projects";
import { capabilities, education, experience, lead, repos, site } from "@/content/site";

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  sameAs: [site.github, site.linkedin],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      <Experience3D />
      <Motion />
      <div className="site">
        <a href="#work" className="skip">Skip to work</a>
        <Nav />

        <main>
          <section id="top" className="hero" data-form="1">
            <h1>
              <span className="rise"><span>Muhammad</span></span>{" "}
              <span className="rise"><span>Annas Khan</span></span>
            </h1>
            <div className="hero-foot">
              <p>{site.intro}</p>
              <div className="actions">
                <a href="#work" className="button">See the work<Icon name="down" /></a>
                <a href={`mailto:${site.email}`} className="button button-line">Email me<Icon name="mail" /></a>
              </div>
            </div>
          </section>

          <section id="skills" aria-label="What I do">
            {capabilities.map((c) => (
              <article key={c.title} className="capability" data-form={c.form}>
                <div className="capability-text">
                  <h2>{c.title}</h2>
                  <p>{c.body}</p>
                  <p className="tools">{c.tools}</p>
                </div>
              </article>
            ))}
          </section>

          <Portal />
          <div className="after-portal" data-cover>
            <Projects />

            <div className="light">
              <section className="wrap repos" aria-labelledby="repos-title">
                <div data-reveal>
                  <h2 id="repos-title">Also built</h2>
                  <p className="lead">{lead.repos}</p>
                </div>
                <ul>
                  {repos.map((r) => (
                    <li key={r.name}>
                      <a href={r.href} target="_blank" rel="noopener noreferrer">
                        <span className="repo-name">{r.name}</span>
                        <span>{r.what}</span>
                        <span className="repo-tech">{r.tech}</span>
                        <Icon name="out" />
                      </a>
                    </li>
                  ))}
                </ul>
                <a href={site.github} className="button button-ink" target="_blank" rel="noopener noreferrer"><Icon name="github" /><Roll>All repositories on GitHub</Roll></a>
              </section>

              <Process />

              <section id="experience" className="wrap experience" aria-labelledby="exp-title">
                <div className="exp-side" data-reveal>
                  <h2 id="exp-title">Experience</h2>
                  <p className="lead">{lead.experience}</p>
                  <dl>
                    <dt>Education</dt>
                    <dd>{education.degree}<br />{education.school}<br />{education.when}</dd>
                    <dt>Certificates</dt>
                    {education.certificates.map((c) => <dd key={c}>{c}</dd>)}
                  </dl>
                </div>
                <ol>
                  {experience.map((e) => (
                    <li key={e.company} data-reveal>
                      <div className="exp-head"><h3>{e.company}</h3><span>{e.when}</span></div>
                      <p className="exp-role">{e.role}</p>
                      {e.body && <p>{e.body}</p>}
                    </li>
                  ))}
                </ol>
              </section>

              <Keyboard />
            </div>
          </div>

          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
