import { useEffect } from 'react';
import { CASES, findCase } from '../data/cases';
import { API4_HTML, CODE1_HTML, FLOW2_HTML } from '../data/snippets';
import { Link } from '../router';
import { CodeBlock } from './Showcase';
import { Footer } from './Sections';

const SNIPPETS = { code1: CODE1_HTML, flow2: FLOW2_HTML, api4: API4_HTML } as const;

export function CaseStudyPage({ slug, navigate }: { slug: string; navigate: (to: string) => void }) {
  const study = findCase(slug);
  const index = CASES.findIndex((c) => c.slug === slug);

  useEffect(() => {
    document.title = study ? `${study.title} — Justin Cuenza, QA Engineer` : 'Case study not found — Justin Cuenza';
    return () => { document.title = 'Justin Cuenza — Software QA Associate | Computer Engineer'; };
  }, [study]);

  if (!study) {
    return (
      <main id="main" className="case-page">
        <div className="container case-empty">
          <h1>Case study not found</h1>
          <Link to="/" navigate={navigate} className="btn btn-primary">Back to portfolio</Link>
        </div>
      </main>
    );
  }

  const prev = CASES[(index - 1 + CASES.length) % CASES.length];
  const next = CASES[(index + 1) % CASES.length];

  return (
    <>
      <header className="case-top">
        <div className="container case-top-inner">
          <Link to="/#projects" navigate={navigate} className="case-back" id="caseBack">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" /></svg>
            Back to portfolio
          </Link>
          <span className="mono case-crumb">justin-cuenza / case-studies / {study.slug}</span>
        </div>
      </header>

      <main id="main" className="case-page">
        <section className="case-hero">
          <div className="container">
            <span className="project-num mono">{study.num} · {study.category.toUpperCase()}</span>
            <h1>{study.title}</h1>
            <p className="case-stack mono">{study.stack}</p>
            <p className="lead case-summary">{study.summary}</p>
            <ul className="tags case-tags">{study.tags.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>

        <section className="section section-bordered case-body">
          <div className="container case-grid">
            <article className="card case-card"><h2 className="case-h">Problem</h2><p>{study.problem}</p></article>
            <article className="card case-card"><h2 className="case-h">Solution</h2><p>{study.solution}</p></article>
          </div>

          <div className="container">
            <h2 className="case-h case-h-wide">How I approached it</h2>
            <ol className="flow case-flow">
              {study.approach.map((a) => <li key={a.title}><strong>{a.title}</strong><span>{a.text}</span></li>)}
            </ol>
          </div>

          <div className="container case-grid">
            <article className="card case-card">
              <h2 className="case-h">Outcomes</h2>
              <ul className="bullets">{study.outcomes.map((o) => <li key={o}>{o}</li>)}</ul>
            </article>
            <article className="card case-card">
              <h2 className="case-h">What I learned</h2>
              <ul className="bullets">{study.learnings.map((o) => <li key={o}>{o}</li>)}</ul>
            </article>
          </div>

          {study.snippet && (
            <div className="container">
              <h2 className="case-h case-h-wide">Sample artifact</h2>
              <CodeBlock id={`case-${study.snippet}`} file={study.snippetFile ?? ''} html={SNIPPETS[study.snippet]} label={`${study.title} sample`} />
            </div>
          )}

          <div className="container case-pager">
            <Link to={`/case/${prev.slug}`} navigate={navigate} className="case-pager-link"><span className="mono">← Previous</span><strong>{prev.title}</strong></Link>
            <Link to={`/case/${next.slug}`} navigate={navigate} className="case-pager-link case-pager-next"><span className="mono">Next →</span><strong>{next.title}</strong></Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
