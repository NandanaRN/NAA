export interface ProductionHighlight {
  title: string;
  label: string;
  badge: string;
  tagline: string;
  detail: string;
  highlights: string[];
  ctaLabel: string;
  img?: string;
  snaps: string[];
  icon?: 'bell';
}

export interface StageItem {
  title: string;
  detail?: string;
  link?: string;
}

export const sectionIntro =
  'A collection of Natyakshetra’s productions, student milestones and performance journeys, reflecting the many spaces where the art has been learnt, celebrated and presented.';

export const productionHighlights: ProductionHighlight[] = [
  {
    title: 'Dasavataram – Krishnavaani',
    label: 'Our Principal Production',
    badge: 'Principal Production',
    tagline: 'The ten incarnations of Lord Vishnu, told through the wisdom of Krishna.',
    detail:
      'A full-length classical production exploring the ten incarnations of Lord Vishnu through the narrative and wisdom of Lord Krishna.',
    highlights: [
      'Full-length classical dance production',
      'Ten incarnations of Lord Vishnu',
      'Narrative inspired by the wisdom of Krishna',
    ],
    ctaLabel: 'Enquire About the Production',
    img: '/perform/Dasavataram/das-1865.jpg',
    snaps: [
      '/perform/Dasavataram/das-1865.jpg',
      '/perform/Dasavataram/das-1672.jpg',
      '/perform/Dasavataram/das-1673.jpg',
      '/perform/Dasavataram/das-1751.jpg',
      '/perform/Dasavataram/das-1798.jpg',
      '/perform/Dasavataram/das-1805.jpg',
      '/perform/Dasavataram/das2.jpg',
      '/perform/Dasavataram/das3.jpg',
      '/perform/Dasavataram/das4.jpeg',
    ],
  },
  {
    title: 'Samarpanam',
    label: 'Annual Student Showcase',
    badge: 'Annual Student Showcase',
    tagline: 'A sacred offering of art, discipline, and devotion.',
    detail:
      'Samarpanam is Natyakshetra’s signature milestone showcase, where dancers across all batches transition from the classroom to the professional stage under Guru Dr. Vinitha Nair. Conducted across celebrated cultural stages and temple auditoriums in Kerala and Karnataka, it reflects each student’s journey of dedicated practice, musical synchronization, and stage poise.',
    highlights: [
      'Guru–Shishya stage presentations',
      'Traditional Margam & group choreographies',
      'Live and recorded classical accompaniments',
    ],
    ctaLabel: 'Enquire About Showcases',
    img: '/perform/samarpanam/sam-2026-1.jpg',
    snaps: [
      '/perform/samarpanam/sam-2026-1.jpg',
      '/perform/samarpanam/sam-2026-2.jpg',
      '/perform/samarpanam/sam-2026-3.jpg',
      '/perform/samarpanam/sam1.JPG',
      '/perform/samarpanam/sam2.JPG',
      '/perform/samarpanam/sam3.JPG',
      '/perform/samarpanam/sam4.JPG',
    ],
  },
  {
    title: 'Arangetram',
    label: 'Graduation Solo Debut',
    badge: 'Graduation Solo Debut',
    tagline: 'Ascending the stage as an accomplished soloist.',
    detail:
      'The Arangetram marks a dancer’s formal solo debut upon completing rigorous years of Margam training. It is the artist’s dedication of their training to their Guru, the divine, and the audience, demonstrating complete technical precision, stamina, and expressive abhinaya.',
    highlights: [
      'Complete traditional solo repertoire',
      'In-depth training in Bhavam, Ragam & Thalam',
      'Accompanied by a live classical orchestra',
    ],
    ctaLabel: 'Plan Your Arangetram',
    img: '/perform/aragettram/arangetram-2024-1.png',
    snaps: [
      '/perform/aragettram/arangetram-2024-1.png',
      '/perform/aragettram/arangetram-2024-2.png',
      '/perform/aragettram/arangetram-2024-3.png',
      '/perform/aragettram/arangetram-2024-4.png',
      '/perform/aragettram/arangetram-2024-5.png',
      '/perform/aragettram/ara1.jpg',
      '/perform/aragettram/ara2.JPG',
      '/perform/aragettram/Bharatanatyam.jpg',
    ],
  },
  {
    title: 'Gejje Pooja',
    label: 'Sacred Milestone',
    badge: 'Sacred Milestone',
    tagline: 'The auspicious blessing of the dancer’s bells.',
    detail:
      'The consecration ceremony where a student formally receives and wears their Salangai (ghungroos) with the Guru’s blessings, marking the transition into serious rhythm work and performance readiness.',
    highlights: [
      'Traditional Pooja & Guru Vandana',
      'First ceremonial steps wearing ankle bells',
      'Sacred commitment to the artistic path',
    ],
    ctaLabel: 'Know More',
    img: '/perform/Gejje%20Pooja/g1.jpg',
    snaps: [
      '/perform/Gejje%20Pooja/g1.jpg',
      '/perform/Gejje%20Pooja/g2.JPG',
      '/perform/Gejje%20Pooja/g3.jpg',
    ],
    icon: 'bell',
  },
  {
    title: 'Anukriti',
    label: 'Annual Day',
    badge: 'Annual Day',
    tagline: 'Celebrating the vibrant spirit of our academy family.',
    detail:
      'The annual academy gathering and thematic celebration where students of all ages celebrate their artistic journey, present choreographic works, and share the stage with peers and family.',
    highlights: [
      'Multi-style classical performances',
      'Student felicitations and academy honors',
      'Vibrant cultural gathering',
    ],
    ctaLabel: 'View Academy Life',
    img: '/perform/anukriti/anu-2026-2.jpeg',
    snaps: [
      '/perform/anukriti/anu-2026-2.jpeg',
      '/perform/anukriti/anu-2026-1.jpeg',
      '/perform/anukriti/anu-2026-3.jpeg',
      '/perform/anukriti/anu10.jpeg',
      '/perform/anukriti/anu5.jpeg',
      '/perform/anukriti/anu6.jpg',
      '/perform/anukriti/anu7.jpg',
      '/perform/anukriti/anu8.jpg',
      '/perform/anukriti/anu9.jpg',
    ],
  },
];

