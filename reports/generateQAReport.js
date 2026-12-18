'use strict';
const ExcelJS = require('exceljs');
const path    = require('path');
const wb      = new ExcelJS.Workbook();
wb.creator    = 'Amazon Q – QA Automation Architect';
wb.created    = new Date('2026-12-18');

/* ── palette ── */
const HDR_BG='1F3864',HDR_FG='FFFFFF';
const PASS_BG='C6EFCE',PASS_FG='276221';
const FAIL_BG='FFC7CE',FAIL_FG='9C0006';
const NE_BG  ='FFEB9C',NE_FG  ='9C6500';
const NI_BG  ='D9D9D9',NI_FG  ='595959';
const ALT    ='EEF4FB';

function fill(argb){ return {type:'pattern',pattern:'solid',fgColor:{argb}}; }

function applyHeader(ws,cols){
  ws.columns=cols;
  const r=ws.getRow(1);
  r.values=cols.map(c=>c.header);
  r.eachCell(cell=>{
    cell.fill=fill(HDR_BG);
    cell.font={bold:true,color:{argb:HDR_FG},size:10};
    cell.alignment={vertical:'middle',horizontal:'center',wrapText:true};
    cell.border={top:{style:'thin'},bottom:{style:'thin'},left:{style:'thin'},right:{style:'thin'}};
  });
  r.height=28;
  ws.autoFilter={from:'A1',to:{row:1,column:cols.length}};
  ws.views=[{state:'frozen',ySplit:1}];
}

function cellBorder(){
  return {
    top:{style:'thin',color:{argb:'CCCCCC'}},
    bottom:{style:'thin',color:{argb:'CCCCCC'}},
    left:{style:'thin',color:{argb:'CCCCCC'}},
    right:{style:'thin',color:{argb:'CCCCCC'}}
  };
}

function styleDataRow(row,statusColNum,rowIdx){
  if(rowIdx%2===0){
    row.eachCell({includeEmpty:true},cell=>{
      if(!cell.fill||!cell.fill.fgColor||cell.fill.fgColor.argb===HDR_BG) return;
      cell.fill=fill(ALT);
    });
  }
  const sc=row.getCell(statusColNum);
  const sv=sc.value;
  if(sv==='Pass')            sc.fill=fill(PASS_BG);
  else if(sv==='Fail')       sc.fill=fill(FAIL_BG);
  else if(sv==='Not Executed') sc.fill=fill(NE_BG);
  else if(sv==='Not Implemented') sc.fill=fill(NI_BG);
  row.eachCell({includeEmpty:true},cell=>{
    cell.border=cellBorder();
    cell.alignment={vertical:'top',wrapText:true};
  });
  row.height=42;
}


/* ═══════════════════════════════════════════════════════
   SHEET 1 – Automated Tests
   Execution date: 2026-12-18  Env: https://dev.effortsengineers.in
   Browsers: Chromium · Firefox · WebKit
   Total specs: 14 unique tests × 3 browsers = 42 test runs
   Passed specs: 11  Failed specs: 3  (per-spec, not per-browser-run)
═══════════════════════════════════════════════════════ */
const ws1=wb.addWorksheet('Automated Tests',{tabColor:{argb:'1F3864'}});
applyHeader(ws1,[
  {header:'TC ID',           key:'id',       width:11},
  {header:'Module',          key:'mod',      width:16},
  {header:'Test Scenario',   key:'scen',     width:44},
  {header:'Type',            key:'type',     width:13},
  {header:'Tag',             key:'tag',      width:10},
  {header:'File',            key:'file',     width:32},
  {header:'Browsers',        key:'brow',     width:24},
  {header:'Expected Result', key:'exp',      width:38},
  {header:'Actual Result',   key:'act',      width:38},
  {header:'Status',          key:'stat',     width:13},
  {header:'Failure Reason',  key:'reason',   width:42},
  {header:'Exec Date',       key:'date',     width:13},
  {header:'Environment',     key:'env',      width:30},
  {header:'Duration (ms)',   key:'dur',      width:13},
  {header:'Comments',        key:'cmt',      width:32},
]);

const ENV='https://dev.effortsengineers.in';
const BR='Chromium, Firefox, WebKit';
const DT='2026-12-18';

