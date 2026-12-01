import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Image as ImageIcon,
  LayoutGrid,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import logo from '../assets/logo.png';
import { useContent } from '../lib/content';
import {
  DEFAULT_CONTENT,
  STAGE_CATEGORIES,
  byOrder,
  type ArtFormContent,
  type ProductionItemContent,
  type SiteContent,
  type StageCategory,
  type StageItemContent,
  type TeamMemberContent,
} from '../lib/defaultContent';
import {
  deletePublicImage,
  adminLogout,
  uploadImage,
  verifyAdmin,
  type AdminSession,
} from '../lib/adminApi';
import { navigate } from '../lib/router';
import { isSupabaseConfigured } from '../lib/supabase';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/alert-dialog';

type AdminTab = 'art_forms' | 'journey' | 'team';
type JourneyTab = 'production' | 'stage';

const TABS: { key: AdminTab; label: string; hint: string; icon: ReactNode }[] = [
  {
    key: 'art_forms',
    label: 'Art Forms',
    hint: 'Public “Art Forms” carousel',
    icon: <Sparkles size={16} />,
  },
  {
    key: 'journey',
    label: 'Our Journey',
    hint: 'Productions, milestones & stages',
    icon: <LayoutGrid size={16} />,
  },
  {
    key: 'team',
    label: 'Our Team',
    hint: 'Public “Our Team” grid',
    icon: <Users size={16} />,
  },
];

const uid = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

const clone = (value: SiteContent): SiteContent => ({
  art_forms: JSON.parse(JSON.stringify(value.art_forms)) as SiteContent['art_forms'],
  journey_items: JSON.parse(JSON.stringify(value.journey_items)) as SiteContent['journey_items'],
  team_members: JSON.parse(JSON.stringify(value.team_members)) as SiteContent['team_members'],
  updatedAt: value.updatedAt,
});

const sortItems = <T extends { order?: number }>(items: T[]) =>
  [...items].sort(byOrder);

const nextOrder = (items: { order?: number }[]) =>
  items.reduce((max, item) => Math.max(max, item.order ?? -1), -1) + 1;

/* ------------------------------------------------------------------ */
/* Form primitives                                                    */
/* ------------------------------------------------------------------ */
const inputClass =
  'w-full h-11 rounded-none border border-[#B91C1C]/20 bg-white px-3.5 text-sm text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]';

const textareaClass =
  'w-full rounded-none border border-[#B91C1C]/20 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]';

