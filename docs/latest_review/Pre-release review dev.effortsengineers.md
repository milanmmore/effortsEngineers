# Pre-release review: dev.effortsengineers.in

Reviewed 13 December 2026

## Verdict and scope

**Not ready to release yet.** The content is largely clear and careful, but the brand-coverage claims, the production SEO settings and end-to-end form testing need to be closed first.

This review is based on page text, links and page metadata. The following limits apply:

- **Mobile view and look and feel were not visually verified.** A checklist is given below.
- **No forms, login, registration or quote builder actions were executed.**
- **Some pages came from stored copies dated 1 to 19 November** (about, contact, services, custom sourcing, global reach, warranty, login, dashboard). Re-check findings from those pages on the current build. Home, privacy, terms, filtered catalog and product detail pages had no stored-copy date.

## Positive points

| Area | What works well |
| --- | --- |
| Positioning | Honest wording: sourcing through a supplier network, non-OEM disclaimer, no implied certification. |
| Navigation | Simple grouped menu (Solutions & Spares, Company & Support) with a short description under each item. |
| Contact options | Phone, email, WhatsApp, two addresses with map links, and enquiry forms on the main pages. |
| Enquiry form | Captures make, model, part, quantity, urgency and destination, and accepts a nameplate photo or drawing. |
| Catalog | Brand and category filters, pagination, product detail pages, quote cart and a helpful empty state for brands with no listings. |
| Images | Generic photos are labelled as representative, so buyers are not misled. |
| Trust content | How It Works steps, company timeline, industries served, export table and scenarios labelled as illustrative. |
| Legal | Privacy policy and terms exist, both dated November 2026. |
| SEO basics | Page-specific titles and descriptions, canonical tags, and the home page is kept out of search on dev. |

## Fix before release

### Blockers

| # | Issue | Action |
| --- | --- | --- |
| B1 | Home says the Published Catalog Model Ranges are represented by current listings, and includes Bitzer, Bock and Daikin. The Bitzer filter shows **0 products**. | Add the listings, or move these brands to a "sourced on enquiry" section. Check Bock and Daikin too. |
| B2 | Canonical links point to the dev domain, and dev is set to noindex. | For production set `BASE_URL=https://effortsengineers.in` and `ALLOW_INDEXING=true`. Verify robots.txt, sitemap and canonicals. Add 301 redirects from old site URLs. |
| B3 | Form and account flows are untested in this review. | Submit every form (parts, service, sourcing, export, warranty) and confirm email delivery, attachments, the 5 MB limit, spam protection and error messages. Test register, login, forgot password and quote download. |
| B4 | Grasso shows 85 products, which matches 5 series × 17 categories. This suggests a generated grid. | Confirm that every series and part combination can really be supplied. Remove any that cannot. |

### High and medium

| # | Priority | Issue | Action |
| --- | --- | --- | --- |
| H1 | High | Business hours differ: home, privacy and terms give Mon to Sat 09:30 to 18:30; about, contact and services ask visitors to contact you. Footers differ too. | Use one shared footer and one hours value. |
| H2 | High | Older copies of custom sourcing and dashboard show "15+ export destinations", "24/7 hotline", "OEM standards" and "Overhaul". These conflict with 29 countries and the current positioning. | Confirm they are gone from the current build. |
| H3 | High | Terms require operating logs, running hours and photos for warranty claims. The warranty form has no running-hours field and takes one attachment. | Add the fields and multiple uploads, or relax the wording. |
| H4 | High | Transit estimates look optimistic, especially sea freight to Europe (18 days) and the Americas (24 days). | Confirm with your freight forwarder. |
| H5 | High | Claims such as "solutions designed and executed" and "reliable project delivery" suggest in-house execution. The pharma and process-gas descriptions are also strong. | Align with the sourcing and coordination role. |
| M1 | Medium | Product detail headings repeat the brand ("Grasso - Grasso V HP..."), and the meta description reads "Grasso Grasso - Grasso...". | Fix the title template. |
| M2 | Medium | Many parts show "Product photo on request" or a generic image. | Add real photos, starting with the most enquired parts. |
| M3 | Medium | The brochure linked from About returned no readable text. | Open it and check that it is complete and current. |
| M4 | Medium | Shop No. 10 address lacks PIN 411016 on home, privacy and terms. | Use one address record everywhere. |
| M5 | Medium | Labels differ: "Consultancy & Industrial Projects" leads to "Compressor Services & Coordination". | Use the same name in menu, footer and heading. |
| M6 | Medium | Terms have no cancellation, return or refund wording, and no legal entity or GSTIN is shown. | Confirm with your accountant or lawyer. |
| L1 | Low | The main heading "Engineering Excellence Since 1986" does not say what you sell. | Try "Industrial compressor spare parts since 1986". |
| L2 | Low | Enquiries go to a personal address. | Consider a shared sales@ mailbox. |

## Mobile and look and feel checklist

The pages declare a responsive viewport and include a menu button. Test at 360, 390 and 768 px, on Android Chrome and iPhone Safari.

- [ ] Menu and both dropdowns open and close by tap; Quote Builder and Portal Login appear only once.
- [ ] Export table scrolls inside its box without moving the whole page.
- [ ] Long model lists and 18 brand filters wrap cleanly.
- [ ] Floating WhatsApp and Facebook buttons do not cover Submit or pagination.
- [ ] Forms show the right keyboard for email and phone, and errors are visible.
- [ ] Tap targets are at least 44 px and text is readable without zooming.
- [ ] Home page is not too long: consider collapsing the full model-range list.
- [ ] Colors, spacing, buttons and image quality are consistent across pages.
- [ ] Lighthouse mobile run for performance and accessibility.

## Enhancements for the next 6 months

| When | Enhancement | Benefit |
| --- | --- | --- |
| Months 1 to 2 | Search by part number, model and series | Buyers find parts faster |
| Months 1 to 2 | Analytics for searches, enquiries, WhatsApp and call clicks | Shows what to improve |
| Months 1 to 2 | Real photos and specifications from your parts photo master sheet | More trust, fewer clarifying emails |
| Months 1 to 2 | Playwright smoke tests for navigation, filters and forms | Safer releases |
| Before 13 May 2027 | Review consent, privacy notice, data deletion and breach process for [India's DPDP Rules](https://www.mondaq.com/india/data-protection/1830402/dpdp-act-and-rules-2025-the-2026-compliance-milestones-businesses-cant-afford-to-miss) | Legal readiness; get legal advice |
| Months 3 to 4 | Brand and part-category landing pages with structured data | Better search traffic |
| Months 3 to 4 | Enquiry tracking in an admin panel or CRM, with auto-acknowledgement | No lost leads |
| Months 3 to 4 | Automated quotation drafts with staff approval | Faster response |
| Months 5 to 6 | Client portal: quote history, repeat orders, order status, documents | Repeat business |
| Months 5 to 6 | Chatbot or WhatsApp flow that collects nameplate details | Better-qualified enquiries |
| Later | Payment gateway | Low priority while pricing is on request |
