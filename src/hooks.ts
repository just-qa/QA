import { useEffect, useState } from 'react';

/* Tiny event bus so distant components (nav, palette, hero) can trigger UI actions. */
export const emit = (name: string, detail?: unknown) => window.dispatchEvent(new CustomEvent(name, { detail }));

export function useEvent<T = unknown>(name: string, handler: (detail: T) => void) {
  useEffect(() => {
    const fn = (e: Event) => handler((e as CustomEvent<T>).detail);
    window.addEventListener(name, fn);
    return () => window.removeEventListener(name, fn);
  });
}

export const showToast = (message: string) => emit('app:toast', message);
export const pulseRouteLoader = () => emit('app:route-pulse');
export const scrollToId = (id: string, block: ScrollLogicalPosition = 'start') =>
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block });

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Scroll-linked state: navbar border, brand reveal, reading progress and back-to-top. */
export function useScrollState() {
  const [state, setState] = useState({ scrolled: false, showBrand: false, progress: 0, showTop: false });
  useEffect(() => {
    const update = () => {
      const hero = document.querySelector('.hero h1');
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setState({
        scrolled: window.scrollY > 8,
        showBrand: hero ? hero.getBoundingClientRect().bottom < 72 : false,
        progress: scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0,
        showTop: window.scrollY >= 500,
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return state;
}

/** Scroll-spy: returns the id of the section nearest the viewport center. */
export function useScrollSpy(ids: readonly string[]) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

/**
 * Smooth per-section scroll reveals with gentle re-focus emphasis on revisit
 * (never hides already-visible content) and active-section `.in-view` tracking.
 */
export function useScrollReveal(key: string) {
  useEffect(() => {
    const reduced = prefersReducedMotion();
    const reveals = [...document.querySelectorAll<HTMLElement>('.reveal')];
    const sections = [...document.querySelectorAll<HTMLElement>('main > section')];

    if (reduced) {
      reveals.forEach((el) => el.classList.add('visible'));
      sections.forEach((s) => s.classList.add('in-view'));
      return;
    }

    // Reset stagger cleanly per section so cards cascade in order
    sections.forEach((section) => {
      section.querySelectorAll<HTMLElement>('.reveal').forEach((el, idx) => {
        el.style.transitionDelay = `${(idx % 4) * 65}ms`;
      });
    });

    const timers = new WeakMap<Element, number>();
    const revealObs = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          const el = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            if (!el.classList.contains('visible')) {
              el.classList.add('visible');
            } else if (el.dataset.left === '1') {
              // Subtle re-emphasis when scrolling back into view (never drops to invisible)
              delete el.dataset.left;
              el.classList.remove('re-focus');
              void el.offsetWidth;
              el.classList.add('re-focus');
              clearTimeout(timers.get(el));
              timers.set(
                el,
                window.setTimeout(() => el.classList.remove('re-focus'), 560),
              );
            }
          } else if (entry.boundingClientRect.bottom < 0) {
            el.classList.add('visible');
            el.dataset.left = '1';
          } else if (el.classList.contains('visible')) {
            el.dataset.left = '1';
          }
        }),
      { threshold: 0.08 },
    );
    reveals.forEach((el) => revealObs.observe(el));

    // Track which sections are currently in view (for kicker dash + dashboard bar fills)
    const sectionObs = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          entry.target.classList.toggle('in-view', entry.isIntersecting);
        }),
      { threshold: 0.12 },
    );
    sections.forEach((s) => sectionObs.observe(s));

    let queued = false;
    const sweep = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        reveals.forEach((el) => {
          if (!el.classList.contains('visible') && el.getBoundingClientRect().bottom < 0) {
            el.classList.add('visible');
          }
        });
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    return () => {
      revealObs.disconnect();
      sectionObs.disconnect();
      window.removeEventListener('scroll', sweep);
    };
  }, [key]);
}

/** Cursor-tracking spotlight + subtle 3D tilt on cards & metric tiles. */
export function useCardSpotlight(key: string) {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;
    const cleanups: (() => void)[] = [];

    document.querySelectorAll<HTMLElement>('.card, .metric-tile').forEach((card) => {
      const tilt = card.classList.contains('metric-tile') || card.classList.contains('strength');
      const onMove = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        if (tilt) {
          const rx = ((y / r.height - 0.5) * -5.5).toFixed(2);
          const ry = ((x / r.width - 0.5) * 5.5).toFixed(2);
          card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
        }
      };
      const onLeave = () => {
        if (tilt) card.style.transform = '';
      };
      card.addEventListener('pointermove', onMove);
      if (tilt) card.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        if (tilt) card.removeEventListener('pointerleave', onLeave);
      });
    });

    document.querySelectorAll<HTMLElement>('.btn-primary, .nav-cta, .socials a').forEach((btn) => {
      const onMove = (e: PointerEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) * 4.5;
        const dy = ((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) * 4.5;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('pointerleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('pointermove', onMove);
        btn.removeEventListener('pointerleave', onLeave);
      });
    });

    return () => cleanups.forEach((fn) => fn());
  }, [key]);
}

export function useCopy(label: string) {
  const [text, setText] = useState(label);
  const copy = async (value: string, toast: string) => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      // Fallback for mobile in-app browsers (e.g. Facebook/Instagram WebView)
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    setText(ok ? 'Copied!' : 'Copy failed');
    if (ok) showToast(toast);
    setTimeout(() => setText(label), 1800);
  };
  return [text, copy] as const;
}
