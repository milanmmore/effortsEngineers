# Efforts Engineers — QA Report (Cycle 6: Pre-Release Verification & Readiness Assessment)

**Date:** 16 December 2026  
**Baseline Reviewed:** [EffortsEngineers_QA_Report_Cycle5.docx](EffortsEngineers_QA_Report_Cycle5.docx) (Retest of 15 December 2026)  
**Scope:** Local codebase (`effortsengineers-frontend` & `effortsengineers-backend`), generated assets (`public/brochure.pdf`, `public/images/`), local production build (`next build` / `next start`), and backend mock API test suite (`npm run test:mock`).

---

## 1. Executive Verdict: Ready for Production?

> **VERDICT: NOT READY FOR PRODUCTION YET**

All code-level fixes requested from Cycle 5 (`R2`, `R3`, `R4`, `R5` check, `M2` Oil Pump photo, plus previously completed `M3` brochure PDF, `M4` PIN normalization, `H4` unconfirmed transit day removal, `N1`/`N2`, stable catalog sorting, series-inclusive card links, and preserved back-to-catalog filters) are implemented and verified in the local production build.

However, **release is still blocked by non-code / operational items** that cannot be closed from the local repository alone:
1. **B3 / L2 (Live E2E & Email Delivery):** Live form submissions, file uploads, portal auth/password reset, and real email delivery to `sales@effortsengineers.in` / `saurabh@effortsengineers.in` have not been tested against the deployed Railway backend & database.
2. **B4 / R1 (Catalog Supply & Model Audit):** Kirloskar (`68` rows = `4 series × 17 categories`), Grasso (`85` rows = `5 series × 17 categories`), and flagged model lists (`Carrier 06E`, `Kirloskar PC`/`PC 2`, `KC 5`, `Grasso V HP`) still require confirmation from the sourcing team.
3. **M6 (Legal, Tax & Compliance Sign-Off):** `Terms & Conditions` and `Privacy Policy` still lack GSTIN, registered entity details, cancellation/return/refund clauses, concrete data retention periods, and cookie/localStorage/Maps disclosures.
4. **M2 (Remaining Missing Part Photos):** `Crankshaft`, `Cylinder Head Cover`, and `Gudgeon Pin and Bush` still display `"Product photo on request"` because no real standalone photos exist in the repo for those 3 categories.
5. **B2 & Mobile QA (Deployment, Cutover Config & Real-Device Audit):** Local changes have not yet been deployed to `dev.effortsengineers.in`, `/dev/audit` + Lighthouse + real Android/iPhone testing must be executed on the deployed site, and production env vars (`BASE_URL`, `ALLOW_INDEXING`, `NEXT_PUBLIC_ADDRESS`) must be configured at cutover.

---

## 2. Changes Applied in This Cycle (Following Cycle 5 Next Steps)

| Cycle 5 Ref | Issue | Resolution in Code / Assets | Files Changed |
| --- | --- | --- | --- |
| **R2** | Root layout meta description said `"13+ industrial makes"` while 17 brands are listed. | Updated metadata description to `"Compressor spares across 17 industrial makes including Grasso, Kirloskar, Carrier, Sabroe, Mycom, and Vilter..."`. | `effortsengineers-frontend/app/layout.tsx` |
| **R3** | Footer and form disclaimers used `"Terms of Service"` while navigation/page heading used `"Terms & Conditions"`. | Standardized all remaining `"Terms of Service"` labels to `"Terms & Conditions"`. | `effortsengineers-frontend/components/layout/Footer.tsx`, `effortsengineers-frontend/components/EnquiryForm.js`, `effortsengineers-frontend/components/WarrantyClaimForm.js` |
| **R4** | On catalog page 1, the `"Previous"` pagination control rendered as an `<a href>` pointing to page 1 (same page). | Replaced disabled `Previous` (when `page <= 1`) and disabled `Next` (when `page >= totalPages`) `<a>` links with non-link `<span className="btn btn-outline" aria-disabled="true">` elements. | `effortsengineers-frontend/app/products/ProductsClient.js` |
| **M2** | `Oil Pump Assembly` showed `"Product photo on request"`. | Added verified `EFFORTS ENGINEERS` oil pump photo (`docs/review_docs/image997.jpeg` → `public/images/oil-pump.jpg`) and mapped `"oil pump assembly"` in `CATEGORY_IMAGE_MAP`. | `effortsengineers-frontend/public/images/oil-pump.jpg`, `effortsengineers-frontend/components/ProductImage.js` |

