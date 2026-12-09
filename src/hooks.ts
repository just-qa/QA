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

/** Reveals every `.reveal` element on scroll, with a sweep for anything skipped by fast scrolling. */
export function useScrollReveal(key: string) {
  useEffect(() => {
    const reveals = [...document.querySelectorAll<HTMLElement>('.reveal')];
    const observer = new IntersectionObserver(
      (entries, obs) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting || entry.boundingClientRect.bottom < 0) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        }),
      { threshold: 0.1 },
    );
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${(i % 3) * 55}ms`;
      observer.observe(el);
    });

    let queued = false;
    const sweep = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        reveals.forEach((el) => {
          if (!el.classList.contains('visible') && el.getBoundingClientRect().bottom < 0) {
            el.classList.add('visible');
            observer.unobserve(el);
          }
        });
      });
    };
    window.addEventListener('scroll', sweep, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', sweep);
    };
  }, [key]);
}

/** Cursor-tracking spotlight on cards (skipped on touch / reduced motion). */
export function useCardSpotlight(key: string) {
  useEffect(() => {
    if (window.matchMedia('(pointer: coarse)').matches || prefersReducedMotion()) return;
    const handlers: [HTMLElement, (e: PointerEvent) => void][] = [];
    document.querySelectorAll<HTMLElement>('.card').forEach((card) => {
      const fn = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
      };
      card.addEventListener('pointermove', fn);
      handlers.push([card, fn]);
    });
    return () => handlers.forEach(([el, fn]) => el.removeEventListener('pointermove', fn));
  }, [key]);
}

export function useCopy(label: string) {
  const [text, setText] = useState(label);
  const copy = async (value: string, toast: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setText('Copied!');
      showToast(toast);
    } catch {
      setText('Press Ctrl+C');
    }
    setTimeout(() => setText(label), 1800);
  };
  return [text, copy] as const;
}
