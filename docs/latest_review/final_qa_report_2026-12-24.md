# Final QA & Launch Readiness Report — `https://dev.effortsengineers.in`

**Test Date:** 2026-12-24 (`17:39 UTC`)  
**Target Environment:** `https://dev.effortsengineers.in` (backend: `https://effortsengineers-backend-production.up.railway.app`)  
**Tools Used:** Playwright (Chromium desktop `1440×900`, mobile `360×800`, `390×844`, tablet `768×1024`), Lighthouse `13.9.1` (mobile), raw HTTP/header inspection, and static review of `d:\EffortsEngineers` + `d:\effortsengineers-automation`.

---

## Executive Verdict: **CONDITIONAL GO**

Core public flows, SEO fundamentals, security baseline, caching/bf-cache, and most mobile layouts pass cleanly with **zero console errors, zero JS page errors, zero failed network requests, and zero broken internal links**.

**Recommended before production launch:**
1. Fix **`/global-reach` mobile horizontal overflow** (`+110 px` to `+139 px` on phones).
2. Fix the **3 live accessibility defects** (`/products` unlabelled filter `<select>`s, `/contact` WhatsApp button contrast, `/auth/login` + `/auth/register` nested interactive elements inside `<label>`, modal `role="dialog"`, error `role="alert"`).
3. Commit and deploy the **5 uncommitted SEO fixes** currently only in the local working tree (`not-found.js`, `robots.js`, `sitemap.js`, `products/page.js`, `products/[id]/page.js`).
4. Confirm **`ALLOW_DEV_INDEXING`** strategy so `dev.effortsengineers.in` does not compete with a separate production domain once live.
5. Complete the **staging smoke tests** listed in Section 9 (authenticated client/admin portals, live form submission & email delivery, attachment upload, real-device Safari/Android checks).

---

## 1. Live Retest Snapshot

### 1.1 Lighthouse Mobile Scores (`13.9.1`)

| Page | Perf | A11y | BP | SEO | Agentic | FCP | LCP | TBT | CLS | TTFB | `bf-cache` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `/` *(latest)* | **86** | **100** | 100 | 100 | 100 | 2.0 s | 2.0 s | 480 ms | 0 | 90 ms | PASS |
| `/warranty` *(latest)* | **98** | **100** | 100 | 100 | 100 | 1.9 s | 1.9 s | 50 ms | 0 | 90 ms | PASS |
| `/services` *(latest)* | **98** | **100** | 100 | 100 | 100 | 1.9 s | 1.9 s | 100 ms | 0 | 90 ms | PASS |
| `/products/466` *(latest)* | **91** | **100** | 100 | 100 | 100 | 1.9 s | **3.3 s** | 30 ms | 0 | 120 ms | PASS |
| `/products` *(earlier run)* | **93** | **95** | 100 | 100 | **67** | 2.0 s | 2.0 s | 230 ms | 0 | 190 ms | PASS |
| `/contact` *(earlier run)* | **98** | **97** | 100 | 100 | 100 | 1.8 s | 1.8 s | 40 ms | 0 | 100 ms | PASS |
| `/auth/login` *(earlier run)* | **97** | **98** | 100 | 69* | 100 | 1.8 s | 1.8 s | 150 ms | 0 | 90 ms | PASS |

*\*Expected on `/auth/login` because `/auth` is intentionally disallowed in `robots.txt`.*

### 1.2 Route, Endpoint & Interactive Checks

