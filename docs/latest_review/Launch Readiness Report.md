# Launch Readiness Report

**Reviewed:** 20 December 2026  
**Live target:** https://dev.effortsengineers.in  

**Verdict:** **NO-GO until the Custom Sourcing deployment, Global Reach mobile overflow, profile URLs, and backend session deployment are resolved**

## Executive Summary

The live deployment is reachable and the primary public routes return HTTP 200. Catalog pagination, product details, Terms, Services, Global Reach, map embedding, and the brochure PDF all behaved as expected during review.

Four launch concerns remain:

1. **Custom Sourcing is fixed in source but the live deployment is stale.** The repository now renders the shared years-in-business text without a stray period and uses the safer headline. The live deployment still needs a rebuild/redeploy.
2. **Public profile URLs are not rendered.** The live footer exposes Facebook but no LinkedIn, Google Business Profile, or marketplace listing links. Verified build-time URLs are required before launch.
3. **Public session bootstrap console noise has been resolved in source and awaits deployment.**
4. **Global Reach overflows horizontally on a 390px mobile viewport.**

Public pages also produce two expected-but-noisy 401 responses for session bootstrap (`/auth/profile` and `/auth/refresh`). The UI handles them, but browser consoles remain dirty.

## Findings

### P0 — Custom Sourcing source fixed; live deployment still stale

**Evidence**

- The prior live `/productsourcing` paragraph began: `. We source replacement and compatible parts through a supplier network...`
- The source now reads `SITE_CONFIG.yearsInBusinessText`, which is populated from the shared brand configuration.
- The repository source now uses `We Can Review Your Part Requirement.` instead of the availability-implying old headline.
- The live deployment has not yet been refreshed.

**Impact**

The prior live page visibly displayed malformed text and failed the launch quality bar. The source is now corrected, but the live deployment remains stale.

**Required action**

- The source fix is complete.
- Rebuild and redeploy the frontend.
- Verify the paragraph begins with `Compressor spares and service coordination since 1986`.

**Source**

- [ProductSourcingClient.js](../../effortsengineers-frontend/app/productsourcing/ProductSourcingClient.js)
- [contactConfig.js](../../effortsengineers-frontend/config/contactConfig.js)
- [siteConfig.ts](../../effortsengineers-frontend/lib/siteConfig.ts)

### P0 — Live deployment is stale relative to the current source

**Evidence**

- Live `/productsourcing` still displays: `The Part You Need Is Just One Conversation Away.`
- Current repository source displays: `We Can Review Your Part Requirement.`

**Impact**

The live deployment does not reflect the latest reviewed copy, so a deploy is required before launch.

**Required action**

- Rebuild and redeploy.
- Recheck `/productsourcing` after deployment.

### P1 — LinkedIn, Google Business Profile, and marketplace links are absent

**Evidence**

- Live footer business-profile navigation contains only Privacy Policy and Terms & Conditions.
- Facebook remains available through the floating button.
- No LinkedIn, Google Business Profile, or marketplace listing link is rendered.

**Impact**

The site cannot present the requested external profiles without verified build-time URLs.

**Required action**

- Set `NEXT_PUBLIC_LINKEDIN_URL`.
- Set `NEXT_PUBLIC_GOOGLE_BUSINESS_PROFILE_URL`.
- Set `NEXT_PUBLIC_B2B_LISTING_URLS` to a comma-separated list of verified HTTPS marketplace URLs.
- Rebuild and redeploy because these values are consumed at build time.

**Source**

- [siteConfig.ts](../../effortsengineers-frontend/lib/siteConfig.ts)
- [.env.example](../../effortsengineers-frontend/.env.example)

### P2 — Public session bootstrap 401 console noise resolved in source

**Evidence**

- The prior live public pages issued 401 responses for:
  - `/api/auth/profile`
  - `/api/auth/refresh`
- The profile endpoint now returns 204 when no session token is provided.
- The frontend therefore does not attempt `/auth/refresh` for an anonymous public session.

**Impact**

Browser console errors are noisy and could mask real failures during launch monitoring.

**Required action**

- Source fix complete.
- Rebuild and redeploy the backend.
- Confirm public pages remain free of unexpected console errors.

**Source**

