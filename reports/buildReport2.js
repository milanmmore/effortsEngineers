// Part 2 – Not Implemented sheet + Enhancement Backlog sheet
const { wb, C, hdr, styleRow } = require('./buildReport');

// ═══════════════════════════════════════════════════════════════════════════
// SHEET 2 – Not Implemented (missing automation coverage)
// ═══════════════════════════════════════════════════════════════════════════
const ws2 = wb.addWorksheet('Not Implemented', { tabColor:{argb:'C00000'} });
hdr(ws2, [
  { header:'TC ID',             key:'id',       width:12 },
  { header:'Module',            key:'module',   width:18 },
  { header:'Test Scenario',     key:'scenario', width:48 },
  { header:'Test Type',         key:'type',     width:16 },
  { header:'Priority',          key:'priority', width:10 },
  { header:'Coverage Gap',      key:'gap',      width:30 },
  { header:'Suggested File',    key:'file',     width:34 },
  { header:'Expected Result',   key:'expected', width:40 },
  { header:'Status',            key:'status',   width:18 },
  { header:'Dependencies',      key:'deps',     width:28 },
  { header:'Notes',             key:'notes',    width:36 },
]);

const notImpl = [
  // ── Frontend e2e (effortsengineers-frontend/e2e) – exist but NOT in automation repo ──
  {
    id:'NI-001', module:'Catalog / Quote Cart', priority:'P1',
    scenario:'Combined catalog filters, clear filters, and zero-results state (Vilter + Cylinder Liner)',
    type:'Functional E2E', gap:'Frontend e2e suite not ported to automation repo',
    file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
    expected:'24 products default; filter reduces count; clear restores; zero-results heading shown',
    status:'Not Implemented',
    deps:'Mock API server (mock-api-server.cjs) required',
    notes:'Full test exists in frontend repo but is absent from effortsengineers-automation'
  },
  {
    id:'NI-002', module:'Quote Cart', priority:'P1',
    scenario:'Quote cart handles 20 products, quantity edits, item removal, page reload persistence, mobile opening, and full submission with mocked API',
    type:'Functional E2E', gap:'Frontend e2e suite not ported to automation repo',
    file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
    expected:'Cart persists across reload; submission returns EE-QT reference; item/quantity totals correct',
    status:'Not Implemented',
    deps:'Mock API server; localStorage persistence',
    notes:'Most comprehensive cart test in codebase – not in automation repo'
  },
  {
    id:'NI-003', module:'Quote Cart', priority:'P2',
    scenario:'Quote Builder opens from both desktop and mobile navigation layouts when cart is empty',
    type:'Functional E2E', gap:'Frontend e2e suite not ported to automation repo',
    file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
    expected:'Empty-cart message shown from both nav entry points',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-004', module:'Client Portal', priority:'P1',
    scenario:'Wrong password shows error and does not open client portal (mocked 401)',
    type:'Auth E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Error message visible; URL stays on /auth/login',
    status:'Not Implemented', deps:'page.route mock for /api/auth/login', notes:''
  },
  {
    id:'NI-005', module:'Client Portal', priority:'P1',
    scenario:'Direct dashboard access while logged out redirects to /auth/login',
    type:'Auth E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Redirect to login; no dashboard data visible',
    status:'Not Implemented', deps:'page.route mock for /api/auth/profile', notes:''
  },
  {
    id:'NI-006', module:'Client Portal', priority:'P1',
    scenario:'Successful login shows only the signed-in account dashboard data (no cross-account data)',
    type:'Auth E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Welcome message; own records visible; foreign records absent',
    status:'Not Implemented', deps:'Mocked login + dashboard API', notes:''
  },
  {
    id:'NI-007', module:'Client Portal', priority:'P2',
    scenario:'Password reset request shows generic confirmation without revealing token',
    type:'Security E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Generic message shown; no token in DOM',
    status:'Not Implemented', deps:'Mocked /api/auth/forgot-password', notes:''
  },
  {
    id:'NI-008', module:'Client Portal', priority:'P2',
    scenario:'Expired session redirects to login with expired=1 query param after clock fast-forward',
    type:'Auth E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Redirect to /auth/login?expired=1; session-expired message shown',
    status:'Not Implemented', deps:'page.clock.install; mocked refresh endpoint', notes:''
  },
  {
    id:'NI-009', module:'Client Portal', priority:'P1',
    scenario:'Logout clears session; browser back cannot restore portal data',
    type:'Auth E2E', gap:'Client portal auth flows not in automation repo',
    file:'effortsengineers-frontend/e2e/client-portal.spec.js',
    expected:'Redirect to login after logout; back navigation stays on login',
    status:'Not Implemented', deps:'Mocked logout endpoint', notes:''
  },
  {
    id:'NI-010', module:'Contact / RFQ', priority:'P1',
    scenario:'Enquiry form on home, contact, services, global-reach pages accepts JPEG/PDF/DWG attachment and submits once (mocked)',
    type:'Functional E2E', gap:'Enquiry form attachment + submission flow not in automation repo',
    file:'effortsengineers-frontend/e2e/enquiry-forms.spec.js',
    expected:'Upload and inquiry endpoints called once each; RFQ reference shown',
    status:'Not Implemented', deps:'Mocked /uploads/images and /inquiries endpoints', notes:'12 parameterised tests (4 pages × 3 file types)'
  },
  {
    id:'NI-011', module:'Contact / RFQ', priority:'P1',
    scenario:'Contact enquiry rejects invalid email, short phone, oversized file (>5 MB), unsupported file type (.exe), notes >3 000 chars',
    type:'Negative / Validation', gap:'Enquiry form negative validation not in automation repo',
    file:'effortsengineers-frontend/e2e/enquiry-forms.spec.js',
    expected:'Appropriate error alerts shown; no upload or inquiry request sent',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-012', module:'Warranty', priority:'P1',
    scenario:'Warranty claim enforces each required field individually without submitting',
    type:'Negative / Validation', gap:'Warranty required-field loop not in automation repo',
    file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
    expected:'Each missing field triggers validation; no upload or claim request sent',
    status:'Not Implemented', deps:'Mocked warranty endpoints', notes:''
  },
  {
    id:'NI-013', module:'Warranty', priority:'P1',
    scenario:'Warranty claim submits without optional fields or attachments',
    type:'Functional E2E', gap:'Warranty submission flow not in automation repo',
    file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
    expected:'Claim received heading; EE-WC reference shown; 0 uploads',
    status:'Not Implemented', deps:'Mocked warranty endpoints', notes:''
  },
  {
    id:'NI-014', module:'Warranty', priority:'P2',
    scenario:'Warranty claim submits with one file and optional customer details',
    type:'Functional E2E', gap:'Warranty submission flow not in automation repo',
    file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
    expected:'1 upload; claim payload contains optional fields',
    status:'Not Implemented', deps:'Mocked warranty endpoints', notes:''
  },
  {
    id:'NI-015', module:'Warranty', priority:'P2',
    scenario:'Warranty claim accepts 5 files, rejects a 6th, and submits all 5 upload links',
    type:'Boundary / Functional', gap:'Warranty file-count boundary not in automation repo',
    file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
    expected:'Alert for 6th file; 5 uploads on submit; 5 URLs in payload',
    status:'Not Implemented', deps:'Mocked warranty endpoints', notes:''
  },
  {
    id:'NI-016', module:'Redirects', priority:'P2',
    scenario:'Legacy static URLs return HTTP 301 to correct destination paths',
    type:'Redirect / SEO', gap:'Redirect tests not in automation repo',
    file:'effortsengineers-frontend/e2e/redirects.spec.js',
    expected:'301 status; Location header matches destination',
    status:'Not Implemented', deps:'legacyRedirects.js config', notes:'Parameterised over all legacy redirect entries'
  },
  // ── Gaps with no existing test anywhere ──
  {
    id:'NI-017', module:'Catalog', priority:'P1',
    scenario:'Catalog pagination – navigate to page 2 and verify different products shown',
    type:'Functional', gap:'No pagination test exists in any suite',
    file:'tests/e2e/catalog.spec.ts (new)',
    expected:'Page 2 products differ from page 1; page indicator updates',
    status:'Not Implemented', deps:'Sufficient catalog items in dev DB', notes:''
  },
  {
    id:'NI-018', module:'Catalog', priority:'P2',
    scenario:'Catalog search with empty query restores full product list',
    type:'Functional', gap:'Clear-search path not tested',
    file:'tests/e2e/catalog.spec.ts (new)',
    expected:'All products visible after clearing search field',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-019', module:'Product Detail', priority:'P2',
    scenario:'Product detail page for a non-existent ID returns 404 page',
    type:'Negative', gap:'404 handling not tested',
    file:'tests/e2e/catalog.spec.ts (new)',
    expected:'404 page or error heading rendered',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-020', module:'Navigation', priority:'P2',
    scenario:'Global Reach link navigates to /global-reach and page heading is visible',
    type:'Smoke', gap:'Global Reach route not covered',
    file:'tests/e2e/navigation.spec.ts (new)',
    expected:'/global-reach loads with correct heading',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-021', module:'Navigation', priority:'P2',
    scenario:'About Us link navigates to /about and page heading is visible',
    type:'Smoke', gap:'About route not covered',
    file:'tests/e2e/navigation.spec.ts (new)',
    expected:'/about loads with correct heading',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-022', module:'Navigation', priority:'P2',
    scenario:'Services link navigates to /services and page heading is visible',
    type:'Smoke', gap:'Services route not covered',
    file:'tests/e2e/navigation.spec.ts (new)',
    expected:'/services loads with correct heading',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-023', module:'Navigation', priority:'P2',
    scenario:'Custom Sourcing link navigates to /productsourcing and page heading is visible',
    type:'Smoke', gap:'Custom Sourcing route not covered',
    file:'tests/e2e/navigation.spec.ts (new)',
    expected:'/productsourcing loads with correct heading',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-024', module:'SEO', priority:'P2',
    scenario:'SEO metadata check for /services, /about, /global-reach, /warranty, /privacy, /terms',
    type:'SEO', gap:'Only 5 routes checked in seo.spec.ts',
    file:'tests/e2e/seo.spec.ts (extend)',
    expected:'Each route has non-empty title, description, canonical',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-025', module:'Accessibility', priority:'P2',
    scenario:'Home, catalog, contact, and product detail pages pass axe-core accessibility scan with zero critical violations',
    type:'Accessibility', gap:'No accessibility tests exist',
    file:'tests/accessibility/ (new)',
    expected:'0 critical axe violations on each page',
    status:'Not Implemented', deps:'@axe-core/playwright', notes:''
  },
  {
    id:'NI-026', module:'Performance', priority:'P3',
    scenario:'Home and catalog pages load within 3 s on simulated 4G (Lighthouse / CDP throttling)',
    type:'Performance', gap:'No performance tests exist',
    file:'tests/performance/ (new)',
    expected:'LCP < 3 000 ms; no layout shift > 0.1',
    status:'Not Implemented', deps:'Lighthouse or Playwright CDP', notes:''
  },
  {
    id:'NI-027', module:'API', priority:'P1',
    scenario:'GET /api/catalog returns paginated response with correct schema',
    type:'API', gap:'No API-layer tests in automation repo',
    file:'tests/api/ (new)',
    expected:'200; products array; page/pageSize/total fields present',
    status:'Not Implemented', deps:'Dev API accessible', notes:''
  },
  {
    id:'NI-028', module:'API', priority:'P1',
    scenario:'POST /api/inquiries with valid payload returns 201 and EE-RFQ reference',
    type:'API', gap:'No API-layer tests in automation repo',
    file:'tests/api/ (new)',
    expected:'201; rfqId matches /^EE-RFQ-/',
    status:'Not Implemented', deps:'Dev API accessible', notes:''
  },
  {
    id:'NI-029', module:'API', priority:'P1',
    scenario:'POST /api/warranty/claims with valid payload returns 201 and EE-WC reference',
    type:'API', gap:'No API-layer tests in automation repo',
    file:'tests/api/ (new)',
    expected:'201; claim_number matches /^EE-WC-/',
    status:'Not Implemented', deps:'Dev API accessible', notes:''
  },
  {
    id:'NI-030', module:'Security', priority:'P1',
    scenario:'Protected admin endpoints return 401 without token and 403 for client role',
    type:'Security', gap:'No security-focused E2E tests in automation repo',
    file:'tests/api/ (new)',
    expected:'401 unauthenticated; 403 insufficient role',
    status:'Not Implemented', deps:'Dev API accessible', notes:''
  },
  {
    id:'NI-031', module:'Mobile / Responsive', priority:'P2',
    scenario:'Catalog and product detail pages render correctly at 375 px (iPhone SE) and 768 px (tablet)',
    type:'Responsive', gap:'Only 390 px tested; no tablet breakpoint',
    file:'tests/e2e/mobile.spec.ts (extend)',
    expected:'No overflow; key elements visible at both breakpoints',
    status:'Not Implemented', deps:'None', notes:''
  },
  {
    id:'NI-032', module:'Mobile / Responsive', priority:'P2',
    scenario:'Contact form and warranty form are fully usable at 390 px mobile viewport',
    type:'Responsive', gap:'Form usability on mobile not tested',
    file:'tests/e2e/mobile.spec.ts (extend)',
    expected:'All form fields reachable and submittable on mobile',
    status:'Not Implemented', deps:'None', notes:''
  },
];

notImpl.forEach((t, i) => {
  const row = ws2.addRow({
    id:t.id, module:t.module, scenario:t.scenario, type:t.type,
    priority:t.priority, gap:t.gap, file:t.file, expected:t.expected,
    status:t.status, deps:t.deps, notes:t.notes
  });
  if (i % 2 === 1) {
    row.eachCell({ includeEmpty:true }, cell => {
      cell.fill = { type:'pattern', pattern:'solid', fgColor:{argb:C.altRow} };
    });
  }
  styleRow(row, 9);
  row.height = 40;
});

module.exports = { wb, C, hdr, styleRow };
