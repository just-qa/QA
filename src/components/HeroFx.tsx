import { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../hooks';

const PHRASES = [
  'ships release confidence, not just bug reports',
  'automates regression with Playwright + TypeScript',
  'verifies the UI, the API and the database row',
  'turns vague failures into developer-ready defects',
];

/** Decorative typing line (hidden from assistive tech; the h1 + tagline carry the meaning). */
export function Typer() {
  const reduced = prefersReducedMotion();
  const [text, setText] = useState(reduced ? PHRASES[0] : '');

  useEffect(() => {
    if (reduced) return;
    let phrase = 0;
    let char = 0;
    let deleting = false;
    let timer: number;
    const tick = () => {
      const full = PHRASES[phrase];
      char += deleting ? -1 : 1;
      setText(full.slice(0, char));
      let delay = deleting ? 22 : 46;
      if (!deleting && char === full.length) { deleting = true; delay = 1700; }
      else if (deleting && char === 0) { deleting = false; phrase = (phrase + 1) % PHRASES.length; delay = 380; }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, [reduced]);

  return (
    <p className="hero-typer mono" aria-hidden="true">
      <span className="typer-prompt">$ qa-engineer</span> <span className="typer-text">{text}</span><span className="typer-caret" />
    </p>
  );
}

const TECH = ['Playwright', 'TypeScript', 'React', 'Postman', 'Swagger / OpenAPI', 'MySQL', 'Jenkins', 'GitHub Actions', 'axe-core', 'Git', 'Firebase', 'Agile / Scrum'];

export function Marquee() {
  return (
    <div className="marquee" aria-label="Technologies I work with">
      <ul className="marquee-track">
        {TECH.map((t) => <li key={t}>{t}</li>)}
        {TECH.map((t) => <li key={`${t}-dup`} aria-hidden="true">{t}</li>)}
      </ul>
    </div>
  );
}

export function Aurora() {
  return (
    <div className="hero-aurora" aria-hidden="true">
      <span /><span /><span />
    </div>
  );
}
