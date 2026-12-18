import { useEffect, useRef, useState } from 'react';
import { emit, scrollToId, useEvent } from '../hooks';

type Command = { label: string; tag: string; nav?: boolean; keywords: string; run: () => void };

export function CommandPalette({ onReplay, onToggleXray }: { onReplay: () => void; onToggleXray: () => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const commands: Command[] = [
    { label: 'Replay Opening QA Animation', tag: 'QA Action', keywords: 'intro opening preloader boot animation replay', run: onReplay },
    { label: 'Run Live QA Smoke Check', tag: 'QA Action', keywords: 'test smoke check playwright verify', run: () => emit('app:run-live-check') },
    { label: 'Toggle QA X-Ray Inspector', tag: 'QA Action', keywords: 'xray layout blueprint telemetry debug overflow', run: onToggleXray },
    { label: 'Cycle Accent Theme', tag: 'Theme', keywords: 'accent color theme cobalt emerald violet amber', run: () => emit('app:cycle-accent') },
    { label: 'Toggle Light / Dark Mode', tag: 'Theme', keywords: 'theme light dark mode appearance', run: () => emit('app:toggle-theme') },
    { label: 'Open Live QA Sandbox (Payroll Simulator)', tag: 'QA Action', keywords: 'sandbox playground leave simulator bug 0142', run: () => emit('app:open-tab', 'c') },
    { label: 'Open Sample Bug Report (BUG-0142)', tag: 'QA Action', keywords: 'bug defect sql report unpaid leave', run: () => emit('app:open-tab', 'b') },
    { label: 'View Playwright Sample Script', tag: 'QA Action', keywords: 'code script playwright pom typescript login', run: () => emit('app:open-code1') },
    { label: 'Download Resume (PDF)', tag: 'Resume', keywords: 'resume cv pdf download ats', run: () => document.getElementById('resumeBtn')?.click() },
    { label: 'Download Cover Letter (PDF)', tag: 'Cover Letter', keywords: 'cover letter application pdf download ats', run: () => document.getElementById('coverLetterBtn')?.click() },
    { label: 'Copy Email Address (cuenzajustin18@gmail.com)', tag: 'Contact', keywords: 'email copy hire contact recruiter', run: () => document.getElementById('copyEmailBtn')?.click() },
    { label: 'Copy Portfolio Link (justin-cuenza-qa.web.app)', tag: 'Share', keywords: 'share link url copy portfolio', run: () => document.getElementById('copyUrlBtn')?.click() },
    { label: 'Go to About & Strengths', tag: 'Section', nav: true, keywords: 'about bio summary', run: () => scrollToId('about') },
    { label: 'Go to Technical Skills', tag: 'Section', nav: true, keywords: 'skills stack tools', run: () => scrollToId('skills') },
    { label: 'Go to QA Showcase', tag: 'Section', nav: true, keywords: 'projects showcase case studies', run: () => scrollToId('projects') },
    { label: 'Go to Work Experience', tag: 'Section', nav: true, keywords: 'experience work history nbs lto', run: () => scrollToId('experience') },
    { label: 'Go to Education', tag: 'Section', nav: true, keywords: 'education sti cum laude degree', run: () => scrollToId('education') },
    { label: 'Go to Contact', tag: 'Section', nav: true, keywords: 'contact phone email', run: () => scrollToId('contact') },
  ];

  const q = query.trim().toLowerCase();
  const filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.keywords.includes(q) || c.tag.toLowerCase().includes(q));

  const openPalette = () => { setOpen(true); setQuery(''); setIndex(0); };
  const close = () => {
    if (!open) return;
    setOpen(false);
    document.getElementById('cmdTrigger')?.focus();
  };
  const execute = (i: number) => {
    const cmd = filtered[i];
    document.body.style.overflow = '';
    setOpen(false);
    if (cmd) {
      requestAnimationFrame(() => cmd.run());
    }
  };

  useEvent('app:palette-open', openPalette);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Only auto-focus input on desktop/laptop so mobile doesn't immediately cover the list with a keyboard
    if (!window.matchMedia('(pointer: coarse)').matches) {
      inputRef.current?.focus();
    }
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        open ? close() : openPalette();
      } else if (e.key === 'Escape' && open) close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (!open) return <div className="cmd-backdrop" id="cmdModal" role="dialog" aria-modal="true" aria-label="Command palette" hidden />;

  return (
    <div className="cmd-backdrop" id="cmdModal" role="dialog" aria-modal="true" aria-label="Command palette" onClick={(e) => e.target === e.currentTarget && close()}>
      <div className="cmd-dialog">
        <div className="cmd-input-wrap">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
          <input
            ref={inputRef}
            type="text"
            id="cmdInput"
            placeholder="Search sections or actions..."
            autoComplete="off"
            aria-label="Search commands"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setIndex(0); }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIndex((i) => (i + 1) % Math.max(filtered.length, 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setIndex((i) => (i - 1 + filtered.length) % Math.max(filtered.length, 1)); }
              else if (e.key === 'Enter' && filtered.length) { e.preventDefault(); execute(index); }
            }}
          />
          <button
            type="button"
            className="cmd-close"
            id="cmdClose"
            aria-label="Close quick menu"
            title="Close (Esc)"
            onClick={close}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
            <span className="cmd-close-label">Close</span>
          </button>
        </div>
        <ul className="cmd-list" id="cmdList" role="listbox" aria-label="Available commands">
          {filtered.length === 0 && <li className="cmd-empty">No matching commands.</li>}
          {filtered.map((c, i) => (
            <li key={c.label} className={`cmd-item${i === index ? ' selected' : ''}`} role="option" aria-selected={i === index} onClick={() => execute(i)}>
              <span>{c.label}</span>
              <span className={`cmd-item-tag${c.nav ? ' nav-tag' : ''}`}>{c.tag}</span>
            </li>
          ))}
        </ul>
        <div className="cmd-footer mono">
          <span className="cmd-hints-desktop"><span>↑↓ navigate</span><span>↵ select</span><span>Esc close</span></span>
          <span className="cmd-hints-mobile">Tap any item to jump · Tap Close to exit</span>
        </div>
      </div>
    </div>
  );
}
