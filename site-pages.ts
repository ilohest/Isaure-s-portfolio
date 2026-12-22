export type SitePageMeta = {
  path: string;
  title: string;
  description: string;
  robots?: string;
};

export const IS_2026_INSPO_ENABLED = process.env.EXCLUDE_2026_INSPO !== '1';

const webProjectDescription = (title: string) =>
  `${title} is a web development case study by Isaure Lohest, covering UX/UI decisions, implementation details, and final delivery.`;

const brandingProjectDescription = (title: string) =>
  `${title} is a branding case study by Isaure Lohest, covering visual direction, identity design, and brand applications.`;

const createWebProject = (slug: string, title: string, description?: string): SitePageMeta => ({
  path: `/work/web-development/${slug}`,
  title: `${title} — Web Development — Isaure Lohest`,
  description: description ?? webProjectDescription(title),
});

const createBrandingProject = (
  slug: string,
  title: string,
  description?: string,
): SitePageMeta => ({
  path: `/work/branding/${slug}`,
  title: `${title} — Branding — Isaure Lohest`,
  description: description ?? brandingProjectDescription(title),
});

export const standalonePages = {
  home: {
    path: '/',
    title: 'Home — Isaure Lohest',
    description: 'Portfolio of Isaure Lohest: web design, web development, and branding.',
  },
  services: {
    path: '/services',
    title: 'Services — Isaure Lohest',
    description:
      'Explore Isaure Lohest services in web design, web development, SEO optimization, and digital strategy.',
  },
  contact: {
    path: '/contact',
    title: 'Contact — Isaure Lohest',
    description:
      'Get in touch with Isaure Lohest for your website project, brand refresh, or digital collaboration.',
  },
  legalNotice: {
    path: '/legal-information',
    title: 'Legal Information — Isaure Lohest',
    description: "Legal information for Isaure Lohest d'Hooghvorst's professional portfolio.",
  },
  termsOfService: {
    path: '/terms-and-conditions',
    title: 'Terms & Conditions — Isaure Lohest',
    description:
      "Terms and conditions governing Isaure Lohest d'Hooghvorst's professional services.",
  },
  privacyPolicy: {
    path: '/privacy-policy',
    title: 'Privacy Policy — Isaure Lohest',
    description: "Information about the personal data collected via Isaure Lohest's website.",
  },
  cv: {
    path: '/cv',
    title: "CV — Isaure Lohest d'Hooghvorst",
    description:
      "Curriculum vitae of Isaure Lohest d'Hooghvorst, creative front-end developer and designer based in Brussels.",
  },
  cvLead: {
    path: '/cv-full-stack',
    title: "CV — Isaure Lohest d'Hooghvorst · Full-Stack Developer",
    description:
      "Curriculum vitae of Isaure Lohest d'Hooghvorst, full-stack developer based in Brussels — custom platforms, SaaS products and AI integrations.",
  },
  studioRates: {
    path: '/grille-tarifaire',
    title: 'Prestations & tarifs — Isaure Lohest · Développement web',
    description:
      'Présentation, méthode de collaboration et tarifs indicatifs pour les studios créatifs et agences partenaires.',
    robots: 'noindex, nofollow',
  },
  inspo2026: {
    path: '/2026-inspo',
    title: '2026 Inspo — Isaure Lohest',
    description:
      'An editorial inspiration page by Isaure Lohest exploring 2026 design ideas through collages, imagery, and tactile visual notes.',
  },
  work: {
    path: '/work',
    title: 'Work — Isaure Lohest',
    description: 'Selected web and branding projects designed and built by Isaure Lohest.',
  },
  workWeb: {
    path: '/work/web-development',
    title: 'Web Development — Isaure Lohest',
    description:
      'Web development case studies focused on UX/UI, frontend implementation, and business outcomes.',
  },
  workBranding: {
    path: '/work/branding',
    title: 'Branding — Isaure Lohest',
    description:
      'Branding case studies: visual identities, design systems, and art direction for digital-first brands.',
  },
} satisfies Record<string, SitePageMeta>;

