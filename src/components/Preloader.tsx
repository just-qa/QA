import { useEffect, useRef, useState } from 'react';

type Props = { onFinish: () => void };

const STATUS = ['[1/3] init_qa_runtime...', '[2/3] verify_dom_a11y...', '[3/3] all_checks_passed ✓'];

/** Animated QA monogram intro. Remount (via `key`) to replay in place — no page reload. */
export function Preloader({ onFinish }: Props) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const allowSkipAt = useRef(performance.now() + 140);
  const finished = useRef(false);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    window.setTimeout(onFinish, 440);
  };

  useEffect(() => {
    const raf = requestAnimationFrame(() => setStarted(true));
    const timers = [
      window.setTimeout(() => setStep(1), 420),
      window.setTimeout(() => setStep(2), 820),
      window.setTimeout(finish, 1340),
    ];
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cls = ['preloader', started && 'is-playing', step === 2 && 'is-passed', done && 'is-done'].filter(Boolean).join(' ');

  return (
    <div
      className={cls}
      id="preloader"
      aria-hidden="true"
      onClick={() => performance.now() >= allowSkipAt.current && finish()}
    >
      <div className="preloader-grid" aria-hidden="true" />
      <div className="preloader-inner">
        <div className="preloader-logo">
          <span className="preloader-orbit" aria-hidden="true" />
          <svg className="jc-monogram" viewBox="0 0 120 120" width="104" height="104" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="jcFrameGrad" x1="14" y1="14" x2="106" y2="106" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="55%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#34d399" />
              </linearGradient>
              <linearGradient id="jcSheenGrad" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
                <stop offset="50%" stopColor="#ffffff" stopOpacity="0.18" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
              </linearGradient>
              <clipPath id="jcFrameClip">
                <rect x="14" y="14" width="92" height="92" rx="22" />
              </clipPath>
            </defs>
            <rect className="jc-bg" x="14" y="14" width="92" height="92" rx="22" />
            <g clipPath="url(#jcFrameClip)">
              <rect className="jc-sheen" x="-110" y="0" width="84" height="120" fill="url(#jcSheenGrad)" />
            </g>
            <rect className="jc-frame" x="14" y="14" width="92" height="92" rx="22" pathLength="100" />
            <path className="jc-letter qa-q" d="M 42 39 A 12.5 12.5 0 0 1 54.5 51.5 V 66.5 A 12.5 12.5 0 0 1 29.5 66.5 V 51.5 A 12.5 12.5 0 0 1 42 39 Z" pathLength="100" />
            <path className="jc-letter qa-q-tail" d="M 47 70 L 56 81" pathLength="100" />
            <path className="jc-letter qa-a" d="M 64 81 L 77 39 L 90 81" pathLength="100" />
            <path className="jc-letter qa-a-bar" d="M 68.5 68 H 85.5" pathLength="100" />
            <g className="jc-badge">
              <circle cx="96" cy="96" r="15" fill="#0b0d11" />
              <circle className="jc-badge-ring" cx="96" cy="96" r="12" />
              <path className="jc-check" d="M 90.8 96.2 L 94.4 99.8 L 101.6 92.2" pathLength="100" />
            </g>
          </svg>
        </div>
        <div className="preloader-readout">
          <div className={`preloader-status mono${step === 2 ? ' passed' : ''}`} id="preloaderStatus">{STATUS[step]}</div>
          <div className="preloader-bar" aria-hidden="true"><div className="preloader-fill" id="preloaderFill" /></div>
          <div className="preloader-hint mono">tap or click anywhere to skip</div>
        </div>
      </div>
    </div>
  );
}
