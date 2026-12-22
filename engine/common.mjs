import fs from 'node:fs';
import path from 'node:path';

const ASSET_V = 'v' + Date.now().toString(36).slice(-5);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const t = (v, lang) => (v && typeof v === 'object' ? (v[lang] ?? v.ar ?? '') : (v ?? ''));
export const num = (n) => Number(n).toLocaleString('en-US');
export const money = (n, cfg, lang) => (lang === 'ar' ? `${num(n)} ${cfg.currency.ar}` : `${cfg.currency.en} ${num(n)}`);

export const waLink = (cfg, text) => `https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`;
export const telLink = (cfg) => `tel:${cfg.phone.replace(/[^\d+]/g, '')}`;

export function write(dist, rel, content) {
  const p = path.join(dist, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

export function copyAssets(srcDir, dist) {
  const dest = path.join(dist, 'assets');
  fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const s = path.join(srcDir, item.name);
    const d = path.join(dest, item.name);
    if (item.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}
function copyDir(s, d) {
  fs.mkdirSync(d, { recursive: true });
  for (const item of fs.readdirSync(s, { withFileTypes: true })) {
    const sp = path.join(s, item.name), dp = path.join(d, item.name);
    if (item.isDirectory()) copyDir(sp, dp);
    else fs.copyFileSync(sp, dp);
  }
}

export function themeCSS(cfg) {
  const th = cfg.theme;
  const vars = Object.entries({
    '--brand': th.brand,
    '--brand-dark': th.brandDark || th.brand,
    '--brand-soft': th.brandSoft,
    '--accent': th.accent,
    '--ink': th.ink,
    '--ink-soft': th.inkSoft,
    '--bg': th.bg,
    '--surface': th.surface,
    '--line': th.line,
    '--radius': th.radius || '18px',
    '--font': th.font || "'Cairo', system-ui, sans-serif",
    '--font-latin': th.fontLatin || "'Inter', system-ui, sans-serif",
  }).map(([k, v]) => `  ${k}: ${v};`).join('\n');
  return `:root{\n${vars}\n}\n`;
}

export function favicon(cfg) {
  const letter = cfg.monogram;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${cfg.theme.brand}"/><text x="32" y="43" text-anchor="middle" font-family="Cairo,system-ui,sans-serif" font-size="34" font-weight="700" fill="#fff">${letter}</text></svg>`;
}

export function pagePath(page, lang) {
  return lang === 'ar' ? page.pathAr : page.pathEn;
}

export function head(cfg, lang, page) {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const url = cfg.domain + pagePath(page, lang);
  const altAr = cfg.domain + page.pathAr;
  const altEn = cfg.domain + page.pathEn;
  const title = t(page.title, lang);
  const desc = t(page.desc, lang);
  const img = cfg.domain + (page.image || cfg.ogImage);
  const ogLocale = lang === 'ar' ? 'ar_EG' : 'en_US';
  const ogAlt = lang === 'ar' ? 'ar_EG' : 'en_US';
  const otherLocale = lang === 'ar' ? 'en_US' : 'ar_EG';
  return `<!doctype html>
<html lang="${lang}" dir="${dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${esc(url)}">
<link rel="alternate" hreflang="ar" href="${esc(altAr)}">
<link rel="alternate" hreflang="en" href="${esc(altEn)}">
<link rel="alternate" hreflang="x-default" href="${esc(altAr)}">
<meta name="theme-color" content="${cfg.theme.brand}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${cfg.ogImage}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/theme.css?v=${ASSET_V}">
<link rel="stylesheet" href="/assets/styles.css?v=${ASSET_V}">
<meta property="og:type" content="${page.type || 'website'}">
<meta property="og:site_name" content="${esc(t(cfg.brand, lang))}">
<meta property="og:locale" content="${ogLocale}">
<meta property="og:locale:alternate" content="${otherLocale}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(img)}">
<meta property="og:image:secure_url" content="${esc(img)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t(cfg.ogAlt, lang))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(img)}">
${page.jsonld ? `<script type="application/ld+json">${JSON.stringify(page.jsonld(lang))}</script>` : ''}
</head>`;
}

export function brandMark(cfg) {
  return `<span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 40 40" width="40" height="40"><rect width="40" height="40" rx="11" fill="currentColor"/><text x="20" y="27" text-anchor="middle" font-family="Cairo,system-ui,sans-serif" font-size="21" font-weight="700" fill="#fff">${cfg.monogram}</text></svg></span>`;
}

export function header(cfg, lang, activeKey, switchHref) {
  const L = lang;
  const home = L === 'ar' ? '/' : '/en/';
  const links = cfg.nav.map((n) => {
    const href = L === 'ar' ? n.pathAr : n.pathEn;
    const active = n.key === activeKey ? ' aria-current="page"' : '';
    return `<a href="${href}"${active}>${esc(t(n.label, L))}</a>`;
  }).join('');
  const switchLabel = L === 'ar' ? 'EN' : 'ع';
  const switchAria = L === 'ar' ? 'Switch to English' : 'التبديل إلى العربية';
  const wa = waLink(cfg, t(cfg.waMessages.header, L));
  return `<div class="demo-bar">${esc(t(cfg.demoNotice, L))}</div>
<header class="site-header" id="site-header">
  <div class="container header-inner">
    <a class="brand" href="${home}" aria-label="${esc(t(cfg.brand, L))}">
      ${brandMark(cfg)}
      <span class="brand-text"><strong>${esc(t(cfg.brand, L))}</strong><small>${esc(t(cfg.brandSub, L))}</small></span>
    </a>
    <nav class="site-nav" id="site-nav" aria-label="${L === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}">${links}</nav>
    <div class="header-actions">
      ${cfg.hasCart ? `<a class="cart-link" href="${L === 'ar' ? '/cart/' : '/en/cart/'}" aria-label="${L === 'ar' ? 'السلة' : 'Cart'}"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg><span class="cart-count" data-cart-count hidden>0</span></a>` : ''}
      <a class="lang-switch" href="${switchHref}" hreflang="${L === 'ar' ? 'en' : 'ar'}" aria-label="${switchAria}">${switchLabel}</a>
      <a class="btn btn-wa btn-sm" href="${wa}" target="_blank" rel="noopener">${esc(t(cfg.ctaWhatsApp, L))}</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="${L === 'ar' ? 'القائمة' : 'Menu'}"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>`;
}

export function footer(cfg, lang) {
  const L = lang;
  const home = L === 'ar' ? '/' : '/en/';
  const navLinks = cfg.nav.map((n) => `<a href="${L === 'ar' ? n.pathAr : n.pathEn}">${esc(t(n.label, L))}</a>`).join('');
  const wa = waLink(cfg, t(cfg.waMessages.header, L));
  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-about">
      <a class="brand brand--footer" href="${home}">${brandMark(cfg)}<span class="brand-text"><strong>${esc(t(cfg.brand, L))}</strong><small>${esc(t(cfg.brandSub, L))}</small></span></a>
      <p>${esc(t(cfg.footerAbout, L))}</p>
    </div>
    <div class="footer-col">
      <h3>${esc(t(cfg.labels.quickLinks, L))}</h3>
      ${navLinks}
    </div>
    <div class="footer-col">
      <h3>${esc(t(cfg.labels.contact, L))}</h3>
      <a href="${telLink(cfg)}" dir="ltr">${esc(cfg.phoneDisplay)}</a>
      <a href="${wa}" target="_blank" rel="noopener">${esc(t(cfg.labels.whatsapp, L))}</a>
      <span>${esc(t(cfg.address, L))}</span>
      <span>${esc(t(cfg.hoursShort, L))}</span>
    </div>
  </div>
  <div class="container footer-bottom">
    <span>© <span data-year>2026</span> ${esc(t(cfg.brand, L))}</span>
    <span>${esc(t(cfg.footerNote, L))}</span>
  </div>
</footer>
<div class="mobile-bar">
  <a class="mb-item mb-wa" href="${wa}" target="_blank" rel="noopener"><span class="mb-ico">✆</span><span>${esc(t(cfg.labels.whatsapp, L))}</span></a>
  <a class="mb-item" href="${telLink(cfg)}"><span class="mb-ico">☎</span><span>${esc(t(cfg.labels.call, L))}</span></a>
  <a class="mb-item" href="${L === 'ar' ? cfg.mobileBarPathAr : cfg.mobileBarPathEn}"><span class="mb-ico">≡</span><span>${esc(t(cfg.labels.menu, L))}</span></a>
</div>`;
}

export function page(cfg, lang, pageDef, bodyHtml) {
  const L = lang;
  const switchHref = L === 'ar' ? pageDef.pathEn : pageDef.pathAr;
  return `${head(cfg, L, pageDef)}
<body class="page-${pageDef.key}">
${header(cfg, L, pageDef.navKey || pageDef.key, switchHref)}
<main id="main">
${bodyHtml}
</main>
${footer(cfg, L)}
<script src="/assets/app.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}

export function breadcrumbs(cfg, lang, items) {
  const L = lang;
  const parts = items.map((it, i) => {
    const last = i === items.length - 1;
    return last ? `<span aria-current="page">${esc(t(it.label, L))}</span>` : `<a href="${L === 'ar' ? it.pathAr : it.pathEn}">${esc(t(it.label, L))}</a>`;
  }).join('<span class="sep">/</span>');
  return `<nav class="crumbs" aria-label="${L === 'ar' ? 'مسار التنقل' : 'Breadcrumb'}"><div class="container">${parts}</div></nav>`;
}

export function sitemap(cfg, pages) {
  const urls = [];
  for (const p of pages) {
    for (const lang of ['ar', 'en']) {
      urls.push(`  <url>
    <loc>${cfg.domain}${pagePath(p, lang)}</loc>
    <xhtml:link rel="alternate" hreflang="ar" href="${cfg.domain}${p.pathAr}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${cfg.domain}${p.pathEn}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${cfg.domain}${p.pathAr}"/>
    <changefreq>${p.changefreq || 'monthly'}</changefreq>
    <priority>${p.priority || (p.pathAr === '/' ? '1.0' : '0.7')}</priority>
  </url>`);
    }
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`;
}

export function robots(cfg) {
  return `User-agent: *
Allow: /

Sitemap: ${cfg.domain}/sitemap.xml
`;
}

export function headersFile() {
  return `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: geolocation=(), microphone=(), camera=()

/assets/*
  Cache-Control: public, max-age=86400

/favicon.svg
  Cache-Control: public, max-age=604800
`;
}