export const webDevelopmentPages = {
  suikinku: createWebProject(
    'suikinku',
    'Suikinku',
    'Suikinku is the studio of a sound artist in Brussels: visual identity, a website to visit and give sound gardens, and the gardens themselves, composed to be explored with headphones on.',
  ),
  'alexia-momart': createWebProject(
    'alexia-momart',
    'Alexia Momart',
    'A website for Alexia Momart, an artist who paints and weaves threads into vibrant flat shapes, made in collaboration with Studio Abîme.',
  ),
  'vinciane-vinckenbosch': createWebProject(
    'vinciane-vinckenbosch',
    'Vinciane Vinckenbosch',
    'Vinciane Vinckenbosch is a multilingual website project for a violist, combining an elegant public showcase with a Sanity administration studio for content, media, agenda, translations, and press documents.',
  ),
  bloomere: createWebProject(
    'bloomere',
    'Bloomere',
    'Bloomere is the redesign of an online shop for a New York brand of organic cotton nap mats: each print is one tap away from the others, a name can be embroidered right on the product page, and the founder runs the shop on her own.',
  ),
  'le-campus': createWebProject(
    'le-campus',
    'Le Campus',
    'Le Campus is a registration and invoicing platform for a physiotherapy training centre in Luxembourg: each online registration takes the payment, issues an invoice at the right VAT rate and counts the seats, and the founder runs it on her own.',
  ),
  'studio-abime': createWebProject(
    'studio-abime',
    'Studio Abîme',
    'Studio Abîme is the showcase site, portfolio and shop of a Brussels communication lab, designed as a printed archive you leaf through and built with Astro, Vue islands, Sanity and Shopify.',
  ),
  'goa-b2b': createWebProject(
    'goa-b2b',
    'GOA B2B',
    'GOA B2B is a B2B ordering platform for an artisanal kombucha brewery, connected to the Easybeer ERP: professional customers order at their own prices and each order is created automatically in the ERP, with a modern admin dashboard replacing a Jotform and manual re-entry.',
  ),
  'goa-kombucha-flow': createWebProject(
    'goa-kombucha-flow',
    'Goa Kombucha Flow',
    'Goa Kombucha Flow is a mobile-first production platform that migrates operational spreadsheets into a phone-friendly web app for recipe management, batch tracking, stock, deliveries, lot history, and PDF exports.',
  ),
  'professional-platform': createWebProject(
    'professional-platform',
    'Multi-Role Client Collaboration Platform',
    'A bilingual web platform that brings clients, professionals and their teams into the same project: conversations, appointments, deliverables, documents and payments.',
  ),
  'alyssa-coleman-back-of-house': createWebProject(
    'alyssa-coleman-back-of-house',
    'Alyssa Coleman - Back of House',
    'Alyssa Coleman - Back of House is a conversion-focused web design and development case study built in Showit with custom code, editorial storytelling, and personality-led UX structure.',
  ),
  'the-perfect-hamburger': createWebProject('the-perfect-hamburger', 'The Perfect Hamburger'),
  didacmania: createWebProject('didacmania', 'Didacmania'),
  creyda: createWebProject('creyda', 'Creyda Yoga'),
  'la-petite-serre-urbaine': createWebProject('la-petite-serre-urbaine', 'La Petite Serre Urbaine'),
  'academie-cle-do-re': createWebProject('academie-cle-do-re', 'Académie Clé Do Ré'),
  'tranche-de-cake': createWebProject('tranche-de-cake', 'Tranche de CaKe'),
  'boda-marta-y-pedro': createWebProject('boda-marta-y-pedro', 'Marta & Pedro wedding'),
  'louis-cattiaux': createWebProject('louis-cattiaux', 'Louis Cattiaux'),
  bellelachaise: createWebProject('bellelachaise', 'Bellelachaise'),
  'boda-carmen-nestor': createWebProject('boda-carmen-nestor', 'Carmen & Néstor wedding'),
  'boda-lis-pavlos': createWebProject('boda-lis-pavlos', 'Lis & Pavlos wedding'),
  'canpruna-accomodation': createWebProject('canpruna-accomodation', 'Can Pruna'),
  'mark-conlan': createWebProject('mark-conlan', 'Mark Conlan'),
  'essential-dresses': createWebProject(
    'essential-dresses',
    'Essential Dresses',
    'Essential Dresses is a web design and Shopify development case study for a Belgian bridal and guest dress house, where every dress can be bought or rented and pages guide clients to a showroom appointment.',
  ),
  'private-event-operations-dashboard-wedding-edition': createWebProject(
    'private-event-operations-dashboard-wedding-edition',
    'Private event operations dashboard (Wedding Edition)',
    'A private wedding invitation SPA paired with a full operations back office (RSVP, seating plan exports, timeline, budget, email tooling, RBAC, and AI assistant) plus a super-admin area for onboarding and permissions.',
  ),
  averys: createWebProject(
    'averys',
    'Averys',
    'Averys is an editorial web design and front-end development case study shaped through art direction, logo design, immersive motion, and refined UX/UI composition.',
  ),
} satisfies Record<string, SitePageMeta>;

export const brandingPages = {
  'trio-linaris': createBrandingProject(
    'trio-linaris',
    'Trio Linaris',
    'Trio Linaris is a branding and editorial design case study centered on art direction, typographic rhythm, and a refined presentation dossier for a classical music ensemble.',
  ),
  bellelachaise: createBrandingProject('bellelachaise', 'Bellelachaise'),
  'elinor-kinesiologie': createBrandingProject('elinor-kinesiologie', 'Elinor Kinesiology'),
  'canpruna-accomodation': createBrandingProject('canpruna-accomodation', 'Can Pruna'),
  flou: createBrandingProject('flou', 'Flou'),
  baud: createBrandingProject('baud', 'Baud Architectes'),
} satisfies Record<string, SitePageMeta>;

export const PRERENDER_ROUTES = [
  standalonePages.home.path,
  standalonePages.services.path,
  standalonePages.contact.path,
  standalonePages.legalNotice.path,
  standalonePages.termsOfService.path,
  standalonePages.privacyPolicy.path,
  standalonePages.cv.path,
  ...(IS_2026_INSPO_ENABLED ? [standalonePages.inspo2026.path] : []),
  standalonePages.work.path,
  ...Object.values(webDevelopmentPages).map((page) => page.path),
  ...Object.values(brandingPages).map((page) => page.path),
];

export const SITE_DEFAULTS = {
  siteUrl: 'https://isaure-lohest.com',
  // JPEG 1200×630 (web-safe) : l'AVIF n'est pas rendu par les scrapers sociaux (Facebook,
  // LinkedIn).
  defaultOgImage: 'https://isaure-lohest.com/assets/media/common/images/og-share-home-v2.jpg',
  defaultOgImageAlt: 'Isaure Lohest portfolio homepage: a hand-drawn blue river carrying the site links',
  defaultRobots: 'index, follow, max-image-preview:large',
};
