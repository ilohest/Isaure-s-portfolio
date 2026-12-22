import type { APIRoute } from 'astro';
import { SITE_DEFAULTS } from '../../site-pages';
import { getDict, localeUrl } from '../i18n';
import { getProjects, summaryFor, titleFor } from '../lib/projects';
import type { WorkProject } from '../lib/projects';
import { getProjectStaticPaths } from '../lib/project-routes';
import { isComingSoon } from '../lib/sanity';

// Généré à chaque build : seuls les projets réellement en ligne y figurent.
export const GET: APIRoute = async ({ site }) => {
  const siteUrl = (site?.href ?? SITE_DEFAULTS.siteUrl).replace(/\/$/, '');
  const d = getDict('fr');
  const url = (path: string, lang: 'fr' | 'en' = 'fr') => localeUrl(siteUrl, path, lang);
  const oneLine = (t: string) => t.replace(/\s+/g, ' ').trim();

  const online = new Set((await getProjectStaticPaths()).map((p) => p.props.page.path));
  const projects: WorkProject[] = [];
  for (const p of await getProjects()) {
    if (online.has(p.href) && !(await isComingSoon(p.slug))) projects.push(p);
  }
  const list = (kind: 'web' | 'branding') =>
    projects
      .filter((p) => p.kind === kind)
      .map((p) => {
        const summary = oneLine(summaryFor(p, 'fr'));
        return `- [${titleFor(p, 'fr')}](${url(p.href)})${summary ? `: ${summary}` : ''}`;
      });

  const body = [
    '# Isaure Lohest',
    '',
    `> ${oneLine(d.footer.bio.replace(/\*\*/g, ''))}`,
    '',
    `Site en français, version anglaise : ${url('/', 'en')}`,
    '',
    '## Pages',
    `- [Services](${url('/services')}): ${oneLine(d.services.description)}`,
    `- [Projets](${url('/work')}): ${oneLine(d.work.description)}`,
    `- [Méthode](${url('/process')}): ${oneLine(d.process.description)}`,
    `- [À propos](${url('/about')}): ${oneLine(d.about.description)}`,
    `- [FAQ](${url('/faq')}): ${oneLine(d.faq.description)}`,
    `- [Contact](${url('/contact')}): hello@isaure-lohest.com`,
    '',
    '## Projets web',
    ...list('web'),
    '',
    '## Identités de marque',
    ...list('branding'),
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
