# Pre-Release Review: Resolved Issues

Source review: [Pre-release review dev.effortsengineers.md](Pre-release%20review%20dev.effortsengineers.md)  
Updated: 13 December 2026 (branch `phase2-dev`, uncommitted working-tree fixes)

## Summary

- **Resolved in code:** `B1`, `H1`, `H2` (codebase wording), `H3`, `H5` (Home positioning), `M1`, `M4`, `M5`, `L1`, plus several **Mobile & look-and-feel** improvements and an inquiry email payload fix.
- **Still open / requires deployment config, business/legal review, or live E2E verification:** `B2`, `B3` (live E2E), `B4`, `H4`, `M2`, `M3`, `M6`, `L2` (env override), and visual/Lighthouse mobile QA.

---

## Resolved Issues

| # | Priority | Issue | Resolution & Changed Files |
| --- | --- | --- | --- |
| **B1** | Blocker | Home listed Bitzer, Bock, and Daikin under Published Catalog Model Ranges even though Bitzer showed 0 products. | Removed `BRANDS_WITHOUT_CATALOG_ITEMS` (`Bitzer`, `Bock`, `Daikin`) from `buildBrandRanges` and added `buildSourcedBrandRanges` to render them separately under a **"Additional Makes Sourced on Enquiry"** (`#sourced-on-enquiry`) section with `Sourced on Enquiry` badges and `/contact?brand=...` links. Added `"View parts →"` links on catalog-backed brand cards.<br>• `effortsengineers-frontend/lib/brandRanges.js`<br>• `effortsengineers-frontend/lib/serverBrandRanges.js`<br>• `effortsengineers-frontend/components/BrandRangesSection.js`<br>• `effortsengineers-frontend/app/page.js`<br>• `effortsengineers-frontend/app/products/page.js`<br>• `effortsengineers-frontend/app/productsourcing/page.js` |
| **H1** | High | Business hours and footers differed on older stored pages. | Verified that `effortsengineers-frontend/app/layout.tsx` renders the single shared `Footer` (`effortsengineers-frontend/components/layout/Footer.tsx`) across all pages, and both the footer and `effortsengineers-frontend/app/contact/page.js` read the unified `businessHoursLabel` (`Mon – Sat: 09:30 – 18:30 IST (Closed on Sundays)`) from `effortsengineers-frontend/lib/siteConfig.ts`. |
| **H2** | High | Legacy "OEM" / "we supply" / old destination & hotline wording. | Updated backend controllers to remove remaining `"OEM"` / `"we supply"` / `"genuine-grade"` phrasing:<br>• `effortsengineers-backend/controllers/client.controller.js`: changed quotation fallback make from `"OEM"` to `"Unspecified"`.<br>• `effortsengineers-backend/controllers/dashboard.controller.js`: changed `"imported OEM parts"` to `"imported replacement parts"`.<br>• `effortsengineers-backend/controllers/chat.controller.js`: updated chatbot replies to refer to sourcing aftermarket replacement spares (compatibility/availability confirmed per enquiry, not represented as OEM unless stated in a formal quotation).<br>*(Note: `"15+ export destinations"` and `"24/7 hotline"` are already absent from current frontend/backend source; re-verify live dev pages to ensure cached November copies are cleared.)* |
| **H3** | High | Terms required running hours & operating logs, while warranty form had no running-hours field and only 1 attachment. | Added optional `running_hours` (`Compressor Running Hours (if applicable)`) and multi-file upload (up to 5 files, 5 MB max each, with per-file removal) to the warranty flow, DB schema, admin queue, and email notifications; aligned Terms wording (`"and, where applicable, compressor operating logs and running hours"`). Added API test coverage for `running_hours` and the 5-file attachment limit.<br>• `effortsengineers-frontend/components/WarrantyClaimForm.js`<br>• `effortsengineers-frontend/components/admin/AdminCaseQueue.js`<br>• `effortsengineers-frontend/app/terms/page.js`<br>• `effortsengineers-backend/controllers/warranty.controller.js`<br>• `effortsengineers-backend/routes/warranty.routes.js`<br>• `effortsengineers-backend/server.js`<br>• `Database/schema_new.sql`<br>• `effortsengineers-backend/tests/api.test.js` |
| **H5** | High | Home positioning claims ("solutions designed and executed", "reliable project delivery") suggested in-house execution. | Rewrote Home hero stat, "Why Industries Trust Efforts Engineers" cards/description, and CTA copy to align with spare-parts sourcing and service coordination (`"Coordinated Sourcing"`, `"Coordinated Sourcing & Dispatch"`, `"compressor spare-parts sourcing and service coordination"`).<br>• `effortsengineers-frontend/app/HomePageClient.js` |
| **M1** | Medium | Product detail headings and metadata repeated the brand (`"Grasso - Grasso V HP..."`). | Added shared `getProductCardTitle` and `getProductDetailTitle` helpers in `effortsengineers-frontend/lib/catalogProducts.js` and applied them across product detail headings, `generateMetadata`, JSON-LD `Product.name`, and catalog listing cards/metadata.<br>• `effortsengineers-frontend/lib/catalogProducts.js`<br>• `effortsengineers-frontend/app/products/[id]/ProductDetailClient.js`<br>• `effortsengineers-frontend/app/products/[id]/page.js`<br>• `effortsengineers-frontend/app/products/ProductsClient.js`<br>• `effortsengineers-frontend/app/products/page.js` |
| **M4** | Medium | Shop No. 10 address lacked PIN `411016` on several pages. | Updated `NEXT_PUBLIC_ADDRESS` in `effortsengineers-frontend/.env.local` to include `411016` (`Shop No. 10, Shirole Park, Vetal Baba Chowk, Senapati Bapat Rd, Shivajinagar, Pune, Maharashtra 411016, India`), matching `effortsengineers-frontend/lib/siteConfig.ts`. *(Ensure production/Railway env vars also include `411016`.)* |
| **M5** | Medium | Services link labels differed (`"Services & Projects"`, `"Consultancy & Industrial Projects"`, `"Compressor Services & Coordination"`). | Standardized the label to `"Compressor Services & Coordination"` in navigation dropdowns, footer quick links, and the Home page CTA.<br>• `effortsengineers-frontend/lib/siteConfig.ts` (`NAV_ITEMS`, `FOOTER_QUICK_LINKS`)<br>• `effortsengineers-frontend/app/HomePageClient.js` |
| **L1** | Low | Main heading `"Engineering Excellence Since 1986"` did not state what the company sells. | Updated Home hero `<h1>` and footer copyright tagline to `"Industrial Compressor Spare Parts Since 1986"`.<br>• `effortsengineers-frontend/app/HomePageClient.js`<br>• `effortsengineers-frontend/components/layout/Footer.tsx` |
| **Mobile & UI** | Checklist | Long home model-range lists, multi-column grids on narrow screens, touch targets < 44 px, floating button overlap, and touch dropdown closing. | • Made home `BrandRangesSection` model-range lists collapsible via `<details>` when a brand has >2 ranges (`app/page.js`, `components/BrandRangesSection.js`).<br>• Added responsive split-grid classes (`.responsive-split-grid`, `.responsive-split-grid--wide`, `.responsive-split-grid--even`) collapsing to 1 column below `900px` and `minmax(min(100%, ...), 1fr)` grids (`app/globals.css`, `app/HomePageClient.js`, `app/about/page.js`, `app/contact/page.js`, `app/services/page.js`, `app/global-reach/page.js`, `app/productsourcing/ProductSourcingClient.js`).<br>• Increased `.menu-toggle`, `.drawer-close`, `.facebook-trigger-btn`, `.chatbot-trigger-btn`, and `.whatsapp-trigger-btn` to `44x44px` minimum, `.qty-btn` to `36x36px`, mobile `.catalog-page-links a` to `40x40px`, and mobile `.site-footer` bottom padding to `84px` (`app/globals.css`).<br>• Changed `Header.tsx` outside-click listener from `mousedown` to `pointerdown` (`components/layout/Header.tsx`). |
| **Extra** | Bugfix | Inquiry email notification omitted destination country and used raw name. | Added `destination_country` to email notification data and switched `"Customer / Plant Name"` to `normalizedName`.<br>• `effortsengineers-backend/controllers/inquiries.controller.js` |

