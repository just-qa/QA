import { useState } from 'react';
import { EDUCATION, EXPERIENCE, LINKS, METRICS, PIPELINE, SKILL_GROUPS, STRENGTHS } from '../data/content';
import { trackCoverLetterDownload, trackResumeDownload } from '../lib/analytics';
import { emit, pulseRouteLoader, showToast, useCopy } from '../hooks';
import { Aurora, Marquee, Typer } from './HeroFx';

const Icon = ({ children, size = 16 }: { children: React.ReactNode; size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);

const IN_APP_BROWSER_RE = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|Messenger|Line\/|TikTok|BytedanceWebview/i;
const isInAppBrowser = () => typeof navigator !== 'undefined' && IN_APP_BROWSER_RE.test(navigator.userAgent);

export function Hero() {
  const handleResumeDownload = () => {
    trackResumeDownload();
    if (isInAppBrowser()) {
      showToast('Downloading resume… If Facebook blocks it, tap ⋮ → Open in browser.');
    }
  };

  const handleCoverLetterDownload = () => {
    trackCoverLetterDownload();
    if (isInAppBrowser()) {
      showToast('Downloading cover letter… If Facebook blocks it, tap ⋮ → Open in browser.');
    }
  };

  return (
    <section className="hero" id="home">
      <Aurora />
      <div className="container hero-inner">
        <div className="hero-copy">
          <div className="hero-status-bar reveal">
            <span className="hero-pill">
              <span className="status-indicator" aria-hidden="true" />
              <span>Available for QA &amp; Automation Roles</span>
            </span>
            <button type="button" className="hero-qa-pill mono" id="heroQaJump" aria-label="Run live portfolio QA check" onClick={() => { pulseRouteLoader(); emit('app:run-live-check'); }}>
              <span className="hero-qa-check" aria-hidden="true">✓</span>
              <span>QA Gate: Passing</span>
            </button>
          </div>
          <p className="hero-title reveal">Quality Assurance Associate <span className="sep" aria-hidden="true">/</span> Computer Engineer</p>
          <h1 className="reveal">Justin Cuenza</h1>
          <Typer />
          <p className="hero-tagline reveal">Safeguarding web, mobile, HRIS, and payroll releases through manual precision, Playwright + TypeScript automation, API &amp; MySQL validation, and CI/CD workflow tooling.</p>

          <div className="hero-facts reveal">
            <div className="fact"><span className="fact-label">Education</span><span className="badge">BS Computer Engineering — Cum Laude (GPA 1.4)</span></div>
            <div className="fact"><span className="fact-label">Current Role</span><span className="fact-value">QA Associate, Northeast Business Solutions</span></div>
            <div className="fact">
              <span className="fact-label">Location</span>
              <span className="hero-location">
                <Icon size={14}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></Icon>
                Norzagaray, Bulacan, Philippines
              </span>
            </div>
          </div>

          <div className="hero-actions reveal">
            <a href="#projects" className="btn btn-primary" onClick={pulseRouteLoader}>
              <span>View QA Showcase</span>
              <Icon size={15}><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></Icon>
            </a>
            <a href={LINKS.resume} className="btn btn-secondary" id="resumeBtn" download="Cuenza_Justin_Resume.pdf" onClick={handleResumeDownload}>
              <Icon><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></Icon>
              Download Resume
            </a>
            <a href={LINKS.coverLetter} className="btn btn-secondary" id="coverLetterBtn" download="Cuenza_Justin_Cover_Letter.pdf" onClick={handleCoverLetterDownload}>
              <Icon><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /></Icon>
              Cover Letter
            </a>
            <a href={LINKS.gmailCompose} className="btn btn-ghost" target="_blank" rel="noopener noreferrer">Contact Me</a>
          </div>
        </div>

        <aside className="hero-portrait reveal" aria-label="Profile portrait">
          <div className="portrait-card" id="portraitCard"
            onPointerMove={(e) => {
              if (window.matchMedia('(pointer: coarse)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
              const el = e.currentTarget;
              const r = el.getBoundingClientRect();
              const x = (e.clientX - r.left) / r.width - 0.5;
              const y = (e.clientY - r.top) / r.height - 0.5;
              el.style.transform = `rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
            }}
            onPointerLeave={(e) => { e.currentTarget.style.transform = ''; }}
          >
            <span className="corner tl" aria-hidden="true" /><span className="corner tr" aria-hidden="true" />
            <span className="corner bl" aria-hidden="true" /><span className="corner br" aria-hidden="true" />
            <div className="portrait-frame">
              <img src="assets/justin-cuenza.jpg" alt="Portrait of Justin Cuenza, Quality Assurance Associate" width={440} height={510} />
            </div>
            <div className="portrait-meta">
              <div className="portrait-status">
                <span className="status-indicator" aria-hidden="true" />
                <span>Open to QA &amp; Automation roles</span>
              </div>
              <p className="portrait-focus mono">Manual QA · Playwright · API · MySQL</p>
            </div>
          </div>
        </aside>
      </div>

      <div className="container">
        <div className="hero-metrics reveal" aria-label="QA engineering highlights">
          {METRICS.map((m) => (
            <div className="metric-tile" key={m.label}>
              <span className="metric-value mono">{m.value}</span>
              <span className="metric-label">{m.label}</span>
              <span className="metric-sub">{m.sub}</span>
            </div>
          ))}
        </div>
      </div>
      <Marquee />
    </section>
  );
}

export function About() {
  return (
    <section className="section section-bordered" id="about">
      <div className="container">
        <div className="about-layout">
          <div className="about-intro reveal">
            <span className="section-kicker">About</span>
            <h2>Testing from the UI down to the database row.</h2>
            <p className="lead">Detail-oriented Computer Engineer specializing in Software Quality Assurance (Manual &amp; Automation) in Agile environments, backed by enterprise IT Helpdesk experience.</p>
            <p className="body-copy">My background in enterprise technical support trained me to isolate environment issues quickly and communicate clearly with developers and stakeholders—whether validating payroll cutoffs, automating repetitive regression paths, or checking MySQL tables after an API call.</p>
          </div>
          <div className="strengths-list">
            {STRENGTHS.map((s) => (
              <article className="card strength reveal" key={s.num}>
                <div className="strength-head"><span className="strength-num mono">{s.num}</span><h3>{s.title}</h3></div>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section className="section section-alt" id="skills">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-kicker">Technical Skills &amp; Standardized Stack</span>
          <h2>Frameworks, Tooling &amp; Quality Pipeline</h2>
          <p className="lead">Industry-standard QA frameworks, automation libraries, CI/CD pipelines, and backend verification tools I use across every release cycle.</p>
        </div>
        <div className="skills-grid">
          {SKILL_GROUPS.map((g) => (
            <div className="card skill-group reveal" key={g.title}>
              <div className="skill-group-head"><h3>{g.title}</h3><span className="skill-count mono">{g.items.length}</span></div>
              <ul className={g.accent ? 'pills pills-accent' : 'pills'}>
                {g.items.map((i) => <li key={i}>{i}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="card qa-pipeline reveal" aria-label="Standardized QA release pipeline">
          <div className="qa-pipeline-head">
            <span className="qa-proof-badge mono">STANDARDIZED QA ARCHITECTURE</span>
            <p>How every release moves from specification to production sign-off</p>
          </div>
          <ol className="pipeline-steps">
            {PIPELINE.map((p) => (
              <li key={p.layer}>
                <span className="pipeline-num mono">{p.layer}</span>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Experience() {
  return (
    <section className="section section-alt" id="experience">
      <div className="container">
        <div className="section-head reveal"><span className="section-kicker">Experience</span><h2>Work History</h2></div>
        <ol className="timeline">
          {EXPERIENCE.map((e) => (
            <li className="timeline-item reveal" key={e.role}>
              <span className={`timeline-dot${e.current ? ' active' : ''}`} aria-hidden="true" />
              <div className="card exp-card">
                <div className="tl-head">
                  <div>
                    {e.current ? (
                      <div className="role-row"><h3>{e.role}</h3><span className="current-pill">Current</span></div>
                    ) : (
                      <h3>{e.role}</h3>
                    )}
                    <p className="company">{e.company}</p>
                  </div>
                  <span className="date mono">{e.date}</span>
                </div>
                <ul className="bullets">{e.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section className="section section-bordered" id="education">
      <div className="container">
        <div className="section-head reveal"><span className="section-kicker">Education</span><h2>Academic Background</h2></div>
        <div className="grid grid-2">
          {EDUCATION.map((e) => (
            <article className="card edu reveal" key={e.title}>
              <span className="date mono">{e.date}</span>
              <h3>{e.title}</h3>
              <p className="company">{e.school}</p>
              {e.honor && <p className="edu-honor">{e.honor}</p>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Contact() {
  const [label, copy] = useCopy('Copy');
  const [urlLabel, copyUrl] = useCopy('Copy Link');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Interview / Hiring');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ type: 'ok' | 'err'; text: string; mailto?: string } | null>(null);

  const buildGmailUrl = () => {
    const sub = encodeURIComponent(`[Portfolio · ${subject}] Message from ${name.trim() || 'Visitor'}`);
    const body = encodeURIComponent(`From: ${name.trim()} (${email.trim()})\n\n${message.trim()}`);
    return `${LINKS.gmailCompose}&su=${sub}&body=${body}`;
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) || message.trim().length < 10) {
      setStatus({ type: 'err', text: 'Please enter your name, a valid email, and a message (10+ characters).' });
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const emailReq = fetch(`https://formsubmit.co/ajax/${LINKS.email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          _replyto: email.trim(),
          _subject: `[Portfolio · ${subject}] Message from ${name.trim()}`,
          inquiry_type: subject,
          message: message.trim(),
          _template: 'table',
        }),
      }).then(async (res) => {
        if (!res.ok) throw new Error('Email service error');
        return res.json();
      });

      const dbReq = import('../lib/firebase')
        .then(({ sendContactMessage }) => sendContactMessage({ name, email, subject, message }))
        .catch(() => undefined);

      await Promise.all([emailReq, dbReq]);
      setStatus({ type: 'ok', text: 'Message sent! I will get back to you shortly.' });
      setName('');
      setEmail('');
      setMessage('');
      showToast('Message sent');
    } catch {
      setStatus({
        type: 'err',
        text: 'Could not send right now — click below to send directly in Gmail.',
        mailto: buildGmailUrl(),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section section-alt" id="contact">
      <div className="container">
        <div className="contact card reveal">
          <div className="contact-left">
            <div className="contact-copy">
              <span className="section-kicker">Contact</span>
              <h2>Open to QA &amp; Test Automation opportunities.</h2>
              <p className="lead">Looking for a QA Engineer who bridges manual precision, Playwright automation, and backend SQL checks? Send a note or reach out directly.</p>
            </div>
            <div className="contact-list">
              <div className="contact-group">
                <a href={LINKS.gmailCompose} className="contact-item" target="_blank" rel="noopener noreferrer">
                  <Icon size={18}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></Icon>
                  <span>{LINKS.email}</span>
                </a>
                <button type="button" className="copy-email-btn" id="copyEmailBtn" aria-label="Copy email address" onClick={() => copy(LINKS.email, 'Email copied to clipboard')}>{label}</button>
              </div>
              <a href={LINKS.phoneHref} className="contact-item">
                <Icon size={18}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></Icon>
                <span>{LINKS.phone}</span>
              </a>
              <div className="contact-group">
                <span className="contact-item contact-url mono">justin-cuenza-qa.web.app</span>
                <button type="button" className="copy-email-btn" id="copyUrlBtn" aria-label="Copy portfolio URL" onClick={() => copyUrl('https://justin-cuenza-qa.web.app', 'Portfolio URL copied to clipboard')}>{urlLabel}</button>
              </div>
            </div>
          </div>

          <form className="contact-form" id="contactForm" onSubmit={onSubmit} noValidate>
            <div className="cf-row">
              <div className="field">
                <label htmlFor="cfName">Your Name</label>
                <input id="cfName" type="text" placeholder="Jane Recruiter" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
              </div>
              <div className="field">
                <label htmlFor="cfEmail">Email Address</label>
                <input id="cfEmail" type="email" placeholder="jane@company.com" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={120} required />
              </div>
            </div>
            <div className="field">
              <label htmlFor="cfSubject">Inquiry Type</label>
              <select id="cfSubject" value={subject} onChange={(e) => setSubject(e.target.value)}>
                <option value="Interview / Hiring">Interview / Hiring Opportunity</option>
                <option value="QA Automation Project">QA Automation / Testing Project</option>
                <option value="General Inquiry">General Inquiry</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="cfMsg">Message</label>
              <textarea id="cfMsg" rows={3} placeholder="Role details, interview availability, or project inquiry..." value={message} onChange={(e) => setMessage(e.target.value)} maxLength={2000} required />
            </div>
            <div className="cf-actions">
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send Message'}
              </button>
              {status?.mailto && (
                <a href={status.mailto} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">Open in Gmail</a>
              )}
              {status && (
                <p className={`cf-status mono ${status.type === 'ok' ? 'cf-ok' : 'cf-err'}`} role="status">
                  {status.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <p>© <span id="year">{new Date().getFullYear()}</span> Justin Cuenza · Norzagaray, Bulacan, Philippines</p>
        <div className="socials">
          <a href={LINKS.github} id="githubLink" aria-label="GitHub" title="GitHub" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" /></svg>
          </a>
          <a href={LINKS.linkedin} id="linkedinLink" aria-label="LinkedIn" title="LinkedIn" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" /></svg>
          </a>
          <a href={LINKS.facebook} id="facebookLink" aria-label="Facebook" title="Facebook" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07c0 6.02 4.39 11.01 10.13 11.93v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.69 4.53-4.69 1.31 0 2.68.24 2.68.24v2.96h-1.51c-1.49 0-1.95.93-1.95 1.88v2.27h3.33l-.53 3.49h-2.8V24C19.61 23.08 24 18.09 24 12.07z" /></svg>
          </a>
          <a href={LINKS.viber} id="viberLink" aria-label="Viber" title="Viber" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M11.4 0C5.54 0 1.2 3.88 1.2 9.48c0 2.9 1.15 5.47 3.22 7.22v3.6c0 .56.63.9 1.09.58l3.25-2.25c.85.2 1.73.31 2.64.31 5.86 0 10.2-3.88 10.2-9.46C21.6 3.88 17.26 0 11.4 0zm5.34 13.78c-.23.64-1.33 1.23-1.85 1.31-.47.07-1.08.1-1.75-.11-.41-.13-.93-.3-1.6-.59-2.82-1.22-4.66-4.07-4.8-4.26-.14-.19-1.15-1.53-1.15-2.92s.73-2.07.99-2.35c.26-.28.56-.35.75-.35h.54c.17 0 .41-.07.64.49.23.56.8 1.94.87 2.08.07.14.12.31.02.5-.1.19-.14.31-.28.47-.14.16-.3.37-.42.5-.14.14-.29.29-.12.57.16.28.73 1.21 1.58 1.96 1.08.96 2 1.26 2.28 1.4.28.14.45.12.61-.07.16-.19.7-.82.89-1.1.19-.28.38-.23.64-.14.26.09 1.64.77 1.92.91.28.14.47.21.54.33.07.12.07.69-.16 1.33z" /></svg>
          </a>
          <a href={LINKS.telegram} id="telegramLink" aria-label="Telegram" title="Telegram" target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M11.94 0A12 12 0 1 0 24 12 12 12 0 0 0 11.94 0zm5.89 8.19-1.97 9.28c-.15.66-.54.82-1.09.51l-3-2.21-1.45 1.39c-.16.16-.3.3-.61.3l.22-3.05 5.56-5.02c.24-.21-.05-.33-.37-.12l-6.87 4.33-2.96-.92c-.64-.2-.66-.64.14-.95l11.57-4.46c.54-.19 1.01.13.83.92z" /></svg>
          </a>
          <a href={LINKS.gmailCompose} id="emailLink" aria-label="Email Justin Cuenza via Gmail" title="Gmail" target="_blank" rel="noopener noreferrer">
            <Icon size={19}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></Icon>
          </a>
        </div>
      </div>
    </footer>
  );
}

export { showToast };