const Field = ({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) => (
  <label className="block">
    <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">
      {label}
    </span>
    {children}
    {hint && <span className="mt-1 block text-[11px] text-gray-400">{hint}</span>}
  </label>
);

const TextInput = ({
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
}) => (
  <input
    type={type}
    value={value}
    placeholder={placeholder}
    onChange={(event) => onChange(event.target.value)}
    className={inputClass}
  />
);

const NumberInput = ({
  value,
  onChange,
}: {
  value: number;
  onChange: (value: number) => void;
}) => (
  <input
    type="number"
    min={0}
    value={Number.isFinite(value) ? value : 0}
    onChange={(event) => onChange(Number(event.target.value) || 0)}
    className={inputClass}
  />
);

const TextArea = ({
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) => (
  <textarea
    value={value}
    placeholder={placeholder}
    rows={rows}
    onChange={(event) => onChange(event.target.value)}
    className={textareaClass}
  />
);

const LinesField = ({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (value: string[]) => void;
}) => (
  <Field label={label} hint={hint}>
    <textarea
      value={value.join('\n')}
      rows={Math.max(3, Math.min(value.length + 2, 8))}
      onChange={(event) => onChange(event.target.value.split('\n'))}
      className={textareaClass}
    />
  </Field>
);

const ImageField = ({
  label,
  value,
  onChange,
  hint,
}: {
  label: string;
  value?: string;
  onChange: (value: string) => void;
  hint?: string;
}) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError('');
    setUploading(true);
    try {
      const url = await uploadImage(file);
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint={hint ?? 'Photos are compressed automatically before upload.'}>
      <div className="flex items-start gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden border border-[#B91C1C]/15 bg-[#FDFBF7]">
          {value ? (
            <img src={value} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-[#B91C1C]/30">
              <ImageIcon size={22} />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <input
              value={value ?? ''}
              onChange={(event) => onChange(event.target.value)}
              placeholder="Image URL or uploaded storage path"
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex h-11 shrink-0 items-center gap-1.5 border border-[#B91C1C] bg-[#B91C1C] px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#111111] disabled:opacity-60"
            >
              <Upload size={13} />
              {uploading ? 'Uploading' : 'Upload'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void handleFile(file);
                event.target.value = '';
              }}
            />
          </div>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              className="text-[11px] font-semibold text-[#B91C1C] hover:underline"
            >
              Remove photo
            </button>
          )}
          {error && <p className="text-[11px] text-[#B91C1C]">{error}</p>}
        </div>
      </div>
    </Field>
  );
};

const GalleryField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
}) => {
  const [url, setUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: File[]) => {
    setError('');
    setUploading(true);
    try {
      let next = [...value];
      for (const file of files) {
        const uploaded = await uploadImage(file);
        next = [...next, uploaded];
      }
      onChange(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <Field label={label} hint="Photos appear in the milestone gallery. Upload several at once or paste a path.">
      <div className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {value.map((src, index) => (
          <div
            key={`${src}-${index}`}
            className="group relative aspect-[4/3] overflow-hidden border border-[#B91C1C]/15 bg-[#FDFBF7]"
          >
            <img src={src} alt="" className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
              aria-label="Remove photo"
              className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#B91C1C] text-white hover:bg-[#111111]"
            >
              <X size={13} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex aspect-[4/3] flex-col items-center justify-center gap-1 border border-dashed border-[#B91C1C]/30 bg-[#FDFBF7] text-[9px] font-bold uppercase tracking-[0.1em] text-[#B91C1C] hover:border-[#D97706] disabled:opacity-60"
        >
          <Upload size={16} />
          {uploading ? 'Uploading' : 'Add photos'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(event) => {
            const files = Array.from(event.target.files ?? []);
            if (files.length) void addFiles(files);
            event.target.value = '';
          }}
        />
      </div>
      <div className="flex gap-2">
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="/perform/show/snap-1.jpg"
          className={inputClass}
        />
        <button
          type="button"
          onClick={() => {
            if (!url.trim()) return;
            onChange([...value, url.trim()]);
            setUrl('');
          }}
          className="inline-flex h-11 shrink-0 items-center gap-1.5 border border-[#111111] px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111] hover:bg-[#111111] hover:text-white"
        >
          <Plus size={13} /> Add
        </button>
      </div>
      {error && <p className="mt-1 text-[11px] text-[#B91C1C]">{error}</p>}
    </Field>
  );
};

const ActiveToggle = ({
  active,
  onChange,
  label,
}: {
  active: boolean;
  onChange: (active: boolean) => void;
  label: string;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={active}
    aria-label={active ? `Hide ${label}` : `Show ${label}`}
    onClick={() => onChange(!active)}
    className={`inline-flex h-7 items-center gap-2 border px-2.5 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors ${
      active
        ? 'border-green-700/30 bg-green-700/10 text-green-800'
        : 'border-[#111111]/20 bg-[#111111]/5 text-[#111111]/50'
    }`}
  >
    <span
      className={`h-2 w-2 rounded-full ${active ? 'bg-green-700' : 'bg-[#111111]/30'}`}
    />
    {active ? 'Live' : 'Hidden'}
  </button>
);

/* ------------------------------------------------------------------ */
/* Editor card                                                        */
/* ------------------------------------------------------------------ */
const EditorCard = ({
  title,
  subtitle,
  thumb,
  open,
  active,
  onToggle,
  onActiveChange,
  onDelete,
  onUp,
  onDown,
  children,
}: {
  title: string;
  subtitle?: string;
  thumb?: string;
  open: boolean;
  active: boolean;
  onToggle: () => void;
  onActiveChange: (active: boolean) => void;
  onDelete: () => void;
  onUp: () => void;
  onDown: () => void;
  children: ReactNode;
}) => (
  <div
    className={`border bg-white shadow-[0_6px_24px_rgba(185,28,28,0.04)] transition-colors ${
      active ? 'border-[#B91C1C]/12' : 'border-[#111111]/12 bg-[#111111]/[0.02]'
    }`}
  >
    <div className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
      <div className="h-11 w-11 shrink-0 overflow-hidden border border-[#B91C1C]/10 bg-[#FDFBF7]">
        {thumb ? (
          <img src={thumb} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-[#B91C1C]/25">
            <ImageIcon size={18} />
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={onToggle}
        className="min-w-0 flex-1 text-left"
        aria-expanded={open}
      >
        <span
          className={`block truncate font-serif text-sm font-bold sm:text-base ${
            active ? 'text-[#111111]' : 'text-[#111111]/45'
          }`}
        >
          {title || 'Untitled'}
        </span>
        {subtitle && (
          <span className="block truncate text-[10px] uppercase tracking-[0.15em] text-[#D97706]">
            {subtitle}
          </span>
        )}
      </button>
      <ActiveToggle active={active} onChange={onActiveChange} label={title} />
      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onUp}
          aria-label="Move up"
          className="flex h-8 w-8 items-center justify-center border border-[#B91C1C]/15 text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white"
        >
          <ChevronUp size={14} />
        </button>
        <button
          type="button"
          onClick={onDown}
          aria-label="Move down"
          className="flex h-8 w-8 items-center justify-center border border-[#B91C1C]/15 text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white"
        >
          <ChevronDown size={14} />
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete"
          className="flex h-8 w-8 items-center justify-center border border-[#B91C1C]/15 text-[#B91C1C] hover:bg-[#B91C1C] hover:text-white"
        >
          <Trash2 size={14} />
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-label={open ? 'Collapse' : 'Expand'}
          className="flex h-8 w-8 items-center justify-center border border-[#111111]/15 text-[#111111] hover:bg-[#111111] hover:text-white"
        >
          {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>
    </div>
    {open && (
      <div className="space-y-4 border-t border-[#B91C1C]/10 p-3 sm:p-5">{children}</div>
    )}
  </div>
);

const SectionToolbar = ({
  title,
  description,
  count,
  addLabel,
  onAdd,
}: {
  title: string;
  description: string;
  count: number;
  addLabel: string;
  onAdd: () => void;
}) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-[#B91C1C]/10 pb-4">
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D97706]">
        {title}
      </p>
      <p className="mt-1 max-w-xl text-sm text-gray-500">{description}</p>
      <p className="mt-1 text-[11px] font-semibold text-[#B91C1C]/60">
        {count} {count === 1 ? 'record' : 'records'}
      </p>
    </div>
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex items-center gap-1.5 bg-[#B91C1C] px-3.5 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#111111]"
    >
      <Plus size={14} /> {addLabel}
    </button>
  </div>
);

const move = <T,>(list: T[], from: number, to: number) => {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

type UpdateFn = (content: SiteContent) => void;
type CommitFn = (content: SiteContent, message: string) => Promise<void>;
type ConfirmFn = (options: {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}) => void;

/* ------------------------------------------------------------------ */
/* Art forms                                                          */
/* ------------------------------------------------------------------ */
const ArtFormsEditor = ({
  content,
  onUpdate,
  onCommit,
  confirm,
}: {
  content: SiteContent;
  onUpdate: UpdateFn;
  onCommit: CommitFn;
  confirm: ConfirmFn;
}) => {
  const items = useMemo(() => sortItems(content.art_forms), [content.art_forms]);
  const [openId, setOpenId] = useState<string | null>(null);

  const write = (next: ArtFormContent[], commit?: string) => {
    const payload: SiteContent = { ...content, art_forms: next };
    if (commit) {
      void onCommit(payload, commit);
    } else {
      onUpdate(payload);
    }
  };

  const updateItem = (index: number, patch: Partial<ArtFormContent>) =>
    write(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const addItem = () => {
    const item: ArtFormContent = {
      id: uid('art-form'),
      title: 'New Art Form',
      summary: '',
      description: '',
      image: '',
      order: nextOrder(items),
      active: true,
      badge: 'All Levels',
      facts: [],
      whatYouLearn: [],
    };
    write([...items, item], 'Art form added');
    setOpenId(item.id);
  };

  return (
    <div>
      <SectionToolbar
        title="Tab 01"
        description="Add, edit, reorder or hide the art forms shown in the public side-scrolling carousel."
        count={items.length}
        addLabel="Add art form"
        onAdd={addItem}
      />

      {items.length === 0 && (
        <p className="border border-dashed border-[#B91C1C]/20 bg-white p-8 text-center text-sm text-gray-400">
          No art forms yet. Add one to show it on the public site.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, index) => {
          const open = openId === item.id;
          return (
            <EditorCard
              key={item.id}
              title={item.title}
              subtitle={item.summary}
              thumb={item.image}
              open={open}
              active={item.active}
              onToggle={() => setOpenId(open ? null : item.id)}
              onActiveChange={(active) =>
                write(
                  items.map((entry, i) =>
                    i === index ? { ...entry, active } : entry
                  ),
                  active ? 'Art form is now live' : 'Art form hidden'
                )
              }
              onDelete={() =>
                confirm({
                  title: `Delete “${item.title}”?`,
                  description:
                    'This permanently removes the art form from the website. You can add it again later.',
                  confirmLabel: 'Delete art form',
                  onConfirm: () =>
                    write(
                      items.filter((_, i) => i !== index),
                      'Art form deleted'
                    ),
                })
              }
              onUp={() => write(move(items, index, index - 1))}
              onDown={() => write(move(items, index, index + 1))}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Art form name">
                  <TextInput
                    value={item.title}
                    onChange={(value) => updateItem(index, { title: value })}
                  />
                </Field>
                <Field label="Badge" hint="Shown above the name, e.g. All Levels.">
                  <TextInput
                    value={item.badge ?? ''}
                    onChange={(value) => updateItem(index, { badge: value })}
                  />
                </Field>
              </div>
              <Field label="Short description" hint="One line shown on the public card.">
                <TextInput
                  value={item.summary}
                  onChange={(value) => updateItem(index, { summary: value })}
                />
              </Field>
              <Field label="Full description" hint="Shown in the “Explore” modal.">
                <TextArea
                  value={item.description}
                  rows={5}
                  onChange={(value) => updateItem(index, { description: value })}
                />
              </Field>
              <ImageField
                label="Cover image"
                value={item.image}
                onChange={(value) => updateItem(index, { image: value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Display order" hint="Lower numbers appear first.">
                  <NumberInput
                    value={item.order}
                    onChange={(value) => updateItem(index, { order: value })}
                  />
                </Field>
                <Field label="Button label" hint="Defaults to “Join This Class”.">
                  <TextInput
                    value={item.ctaLabel ?? ''}
                    onChange={(value) => updateItem(index, { ctaLabel: value })}
                  />
                </Field>
              </div>
              <LinesField
                label="Good to know"
                hint="One fact per line."
                value={item.facts ?? []}
                onChange={(value) => updateItem(index, { facts: value })}
              />
              <LinesField
                label="What you learn"
                hint="One point per line."
                value={item.whatYouLearn ?? []}
                onChange={(value) => updateItem(index, { whatYouLearn: value })}
              />
            </EditorCard>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Journey                                                            */
/* ------------------------------------------------------------------ */
const ProductionsEditor = ({
  content,
  onUpdate,
  onCommit,
  confirm,
}: {
  content: SiteContent;
  onUpdate: UpdateFn;
  onCommit: CommitFn;
  confirm: ConfirmFn;
}) => {
  const items = useMemo(
    () =>
      sortItems(
        content.journey_items.filter(
          (item): item is ProductionItemContent => item.type === 'production'
        )
      ),
    [content.journey_items]
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const write = (next: ProductionItemContent[], commit?: string) => {
    const others = content.journey_items.filter(
      (item) => item.type !== 'production'
    );
    const payload: SiteContent = { ...content, journey_items: [...next, ...others] };
    if (commit) void onCommit(payload, commit);
    else onUpdate(payload);
  };

  const updateItem = (index: number, patch: Partial<ProductionItemContent>) =>
    write(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const addItem = () => {
    const item: ProductionItemContent = {
      id: uid('production'),
      type: 'production',
      title: 'New Milestone',
      date: '',
      caption: '',
      image: '',
      gallery: [],
      order: nextOrder(items),
      active: true,
      detail: '',
      highlights: [],
      label: 'Production',
      badge: 'Production',
      ctaLabel: 'Know More',
    };
    write([...items, item], 'Milestone added');
    setOpenId(item.id);
  };

  return (
    <div>
      <SectionToolbar
        title="01 — Productions & Milestones"
        description="Upload posters and photos, add a date, reorder, or hide entries. These appear in the public “Our Journey” gallery."
        count={items.length}
        addLabel="Add milestone"
        onAdd={addItem}
      />

      {items.length === 0 && (
        <p className="border border-dashed border-[#B91C1C]/20 bg-white p-8 text-center text-sm text-gray-400">
          No productions yet.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, index) => {
          const open = openId === item.id;
          return (
            <EditorCard
              key={item.id}
              title={item.title}
              subtitle={item.date || item.label}
              thumb={item.image}
              open={open}
              active={item.active}
              onToggle={() => setOpenId(open ? null : item.id)}
              onActiveChange={(active) =>
                write(
                  items.map((entry, i) =>
                    i === index ? { ...entry, active } : entry
                  ),
                  active ? 'Milestone is now live' : 'Milestone hidden'
                )
              }
              onDelete={() =>
                confirm({
                  title: `Delete “${item.title}”?`,
                  description:
                    'This permanently removes the milestone and its gallery from the website.',
                  confirmLabel: 'Delete milestone',
                  onConfirm: () =>
                    write(
                      items.filter((_, i) => i !== index),
                      'Milestone deleted'
                    ),
                })
              }
              onUp={() => write(move(items, index, index - 1))}
              onDown={() => write(move(items, index, index + 1))}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Title">
                  <TextInput
                    value={item.title}
                    onChange={(value) => updateItem(index, { title: value })}
                  />
                </Field>
                <Field label="Date / year" hint="For example: 2024 or March 2026.">
                  <TextInput
                    value={item.date}
                    onChange={(value) => updateItem(index, { date: value })}
                  />
                </Field>
              </div>
              <Field label="Brief caption" hint="Optional one-line summary.">
                <TextInput
                  value={item.caption}
                  onChange={(value) => updateItem(index, { caption: value })}
                />
              </Field>
              <ImageField
                label="Poster / cover image"
                value={item.image}
                onChange={(value) => updateItem(index, { image: value })}
              />
              <GalleryField
                label="Gallery photos"
                value={item.gallery}
                onChange={(value) => updateItem(index, { gallery: value })}
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Display order" hint="Lower numbers appear first.">
                  <NumberInput
                    value={item.order}
                    onChange={(value) => updateItem(index, { order: value })}
                  />
                </Field>
                <Field label="Short label" hint="Shown in the public gallery card.">
                  <TextInput
                    value={item.label ?? ''}
                    onChange={(value) => updateItem(index, { label: value })}
                  />
                </Field>
              </div>
              <Field label="Full description" hint="Shown in the modal.">
                <TextArea
                  value={item.detail ?? ''}
                  rows={4}
                  onChange={(value) => updateItem(index, { detail: value })}
                />
              </Field>
              <LinesField
                label="Highlights"
                hint="One point per line."
                value={item.highlights ?? []}
                onChange={(value) => updateItem(index, { highlights: value })}
              />
            </EditorCard>
          );
        })}
      </div>
    </div>
  );
};

const StagesEditor = ({
  content,
  onUpdate,
  onCommit,
  confirm,
}: {
  content: SiteContent;
  onUpdate: UpdateFn;
  onCommit: CommitFn;
  confirm: ConfirmFn;
}) => {
  const items = useMemo(
    () =>
      sortItems(
        content.journey_items.filter(
          (item): item is StageItemContent => item.type === 'stage'
        )
      ),
    [content.journey_items]
  );
  const [openId, setOpenId] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | StageCategory>('all');

  const visible = items.filter((item) =>
    filter === 'all' ? true : item.category === filter
  );

  const write = (next: StageItemContent[], commit?: string) => {
    const others = content.journey_items.filter((item) => item.type !== 'stage');
    const payload: SiteContent = { ...content, journey_items: [...next, ...others] };
    if (commit) void onCommit(payload, commit);
    else onUpdate(payload);
  };

  const updateItem = (index: number, patch: Partial<StageItemContent>) =>
    write(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const addItem = () => {
    const item: StageItemContent = {
      id: uid('stage'),
      type: 'stage',
      title: 'New Venue / Event',
      location: '',
      date: '',
      instagramUrl: '',
      category: filter === 'all' ? 'sacred' : filter,
      detail: '',
      order: nextOrder(items),
      active: true,
    };
    write([...items, item], 'Stage added');
    setOpenId(item.id);
  };

  return (
    <div>
      <SectionToolbar
        title="02 — Stages & Presentations"
        description="Add venues and performances with a location, date and Instagram proof link. Each entry shows a “View Proof on Instagram” badge on the public site."
        count={items.length}
        addLabel="Add stage"
        onAdd={addItem}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
            filter === 'all'
              ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
              : 'border-[#B91C1C]/20 bg-white text-[#B91C1C] hover:border-[#D97706]'
          }`}
        >
          All ({items.length})
        </button>
        {STAGE_CATEGORIES.map((category) => {
          const count = items.filter(
            (item) => item.category === category.key
          ).length;
          return (
            <button
              key={category.key}
              type="button"
              onClick={() => setFilter(category.key)}
              className={`border px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition-colors ${
                filter === category.key
                  ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                  : 'border-[#B91C1C]/20 bg-white text-[#B91C1C] hover:border-[#D97706]'
              }`}
            >
              {category.label} ({count})
            </button>
          );
        })}
      </div>

      {visible.length === 0 && (
        <p className="border border-dashed border-[#B91C1C]/20 bg-white p-8 text-center text-sm text-gray-400">
          Nothing in this group yet.
        </p>
      )}

      <div className="space-y-3">
        {visible.map((item) => {
          const index = items.findIndex((entry) => entry.id === item.id);
          const open = openId === item.id;
          return (
            <EditorCard
              key={item.id}
              title={item.title}
              subtitle={item.location || item.detail || item.category}
              open={open}
              active={item.active}
              onToggle={() => setOpenId(open ? null : item.id)}
              onActiveChange={(active) =>
                write(
                  items.map((entry, i) =>
                    i === index ? { ...entry, active } : entry
                  ),
                  active ? 'Stage is now live' : 'Stage hidden'
                )
              }
              onDelete={() =>
                confirm({
                  title: `Delete “${item.title}”?`,
                  description:
                    'This permanently removes the stage from the public journey timeline.',
                  confirmLabel: 'Delete stage',
                  onConfirm: () =>
                    write(
                      items.filter((_, i) => i !== index),
                      'Stage deleted'
                    ),
                })
              }
              onUp={() => write(move(items, index, index - 1))}
              onDown={() => write(move(items, index, index + 1))}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Venue / event name">
                  <TextInput
                    value={item.title}
                    onChange={(value) => updateItem(index, { title: value })}
                  />
                </Field>
                <Field label="Location / city">
                  <TextInput
                    value={item.location ?? ''}
                    onChange={(value) => updateItem(index, { location: value })}
                  />
                </Field>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Date" hint="For example: 2025 or 12 Jan 2026.">
                  <TextInput
                    value={item.date ?? ''}
                    onChange={(value) => updateItem(index, { date: value })}
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={item.category}
                    onChange={(event) =>
                      updateItem(index, {
                        category: event.target.value as StageCategory,
                      })
                    }
                    className={inputClass}
                  >
                    {STAGE_CATEGORIES.map((category) => (
                      <option key={category.key} value={category.key}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field
                label="Instagram post / reel URL"
                hint="Opens as “View Proof on Instagram” on the public site."
              >
                <TextInput
                  value={item.instagramUrl ?? ''}
                  onChange={(value) => updateItem(index, { instagramUrl: value })}
                  placeholder="https://www.instagram.com/reel/..."
                />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Note" hint="For example: Sacred & Heritage Stage.">
                  <TextInput
                    value={item.detail ?? ''}
                    onChange={(value) => updateItem(index, { detail: value })}
                  />
                </Field>
                <Field label="Display order" hint="Lower numbers appear first.">
                  <NumberInput
                    value={item.order}
                    onChange={(value) => updateItem(index, { order: value })}
                  />
                </Field>
              </div>
              {item.instagramUrl && (
                <a
                  href={item.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#B91C1C] hover:text-[#D97706]"
                >
                  <ExternalLink size={12} /> Test Instagram link
                </a>
              )}
            </EditorCard>
          );
        })}
      </div>
    </div>
  );
};

const JourneyEditor = ({
  content,
  onUpdate,
  onCommit,
  confirm,
}: {
  content: SiteContent;
  onUpdate: UpdateFn;
  onCommit: CommitFn;
  confirm: ConfirmFn;
}) => {
  const [sub, setSub] = useState<JourneyTab>('production');

  return (
    <div>
      <div className="mb-5 inline-flex border border-[#B91C1C]/15 bg-white p-1">
        {(
          [
            { key: 'production', label: '01 — Productions & Milestones' },
            { key: 'stage', label: '02 — Stages & Presentations' },
          ] as { key: JourneyTab; label: string }[]
        ).map((entry) => (
          <button
            key={entry.key}
            type="button"
            onClick={() => setSub(entry.key)}
            className={`px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] transition-colors sm:px-5 sm:text-[10px] ${
              sub === entry.key
                ? 'bg-[#B91C1C] text-white'
                : 'text-[#B91C1C]/70 hover:text-[#B91C1C]'
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      {sub === 'production' ? (
        <ProductionsEditor
          content={content}
          onUpdate={onUpdate}
          onCommit={onCommit}
          confirm={confirm}
        />
      ) : (
        <StagesEditor
          content={content}
          onUpdate={onUpdate}
          onCommit={onCommit}
          confirm={confirm}
        />
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Team                                                               */
/* ------------------------------------------------------------------ */
const TeamEditor = ({
  content,
  onUpdate,
  onCommit,
  confirm,
}: {
  content: SiteContent;
  onUpdate: UpdateFn;
  onCommit: CommitFn;
  confirm: ConfirmFn;
}) => {
  const items = useMemo(
    () => sortItems(content.team_members),
    [content.team_members]
  );
  const [openId, setOpenId] = useState<string | null>(null);

  const write = (next: TeamMemberContent[], commit?: string) => {
    const payload: SiteContent = { ...content, team_members: next };
    if (commit) void onCommit(payload, commit);
    else onUpdate(payload);
  };

  const updateItem = (index: number, patch: Partial<TeamMemberContent>) =>
    write(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));

  const addItem = () => {
    const item: TeamMemberContent = {
      id: uid('member'),
      name: 'New Member',
      role: 'Faculty',
      bio: '',
      img: '',
      order: nextOrder(items),
      active: true,
    };
    write([...items, item], 'Team member added');
    setOpenId(item.id);
  };

  return (
    <div>
      <SectionToolbar
        title="Tab 03"
        description="Active members appear in the public team grid ordered by priority. Archive someone who has left by switching them to Hidden."
        count={items.length}
        addLabel="Add member"
        onAdd={addItem}
      />

      {items.length === 0 && (
        <p className="border border-dashed border-[#B91C1C]/20 bg-white p-8 text-center text-sm text-gray-400">
          No team members yet.
        </p>
      )}

      <div className="space-y-3">
        {items.map((item, index) => {
          const open = openId === item.id;
          return (
            <EditorCard
              key={item.id}
              title={item.name}
              subtitle={item.role}
              thumb={item.img}
              open={open}
              active={item.active}
              onToggle={() => setOpenId(open ? null : item.id)}
              onActiveChange={(active) =>
                write(
                  items.map((entry, i) =>
                    i === index ? { ...entry, active } : entry
                  ),
                  active ? 'Member is now live' : 'Member archived'
                )
              }
              onDelete={() =>
                confirm({
                  title: `Remove “${item.name}”?`,
                  description:
                    'This permanently removes the member from the website. Use Hidden instead if they may return.',
                  confirmLabel: 'Remove member',
                  onConfirm: () =>
                    write(
                      items.filter((_, i) => i !== index),
                      'Member removed'
                    ),
                })
              }
              onUp={() => write(move(items, index, index - 1))}
              onDown={() => write(move(items, index, index + 1))}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full name">
                  <TextInput
                    value={item.name}
                    onChange={(value) => updateItem(index, { name: value })}
                  />
                </Field>
                <Field label="Role / designation">
                  <TextInput
                    value={item.role}
                    onChange={(value) => updateItem(index, { role: value })}
                  />
                </Field>
              </div>
              <Field label="Bio / credentials" hint="Shown on the member card.">
                <TextArea
                  value={item.bio ?? ''}
                  rows={4}
                  onChange={(value) => updateItem(index, { bio: value })}
                />
              </Field>
              <ImageField
                label="Profile photo"
                value={item.img}
                onChange={(value) => updateItem(index, { img: value })}
              />
              <Field label="Display order" hint="Lower numbers appear first.">
                <NumberInput
                  value={item.order}
                  onChange={(value) => updateItem(index, { order: value })}
                />
              </Field>
            </EditorCard>
          );
        })}
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Admin page                                                         */
/* ------------------------------------------------------------------ */
const AdminPage = () => {
  const { content, status, save, source } = useContent();
  const [session, setSession] = useState<AdminSession | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<AdminTab>('art_forms');
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);
  const initialised = useRef(false);

  useEffect(() => {
    let alive = true;
    void verifyAdmin()
      .then((admin) => {
        if (!alive) return;
        if (admin?.passwordChangeRequired) {
          navigate('/login?change=required', { replace: true });
          return;
        }
        setSession(admin);
        setChecking(false);
      })
      .catch(() => {
        if (!alive) return;
        setSession(null);
        setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!checking && !session) {
      navigate('/login', { replace: true });
    }
  }, [checking, session]);

  useEffect(() => {
    if (session && status === 'ready' && !initialised.current) {
      setDraft(clone(content));
      initialised.current = true;
    }
  }, [session, status, content]);

  const stripped = (value: SiteContent | null) => {
    if (!value) return '';
    return JSON.stringify({
      art_forms: value.art_forms,
      journey_items: value.journey_items,
      team_members: value.team_members,
    });
  };

  const dirty = Boolean(draft) && stripped(draft) !== stripped(content);

  const persist = async (next: SiteContent, message: string) => {
    setSaving(true);
    try {
      const saved = await save(next);
      setDraft(clone(saved));
      setSavedAt(new Date().toLocaleTimeString());
      toast.success(message);
      const referencedImages = new Set(
        [
          ...next.art_forms.map((item) => item.image),
          ...next.journey_items.flatMap((item) =>
            item.type === 'production' ? [item.image, ...item.gallery] : []
          ),
          ...next.team_members.map((item) => item.img),
        ].filter((value): value is string => Boolean(value))
      );
      const previousImages = new Set(
        [
          ...content.art_forms.map((item) => item.image),
          ...content.journey_items.flatMap((item) =>
            item.type === 'production' ? [item.image, ...item.gallery] : []
          ),
          ...content.team_members.map((item) => item.img),
        ].filter((value): value is string => Boolean(value))
      );
      try {
        await Promise.all(
          [...previousImages]
            .filter((image) => !referencedImages.has(image))
            .map(deletePublicImage)
        );
      } catch (error) {
        toast.error(error instanceof Error ? `Saved, but image cleanup failed: ${error.message}` : 'Saved, but image cleanup failed.');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => {
    if (!draft || saving) return;
    void persist(draft, 'Changes saved — the website is updated.');
  };

  const signOut = async () => {
    try {
      await adminLogout();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out.');
      return;
    }
    setSession(null);
    setDraft(null);
    initialised.current = false;
    toast.success('Signed out securely.');
    navigate('/login', { replace: true });
  };

  const confirm: ConfirmFn = (options) => setConfirmState(options);

  if (checking || (!session && !checking)) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B91C1C]">
          {checking ? 'Checking access...' : 'Redirecting to sign in...'}
        </p>
      </div>
    );
  }

  const stats = draft
    ? [
        { label: 'Art forms', value: draft.art_forms.length, live: draft.art_forms.filter((item) => item.active).length },
        {
          label: 'Journey',
          value: draft.journey_items.length,
          live: draft.journey_items.filter((item) => item.active).length,
        },
        {
          label: 'Team',
          value: draft.team_members.length,
          live: draft.team_members.filter((item) => item.active).length,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <div className="fixed inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04]" />

      <div className="relative z-10 lg:flex">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[#B91C1C]/10 bg-white/70 backdrop-blur lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
          <div className="h-1 w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />
          <div className="flex items-center gap-3 px-5 py-5">
            <img src={logo} alt="" className="h-12 w-auto object-contain" />
            <div>
              <p className="text-[8px] font-bold uppercase tracking-[0.25em] text-[#D97706]">
                Natyakshetra
              </p>
              <p className="font-serif text-sm font-black leading-tight">Admin Studio</p>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-2">
            {TABS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`w-full border-l-2 px-3 py-3 text-left transition-colors ${
                  tab === item.key
                    ? 'border-[#B91C1C] bg-[#B91C1C]/5'
                    : 'border-transparent hover:bg-[#B91C1C]/[0.03]'
                }`}
              >
                <span
                  className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] ${
                    tab === item.key ? 'text-[#B91C1C]' : 'text-[#111111]/70'
                  }`}
                >
                  {item.icon} {item.label}
                </span>
                <span className="mt-1 block text-[10px] text-gray-400">{item.hint}</span>
              </button>
            ))}
          </nav>

          <div className="border-t border-[#B91C1C]/10 p-4">
            <div className="mb-3 border border-[#B91C1C]/12 bg-[#FDFBF7] p-3">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D97706]">
                Signed in as
              </p>
              <p className="mt-1 truncate text-sm font-semibold">{session.name}</p>
              <p className="truncate text-[11px] text-gray-500">{session.email}</p>
              <p className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-[0.12em] text-[#B91C1C]">
                <ShieldCheck size={11} /> {session.role}
              </p>
            </div>
            <button
              type="button"
              onClick={signOut}
              className="flex w-full items-center justify-center gap-1.5 bg-[#111111] px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#B91C1C]"
            >
              <LogOut size={13} /> Logout
            </button>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-[#B91C1C]/10 bg-[#FDFBF7]/95 backdrop-blur">
            <div className="h-1 w-full bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center bg-[#B91C1C] text-white">
                  <ShieldCheck size={18} />
                </span>
                <div>
                  <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#D97706]">
                    Restricted access
                  </p>
                  <h1 className="font-serif text-lg font-black leading-tight">
                    {TABS.find((item) => item.key === tab)?.label}
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {source === 'defaults' && (
                  <button
                    type="button"
                    onClick={() => void persist(DEFAULT_CONTENT, 'Starter content is now managed in Supabase.')}
                    disabled={saving || !isSupabaseConfigured}
                    className="inline-flex items-center gap-1.5 border border-[#D97706]/40 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#7C2D12] hover:border-[#D97706] disabled:opacity-50"
                  >
                    Publish starter content
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/login?change=voluntary')}
                  className="inline-flex items-center gap-1.5 border border-[#B91C1C]/20 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B91C1C] hover:border-[#D97706]"
                >
                  Change password
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/admin/operations')}
                  className="inline-flex items-center gap-1.5 border border-[#B91C1C]/20 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B91C1C] hover:border-[#D97706]"
                >
                  News &amp; registrations
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="inline-flex items-center gap-1.5 border border-[#B91C1C]/20 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B91C1C] hover:border-[#D97706]"
                >
                  <ArrowLeft size={13} /> View site
                </button>
                <button
                  type="button"
                  onClick={signOut}
                  className="inline-flex items-center gap-1.5 bg-[#111111] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#B91C1C] lg:hidden"
                >
                  <LogOut size={13} /> Logout
                </button>
              </div>
            </div>

            {/* Mobile tabs */}
            <div className="flex gap-2 overflow-x-auto border-t border-[#B91C1C]/10 px-4 py-2 lg:hidden">
              {TABS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setTab(item.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border px-3 py-2 text-[9px] font-bold uppercase tracking-[0.12em] ${
                    tab === item.key
                      ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                      : 'border-[#B91C1C]/15 bg-white text-[#B91C1C]'
                  }`}
                >
                  {item.icon} {item.label}
                </button>
              ))}
            </div>
          </header>

          <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            {draft && (
              <div className="mb-6 grid gap-2 sm:grid-cols-3">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="border border-[#B91C1C]/12 bg-white px-4 py-3 shadow-[0_4px_18px_rgba(185,28,28,0.04)]"
                  >
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#D97706]">
                      {stat.label}
                    </p>
                    <p className="font-serif text-2xl font-black text-[#111111]">
                      {stat.value}
                      <span className="ml-2 text-[10px] font-sans font-bold uppercase tracking-[0.12em] text-green-700">
                        {stat.live} live
                      </span>
                    </p>
                  </div>
                ))}
              </div>
            )}

            {status === 'loading' || !draft ? (
              <p className="py-20 text-center text-xs font-bold uppercase tracking-[0.3em] text-[#B91C1C]">
                Loading content...
              </p>
            ) : (
              <>
                {tab === 'art_forms' && (
                  <ArtFormsEditor
                    content={draft}
                    onUpdate={setDraft}
                    onCommit={persist}
                    confirm={confirm}
                  />
                )}
                {tab === 'journey' && (
                  <JourneyEditor
                    content={draft}
                    onUpdate={setDraft}
                    onCommit={persist}
                    confirm={confirm}
                  />
                )}
                {tab === 'team' && (
                  <TeamEditor
                    content={draft}
                    onUpdate={setDraft}
                    onCommit={persist}
                    confirm={confirm}
                  />
                )}
              </>
            )}
          </div>

          <div className="sticky bottom-0 z-30 border-t border-[#B91C1C]/10 bg-[#FDFBF7]/95 backdrop-blur">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2 text-[11px]">
                {dirty ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#D97706]">
                    <AlertCircle size={14} /> Unsaved changes
                  </span>
                ) : savedAt ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-green-700">
                    <CheckCircle2 size={14} /> Saved at {savedAt}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-gray-400">
                    <CheckCircle2 size={14} /> All changes are saved
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!draft) return;
                    setDraft(clone(DEFAULT_CONTENT));
                    toast.info('Editor reset. Press Save changes to publish it.');
                  }}
                  className="inline-flex items-center gap-1.5 border border-[#B91C1C]/20 px-3 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#B91C1C] hover:border-[#D97706]"
                >
                  <RotateCcw size={13} /> Reset
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving || !dirty}
                  className="inline-flex items-center gap-1.5 bg-[#B91C1C] px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#111111] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={13} /> {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog
        open={Boolean(confirmState)}
        onOpenChange={(open) => {
          if (!open) setConfirmState(null);
        }}
      >
        <AlertDialogContent className="rounded-none border-[#B91C1C]/20 bg-[#FDFBF7]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-xl font-black text-[#111111]">
              {confirmState?.title}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm text-gray-500">
              {confirmState?.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-none border-[#B91C1C]/20 text-[#B91C1C] hover:bg-[#B91C1C]/5">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                confirmState?.onConfirm();
                setConfirmState(null);
              }}
              className="rounded-none bg-[#B91C1C] text-[10px] font-bold uppercase tracking-[0.14em] text-white hover:bg-[#111111]"
            >
              {confirmState?.confirmLabel ?? 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default AdminPage;
