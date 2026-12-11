# SEO & Client Handover Runbook (For AI Agents & Developers)

> **Purpose:** This repository currently runs as a **white-label luxury hotel & event estate prototype**. All domain URLs, business contacts, geo-coordinates, and social links in SEO metadata are currently **template placeholders**. When a client purchases this website, follow this checklist to swap in real client SEO data in minutes.

---

## 1. Architecture Overview (Single Source of Truth)

| File | Role | Edit at Client Handover? |
| :--- | :--- | :--- |
| `seo.config.json` | **Primary Single Source of Truth** for domain, indexing toggle, brand metadata, contact/geo JSON-LD fields, verification code, and per-route titles/descriptions/keywords/OG images. | **YES — edit here first** |
| `scripts/sync-seo.mjs` | Zero-dependency script (`npm run sync:seo`, also runs automatically inside `npm run build`) that reads `seo.config.json` (plus optional `VITE_SITE_URL`) and regenerates `index.html` SEO block, `public/robots.txt`, and `public/sitemap.xml`. | No (runs automatically) |
| `src/data/seoConfig.ts` | Imports `seo.config.json` and builds Schema.org JSON-LD (`Resort`, `EventVenue`, `Hotel`/`Suite`, `WebApplication`, `BreadcrumbList`). | Usually no (only if new schema fields/routes are added) |
| `src/hooks/usePageMeta.ts` | Updates `<title>`, meta description/keywords, `robots`, `<link rel="canonical">`, Open Graph, Twitter Cards, and `#route-jsonld` on client navigation. | No |
| `public/favicon.svg` | Architectural SVG favicon. Replace if the client provides custom brand mark / Apple touch icons. | Optional |
| `src/components/sections/FooterSection.tsx` | Visible footer address, email (`events@serendibpavilion.lk`), and phone (`+94 66 227 8900`). Keep synchronized with `seo.config.json` `contact`. | **YES — match real footer contact** |
| `vercel.json` | SPA rewrites excluding `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, `/images/`, `/assets/`. | No |

---

## 2. Client Intake Checklist (Ask the Client Before Editing)

Before updating SEO for a purchasing client, gather these details:

1. **Canonical Production Domain** (with `https://`, e.g., `https://www.clienthotel.com`, noting `www` vs non-`www` preference).
2. **Final Brand & Legal Estate Name** (plus tagline and preferred search title format).
3. **Physical Inland Address & GPS Coordinates** (`streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry`, `latitude`, `longitude`).
4. **Public Inquiries Contact** (`telephone`, `email` — update both `seo.config.json` and `FooterSection.tsx` / `InquiryDrawer.tsx` if needed).
5. **Social Profiles** (Instagram, Facebook, LinkedIn URLs for JSON-LD `sameAs`, plus X/Twitter handle if active).
6. **Indexing Readiness**:
   - Staging / pre-launch preview: `"allowIndexing": false`
   - Live client domain launch: `"allowIndexing": true`
7. **Google Search Console Verification Token** (HTML tag content value for `verification.googleSiteVerification`).
8. **Brand Assets**: Confirm flagship `og:image` (`/images/hero-estate.jpg` by default, recommended 1200×630+ JPG/PNG) and custom favicon if applicable.

---

## 3. Exact Placeholder Values Currently in `seo.config.json`

Search/replace these placeholder fields in `seo.config.json` at client handover:

- `siteUrl`: `"https://serendibgrandpavilion.example.com"` *(or override per environment in Vercel with `VITE_SITE_URL`)*
- `lastUpdated`: `"2026-12-11"` *(update to handover release date `YYYY-MM-DD`)*
- `brandName` / `shortBrandName`: `"Serendib Grand Pavilion"` / `"Serendib Estate"`
- `contact.streetAddress`: `"Paddy Valley Estate"`
- `contact.addressLocality`: `"Matale District"`
- `contact.addressRegion`: `"Central Province"`
- `contact.postalCode`: `"21000"`
- `contact.telephone`: `"+94 66 227 8900"`
- `contact.email`: `"events@serendibpavilion.lk"`
- `contact.geo`: `{ "latitude": 7.4675, "longitude": 80.6234 }`
- `social.twitterHandle`: `"@serendibestate"`
- `social.sameAs`: placeholder `.example` URLs
- `verification.googleSiteVerification`: `""`

---

## 4. Step-by-Step Update Workflow for AI Agents

1. **Edit `seo.config.json`** with the real client values and update `lastUpdated` (`YYYY-MM-DD`).
2. **Sync footer & visible UI copy** in `src/components/sections/FooterSection.tsx` (and `src/data/weddingRooms.ts`, `src/data/hotelSuites.ts` if hotel/venue names changed).
3. **Run the SEO sync script** so static HTML, `robots.txt`, and `sitemap.xml` regenerate from `seo.config.json`:
   ```powershell
   npm run sync:seo
   ```
   *(Note: `npm run build` also runs `node scripts/sync-seo.mjs` automatically, so setting `VITE_SITE_URL` in Vercel Environment Variables will auto-inject the production URL into `dist/index.html`, `dist/robots.txt`, and `dist/sitemap.xml` during deploy.)*
4. **Verify static & runtime outputs:**
   ```powershell
   npm run build
   ```
   Check `dist/index.html`, `dist/robots.txt`, and `dist/sitemap.xml` to confirm zero `.example` placeholders remain.
5. **Post-Deploy Checklist on Vercel:**
   - Open `https://<client-domain>/robots.txt`, `https://<client-domain>/sitemap.xml`, and `https://<client-domain>/favicon.svg` directly to verify they load without SPA fallback.
   - Test Open Graph cards in social debuggers (LinkedIn Post Inspector / OpenGraph checkers). Note: social scrapers do not execute React JS, so they read the static OG tags synced into `index.html`.
   - Submit `https://<client-domain>/sitemap.xml` in Google Search Console and run a Chrome Lighthouse **SEO** & **Performance** audit.
