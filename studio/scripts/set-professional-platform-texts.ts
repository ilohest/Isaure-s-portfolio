/**
 * Met à jour la page « professional-platform » dans Sanity, en français et en anglais :
 * en-tête, secteur, services, sections, images et couverture.
 * Le même contenu alimente `pageTexts` (titre et description de la page, et textes français du composant de secours) :
 * les textes anglais doivent rester identiques à ceux de src/components/web-dev/ProfessionalPlatformProject.astro.
 * Attention : les sections sont remplacées, les retouches faites dans le Studio seraient perdues.
 * Écrire dans Sanity déclenche la mise en ligne automatique (docs/deploiement-auto-sanity.md) : pousser le code avant.
 *
 *   cd studio
 *   npx sanity exec scripts/set-professional-platform-texts.ts --with-user-token -- --dry --images ~/Downloads
 *   npx sanity exec scripts/set-professional-platform-texts.ts --with-user-token -- --images ~/Downloads
 */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { getCliClient } from 'sanity/cli';

const args = process.argv.slice(2);
const dry = args.includes('--dry');
const imagesDir = args[args.indexOf('--images') + 1];
if (!args.includes('--images') || !imagesDir) throw new Error('Dossier des images manquant : --images <dossier>');
const client = getCliClient({ apiVersion: '2025-01-01' });
const SLUG = 'professional-platform';

type Lang = 'fr' | 'en';
type T = Record<Lang, string>;

const TITLE: T = { fr: 'Plateforme collaborative multi-rôles', en: 'Multi-Role Client Collaboration Platform' };
const BUSINESS: T = { fr: 'Plateforme web multi-rôles', en: 'Multi-role web platform' };
const OVERVIEW: T = {
  fr: 'J’ai conçu et développé une plateforme qui réunit clients, professionnels et équipes autour d’un même dossier, avec pour chaque rôle un niveau d’information et de contrôle différent.',
  en: 'I designed and developed a platform that brings clients, professionals and their teams into the same project while giving each role a different level of information and control.',
};
// description de la page (balise meta, partages) : la version anglaise est aussi dans site-pages.ts
const DESCRIPTION: T = {
  fr: 'Une plateforme web bilingue qui réunit clients, professionnels et équipes autour d’un même dossier : échanges, rendez-vous, livrables, documents et paiements.',
  en: 'A bilingual web platform that brings clients, professionals and their teams into the same project: conversations, appointments, deliverables, documents and payments.',
};
const SECTOR = { _id: 'sector-professional-services', _type: 'sector', title: 'Services professionnels', titleEn: 'Professional services', sortTitle: 'services professionnels' };
const SERVICES = [
  'service-product-design-technical-architecture',
  'service-ux-ui-design',
  'service-front-end-development',
  'service-back-end-api-development',
];

const IMAGES: { file: string; caption: T }[] = [
  {
    file: '1 Dashboard (cover)@1x.png',
    caption: {
      fr: 'Tableau de bord : ce qui demande de l’attention, depuis quand, et la prochaine échéance.',
      en: 'Dashboard: what needs attention, for how long, and the next deadline.',
    },
  },
  {
    file: '2 Case thread@1x.png',
    caption: {
      fr: 'Fil d’activité : messages, documents, événements et paiements dans une chronologie qui respecte les permissions.',
      en: 'Activity thread: messages, documents, events and payments in one permission-aware timeline.',
    },
  },
  {
    file: '3 Calendar@1x.png',
    caption: {
      fr: 'Planification : rendez-vous et échéances, reliés aux disponibilités et aux congés.',
      en: 'Scheduling: appointments and deadlines, connected to availability and time off.',
    },
  },
  {
    file: '4 Interface details@1x.png',
    caption: {
      fr: 'Détails d’interface : demandes, documents attendus et paiements.',
      en: 'Interface details: requests, expected documents and payments.',
    },
  },
];

