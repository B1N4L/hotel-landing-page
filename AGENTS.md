# Project Rules: Serendib Grand Pavilion (Inland Luxury Hotel, Stays & Event Estate)

## 1. Brand & Aesthetic Identity
- Brand Name: Serendib Grand Pavilion (Inland Countryside & Paddy Valley Estate, Sri Lanka)
- Positioning: Architectural luxury estate hotel, private sanctuary, and premier event destination set amidst manicured tropical gardens overlooking emerald paddy fields and distant rolling hills—blending Geoffrey Bawa-inspired tropical modernism (limestone, teak colonnades, deep overhanging roofs, reflecting pools) with refined accommodation and event hospitality (Weddings, Milestone Private Parties & Galas, and Corporate Summits & Retreats). Avoid coastal/ocean/beach references as well as dense jungle or urban city references.
- Color Palette:
  - Primary Canvas: Warm Alabaster #FAF8F5
  - Elevated Surface: Soft Linen #F2EDE4
  - Primary Ink: Deep Espresso #1C1917
  - Muted Ink: Warm Stone #6B6259
  - Accent: Burnished Brass / Champagne #B89146
  - Status Indicators: Sage Fit (#2E6F40), Amber Tight (#B45309), Terracotta Over-Capacity (#B91C1C)
- Typography: Load Google Fonts Cormorant Garamond (editorial display headings) and Plus Jakarta Sans (UI controls, floor plan labels, calculator numbers).

## 2. Tech Stack & Routing Standards
- Framework: React 18 + Vite + TypeScript + Tailwind CSS + react-router-dom.
- Motion Libraries: framer-motion and lenis (smooth inertial scrolling, reset scroll position cleanly on route changes).
- Motion Physics: Use weighted, editorial easing [0.22, 1, 0.36, 1]. Avoid bouncy/cartoonish springs except for subtle UI pill indicators (layoutId).
- Accessibility: Respect prefers-reduced-motion in the Lenis wrapper and Framer Motion transitions.

## 3. Asset Generation Rules
- Whenever hero, architectural, suite, or event imagery is needed, use the native generate_image tool and save outputs cleanly inside public/images/. Never leave broken external image URLs.

## 4. The 3 Event & Banquet Spaces (Single Source of Truth)
Keep room capacities, slugs, and dimensions consistent across Home, Space Detail Pages, SVG Floor Plan Studio, Calculator, and Inquiry Drawer:
1. The Grand Lotus Ballroom (slug: lotus-ballroom | Indoor Pillarless Convention Hall — 1,200 m², 40.0 m × 30.0 m, Max 450 Banquet / 650 Theatre / 550 Cocktail)
2. The Grand Verandah Balcony (slug: verandah-balcony | Elevated Covered Timber & Stone Balcony Overlooking Paddy Fields — 450 m², 30.0 m × 15.0 m, Max 160 Banquet / 220 Theatre / 240 Cocktail)
3. The Banyan Courtyard & Reflecting Pool (slug: banyan-courtyard | Open-Air Sunset Lawn & Verandah — 850 m², 34.0 m × 25.0 m, Max 320 Banquet / 400 Theatre / 380 Cocktail)

## 5. Accommodation Tiers (Informational Showcase Only — No Booking Engine)
1. The Paddy View Verandah Room (58 m² · King Bed · Private Timber Balcony overlooking rice terraces)
2. The Lotus Courtyard Suite (92 m² · King Bed + Lounge · Private Plunge Pool & Garden Verandah)
3. The Estate Owner's Pavilion Villa (165 m² · 2 Bedrooms · Panoramic Paddy Valley Terrace & Butler Pantry)

## 6. Git Branching & Vercel Deployment Workflow
- Branch Strategy: `main` is strictly reserved for Vercel production deployments. All ongoing development, feature additions, and fixes must happen on the `developer` branch (or feature branches merged into `developer`).
- Vercel Compatibility: Maintain `vercel.json` SPA rewrites so React Router sub-routes (`/stays`, `/events`, `/studio`, `/spaces/:slug`) resolve cleanly on direct reloads, and always reference static images via `/images/...` from `public/images/`.

## 7. White-Label SEO Configuration & Client Handover
- All SEO placeholder data (domain, contact, geo coordinates, social URLs, route titles/descriptions) is centralized in `seo.config.json`.
- Before customizing or deploying for a purchasing client, read `SEO_HANDOVER.md` and run `npm run sync:seo` (also triggered automatically by `npm run build`) to keep `index.html`, `public/robots.txt`, and `public/sitemap.xml` synchronized.