*(Plus fixes completed earlier in this branch and verified on the current build: text-based `public/brochure.pdf`, `Shop No. 10` PIN `411016` normalization in `lib/siteConfig.ts`, empty `"Select make"` default + SSR/client URL preselection in `EnquiryForm.js`, enquiry-only footer links routed to `/contact?brand=...`, removal of unconfirmed air/sea transit day figures on `/global-reach`, stable `category → series → name → id` catalog sort in `catalog.controller.js`, series-inclusive card link titles, and filter-preserving `"← Back to catalog"` links.)*

---

## 3. Verification Status of Cycle 5 Findings

### A. Earlier Findings (`B1`–`B4`, `H1`–`H5`, `M1`–`M6`, `L1`–`L2`, `N1`–`N2`)

| Ref | Finding | Current Status | Evidence / Notes |
| --- | --- | --- | --- |
| **B1** | Brands without listings claimed as catalog ranges | **Resolved** | `Bitzer`, `Bock`, and `Daikin` render in `#sourced-on-enquiry`; all 11 `OTHER_SOURCED_BRANDS` in `Footer.tsx` now link to `/contact?brand=...` instead of `/products?brand=...`. |
| **B2** | Dev `noindex` and dev canonical links | **Open (Cutover)** | Expected on dev (`BASE_URL=https://dev.effortsengineers.in`, `ALLOW_INDEXING=false`). Switch to `https://effortsengineers.in` and `ALLOW_INDEXING=true` at production cutover, plus legacy 301 redirects. |
| **B3** | Forms and accounts untested live | **Partial (Mock Pass / Live Open)** | Backend mock suite (`npm run test:mock`) passed `13/13` suites (`116/116` tests). Live form submission, 5 MB file uploads, auth/reset, and real SMTP delivery remain untested on live dev/prod. |
| **B4** | Catalog looks like a generated grid (Grasso 85, Kirloskar 68) | **Open (Business Audit)** | `Database/02_seed.sql` contains `4 × 17 = 68` Kirloskar rows and `5 × 17 = 85` Grasso rows. Team confirmation required to remove any non-supplyable combinations. |
| **H1** | Business hours consistency | **Verified in Code** | Single shared `Footer.tsx` and `siteConfig.ts` (`Mon – Sat: 09:30 – 18:30 IST (Closed on Sundays)`). `app/about/page.js` has no conflicting hours text. |
| **H2** | Legacy wording on Custom Sourcing & dashboard | **Verified in Code** | `ProductSourcingClient.js` uses supplier-network / non-OEM wording; no `"15+ export destinations"` or `"24/7 hotline"` claims in active frontend/backend source. |
| **H3** | Warranty form fields vs Terms | **Verified in Code** | `WarrantyClaimForm.js` and `warranty.controller.js` support `invoice_reference`, `running_hours`, `issue`, and up to `5` attachments (5 MB max each) for photos/nameplate/operating logs. |
| **H4** | Unconfirmed sea transit estimates | **Resolved in Code** | Unconfirmed day counts removed from `EXPORT_DESTINATIONS` in `lib/siteConfig.ts` and `/global-reach`; replaced with `"Air & Sea — confirmed per order"`. |
| **H5** | In-house execution wording (incl. About) | **Verified in Code** | `app/about/page.js` consistently uses supplier-network and quality-coordination wording (`"coordinates parts-sourcing enquiries"`, `"Sourcing & Quality Coordination"`, `"Partner Capabilities"`). |
| **M1** | Repeated brand in product titles | **Resolved** | `getProductCardTitle` and `getProductDetailTitle` deduplicate prefixes and include series on cards. |
| **M2** | Missing part photos | **Improved / Partial** | `Oil Pump Assembly` now uses `oil-pump.jpg` (total 12 of 17 categories mapped to real photos). **`Crankshaft`**, **`Cylinder Head Cover`**, and **`Gudgeon Pin and Bush`** still show `"Product photo on request"` (no standalone photos in repo). *(Plus `Unloader and Capacity Control` and `Valve Spring and Cage` also have no mapped photo.)* |
| **M3** | Brochure PDF unreadable scan | **Resolved** | Replaced `public/brochure.pdf` with a 2-page text-based PDF (`Helvetica` / `Helvetica-Bold`) matching current contacts, positioning, and catalog ranges; verified text extraction. |
| **M4** | PIN `411016` missing on Shop No. 10 | **Resolved in Code** | `lib/siteConfig.ts` normalizes `businessAddress` to retain `411016` even if `NEXT_PUBLIC_ADDRESS` omits it. Verified `411016` in local `next start` across `/`, `/terms`, `/privacy`, and `/contact?brand=Bitzer` (including map iframe). Also update `NEXT_PUBLIC_ADDRESS` in Railway env vars. |
| **M5** | Services label mismatch | **Resolved** | Standardized to `"Compressor Services & Coordination"` across nav, footer, and page headings. |
| **M6** | Legal entity, GSTIN, returns & refunds | **Open (Legal/Business)** | `app/terms/page.js` and `app/privacy/page.js` still lack GSTIN, legal entity type, cancellation/return/refund clauses, data retention durations, and cookie (`ee_session`) / `localStorage` (`ee_quote_items`) / Google Maps iframe disclosures. |
| **L1** | Home heading unclear | **Verified** | `"Industrial Compressor Spare Parts Since 1986"`. |
| **L2** | Personal enquiry email vs `sales@` | **Open (Env/Mailbox Check)** | `effortsengineers-frontend/.env.local` still sets `NEXT_PUBLIC_PRIMARY_EMAIL="efforts.engineers@gmail.com"`, while `siteConfig.ts` defaults to `sales@effortsengineers.in` and `secondaryEmail` is `saurabh@effortsengineers.in`. Live mailbox delivery still requires testing. |
| **N1** | Doubled series counts on Home | **Resolved** | `countBrandSeries` counts `"Series:"` items only (`4, 5, 4, 8, 5, 3`). |
| **N2** | Gudgeon pin showed liner photo | **Resolved** | Removed from `CATEGORY_IMAGE_MAP`; displays `"Product photo on request"`. |

