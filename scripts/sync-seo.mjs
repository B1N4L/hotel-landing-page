import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');

const configPath = resolve(rootDir, 'seo.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));

const rawSiteUrl = process.env.VITE_SITE_URL || config.siteUrl;
const siteUrl = rawSiteUrl.replace(/\/+$/, '');
const allowIndexing = config.allowIndexing !== false;

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toAbsoluteUrl(pathOrUrl) {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${siteUrl}${normalized}`;
}

// 1. Sync public/robots.txt
const robotsLines = allowIndexing
  ? [
      'User-agent: *',
      'Allow: /',
      '',
      `Sitemap: ${siteUrl}/sitemap.xml`,
      '',
    ]
  : [
      'User-agent: *',
      'Disallow: /',
      '',
      '# Staging / prototype indexing disabled in seo.config.json',
      `# Sitemap: ${siteUrl}/sitemap.xml`,
      '',
    ];

writeFileSync(resolve(rootDir, 'public/robots.txt'), robotsLines.join('\n'), 'utf8');

// 2. Sync public/sitemap.xml
const lastmod = config.lastUpdated || '2026-12-11';
const urlEntries = Object.entries(config.routes || {}).map(([routePath, meta]) => {
  const loc = routePath === '/' ? `${siteUrl}/` : `${siteUrl}${routePath}`;
  const changefreq = meta?.sitemap?.changefreq || 'monthly';
  const priority =
    typeof meta?.sitemap?.priority === 'number' ? meta.sitemap.priority.toFixed(1) : '0.8';

  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    `    <changefreq>${escapeXml(changefreq)}</changefreq>`,
    `    <priority>${escapeXml(priority)}</priority>`,
    '  </url>',
  ].join('\n');
});

const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urlEntries,
  '</urlset>',
  '',
].join('\n');

writeFileSync(resolve(rootDir, 'public/sitemap.xml'), sitemapXml, 'utf8');

// 3. Sync static SEO block in index.html
const indexHtmlPath = resolve(rootDir, 'index.html');
let indexHtml = readFileSync(indexHtmlPath, 'utf8');

const ogImageAbs = toAbsoluteUrl(config.defaultOgImage);
const robotsContent = allowIndexing
  ? 'index, follow, max-image-preview:large'
  : 'noindex, nofollow';

const verificationTag = config.verification?.googleSiteVerification
  ? `    <meta name="google-site-verification" content="${escapeAttr(config.verification.googleSiteVerification)}" />`
  : null;

const twitterSiteTag = config.social?.twitterHandle
  ? `    <meta name="twitter:site" content="${escapeAttr(config.social.twitterHandle)}" />`
  : null;

const seoTagsBlock = [
  '<!-- SEO:START (Auto-synced from seo.config.json via npm run sync:seo) -->',
  `    <title>${escapeXml(config.defaultTitle)}</title>`,
  `    <meta name="description" content="${escapeAttr(config.defaultDescription)}" />`,
  `    <meta name="keywords" content="${escapeAttr((config.defaultKeywords || []).join(', '))}" />`,
  `    <meta name="robots" content="${escapeAttr(robotsContent)}" />`,
  `    <meta name="theme-color" content="${escapeAttr(config.themeColor || '#FAF8F5')}" />`,
  verificationTag,
  '    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
  `    <link rel="canonical" href="${escapeAttr(`${siteUrl}/`)}" />`,
  `    <link rel="preload" as="image" href="${escapeAttr(config.defaultOgImage)}" fetchpriority="high" />`,
  '    <meta property="og:type" content="website" />',
  `    <meta property="og:site_name" content="${escapeAttr(config.brandName)}" />`,
  `    <meta property="og:locale" content="${escapeAttr(config.locale || 'en_US')}" />`,
  `    <meta property="og:title" content="${escapeAttr(config.defaultTitle)}" />`,
  `    <meta property="og:description" content="${escapeAttr(config.defaultDescription)}" />`,
  `    <meta property="og:url" content="${escapeAttr(`${siteUrl}/`)}" />`,
  `    <meta property="og:image" content="${escapeAttr(ogImageAbs)}" />`,
  `    <meta property="og:image:alt" content="${escapeAttr(config.defaultOgImageAlt || config.brandName)}" />`,
  '    <meta name="twitter:card" content="summary_large_image" />',
  twitterSiteTag,
  `    <meta name="twitter:title" content="${escapeAttr(config.defaultTitle)}" />`,
  `    <meta name="twitter:description" content="${escapeAttr(config.defaultDescription)}" />`,
  `    <meta name="twitter:image" content="${escapeAttr(ogImageAbs)}" />`,
  `    <meta name="twitter:image:alt" content="${escapeAttr(config.defaultOgImageAlt || config.brandName)}" />`,
  '    <!-- SEO:END -->',
]
  .filter(Boolean)
  .join('\n');

const seoMarkerRegex = /<!-- SEO:START[\s\S]*?<!-- SEO:END -->/;
if (seoMarkerRegex.test(indexHtml)) {
  indexHtml = indexHtml.replace(seoMarkerRegex, seoTagsBlock);
} else {
  indexHtml = indexHtml.replace(
    /<title>[\s\S]*?<\/title>/,
    seoTagsBlock
  );
}

writeFileSync(indexHtmlPath, indexHtml, 'utf8');
console.log(
  `[sync-seo] Synced index.html, public/robots.txt, and public/sitemap.xml for ${siteUrl} (allowIndexing=${allowIndexing})`
);
