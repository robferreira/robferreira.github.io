#!/usr/bin/env node
/**
 * Generates every static HTML page of the RF Ecosystem (shared <head>, CSP, header and footer),
 * plus sitemap.xml. Output is committed so GitHub Pages keeps serving the repository as-is.
 *
 *   node scripts/build-pages.mjs          write files
 *   node scripts/build-pages.mjs --check  fail if any generated file is outdated
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, NAV_PRIMARY, NAV_MORE_VISIBLE, SITE } from '../js/rf/core/site.js';
import coreStrings from '../js/rf/i18n/core.js';
import { icon } from '../js/rf/core/icons.js';
import { illustrationMarkup, resolveCover } from '../js/rf/components/setup-illustrations.js';
import { ageOn } from '../js/rf/lib/dates.js';
import { exploreCards } from '../js/rf/home/explore-cards.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const pt = coreStrings.pt;

const readJson = (name) => JSON.parse(readFileSync(join(ROOT, 'data', `${name}.json`), 'utf8'));
const profile = readJson('profile');
const tools = readJson('tools');
const projects = readJson('projects');
const setupData = readJson('setup');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const tr = (key) => key.split('.').reduce((n, k) => (n == null ? undefined : n[k]), pt) ?? key;
const pick = (v) => (v && typeof v === 'object' ? v.pt ?? v.en : v) ?? '';

const THEME_SCRIPT = "(function(){var d=document.documentElement;try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}d.dataset.theme=t;var l=localStorage.getItem('lang');if(l==='en'){d.lang='en-US'}}catch(e){d.dataset.theme='dark'}})();";
const THEME_HASH = createHash('sha256').update(THEME_SCRIPT).digest('base64');

const CSP = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${THEME_HASH}' 'wasm-unsafe-eval' https://cdn.jsdelivr.net https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "connect-src 'self' https://formspree.io https://cdn.jsdelivr.net https://huggingface.co https://*.huggingface.co https://*.hf.co https://raw.githubusercontent.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com",
  "worker-src 'self' blob:",
  "frame-src https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self' https://formspree.io",
  "manifest-src 'self'",
  'upgrade-insecure-requests'
].join('; ');

const FONTS = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap';

function socialLinks() {
  return profile.links.map((l) => `<li><a class="icon-btn" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer me" aria-label="${esc(l.label)}" title="${esc(l.label)}">${icon(l.icon)}</a></li>`).join('');
}

function header(section) {
  const primary = NAV_PRIMARY.map((item) => {
    const current = item.id === section ? ' aria-current="page"' : '';
    return `<li><a class="nav-link" href="${item.href}"${current} data-i18n="${item.key}">${esc(tr(item.key))}</a></li>`;
  }).join('\n          ');
  const moreCurrent = NAV_MORE_VISIBLE.some((m) => m.id === section);
  const more = NAV_MORE_VISIBLE.map((item) => {
    const current = item.id === section ? ' aria-current="page"' : '';
    return `<li><a href="${item.href}"${current}><strong data-i18n="${item.key}">${esc(tr(item.key))}</strong><span data-i18n="${item.descKey}">${esc(tr(item.descKey))}</span></a></li>`;
  }).join('\n              ');

  return `<a class="skip-link" href="#main" data-i18n="nav.skip">${esc(tr('nav.skip'))}</a>
  <header class="site-header">
    <div class="container">
      <a class="brand" href="/" aria-label="Robinson Ferreira — ${esc(tr('nav.home'))}">
        <img src="/images/logo-rf-72.png" width="36" height="36" alt="">
      </a>
      <nav id="site-nav" class="nav" aria-label="${esc(tr('nav.menu'))}">
        <ul class="nav-list">
          <li><a class="icon-btn nav-home" href="/" aria-label="${esc(tr('nav.home'))}" data-i18n-attr="aria-label:nav.home;title:nav.home" title="${esc(tr('nav.home'))}"${section === 'home' ? ' aria-current="page"' : ''}>${icon('home')}<span class="sr-only" data-i18n="nav.home">${esc(tr('nav.home'))}</span></a></li>
          ${primary}
          <li class="nav-more">
            <button type="button" class="nav-link" aria-expanded="false" aria-controls="nav-more-menu"${moreCurrent ? ' data-current="true"' : ''}><span data-i18n="nav.more">${esc(tr('nav.more'))}</span>${icon('chevronDown')}</button>
            <ul id="nav-more-menu" class="nav-menu" hidden>
              ${more}
            </ul>
          </li>
        </ul>
      </nav>
      <div class="header-actions">
        <button type="button" class="icon-btn" data-action="palette" aria-label="${esc(tr('nav.searchAria'))}" data-i18n-attr="aria-label:nav.searchAria;title:nav.searchAria" title="${esc(tr('nav.searchAria'))}">${icon('search')}</button>
        <button type="button" class="icon-btn" data-action="terminal" aria-label="${esc(tr('palette.openTerminal'))}" data-i18n-attr="aria-label:palette.openTerminal;title:palette.openTerminal" title="${esc(tr('palette.openTerminal'))}">${icon('terminal')}</button>
        <button type="button" class="icon-btn lang-btn" data-action="lang" aria-label="${esc(tr('nav.langToggle'))}" data-i18n-attr="aria-label:nav.langToggle;title:nav.langToggle" title="${esc(tr('nav.langToggle'))}"><span data-i18n="nav.langShort">${esc(tr('nav.langShort'))}</span></button>
        <button type="button" class="icon-btn" data-action="theme" aria-label="${esc(tr('nav.themeToggle'))}" data-i18n-attr="aria-label:nav.themeToggle;title:nav.themeToggle" title="${esc(tr('nav.themeToggle'))}" aria-pressed="false">${icon('sun', { className: 'icon-sun' })}${icon('moon', { className: 'icon-moon' })}</button>
        <button type="button" class="icon-btn nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="${esc(tr('nav.openMenu'))}">${icon('menu')}</button>
      </div>
    </div>
  </header>`;
}

function footer() {
  const link = (href, key, label) => `<li><a href="${href}"${key ? ` data-i18n="${key}"` : ''}>${esc(label ?? tr(key))}</a></li>`;
  return `<footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="stack-sm">
          <a class="brand" href="/"><img src="/images/logo-rf-72.png" width="36" height="36" alt=""><span class="brand-name">Robinson Ferreira</span></a>
          <p data-i18n="footer.tagline">${esc(tr('footer.tagline'))}</p>
        </div>
        <div>
          <h2 data-i18n="footer.explore">${esc(tr('footer.explore'))}</h2>
          <ul>
            ${link('/career/', 'nav.career')}
            ${link('/projects/', 'nav.projects')}
            ${link('/blog/', 'nav.blog')}
            ${link('/now/', 'nav.now')}
            ${link('/resume/', 'nav.resume')}
          </ul>
        </div>
        <div>
          <h2 data-i18n="footer.labs">${esc(tr('footer.labs'))}</h2>
          <ul>
            ${link('/labs/', 'nav.labs')}
            ${link('/labs/ai/', 'nav.ai')}
            ${link('/assistant/', 'nav.assistant')}
            ${link('/architecture/', 'nav.architecture')}
            ${link('/graph/', 'nav.graph')}
            ${link('/terminal/', 'nav.terminal')}
          </ul>
        </div>
        <div>
          <h2 data-i18n="footer.site">${esc(tr('footer.site'))}</h2>
          <ul>
            ${link('/changelog/', 'nav.changelog')}
            ${link('/status/', 'nav.status')}
            ${link(`https://github.com/${SITE.repo}`, 'footer.source')}
            ${link(SITE.mediumFeed, 'footer.rss')}
          </ul>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© <span data-year>${new Date().getFullYear()}</span> Robinson Ferreira. <span data-i18n="footer.rights">${esc(tr('footer.rights'))}</span></span>
        <span data-i18n="footer.builtWith">${esc(tr('footer.builtWith'))}</span>
      </div>
    </div>
  </footer>`;
}

function head({ title, desc, path, css = [], titleKey, descKey, jsonLd, ogType = 'website', noindex = false, ogImage, ogWidth, ogHeight }) {
  const url = SITE.url + path;
  const imagePath = ogImage || SITE.ogImage;
  const imageUrl = imagePath.startsWith('http') ? imagePath : SITE.url + imagePath;
  const styles = ['tokens', 'base', 'layout', 'components'].map((n) => `/css/rf/${n}.css`)
    .concat(css.map((n) => `/css/rf/pages/${n}.css`))
    .map((href) => `  <link rel="stylesheet" href="${href}">`).join('\n');
  const ld = jsonLd ? `\n  <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>` : '';
  return `<!DOCTYPE html>
<html lang="pt-BR" data-theme="dark"${titleKey ? ` data-title-key="${titleKey}"` : ''}${descKey ? ` data-desc-key="${descKey}"` : ''}>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta http-equiv="Content-Security-Policy" content="${CSP}">
  <meta name="referrer" content="strict-origin-when-cross-origin">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${url}">${noindex ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta name="theme-color" content="#0a0f1e">
  <meta name="color-scheme" content="dark light">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="Robinson Ferreira">
  <meta property="og:locale" content="pt_BR">
  <meta property="og:locale:alternate" content="en_US">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:width" content="${ogWidth || 1024}">
  <meta property="og:image:height" content="${ogHeight || 576}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${imageUrl}">
  <link rel="icon" type="image/png" sizes="192x192" href="/images/icon-192.png">
  <link rel="apple-touch-icon" href="/images/icon-192.png">
  <link rel="manifest" href="/manifest.webmanifest">
  <link rel="alternate" type="application/rss+xml" title="Robinson Ferreira — Medium" href="${SITE.mediumFeed}">
  <script>${THEME_SCRIPT}</script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${FONTS}">
${styles}${ld}
</head>`;
}

function document({ page, section, title, desc, body, script, scriptData = {}, css, titleKey, descKey, jsonLd, ogType, noindex, path, ogImage, ogWidth, ogHeight }) {
  const dataAttrs = Object.entries({ section, ...scriptData })
    .filter(([, v]) => v != null)
    .map(([k, v]) => ` data-${k}="${esc(v)}"`).join('');
  return `${head({ title, desc, path, css, titleKey, descKey, jsonLd, ogType, noindex, ogImage, ogWidth, ogHeight })}
<body data-page="${page}"${dataAttrs}>
  ${header(section || page)}
${body}
  ${footer()}
  <script type="module" src="/js/rf/pages/${script}.js"></script>
</body>
</html>
`;
}

function pageHero({ eyebrow, titleKey, title, descKey, desc, crumbs = [], beforeTitle = '', titleId = '', descId = '', heroClass = '', crumbId = '', logo = null }) {
  const bc = crumbs.length
    ? `<nav aria-label="Breadcrumb"><ol class="breadcrumbs">${crumbs.map((c, i) => {
        const id = !c.href && crumbId && i === crumbs.length - 1 ? ` id="${esc(crumbId)}"` : '';
        return c.href
          ? `<li><a href="${c.href}"${c.key ? ` data-i18n="${c.key}"` : ''}>${esc(c.key ? tr(c.key) : c.label)}</a></li>`
          : `<li${id} aria-current="page">${esc(c.label)}</li>`;
      }).join('')}</ol></nav>`
    : '';
  return `<section class="page-hero${heroClass ? ` ${heroClass}` : ''}">
      <div class="container">
        ${bc}
        ${beforeTitle}
        ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
        ${logo
          ? `<h1 class="has-logo"><img class="labs-logo" src="${esc(logo.src)}" width="${logo.width}" height="${logo.height}" alt="${esc(logo.alt || title)}"></h1>`
          : `<h1${titleId ? ` id="${esc(titleId)}"` : ''}${titleKey ? ` data-i18n="${titleKey}"` : ''}>${esc(title)}</h1>`}
        <p${descId ? ` id="${esc(descId)}"` : ''}${descKey ? ` data-i18n="${descKey}"` : ''}>${esc(desc)}</p>
        <div id="page-hero-extra"></div>
      </div>
    </section>`;
}

const career = readJson('career');
const currentJob = career.jobs.find((j) => !j.end);
const currentRole = currentJob?.roles.find((r) => !r.end);
const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: SITE.url,
  image: SITE.url + '/images/hero-profile.png',
  ...(currentRole ? { jobTitle: currentRole.title.pt } : {}),
  ...(currentJob ? { worksFor: { '@type': 'Organization', name: currentJob.company } } : {}),
  address: { '@type': 'PostalAddress', addressLocality: 'São Paulo', addressCountry: 'BR' },
  knowsAbout: ['Data Engineering', 'Big Data', 'Artificial Intelligence', 'Generative AI', 'Software Architecture'],
  sameAs: profile.links.map((l) => l.url).filter((u) => !u.includes('link.robinsonferreira'))
};

function exploreMarkup() {
  return exploreCards.map((card) => {
    const title = card.titleKey
      ? `<strong data-i18n="${card.titleKey}">${esc(card.title)}</strong>`
      : `<strong>${esc(card.title)}</strong>`;
    const body = `<span class="card-icon">${icon(card.icon)}</span>
          ${title}
          <span class="card-text" data-i18n="${card.textKey}">${esc(card.text)}</span>`;
    if (card.tag === 'button') {
      return `<button type="button" class="card card-interactive span-3 explore-card" data-action="${esc(card.action)}">
          ${body}
        </button>`;
    }
    return `<a class="card card-interactive span-3 explore-card" href="${esc(card.href)}">
          ${body}
        </a>`;
  }).join('\n        ');
}

function homeBody() {
  const tpl = readFileSync(join(ROOT, 'templates', 'home.html'), 'utf8');
  const age = ageOn(profile.birthDate);
  const replacements = {
    BIO: esc(pick(profile.bio).replace('{age}', age)),
    SOCIAL_LINKS: socialLinks(),
    ABOUT: profile.about.map((p) => `<p>${esc(pick(p))}</p>`).join('\n          '),
    PILLARS: profile.pillars.map((p) => `<article class="card pillar"><span class="card-icon">${icon(p.icon)}</span><h3 class="card-title">${esc(pick(p.title))}</h3><p class="card-text">${esc(pick(p.text))}</p></article>`).join(''),
    ICON_FOLDER: icon('folder'),
    ICON_LABS: icon('grid'),
    ICON_BOT: icon('bot'),
    ICON_ARROW: icon('arrowRight'),
    ICON_GITHUB: icon('github'),
    ICON_TERMINAL: icon('terminal'),
    ICON_COMMAND: icon('command'),
    ICON_NETWORK: icon('network'),
    ICON_CHEVRON: icon('chevronDown'),
    ICON_QR: icon('qr'),
    ICON_SEND: icon('send'),
    EXPLORE_CARDS: exploreMarkup()
  };
  return tpl.replace(/\{\{(\w+)\}\}/g, (m, key) => (key in replacements ? replacements[key] : m));
}

const outputs = new Map();

function emit(path, content) {
  const file = path.endsWith('.html') || path.endsWith('.xml') || path.endsWith('.txt') ? join(ROOT, path) : join(ROOT, path, 'index.html');
  outputs.set(file, content);
}

for (const p of PAGES) {
  const meta = pt.meta[p.meta];
  const isHome = p.id === 'home';
  const body = isHome
    ? homeBody()
    : `<main id="main" tabindex="-1">
    ${pageHero({
      titleKey: `meta.${p.meta}.title`,
      title: meta.title,
      descKey: `meta.${p.meta}.desc`,
      desc: meta.desc,
      logo: p.id === 'labs' ? { src: '/images/rf-labs-logo.png', width: 749, height: 298, alt: meta.title } : null
    })}
    <div class="container section-sm" id="app" aria-live="polite"></div>
  </main>`;
  emit(p.path, document({
    page: p.id,
    section: p.section,
    path: p.path,
    title: isHome ? meta.title : `${meta.title} · Robinson Ferreira`,
    desc: meta.desc,
    body,
    script: p.script,
    scriptData: p.data,
    css: p.css,
    titleKey: `meta.${p.meta}.title`,
    descKey: `meta.${p.meta}.desc`,
    jsonLd: isHome ? personLd : null
  }));
}

for (const tool of tools.tools.filter((x) => !x.external)) {
  const isAi = tool.path.startsWith('/labs/ai/');
  const crumbs = [
    { href: '/labs/', key: 'nav.labs' },
    ...(isAi ? [{ href: '/labs/ai/', key: 'nav.ai' }] : []),
    { label: tool.title.pt }
  ];
  const body = `<main id="main" tabindex="-1">
    ${pageHero({ title: tool.title.pt, desc: tool.description.pt, crumbs })}
    <div class="container section-sm" id="tool-root" data-tool="${tool.id}" aria-live="polite"><div class="tool-loading"><span class="spinner" aria-hidden="true"></span></div></div>
  </main>`;
  emit(tool.path, document({
    page: 'tool',
    path: tool.path,
    title: `${tool.title.pt} · RF Labs`,
    desc: tool.description.pt,
    body,
    script: 'tool',
    section: 'labs',
    scriptData: { tool: tool.id },
    css: ['tools'],
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: tool.title.en,
      description: tool.description.en,
      url: SITE.url + tool.path,
      applicationCategory: isAi ? 'EducationalApplication' : 'DeveloperApplication',
      operatingSystem: 'Any (web browser)',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      author: { '@type': 'Person', name: profile.name, url: SITE.url }
    }
  }));
}

function safePos(value, fallback) {
  return /^[\d.%a-z\s-]{1,40}$/i.test(String(value || '')) ? value : fallback;
}

function setupCategoryMain(category) {
  const title = pick(category.headline || category.title);
  const desc = pick(category.heroSubtitle) || pick(category.subtitle) || pick(category.description?.[0]);
  const crumbs = [
    { href: '/', key: 'nav.home' },
    { href: '/setup/', key: 'nav.setup' },
    { label: pick(category.title) }
  ];
  const app = '<div class="container section-sm" id="app" aria-live="polite"></div>';
  const kind = resolveCover(category);
  const illustrated = kind === 'illustration' || kind === 'gradient';
  if (!illustrated && kind !== 'photo' && kind !== 'collage') {
    return `<main id="main" tabindex="-1">
    ${pageHero({ title, desc, titleId: 'setup-title', descId: 'setup-subtitle', heroClass: 'setup-page-hero', crumbId: 'setup-crumb', crumbs })}
    ${app}
  </main>`;
  }
  const alt = pick(category.coverImageAlt) || title;
  const preview = !illustrated && category.enableImagePreview !== false;
  const position = safePos(category.coverImagePosition, 'center 56%');
  const mobile = safePos(category.coverImagePositionMobile, position);
  const overlay = ['editorial', 'soft', 'strong'].includes(category.heroOverlay) ? category.heroOverlay : 'editorial';
  const dims = `${category.coverWidth ? ` width="${category.coverWidth}"` : ''}${category.coverHeight ? ` height="${category.coverHeight}"` : ''}`;
  const shot = preview
    ? `<button type="button" class="setup-hero-shot" data-lightbox="${esc(category.coverImage)}" data-alt="${esc(alt)}" aria-label="Ampliar imagem: ${esc(alt)}">`
    : `<div class="${illustrated ? 'setup-hero-art' : 'setup-hero-shot'}">`;
  const img = kind === 'gradient'
    ? '<div class="setup-cover-gradient"></div>'
    : kind === 'illustration'
      ? illustrationMarkup(category.id)
      : `<img id="setup-cover-img" src="${esc(category.coverImage)}"${dims} alt="${esc(alt)}" fetchpriority="high" decoding="async">`;
  const visual = (kind === 'photo' || kind === 'collage') && category.coverImageMobile
    ? `<picture><source media="(max-width: 767px)" srcset="${esc(category.coverImageMobile)}">${img}</picture>`
    : img;
  const bc = `<nav aria-label="Breadcrumb"><ol class="breadcrumbs">${crumbs.map((c, i) => {
    const id = !c.href && i === crumbs.length - 1 ? ' id="setup-crumb"' : '';
    return c.href
      ? `<li><a href="${c.href}"${c.key ? ` data-i18n="${c.key}"` : ''}>${esc(c.key ? tr(c.key) : c.label)}</a></li>`
      : `<li${id} aria-current="page">${esc(c.label)}</li>`;
  }).join('')}</ol></nav>`;
  return `<main id="main" tabindex="-1">
    <section class="setup-bleed overlay-${overlay}${kind === 'gradient' ? ' is-gradient' : ''}${kind === 'illustration' ? ' is-illustration' : ''}" id="setup-cover" style="--setup-pos: ${esc(position)}; --setup-pos-mobile: ${esc(mobile)}" aria-labelledby="setup-title">
      <div class="setup-bleed-media">
        ${shot}${visual}${preview ? '</button>' : '</div>'}
      </div>
      <div class="container setup-bleed-grid">
        ${bc}
        <div class="setup-bleed-copy">
          <h1 id="setup-title">${esc(title)}</h1>
          <p id="setup-subtitle">${esc(desc)}</p>
        </div>
      </div>
      ${preview ? `<button type="button" class="setup-expand" data-lightbox="${esc(category.coverImage)}" data-alt="${esc(alt)}">${icon('maximize')}<span>Ampliar imagem</span></button>` : ''}
    </section>
    ${app}
  </main>`;
}

for (const category of (setupData.categories || []).filter((c) => c.status === 'published' && c.slug)) {
  const path = `/setup/${category.slug}/`;
  const title = pick(category.headline || category.title);
  const desc = pick(category.heroSubtitle) || pick(category.subtitle) || pick(category.description?.[0]);
  const gear = (category.equipment || []).filter((item) => item.published !== false);
  const socialImage = category.ogImage || category.coverImage || undefined;
  const body = setupCategoryMain(category);
  emit(path, document({
    page: 'setup-category',
    path,
    title: `${title} · Robinson Ferreira`,
    desc,
    body,
    script: 'setup-category',
    section: 'setup',
    scriptData: { category: category.id },
    css: ['setup'],
    ogType: 'article',
    ogImage: socialImage,
    ogWidth: category.ogWidth || category.coverWidth,
    ogHeight: category.ogHeight || category.coverHeight,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Início', item: SITE.url + '/' },
            { '@type': 'ListItem', position: 2, name: 'Meu Setup', item: SITE.url + '/setup/' },
            { '@type': 'ListItem', position: 3, name: pick(category.title), item: SITE.url + path }
          ]
        },
        {
          '@type': 'WebPage',
          name: title,
          description: desc,
          url: SITE.url + path,
          inLanguage: 'pt-BR',
          ...(socialImage ? { image: SITE.url + socialImage } : {}),
          author: { '@type': 'Person', name: profile.name, url: SITE.url },
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: gear.map((item, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              name: pick(item.name),
              description: pick(item.role)
            }))
          }
        }
      ]
    }
  }));
}

for (const project of projects.projects) {
  const path = `/projects/${project.slug}/`;
  const body = `<main id="main" tabindex="-1">
    ${pageHero({ title: project.name, desc: pick(project.description), crumbs: [{ href: '/projects/', key: 'nav.projects' }, { label: project.name }] })}
    <div class="container section-sm" id="app" data-project="${project.id}" aria-live="polite"></div>
  </main>`;
  emit(path, document({
    page: 'project',
    path,
    title: `${project.name} · Projetos · Robinson Ferreira`,
    desc: pick(project.description),
    body,
    script: 'project',
    section: 'projects',
    scriptData: { project: project.id },
    css: ['projects', 'architecture'],
    ogType: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      name: project.name,
      description: project.description.en,
      codeRepository: project.repository,
      programmingLanguage: project.technologies,
      author: { '@type': 'Person', name: profile.name, url: SITE.url }
    }
  }));
}

const notFoundMeta = pt.meta.notFound;
emit('404.html', document({
  page: 'not-found',
  path: '/404.html',
  title: `${notFoundMeta.title} · Robinson Ferreira`,
  desc: notFoundMeta.desc,
  titleKey: 'meta.notFound.title',
  descKey: 'meta.notFound.desc',
  noindex: true,
  css: ['not-found'],
  script: 'not-found',
  body: readFileSync(join(ROOT, 'templates', '404.html'), 'utf8')
}));

const today = new Date().toISOString().slice(0, 10);
const urls = [
  ...PAGES.map((p) => ({ loc: p.path, priority: p.priority })),
  ...tools.tools.filter((x) => !x.external).map((x) => ({ loc: x.path, priority: 0.7 })),
  ...projects.projects.map((x) => ({ loc: `/projects/${x.slug}/`, priority: 0.6 })),
  ...(setupData.categories || []).filter((c) => c.status === 'published' && c.slug).map((c) => ({ loc: `/setup/${c.slug}/`, priority: 0.5 }))
];
const previousSitemap = existsSync(join(ROOT, 'sitemap.xml')) ? readFileSync(join(ROOT, 'sitemap.xml'), 'utf8') : '';
const lastmod = previousSitemap.match(/<lastmod>([\d-]+)<\/lastmod>/)?.[1];
const sitemapBody = (date) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${SITE.url}${u.loc}</loc><lastmod>${date}</lastmod><priority>${u.priority.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`;
const sameUrls = lastmod && previousSitemap === sitemapBody(lastmod);
emit('sitemap.xml', sitemapBody(sameUrls ? lastmod : today));

// Generated pages embed the current year in the footer; keep it stable for --check.
let stale = [];
for (const [file, content] of outputs) {
  const current = existsSync(file) ? readFileSync(file, 'utf8') : null;
  const normalize = (value) => value.replace(/\r\n/g, '\n');
  if (current != null && normalize(current) === normalize(content)) continue;
  if (CHECK) {
    stale.push(file.replace(ROOT, ''));
    continue;
  }
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, content, 'utf8');
}

if (CHECK && stale.length) {
  console.error(`[build-pages] Arquivos desatualizados (rode "npm run build:pages"):\n  ${stale.join('\n  ')}`);
  process.exit(1);
}
console.log(`[build-pages] ${outputs.size} arquivos ${CHECK ? 'verificados' : 'gerados/atualizados'}.`);
