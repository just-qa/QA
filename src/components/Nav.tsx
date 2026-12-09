import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS } from '../data/content';
import { emit, pulseRouteLoader, useScrollSpy, useScrollState } from '../hooks';

type Props = {
  xray: boolean;
  onToggleXray: () => void;
  onReplay: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  accent: string;
  onCycleAccent: () => void;
};

export function Nav({ xray, onToggleXray, onReplay, theme, onToggleTheme, accent, onCycleAccent }: Props) {
  const { scrolled, showBrand, progress } = useScrollState();
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const pulseTimer = useRef<number | undefined>(undefined);
  const spyIds = [...NAV_LINKS.map((l) => l.id), 'contact'];
  const active = useScrollSpy(spyIds);
  const isMac = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onOutside = (e: MouseEvent) => {
      const nav = document.getElementById('nav');
      if (open && nav && !nav.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('click', onOutside);
    if (open && window.matchMedia('(max-width: 760px)').matches) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    const onPulse = () => {
      clearTimeout(pulseTimer.current);
      setPulse(false);
      requestAnimationFrame(() => {
        setPulse(true);
        pulseTimer.current = window.setTimeout(() => setPulse(false), 620);
      });
    };
    window.addEventListener('app:route-pulse', onPulse);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('click', onOutside);
      window.removeEventListener('app:route-pulse', onPulse);
    };
  }, [open]);

  const onLink = () => {
    document.body.style.overflow = '';
    setOpen(false);
    pulseRouteLoader();
  };

  return (
    <header className={`nav${scrolled ? ' scrolled' : ''}${showBrand ? ' show-brand' : ''}${open ? ' menu-open' : ''}`} id="nav">
      <div className="container nav-inner">
        <a
          href="#home"
          className="logo"
          id="brandLogo"
          aria-label="Justin Cuenza — replay QA intro and return to top"
          title="Click to replay QA boot animation (no reload)"
          onClick={(e) => {
            e.preventDefault();
            if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
            onReplay();
          }}
        >
          <span className="logo-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="26" height="26" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="2" y="2" width="28" height="28" rx="7" fill="#131720" stroke="url(#navLogoGrad)" strokeWidth="1.8" />
              <defs>
                <linearGradient id="navLogoGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3b82f6" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
              <text x="16" y="20.2" textAnchor="middle" fontFamily="Plus Jakarta Sans, system-ui, sans-serif" fontSize="11.5" fontWeight="800" fill="#f8fafc">QA</text>
              <circle cx="25.5" cy="25.5" r="3.5" fill="#10b981" stroke="#0b0d11" strokeWidth="1.2" />
            </svg>
          </span>
          <span className="logo-text">
            <span className="logo-default" aria-hidden="true">QA Portfolio</span>
            <span className="logo-name">Justin Cuenza</span>
          </span>
        </a>

        <button className="nav-toggle" id="navToggle" aria-label="Toggle navigation menu" aria-expanded={open} aria-controls="navLinks" onClick={() => setOpen((v) => !v)}>
          <span /><span /><span />
        </button>

        {open && <div className="nav-backdrop" aria-hidden="true" onClick={() => setOpen(false)} />}
        <nav className={`nav-links${open ? ' open' : ''}`} id="navLinks" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a key={l.id} href={`#${l.id}`} className={active === l.id ? 'active' : undefined} onClick={onLink}>{l.label}</a>
          ))}
          <a href="#contact" className={`nav-cta${active === 'contact' ? ' active' : ''}`} onClick={onLink}>Contact</a>
        </nav>

        <div className="nav-tools">
          <button type="button" className="cmd-trigger" id="cmdTrigger" aria-label="Open command palette (Ctrl+K)" aria-haspopup="dialog" aria-controls="cmdModal" onClick={() => emit('app:palette-open')}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
            <kbd className="mono">{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <button type="button" className="theme-trigger" id="accentTrigger" aria-label={`Cycle accent color (current: ${accent})`} title={`Accent: ${accent}`} onClick={onCycleAccent}>
            <span className="accent-swatch" aria-hidden="true" />
          </button>
          <button type="button" className="theme-trigger" id="themeToggle" aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} onClick={onToggleTheme}>
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            )}
          </button>
          <button type="button" className="xray-trigger" id="xrayTrigger" aria-pressed={xray} aria-label="Toggle QA X-Ray Inspector" onClick={onToggleXray}>
            <span className="xray-dot" aria-hidden="true" />
            <span className="mono">X-Ray</span>
          </button>
        </div>
      </div>
      <div className={`route-loader${pulse ? ' is-active' : ''}`} id="routeLoader" aria-hidden="true" />
      <div className="scroll-progress" id="scrollProgress" aria-hidden="true" style={{ transform: `scaleX(${progress})` }} />
    </header>
  );
}