---

## Verification Run (13 December 2026)

- **Backend mock unit/API tests:** `npm run test:mock` in `effortsengineers-backend` — **13/13 suites, 116/116 tests passed** (includes new `warranty claim accepts running_hours and up to 5 attachments, rejecting more than 5` test).
- **Frontend TypeScript check:** `npx tsc --noEmit` in `effortsengineers-frontend` — **exited with code 0** (no type errors).

---

## Remaining Open Items (Not Yet Closed)

| # | Priority | Status | Remaining Action |
| --- | --- | --- | --- |
| **B2** | Blocker | Open (deployment/env) | Set `BASE_URL=https://effortsengineers.in` and `ALLOW_INDEXING=true` in production; verify live `robots.txt`, `sitemap.xml`, canonicals, and 301 redirects from legacy URLs. |
| **B3** | Blocker | Partial (mock tests pass) | Run live E2E tests on every form (parts, service, sourcing, export, warranty) and account flow (register, login, forgot password, quote download) with real email delivery and 5 MB uploads. |
| **B4** | Blocker | Open (catalog audit) | Audit the 85 Grasso listings (5 series × 17 categories) and remove any non-supplyable combinations. |
| **H4** | High | Open (operations) | Confirm Europe (18 days) and Americas (24 days) sea-freight estimates in `siteConfig.ts` with the freight forwarder. |
| **M2** | Medium | Open (content/assets) | Replace generic/placeholder part photos with real component photos, prioritizing top-enquired parts. |
| **M3** | Medium | Open (content/assets) | Inspect `/brochure.pdf` linked from `/about` to verify readable text and up-to-date details. |
| **M6** | Medium | Open (legal/finance) | Confirm cancellation/return/refund terms and legal entity / GSTIN display on `/terms` with accountant/lawyer. |
| **L2** | Low | Open (env override) | `siteConfig.ts` defaults to `sales@effortsengineers.in`, while `effortsengineers-frontend/.env.local` still overrides `NEXT_PUBLIC_PRIMARY_EMAIL="efforts.engineers@gmail.com"`; update `.env.local` / production env if moving to `sales@`. |
| **Mobile QA** | Checklist | Open (visual QA) | Visually verify at 360 px, 390 px, and 768 px on Android Chrome and iPhone Safari, and run Lighthouse mobile Performance & Accessibility checks. |