type Section = { heading: T; body: T[] } | 'images';
const SECTIONS: Section[] = [
  {
    heading: { fr: 'Contexte du projet', en: 'Project context' },
    body: [
      {
        fr: 'J’ai dirigé l’équipe projet tout en participant concrètement à la conception des flux métier, à l’UX/UI et au développement full-stack de la plateforme, y compris les expériences par rôle, la gestion des documents confidentiels, les mises à jour en temps réel et la planification.',
        en: 'I led the project team while contributing hands-on to the design of the business workflows, the UX/UI and the full-stack development of the platform, including role-based experiences, confidential document handling, real-time updates and scheduling.',
      },
      {
        fr: 'La plateforme rassemble échanges, rendez-vous, livrables, documents et paiements. Ces activités sont étroitement liées, mais elles ne sont pas vues ni traitées de la même façon par chaque intervenant.',
        en: 'The platform brings together conversations, appointments, deliverables, documents and payments. These activities are closely connected, but they are not viewed or handled in the same way by everyone involved.',
      },
      {
        fr: 'J’ai fait du dossier l’unité centrale d’organisation. Conversations, dates, documents, actions financières et travail professionnel s’y rattachent, tandis que les permissions déterminent ce que chacun peut voir et faire.',
        en: 'I used the project as the central organising unit. Conversations, dates, documents, financial actions and professional work all connect back to it, while permissions determine what each person can see and do.',
      },
    ],
  },
  {
    heading: { fr: 'Ce que j’ai fait', en: 'What I did' },
    body: [
      {
        fr: 'J’aime partir des personnes plutôt que des écrans : comprendre comment chaque rôle travaille au quotidien, avec ses propres mots, et en faire des parcours clairs avant de dessiner la moindre interface.',
        en: 'I like to start from the people rather than the screens: understanding how each role works day to day, in their own words, and turning that into clear workflows before drawing any interface.',
      },
      {
        fr: 'J’ai participé à la conception de ces parcours et de l’UX/UI, puis construit le produit de bout en bout : interface, API, base de données, temps réel, notifications par e-mail et documents PDF générés.',
        en: 'I took part in the design of those workflows and of the UX/UI, then built the product end to end: interface, API, database, real-time layer, e-mail notifications and generated PDF documents.',
      },
      {
        fr: 'La plateforme est bilingue : chaque libellé, message et notification devait donc convenir à des publics différents dès le premier jour.',
        en: 'The platform is bilingual, so every label, message and notification had to work for different audiences from day one.',
      },
    ],
  },
  {
    heading: { fr: 'Ce que la plateforme permet', en: 'What the platform does' },
    body: [
      {
        fr: 'Côté professionnel : voir ses actions prioritaires, demander des documents, confier une tâche à un collègue, gérer ses disponibilités et suivre ses paiements.',
        en: 'For professionals: see priority actions, request documents, hand a task to a colleague, manage availability and track payments.',
      },
      {
        fr: 'Côté client : échanger, déposer ses documents, valider un livrable ou demander une modification.',
        en: 'For clients: exchange messages, upload documents, approve a deliverable or ask for changes.',
      },
    ],
  },
  {
    heading: { fr: 'Choix de conception clés', en: 'Selected design decisions' },
    body: [
      {
        fr: 'Un dossier, plusieurs vues : j’ai structuré le produit autour d’un dossier partagé, puis adapté ses informations et ses actions à chaque rôle et niveau de permission.',
        en: 'One project, several views: I structured the product around a shared project, then adapted its information and actions to each role and permission level.',
      },
      {
        fr: 'Le langage courant d’abord : la demande démarre avec les mots de l’utilisateur, sans exiger de vocabulaire technique.',
        en: 'Plain language first: Each request starts in the user’s own words, with no technical vocabulary required.',
      },
      {
        fr: 'Des prochaines étapes visibles : statuts, échéances et actions en attente rendent les processus longs plus lisibles, sans en gommer la complexité.',
        en: 'Visible next steps: Statuses, deadlines and pending actions make long processes easier to scan without flattening their complexity.',
      },
      {
        fr: 'Une collaboration cadrée : la délégation est rattachée à une tâche précise, ce qui préserve à la fois la confidentialité et la traçabilité.',
        en: 'Scoped collaboration: Delegation is attached to a specific task, preserving both confidentiality and traceability.',
      },
    ],
  },
  {
    heading: { fr: 'Galerie', en: 'Gallery' },
    body: [
      {
        fr: 'Écrans recréés avec des données fictives, pour préserver la confidentialité du client.',
        en: 'Screens recreated with fictional data to protect client confidentiality.',
      },
    ],
  },
  'images',
  {
    heading: { fr: 'Derrière les écrans', en: 'Behind the screens' },
    body: [
      {
        fr: 'Un produit comme celui-ci manipule des documents sensibles et de l’argent : une grande partie du travail se joue là où les utilisateurs ne regardent jamais. Qui peut ouvrir quoi, ce qui se passe quand deux personnes agissent au même instant, et comment le système se rétablit quand quelque chose échoue.',
        en: 'A product like this holds sensitive documents and money, so a large part of the work happens where users never look: who can open what, what happens when two people act at the same moment, and how the system recovers when something fails.',
      },
      {
        fr: 'Après la première version, j’ai mené une campagne de renforcement systématique : des dizaines de tours d’audit écrits sur les règles d’accès, l’intégrité des données, la concurrence, la validation des entrées, la gestion des fichiers et la supervision. Chaque tour se terminait par des constats documentés, des corrections et des tests automatisés, pour que la personne suivante comprenne non seulement comment les choses fonctionnent, mais pourquoi.',
        en: 'After the first version, I ran a systematic hardening campaign: dozens of written audit rounds covering access rules, data integrity, concurrency, input validation, file handling and monitoring. Each round ended with documented findings, fixes and automated tests, so the next person can see not only how things work but why.',
      },
    ],
  },
  {
    heading: { fr: 'Approche technique', en: 'Technical approach' },
    body: [
      {
        fr: 'Interface du produit : Vue 3, TypeScript, Pinia, PrimeVue, Vue I18n, FullCalendar et Socket.IO.',
        en: 'Product interface: Vue 3, TypeScript, Pinia, PrimeVue, Vue I18n, FullCalendar and Socket.IO.',
      },
      {
        fr: 'Architecture applicative : Node.js, Express, TypeScript, PostgreSQL, Drizzle, Firebase Auth et Storage, et des règles métier partagées entre le front-end et le back-end.',
        en: 'Application architecture: Node.js, Express, TypeScript, PostgreSQL, Drizzle, Firebase Auth & Storage and shared domain rules used by the frontend and backend.',
      },
      {
        fr: 'Sécurité et fiabilité : contrôle d’accès au niveau du dossier, validation à l’exécution, parcours MFA, validation des fichiers, analyse antivirus, supervision et tests automatisés.',
        en: 'Security & reliability: Project-level access control, runtime validation, MFA flows, file validation, antivirus scanning, monitoring and automated tests.',
      },
      {
        fr: 'Flux métier : états structurés, règles de planification, mises à jour en temps réel et documents générés accompagnent les dossiers au fil de leur avancement.',
        en: 'Business workflows: Structured states, scheduling rules, real-time updates and generated documents support projects as they progress over time.',
      },
    ],
  },
  {
    heading: { fr: 'Travailler ensemble', en: 'Working together' },
    body: [
      {
        fr: 'Je ne connaissais pas le métier de mon client. J’ai dû en apprendre les concepts, le vocabulaire et la façon dont ses professionnels travaillent vraiment, et je l’ai trouvé passionnant : plonger dans un nouveau monde est l’une des choses que j’aime le plus dans mon travail.',
        en: 'I did not know my client’s profession. I had to learn its concepts, its vocabulary and the way its professionals really work, and I found it fascinating: diving into a new world is one of the things I enjoy most about my job.',
      },
      {
        fr: 'Je suis convaincue qu’observer et comprendre viennent avant de concevoir. Des interfaces et des flux métier n’apportent une vraie valeur que s’ils reposent sur une compréhension réelle du terrain : je pose des questions, j’écoute et j’apprends jusqu’à ce que la logique du travail me soit claire.',
        en: 'I am convinced that observing and understanding come before designing. Interfaces and business workflows only bring real value when they rest on a genuine grasp of the field, so I ask questions, listen and keep learning until the logic of the work is clear to me.',
      },
      {
        fr: 'J’explique mes choix techniques avec des mots simples, je consigne les décisions et je laisse un projet documenté (installation, déploiement, maintenance) pour qu’une équipe puisse le reprendre sans moi.',
        en: 'I explain my technical choices in plain words, write decisions down, and leave a project documented (set-up, deployment, maintenance) so a team can pick it up without me.',
      },
      {
        fr: 'Si vous construisez une plateforme pour un domaine qui a ses propres règles, plusieurs types d’utilisateurs ou beaucoup de complexité invisible, j’aimerais en entendre parler.',
        en: 'If you are building a platform for a field with its own rules, several kinds of users or a lot of invisible complexity, I would love to hear about it.',
      },
    ],
  },
];

