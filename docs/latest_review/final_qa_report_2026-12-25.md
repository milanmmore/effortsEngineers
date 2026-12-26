# Final QA & Pre-Launch Readiness Report — `https://dev.effortsengineers.in`

**Report Date:** 25 December 2026  
**Deployed Commit Verified:** `4115eba` (`Final changes 24-dec`)  
**Supersedes:** `final_qa_report_2026-12-24.md`  
**Verdict:** **CONDITIONAL GO (All Technical/Code Blockers Fixed & Live — Operational/Catalog Sign-Off Pending)**

---

## 1. What Changed Since 24 December 2026

All 4 previously open P1/P2 mobile & accessibility blockers and all 5 pending SEO fixes from 24 December are now **committed (`4115eba`), deployed, and verified live** on `https://dev.effortsengineers.in`:

- **`/global-reach` mobile horizontal overflow:** **FIXED LIVE** (`360/360 px` at `360×800`, `390/390 px` at `390×844` — previously `499 px` / `500 px`).
- **`/products` filter `<select>` accessible names:** **FIXED LIVE** (`["Filter by brand", "Filter by category"]`; Agentic Browsing jumped **`67 → 100`**, Accessibility **`95 → 100`**).
- **`/contact` `"Message on WhatsApp"` contrast:** **FIXED LIVE** (`#ffffff` on `#15803d` = **`5.02:1`**; Accessibility jumped **`97 → 100`**).
- **`/auth/login` & `/auth/register` accessibility:** **FIXED LIVE** (`0` buttons nested inside `<label>`, `#login-password` / `#register-password` wired with `htmlFor`/`id`, `Forgot Password?` accessible by role, `aria-label` + `aria-pressed` on toggles, modal `role="dialog"` + `aria-modal="true"` + `Escape` close, `role="alert"` on error banner; Login Accessibility jumped **`98 → 100`**).
- **SEO deployment complete (`99 / 100`):** `404` custom title/`noindex`/no canonical, dynamic `robots.txt` blocking `/dev`, cached `sitemap.xml` (`506` URLs with `lastmod`), `BreadcrumbList` JSON-LD on `/products` & `/products/[id]`, trimmed `streetAddress`, `logo`/`image` JSON-LD, footer `<h2>` headings.
- **Cycle 7 items confirmed resolved live:** `H2` (zero `"(sizes to add)"`), `H4` (GSTIN, legal entity, cancellation/return/refund clauses, `411016` on `/terms`), `M1` (pagination 24/page), `M3`, `M4`, `M5`, `M6`, `M7`, `M8`, `M11`, `M12`, `N1`, `N2`, `L5`.

---

## 2. Live Lighthouse `13.9.1` Mobile Scores (`2026-12-25`)

| Page | Perf | A11y | BP | SEO | Agentic | FCP | LCP | TBT | CLS | TTFB | `bf-cache` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| **`/`** | **98** | **100** | **100** | **100** | **100** | 2.0 s | 2.0 s | 30 ms | 0 | 100 ms | PASS |
| **`/products`** | **97** | **100** | **100** | **100** | **100** | 2.0 s | 2.0 s | 120 ms | 0 | 190 ms | PASS |
| **`/contact`** | **98** | **100** | **100** | **100** | **100** | 1.8 s | 1.8 s | 20 ms | 0 | 80 ms | PASS |
| **`/auth/login`** | **98** | **100** | **100** | 69* | **100** | 1.8 s | 1.8 s | 10 ms | 0.002 | 80 ms | PASS |
| **`/global-reach`** | **99** | **97** | **100** | **100** | **100** | 1.8 s | 1.8 s | 10 ms | 0 | 90 ms | PASS |

*\*Expected on `/auth/login` (`is-crawlable` because `/auth` is intentionally disallowed in `robots.txt`).*

**Highlights:** Every single audited page scores **97–99 Performance**, **100 Best Practices**, **100 Agentic Browsing**, **`CLS ≤ 0.002`**, **`TBT ≤ 120 ms`**, and **`bf-cache: PASS`**.

---

## 3. Remaining Open Items

### A. Pre-Launch Operational & Business Sign-Off (Required Before DNS Cutover)

| ID | Area | Status | Action Required | Owner |
| :---: | :--- | :---: | :--- | :--- |
| **H1** | Dev Indexing | Open *(intentional)* | Remove `ALLOW_DEV_INDEXING` on `dev.effortsengineers.in` before production launch; set `BASE_URL=https://effortsengineers.in` & `ALLOW_INDEXING=true` on production. | Dev Ops |
| **H5** | Live Forms & Email | Open | Submit live test RFQ, Warranty (multi-file upload), Registration, and Forgot-Password flows to production inbox; confirm SPF/DKIM/DMARC & reply-to. | QA / Dev Ops |
| **H7 / N3** | Catalog Data Audit | Open | Complete sourcing team sign-off against Parts Photo Master Sheet (Kirloskar 68, Grasso 85, Carrier 06E, KC5, V HP, single-model series). | Sourcing / Catalog |
| **H6** | 301 Redirects | Partial | 7 legacy `.html` routes verified (`301`). Verify any remaining old-site URLs, `www`, and trailing slashes before DNS cutover. | Dev Ops |
| **H3** | Real Product Photos | Partial | `components.jpeg` replaced by category-specific representative images. Add real per-part photos progressively for top-enquired SKUs. | Content |

### B. Minor Code / Content Polish (Low Risk — Post-Launch or Quick Patch)

