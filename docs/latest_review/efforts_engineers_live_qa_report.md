# Efforts Engineers Live QA Report

- Target: <https://dev.effortsengineers.in>
- Test date: 23 December 2026
- Browser: Chromium via the browser-automation workflow
- Scope: SEO, accessibility, performance, security, functional behavior, and responsive design

## Priority Summary

1. **Critical - SEO-01:** The development host is indexable (`index, follow`) and has self-referencing dev canonicals. This can create duplicate-content/search competition with the production website.
2. **Medium - SEC-01:** Core security headers are missing, and `x-powered-by: Next.js` is exposed.
3. **Medium - FUN-01:** The phone input has an invalid HTML `pattern`; Chromium logs a syntax error and accepts `123` as valid.
4. **Low - SEO-05:** Catalog product cards reuse a representative image across products. The alt text identifies it as representative, but the visual still looks product-specific.

## Resolution Update

- **SEO-01 - Resolved:** Dev-host detection now forces indexing off even when `ALLOW_INDEXING=true`. A dev-origin build emitted `noindex, nofollow`, `X-Robots-Tag: noindex, nofollow`, and a `/robots.txt` disallow rule. Production-origin builds still emitted `index, follow` and production canonicals.
- **SEC-01 - Resolved:** Next.js now emits CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. `poweredByHeader` is disabled. Chromium reloaded `/contact` with zero console errors and zero failed requests after allowing the Google Fonts hosts in CSP.
- **FUN-01 - Resolved:** The HTML phone pattern now escapes the hyphen under Chromium's `v` regex mode. The focused Playwright form test passed, including rejection of `123`.
- **SEO-05 - Resolved:** Representative catalog images now show a visible `Representative image` badge on catalog cards and product-detail pages. A focused Playwright catalog test passed.

## Prioritized QA Findings

