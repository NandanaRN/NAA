import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type NewsCategory =
  | 'Upcoming Performance'
  | 'Announcement'
  | 'Workshop'
  | 'Achievement';

export interface NewsPost {
  id: string;
  headline: string;
  date: string;
  category: NewsCategory;
  description: string;
  image_url: string;
  action_label: string | null;
  action_url: string | null;
  pinned: boolean;
  published: boolean;
}

const CATEGORIES: Array<'All' | NewsCategory> = [
  'All',
  'Upcoming Performance',
  'Announcement',
  'Workshop',
  'Achievement',
];

const safeExternalUrl = (value: string | null) => {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
};

const NewsUpdates = () => {
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>('All');
  const [lightbox, setLightbox] = useState<NewsPost | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    let active = true;
    const refresh = async () => {
      const { data, error: queryError } = await supabase
        .from('news_posts')
        .select('*')
        .eq('published', true)
        .order('date', { ascending: false });
      if (!active) return;
      if (queryError) setError(queryError.message);
      else setPosts((data ?? []) as NewsPost[]);
      setLoading(false);
    };
    void refresh();
    const channel = supabase
      .channel('public-news')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'news_posts' }, () => void refresh())
      .subscribe();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const visible = useMemo(
    () =>
      posts
        .filter((post) => filter === 'All' || post.category === filter)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date)),
    [posts, filter]
  );

  return (
    <section id="news-updates" className="relative bg-white py-16 md:py-24">
      <div className="absolute top-0 h-1 w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />
      <div className="container mx-auto px-5">
        <div className="mx-auto mb-9 max-w-3xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#B91C1C]">From the Academy</p>
          <h2 className="mt-2 font-serif text-4xl font-black text-[#111111] sm:text-5xl">News &amp; Updates</h2>
        </div>
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              className={`border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] ${filter === category ? 'border-[#B91C1C] bg-[#B91C1C] text-white' : 'border-[#B91C1C]/20 bg-white text-[#B91C1C]'}`}
            >
              {category}
            </button>
          ))}
        </div>
        {error && <p role="alert" className="mx-auto mb-5 max-w-3xl text-center text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="text-center text-sm text-gray-500">Loading updates...</p>
        ) : visible.length === 0 ? (
          <p className="text-center text-sm text-gray-500">No published updates yet.</p>
        ) : (
          <div className="mx-auto grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((post) => (
              <article key={post.id} className="overflow-hidden border border-[#B91C1C]/10 bg-[#FDFBF7] shadow-sm">
                {post.image_url && (
                  <button type="button" onClick={() => setLightbox(post)} className="block w-full cursor-zoom-in">
                    <img src={post.image_url} alt={post.headline} loading="lazy" className="h-56 w-full object-cover" />
                  </button>
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.13em] text-[#B91C1C]">
                    <span>{post.category}</span><time>{post.date}</time>
                  </div>
                  <h3 className="mt-3 font-serif text-xl font-bold">{post.headline}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-gray-600">{post.description}</p>
                  {post.action_label && safeExternalUrl(post.action_url) && (
                    <a href={post.action_url} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#B91C1C] hover:text-[#D97706]">
                      {post.action_label}<ExternalLink size={13} />
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
      {lightbox && (
        <div role="dialog" aria-modal="true" aria-label={lightbox.headline} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <button type="button" aria-label="Close poster" onClick={() => setLightbox(null)} className="absolute right-5 top-5 text-white"><X size={28} /></button>
          <img src={lightbox.image_url} alt={lightbox.headline} className="max-h-[90vh] max-w-full object-contain" onClick={(event) => event.stopPropagation()} />
        </div>
      )}
    </section>
  );
};

export default NewsUpdates;