- **15 rendered routes checked** (`/`, `/about`, `/services`, `/productsourcing`, `/global-reach`, `/products`, `/products?page=2`, `/products?brand=Carrier`, `/products/466`, `/warranty`, `/contact`, `/privacy`, `/terms`, `/auth/login`, `/auth/register`): all HTTP **`200`**, `1` `<h1>`, **`0` heading skips**, footer uses **`<h2>`**, **`0` missing `alt`**, **`0` duplicate IDs**, **`0` placeholder strings (`(sizes to add)`, `TBD`, `TODO`, `lorem ipsum`)**, `og:image` and `twitter:title` present on all 15 routes.
- **Endpoints:**
  - `/robots.txt` → `200`, `text/plain`, blocks `/admin`, `/client`, `/auth`, `/api`, **`/dev`**, allows AI crawlers (`GPTBot`, `ChatGPT-User`, `ClaudeBot`, `PerplexityBot`, `Google-Extended`, `CCBot`), declares `Sitemap`.
  - `/sitemap.xml` → `200`, `application/xml`, **`506` URLs**, `lastmod` present.
  - `/llms.txt` → `200`, `text/plain; charset=utf-8`, `X-Robots-Tag: index, follow`, `Cache-Control: public, max-age=3600, s-maxage=86400` (`1,520` bytes).
  - `/brochure.pdf` → `200`, `application/pdf` (`201,314` bytes).
  - `/favicon.ico` → `200`, `image/x-icon` (`15,406` bytes).
- **Legacy `.html` redirects (all HTTP `301`):** `/index.html` → `/`, `/about.html` & `/About.html` → `/about`, `/products.html` → `/products`, `/contact.html` → `/contact`, `/services.html` → `/services`, `/warranty.html` → `/warranty`.
- **Internal links:** `29` unique internal paths checked → **`0` broken**.
- **Runtime errors:** **`0` console errors**, **`0` JS page errors**, **`0` failed HTTP ≥400 requests**.
- **Interactive widgets:** Quote Builder drawer opens & closes; AI chatbot opens (input has label/placeholder); Brand Ranges `<details>` accordions (`6`) toggle cleanly; Warranty FAQ `<details>` accordions (`4`) toggle cleanly; Mobile nav toggle & dropdown open cleanly at `390×844`.

---

## 2. Positive Points

1. **Strong SEO foundation live (`e03ef9a`):** Distinct titles/descriptions (`<155` chars), self-canonicals (including `/products?page=2`), `noindex, follow` on filtered catalog URLs, valid JSON-LD across all pages with trimmed `streetAddress`, `logo`, `image`, `CollectionPage`, `Product` (with `url`), and `FAQPage`.
2. **Heading hierarchy fixed site-wide:** Zero heading skips across all 15 tested routes after updating footer headings from `<h4>` to `<h2>`.
3. **Cache-Control & Back/Forward Cache:** Public HTML and RSC requests return `public, max-age=0, must-revalidate` (`bf-cache: 1` on every Lighthouse run); `/auth/*` routes are excluded from the public rule.
4. **Security headers baseline:** `HSTS` (`max-age=31536000; includeSubDomains`), `CSP`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `X-Powered-By` hidden on all routes.
5. **Clean catalog & legal pages:** 24 products/page across 21 pages (`496` products), representative-image notices, consistent business hours (`Mon – Sat: 09:30 – 18:30 IST`), `/terms` and `/privacy` accessible and underlined.
6. **Robust client-side validation:** `/contact` RFQ form blocks empty submit, bad email, bad phone, qty `0`, and disallowed `.exe` attachments with accessible feedback.
7. **Zero runtime instability:** No console errors, JS exceptions, failed requests, duplicate IDs, or broken internal links observed.

---

## 3. Gaps / Issues Found

