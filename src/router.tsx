import { useCallback, useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react';

/** Minimal History-API router (no dependency). Firebase rewrites all paths to index.html. */
export function usePath() {
  const [path, setPath] = useState(() => window.location.pathname);
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname + window.location.hash) window.history.pushState(null, '', to);
    setPath(window.location.pathname);
    const hash = to.split('#')[1];
    requestAnimationFrame(() => {
      if (hash) document.getElementById(hash)?.scrollIntoView({ behavior: 'auto' });
      else window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
  }, []);
  return { path, navigate };
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; navigate: (to: string) => void };

export function Link({ to, navigate, onClick, ...rest }: LinkProps) {
  return (
    <a
      href={to}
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
