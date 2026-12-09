import { useEffect, useRef, useState } from 'react';
import { useEvent } from '../hooks';

export function Toast() {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const t1 = useRef<number | undefined>(undefined);
  const t2 = useRef<number | undefined>(undefined);

  useEvent<string>('app:toast', (msg) => {
    clearTimeout(t1.current);
    clearTimeout(t2.current);
    setMessage(msg);
    setMounted(true);
    requestAnimationFrame(() => setVisible(true));
    t1.current = window.setTimeout(() => {
      setVisible(false);
      t2.current = window.setTimeout(() => setMounted(false), 220);
    }, 2600);
  });

  return (
    <div className={`toast${visible ? ' is-visible' : ''}`} id="toast" role="status" aria-live="polite" hidden={!mounted}>{message}</div>
  );
}

export function BackToTop({ show }: { show: boolean }) {
  return (
    <button type="button" className="back-to-top" id="backToTop" aria-label="Back to top" hidden={!show} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15" /></svg>
    </button>
  );
}

export function XrayHud({ enabled, onClose }: { enabled: boolean; onClose: () => void }) {
  const [t, setT] = useState({ viewport: '—', bp: '—', overflow: '—', images: '—' });

  useEffect(() => {
    if (!enabled) return;
    const update = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const overflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const imgs = [...document.querySelectorAll('img')];
      const loaded = imgs.filter((i) => i.complete && i.naturalWidth > 0).length;
      setT({
        viewport: `${w}×${h}`,
        bp: w <= 760 ? 'Mobile' : w <= 980 ? 'Tablet' : 'Desktop',
        overflow: overflow === 0 ? '0px (OK)' : `${overflow}px (WARN)`,
        images: `${loaded}/${imgs.length} OK`,
      });
    };
    update();
    window.addEventListener('resize', update, { passive: true });
    return () => window.removeEventListener('resize', update);
  }, [enabled]);

  return (
    <aside className="xray-hud" id="xrayHud" aria-label="QA X-Ray live telemetry" hidden={!enabled}>
      <div className="xray-hud-head">
        <span className="mono xray-hud-title">QA X-RAY INSPECTOR</span>
        <button type="button" className="xray-hud-close" id="xrayClose" aria-label="Close QA X-Ray Inspector" onClick={onClose}>×</button>
      </div>
      <dl className="xray-metrics mono">
        <div><dt>Viewport</dt><dd id="xrayViewport">{t.viewport}</dd></div>
        <div><dt>Breakpoint</dt><dd id="xrayBp">{t.bp}</dd></div>
        <div><dt>Overflow</dt><dd id="xrayOverflow">{t.overflow}</dd></div>
        <div><dt>Images</dt><dd id="xrayImages">{t.images}</dd></div>
      </dl>
    </aside>
  );
}