const at=[
  {id:'AT-001',mod:'Home',tag:'@smoke',type:'Smoke',
   scen:'seed site context – title matches /Efforts Engineers/ AND heading "Industrial Compressor Spare Parts Since 1986" visible',
   file:'tests/e2e/seed.spec.ts',brow:BR,
   exp:'Title passes; H1 "Industrial Compressor Spare Parts Since 1986" visible',
   act:'Title passed; H1 NOT FOUND on dev site (element not found after 5 000 ms timeout)',
   stat:'Fail',dur:'~6 200',date:DT,env:ENV,
   reason:'Home page H1 text on dev deployment does not match "Engineering Excellence Since 1986". Likely content change post-deployment.',
   cmt:'Fails all 3 browsers. Investigate current H1 on dev home page. See ENH-003.'},

  {id:'AT-002',mod:'Home',tag:'@smoke',type:'Smoke',
   scen:'home page exposes site identity and metadata – primary heading visible, title /Efforts Engineers/, meta description non-empty, canonical href non-empty',
   file:'tests/e2e/home.spec.ts',brow:BR,
   exp:'Heading visible; title, meta description, canonical all present and non-empty',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 600',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-003',mod:'Navigation',tag:'@smoke',type:'Smoke',
   scen:'Solutions & Spares menu – Products & Catalog, Services & Projects, Custom Sourcing links visible; catalog link navigates to /products',
   file:'tests/e2e/navigation.spec.ts',brow:BR,
   exp:'All 3 sub-links visible; /products loads with "Compressor Spares Catalog" heading',
   act:'Link "Services & Projects" not found in nav after menu open (element not found, 5 000 ms)',
   stat:'Fail',dur:'~6 900',date:DT,env:ENV,
   reason:'Nav link label mismatch: test expects "Services & Projects" but live nav uses a different label. Fails all 3 browsers.',
   cmt:'Catalog click not reached. See ENH-001.'},

  {id:'AT-004',mod:'Navigation',tag:'@regression',type:'Regression',
   scen:'Company & Support menu – About Us, Warranty & FAQ, Contact Us links visible; Contact Us navigates to /contact',
   file:'tests/e2e/navigation.spec.ts',brow:BR,
   exp:'/contact loads with "Contact Efforts Engineers" heading',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~3 500',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-005',mod:'Navigation',tag:'@regression',type:'Regression',
   scen:'Footer links open legal pages – Privacy Policy → /privacy; Terms of Service → /terms',
   file:'tests/e2e/navigation.spec.ts',brow:BR,
   exp:'/privacy and /terms load with correct headings',
   act:'Privacy Policy step passed; Terms of Service link timed out after 30 000 ms on all 3 browsers',
   stat:'Fail',dur:'~30 100',date:DT,env:ENV,
   reason:'getByLabel("Business profiles").getByRole("link",{name:"Terms of Service"}) not found. Footer ARIA label mismatch or DOM structure changed.',
   cmt:'Wastes 90 s total (3 browsers × 30 s). See ENH-002.'},

  {id:'AT-006',mod:'Catalog',tag:'@smoke',type:'Smoke',
   scen:'Catalog filters by brand (Sabroe) and category (Cylinder Liner) – URL updated, matching products shown, non-matching excluded',
   file:'tests/e2e/catalog.spec.ts',brow:BR,
   exp:'URL contains brand=Sabroe; Cylinder Liner visible; Crankshaft count 0',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~2 800',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-007',mod:'Catalog',tag:'@regression',type:'Regression',
   scen:'Catalog search finds matching parts – "Piston Assembly" shows matches; "Cylinder Liner" excludes Piston Assembly',
   file:'tests/e2e/catalog.spec.ts',brow:BR,
   exp:'Search results update correctly for each query',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~3 100',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-008',mod:'Catalog',tag:'@smoke',type:'Smoke',
   scen:'Product detail (ID 89) shows part info – heading contains "Cylinder Liner", Compatible models label visible, Back to catalog returns to /products',
   file:'tests/e2e/catalog.spec.ts',brow:BR,
   exp:'Detail page renders; back link returns to /products',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~2 500',date:DT,env:ENV,reason:'',cmt:'Relies on product ID 89 existing in dev DB. See ENH-014.'},

  {id:'AT-009',mod:'Quote Builder',tag:'@smoke',type:'Smoke',
   scen:'Quote builder retains selected part and contact fields – 1 item selected; name/email/phone/company/notes visible; quantity increments to 2',
   file:'tests/e2e/quote-builder.spec.ts',brow:BR,
   exp:'Drawer opens with correct item count and all contact fields',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~2 000',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-010',mod:'Quote Builder',tag:'@regression',type:'Regression',
   scen:'Quote request validates required contact fields without live submission – name required; no POST intercepted',
   file:'tests/e2e/quote-builder.spec.ts',brow:BR,
   exp:'Required validation fires; no live request sent',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 900',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-011',mod:'Contact / RFQ',tag:'@smoke',type:'Smoke',
   scen:'Contact form validates required fields and email without live submission – name required; invalid email fails; no POST intercepted',
   file:'tests/e2e/forms.spec.ts',brow:BR,
   exp:'Required and email format validation fires; no live submission',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 700',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-012',mod:'Warranty',tag:'@regression',type:'Regression',
   scen:'Warranty claim form validates required fields – name, email, invoice, issue all required; no POST intercepted',
   file:'tests/e2e/forms.spec.ts',brow:BR,
   exp:'All four required fields validated; no live submission',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 800',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-013',mod:'Auth / Portal',tag:'@smoke',type:'Smoke',
   scen:'Portal login requires credentials – heading visible; userId and password fields have required attribute; empty submit fails validity; no POST intercepted',
   file:'tests/e2e/auth.spec.ts',brow:BR,
   exp:'Login form present with required fields; no live login attempt',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 400',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-014',mod:'Auth / Portal',tag:'@regression',type:'Regression',
   scen:'Registration displays account requirements and prevents incomplete submission – heading, required fields, password guidance visible; empty submit fails; no POST intercepted',
   file:'tests/e2e/auth.spec.ts',brow:BR,
   exp:'Registration form present with guidance; no live account created',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~1 600',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-015',mod:'Mobile / Responsive',tag:'@regression',type:'Regression',
   scen:'Mobile navigation works without horizontal overflow – 390 px viewport; toggle visible; Solutions & Spares menu opens; scrollWidth <= clientWidth',
   file:'tests/e2e/mobile.spec.ts',brow:BR,
   exp:'Nav toggle works; menu links visible; no horizontal overflow',
   act:'All assertions passed on Chromium, Firefox, WebKit',
   stat:'Pass',dur:'~2 000',date:DT,env:ENV,reason:'',cmt:''},

  {id:'AT-016',mod:'SEO',tag:'@regression',type:'Regression',
   scen:'Key routes expose page-specific SEO metadata – title, heading, meta description, canonical checked for /, /products, /products/89, /contact, /auth/login',
   file:'tests/e2e/seo.spec.ts',brow:BR,
   exp:'Each route has correct title, heading, non-empty description, canonical matching its own path',
   act:'Fails at first route (/): heading "Engineering Excellence Since 1986" not found. Same root cause as AT-001.',
   stat:'Fail',dur:'~6 200',date:DT,env:ENV,
   reason:'Home page H1 mismatch on dev site. Loop aborts at first iteration; remaining 4 routes not evaluated.',
   cmt:'Fix ENH-003 first, then re-run. Remaining routes likely pass.'},
];

at.forEach((t,i)=>{
  const r=ws1.addRow({
    id:t.id,mod:t.mod,scen:t.scen,type:t.type,tag:t.tag,
    file:t.file,brow:t.brow,exp:t.exp,act:t.act,
    stat:t.stat,reason:t.reason,date:t.date,env:t.env,dur:t.dur,cmt:t.cmt
  });
  styleDataRow(r,10,i);
});


/* ═══════════════════════════════════════════════════════
   SHEET 2 – Not Implemented (missing automation coverage)
═══════════════════════════════════════════════════════ */
const ws2=wb.addWorksheet('Not Implemented',{tabColor:{argb:'C00000'}});
applyHeader(ws2,[
  {header:'TC ID',            key:'id',    width:11},
  {header:'Module',           key:'mod',   width:18},
  {header:'Test Scenario',    key:'scen',  width:50},
  {header:'Type',             key:'type',  width:16},
  {header:'Priority',         key:'pri',   width:10},
  {header:'Coverage Gap',     key:'gap',   width:32},
  {header:'Suggested File',   key:'file',  width:36},
  {header:'Expected Result',  key:'exp',   width:40},
  {header:'Status',           key:'stat',  width:16},
  {header:'Dependencies',     key:'deps',  width:28},
  {header:'Notes',            key:'notes', width:34},
]);

const ni=[
  {id:'NI-001',mod:'Catalog / Quote Cart',pri:'P1',type:'Functional E2E',
   scen:'Combined catalog filters, clear filters, and zero-results state (Vilter + Cylinder Liner)',
   gap:'Frontend e2e suite not ported to automation repo',
   file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
   exp:'24 products default; filter reduces count; clear restores; zero-results heading shown',
   stat:'Not Implemented',deps:'Mock API server (mock-api-server.cjs)',
   notes:'Full test exists in frontend repo only'},

  {id:'NI-002',mod:'Quote Cart',pri:'P1',type:'Functional E2E',
   scen:'Quote cart: 20 products, quantity edits, item removal, page-reload persistence, mobile opening, full mocked submission',
   gap:'Frontend e2e suite not ported to automation repo',
   file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
   exp:'Cart persists across reload; EE-QT reference returned; item/quantity totals correct',
   stat:'Not Implemented',deps:'Mock API server; localStorage',
   notes:'Most comprehensive cart test in codebase'},

  {id:'NI-003',mod:'Quote Cart',pri:'P2',type:'Functional E2E',
   scen:'Quote Builder opens from desktop and mobile nav when cart is empty',
   gap:'Frontend e2e suite not ported to automation repo',
   file:'effortsengineers-frontend/e2e/catalog-quote-cart.spec.js',
   exp:'Empty-cart message shown from both nav entry points',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-004',mod:'Client Portal',pri:'P1',type:'Auth E2E',
   scen:'Wrong password shows error and does not open client portal (mocked 401)',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Error message visible; URL stays on /auth/login',
   stat:'Not Implemented',deps:'page.route mock for /api/auth/login',notes:''},

  {id:'NI-005',mod:'Client Portal',pri:'P1',type:'Auth E2E',
   scen:'Direct dashboard access while logged out redirects to /auth/login',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Redirect to login; no dashboard data visible',
   stat:'Not Implemented',deps:'page.route mock for /api/auth/profile',notes:''},

  {id:'NI-006',mod:'Client Portal',pri:'P1',type:'Auth E2E',
   scen:'Successful login shows only the signed-in account dashboard data (no cross-account data leak)',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Welcome message; own records visible; foreign records absent',
   stat:'Not Implemented',deps:'Mocked login + dashboard API',notes:''},

  {id:'NI-007',mod:'Client Portal',pri:'P2',type:'Security E2E',
   scen:'Password reset shows generic confirmation without revealing reset token in DOM',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Generic message shown; no token string in page',
   stat:'Not Implemented',deps:'Mocked /api/auth/forgot-password',notes:''},

  {id:'NI-008',mod:'Client Portal',pri:'P2',type:'Auth E2E',
   scen:'Expired session redirects to /auth/login?expired=1 after clock fast-forward',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Redirect with expired=1; session-expired message shown',
   stat:'Not Implemented',deps:'page.clock.install; mocked refresh endpoint',notes:''},

  {id:'NI-009',mod:'Client Portal',pri:'P1',type:'Auth E2E',
   scen:'Logout clears session; browser back cannot restore portal data',
   gap:'Client portal auth flows absent from automation repo',
   file:'effortsengineers-frontend/e2e/client-portal.spec.js',
   exp:'Redirect to login after logout; back navigation stays on login',
   stat:'Not Implemented',deps:'Mocked logout endpoint',notes:''},

  {id:'NI-010',mod:'Contact / RFQ',pri:'P1',type:'Functional E2E',
   scen:'Enquiry form on home/contact/services/global-reach accepts JPEG, PDF, DWG attachment and submits once (mocked) – 12 parameterised cases',
   gap:'Enquiry attachment + submission flow absent from automation repo',
   file:'effortsengineers-frontend/e2e/enquiry-forms.spec.js',
   exp:'Upload and inquiry endpoints called once each; RFQ reference shown',
   stat:'Not Implemented',deps:'Mocked /uploads/images and /inquiries',
   notes:'4 pages × 3 file types = 12 tests'},

  {id:'NI-011',mod:'Contact / RFQ',pri:'P1',type:'Negative / Validation',
   scen:'Contact enquiry rejects invalid email, short phone, oversized file (>5 MB), unsupported type (.exe), notes >3 000 chars',
   gap:'Enquiry negative validation absent from automation repo',
   file:'effortsengineers-frontend/e2e/enquiry-forms.spec.js',
   exp:'Appropriate error alerts shown; no upload or inquiry request sent',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-012',mod:'Warranty',pri:'P1',type:'Negative / Validation',
   scen:'Warranty claim enforces each required field individually without submitting',
   gap:'Warranty required-field loop absent from automation repo',
   file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
   exp:'Each missing field triggers validation; no upload or claim request sent',
   stat:'Not Implemented',deps:'Mocked warranty endpoints',notes:''},

  {id:'NI-013',mod:'Warranty',pri:'P1',type:'Functional E2E',
   scen:'Warranty claim submits without optional fields or attachments',
   gap:'Warranty submission flow absent from automation repo',
   file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
   exp:'Claim received heading; EE-WC reference shown; 0 uploads',
   stat:'Not Implemented',deps:'Mocked warranty endpoints',notes:''},

  {id:'NI-014',mod:'Warranty',pri:'P2',type:'Functional E2E',
   scen:'Warranty claim submits with one file and optional customer details',
   gap:'Warranty submission flow absent from automation repo',
   file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
   exp:'1 upload; claim payload contains optional fields',
   stat:'Not Implemented',deps:'Mocked warranty endpoints',notes:''},

  {id:'NI-015',mod:'Warranty',pri:'P2',type:'Boundary / Functional',
   scen:'Warranty claim accepts 5 files, rejects a 6th, and submits all 5 upload links',
   gap:'Warranty file-count boundary absent from automation repo',
   file:'effortsengineers-frontend/e2e/warranty-claims.spec.js',
   exp:'Alert for 6th file; 5 uploads on submit; 5 URLs in payload',
   stat:'Not Implemented',deps:'Mocked warranty endpoints',notes:''},

  {id:'NI-016',mod:'Redirects',pri:'P2',type:'Redirect / SEO',
   scen:'Legacy static URLs return HTTP 301 to correct destination paths',
   gap:'Redirect tests absent from automation repo',
   file:'effortsengineers-frontend/e2e/redirects.spec.js',
   exp:'301 status; Location header matches destination',
   stat:'Not Implemented',deps:'legacyRedirects.js config',
   notes:'Parameterised over all legacy redirect entries'},

  {id:'NI-017',mod:'Catalog',pri:'P1',type:'Functional',
   scen:'Catalog pagination – navigate to page 2 and verify different products shown',
   gap:'No pagination test exists in any suite',
   file:'tests/e2e/catalog.spec.ts (extend)',
   exp:'Page 2 products differ from page 1; page indicator updates',
   stat:'Not Implemented',deps:'Sufficient catalog items in dev DB',notes:''},

  {id:'NI-018',mod:'Catalog',pri:'P2',type:'Functional',
   scen:'Catalog search with empty query restores full product list',
   gap:'Clear-search path not tested',
   file:'tests/e2e/catalog.spec.ts (extend)',
   exp:'All products visible after clearing search field',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-019',mod:'Product Detail',pri:'P2',type:'Negative',
   scen:'Product detail page for a non-existent ID returns 404 page',
   gap:'404 handling not tested',
   file:'tests/e2e/catalog.spec.ts (extend)',
   exp:'404 page or error heading rendered',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-020',mod:'Navigation',pri:'P2',type:'Smoke',
   scen:'Global Reach link navigates to /global-reach and page heading is visible',
   gap:'Global Reach route not covered',
   file:'tests/e2e/navigation.spec.ts (extend)',
   exp:'/global-reach loads with correct heading',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-021',mod:'Navigation',pri:'P2',type:'Smoke',
   scen:'About Us link navigates to /about and page heading is visible',
   gap:'About route not covered',
   file:'tests/e2e/navigation.spec.ts (extend)',
   exp:'/about loads with correct heading',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-022',mod:'Navigation',pri:'P2',type:'Smoke',
   scen:'Services link navigates to /services and page heading is visible',
   gap:'Services route not covered',
   file:'tests/e2e/navigation.spec.ts (extend)',
   exp:'/services loads with correct heading',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-023',mod:'Navigation',pri:'P2',type:'Smoke',
   scen:'Custom Sourcing link navigates to /productsourcing and page heading is visible',
   gap:'Custom Sourcing route not covered',
   file:'tests/e2e/navigation.spec.ts (extend)',
   exp:'/productsourcing loads with correct heading',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-024',mod:'SEO',pri:'P2',type:'SEO',
   scen:'SEO metadata check for /services, /about, /global-reach, /warranty, /privacy, /terms',
   gap:'Only 5 routes checked in seo.spec.ts',
   file:'tests/e2e/seo.spec.ts (extend)',
   exp:'Each route has non-empty title, description, canonical',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-025',mod:'Accessibility',pri:'P2',type:'Accessibility',
   scen:'Home, catalog, contact, and product detail pages pass axe-core scan with zero critical violations',
   gap:'No accessibility tests exist in any suite',
   file:'tests/accessibility/ (new)',
   exp:'0 critical axe violations on each page',
   stat:'Not Implemented',deps:'@axe-core/playwright',notes:''},

  {id:'NI-026',mod:'Performance',pri:'P3',type:'Performance',
   scen:'Home and catalog pages load within 3 s on simulated 4G throttling',
   gap:'No performance tests exist',
   file:'tests/performance/ (new)',
   exp:'LCP < 3 000 ms; CLS < 0.1',
   stat:'Not Implemented',deps:'Lighthouse or Playwright CDP throttling',notes:''},

  {id:'NI-027',mod:'API',pri:'P1',type:'API',
   scen:'GET /api/catalog returns paginated response with correct schema',
   gap:'No API-layer tests in automation repo',
   file:'tests/api/ (new)',
   exp:'200; products array; page/pageSize/total fields present',
   stat:'Not Implemented',deps:'Dev API accessible',notes:''},

  {id:'NI-028',mod:'API',pri:'P1',type:'API',
   scen:'POST /api/inquiries with valid payload returns 201 and EE-RFQ reference',
   gap:'No API-layer tests in automation repo',
   file:'tests/api/ (new)',
   exp:'201; rfqId matches /^EE-RFQ-/',
   stat:'Not Implemented',deps:'Dev API accessible',notes:''},

  {id:'NI-029',mod:'API',pri:'P1',type:'API',
   scen:'POST /api/warranty/claims with valid payload returns 201 and EE-WC reference',
   gap:'No API-layer tests in automation repo',
   file:'tests/api/ (new)',
   exp:'201; claim_number matches /^EE-WC-/',
   stat:'Not Implemented',deps:'Dev API accessible',notes:''},

  {id:'NI-030',mod:'Security',pri:'P1',type:'Security',
   scen:'Protected admin endpoints return 401 without token and 403 for client role',
   gap:'No security-focused E2E tests in automation repo',
   file:'tests/api/ (new)',
   exp:'401 unauthenticated; 403 insufficient role',
   stat:'Not Implemented',deps:'Dev API accessible',notes:''},

  {id:'NI-031',mod:'Mobile / Responsive',pri:'P2',type:'Responsive',
   scen:'Catalog and product detail pages render correctly at 375 px (iPhone SE) and 768 px (tablet)',
   gap:'Only 390 px tested; no tablet breakpoint',
   file:'tests/e2e/mobile.spec.ts (extend)',
   exp:'No overflow; key elements visible at both breakpoints',
   stat:'Not Implemented',deps:'None',notes:''},

  {id:'NI-032',mod:'Mobile / Responsive',pri:'P2',type:'Responsive',
   scen:'Contact form and warranty form are fully usable at 390 px mobile viewport',
   gap:'Form usability on mobile not tested',
   file:'tests/e2e/mobile.spec.ts (extend)',
   exp:'All form fields reachable and submittable on mobile',
   stat:'Not Implemented',deps:'None',notes:''},
];

ni.forEach((t,i)=>{
  const r=ws2.addRow({
    id:t.id,mod:t.mod,scen:t.scen,type:t.type,pri:t.pri,
    gap:t.gap,file:t.file,exp:t.exp,stat:t.stat,deps:t.deps,notes:t.notes
  });
  styleDataRow(r,9,i);
});


/* ═══════════════════════════════════════════════════════
   SHEET 3 – Enhancement Backlog
═══════════════════════════════════════════════════════ */
const ws3=wb.addWorksheet('Enhancement Backlog',{tabColor:{argb:'7030A0'}});
applyHeader(ws3,[
  {header:'ENH ID',                  key:'id',   width:11},
  {header:'Module',                  key:'mod',  width:18},
  {header:'Current Behaviour',       key:'cur',  width:40},
  {header:'Suggested Enhancement',   key:'sug',  width:44},
  {header:'Business Justification',  key:'biz',  width:38},
  {header:'Priority',                key:'pri',  width:10},
  {header:'Type',                    key:'type', width:20},
  {header:'Dependencies',            key:'deps', width:26},
  {header:'Acceptance Criteria',     key:'ac',   width:42},
  {header:'Related TCs',             key:'tcs',  width:22},
]);

const enh=[
  {id:'ENH-001',mod:'Navigation',pri:'High',type:'Bug Fix / Locator',
   cur:'Nav link "Services & Projects" not found by automation (AT-003 fails on all 3 browsers). Actual label on dev site differs from test expectation.',
   sug:'Confirm and stabilise the nav link label. Add aria-label or data-testid to each nav item for resilient locators.',
   biz:'Broken smoke test masks real navigation regressions. Stable locators reduce maintenance cost.',
   deps:'Frontend nav component update or test locator fix',
   ac:'AT-003 passes on all 3 browsers; nav links have stable accessible names.',
   tcs:'AT-003, NI-020–023'},

  {id:'ENH-002',mod:'Navigation',pri:'High',type:'Bug Fix / Locator',
   cur:'Footer "Terms of Service" link times out after 30 s on all 3 browsers (AT-005). getByLabel("Business profiles") does not resolve the footer section.',
   sug:'Add aria-label="Business profiles" to the correct footer nav element, or update test locator to match actual footer structure.',
   biz:'Legal page navigation is a compliance requirement. 90 s wasted per run (3 browsers × 30 s).',
   deps:'Frontend footer component or test locator update',
   ac:'AT-005 passes on all 3 browsers within 5 s.',
   tcs:'AT-005'},

  {id:'ENH-003',mod:'Home Page',pri:'High',type:'Bug Fix / Content',
   cur:'H1 heading "Engineering Excellence Since 1986" not found on dev site (AT-001, AT-016 fail). Page title check passes so page loads correctly.',
   sug:'Audit current H1 text on dev deployment. If heading changed, update seed.spec.ts and seo.spec.ts. If heading is missing from DOM, restore it.',
   biz:'Home page H1 is a primary SEO and brand signal. Failing smoke test blocks CI confidence.',
   deps:'Dev deployment content audit',
   ac:'AT-001 and AT-016 pass; home page H1 is present and matches brand copy.',
   tcs:'AT-001, AT-016'},

  {id:'ENH-004',mod:'Catalog',pri:'Medium',type:'Coverage Gap',
   cur:'No pagination test. Catalog API supports page parameter but automation only tests page 1.',
   sug:'Add pagination test: navigate to page 2, verify different products, verify page indicator.',
   biz:'Pagination bugs silently hide products from buyers, reducing enquiry conversion.',
   deps:'Sufficient products in dev DB (>24)',
   ac:'NI-017 implemented and passing.',
   tcs:'NI-017'},

  {id:'ENH-005',mod:'Contact / RFQ',pri:'High',type:'Coverage Gap',
   cur:'Enquiry form attachment and full submission flow tested only in frontend repo, not in automation repo.',
   sug:'Port enquiry-forms.spec.js tests (NI-010, NI-011) into automation repo with mock API fixtures.',
   biz:'Enquiry submission is the primary lead-generation action. Regressions directly impact revenue.',
   deps:'Mock API server or page.route intercepts',
   ac:'NI-010 and NI-011 implemented and passing in automation repo.',
   tcs:'NI-010, NI-011'},

  {id:'ENH-006',mod:'Client Portal',pri:'High',type:'Coverage Gap',
   cur:'All client portal auth flows (login, logout, session expiry, password reset) tested only in frontend repo.',
   sug:'Port client-portal.spec.js tests (NI-004 to NI-009) into automation repo.',
   biz:'Portal authentication is a security-critical path. Regressions expose client data.',
   deps:'Mocked auth API routes',
   ac:'NI-004 through NI-009 implemented and passing.',
   tcs:'NI-004–009'},

  {id:'ENH-007',mod:'Warranty',pri:'High',type:'Coverage Gap',
   cur:'Warranty submission and multi-file upload tested only in frontend repo.',
   sug:'Port warranty-claims.spec.js tests (NI-012 to NI-015) into automation repo.',
   biz:'Warranty claims are a post-sale trust signal. Broken submission damages customer relationships.',
   deps:'Mocked warranty endpoints',
   ac:'NI-012 through NI-015 implemented and passing.',
   tcs:'NI-012–015'},

  {id:'ENH-008',mod:'API Testing',pri:'High',type:'Coverage Gap',
   cur:'No API-layer tests in automation repo. Backend has Jest/Supertest unit tests but no Playwright API tests against dev.',
   sug:'Add Playwright API tests for catalog list, inquiry creation, warranty claim creation, and auth endpoints.',
   biz:'API contract regressions are caught before UI tests run, reducing debug time.',
   deps:'Dev API accessible from CI',
   ac:'NI-027–030 implemented and passing.',
   tcs:'NI-027–030'},

  {id:'ENH-009',mod:'Accessibility',pri:'Medium',type:'Coverage Gap',
   cur:'No accessibility tests exist in any automated suite.',
   sug:'Add axe-core scans for home, catalog, contact, and product detail pages.',
   biz:'Accessibility compliance reduces legal risk and improves reach to all users.',
   deps:'@axe-core/playwright package',
   ac:'NI-025 implemented; 0 critical violations on target pages.',
   tcs:'NI-025'},

  {id:'ENH-010',mod:'Mobile / Responsive',pri:'Medium',type:'Coverage Gap',
   cur:'Only 390 px viewport tested. No tablet (768 px) or iPhone SE (375 px) coverage.',
   sug:'Extend mobile.spec.ts with 375 px and 768 px breakpoint tests for catalog and forms.',
   biz:'Significant portion of industrial buyers access on mobile. Responsive regressions lose enquiries.',
   deps:'None',
   ac:'NI-031 and NI-032 implemented and passing.',
   tcs:'NI-031, NI-032'},

  {id:'ENH-011',mod:'SEO',pri:'Medium',type:'Coverage Gap',
   cur:'SEO check covers only 5 routes. /services, /about, /global-reach, /warranty, /privacy, /terms not checked.',
   sug:'Extend seo.spec.ts route array to include all public routes.',
   biz:'Missing meta tags on secondary pages reduce organic search visibility.',
   deps:'None',
   ac:'NI-024 implemented; all public routes have non-empty title, description, canonical.',
   tcs:'NI-024'},

  {id:'ENH-012',mod:'CI / Config',pri:'Medium',type:'Configuration',
   cur:'Mobile Chrome and Mobile Safari projects are commented out in playwright.config.ts. Edge and Chrome branded browsers also disabled.',
   sug:'Enable Mobile Chrome (Pixel 5) and Mobile Safari (iPhone 12) projects in CI pipeline.',
   biz:'Real mobile browser engines differ from desktop viewport simulation. Catches mobile-specific rendering bugs.',
   deps:'CI runner with sufficient resources',
   ac:'Mobile Chrome and Mobile Safari projects run in CI; results reported.',
   tcs:'AT-015, NI-031, NI-032'},

  {id:'ENH-013',mod:'CI / Config',pri:'Medium',type:'Configuration',
   cur:'Trace collected only on first retry. Screenshots not configured. No CI execution link captured in report.',
   sug:'Set trace:"on" for all failures; add screenshot:"only-on-failure"; integrate with GitHub Actions artifact upload.',
   biz:'Faster root-cause analysis reduces mean time to repair.',
   deps:'GitHub Actions workflow update',
   ac:'Traces and screenshots attached to failed test results in CI artifacts.',
   tcs:'All'},

  {id:'ENH-014',mod:'Test Data',pri:'Medium',type:'Resilience',
   cur:'Tests rely on product ID 89 (Sabroe Cylinder Liner) being present on dev. No test data seeding step.',
   sug:'Add a data/seed.json fixture and a global setup step that verifies product 89 exists before tests run.',
   biz:'Brittle product ID dependency causes false failures when dev DB is reset.',
   deps:'Global setup in playwright.config.ts',
   ac:'Tests pass after a DB reset; seed step creates required fixture data.',
   tcs:'AT-008, AT-009, AT-010, AT-016'},

  {id:'ENH-015',mod:'Product Detail',pri:'Low',type:'Negative Coverage',
   cur:'No test for a non-existent product ID returning a 404 page.',
   sug:'Add negative test: navigate to /products/99999 and assert 404 heading.',
   biz:'Broken 404 handling exposes raw error pages to users.',
   deps:'None',
   ac:'NI-019 implemented and passing.',
   tcs:'NI-019'},
];

enh.forEach((e,i)=>{
  const r=ws3.addRow({
    id:e.id,mod:e.mod,cur:e.cur,sug:e.sug,biz:e.biz,
    pri:e.pri,type:e.type,deps:e.deps,ac:e.ac,tcs:e.tcs
  });
  const pc=r.getCell(6);
  if(e.pri==='High')   pc.fill=fill(FAIL_BG);
  else if(e.pri==='Medium') pc.fill=fill(NE_BG);
  else                 pc.fill=fill(PASS_BG);
  r.eachCell({includeEmpty:true},cell=>{
    cell.border=cellBorder();
    cell.alignment={vertical:'top',wrapText:true};
  });
  r.height=50;
});


/* ═══════════════════════════════════════════════════════
   SHEET 4 – Future Automation
═══════════════════════════════════════════════════════ */
const ws4=wb.addWorksheet('Future Automation',{tabColor:{argb:'00B050'}});
applyHeader(ws4,[
  {header:'FA ID',            key:'id',   width:11},
  {header:'Module',           key:'mod',  width:18},
  {header:'Proposed Test',    key:'test', width:52},
  {header:'Type',             key:'type', width:18},
  {header:'Priority',         key:'pri',  width:10},
  {header:'Effort Estimate',  key:'eff',  width:16},
  {header:'Framework / Tool', key:'tool', width:22},
  {header:'Rationale',        key:'rat',  width:40},
  {header:'Prerequisite',     key:'pre',  width:32},
]);

const fa=[
  {id:'FA-001',mod:'API',pri:'P1',type:'API Contract',eff:'1 day',tool:'Playwright APIRequestContext',
   test:'Full API contract suite: catalog CRUD, inquiry lifecycle, warranty lifecycle, auth token refresh, rate-limit headers',
   rat:'Catches backend contract regressions before UI tests run',
   pre:'Dev API accessible; test credentials configured'},
  {id:'FA-002',mod:'Client Portal',pri:'P1',type:'Auth E2E',eff:'2 days',tool:'Playwright + page.route',
   test:'Complete portal auth suite ported from frontend repo: login, logout, session expiry, password reset, dashboard data isolation',
   rat:'Security-critical path with no coverage in automation repo',
   pre:'Mocked auth API routes'},
  {id:'FA-003',mod:'Contact / RFQ',pri:'P1',type:'Functional E2E',eff:'1 day',tool:'Playwright + page.route',
   test:'Enquiry form full submission suite: 4 pages × 3 file types, negative validation, double-submit prevention',
   rat:'Primary lead-generation flow; regressions directly impact revenue',
   pre:'Mocked /uploads/images and /inquiries endpoints'},
  {id:'FA-004',mod:'Warranty',pri:'P1',type:'Functional E2E',eff:'1 day',tool:'Playwright + page.route',
   test:'Warranty claim suite: required-field enforcement, minimal submission, optional fields, 5-file limit boundary',
   rat:'Post-sale trust signal; multi-file upload is complex and regression-prone',
   pre:'Mocked warranty endpoints'},
  {id:'FA-005',mod:'Accessibility',pri:'P2',type:'Accessibility',eff:'0.5 day',tool:'@axe-core/playwright',
   test:'Axe-core scan on home, catalog, product detail, contact, warranty, login pages',
   rat:'Accessibility compliance; reduces legal risk',
   pre:'npm install @axe-core/playwright'},
  {id:'FA-006',mod:'Performance',pri:'P3',type:'Performance',eff:'1 day',tool:'Playwright CDP / Lighthouse CI',
   test:'LCP and CLS measurement on home and catalog pages under simulated 4G throttling',
   rat:'Industrial buyers on mobile; slow pages lose enquiries',
   pre:'Lighthouse CI or CDP throttling setup'},
  {id:'FA-007',mod:'Visual Regression',pri:'P3',type:'Visual',eff:'1 day',tool:'Playwright snapshots',
   test:'Pixel-diff snapshots for home, catalog, product detail, contact pages across Chromium and WebKit',
   rat:'Catches unintended CSS/layout changes during frontend refactors',
   pre:'Baseline snapshots committed to repo'},
  {id:'FA-008',mod:'Redirects',pri:'P2',type:'Redirect / SEO',eff:'0.5 day',tool:'Playwright APIRequestContext',
   test:'All legacy redirect entries return 301 with correct Location header',
   rat:'SEO equity preservation; broken redirects lose search ranking',
   pre:'legacyRedirects.js config ported to automation repo'},
  {id:'FA-009',mod:'Security',pri:'P1',type:'Security',eff:'1 day',tool:'Playwright APIRequestContext',
   test:'RBAC enforcement: admin endpoints reject unauthenticated (401) and client-role (403) requests; honeypot fields reject bots',
   rat:'Security-critical; privilege escalation must be caught in CI',
   pre:'Dev API accessible'},
  {id:'FA-010',mod:'Mobile / Responsive',pri:'P2',type:'Responsive',eff:'0.5 day',tool:'Playwright devices',
   test:'Enable Mobile Chrome (Pixel 5) and Mobile Safari (iPhone 12) projects; run full smoke suite on both',
   rat:'Real mobile engines differ from desktop viewport simulation',
   pre:'playwright.config.ts project config update'},
  {id:'FA-011',mod:'Catalog',pri:'P2',type:'Functional',eff:'0.5 day',tool:'Playwright',
   test:'Pagination: page 2 shows different products; clear-search restores full list; 404 for non-existent product ID',
   rat:'Pagination and 404 handling gaps identified in coverage analysis',
   pre:'Sufficient products in dev DB'},
  {id:'FA-012',mod:'SEO',pri:'P2',type:'SEO',eff:'0.5 day',tool:'Playwright',
   test:'Extend seo.spec.ts to cover /services, /about, /global-reach, /warranty, /privacy, /terms',
   rat:'Secondary pages missing from SEO coverage',
   pre:'None'},
];

fa.forEach((f,i)=>{
  const r=ws4.addRow({
    id:f.id,mod:f.mod,test:f.test,type:f.type,pri:f.pri,
    eff:f.eff,tool:f.tool,rat:f.rat,pre:f.pre
  });
  const pc=r.getCell(5);
  if(f.pri==='P1') pc.fill=fill(FAIL_BG);
  else if(f.pri==='P2') pc.fill=fill(NE_BG);
  else pc.fill=fill(PASS_BG);
  r.eachCell({includeEmpty:true},cell=>{
    cell.border=cellBorder();
    cell.alignment={vertical:'top',wrapText:true};
  });
  r.height=44;
});

/* ═══════════════════════════════════════════════════════
   SHEET 5 – DB Migration Log
═══════════════════════════════════════════════════════ */
const ws5=wb.addWorksheet('DB Migration Log',{tabColor:{argb:'FF8C00'}});
applyHeader(ws5,[
  {header:'Migration ID',   key:'id',    width:16},
  {header:'Script File',    key:'file',  width:36},
  {header:'Description',    key:'desc',  width:48},
  {header:'Applied To',     key:'env',   width:20},
  {header:'Status',         key:'stat',  width:16},
  {header:'Applied Date',   key:'date',  width:16},
  {header:'Applied By',     key:'by',    width:20},
  {header:'Notes',          key:'notes', width:36},
]);

const dbm=[
  {id:'MIG-001',file:'Database/schema_new.sql',
   desc:'Full PostgreSQL schema: users, products, orders, quotations, warranty_claims, inquiries tables with constraints',
   env:'Local / Railway',stat:'Applied',date:'2026-10-01',by:'Dev Team',
   notes:'Includes single-use password reset token columns per README'},
  {id:'MIG-002',file:'Database/02_seed.sql',
   desc:'Seed data: compressor parts (Grasso, Sabroe, Kirloskar, Bitzer, Carrier, Mycom, York, Vilter), sample users',
   env:'Local / Railway',stat:'Applied',date:'2026-10-01',by:'Dev Team',
   notes:'Product ID 89 (Sabroe Cylinder Liner) required by automation tests AT-008, AT-009, AT-010, AT-016'},
  {id:'MIG-003',file:'effortsengineers-backend/scripts/migrate_catalog_metadata.sql',
   desc:'Adds material_size, stock_status, stock_quantity, image_url columns to products table',
   env:'Local / Railway',stat:'Applied',date:'2026-10-15',by:'Dev Team',notes:''},
  {id:'MIG-004',file:'effortsengineers-backend/scripts/migrate_portal_accounts.sql',
   desc:'Adds managed_by_env, username columns to users; supports portal account management',
   env:'Local / Railway',stat:'Applied',date:'2026-10-20',by:'Dev Team',notes:''},
  {id:'MIG-005',file:'effortsengineers-backend/scripts/schema_new.sql',
   desc:'Adds reset_token, reset_token_expires columns to users for single-use password reset flow',
   env:'Local / Railway',stat:'Applied',date:'2026-11-01',by:'Dev Team',
   notes:'README: apply schema_new.sql before using single-use password resets'},
  {id:'MIG-006',file:'effortsengineers-backend/scripts/clean_placeholder_sizes.sql',
   desc:'Cleans placeholder material_size values from catalog',
   env:'Local / Railway',stat:'Applied',date:'2026-11-10',by:'Dev Team',notes:''},
  {id:'MIG-007',file:'effortsengineers-backend/scripts/remove_demo_portal_accounts.sql',
   desc:'Removes demo portal accounts from production database',
   env:'Railway (Production)',stat:'Applied',date:'2026-11-15',by:'Dev Team',
   notes:'Production-only migration; do not apply to dev/staging'},
  {id:'MIG-008',file:'Database/import_master_photo_sheet.sql',
   desc:'Imports product image URLs from Efforts_Engineers_Parts_Photo_Master_Sheet.xlsx into products table',
   env:'Local / Railway',stat:'Applied',date:'2026-11-20',by:'Dev Team',notes:''},
];

dbm.forEach((d,i)=>{
  const r=ws5.addRow({
    id:d.id,file:d.file,desc:d.desc,env:d.env,
    stat:d.stat,date:d.date,by:d.by,notes:d.notes
  });
  const sc=r.getCell(5);
  if(d.stat==='Applied') sc.fill=fill(PASS_BG);
  else if(d.stat==='Pending') sc.fill=fill(NE_BG);
  else sc.fill=fill(FAIL_BG);
  r.eachCell({includeEmpty:true},cell=>{
    cell.border=cellBorder();
    cell.alignment={vertical:'top',wrapText:true};
  });
  r.height=38;
});

/* ═══════════════════════════════════════════════════════
   SHEET 6 – Deployment Checklist
═══════════════════════════════════════════════════════ */
const ws6=wb.addWorksheet('Deployment Checklist',{tabColor:{argb:'0070C0'}});
applyHeader(ws6,[
  {header:'Item ID',      key:'id',    width:11},
  {header:'Category',     key:'cat',   width:18},
  {header:'Checklist Item', key:'item', width:52},
  {header:'Owner',        key:'own',   width:16},
  {header:'Status',       key:'stat',  width:16},
  {header:'Priority',     key:'pri',   width:10},
  {header:'Notes',        key:'notes', width:40},
]);

const chk=[
  {id:'DC-001',cat:'Backend',item:'Apply schema_new.sql to target database before deploying password reset feature',own:'Dev Team',stat:'Required',pri:'High',notes:'README explicitly states this prerequisite'},
  {id:'DC-002',cat:'Backend',item:'Set FORMSUBMIT_TOKEN in Railway secret environment (never in frontend env vars)',own:'Dev Team',stat:'Required',pri:'High',notes:'Email notifications fail silently without this'},
  {id:'DC-003',cat:'Backend',item:'Set APP_ENV=staging and STAGING_FORMSUBMIT_TOKEN for staging deployments',own:'Dev Team',stat:'Required',pri:'High',notes:'Staging sends fail-closed when settings missing'},
  {id:'DC-004',cat:'Backend',item:'Configure STAGING_EMAIL_TO and STAGING_EMAIL_ALLOWLIST for staging QA inbox',own:'Dev Team',stat:'Required',pri:'Medium',notes:'Non-allow-listed CC and reply-to addresses are dropped in staging'},
  {id:'DC-005',cat:'Backend',item:'Verify DATABASE_URL or DB_PORT is correctly set for target environment (default 5433 local, 5432 Railway)',own:'Dev Team',stat:'Required',pri:'High',notes:''},
  {id:'DC-006',cat:'Backend',item:'Run npm run test:mock to confirm all 19 backend unit tests pass before deploy',own:'QA',stat:'Required',pri:'High',notes:'19/19 tests must pass'},
  {id:'DC-007',cat:'Frontend',item:'Run npm run build and verify all 21 pages prerender without errors',own:'Dev Team',stat:'Required',pri:'High',notes:'Build failures block deployment'},
  {id:'DC-008',cat:'Frontend',item:'Confirm NEXT_PUBLIC_API_URL points to correct backend URL for target environment',own:'Dev Team',stat:'Required',pri:'High',notes:''},
  {id:'DC-009',cat:'Automation',item:'Run Playwright smoke suite (@smoke tag) against dev URL and confirm AT-002, AT-004, AT-006–015 pass',own:'QA',stat:'Required',pri:'High',notes:'AT-001, AT-003, AT-005, AT-016 currently failing – investigate before production release'},
  {id:'DC-010',cat:'Automation',item:'Resolve AT-001 / AT-003 / AT-005 / AT-016 failures (ENH-001, ENH-002, ENH-003) before production release',own:'Dev + QA',stat:'Pending',pri:'High',notes:'3 failing smoke/regression tests indicate live site issues'},
  {id:'DC-011',cat:'Database',item:'Take database backup before applying any migration scripts',own:'Dev Team',stat:'Required',pri:'High',notes:'backup_railway.dump and backup_local.dump patterns established'},
  {id:'DC-012',cat:'Database',item:'Verify product ID 89 (Sabroe Cylinder Liner) exists in target DB after seed',own:'QA',stat:'Required',pri:'Medium',notes:'Required by AT-008, AT-009, AT-010, AT-016'},
  {id:'DC-013',cat:'Security',item:'Confirm Helmet middleware is active and CORS origins are restricted to known frontend domains',own:'Dev Team',stat:'Required',pri:'High',notes:''},
  {id:'DC-014',cat:'Security',item:'Confirm JWT secret is a strong random value (not default) in production environment',own:'Dev Team',stat:'Required',pri:'High',notes:''},
  {id:'DC-015',cat:'Security',item:'Confirm rate limiting is active on /api/auth/login (10 req/15 min) and /api/auth/register (5 req/15 min)',own:'Dev Team',stat:'Required',pri:'High',notes:'Rate limits skip in test environment only'},
  {id:'DC-016',cat:'SEO',item:'Verify robots.js and sitemap.js generate correctly for production domain',own:'Dev Team',stat:'Required',pri:'Medium',notes:''},
  {id:'DC-017',cat:'CI/CD',item:'Confirm GitHub Actions playwright.yml workflow runs on PR and main branch push',own:'Dev Team',stat:'Recommended',pri:'Medium',notes:'Workflow file exists at .github/workflows/playwright.yml'},
  {id:'DC-018',cat:'CI/CD',item:'Enable trace and screenshot artifacts in CI workflow for failed test runs',own:'QA',stat:'Recommended',pri:'Medium',notes:'See ENH-013'},
  {id:'DC-019',cat:'Monitoring',item:'Confirm Railway deployment health check endpoint /api/health returns 200 after deploy',own:'Dev Team',stat:'Required',pri:'High',notes:''},
  {id:'DC-020',cat:'Documentation',item:'Update README with any new environment variables or migration steps added in this release',own:'Dev Team',stat:'Required',pri:'Low',notes:''},
];

chk.forEach((c,i)=>{
  const r=ws6.addRow({
    id:c.id,cat:c.cat,item:c.item,own:c.own,
    stat:c.stat,pri:c.pri,notes:c.notes
  });
  const sc=r.getCell(5);
  if(c.stat==='Required')    sc.fill=fill(NE_BG);
  else if(c.stat==='Pending') sc.fill=fill(FAIL_BG);
  else                        sc.fill=fill(PASS_BG);
  const pc=r.getCell(6);
  if(c.pri==='High')   pc.fill=fill(FAIL_BG);
  else if(c.pri==='Medium') pc.fill=fill(NE_BG);
  else pc.fill=fill(PASS_BG);
  r.eachCell({includeEmpty:true},cell=>{
    cell.border=cellBorder();
    cell.alignment={vertical:'top',wrapText:true};
  });
  r.height=38;
});


/* ═══════════════════════════════════════════════════════
   SAVE
═══════════════════════════════════════════════════════ */
const outPath=path.join(__dirname,'EffortsEngineers_Automation_QA_Report.xlsx');
wb.xlsx.writeFile(outPath).then(()=>{
  console.log('Report saved to: '+outPath);
}).catch(err=>{
  console.error('Failed to save report:',err.message);
  process.exit(1);
});