export const sacredStages: StageItem[] = [
  {
    title: 'Brihadeeswarar Temple — Thanjavur, Tamil Nadu',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/CtJ3lXqo1dD/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Thillai Natarajar Temple — Chidambaram, Tamil Nadu',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DbBKn_Hz92q/?utm_source=ig_web_copy_link&dlrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Sri Arunachaleswarar Temple — Thiruvannamalai, Tamil Nadu',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DeKXLuoP9oA/?utm_source=ig_web_copy_link&dlrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Sri Mookambika Temple — Kollur, Karnataka',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DQMu-bsD5ts/?utm_source=ig_web_copy_link&rpxt=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Peringottukara Devasthanam, Sree Vishnumaya Swamy Temple — Thrissur, Kerala',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/p/DEIRcrezkAy/?utm_source=ig_web_copy_link&obrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Guruvayur Sri Krishna Temple — Guruvayur, Kerala',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DdLrwPNvllh/?utm_source=ig_web_copy_link&xtok=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Sri Krishna Matha, Madhvamantapa — Udupi, Karnataka',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DP0BM3gD2Om/?utm_source=ig_web_copy_link&vrfl=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Vaikom Mahadeva Temple — Kerala',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/p/DR9e6DzD4aP/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Jalahalli Ayyappa Temple — Bengaluru, Karnataka',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/reel/DRim2jcjw_C/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Sri Nagareshwara Swamy Temple — Anekal, Karnataka',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/p/DdzM7szj7_y/?utm_source=ig_web_copy_link&xtok=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Sri Prasanna Venkateshwara Temple — Ramakrishnapura, Chandapura, Bengaluru, Karnataka',
    detail: 'Sacred & Heritage Stage',
    link: 'https://www.instagram.com/p/ChgziygjXWT/?utm_source=ig_web_copy_link&exln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
];

export const culturalStages: StageItem[] = [
  {
    title: 'Sarovar Portico — Koramangala, Bengaluru',
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/DK6NeWdOtM3/?utm_source=ig_web_copy_link&cplk=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Palace Grounds, Bangalore',
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/CmW-Xa7NnYq/?utm_source=ig_web_copy_link&cplk=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'AMC Engineering College — Bengaluru',
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/Cxa5MOyPPpy/?utm_source=ig_web_copy_link&obrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Ravindra Kalakshetra — Bengaluru',
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/DIg3vgKveFr/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: "St. Joseph's College (Autonomous), Bangalore",
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/DFnTyAzvHcT/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Medai – The Stage — Museum Road, Bengaluru',
    detail: 'Cultural & Institutional Stage',
    link: 'https://www.instagram.com/p/De6CCWxjwTO/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==',
  },
];

export const internationalStages: StageItem[] = [
  {
    title: 'Colombo — Sri Lanka',
    detail: 'International Stage',
    link: 'https://www.instagram.com/reel/DS6h6KkD0P8/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
];

export const otherStages: StageItem[] = [
  {
    title: 'VBHC Ganesh Temple — Bengaluru',
    detail: 'Gejje Pooja',
  },
  {
    title: 'Natyakshetra Arts Academy Studio — Bengaluru',
    detail: 'Annual Dance Examination',
    link: 'https://www.instagram.com/p/DQGiVE8j6V6/?utm_source=ig_web_copy_link&obrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
  {
    title: 'Grand Launch of "WOW STARS" — WOW Cinemas Official Entertainment Channel Talents',
    detail: 'Academy Appearance & Ceremony',
    link: 'https://www.instagram.com/reel/DZMUjlyxPG-/?utm_source=ig_web_copy_link&exln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
];
