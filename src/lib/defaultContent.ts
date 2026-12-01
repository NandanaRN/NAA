import {
  productionHighlights,
  sacredStages,
  culturalStages,
  internationalStages,
  otherStages,
  type StageItem,
} from './DanceData';

/* ------------------------------------------------------------------ */
/* Public content model (mirrors the database collections)            */
/* ------------------------------------------------------------------ */

export interface ArtFormContent {
  id: string;
  title: string;
  summary: string;
  description: string;
  image: string;
  order: number;
  active: boolean;
  badge?: string;
  facts?: string[];
  whatYouLearn?: string[];
  ctaLabel?: string;
  ctaHref?: string;
}

export type StageCategory = 'sacred' | 'cultural' | 'international' | 'other';

export interface ProductionItemContent {
  id: string;
  type: 'production';
  title: string;
  date: string;
  caption: string;
  image?: string;
  gallery: string[];
  order: number;
  active: boolean;
  detail?: string;
  highlights?: string[];
  label?: string;
  badge?: string;
  ctaLabel?: string;
}

export interface StageItemContent {
  id: string;
  type: 'stage';
  title: string;
  location?: string;
  date?: string;
  instagramUrl?: string;
  category: StageCategory;
  order: number;
  active: boolean;
  detail?: string;
}

export type JourneyItemContent = ProductionItemContent | StageItemContent;

export interface TeamMemberContent {
  id: string;
  name: string;
  role: string;
  bio?: string;
  img?: string;
  order: number;
  active: boolean;
}

export interface SiteContent {
  art_forms: ArtFormContent[];
  journey_items: JourneyItemContent[];
  team_members: TeamMemberContent[];
  updatedAt?: string;
}

