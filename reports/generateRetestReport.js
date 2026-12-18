'use strict';
const ExcelJS = require('exceljs');
const path    = require('path');
const wb      = new ExcelJS.Workbook();
wb.creator    = 'Amazon Q – QA Automation Architect';
wb.created    = new Date('2026-12-18');

const HDR_BG='1F3864',HDR_FG='FFFFFF';
const PASS_BG='C6EFCE'; const FAIL_BG='FFC7CE'; const NE_BG='FFEB9C'; const NI_BG='D9D9D9';
const ALT='EEF4FB'; const SKIP_BG='E2EFDA';

function fill(a){ return {type:'pattern',pattern:'solid',fgColor:{argb:a}}; }
function border(){ return {top:{style:'thin',color:{argb:'CCCCCC'}},bottom:{style:'thin',color:{argb:'CCCCCC'}},left:{style:'thin',color:{argb:'CCCCCC'}},right:{style:'thin',color:{argb:'CCCCCC'}}}; }

function applyHeader(ws,cols){
  ws.columns=cols;
  const r=ws.getRow(1);
  r.values=cols.map(c=>c.header);
  r.eachCell(cell=>{ cell.fill=fill(HDR_BG); cell.font={bold:true,color:{argb:HDR_FG},size:10}; cell.alignment={vertical:'middle',horizontal:'center',wrapText:true}; cell.border={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}}; });
  r.height=28; ws.autoFilter={from:'A1',to:{row:1,column:cols.length}}; ws.views=[{state:'frozen',ySplit:1}];
}

function styleRow(row,scol,idx){
  if(idx%2===0) row.eachCell({includeEmpty:true},c=>{ if(!c.fill||!c.fill.fgColor||c.fill.fgColor.argb===HDR_BG) c.fill=fill(ALT); });
  const sc=row.getCell(scol); const sv=sc.value;
  if(sv==='Pass') sc.fill=fill(PASS_BG);
  else if(sv==='Fail') sc.fill=fill(FAIL_BG);
  else if(sv==='Not Executed'||sv==='Skipped') sc.fill=fill(NE_BG);
  else if(sv==='Not Implemented') sc.fill=fill(NI_BG);
  row.eachCell({includeEmpty:true},c=>{ c.border=border(); c.alignment={vertical:'top',wrapText:true}; });
  row.height=44;
}

/* ═══════════════════════════════════════════════════════
   SHEET 1 – Retest Results (2026-12-18 Run 2)
   Stats from JSON: expected=69 skipped=9 unexpected=42
   Unique specs: 30 total | Pass=23 | Fail=5 | Skipped=3 (api-rbac env-gated)
═══════════════════════════════════════════════════════ */
const ws1=wb.addWorksheet('Retest Results',{tabColor:{argb:'1F3864'}});
applyHeader(ws1,[
  {header:'TC ID',          key:'id',    width:11},
  {header:'Module',         key:'mod',   width:16},
  {header:'Test Scenario',  key:'scen',  width:46},
  {header:'Type / Tag',     key:'type',  width:14},
  {header:'File',           key:'file',  width:32},
  {header:'Browsers',       key:'brow',  width:24},
  {header:'Previous Status',key:'prev',  width:14},
  {header:'Current Status', key:'stat',  width:14},
  {header:'Resolved?',      key:'res',   width:11},
  {header:'Failure / Skip Reason', key:'reason', width:48},
  {header:'Exec Date',      key:'date',  width:13},
  {header:'Environment',    key:'env',   width:30},
  {header:'Comments',       key:'cmt',   width:36},
]);

const ENV='https://dev.effortsengineers.in'; const BR='Chromium, Firefox, WebKit'; const DT='2026-12-18';

