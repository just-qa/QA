import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

const BASE = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

const stripBase = (pathname: string) => {
  if (BASE && pathname.startsWith(BASE)) {
    const rest = pathname.slice(BASE.length);
    return rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname || '/';
};

const withBase = (to: string) => {
  if (!BASE || !to.startsWith('/')) return to;
  return `${BASE}${to}`;
};

/** Minimal History-API router (no dependency). Works at root (Firebase) and /QA/ (GitHub Pages). */
export function usePath() {
  const [path, setPath] = useState(() => stripBase(window.location.pathname));
  useEffect(() => {
    const onPop = () => setPath(stripBase(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback((to: string) => {
    const target = withBase(to);
    if (target !== window.location.pathname + window.location.hash) {
      window.history.pushState(null, '', target);
    }
    const [rawPath, hash] = to.split('#');
    setPath(rawPath || '/');
    window.setTimeout(() => {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' });
      else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }, 50);
  }, []);
  return { path, navigate };
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; navigate: (to: string) => void };

export function Link({ to, navigate, onClick, ...rest }: LinkProps) {
  return (
    <a
      href={withBase(to)}
      {...rest}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        navigate(to);
      }}
    />
  );
}