export const STAGE_CATEGORIES: { key: StageCategory; label: string }[] = [
  { key: 'sacred', label: 'Sacred & Heritage Stages' },
  { key: 'cultural', label: 'Cultural & Institutional Stages' },
  { key: 'international', label: 'International Stage' },
  { key: 'other', label: 'Academy Appearances & Ceremonies' },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

export const byOrder = <T extends { order?: number; title?: string; name?: string }>(
  a: T,
  b: T
) =>
  (a.order ?? 0) - (b.order ?? 0) ||
  (a.title ?? a.name ?? '').localeCompare(b.title ?? b.name ?? '');

export const activeArtForms = (content: SiteContent) =>
  content.art_forms.filter((item) => item.active).sort(byOrder);

export const activeTeam = (content: SiteContent) =>
  content.team_members.filter((item) => item.active).sort(byOrder);

export const activeProductions = (content: SiteContent) =>
  content.journey_items
    .filter((item): item is ProductionItemContent => item.type === 'production' && item.active)
    .sort(byOrder);

export const activeStages = (content: SiteContent) =>
  content.journey_items
    .filter((item): item is StageItemContent => item.type === 'stage' && item.active)
    .sort(byOrder);

const withOrder = <T extends { id: string }>(
  items: Omit<T, 'order' | 'active'>[]
): (Omit<T, 'order' | 'active'> & { order: number; active: boolean })[] =>
  items.map((item, index) => ({ ...item, order: index, active: true }));

/* ------------------------------------------------------------------ */
/* Seed data                                                          */
/* ------------------------------------------------------------------ */

export const DEFAULT_ART_FORMS: ArtFormContent[] = withOrder<ArtFormContent>([
  {
    id: 'bharatanatyam',
    title: 'Bharatanatyam',
    summary: 'The temple dance of Tamil Nadu.',
    description:
      'Bharatanatyam is one of India’s oldest classical dance forms, shaped in the temples of Tamil Nadu. Dancers use precise steps (adavus), hand gestures (mudras) and expressive eyes and face (abhinaya) to turn music into a story. Our classes build a strong foundation first, then help you perform with confidence. It is demanding, but the discipline is what makes it so rewarding.',
    badge: 'All Levels',
    facts: [
      'Its theory is rooted in the Natya Shastra, a Sanskrit text on performing arts written roughly 2,000 years ago.',
      'A traditional performance usually follows a set order called a margam — from alarippu to tillana.',
      'An arangetram is a dancer’s first full solo performance, traditionally offered after years of training.',
    ],
    whatYouLearn: [
      'Adavus (basic steps) and correct posture',
      'Nritta (pure dance) combinations',
      'Abhinaya (expressive storytelling)',
      'Arangetram preparation',
    ],
    image: '/dance/Bharatanatyam.jpeg',
  },
  {
    id: 'mohiniyattam',
    title: 'Mohiniyattam',
    summary: 'The graceful dance of Kerala.',
    description:
      'Mohiniyattam comes from Kerala and is known for its soft, rounded movements. The name refers to Mohini, the enchantress from Hindu mythology, and the dance is built on lasya — gentle, graceful expression. Dancers move in slow circles and swaying steps, using the eyes and hands to tell a story. It looks calm, but it needs great control and stamina.',
    badge: 'All Levels',
    facts: [
      'Mohiniyattam is one of the eight classical dance forms recognised by India’s Sangeet Natak Akademi.',
      'It is built on lasya (soft, graceful movement), while forms such as Bharatanatyam also use stronger tandava energy.',
      'Its music usually follows the Sopana style, which is connected with the temples of Kerala.',
    ],
    whatYouLearn: [
      'Posture and the gentle sway',
      'Chuzhippu (turns) and basic steps',
      'Soft, expressive abhinaya',
      'Traditional repertoire pieces',
    ],
    image: '/dance/mohiniyattam.JPG',
  },
  {
    id: 'kathak',
    title: 'Kathak',
    summary: 'The storyteller’s dance of North India.',
    description:
      'Kathak grew from the kathakars — travelling storytellers of North India — who used dance and music to narrate epics. Today it is known for fast, clear footwork, sudden spins (chakkars) and expressive stories. Dancers also learn to work closely with the tabla and the taal (rhythm cycle). If you love rhythm and storytelling, Kathak is a natural fit.',
    badge: 'All Levels',
    facts: [
      'Kathak is linked to three major gharanas (schools): Jaipur, Lucknow and Benares.',
      'Dancers often wear ghungroos with more than 100 bells, and the sound of the feet becomes part of the music.',
      'The word Kathak comes from “katha”, meaning story.',
    ],
    whatYouLearn: [
      'Tatkar (basic footwork)',
      'Chakkars (spins) and balance',
      'Tukdas, tihais and rhythmic patterns',
      'Thumri and expression (bhav)',
    ],
    image: '/dance/kathak.JPG',
  },
  {
    id: 'kalari',
    title: 'Kalari',
    summary: 'Kerala’s ancient martial art.',
    description:
      'Kalaripayattu is a traditional martial art from Kerala, often called one of the oldest in the world. It trains the body through low stances, jumps, kicks and weapon work, and trains the mind through breath and focus. Dancers often study it to build strength, flexibility and body awareness. It is not a dance, but it supports dance training beautifully.',
    badge: 'All Levels',
    facts: [
      'Kalaripayattu is traditionally taught in a kalari — a special training space with its own rituals and rules.',
      'Training usually moves from body conditioning (kaikuththal) to wooden weapons (kolthari), then metal weapons (ankathari).',
      'It is widely believed to have influenced several Indian performance and movement traditions.',
    ],
    whatYouLearn: [
      'Stances, steps and body control',
      'Strength, stamina and flexibility',
      'Jump and flow sequences',
      'Discipline, breath and focus',
    ],
    image: '/dance/kalari.jpeg',
  },
]);

export const DEFAULT_TEAM: TeamMemberContent[] = withOrder<TeamMemberContent>([
  {
    id: 'vinitha-nair',
    name: 'Vinitha Nair',
    role: 'Founder & Director',
    bio: 'Guru and founder guiding the academy’s classical training, repertoire and artistic vision.',
    img: '/team/vinitha.jpeg',
  },
  {
    id: 'praveena',
    name: 'S. Praveena Shree Thanuja',
    role: 'Kathak Faculty',
    bio: 'Kathak faculty focused on rhythm, footwork and expressive storytelling.',
    img: '/team/praveena.jpeg',
  },
  {
    id: 'midhun-gurukkal',
    name: 'Midhun Gurukkal',
    role: 'Kalari Faculty',
    bio: 'Kalari guru training strength, flexibility and body awareness.',
    img: '/team/MIDHUN%20GURUKKAL.jpeg',
  },
  {
    id: 'meenakshi-v',
    name: 'Meenakshi V',
    role: 'Studio Manager',
    bio: 'Coordinates studio schedules, classes and student care.',
    img: '/team/meenakshi-v.jpeg',
  },
  {
    id: 'nandana',
    name: 'Nandana R Nair',
    role: 'Digital Manager & Art Director',
    bio: 'Leads the academy’s digital presence, design and visual storytelling.',
    img: '/team/nandana.jpeg',
  },
  {
    id: 'rachitha',
    name: 'Rachitha N',
    role: 'Bharatanatyam Trainees',
    bio: 'Bharatanatyam trainee supporting classes and student practice.',
    img: '/team/rachita.jpeg',
  },
  {
    id: 'meenakshi-j',
    name: 'Meenakshi J',
    role: 'Bharatanatyam Trainees',
    bio: 'Bharatanatyam trainee supporting classes and student practice.',
    img: '/team/meenakshi-j.jpeg',
  },
  {
    id: 'sonica',
    name: 'Karasi Sonica',
    role: 'Bharatanatyam Trainees',
    bio: 'Bharatanatyam trainee supporting classes and student practice.',
    img: '/team/sonica.jpeg',
  },
  {
    id: 'poornashree',
    name: 'Poornashree',
    role: 'Bharatanatyam Trainees',
    bio: 'Bharatanatyam trainee supporting classes and student practice.',
    img: '/team/poornashree.jpeg',
  },
  {
    id: 'madhushree',
    name: 'Madhushree',
    role: 'Bharatanatyam Trainees',
    bio: 'Bharatanatyam trainee supporting classes and student practice.',
    img: '/team/madhushree.jpeg',
  },
]);

const toStage = (item: StageItem, index: number, category: StageCategory): StageItemContent => ({
  id: `stage-${category}-${index}`,
  type: 'stage',
  title: item.title,
  location: '',
  date: '',
  instagramUrl: item.link ?? '',
  category,
  detail: item.detail ?? '',
  order: index,
  active: true,
});

export const DEFAULT_JOURNEY_ITEMS: JourneyItemContent[] = [
  ...productionHighlights.map<ProductionItemContent>((item, index) => ({
    id: `production-${index}`,
    type: 'production',
    title: item.title,
    date: '',
    caption: item.tagline,
    image: item.img,
    gallery: item.snaps,
    order: index,
    active: true,
    detail: item.detail,
    highlights: item.highlights,
    label: item.label,
    badge: item.badge,
    ctaLabel: item.ctaLabel,
  })),
  ...sacredStages.map((item, index) => toStage(item, index, 'sacred')),
  ...culturalStages.map((item, index) => toStage(item, index, 'cultural')),
  ...internationalStages.map((item, index) => toStage(item, index, 'international')),
  ...otherStages.map((item, index) => toStage(item, index, 'other')),
];

export const DEFAULT_CONTENT: SiteContent = {
  art_forms: DEFAULT_ART_FORMS,
  journey_items: DEFAULT_JOURNEY_ITEMS,
  team_members: DEFAULT_TEAM,
};

/* ------------------------------------------------------------------ */
/* Migration / normalisation                                          */
/* ------------------------------------------------------------------ */

type LegacyStageItem = { id?: string; title?: string; detail?: string; link?: string };
type AnyRecord = Record<string, unknown>;

const asArray = (value: unknown): AnyRecord[] =>
  Array.isArray(value) ? (value.filter((item) => item && typeof item === 'object') as AnyRecord[]) : [];

const normaliseArtForm = (item: AnyRecord, index: number): ArtFormContent => ({
  id: typeof item.id === 'string' ? item.id : `art-form-${index}`,
  title: typeof item.title === 'string' ? item.title : 'Untitled',
  summary:
    typeof item.summary === 'string'
      ? item.summary
      : typeof item.tagline === 'string'
        ? item.tagline
        : '',
  description: typeof item.description === 'string' ? item.description : '',
  image: typeof item.image === 'string' ? item.image : '',
  order: typeof item.order === 'number' ? item.order : index,
  active: item.active !== false,
  badge: typeof item.badge === 'string' ? item.badge : undefined,
  facts: Array.isArray(item.facts) ? (item.facts as string[]) : [],
  whatYouLearn: Array.isArray(item.whatYouLearn) ? (item.whatYouLearn as string[]) : [],
  ctaLabel: typeof item.ctaLabel === 'string' ? item.ctaLabel : undefined,
  ctaHref: typeof item.ctaHref === 'string' ? item.ctaHref : undefined,
});

const normaliseProduction = (item: AnyRecord, index: number): ProductionItemContent => ({
  id: typeof item.id === 'string' ? item.id : `production-${index}`,
  type: 'production',
  title: typeof item.title === 'string' ? item.title : 'Untitled',
  date: typeof item.date === 'string' ? item.date : '',
  caption:
    typeof item.caption === 'string'
      ? item.caption
      : typeof item.tagline === 'string'
        ? item.tagline
        : '',
  image:
    typeof item.image === 'string'
      ? item.image
      : typeof item.img === 'string'
        ? item.img
        : undefined,
  gallery: Array.isArray(item.gallery)
    ? (item.gallery as string[])
    : Array.isArray(item.snaps)
      ? (item.snaps as string[])
      : [],
  order: typeof item.order === 'number' ? item.order : index,
  active: item.active !== false,
  detail: typeof item.detail === 'string' ? item.detail : undefined,
  highlights: Array.isArray(item.highlights) ? (item.highlights as string[]) : [],
  label: typeof item.label === 'string' ? item.label : undefined,
  badge: typeof item.badge === 'string' ? item.badge : undefined,
  ctaLabel: typeof item.ctaLabel === 'string' ? item.ctaLabel : undefined,
});

const normaliseStage = (
  item: AnyRecord,
  index: number,
  category: StageCategory
): StageItemContent => ({
  id: typeof item.id === 'string' ? item.id : `stage-${category}-${index}`,
  type: 'stage',
  title: typeof item.title === 'string' ? item.title : 'Untitled',
  location: typeof item.location === 'string' ? item.location : '',
  date: typeof item.date === 'string' ? item.date : '',
  instagramUrl:
    typeof item.instagramUrl === 'string'
      ? item.instagramUrl
      : typeof item.link === 'string'
        ? item.link
        : '',
  category:
    item.category === 'sacred' ||
    item.category === 'cultural' ||
    item.category === 'international' ||
    item.category === 'other'
      ? item.category
      : category,
  order: typeof item.order === 'number' ? item.order : index,
  active: item.active !== false,
  detail: typeof item.detail === 'string' ? item.detail : '',
});

const normaliseTeam = (item: AnyRecord, index: number): TeamMemberContent => ({
  id: typeof item.id === 'string' ? item.id : `member-${index}`,
  name: typeof item.name === 'string' ? item.name : 'New Member',
  role: typeof item.role === 'string' ? item.role : '',
  bio: typeof item.bio === 'string' ? item.bio : '',
  img: typeof item.img === 'string' ? item.img : undefined,
  order: typeof item.order === 'number' ? item.order : index,
  active: item.active !== false,
});

/**
 * Accepts both the current `{ art_forms, journey_items, team_members }`
 * shape and the legacy `{ artForms, productions, stages, team }` shape so
 * an existing content.json keeps working after the upgrade.
 */
export const normaliseContent = (raw: unknown): SiteContent => {
  if (!raw || typeof raw !== 'object') return DEFAULT_CONTENT;
  const value = raw as AnyRecord;

  if (Array.isArray(value.art_forms) || Array.isArray(value.journey_items)) {
    const artForms = asArray(value.art_forms).map(normaliseArtForm);

    const journeySource = asArray(value.journey_items);
    let journeyItems: JourneyItemContent[];

    if (journeySource.length > 0) {
      journeyItems = journeySource.map((item, index) =>
        item.type === 'stage'
          ? normaliseStage(item, index, 'other')
          : normaliseProduction(item, index)
      );
    } else {
      journeyItems = [];
    }

    const legacyStages = value.stages as AnyRecord | undefined;
    if (journeyItems.length === 0 && legacyStages) {
      journeyItems = flattenLegacyStages(legacyStages);
    } else if (legacyStages) {
      journeyItems = [...journeyItems, ...flattenLegacyStages(legacyStages)];
    }

    return {
      art_forms: Array.isArray(value.art_forms) ? artForms : DEFAULT_ART_FORMS,
      journey_items:
        Array.isArray(value.journey_items) || legacyStages
          ? journeyItems
          : DEFAULT_JOURNEY_ITEMS,
      team_members: Array.isArray(value.team_members)
        ? asArray(value.team_members).map(normaliseTeam)
        : DEFAULT_TEAM,
      updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : undefined,
    };
  }

  /* Legacy shape */
  const artForms = asArray(value.artForms).map(normaliseArtForm);
  const productions = asArray(value.productions).map(normaliseProduction);
  const stages = value.stages as AnyRecord | undefined;
  const team = asArray(value.team).map(normaliseTeam);

  return {
    art_forms: Array.isArray(value.artForms) ? artForms : DEFAULT_ART_FORMS,
    journey_items:
      Array.isArray(value.productions) || stages
        ? [...productions, ...(stages ? flattenLegacyStages(stages) : [])]
        : DEFAULT_JOURNEY_ITEMS,
    team_members: Array.isArray(value.team) ? team : DEFAULT_TEAM,
    updatedAt: typeof value.updatedAt === 'string' ? value.updatedAt : undefined,
  };
};

const flattenLegacyStages = (stages: AnyRecord): StageItemContent[] => {
  const branches: StageCategory[] = ['sacred', 'cultural', 'international', 'other'];
  return branches.flatMap((category) => {
    const branch = (stages[category] as LegacyStageItem[] | undefined) ?? [];
    return branch.map((item, index) =>
      normaliseStage(item as AnyRecord, index, category)
    );
  });
};
