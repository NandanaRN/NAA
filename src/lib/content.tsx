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
  type ArtFormContent,
  type JourneyItemContent,
  type ProductionItemContent,
  type SiteContent,
  type StageCategory,
  type StageItemContent,
  type TeamMemberContent,
} from './defaultContent';
import { isSupabaseConfigured, supabase } from './supabase';
import { toast } from 'sonner';

type PublicArtForm = ArtFormContent & {
  tagline: string;
  badge: string;
  facts: string[];
  whatYouLearn: string[];
};
type PublicStage = { title: string; detail: string; link: string; date: string; location: string };
type PublicContent = SiteContent & {
  artForms: PublicArtForm[];
  productions: ProductionItemContent[];
  stages: Record<StageCategory, PublicStage[]>;
  team: TeamMemberContent[];
};
type ContentStatus = 'loading' | 'ready';

interface ContentContextValue {
  content: PublicContent;
  status: ContentStatus;
  source: 'supabase' | 'defaults';
  refresh: () => Promise<void>;
  save: (next: SiteContent) => Promise<SiteContent>;
}

const ContentContext = createContext<ContentContextValue | null>(null);

const safeInstagramUrl = (value?: string) => {
  if (!value) return '';
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === 'instagram.com' || url.hostname.endsWith('.instagram.com'))
      ? url.toString()
      : '';
  } catch {
    return '';
  }
};

const toPublicContent = (content: SiteContent): PublicContent => {
  const active = content.journey_items.filter((item) => item.active);
  const categories: StageCategory[] = ['sacred', 'cultural', 'international', 'other'];
  return {
    ...content,
    artForms: content.art_forms
      .filter((item) => item.active)
      .sort((a, b) => a.order - b.order)
      .map((item) => ({
        ...item,
        tagline: item.summary,
        badge: item.badge ?? 'All Levels',
        facts: item.facts ?? [],
        whatYouLearn: item.whatYouLearn ?? [],
      })),
    productions: active
      .filter((item): item is ProductionItemContent => item.type === 'production')
      .sort((a, b) => a.order - b.order),
    stages: Object.fromEntries(
      categories.map((category) => [
        category,
        active
          .filter(
            (item): item is StageItemContent =>
              item.type === 'stage' && item.category === category
          )
          .sort((a, b) => a.order - b.order)
          .map((item) => ({
            title: item.title,
            detail: item.detail ?? '',
            link: safeInstagramUrl(item.instagramUrl),
            date: item.date ?? '',
            location: item.location ?? '',
          })),
      ])
    ) as PublicContent['stages'],
    team: content.team_members
      .filter((member) => member.active)
      .sort((a, b) => a.order - b.order),
  };
};

const readRows = async () => {
  const [state, forms, journey, team] = await Promise.all([
    supabase.from('site_content_state').select('initialized').eq('id', 1).maybeSingle(),
    supabase.from('art_forms').select('id,data,active,sort_order'),
    supabase.from('journey_items').select('id,data,active,sort_order'),
    supabase.from('team_members').select('id,data,active,sort_order'),
  ]);
  for (const result of [state, forms, journey, team]) {
    if (result.error) throw result.error;
  }
  if (!state.data?.initialized) return DEFAULT_CONTENT;

  const mapped = (rows: { id: string; data: Record<string, unknown>; active: boolean; sort_order: number }[]) =>
    rows.map((row) => ({
      ...row.data,
      id: row.id,
      active: row.active,
      order: row.sort_order,
    }));
  return normaliseContent({
    art_forms: mapped(forms.data ?? []),
    journey_items: mapped(journey.data ?? []),
    team_members: mapped(team.data ?? []),
  });
};

export const ContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [status, setStatus] = useState<ContentStatus>('loading');
  const [source, setSource] = useState<'supabase' | 'defaults'>('defaults');

  const refresh = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setContent(DEFAULT_CONTENT);
      setSource('defaults');
      setStatus('ready');
      return;
    }
    try {
      const saved = await readRows();
      setContent(saved);
      setSource(saved === DEFAULT_CONTENT ? 'defaults' : 'supabase');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not load website content.');
    } finally {
      setStatus('ready');
    }
  }, []);

  useEffect(() => {
    void refresh();
    if (!isSupabaseConfigured) return;
    const channel = supabase
      .channel('public-site-content')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'site_content_state' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'art_forms' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'journey_items' }, () => void refresh())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'team_members' }, () => void refresh())
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [refresh]);

  const save = useCallback(async (next: SiteContent) => {
    if (!isSupabaseConfigured) {
      throw new Error('Supabase must be configured before content can be saved.');
    }
    const { error } = await supabase.rpc('save_site_content', {
      p_content: {
        art_forms: next.art_forms,
        journey_items: next.journey_items,
        team_members: next.team_members,
      },
    });
    if (error) throw error;
    const saved = await readRows();
    setContent(saved);
    setSource('supabase');
    return saved;
  }, []);

  const value = useMemo(
    () => ({ content: toPublicContent(content), status, source, refresh, save }),
    [content, status, source, refresh, save]
  );
  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) throw new Error('useContent must be used inside ContentProvider');
  return context;
};