### B. Cycle 5 New Findings (`R1`–`R5`)

| # | Finding | Current Status | Evidence / Action |
| --- | --- | --- | --- |
| **R1** | Odd/incomplete model entries (`Carrier 06E` only `"06E"`, `Kirloskar PC` only `"PC 2"`, `Grasso` `"V HP"`, `KC 5` at end) | **Open (Catalog Audit)** | Confirmed in `Database/02_seed.sql`: `V HP` (line 86), `KC 5` (line 156), `PC` (line 171), and `06E` (line 245) are all flagged `'Verify with team'` in the `models` seed (`import_master_photo_sheet.sql` has full `06E 150`–`299` sizes, whereas `02_seed.sql` has `'06E'`). Needs catalog-owner sign-off and DB update. |
| **R2** | Home description said `"13+ industrial makes"` | **Resolved** | Updated `app/layout.tsx` meta description to `"17 industrial makes"`; `13+` has 0 remaining occurrences. |
| **R3** | `"Terms of Service"` vs `"Terms & Conditions"` | **Resolved** | Unified on `"Terms & Conditions"` across `Footer.tsx`, `EnquiryForm.js`, and `WarrantyClaimForm.js`; `"Terms of Service"` has 0 remaining occurrences. |
| **R4** | Page 1 `"Previous"` link pointed to same page | **Resolved** | `ProductsClient.js` now renders a non-link `<span aria-disabled="true">` when `page <= 1` (and for `Next` when `page >= totalPages`). |
| **R5** | Stored contact page copy linked brands to catalog | **Resolved in Code / Pending Deploy** | `Footer.tsx` is shared across `/contact` and all pages, routing all 11 enquiry-only makes to `/contact?brand=...`. Verify on `dev.effortsengineers.in` after deploying local changes. |