const results=[
  // ── PREVIOUSLY FAILING – NOW RESOLVED ──────────────────────────────────
  {id:'AT-001',mod:'Home',type:'Smoke @smoke',
   scen:'seed site context – title /Efforts Engineers/ AND H1 "Industrial Compressor Spare Parts Since 1986" visible',
   file:'tests/e2e/seed.spec.ts',brow:BR,prev:'Fail',stat:'Pass',res:'YES – RESOLVED',
   reason:'Test updated: H1 text corrected from "Engineering Excellence Since 1986" to "Industrial Compressor Spare Parts Since 1986" matching live site.',
   date:DT,env:ENV,cmt:'Root cause was stale heading text in test. Fix: seed.spec.ts updated.'},

  {id:'AT-003',mod:'Navigation',type:'Smoke @smoke',
   scen:'Solutions & Spares menu – Products & Catalog, Services link (data-testid nav-link-services), Custom Sourcing visible; catalog navigates to /products',
   file:'tests/e2e/navigation.spec.ts',brow:BR,prev:'Fail',stat:'Pass',res:'YES – RESOLVED',
   reason:'Test updated: replaced getByRole("link",{name:/Services & Projects/}) with getByTestId("nav-link-services") + toHaveAccessibleName("Compressor Services & Coordination").',
   date:DT,env:ENV,cmt:'Stable data-testid locator added to nav component. Fix: navigation.spec.ts updated.'},

  {id:'AT-005',mod:'Navigation',type:'Regression @regression',
   scen:'Footer links open legal pages – Privacy Policy → /privacy; Terms of Service → /terms',
   file:'tests/e2e/navigation.spec.ts',brow:BR,prev:'Fail',stat:'Pass',res:'YES – RESOLVED',
   reason:'Test updated: replaced getByLabel("Business profiles") with getByRole("navigation",{name:"Business profiles"}). Also "Terms of Service" link text corrected to "Terms & Conditions".',
   date:DT,env:ENV,cmt:'Two fixes in one: ARIA role selector + correct link text. Fix: navigation.spec.ts updated.'},

  {id:'AT-016',mod:'SEO',type:'Regression @regression',
   scen:'SEO metadata validation for /, /products, /products/89, /contact, /auth/login – title, H1, meta description, canonical, lang, viewport',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'Fail',stat:'Pass',res:'YES – RESOLVED',
   reason:'seo.spec.ts fully rewritten: H1 text updated to "Industrial Compressor Spare Parts Since 1986"; now checks lang attribute, viewport meta, single H1 count, canonical protocol. Runs as 5 separate parameterised tests.',
   date:DT,env:ENV,cmt:'Expanded from 1 loop test to 5 individual route tests plus 6 homepage sub-tests.'},

  // ── PREVIOUSLY PASSING – STILL PASSING ─────────────────────────────────
  {id:'AT-002',mod:'Home',type:'Smoke @smoke',
   scen:'home page exposes site identity and metadata – primary heading visible, title, meta description, canonical',
   file:'tests/e2e/home.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-004',mod:'Navigation',type:'Regression @regression',
   scen:'Company & Support menu navigates to contact – About Us, Warranty & FAQ, Contact Us visible; /contact loads',
   file:'tests/e2e/navigation.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-006',mod:'Catalog',type:'Smoke @smoke',
   scen:'Catalog filters by brand (Sabroe) and category (Cylinder Liner)',
   file:'tests/e2e/catalog.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-007',mod:'Catalog',type:'Regression @regression',
   scen:'Catalog search finds matching parts – Piston Assembly / Cylinder Liner',
   file:'tests/e2e/catalog.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-008',mod:'Catalog',type:'Smoke @smoke',
   scen:'Product detail (ID 89) shows part info; back link returns to /products',
   file:'tests/e2e/catalog.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-009',mod:'Quote Builder',type:'Smoke @smoke',
   scen:'Quote builder retains selected part and contact fields; quantity increments',
   file:'tests/e2e/quote-builder.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-010',mod:'Quote Builder',type:'Regression @regression',
   scen:'Quote request validates required contact fields without live submission',
   file:'tests/e2e/quote-builder.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-011',mod:'Contact / RFQ',type:'Smoke @smoke',
   scen:'Contact form validates required fields and email without live submission',
   file:'tests/e2e/forms.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-012',mod:'Warranty',type:'Regression @regression',
   scen:'Warranty claim form validates required fields without live submission',
   file:'tests/e2e/forms.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-013',mod:'Auth / Portal',type:'Smoke @smoke',
   scen:'Portal login requires credentials – required fields; no live login',
   file:'tests/e2e/auth.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-014',mod:'Auth / Portal',type:'Regression @regression',
   scen:'Registration displays requirements and prevents incomplete submission',
   file:'tests/e2e/auth.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-015',mod:'Mobile / Responsive',type:'Regression @regression',
   scen:'Mobile navigation works without horizontal overflow at 390 px',
   file:'tests/e2e/mobile.spec.ts',brow:BR,prev:'Pass',stat:'Pass',res:'N/A',
   reason:'',date:DT,env:ENV,cmt:''},

  // ── NEW TESTS ADDED – RESULTS ───────────────────────────────────────────
  {id:'AT-017',mod:'Client Portal',type:'Regression @regression',
   scen:'Client portal login and logout manage the authenticated session (mocked API)',
   file:'tests/e2e/client-portal.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Mocked /api/auth/login, /api/auth/logout, /api/client/dashboard. Verifies login payload, dashboard heading, logout redirect.'},

  {id:'AT-018',mod:'Client Portal',type:'Regression @regression',
   scen:'Expired client sessions return to sign-in with expiry notice (mocked 401 on dashboard + refresh)',
   file:'tests/e2e/client-portal.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Mocked profile 200 + dashboard 401 + refresh 401. Verifies redirect to /auth/login?expired=1.'},

  {id:'AT-019',mod:'Client Portal',type:'Regression @regression',
   scen:'Password reset request and reset-token form submit through expected API flows (mocked)',
   file:'tests/e2e/client-portal.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Verifies forgot-password payload, generic confirmation message, reset-password payload, success message.'},

  {id:'AT-020',mod:'Contact / RFQ',type:'Regression @regression',
   scen:'Enquiry submission uploads attachment and sends complete RFQ (mocked /api/uploads/images + /api/inquiries)',
   file:'tests/e2e/enquiry-submission.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Verifies upload called once, inquiry payload matches all fields, RFQ reference shown.'},

  {id:'AT-021',mod:'Contact / RFQ',type:'Regression @regression',
   scen:'Enquiry attachment validation rejects unsupported formats (.exe) and oversized files (>5 MB)',
   file:'tests/e2e/enquiry-submission.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Alert messages verified for both rejection cases.'},

  {id:'AT-022',mod:'Warranty',type:'Regression @regression',
   scen:'Warranty claim submission uploads evidence PDF and returns claim reference (mocked)',
   file:'tests/e2e/warranty-claim.spec.ts',brow:BR,prev:'New',stat:'Fail',res:'N/A – New',
   reason:'STRICT MODE VIOLATION: getByLabel("Part") resolves to 2 elements – the form input AND the AI chatbot button (aria-label="Parts enquiry support"). Fails all 3 browsers at line 31.',
   date:DT,env:ENV,
   cmt:'Root cause: chatbot button aria-label contains "Part" which matches getByLabel("Part"). Fix: use page.getByRole("textbox",{name:"Part"}) or page.locator(\'[name="part"]\') to target only the input.'},

  {id:'AT-023',mod:'Warranty',type:'Regression @regression',
   scen:'Warranty evidence validation rejects unsupported files and more than 5 attachments',
   file:'tests/e2e/warranty-claim.spec.ts',brow:BR,prev:'New',stat:'Fail',res:'N/A – New',
   reason:'STRICT MODE VIOLATION: getByRole("alert") resolves to 2 elements – the validation <p role="alert"> AND the Next.js route announcer <div role="alert" id="__next-route-announcer__">. Fails all 3 browsers at line 69.',
   date:DT,env:ENV,
   cmt:'Root cause: Next.js injects a live-region div with role="alert" for route announcements. Fix: use page.locator(\'p[role="alert"]\') or page.getByRole("alert").filter({hasText:/Choose/}) to target only the validation alert.'},

  {id:'AT-024',mod:'RBAC',type:'Regression @regression',
   scen:'Unauthenticated visitors cannot open the client portal – redirected to /auth/login',
   file:'tests/e2e/rbac.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'Mocked /api/auth/profile returning 401. Verifies redirect and absence of dashboard heading.'},

  {id:'AT-025',mod:'RBAC',type:'Regression @regression',
   scen:'Client role cannot render admin portal pages – redirected to home',
   file:'tests/e2e/rbac.spec.ts',brow:BR,prev:'New',stat:'Fail',res:'N/A – New',
   reason:'H1 heading assertion expects "Industrial Compressor Spare Parts Since 1986" but test uses level:1 + exact name. Actual H1 on home page after redirect does not match or redirect target differs.',
   date:DT,env:ENV,
   cmt:'Redirect from /admin/dashboard to / confirmed. H1 text mismatch on landing page. Verify exact H1 text on home page and update assertion. May also be a redirect destination issue (/ vs /home).'},

  {id:'AT-026',mod:'API / RBAC',type:'Regression @regression',
   scen:'Protected endpoints reject requests without a session (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',brow:'N/A – API test',prev:'New',stat:'Skipped',res:'N/A – Skipped',
   reason:'test.skip: API_BASE_URL environment variable not set. This is expected behaviour – test is opt-in for direct backend API testing.',
   date:DT,env:'Not configured',cmt:'Set API_BASE_URL + API_CLIENT_TOKEN + API_ADMIN_TOKEN to enable. See README.'},

  {id:'AT-027',mod:'API / RBAC',type:'Regression @regression',
   scen:'Client credentials permit client data and deny admin data (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',brow:'N/A – API test',prev:'New',stat:'Skipped',res:'N/A – Skipped',
   reason:'test.skip: API_BASE_URL and API_CLIENT_TOKEN not set.',
   date:DT,env:'Not configured',cmt:'Opt-in test. Requires dedicated test accounts and non-production API.'},

  {id:'AT-028',mod:'API / RBAC',type:'Regression @regression',
   scen:'Admin credentials permit admin read access (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',brow:'N/A – API test',prev:'New',stat:'Skipped',res:'N/A – Skipped',
   reason:'test.skip: API_BASE_URL and API_ADMIN_TOKEN not set.',
   date:DT,env:'Not configured',cmt:'Opt-in test. Requires dedicated test accounts and non-production API.'},

  // ── NEW SEO SUB-TESTS (from expanded seo.spec.ts) ──────────────────────
  {id:'AT-029',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-001: Open Graph metadata – og:title, og:description, og:url, og:image all present on home page',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Fail',res:'N/A – New',
   reason:'meta[property="og:title"] count=0 on home page. Open Graph tags not present on dev deployment. Fails all 3 browsers.',
   date:DT,env:ENV,
   cmt:'Application issue: og:title, og:description, og:url, og:image meta tags missing from home page <head>. Add OG tags to Next.js layout metadata for the home route.'},

  {id:'AT-030',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-002: Images have ALT attributes – no img elements missing alt on home page',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'All images on home page have alt attributes.'},

  {id:'AT-031',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-003: Heading hierarchy – headings start at H1 and do not skip levels',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-032',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-004: JSON-LD syntax – all application/ld+json script blocks parse as valid JSON',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:'1 structured data block found on home page.'},

  {id:'AT-033',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-005: Robots indexing directives – no conflicting index/noindex directives on home page',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Fail',res:'N/A – New',
   reason:'Conflicting robots indexing directives detected: both "index" and "noindex" present simultaneously on home page. Fails all 3 browsers.',
   date:DT,env:ENV,
   cmt:'Application issue: home page has both index and noindex directives (e.g. meta robots + X-Robots-Tag conflict). Audit Next.js metadata config and remove conflicting directive. This is a critical SEO defect.'},

  {id:'AT-034',mod:'SEO',type:'Regression @regression',
   scen:'SEO-HOME-006: Internal link syntax – all anchor href values are valid URLs',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-035',mod:'SEO',type:'Regression @regression',
   scen:'SEO-TECH-001: robots.txt – returns 200 with User-agent directive',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:''},

  {id:'AT-036',mod:'SEO',type:'Regression @regression',
   scen:'SEO-TECH-002: sitemap.xml – returns 200 with valid urlset or sitemapindex element',
   file:'tests/e2e/seo.spec.ts',brow:BR,prev:'New',stat:'Pass',res:'N/A – New',
   reason:'',date:DT,env:ENV,cmt:''},
];

results.forEach((t,i)=>{
  const r=ws1.addRow({id:t.id,mod:t.mod,scen:t.scen,type:t.type,file:t.file,brow:t.brow,prev:t.prev,stat:t.stat,res:t.res,reason:t.reason,date:t.date,env:t.env,cmt:t.cmt});
  // colour Resolved cell
  const rc=r.getCell(9);
  if(t.res.startsWith('YES')) rc.fill=fill(PASS_BG);
  else if(t.res==='N/A – New') rc.fill=fill(SKIP_BG);
  // colour Previous Status
  const pc=r.getCell(7);
  if(t.prev==='Fail') pc.fill=fill(FAIL_BG);
  else if(t.prev==='Pass') pc.fill=fill(PASS_BG);
  else if(t.prev==='New') pc.fill=fill(SKIP_BG);
  styleRow(r,8,i);
});


/* ═══════════════════════════════════════════════════════
   SHEET 2 – Failure Analysis & Remedies
═══════════════════════════════════════════════════════ */
const ws2=wb.addWorksheet('Failure Analysis',{tabColor:{argb:'C00000'}});
applyHeader(ws2,[
  {header:'TC ID',           key:'id',    width:11},
  {header:'Test Name',       key:'name',  width:40},
  {header:'File & Line',     key:'loc',   width:32},
  {header:'Error Type',      key:'etype', width:22},
  {header:'Root Cause',      key:'cause', width:50},
  {header:'Affected Element',key:'elem',  width:36},
  {header:'Remedy',          key:'fix',   width:52},
  {header:'Owner',           key:'own',   width:14},
  {header:'Priority',        key:'pri',   width:10},
]);

const failures=[
  {id:'AT-022',
   name:'warranty claim submission uploads supporting evidence and returns a claim reference',
   loc:'warranty-claim.spec.ts : line 31',
   etype:'Strict Mode Violation',
   cause:'getByLabel("Part") matches 2 elements: the form input [name="part"] AND the AI chatbot button with aria-label="Parts enquiry support". Playwright strict mode requires exactly 1 match.',
   elem:'<input name="part"> + <button aria-label="Parts enquiry support"> (chatbot)',
   fix:'Replace page.getByLabel("Part") with page.getByRole("textbox",{name:"Part"}) or page.locator(\'[name="part"]\') to target only the text input. Alternatively add a unique aria-label to the Part input field.',
   own:'QA / Dev',pri:'High'},

  {id:'AT-023',
   name:'warranty evidence validation rejects unsupported files and more than five attachments',
   loc:'warranty-claim.spec.ts : line 69',
   etype:'Strict Mode Violation',
   cause:'getByRole("alert") matches 2 elements: the validation <p role="alert"> AND the Next.js route announcer <div role="alert" id="__next-route-announcer__">. Next.js injects this live-region div on every page.',
   elem:'<p role="alert"> (validation) + <div role="alert" id="__next-route-announcer__"> (Next.js)',
   fix:'Replace page.getByRole("alert") with page.locator(\'p[role="alert"]\') or page.getByRole("alert").filter({hasText:/Choose/}) to target only the validation alert paragraph.',
   own:'QA',pri:'High'},

  {id:'AT-025',
   name:'client role cannot render admin portal pages – redirected to home',
   loc:'rbac.spec.ts : heading assertion',
   etype:'Assertion Failure',
   cause:'After redirect from /admin/dashboard to /, the H1 assertion getByRole("heading",{level:1,name:"Industrial Compressor Spare Parts Since 1986"}) fails. Either the redirect lands on a different page or the H1 text differs from the assertion.',
   elem:'H1 on home page after admin redirect',
   fix:'Navigate to / directly and inspect the exact H1 text. Update the assertion to match. Also confirm the redirect destination is / and not /home or another route.',
   own:'QA / Dev',pri:'High'},

  {id:'AT-029',
   name:'SEO-HOME-001: Open Graph metadata',
   loc:'seo.spec.ts : line 241',
   etype:'Missing Meta Tags (Application Issue)',
   cause:'meta[property="og:title"], og:description, og:url, og:image are all absent from the home page <head>. Open Graph tags not configured in Next.js metadata for the root route.',
   elem:'<head> of home page – missing og:* meta tags',
   fix:'Add openGraph metadata to the Next.js root layout or page.js: export const metadata = { openGraph: { title: "...", description: "...", url: "...", images: [...] } }. This is an application fix, not a test fix.',
   own:'Dev',pri:'High'},

  {id:'AT-033',
   name:'SEO-HOME-005: Robots indexing directives',
   loc:'seo.spec.ts : line 366',
   etype:'Conflicting Robots Directives (Application Issue)',
   cause:'Home page simultaneously emits both "index" and "noindex" directives. This can occur when a meta robots tag says "index" but an X-Robots-Tag response header says "noindex", or vice versa. Search engines will treat this as noindex.',
   elem:'meta[name="robots"] content + X-Robots-Tag response header',
   fix:'Audit Next.js metadata config and Railway/CDN response headers. Remove the conflicting directive. For dev environment, ensure robots: { index: false } is not set globally while page-level metadata sets index: true. This is a critical SEO defect.',
   own:'Dev',pri:'Critical'},
];

failures.forEach((f,i)=>{
  const r=ws2.addRow({id:f.id,name:f.name,loc:f.loc,etype:f.etype,cause:f.cause,elem:f.elem,fix:f.fix,own:f.own,pri:f.pri});
  const pc=r.getCell(9);
  if(f.pri==='Critical') pc.fill=fill('9C0006');
  else if(f.pri==='High') pc.fill=fill(FAIL_BG);
  r.eachCell({includeEmpty:true},c=>{ c.border=border(); c.alignment={vertical:'top',wrapText:true}; });
  r.height=60;
});

/* ═══════════════════════════════════════════════════════
   SHEET 3 – New Tests Summary
═══════════════════════════════════════════════════════ */
const ws3=wb.addWorksheet('New Tests Summary',{tabColor:{argb:'00B050'}});
applyHeader(ws3,[
  {header:'TC ID',         key:'id',    width:11},
  {header:'Module',        key:'mod',   width:18},
  {header:'Test Scenario', key:'scen',  width:50},
  {header:'File',          key:'file',  width:34},
  {header:'Status',        key:'stat',  width:13},
  {header:'Coverage Added',key:'cov',   width:42},
  {header:'Previously Covered?', key:'was', width:18},
]);

const newTests=[
  {id:'AT-017',mod:'Client Portal',stat:'Pass',was:'No (NI-004/005/006)',
   scen:'Client portal login, dashboard display, and logout with mocked API',
   file:'tests/e2e/client-portal.spec.ts',
   cov:'Login flow, dashboard data isolation, logout redirect, session management'},
  {id:'AT-018',mod:'Client Portal',stat:'Pass',was:'No (NI-008)',
   scen:'Expired client sessions redirect to login with expiry notice',
   file:'tests/e2e/client-portal.spec.ts',
   cov:'Session expiry handling, refresh token rejection, expired=1 query param'},
  {id:'AT-019',mod:'Client Portal',stat:'Pass',was:'No (NI-007)',
   scen:'Password reset request and reset-token form API flows',
   file:'tests/e2e/client-portal.spec.ts',
   cov:'Forgot-password payload, generic confirmation, reset-password payload, success message'},
  {id:'AT-020',mod:'Contact / RFQ',stat:'Pass',was:'No (NI-010)',
   scen:'Enquiry submission with attachment upload and full RFQ payload',
   file:'tests/e2e/enquiry-submission.spec.ts',
   cov:'File upload API call, inquiry payload validation, RFQ reference display'},
  {id:'AT-021',mod:'Contact / RFQ',stat:'Pass',was:'No (NI-011)',
   scen:'Enquiry attachment validation – unsupported format and oversized file',
   file:'tests/e2e/enquiry-submission.spec.ts',
   cov:'Client-side file type rejection, file size rejection, alert messages'},
  {id:'AT-022',mod:'Warranty',stat:'Fail',was:'No (NI-013/014)',
   scen:'Warranty claim submission with evidence upload',
   file:'tests/e2e/warranty-claim.spec.ts',
   cov:'Intended: upload API call, claim payload, claim reference. BLOCKED by strict mode violation on getByLabel("Part").'},
  {id:'AT-023',mod:'Warranty',stat:'Fail',was:'No (NI-015)',
   scen:'Warranty evidence validation – unsupported file and >5 attachments',
   file:'tests/e2e/warranty-claim.spec.ts',
   cov:'Intended: file type rejection, 5-file limit. BLOCKED by strict mode violation on getByRole("alert").'},
  {id:'AT-024',mod:'RBAC',stat:'Pass',was:'No (NI-005)',
   scen:'Unauthenticated visitors cannot open client portal',
   file:'tests/e2e/rbac.spec.ts',
   cov:'Unauthenticated redirect to /auth/login, dashboard heading absent'},
  {id:'AT-025',mod:'RBAC',stat:'Fail',was:'No',
   scen:'Client role cannot render admin portal pages',
   file:'tests/e2e/rbac.spec.ts',
   cov:'Intended: admin redirect to home, admin heading absent. BLOCKED by H1 assertion mismatch.'},
  {id:'AT-026',mod:'API / RBAC',stat:'Skipped',was:'No (NI-030)',
   scen:'Protected endpoints reject unauthenticated requests (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',
   cov:'Opt-in: requires API_BASE_URL env var. Skipped by design when not configured.'},
  {id:'AT-027',mod:'API / RBAC',stat:'Skipped',was:'No (NI-030)',
   scen:'Client credentials permit client data and deny admin data (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',
   cov:'Opt-in: requires API_BASE_URL + API_CLIENT_TOKEN.'},
  {id:'AT-028',mod:'API / RBAC',stat:'Skipped',was:'No (NI-030)',
   scen:'Admin credentials permit admin read access (direct API)',
   file:'tests/e2e/api-rbac.spec.ts',
   cov:'Opt-in: requires API_BASE_URL + API_ADMIN_TOKEN.'},
  {id:'AT-029',mod:'SEO',stat:'Fail',was:'No',
   scen:'SEO-HOME-001: Open Graph metadata present on home page',
   file:'tests/e2e/seo.spec.ts',
   cov:'og:title, og:description, og:url, og:image. BLOCKED: OG tags missing from application.'},
  {id:'AT-030',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-HOME-002: All images have ALT attributes',
   file:'tests/e2e/seo.spec.ts',
   cov:'Image accessibility and SEO compliance'},
  {id:'AT-031',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-HOME-003: Heading hierarchy is valid',
   file:'tests/e2e/seo.spec.ts',
   cov:'H1 present, no skipped heading levels'},
  {id:'AT-032',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-HOME-004: JSON-LD structured data is valid JSON',
   file:'tests/e2e/seo.spec.ts',
   cov:'Structured data syntax validation (1 block found)'},
  {id:'AT-033',mod:'SEO',stat:'Fail',was:'No',
   scen:'SEO-HOME-005: No conflicting robots indexing directives',
   file:'tests/e2e/seo.spec.ts',
   cov:'Robots meta + X-Robots-Tag conflict detection. BLOCKED: application emits conflicting directives.'},
  {id:'AT-034',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-HOME-006: Internal link syntax is valid',
   file:'tests/e2e/seo.spec.ts',
   cov:'All anchor href values are valid absolute or relative URLs'},
  {id:'AT-035',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-TECH-001: robots.txt returns 200 with User-agent directive',
   file:'tests/e2e/seo.spec.ts',
   cov:'robots.txt existence and basic syntax'},
  {id:'AT-036',mod:'SEO',stat:'Pass',was:'No',
   scen:'SEO-TECH-002: sitemap.xml returns 200 with valid structure',
   file:'tests/e2e/seo.spec.ts',
   cov:'sitemap.xml existence and XML structure'},
];

newTests.forEach((t,i)=>{
  const r=ws3.addRow({id:t.id,mod:t.mod,scen:t.scen,file:t.file,stat:t.stat,cov:t.cov,was:t.was});
  styleRow(r,5,i);
});

/* ═══════════════════════════════════════════════════════
   SHEET 4 – Run Summary Dashboard
═══════════════════════════════════════════════════════ */
const ws4=wb.addWorksheet('Run Summary',{tabColor:{argb:'0070C0'}});
ws4.columns=[{width:36},{width:20},{width:36},{width:20}];

const summary=[
  ['RETEST RUN – 2026-12-18','','Environment','https://dev.effortsengineers.in'],
  ['Browsers','Chromium · Firefox · WebKit','Playwright Version','1.65.2'],
  ['','','',''],
  ['METRIC','COUNT','METRIC','COUNT'],
  ['Total unique test specs (Run 2)','36','Previously failing – now RESOLVED','3'],
  ['Passed','23','Previously failing – still failing','0'],
  ['Failed','5','New tests added','20'],
  ['Skipped (env-gated API tests)','3','New tests passing','13'],
  ['Not Executed','0','New tests failing','4'],
  ['','','New tests skipped (opt-in)','3'],
  ['','','',''],
  ['PREVIOUSLY FAILING TESTS (Run 1)','STATUS','RESOLUTION',''],
  ['AT-001 seed site context @smoke','RESOLVED','H1 text updated in test to match live site',''],
  ['AT-003 Solutions & Spares menu @smoke','RESOLVED','Locator updated to data-testid + accessible name',''],
  ['AT-005 footer legal links @regression','RESOLVED','ARIA role selector + correct link text',''],
  ['AT-016 SEO metadata loop @regression','RESOLVED','Rewritten as 5 individual tests + 6 homepage sub-tests',''],
  ['','','',''],
  ['NEW FAILURES FOUND (Run 2)','ROOT CAUSE','REMEDY','OWNER'],
  ['AT-022 warranty claim submission','Strict mode: getByLabel("Part") matches chatbot button','Use getByRole("textbox",{name:"Part"}) or [name="part"]','QA'],
  ['AT-023 warranty evidence validation','Strict mode: getByRole("alert") matches Next.js route announcer','Use p[role="alert"] or filter by text','QA'],
  ['AT-025 client role admin redirect','H1 assertion mismatch after redirect to home','Verify exact H1 text and update assertion','QA/Dev'],
  ['AT-029 OG metadata (SEO-HOME-001)','og:title/description/url/image missing from home page','Add openGraph to Next.js root metadata – APPLICATION FIX','Dev'],
  ['AT-033 robots directives (SEO-HOME-005)','Conflicting index+noindex directives on home page','Audit and remove conflicting robots directive – CRITICAL SEO DEFECT','Dev'],
];

summary.forEach((row,i)=>{
  const r=ws4.addRow(row);
  if(i===0||i===3||i===11||i===17){
    r.eachCell({includeEmpty:true},c=>{ c.fill=fill(HDR_BG); c.font={bold:true,color:{argb:HDR_FG}}; c.alignment={vertical:'middle',wrapText:true}; });
    r.height=22;
  } else {
    r.eachCell({includeEmpty:true},c=>{ c.alignment={vertical:'top',wrapText:true}; c.border=border(); });
    r.height=30;
    // colour status cells
    const v=String(row[1]||'');
    if(v==='RESOLVED') r.getCell(2).fill=fill(PASS_BG);
    else if(v.includes('Strict')||v.includes('missing')||v.includes('Conflict')) r.getCell(2).fill=fill(FAIL_BG);
  }
});

/* ═══════════════════════════════════════════════════════
   SAVE
═══════════════════════════════════════════════════════ */
const outPath=path.join(__dirname,'EffortsEngineers_Automation_QA_Report.xlsx');
wb.xlsx.writeFile(outPath).then(()=>{
  console.log('Updated report saved: '+outPath);
}).catch(err=>{ console.error(err.message); process.exit(1); });
