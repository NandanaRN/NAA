import {
  useCallback,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
} from 'react';

const NAVIGATE_EVENT = 'naa:navigate';

const normalisePath = (path: string) => {
  const parsed = new URL(path || '/', window.location.origin);
  let pathname = parsed.pathname;
  if (pathname.length > 1 && pathname.endsWith('/')) pathname = pathname.slice(0, -1);
  return `${pathname}${parsed.search}${parsed.hash}`;
};

export const currentPath = () => {
  const path = window.location.pathname;
  return path.length > 1 && path.endsWith('/') ? path.slice(0, -1) : path;
};

export const navigate = (to: string, options?: { replace?: boolean }) => {
  const target = normalisePath(to);
  if (target === `${window.location.pathname}${window.location.search}${window.location.hash}`) return;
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
    if (legacyHash.startsWith('#/')) window.history.replaceState(null, '', legacyHash.slice(1));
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
