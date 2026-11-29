import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  DEFAULT_CONTENT,
  normaliseContent,
  type SiteContent,
} from './defaultContent';

type ContentStatus = 'loading' | 'ready';

interface ContentContextValue {
  content: SiteContent;
  status: ContentStatus;
  source: 'api' | 'defaults';
  refresh: () => Promise<void>;
  save: (next: SiteContent) => Promise<SiteContent>;
}

const ContentContext = createContext<ContentContextValue | null>(null);

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [status, setStatus] = useState<ContentStatus>('loading');
  const [source, setSource] = useState<'api' | 'defaults'>('defaults');

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/content', {
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Content API unavailable');
      const data = await response.json();
      if (data?.content) {
        setContent(normaliseContent(data.content));
        setSource('api');
      } else {
        setContent(DEFAULT_CONTENT);
        setSource('defaults');
      }
    } catch {
      setContent(DEFAULT_CONTENT);
      setSource('defaults');
    } finally {
      setStatus('ready');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const save = useCallback(async (next: SiteContent) => {
    const token = localStorage.getItem('naa_admin_token');
    const response = await fetch('/api/content', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ content: next }),
    });

    if (!response.ok) {
      const error = await response
        .json()
        .catch(() => ({ message: 'Could not save content' }));
      throw new Error(error.message || 'Could not save content');
    }

    const data = await response.json().catch(() => null);
    const saved = normaliseContent(data?.content ?? next);
    setContent(saved);
    setSource('api');
    return saved;
  }, []);

  const value = useMemo(
    () => ({ content, status, source, refresh, save }),
    [content, status, source, refresh, save]
  );

  return (
    <ContentContext.Provider value={value}>{children}</ContentContext.Provider>
  );
};

export const useContent = () => {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside ContentProvider');
  return ctx;
};
