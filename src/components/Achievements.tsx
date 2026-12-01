import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  Landmark,
  Instagram,
  Bell,
  ExternalLink,
} from 'lucide-react';
import { useContent } from '../lib/content';
import {
  STAGE_CATEGORIES,
  activeProductions,
  activeStages,
  type ProductionItemContent,
  type StageCategory,
  type StageItemContent,
} from '../lib/defaultContent';

type Tab = 'productions' | 'performances';
type Milestone = ProductionItemContent;
type StagesContent = Record<
  StageCategory,
  { title: string; detail: string; link: string; date: string; location: string }[]
>;

const SECTION_INTRO =
  'A collection of Natyakshetra’s productions, student milestones and performance journeys, reflecting the many spaces where the art has been learnt, celebrated and presented.';

const hashToTab = (hash: string): Tab =>
  hash === '#performances' ? 'performances' : 'productions';

/* ------------------------------------------------------------------ */
/* Milestone modal — cinematic spotlight gallery                       */
/* ------------------------------------------------------------------ */
const MilestoneModal: React.FC<{
  data: Milestone | null;
  onClose: () => void;
}> = ({ data, onClose }) => {
  const [active, setActive] = useState(0);
  const touchX = useRef<number | null>(null);
  const snaps = data?.gallery ?? [];
  const count = snaps.length;
  const safeActive = count > 0 ? Math.min(active, count - 1) : 0;
  const current = count > 0 ? snaps[safeActive] : null;
  const counter = `${String(safeActive + 1).padStart(2, '0')} / ${String(count).padStart(2, '0')}`;

  useEffect(() => setActive(0), [data]);

  useEffect(() => {
    if (!data) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (count < 2) return;
      if (e.key === 'ArrowRight') setActive((p) => (p + 1) % count);
      if (e.key === 'ArrowLeft')
        setActive((p) => (p - 1 + count) % count);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [data, onClose, count]);

  if (!data) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={data.title}
        className="relative bg-[#FBF9F5] w-full max-w-[940px] max-h-[92vh] md:max-h-none md:h-[min(620px,92vh)] rounded-2xl md:rounded-[28px] overflow-hidden shadow-[0_50px_140px_-30px_rgba(0,0,0,0.9)] flex flex-col md:flex-row"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close — consistent top-right placement */}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 sm:top-4 sm:right-4 z-50 w-10 h-10 rounded-full bg-white/95 text-[#111111] shadow-md backdrop-blur flex items-center justify-center transition-colors hover:bg-[#B91C1C] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D97706]"
        >
          <X size={19} />
        </button>

        {/* LEFT — spotlight gallery */}
        <div
          className="relative w-full md:w-[55%] h-[40vh] min-h-[240px] sm:h-[46vh] md:h-full shrink-0 overflow-hidden bg-[#160d0d]"
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null || count < 2) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 40) {
              setActive((p) => (p + (dx < 0 ? 1 : -1) + count) % count);
            }
            touchX.current = null;
          }}
        >
          {current ? (
            <>
              {/* Ambient blurred fill — no black letterboxing */}
              <img
                key={`ambient-${current}`}
                src={current}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-45 saturate-150 animate-fade-in"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#120a0a] via-[#120a0a]/40 to-[#120a0a]/10"></div>
              <div className="absolute -top-24 -left-20 w-72 h-72 rounded-full bg-[#B91C1C]/30 blur-[90px]"></div>
              <div className="absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-[#D97706]/25 blur-[90px]"></div>

              {/* Spotlighted photo */}
              <div className="absolute inset-0 flex items-center justify-center p-5 sm:p-7 md:p-8">
                <img
                  key={current}
                  src={current}
                  alt={`${data.title} — photo ${safeActive + 1}`}
                  decoding="async"
                  className="max-h-full max-w-full object-contain rounded-[3px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.95)] ring-1 ring-white/20 animate-spotlight"
                />
              </div>

              {/* Fine inner frame + gold corner marks */}
              <span className="pointer-events-none absolute inset-3 border border-white/10 rounded-sm"></span>
              <span className="pointer-events-none absolute top-3 left-3 w-6 h-6 border-l border-t border-[#D97706]/70"></span>
              <span className="pointer-events-none absolute top-3 right-3 w-6 h-6 border-r border-t border-[#D97706]/70"></span>
              <span className="pointer-events-none absolute bottom-3 left-3 w-6 h-6 border-l border-b border-[#D97706]/70"></span>
              <span className="pointer-events-none absolute bottom-3 right-3 w-6 h-6 border-r border-b border-[#D97706]/70"></span>
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#111111] via-[#1c1414] to-[#3a1212]">
              <div className="w-24 h-24 rounded-full border-2 border-[#D97706]/60 bg-[#D97706]/10 flex items-center justify-center">
                <Bell size={38} className="text-[#D97706]" />
              </div>
            </div>
          )}

          <span className="absolute top-4 left-4 z-10 rounded-full bg-[#B91C1C] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_6px_20px_rgba(0,0,0,0.35)]">
            {data.badge || data.date || 'Production'}
          </span>

          {current && (
            <span className="absolute bottom-4 left-4 z-10 rounded-full bg-black/45 backdrop-blur px-3 py-1.5 text-[10px] font-bold tracking-[0.25em] text-white ring-1 ring-white/15">
              {counter}
            </span>
          )}

          {count > 1 && (
            <>
              <button
                aria-label="Previous photo"
                onClick={() => setActive((p) => (p - 1 + count) % count)}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 ring-1 ring-white/20 text-white backdrop-blur flex items-center justify-center hover:bg-[#B91C1C] hover:ring-[#B91C1C] transition-all duration-300 hover:scale-105"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                aria-label="Next photo"
                onClick={() => setActive((p) => (p + 1) % count)}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/10 ring-1 ring-white/20 text-white backdrop-blur flex items-center justify-center hover:bg-[#B91C1C] hover:ring-[#B91C1C] transition-all duration-300 hover:scale-105"
              >
                <ChevronRight size={18} />
              </button>

              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
                {snaps.map((_, i) => (
                  <button
                    key={i}
                    aria-label={`Go to photo ${i + 1}`}
                    onClick={() => setActive(i)}
                    className={`h-1 rounded-full transition-all duration-300 ${
                      i === safeActive
                        ? 'w-7 bg-[#D97706]'
                        : 'w-3 bg-white/40 hover:bg-white/70'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* RIGHT — editorial content */}
        <div className="relative flex flex-1 min-h-0 w-full md:w-[45%] flex-col overflow-y-auto overflow-x-hidden p-6 sm:p-7 md:h-full md:p-8">
          {/* Oversized watermark initial */}
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-8 -right-3 font-serif text-[120px] md:text-[150px] leading-none text-[#B91C1C]/[0.05]"
          >
            {data.title.charAt(0)}
          </span>

          <div className="relative z-10 flex min-h-full flex-col">
            {/* Overline */}
            <div className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#D97706]"></span>
              <span className="text-[9px] font-bold uppercase tracking-[0.32em] text-[#B91C1C]/70">
                Natyakshetra Archive
              </span>
              <span className="h-px flex-1 bg-gradient-to-r from-[#D97706]/40 to-transparent"></span>
            </div>

            <h3 className="mt-3.5 pr-9 text-[1.6rem] sm:text-3xl md:text-[1.75rem] font-black uppercase leading-[1.05] tracking-wide text-[#111111]">
              {data.title}
            </h3>

            <p className="mt-2 text-base md:text-lg font-semibold italic text-[#B91C1C]">
              {data.caption}
            </p>

            {/* Ornamental divider */}
            <div className="mt-4 flex items-center gap-2">
              <span className="h-[2px] w-10 bg-gradient-to-r from-[#B91C1C] to-[#D97706]"></span>
              <span className="w-1.5 h-1.5 rotate-45 border border-[#D97706]/70"></span>
              <span className="h-px flex-1 bg-[#B91C1C]/10"></span>
            </div>

            {count > 1 && (
              <div className="mt-6">
                <div className="flex items-end justify-between">
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-gray-400">
                    Moments
                  </span>
                  <span className="text-[9px] font-bold tracking-[0.2em] text-[#B91C1C]/60">
                    {counter}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {snaps.map((src, i) => (
                    <button
                      key={`${src}-${i}`}
                      onClick={() => setActive(i)}
                      aria-label={`View photo ${i + 1}`}
                      aria-pressed={i === safeActive}
                      style={{ animationDelay: `${i * 45}ms`, animationFillMode: 'both' }}
                      className={`group relative aspect-[16/11] overflow-hidden rounded-lg border transition-all duration-300 animate-fade-in ${
                        i === safeActive
                          ? 'border-[#B91C1C] shadow-[0_8px_22px_rgba(185,28,28,0.2)]'
                          : 'border-[#B91C1C]/10 opacity-70 hover:opacity-100 hover:border-[#D97706]/60'
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${data.title} — photo ${i + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-110"
                      />
                      <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent"></span>
                      <span className="absolute bottom-1.5 left-2 text-[9px] font-bold tracking-[0.22em] text-white/90">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {i === safeActive && (
                        <span className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#B91C1C] to-[#D97706]"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Footer ornament */}
            <div className="mt-auto pt-6">
              <div className="flex items-center gap-2.5">
                <span className="h-px flex-1 bg-[#B91C1C]/12"></span>
                <span className="w-1 h-1 rotate-45 bg-[#B91C1C]/40"></span>
                <span className="font-serif text-[9px] uppercase tracking-[0.26em] text-[#111111]/45">
                  Natyakshetra Arts Academy
                </span>
                <span className="w-1 h-1 rotate-45 bg-[#B91C1C]/40"></span>
                <span className="h-px flex-1 bg-[#B91C1C]/12"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Production / milestone cards                                        */
/* ------------------------------------------------------------------ */
const ProductionCard: React.FC<{
  item: Milestone;
  onClick: () => void;
  index: number;
}> = ({ item, onClick, index }) => {
  const { title, label } = item;
  const img = item.image;
  const preloaded = React.useRef(false);

  const preload = () => {
    if (preloaded.current) return;
    preloaded.current = true;
    item.gallery.forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={preload}
      onFocus={preload}
      onTouchStart={preload}
      className="group relative aspect-square overflow-hidden bg-[#111111] cursor-pointer animate-fade-in focus:outline-none focus:ring-2 focus:ring-[#D97706] focus:ring-offset-2 focus:ring-offset-[#FDFBF7]"
      style={{
        animationDelay: `${index * 60}ms`,
        animationFillMode: 'both',
      }}
      aria-label={`Open milestone: ${title}`}
    >
      {img ? (
        <img
          src={img}
          alt={title}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          draggable={false}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#111111] via-[#1c1414] to-[#3a1212]">
          <div className="w-20 h-20 rounded-full border-2 border-[#D97706]/50 bg-[#D97706]/10 flex items-center justify-center transition-transform duration-700 group-hover:scale-110">
            <Bell size={32} className="text-[#D97706]" />
          </div>
        </div>
      )}

      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/55 transition-colors duration-400"></div>

      <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent">
        <p className="font-serif text-sm sm:text-base font-semibold text-white leading-snug drop-shadow-[0_1px_4px_rgba(0,0,0,0.5)]">
          {title}
        </p>
        <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] font-bold text-white/70 mt-0.5 line-clamp-1">
          {label}
        </p>
      </div>

      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <span className="flex items-center gap-1.5 bg-white/95 text-[#111111] text-[10px] uppercase tracking-[0.16em] font-bold px-3.5 py-2 rounded-full">
          <ImageIcon size={12} /> View
        </span>
      </div>
    </button>
  );
};

/* ------------------------------------------------------------------ */
/* Stages & presentations                                              */
/* ------------------------------------------------------------------ */
const StageTree: React.FC<{ stages: StagesContent }> = ({ stages }) => {
  const [inView, setInView] = useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  const stageBranches = [
    { title: 'Sacred & Heritage Stages', items: stages.sacred },
    { title: 'Cultural & Institutional Stages', items: stages.cultural },
    { title: 'International Stage', items: stages.international },
    { title: 'Academy Appearances & Ceremonies', items: stages.other },
  ].filter((branch) => branch.items.length > 0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative max-w-4xl mx-auto py-2">
      {/* Central stem */}
      <div
        className={`absolute left-[13px] md:left-1/2 md:-translate-x-1/2 top-0 bottom-0 w-[2px] bg-gradient-to-b from-[#D97706] via-[#B91C1C] to-[#D97706] origin-top transition-transform duration-1000 ${
          inView ? 'scale-y-100' : 'scale-y-0'
        }`}
      />

      {/* Crown node */}
      <div className="relative h-14 mb-5">
        <div
          className={`absolute left-[13px] md:left-1/2 top-0 -translate-x-1/2 w-12 h-12 rounded-full border-2 border-[#D97706] bg-[#FDFBF7] flex items-center justify-center shadow-[0_0_0_8px_rgba(217,119,6,0.1)] transition-all duration-700 ${
            inView ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        >
          <Landmark size={19} className="text-[#B91C1C]" />
        </div>
      </div>

      {stageBranches.map((branch, branchIndex) => {
        const startIndex = stageBranches
          .slice(0, branchIndex)
          .reduce((sum, b) => sum + b.items.length, 0);

        return (
          <div key={branch.title}>
            {/* Branch label */}
            <div className="relative pl-10 md:pl-0 md:flex md:justify-center my-5 md:my-6">
              <span className="md:hidden absolute left-[13px] top-1/2 -translate-y-1/2 w-[27px] h-px bg-[#B91C1C]/35"></span>
              <span className="md:hidden absolute left-[13px] -translate-x-1/2 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#B91C1C]"></span>
              <div className="relative z-10 inline-flex items-center gap-2 bg-[#FDFBF7] border border-[#D97706]/40 px-3.5 py-2 rounded-full shadow-[0_2px_12px_rgba(185,28,28,0.05)]">
                <span className="w-1.5 h-1.5 rotate-45 bg-[#B91C1C]"></span>
                <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.16em] sm:tracking-[0.22em] font-bold text-[#B91C1C]">
                  {branch.title}
                </span>
              </div>
            </div>

            {/* Venue nodes */}
            <div className="space-y-4 md:space-y-5">
              {branch.items.map((item, i) => {
                const left = (startIndex + i) % 2 === 0;
                return (
                  <div
                    key={item.title}
                    className={`relative pl-10 md:pl-0 md:flex ${
                      left ? 'md:justify-start' : 'md:justify-end'
                    }`}
                  >
                    {/* Connector — desktop only */}
                    <span
                      className="hidden md:block absolute top-1/2 -translate-y-1/2 h-px w-[8%]"
                      style={{
                        background: left
                          ? 'linear-gradient(to left, transparent, #B91C1C, #D97706)'
                          : 'linear-gradient(to right, transparent, #B91C1C, #D97706)',
                        [left ? 'right' : 'left']: '50%',
                      }}
                      aria-hidden="true"
                    />

                    {/* Timeline node */}
                    <span
                      className={`absolute left-[13px] md:left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#FDFBF7] border-2 border-[#B91C1C] z-10 transition-all duration-500 ${
                        inView ? 'opacity-100 scale-100' : 'opacity-0 scale-0'
                      }`}
                      style={{ transitionDelay: `${140 + i * 40}ms` }}
                      aria-hidden="true"
                    />

                    <div
                      className={`w-full md:w-[44%] bg-white border border-[#B91C1C]/12 rounded-lg px-4 py-3 shadow-[0_4px_20px_rgba(185,28,28,0.05)] transition-all duration-500 hover:border-[#D97706]/50 hover:-translate-y-0.5 ${
                        inView
                          ? 'opacity-100 translate-x-0'
                          : `opacity-0 ${left ? '-translate-x-5' : 'translate-x-5'}`
                      }`}
                      style={{ transitionDelay: `${160 + i * 40}ms` }}
                    >
                      {item.link ? (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${item.title} — watch on Instagram`}
                          className="group/venue flex items-start gap-2.5"
                        >
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#D97706] shrink-0 mt-1.5"></span>
                          <p className="font-serif font-bold text-[#111111] text-sm md:text-[15px] leading-snug group-hover/venue:text-[#B91C1C] transition-colors">
                            {item.title}
                            {(item.date || item.location) && (
                              <span className="mt-1 block font-sans text-[10px] font-normal text-gray-500">
                                {[item.location, item.date].filter(Boolean).join(' · ')}
                              </span>
                            )}
                            <span className="mt-1 block font-sans text-[9px] font-bold uppercase tracking-[0.1em] text-[#B91C1C]">
                              View Proof on Instagram
                            </span>
                          </p>
                          <ExternalLink
                            size={13}
                            className="shrink-0 mt-0.5 ml-auto text-[#B91C1C]/50 group-hover/venue:text-[#D97706] transition-colors"
                          />
                        </a>
                      ) : (
                        <div className="flex items-start gap-2.5">
                          <span className="w-1.5 h-1.5 rotate-45 bg-[#D97706] shrink-0 mt-1.5"></span>
                          <p className="font-serif font-bold text-[#111111] text-sm md:text-[15px] leading-snug">
                            {item.title}
                            {(item.date || item.location) && (
                              <span className="mt-1 block font-sans text-[10px] font-normal text-gray-500">
                                {[item.location, item.date].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="relative mt-8 flex justify-center">
        <div className="w-24 h-3 bg-gradient-to-r from-transparent via-[#B91C1C] to-transparent rounded-b-full"></div>
      </div>
    </div>
  );
};

const InstagramLink: React.FC = () => (
  <div className="text-center mt-10">
    <a
      href="https://www.instagram.com/natyakshetra_arts_academy/?hl=en"
      target="_blank"
      rel="noopener noreferrer"
      className="group inline-flex items-center gap-2 text-[#B91C1C] text-xs sm:text-sm font-semibold tracking-wide hover:text-[#D97706] transition-colors duration-300"
    >
      <Instagram
        size={15}
        className="transition-transform duration-300 group-hover:scale-110"
      />
      <span className="underline decoration-[#B91C1C]/30 underline-offset-4 group-hover:decoration-[#D97706]/50">
        Explore the performances, celebrations and memorable moments on Instagram.
      </span>
    </a>
  </div>
);

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */
const Achievements: React.FC = () => {
  const { content } = useContent();
  const [tab, setTab] = useState<Tab>('productions');
  const [modal, setModal] = useState<Milestone | null>(null);

  useEffect(() => {
    const apply = () => {
      const h = window.location.hash;
      if (h === '#productions' || h === '#performances') {
        setTab(hashToTab(h));
        document.getElementById('milestones')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      }
    };
    apply();
    window.addEventListener('hashchange', apply);
    return () => window.removeEventListener('hashchange', apply);
  }, []);

  const selectTab = (t: Tab) => {
    setTab(t);
    window.history.replaceState(null, '', `#${t}`);
  };

  return (
    <section
      id="milestones"
      className="bg-[#FDFBF7] py-16 md:py-24 relative overflow-hidden scroll-mt-24"
    >
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-16 -left-10 text-[12vw] font-black text-[#B91C1C]/[0.03] rotate-[-90deg] origin-left select-none whitespace-nowrap">
          LEGACY
        </div>
        <div className="absolute bottom-16 -right-4 text-[12vw] font-black text-[#D97706]/[0.06] rotate-90 origin-right select-none whitespace-nowrap">
          PARAMPARA
        </div>
      </div>

      <div className="absolute top-6 left-6 w-12 h-12 md:w-14 md:h-14 border-l-2 border-t-2 border-[#B91C1C]/25 pointer-events-none"></div>
      <div className="absolute top-6 right-6 w-12 h-12 md:w-14 md:h-14 border-r-2 border-t-2 border-[#B91C1C]/25 pointer-events-none"></div>
      <div className="absolute bottom-6 left-6 w-12 h-12 md:w-14 md:h-14 border-l-2 border-b-2 border-[#D97706]/35 pointer-events-none"></div>
      <div className="absolute bottom-6 right-6 w-12 h-12 md:w-14 md:h-14 border-r-2 border-b-2 border-[#D97706]/35 pointer-events-none"></div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 md:mb-10 px-2">
          <div className="flex items-center justify-center gap-3 mb-4">
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
            <span className="text-[#B91C1C] text-[10px] md:text-xs uppercase tracking-[0.35em] md:tracking-[0.4em] font-bold">
              Performances & Productions
            </span>
            <span className="w-8 md:w-12 h-px bg-[#D97706]"></span>
          </div>

          <h2 className="text-[2.2rem] sm:text-5xl md:text-6xl lg:text-7xl font-black text-[#111111] leading-[0.95]">
            OUR <span className="text-fire">JOURNEY</span>
          </h2>

          <div className="flex items-center justify-center gap-2.5 mt-4 mb-4">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
          </div>

          <p className="text-gray-500 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed px-2">
            {SECTION_INTRO}
          </p>
        </div>

        {/* Tabs */}
        <div id="productions" className="flex justify-center mb-8 md:mb-10 scroll-mt-28 px-2">
          <div className="inline-flex bg-[#B91C1C]/8 border border-[#B91C1C]/15 p-1.5 rounded-full max-w-full overflow-x-auto">
            <button
              onClick={() => selectTab('productions')}
              className={`px-3.5 sm:px-7 py-2.5 sm:py-3 text-[9px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] font-bold rounded-full transition-all duration-300 whitespace-nowrap ${
                tab === 'productions'
                  ? 'bg-[#B91C1C] text-white shadow-md'
                  : 'text-[#B91C1C]/70 hover:text-[#B91C1C]'
              }`}
            >
              <span className="sm:hidden">01 — Productions</span>
              <span className="hidden sm:inline">01 — Productions &amp; Milestones</span>
            </button>
            <button
              id="performances"
              onClick={() => selectTab('performances')}
              className={`px-3.5 sm:px-7 py-2.5 sm:py-3 text-[9px] sm:text-xs uppercase tracking-[0.12em] sm:tracking-[0.14em] font-bold rounded-full transition-all duration-300 whitespace-nowrap scroll-mt-28 ${
                tab === 'performances'
                  ? 'bg-[#B91C1C] text-white shadow-md'
                  : 'text-[#B91C1C]/70 hover:text-[#B91C1C]'
              }`}
            >
              <span className="sm:hidden">02 — Stages</span>
              <span className="hidden sm:inline">02 — Stages &amp; Presentations</span>
            </button>
          </div>
        </div>

        {/* Tab 01 — Productions grid */}
        {tab === 'productions' ? (
          <div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 sm:gap-2 max-w-5xl mx-auto">
              {content.productions.map((item, i) => (
                <ProductionCard
                  key={item.title}
                  item={item}
                  index={i}
                  onClick={() => setModal(item)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div>
            <StageTree stages={content.stages} />
            <InstagramLink />
          </div>
        )}
      </div>

      <MilestoneModal data={modal} onClose={() => setModal(null)} />
    </section>
  );
};

export default Achievements;