- [auth.routes.js](../../effortsengineers-backend/routes/auth.routes.js)
- [auth.js](../../effortsengineers-backend/middleware/auth.js)
- [auth-refresh.test.js](../../effortsengineers-backend/tests/auth-refresh.test.js)

### P1 — Global Reach mobile overflow

**Evidence**

- Tested at a 390×844 mobile viewport.
- `/global-reach` has a document width of 498px versus a 375px client width.
- The overflowing elements are the four export-stat boxes in `.export-stats-grid`.
- The destination table is contained by its horizontal scroll wrapper and does not cause document-level overflow.

**Impact**

Users must scroll horizontally to see the right edge of the export-stat grid.

**Required action**

- Make `.export-stats-grid` use one column at narrow widths, or set its columns to `minmax(0, 1fr)` and constrain the stat boxes.
- Rebuild and redeploy.
- Recheck `/global-reach` at 390px and confirm `scrollWidth === clientWidth`.

**Source**

- [globals.css](../../effortsengineers-frontend/app/globals.css)
- [global-reach/page.js](../../effortsengineers-frontend/app/global-reach/page.js)

## Route and Functional Checks

| Route | Result | Notes |
|---|---:|---|
| `/` | 200 | Request a Quote opens the quote builder; primary CTA is correct |
| `/about` | 200 | Company and sourcing positioning rendered |
| `/products` | 200 | 496 matching products; 24 per page; pagination reached page 21 |
| `/products/466` | 200 | Product detail rendered with compatible models and quotation note |
| `/productsourcing` | 200 | Source fixed; live deployment still requires refresh |
| `/services` | 200 | External partner and workshop coordination wording is clear |
| `/contact` | 200 | Form, office details, and Google Maps iframe rendered |
| `/global-reach` | 200 | 29 potential destinations; mobile horizontal overflow found |
| `/warranty` | 200 | Warranty page rendered |
| `/terms` | 200 | GSTIN, non-OEM representation, cancellation, returns, and refunds present |
| `/privacy` | 200 | Privacy page rendered |
| `/brochure.pdf` | 200 | 2 pages; 4,422 extractable text characters |
| `/robots.txt` | 200 | Served successfully |
| `/sitemap.xml` | 200 | Served successfully |

## Positive Checks

- Catalog pagination is bounded at 24 products per page.
- Product detail links and detail pages work.
- The live catalog has 496 products and exposes 21 pages.
- Shop No. 11 is labeled **Sourcing Coordination**, not Workshop.
- The Services page clearly says overhaul work is coordinated through external workshops.
- Global Reach does not publish unverified transit-day estimates.
- The brochure PDF contains machine-readable text.
- Terms and commercial caveats are present and consistent.
- Brand options are alphabetically ordered.

## Mobile View Check — 390×844

| Check | Result |
| --- | --- |

| Home, products, custom sourcing, services, contact, terms, privacy, and warranty | No horizontal overflow |
| Global Reach | Horizontal overflow: 498px document width vs 375px viewport |
| Mobile navigation toggle | Opens and closes correctly |
| Request a Quote hero CTA | Opens a full-width quote drawer |
| Product catalog | 24 products per page; no horizontal overflow |
| Google Maps iframe on Contact | Loads in the embedded frame |

The live mobile pass also confirmed that the mobile navigation menu, hero CTA, quote drawer, footer, and responsive page headings render at the tested viewport.

## Launch Checklist

- [x] Fix `CONTACT_CONFIG.yearsInBusinessText` on Custom Sourcing.
- [ ] Rebuild and redeploy the current frontend source.
- [ ] Recheck the Custom Sourcing headline and paragraph after deployment.
- [ ] Add verified LinkedIn, Google Business Profile, and marketplace URLs.
- [ ] Rebuild and redeploy after profile URL changes.
- [ ] Rebuild and redeploy the backend.
- [ ] Confirm public pages no longer emit unexpected 401 console errors.
- [ ] Fix and redeploy the Global Reach mobile overflow.
- [ ] Recheck `/global-reach` at 390px for horizontal overflow.
- [ ] Run a final live smoke test of `/`, `/products`, `/productsourcing`, `/contact`, `/terms`, and `/brochure.pdf`.