| Test ID | Test description | Expected result | Actual result | Status | Severity | Recommended fix |
| --- | --- | --- | --- | --- | --- | --- |
| SEO-01 | Development indexing controls | Dev should emit `noindex, nofollow`, disallow `/`, and use production canonicals only on production | Homepage and public routes emit `index, follow`; canonicals point to `https://dev.effortsengineers.in/...`; robots.txt allows `/` | FAIL | Critical | Set `ALLOW_INDEXING=false` on the dev Railway service, redeploy, and verify meta robots and X-Robots-Tag. Keep indexing enabled only on production with `BASE_URL` set to the production origin. |
| SEO-02 | Page titles, descriptions, canonicals, and social metadata | Public pages should have unique titles/descriptions, canonical URLs, Open Graph, and Twitter tags | Tested `/`, `/products`, `/contact`, `/services`, `/productsourcing`, `/about`, `/warranty`, and `/global-reach`; all had language, unique titles/descriptions, canonicals, Open Graph, and Twitter card metadata | PASS | N/A | Keep the shared metadata pattern and review metadata whenever a page is added. |
| SEO-03 | Organization/LocalBusiness and Product structured data | Valid JSON-LD should describe the organization and product details | Organization/LocalBusiness JSON-LD was present on public pages. `/products/466` also emitted valid Product JSON-LD | PASS | N/A | Continue validating JSON-LD after catalog schema changes. |
| SEO-04 | Sitemap and robots endpoints | Endpoints should return 200, expose valid URLs, and avoid private routes | `/robots.txt`, `/sitemap.xml`, and `/llms.txt` returned 200. Sitemap contained 506 URL entries including static routes and product details | PASS | N/A | Keep sitemap generation monitored; verify production sitemap uses production URLs. |
| SEO-05 | Catalog product imagery | Product cards should use product-specific photos or clearly identify representative media | `/products/466` uses `/images/connecting-rods.jpg` with alt text `Representative Connecting Rod image, not product-specific`; desktop screenshot shows the same generic visual across multiple product cards | PARTIAL | Low | Replace generic media with product-specific photos. If representative media is retained, keep the representative label and avoid using the same image as a product-specific claim. |
| GEO-01 | AI/GEO discovery file | A public, canonical `llms.txt` should summarize the business and link to key pages | `/llms.txt` returned 200 with canonical URLs, business facts, catalog guidance, contact details, and citation guidance; `X-Robots-Tag: index, follow` was present | PASS | N/A | Keep facts synchronized with site configuration and add important new public pages. |
| A11Y-01 | Page language and heading structure | HTML should declare a language and each page should have a logical single H1 | Tested public routes declared `<html lang="en">`; each tested page had a single H1 and logical heading sequence | PASS | N/A | Preserve this pattern for future pages. |
| A11Y-02 | Form control names and labels | Visible inputs, selects, textareas, and buttons should have accessible names | The contact form controls had accessible names. The only control flagged by the DOM scan was the intentionally hidden honeypot input with `aria-hidden="true"` and `tabindex="-1"` | PASS | N/A | Keep visible labels/accessible names when form fields change. |
| A11Y-03 | Keyboard focus visibility | Keyboard users should reach controls in a logical order with visible focus | 24 Tab presses on `/contact` moved through header links, form controls, submit, and footer links without returning to body; focused elements showed visible outline/focus styling | PASS | N/A | Preserve visible focus styles and add a skip link if page structure changes significantly. |
| A11Y-04 | WCAG contrast | Text and controls should meet WCAG contrast requirements | Automated contrast calculation was not completed with a WCAG contrast engine | NOT TESTED | Unknown | Run an axe-core/Lighthouse contrast audit and manually verify low-contrast text in the header, footer, badges, and form states. |
| PERF-01 | Homepage load in Chromium | Homepage should load promptly with no failed requests | Chromium reported 533 ms browser load, 472 ms DOMContentLoaded, 12 resource entries, and no failed requests in the isolated homepage run | PASS | N/A | Continue monitoring with real-device and network-throttled tests. |
| PERF-02 | Field Core Web Vitals | LCP, CLS, and INP should meet Core Web Vitals thresholds | Browser API entries were unavailable in this test run; no field data or Lighthouse report was available | NOT TESTED | Unknown | Run Lighthouse or PageSpeed Insights and collect CrUX/field data for production. |
| SEC-01 | Security response headers | Responses should include CSP, HSTS, anti-MIME-sniffing, frame protection, referrer policy, permissions policy, and avoid framework disclosure | `curl` showed no CSP, HSTS, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, or Permissions-Policy. `x-powered-by: Next.js` was exposed | FAIL | Medium | Configure headers in Next.js/Railway. Add a CSP compatible with Next.js, `X-Content-Type-Options: nosniff`, frame protection via CSP `frame-ancestors`, `Referrer-Policy`, `Permissions-Policy`, and HSTS on production. Remove/disguise `x-powered-by`. |
| SEC-02 | Authenticated and penetration testing | Protected routes and session handling should resist unauthorized access and common attacks | Authenticated portal flows, session tampering, CSRF, authorization, and penetration testing were not performed | NOT TESTED | Unknown | Run authenticated authorization tests and a scoped penetration/security review on production-like infrastructure. |
| FUN-01 | Phone validation | Invalid phone values should be rejected with an accessible error; browser console should remain clean | Chromium logged `Pattern attribute value ... is not a valid regular expression`, and a phone value of `123` returned `checkValidity() === true` with no validation message | FAIL | Medium | Escape the hyphen in the HTML pattern or remove the HTML pattern and rely on the existing JavaScript validation. Re-test `123`, valid international numbers, and formatted numbers. |
| FUN-02 | Catalog search | Searching `Carrier` should return Carrier-only product cards | 24 product cards were visible and every card contained `Carrier`; no no-results state appeared | PASS | N/A | Keep the search test in automated E2E coverage. |
| FUN-03 | Contact form required and email validation | Empty required fields should focus/identify errors; invalid email should be rejected | Empty submit focused `name` and identified required errors for name, email, phone, brand, and part name. Invalid email was rejected with a browser message | PASS | N/A | Keep native validation and add visible inline error text for consistency. |
| FUN-04 | Quote builder flow | Adding a product should open a drawer containing the selected item | The selected Carrier item was added; direct handler invocation opened `.drawer-panel` with one `.drawer-item-card` | PASS | N/A | Keep E2E coverage for add, quantity update, remove, and submission. |
| RES-01 | Responsive layout | No horizontal overflow or clipped text at mobile, tablet, and desktop widths | `/products` had no overflow or clipped text at 320x568, 375x812, 768x1024, and 1440x900. Mobile and desktop screenshots showed no overlapping content | PASS | N/A | Continue testing 360px, 412px, 1024px, and landscape orientations after layout changes. |

## Additional Observations

- Public routes returned HTTP 200 in Chromium.
- At audit time, `/robots.txt` contained explicit allow rules for GPTBot, ChatGPT-User, ClaudeBot, PerplexityBot, Google-Extended, and CCBot. The resolved dev-origin build now returns a full-site disallow rule instead.
- At audit time, `/llms.txt` returned a canonical GEO summary and `X-Robots-Tag: index, follow`. The resolved dev-origin build returns 404 for that route, while production-origin builds keep it available.
- The isolated homepage run had no console errors or failed requests. Multi-route navigation produced aborted Next.js RSC prefetch requests, which were treated as expected navigation cancellations rather than reproducible page defects.
- The catalog is paginated and the sitemap contains 506 URLs, so the earlier one-page catalog concern is not present in the current live build.

## Not Tested / Cannot Be Fully Verified

- WCAG contrast with an automated axe/Lighthouse engine.
- Lighthouse/Core Web Vitals field metrics and real-world network throttling.
- Real mobile devices and OS/browser combinations beyond Chromium desktop emulation.
- Production hostname behavior and production-only environment variables.
- Authenticated portal authorization, session tampering, CSRF, and other penetration tests.
- Live enquiry or quotation submission to avoid creating customer records or external notifications.
- Third-party map, WhatsApp, Facebook, and external API behavior beyond link availability.

## Recommended Execution Order

1. Disable indexing on the dev Railway service and redeploy.
2. Fix the invalid phone pattern and re-run contact-form tests.
3. Add security headers, including CSP and production HSTS.
4. Replace representative catalog media with product-specific photos or consistently label representative media.
5. Run Lighthouse/PageSpeed and axe-core on production, then repeat responsive testing at 360px, 412px, 1024px, and landscape widths.