// même clé que src/lib/project-copy.ts
const keyOf = (s: string) => createHash('md5').update(s.replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12);

const main = async () => {
  const docs = await client.fetch<{ _id: string; language: Lang }[]>('*[_type == "project" && slug.current == $slug]{ _id, language }', { slug: SLUG });
  for (const lang of ['fr', 'en']) if (!docs.some((d) => d.language === lang)) throw new Error(`Projet introuvable en ${lang} : ${SLUG}`);
  const found = await client.fetch<string[]>('*[_id in $ids]._id', { ids: SERVICES });
  const missing = SERVICES.filter((id) => !found.includes(id));
  if (missing.length) throw new Error(`Services introuvables : ${missing.join(', ')}`);
  const files = IMAGES.map((i) => resolve(imagesDir, i.file));
  const absent = files.filter((f) => !existsSync(f));
  if (absent.length) throw new Error(`Images introuvables : ${absent.join(', ')}`);

  const pairs: T[] = [TITLE, BUSINESS, OVERVIEW, DESCRIPTION, ...IMAGES.map((i) => i.caption), ...SECTIONS.flatMap((s) => (s === 'images' ? [] : [s.heading, ...s.body]))];
  const pageTexts = pairs.map((p) => ({ _type: 'object', _key: keyOf(p.en), text: p.fr }));
  console.log(`${docs.map((d) => d._id).join(', ')} : ${SECTIONS.length} sections, ${SERVICES.length} services, ${files.length} images, ${pageTexts.length} textes`);
  if (dry) return;

  const assets: { _id: string; url: string }[] = [];
  for (const f of files) assets.push(await client.assets.upload('image', createReadStream(f), { filename: f.split('/').pop() }));
  const image = (i: number) => ({ _type: 'image', asset: { _type: 'reference', _ref: assets[i]._id } });

  const sections = (lang: Lang) =>
    SECTIONS.map((s, i) =>
      s === 'images'
        ? { _key: `s${i}`, _type: 'imagesSection', layout: 'grid', images: IMAGES.map((im, k) => ({ _key: `i${k}`, _type: 'figure', image: image(k), caption: im.caption[lang] })) }
        : {
            _key: `s${i}`,
            _type: 'textSection',
            heading: s.heading[lang],
            body: s.body.map((t, k) => ({ _key: `b${k}`, _type: 'block', style: 'normal', markDefs: [], children: [{ _key: 'c0', _type: 'span', marks: [], text: t[lang] }] })),
          },
    );

  const tx = client.transaction().createIfNotExists(SECTOR);
  for (const d of docs)
    tx.patch(d._id, (p) =>
      p.set({
        title: TITLE[d.language],
        business: BUSINESS[d.language],
        overview: OVERVIEW[d.language],
        sector: { _type: 'reference', _ref: SECTOR._id },
        services: SERVICES.map((id, i) => ({ _key: `sv${i}`, _type: 'reference', _ref: id, _weak: true })),
        cover: image(0),
        sections: sections(d.language),
        ...(d.language === 'fr' ? { pageTexts } : {}),
      }),
    );
  await tx.commit();
  console.log('✓ page mise à jour');
  assets.forEach((a) => console.log(a.url));
};
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
