import {
  useCallback,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from 'react';

const NAVIGATE_EVENT = 'naa:navigate';

const normalisePath = (path: string) => {
  if (!path) return '/';
  const clean = path.split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean || '/';
};

export const currentPath = () => normalisePath(window.location.pathname);

export const navigate = (to: string, options?: { replace?: boolean }) => {
  const target = normalisePath(to);
  if (target === currentPath()) return;
  if (options?.replace) {
    window.history.replaceState(null, '', target);
  } else {
    window.history.pushState(null, '', target);
  }
  window.dispatchEvent(new Event(NAVIGATE_EVENT));
  window.scrollTo({ top: 0, behavior: 'auto' });
};

export const usePathname = () => {
  const [path, setPath] = useState(currentPath);

  const sync = useCallback(() => {
    const legacyHash = window.location.hash;
    if (legacyHash.startsWith('#/')) {
      window.history.replaceState(null, '', legacyHash.slice(1));
    }
    setPath(currentPath());
  }, []);

  useEffect(() => {
    sync();
    window.addEventListener('popstate', sync);
    window.addEventListener(NAVIGATE_EVENT, sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener(NAVIGATE_EVENT, sync);
    };
  }, [sync]);

  return path;
};

export const Link = ({
  to,
  onClick,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) => (
  <a
    href={to}
    onClick={(event: MouseEvent<HTMLAnchorElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0)
        return;
      event.preventDefault();
      navigate(to);
    }}
    {...rest}
  >
    {children}
  </a>
);