| ID | Area | Finding | Recommended Fix |
| :---: | :--- | :--- | :--- |
| **C8-1** | A11y (`/global-reach`) | 4 `"Availability varies"` spans use `var(--text-dim)` (`#94a3b8` on `#fff` = **`2.56:1`**; accounts for A11y `97`). | Switch to `var(--text-muted)` (`#475569` = `7.58:1`) in `app/global-reach/page.js`. |
| **C8-2** | SEO (`/dev/audit`) | Already `noindex, nofollow`, but still inherits `/` canonical. | Add `alternates: { canonical: null }` to `app/dev/audit/layout.js`. |
| **C8-3** | A11y (widgets) | `QuoteBuilderDrawer` lacks `role="dialog"` / `aria-modal="true"`; 6 `"View parts →"` links lack brand-specific `aria-label`s; dark top-bar focus outline is low contrast. | Add dialog semantics, `aria-label={`View ${brand} parts`}`, and light `:focus-visible` outline. |
| **C8-4** | Performance | Render-blocking Google Fonts CSS `@import` (`220–960 ms` est. savings); `/contact` Google Maps JS (~`333 KiB`). | Migrate fonts to `next/font/google`; add click-to-load facade for map iframe. |
| **M2** | Content | Home still shows `"40+ Years"` (exact span 1986→2026 is 40 years). | Update to `"40 Years"` or `"Since 1986"`. |
| **M9** | Operations | Freight transit estimates remain indicative. | Confirm with freight forwarder or keep `"indicative"` wording prominent. |
| **M10** | Legal / Terms | `/terms` mentions `"online pricing indicators"` though no prices are displayed online. | Remove phrase from `/terms` unless pricing indicators are added. |
| **L1–L4** | Brand Polish | `saurabh@` shown instead of `sales@` (`L1`); social links beyond Facebook (`L2`); emoji consistency (`L3`); client references (`L4`). | Address as operational/marketing priority post-launch. |

---

## 4. Automation Suite Enhancements (`d:\effortsengineers-automation`)

1. Enable `Mobile Chrome` (`Pixel 5`) and a `360×800` profile in `playwright.config.ts`.
2. Expand `mobile.spec.ts` to assert zero horizontal overflow across all 13 public routes.
3. Add `@axe-core/playwright` (`tests/e2e/a11y.spec.ts`) scanning all core pages and open modals/drawers (would immediately flag `C8-1` contrast and `C8-3` dialog semantics).
4. Add `Escape` modal close, `role="alert"`, and `getByLabel('Password *')` assertions to `auth.spec.ts` / `client-portal.spec.ts`.
5. Expand `seo.spec.ts` for `/products?page=2`, `/products?brand=Carrier`, `404` metadata, `/dev/audit`, `BreadcrumbList`, and trimmed `streetAddress`.
6. Add console/pageerror/`securitypolicyviolation` listeners in `fixtures/fixtures.ts` and CI Lighthouse budgets (`Perf >= 90`, `A11y >= 98`, `BP = 100`, `SEO = 100`, `CLS <= 0.05`).

---

## 5. Untested Areas & Recommended Verification

- **Authenticated Client Portal (`/client/*`) & Admin Portal (`/admin/*` RBAC/CRUD):** Test with dedicated staging client + admin accounts (confirm `403` for client hitting `/admin` APIs).
- **Live Email Delivery & Attachments:** Submit real RFQ + Warranty (5-file upload) + Registration + Forgot Password reset flow against staging/prod mailbox; verify SPF/DKIM/DMARC.
- **Cross-Browser & Real Devices:** Run Firefox/WebKit suites + physical iOS Safari (safe-area insets, sticky header) and Android Chrome (`360px`).
- **Manual Screen Reader Pass (NVDA / VoiceOver):** Spot-check nav dropdowns, RFQ errors, Quote Builder drawer, and Login modal.
- **Backend Load, Rate Limits & DB Backups:** Verify API rate limits on `/auth/login`, `/inquiries`, `/warranty`, CORS allow-list, and DB backup restore drill.
- **Custom-Photo Product Detail Page & Invalid ID:** Verify one SKU with a real non-placeholder photo and confirm `/products/999999` returns HTTP `404`.
- **Google Search Console Cutover:** Submit production sitemap after DNS switch and monitor crawl/404 logs for 48 hours.

---

## 6. Final Production Launch Checklist

- [x] Fix `/global-reach` mobile overflow (`360×800`, `390×844`).
- [x] Fix `/products` filter `<select>` `aria-label`s (`Agentic: 100`).
- [x] Fix `/contact` `"Message on WhatsApp"` contrast (`5.02:1`).
- [x] Fix `/auth/login` & `/auth/register` label nesting, `aria-label`, `role="dialog"`, `role="alert"`.
- [x] Deploy SEO fixes (`404` metadata, dynamic `robots.txt` blocking `/dev`, cached `sitemap.xml`, `BreadcrumbList`, trimmed `streetAddress`, footer `<h2>`).
- [x] Verify `H2` (zero placeholder text) and `H4` (GSTIN, entity, cancellation/return/refund, `411016` on `/terms`).
- [x] Verify Lighthouse mobile budgets (`Perf 97–99`, `A11y 97–100`, `BP 100`, `SEO 100`, `bf-cache: PASS`).
- [ ] Optional quick patch: `C8-1` (`/global-reach` `"Availability varies"` contrast), `C8-2` (`/dev/audit` canonical), `M2` (`"40+ Years"`), `M10` (`"online pricing indicators"`).
- [ ] Complete `H5` (live form + email delivery), `H7` (catalog sourcing sign-off), `H6` (full old-site 301 map).
- [ ] Set production env vars (`BASE_URL=https://effortsengineers.in`, `ALLOW_INDEXING=true`) and remove `ALLOW_DEV_INDEXING` on dev (`H1`).
- [ ] Execute DNS cutover, submit `sitemap.xml` in Search Console, send 1 live post-launch test enquiry, and monitor 48 hours.