| Severity | Area | Issue & Evidence | Location / Recommended Fix |
| :---: | :--- | :--- | :--- |
| **P1 (High)** | Mobile Layout | **`/global-reach` overflows horizontally on phones:** `scrollWidth: 499 px` at `360×800` (`+139 px`) and `500 px` at `390×844` (`+110 px`). Tablet `768×1024` is OK. | [page.js](file:///d:/EffortsEngineers/effortsengineers-frontend/app/global-reach/page.js#L30-L71) — ensure table wrapper and grid containers have `min-width: 0; max-width: 100%`, reduce mobile padding on the table card (`clamp(16px, 4vw, 35px)`), and stack `.export-stats-grid` to `1fr`/`2fr` cleanly below `480px`. |
| **P1 (High)** | Accessibility / Agentic | **`/products` filter `<select>` dropdowns lack accessible names** (`select-name`, 2 items; lowers A11y to `95` and Agentic Browsing to `67`). Repeats on `?page=2` and `?brand=Carrier`. | `app/products/ProductsClient.js` — add `aria-label="Filter by brand"` and `aria-label="Filter by category"` (or visible `<label>`s). |
| **P1 (High)** | Accessibility | **`/contact` `"Message on WhatsApp"` button fails contrast** (`#ffffff` on `#22c55e` = **`2.27:1`**, requires `4.5:1`). | `app/contact/ContactClient.js` — darken background to `#15803d` (`5.02:1` with white) or `#166534` (`7.13:1`). |
| **P1 (High)** | Accessibility | **`/auth/login` nested interactive controls & missing ARIA:** `Forgot Password?` and password toggle `<button>` sit inside the Password `<label>` (breaking password field's accessible name to `'••••••••'`); modal lacks `role="dialog"` / `aria-modal="true"` / `aria-label="Close"` on `✕` / `Escape` handling; error banner lacks `role="alert"`. | [page.js](file:///d:/EffortsEngineers/effortsengineers-frontend/app/auth/login/page.js#L156-L303) — move both buttons outside `<label>`, add `htmlFor`/`id`, `aria-label` on toggle & close buttons, `role="dialog" aria-modal="true"`, and `role="alert"` on errors. |
| **P2 (Med)** | Accessibility | **`/auth/register` has 1 nested interactive element inside `<label>`** (password show/hide toggle). | [page.js](file:///d:/EffortsEngineers/effortsengineers-frontend/app/auth/register/page.js#L156-L186) — move toggle button outside `<label>`, add `aria-label` and `htmlFor`/`id`. |
| **P2 (Med)** | Deployment Drift | **5 local SEO fixes are uncommitted / not yet live:** live 404 still returns Home's `<title>` and `canonical: https://dev.effortsengineers.in`; `BreadcrumbList` JSON-LD, dynamic `robots.js`, cached `sitemap.js`, and React `cache()` dedup are not yet deployed. | Commit & deploy `not-found.js`, `robots.js`, `sitemap.js`, `products/page.js`, and `products/[id]/page.js`. |
| **P2 (Med)** | SEO (`/dev/audit`) | `/dev/audit` returns `noindex, nofollow` (good) **but still inherits `canonical: https://dev.effortsengineers.in`** (`/`). | [layout.js](file:///d:/EffortsEngineers/effortsengineers-frontend/app/dev/audit/layout.js) — add `alternates: { canonical: null }`. |
| **P2 (Med)** | Performance | **Render-blocking Google Fonts CSS `@import`** (`620–990 ms` est. savings on all pages); **`/products/466` LCP is `3.3 s`** (above `2.5 s` target); **`/` TBT is `480–630 ms`**. | Replace `@import` in [globals.css](file:///d:/EffortsEngineers/effortsengineers-frontend/app/globals.css#L1) with `next/font/google` (`Plus_Jakarta_Sans`, `Space_Grotesk`); preload LCP product image / defer non-critical scripts on `/`. |
| **P2 (Med)** | Accessibility | **Quote Builder drawer** (`.drawer-panel`) has `role: null` (missing dialog semantics / focus trap / Escape close). | `components/QuoteBuilderDrawer.js` — add `role="dialog" aria-modal="true" aria-labelledby="..."` and Escape handler. |
| **P3 (Low)** | Accessibility | **Repeated `"View parts →"` links** (6 identical names on `/` and `/products`) lack brand-specific `aria-label`s. | [BrandRangesSection.js](file:///d:/EffortsEngineers/effortsengineers-frontend/components/BrandRangesSection.js#L30-L35) — add `aria-label={`View ${brand} parts`}`. |
| **P3 (Low)** | Accessibility | **Top-bar dark focus outline** (`1px auto rgb(16,16,16)` on `#0f172a` navy) is hard to see when tabbing. | [globals.css](file:///d:/EffortsEngineers/effortsengineers-frontend/app/globals.css#L109-L123) — add `.announcement-right a:focus-visible { outline: 2px solid #38bdf8; outline-offset: 2px; }`. |
| **P3 (Low)** | Performance | **`/contact` total payload is `708 KiB`** (~`333 KiB` Google Maps embed scripts loaded eagerly). | `app/contact/ContactClient.js` — add `loading="lazy"` or click-to-load facade for the map iframe. |
| **P3 (Low)** | Security Hardening | `CSP` `script-src` allows `'unsafe-inline'` and `'unsafe-eval'`. | Plan nonce-based CSP (`proxy.js` / headers) post-launch, removing `'unsafe-eval'` in production. |
| **P3 (Low)** | Strategy | `ALLOW_DEV_INDEXING` keeps `dev.effortsengineers.in` indexable (`index, follow`). | Disable before launching a separate production domain so both domains do not compete in search. |

---

## 4. Mobile View Summary (`360×800`, `390×844`, `768×1024`)

- **12 of 13 routes pass cleanly** with **`0 px` horizontal overflow** and **`0` text `< 12px`** at all 3 viewports (`/`, `/products`, `/products/466`, `/services`, `/about`, `/warranty`, `/contact`, `/productsourcing`, `/privacy`, `/terms`, `/auth/login`, `/auth/register`).
- **1 failure:** **`/global-reach`** overflows horizontally at **`360×800` (`499 px` / `+139 px`)** and **`390×844` (`500 px` / `+110 px`)**; passes at `768×1024`.
- **Mobile navigation:** Hamburger menu toggle and dropdown expansion work properly at `390×844`.
- **Touch targets:** Lighthouse `target-size` passes on all audited pages; minor compact controls remain on `/auth/login` (`Forgot Password?`: `115×15 px`, password toggle: `31×31 px`).

---

## 5. Accessibility Summary

- **100 / 100 Lighthouse Accessibility** on `/`, `/warranty`, `/services`, and `/products/466`.
- **Real defects still live on 4 interactive pages/widgets:**
  - `/products` → 2 unlabelled filter `<select>`s (also hurts `agent-accessibility-tree`).
  - `/contact` → WhatsApp button contrast `2.27:1`.
  - `/auth/login` & `/auth/register` → buttons nested inside `<label>`, missing `aria-label` on icon/close buttons, missing `role="dialog"` on forgot-password modal, missing `role="alert"` on login error banner.
  - `QuoteBuilderDrawer` → missing `role="dialog"` / `aria-modal="true"`.
- **Minor polish:** Brand-specific `aria-label`s on `"View parts →"` and light `:focus-visible` outline on the dark top announcement bar.

---

## 6. Enhancement Implementation Plan

### Phase 1 — Pre-Launch Fixes (0.5–1 day)
1. Fix `/global-reach` mobile overflow (`min-width: 0`, responsive padding & table wrapper).
2. Fix `/products` filter `<select>` `aria-label`s.
3. Darken `/contact` `"Message on WhatsApp"` button (`#15803d`).
4. Refactor `/auth/login` & `/auth/register` password `<label>`, add `aria-label`, `role="dialog"`, `role="alert"`, Escape handler.
5. Add `role="dialog"`, `aria-modal="true"`, Escape handler to `QuoteBuilderDrawer`.
6. Add `alternates: { canonical: null }` to `app/dev/audit/layout.js`.
7. Commit & deploy the 5 pending SEO files (`not-found.js`, `robots.js`, `sitemap.js`, `products/page.js`, `products/[id]/page.js`).

### Phase 2 — Performance & Polish (1–2 days post-launch)
1. Migrate Google Fonts from CSS `@import` to `next/font/google` in `app/layout.tsx` (eliminates `620–990 ms` render-blocking request; targets LCP `< 2.5 s` on `/products/[id]` and higher Perf on `/`).
2. Lazy-load / click-to-load facade for Google Maps iframe on `/contact`.
3. Add brand-specific `aria-label`s on `"View parts →"` and high-contrast `:focus-visible` on dark top bar links.
4. Profile & reduce `/` hydration TBT (`480 ms`) by deferring offscreen client widgets (chatbot / drawer).

### Phase 3 — Hardening & Growth (ongoing)
1. Replace `'unsafe-eval'` / tighten CSP with nonces in production.
2. Add real product photography (gradually replacing generic representative images so `Product.image` JSON-LD and OG cards become product-specific).
3. Add server-side observability / uptime alerting and error tracking (e.g., Sentry) on both frontend and Railway backend.

---

## 7. Automation Test Enhancement Plan (`d:\effortsengineers-automation`)

Existing suite has strong POM structure (`pages/*`, `fixtures/*`, mocked `client-portal.spec.ts`, comprehensive `seo.spec.ts`), **with these high-value additions recommended:**

1. **Enable mobile projects** in [playwright.config.ts](file:///d:/effortsengineers-automation/playwright.config.ts#L52-L60) — uncomment `Mobile Chrome` (`Pixel 5`) and add a `360×800` Android profile.
2. **Expand [mobile.spec.ts](file:///d:/effortsengineers-automation/tests/e2e/mobile.spec.ts)** — assert zero horizontal overflow (`scrollWidth <= clientWidth + 1`) across **all 13 public routes** (this would have caught `/global-reach` immediately!).
3. **Add `@axe-core/playwright` (`tests/e2e/a11y.spec.ts`)** — run automated WCAG 2.1 AA scans across `/`, `/products`, `/products/[id]`, `/contact`, `/warranty`, `/global-reach`, `/auth/login`, `/auth/register`, and open modal/drawer states (would have caught `select-name`, WhatsApp contrast, nested `<button>` in `<label>`, and missing `role="dialog"`).
4. **Harden [auth.spec.ts](file:///d:/effortsengineers-automation/tests/e2e/auth.spec.ts) & [client-portal.spec.ts](file:///d:/effortsengineers-automation/tests/e2e/client-portal.spec.ts)** — assert accessible role locators (e.g., `getByRole('button', { name: 'Forgot Password?' })`, `getByLabel('Password *')`), `Escape` closes Forgot Password modal, and `role="alert"` on invalid-credential banner.
5. **Expand [seo.spec.ts](file:///d:/effortsengineers-automation/tests/e2e/seo.spec.ts)** — add `/products?page=2`, `/products?brand=Carrier` (`noindex, follow`), `/dev/audit` (`noindex` + no `/` canonical), 404 page (`404`, `noindex`, no `/` canonical), `BreadcrumbList` JSON-LD, trimmed `streetAddress`, and `og:image`/`twitter:title` checks.
6. **Add `securitypolicyviolation` & console-error fixtures** in `fixtures/fixtures.ts` so every test automatically fails on unexpected console errors, page errors, HTTP ≥500s, or CSP violations.
7. **Add CI Lighthouse budgets (`lhci`)** on `/`, `/products`, `/products/[id]`, `/contact` with minimum floors: `Perf >= 85`, `A11y >= 98`, `BP = 100`, `SEO = 100`, `LCP <= 2.5s`, `CLS = 0`.
8. **Add visual regression snapshots (`toHaveScreenshot()`)** for hero, catalog grid, `/global-reach` mobile table, and footer on Chromium.
9. **Separate staging-live smoke suite (`@live-smoke`)** using dedicated test credentials for real backend end-to-end verification (never mocked) on release candidates.

---

## 8. Untested Areas & Recommended Fix / Verification

| Untested Area | Why Not Tested | Recommended Verification / Fix |
| --- | :--- | :--- |
| **Authenticated Client Portal** (`/client/dashboard`, `/client/catalog`, `/client/orders`, `/client/quotation`) | No staging client credentials provided. | Create a dedicated read-only/test client account in staging; verify login, token refresh, printable quotation view, order history, and logout end-to-end. |
| **Authenticated Admin Portal & RBAC** (`/admin/*` CRUD, photo upload, status updates) | No admin credentials provided. | Verify with a staging admin account + confirm non-admin client receives `403` on all `/admin` APIs and redirects on `/admin/*` UI routes. |
| **Live RFQ, Warranty & Registration Submissions + Email Delivery** | Avoided spamming production/dev database & emails. | Run against a staging mailbox: submit RFQ with attachment, verify DB record + confirmation email + admin notification email, then clean up test row. |
| **Forgot-Password Email & Reset-Token Flow (real API)** | Avoided triggering outbound reset emails. | Test end-to-end with staging test inbox: request reset, click link (`?resetToken=...`), enforce password rules, verify new password login and old token rejection. |
| **Cross-Browser (Firefox, WebKit/Safari) & Physical Devices** | Retest ran on headless Chromium only. | Run `npx playwright test --project=firefox --project=webkit` in `effortsengineers-automation` + spot-check iOS Safari (safe-area inset dock, sticky nav, form zoom) and Android Chrome. |
| **Screen Reader Manual Pass (NVDA / VoiceOver)** | Automated tools cannot verify full announcement ergonomics. | Manual keyboard + screen-reader pass on main nav dropdowns, RFQ errors, Login modal, Quote Builder drawer, and Warranty FAQ accordion. |
| **Backend Load, Rate Limiting, Security/Pen Test & Backups** | Out of scope for browser QA. | Test API rate limits on `/auth/login`, `/inquiries`, `/warranty`; verify DB backup restoration drill; verify CORS allow-list and file upload MIME/size enforcement server-side. |
| **Analytics / Search Console Verification** | No GSC/analytics access. | Verify sitemap submission, indexing status, and zero crawl errors in Google Search Console immediately after production DNS cutover. |
| **Product Detail Sample Coverage** | Tested `/products/466` (placeholder image). | Test a product **with a real custom photo** (verify `Product.image` JSON-LD, `og:image`, and `naturalWidth > 0`) and a **non-existent ID** (`/products/999999` → HTTP `404`). |

---

## 9. Production Launch Go/No-Go Checklist

- [ ] Fix `/global-reach` mobile overflow (`360×800`, `390×844`).
- [ ] Fix `/products` filter `<select>` `aria-label`s.
- [ ] Fix `/contact` `"Message on WhatsApp"` contrast (`>= 4.5:1`).
- [ ] Fix `/auth/login` & `/auth/register` label nesting, `aria-label`s, `role="dialog"`, and `role="alert"`.
- [ ] Commit & deploy the 5 pending SEO files (`not-found.js`, `robots.js`, `sitemap.js`, `products/page.js`, `products/[id]/page.js`) + `app/dev/audit/layout.js` canonical fix.
- [ ] Confirm production `BASE_URL`, `ALLOW_INDEXING=true`, and disable `ALLOW_DEV_INDEXING` on `dev.effortsengineers.in` if separate domains coexist.
- [ ] Verify end-to-end staging tests: Client Portal, Admin Portal, live RFQ + Warranty submission + email receipt, password reset email, and custom-photo product detail page.
- [ ] Confirm Railway DB backups, env secrets, CORS origins, and HTTPS/DNS cutover plan.
- [ ] Re-run `effortsengineers-automation` (`chromium`, `firefox`, `webkit`, mobile) and submit `/sitemap.xml` in Google Search Console after launch.