---

## 4. Verification Commands Run After Final Edit (16 December 2026)

- **Frontend TypeScript check:** `npx tsc --noEmit` in `effortsengineers-frontend` — **Passed** (exit code `0`).
- **Frontend production build:** `npm run build` in `effortsengineers-frontend` — **Passed** (exit code `0`, all 24 static pages and dynamic routes compiled).
- **Backend mock unit/API suite:** `npm run test:mock` (`USE_DB=false`) in `effortsengineers-backend` — **Passed** (**13/13 suites, 116/116 tests passed**).
- **Local `next start` SSR HTML verification:** Verified HTTP `200`, `411016=True`, `Terms & Conditions` present, `"Terms of Service"` absent across `/`, `/about`, `/services`, `/productsourcing`, `/global-reach`, `/warranty`, `/terms`, `/privacy`, and `/contact?brand=Bitzer`, and `"17 industrial makes"` (`13+` absent) on `/`.
- **Not run in this environment:** Live Railway deployment checks, live form/auth/upload E2E against PostgreSQL & SMTP, headless Chromium/mobile rendering (`/dev/audit` and Lighthouse), and production `USE_DB=true` database tests.

---

## 5. Mandatory Sign-Off Checklist Before Production Cutover

1. **Deploy & Verify Dev (`dev.effortsengineers.in`):** Push all local commits, run a clean Railway build/deploy (clearing any cached static `/terms`, `/privacy`, `/contact` pages), and ensure `NEXT_PUBLIC_ADDRESS` in Railway includes `411016`.
2. **Execute B3 & L2 Live Tests:** Submit every public form (Home, Contact, Services, Product Sourcing, Global Reach, Warranty with up to 5 files / 5 MB), test portal Register / Login / Forgot Password / Quote Builder / PDF quotation print, and confirm emails arrive at the target inbox (`sales@` vs `efforts.engineers@gmail.com` / `saurabh@`).
3. **Complete B4 & R1 Catalog Audit:** Review Kirloskar (`68`), Grasso (`85`), and the flagged models (`06E`, `PC`/`PC 2`, `KC 5`, `V HP`) with the sourcing team; unpublish or correct any non-supplyable items in PostgreSQL.
4. **Close M2 Photos (if desired before launch):** Shoot/upload real photos for `Crankshaft`, `Cylinder Head Cover`, and `Gudgeon Pin and Bush` (plus `Unloader and Capacity Control` and `Valve Spring and Cage`) or confirm `"Product photo on request"` is acceptable for initial launch.
5. **Close M6 Legal & Tax Updates:** Add confirmed GSTIN, registered entity name, cancellation/return/refund terms, concrete retention periods, and cookie (`ee_session`) / `localStorage` / Google Maps disclosures to `/terms` and `/privacy`.
6. **Run Mobile & Visual QA:** Open `https://dev.effortsengineers.in/dev/audit` across `Android` (`360×800`), `iPhone` (`390×844`), and `Tablet` (`768×1024`), run Lighthouse mobile checks, and verify on real devices.
7. **Cutover Config (B2):** In the production Railway service, set `BASE_URL=https://effortsengineers.in`, `ALLOW_INDEXING=true`, `NEXT_PUBLIC_ENABLE_AUDIT=false` (or unset), configure legacy 301 redirects, and re-run verification on `https://effortsengineers.in`.
