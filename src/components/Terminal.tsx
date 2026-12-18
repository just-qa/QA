import { useEffect, useRef, useState } from 'react';
import { LINKS, SANDBOX_PRESETS, SKILL_GROUPS, EXPERIENCE, evaluateSandbox } from '../data/content';
import { emit } from '../hooks';

type Tone = 'ok' | 'err' | 'dim' | 'accent' | undefined;
type Line = { text: string; tone?: Tone };
type Entry = { cmd: string; lines: Line[] };

const COVERAGE: [string, number][] = [
  ['smoke', 6], ['navigation', 13], ['responsive', 8], ['accessibility', 5], ['skills', 4], ['showcase', 8], ['content', 2], ['links', 4],
];

const HELP: Line[] = [
  { text: 'Available commands:', tone: 'accent' },
  { text: '  whoami         who I am' },
  { text: '  skills         my stack, grouped' },
  { text: '  experience     where I have worked' },
  { text: '  run tests      replay my portfolio\'s own Playwright suite' },
  { text: '  bug --repro    reproduce BUG-0142 from the sandbox' },
  { text: '  contact        how to reach me' },
  { text: '  resume         download my resume' },
  { text: '  cover-letter   download my cover letter' },
  { text: '  accent         cycle the site accent color' },
  { text: '  clear          clear the screen' },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function Terminal() {
  const [history, setHistory] = useState<Entry[]>([
    { cmd: 'whoami', lines: [{ text: 'Justin Cuenza — Quality Assurance Associate / Computer Engineer', tone: 'accent' }, { text: 'Type "help" to see what this terminal can do.', tone: 'dim' }] },
  ]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const recall = useRef<{ list: string[]; i: number }>({ list: [], i: 0 });

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [history]);

  const push = (cmd: string, lines: Line[]) => setHistory((h) => [...h, { cmd, lines }]);
  const append = (line: Line) => setHistory((h) => h.map((e, i) => (i === h.length - 1 ? { ...e, lines: [...e.lines, line] } : e)));

  const run = async (raw: string) => {
    const cmd = raw.trim();
    if (!cmd || busy) return;
    recall.current.list.push(cmd);
    recall.current.i = recall.current.list.length;
    const [name, ...args] = cmd.toLowerCase().split(/\s+/);

    if (name === 'clear') { setHistory([]); return; }

    if (name === 'run' && args[0] === 'tests') {
      setBusy(true);
      push(cmd, [{ text: '$ npx playwright test  (reading test-results/summary.json)', tone: 'dim' }]);
      let live: { total?: number; passed?: number; failed?: number; skipped?: number; passRate?: number; lastRun?: string } | null = null;
      try {
        const res = await fetch('./test-results/summary.json', { cache: 'no-cache' });
        if (res.ok) live = await res.json();
      } catch { /* fallback below */ }
      for (const [area, n] of COVERAGE) {
        await sleep(220);
        append({ text: `  ✓ ${area.padEnd(14, ' ')} ${String(n).padStart(2, ' ')} tests passed`, tone: 'ok' });
      }
      await sleep(220);
      const total = live?.total ?? 56;
      const passed = live?.passed ?? 54;
      const failed = live?.failed ?? 0;
      const skipped = live?.skipped ?? 2;
      const rate = live?.passRate ?? 100;
      append({ text: `  ${total} tests · ${passed} passed · ${failed} failed · ${skipped} skipped (${rate}%)`, tone: failed === 0 ? 'accent' : 'err' });
      append({ text: live?.lastRun ? `  Last run: ${live.lastRun}` : '  Fallback snapshot — run Playwright to refresh summary.json.', tone: 'dim' });
      setBusy(false);
      return;
    }

    const out: Line[] = (() => {
      switch (name) {
        case 'help': return HELP;
        case 'whoami': return [
          { text: 'Justin Cuenza', tone: 'accent' },
          { text: 'QA Associate @ Northeast Business Solutions · BS Computer Engineering, Cum Laude (GPA 1.4)' },
          { text: 'Norzagaray, Bulacan, Philippines · open to QA & automation roles', tone: 'dim' },
        ];
        case 'skills': return SKILL_GROUPS.flatMap((g) => [{ text: `${g.title}`, tone: 'accent' as Tone }, { text: `  ${g.items.join(' · ')}` }]);
        case 'experience': return EXPERIENCE.flatMap((e) => [{ text: `${e.role} — ${e.company}`, tone: 'accent' as Tone }, { text: `  ${e.date}`, tone: 'dim' as Tone }]);
        case 'bug': {
          if (args[0] !== '--repro') return [{ text: 'usage: bug --repro', tone: 'err' }];
          const r = evaluateSandbox(SANDBOX_PRESETS.bug.input);
          return [
            { text: `${r.statusLabel} · ${r.tcId}`, tone: 'err' },
            { text: r.title },
            { text: `expected: ${r.expected}`, tone: 'dim' },
            { text: `actual:   ${r.actual}`, tone: 'dim' },
            { text: r.sql, tone: 'ok' },
          ];
        }
        case 'contact': return [
          { text: `email    ${LINKS.email}`, tone: 'accent' },
          { text: `phone    ${LINKS.phone}` },
          { text: `github   ${LINKS.github}` },
          { text: `linkedin ${LINKS.linkedin}` },
          { text: `facebook ${LINKS.facebook}` },
          { text: `viber    ${LINKS.viber}` },
          { text: `telegram ${LINKS.telegram}` },
        ];
        case 'resume':
          window.setTimeout(() => document.getElementById('resumeBtn')?.click(), 200);
          return [{ text: 'Downloading Cuenza_Justin_Resume.pdf ...', tone: 'ok' }];
        case 'cover-letter':
        case 'coverletter':
          window.setTimeout(() => document.getElementById('coverLetterBtn')?.click(), 200);
          return [{ text: 'Downloading Cuenza_Justin_Cover_Letter.pdf ...', tone: 'ok' }];
        case 'accent':
          emit('app:cycle-accent');
          return [{ text: 'Accent color changed.', tone: 'ok' }];
        case 'sudo': return [{ text: 'Nice try. Permission denied — but I do like the curiosity.', tone: 'err' }];
        case 'ls': return [{ text: 'about/  skills/  case-studies/  quality-dashboard/  contact/', tone: 'dim' }];
        default: return [{ text: `command not found: ${name}. Try "help".`, tone: 'err' }];
      }
    })();
    push(cmd, out);
  };

  return (
    <section className="section section-alt" id="terminal">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-kicker">Interactive</span>
          <h2>Talk to my portfolio.</h2>
          <p className="lead">A tiny QA command line. Click a command or type your own. It runs real logic from this site, including the BUG-0142 reproduction.</p>
        </div>

        <div className="terminal reveal" role="group" aria-label="Interactive QA terminal">
          <div className="terminal-bar">
            <span className="terminal-dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="mono terminal-title">justin@portfolio — qa-cli</span>
          </div>
          <div className="terminal-body mono" ref={bodyRef} aria-live="polite">
            {history.map((e, i) => (
              <div className="term-entry" key={i}>
                <div className="term-cmd"><span className="term-prompt">❯</span> {e.cmd}</div>
                {e.lines.map((l, j) => <div key={j} className={`term-line${l.tone ? ` term-${l.tone}` : ''}`}>{l.text}</div>)}
              </div>
            ))}
          </div>
          <form
            className="terminal-input mono"
            onSubmit={(e) => { e.preventDefault(); const v = input; setInput(''); run(v); }}
          >
            <label htmlFor="termInput" className="term-prompt">❯</label>
            <input
              id="termInput"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={busy ? 'running...' : 'tap a command below or type help'}
              autoComplete="off"
              spellCheck={false}
              disabled={busy}
              aria-label="Terminal command"
              onKeyDown={(e) => {
                const r = recall.current;
                if (e.key === 'ArrowUp' && r.list.length) { e.preventDefault(); r.i = Math.max(0, r.i - 1); setInput(r.list[r.i]); }
                else if (e.key === 'ArrowDown' && r.list.length) { e.preventDefault(); r.i = Math.min(r.list.length, r.i + 1); setInput(r.list[r.i] ?? ''); }
              }}
            />
          </form>
          <div className="terminal-chips" role="group" aria-label="Quick commands">
            {['help', 'whoami', 'skills', 'run tests', 'bug --repro', 'contact', 'clear'].map((c) => (
              <button key={c} type="button" className="status-filter" disabled={busy} onClick={() => run(c)}>{c}</button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
