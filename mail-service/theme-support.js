// Support du thème Shopify « Socle » : le formulaire de
// https://socle.isaure-lohest.com/docs/support.html poste sur /api/contact
// avec source = 'socle-theme'. Mêmes envois que le contact du portfolio
// (un mail pour Isaure, un accusé de réception), avec leurs propres textes.

export const SOCLE_SOURCE = 'socle-theme';
const SUPPORT_PAGE = 'https://socle.isaure-lohest.com/docs/support.html';

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export const isSocleSupport = (body) => body?.source === SOCLE_SOURCE;

// Un formulaire envoyé sans JavaScript arrive en urlencoded : on le renvoie
// sur la page, qui affiche le résultat d'après l'ancre.
export const supportRedirect = (ok) => `${SUPPORT_PAGE}#${ok ? 'sent' : 'not-sent'}`;

// Les fichiers joints : trois au plus, 8 Mo en tout, des images, des vidéos ou
// des PDF. Rend null dès que quelque chose sort de là. Ils ne partent qu'à
// Isaure, jamais dans l'accusé de réception.
const FICHIERS_MAX = 3;
const OCTETS_MAX = 8 * 1024 * 1024;
const TYPES = /\.(png|jpe?g|gif|webp|heic|pdf|mp4|mov)$/i;

export const socleAttachments = (liste) => {
  if (liste === undefined) return [];
  if (!Array.isArray(liste) || liste.length > FICHIERS_MAX) return null;
  let total = 0;
  const pieces = [];
  for (const f of liste) {
    const filename = String(f?.name ?? '').replace(/[^\p{L}\p{N} ._()-]/gu, '_').slice(-120);
    const brut = f?.content;
    if (!TYPES.test(filename) || typeof brut !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(brut)) return null;
    const content = Buffer.from(brut, 'base64');
    total += content.length;
    if (total > OCTETS_MAX) return null;
    pieces.push({ filename, content });
  }
  return pieces;
};

export const buildSocleMails = (body, { esc, wrap, renderSignature, ink, accent, from }) => {
  const name = clip(body.name, 120);
  const email = clip(body.email, 200);
  const storeUrl = clip(body.store_url, 300);
  const themeVersion = clip(body.theme_version, 40);
  const topic = clip(body.topic, 80);
  const description = clip(body.description, 8000);

  const rows = [
    ['Name', esc(name) || '—'],
    ['Email', `<a href="mailto:${esc(email)}" style="color:${accent};">${esc(email)}</a>`],
    ['Store', esc(storeUrl) || '—'],
    ['Version', esc(themeVersion) || '—'],
    ['Topic', esc(topic) || '—'],
  ]
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;width:100px;color:#888;font-size:12px;text-transform:uppercase;letter-spacing:0.05em;">${k}</td><td style="padding:6px 0;">${v}</td></tr>`,
    )
    .join('');

  const owner = {
    from: `"Socle support" <${from}>`,
    replyTo: email,
    subject: `[Socle support] ${topic || 'Request'} — ${name || email}`,
    text: `Name: ${name}\nEmail: ${email}\nStore: ${storeUrl}\nVersion: ${themeVersion}\nTopic: ${topic}\n\n${description}`,
    html: wrap(`
  <p style="margin:0 0 20px;font-size:16px;font-weight:600;">Socle support request</p>
  <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;font-size:14px;border-collapse:collapse;margin-bottom:20px;">${rows}</table>
  <div style="border-top:1px solid #e0e0e0;padding-top:16px;white-space:pre-wrap;">${esc(description) || '—'}</div>
`),
  };

  const hello = `Hello${name ? ` ${name}` : ''},`;
  const confirmation = {
    from: `"Isaure Lohest" <${from}>`,
    to: email,
    subject: 'We received your Socle support request',
    text: `${hello}\n\nThank you for writing. We received your request about the Socle theme and will reply within two business days, Monday to Friday, Central European Time.\n\nIf you think of anything to add, such as screenshots or the steps that lead to the problem, reply to this email.\n\nIsaure Lohest\nSocle theme support\nhello@isaure-lohest.com`,
    html: wrap(`
  <p style="margin:0 0 16px;">${esc(hello)}</p>
  <p style="margin:0 0 16px;">Thank you for writing. We received your request about the Socle theme and will reply within two business days, Monday to Friday, Central European Time.</p>
  <p style="margin:0 0 24px;">If you think of anything to add, such as screenshots or the steps that lead to the problem, reply to this email.</p>
  <p style="margin:0 0 24px;">
    <a href="https://socle.isaure-lohest.com/docs/" style="display:inline-block;padding:10px 18px;border:1px solid ${ink};color:${ink};text-decoration:none;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">
      Read the documentation
    </a>
  </p>
  ${renderSignature('')}
`),
  };

  return { owner, confirmation };
};
