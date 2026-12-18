// EffortsEngineers_Automation_QA_Report.xlsx generator
const ExcelJS = require('exceljs');
const path = require('path');

const wb = new ExcelJS.Workbook();
wb.creator = 'Amazon Q – QA Automation Architect';
wb.created = new Date('2026-12-18');

// ── colour palette ──────────────────────────────────────────────────────────
const C = {
  headerBg:   '1F3864', headerFg: 'FFFFFF',
  pass:       'C6EFCE', passFg:   '276221',
  fail:       'FFC7CE', failFg:   '9C0006',
  notExec:    'FFEB9C', notExecFg:'9C6500',
  notImpl:    'D9D9D9', notImplFg:'595959',
  high:       'FFC7CE', highFg:   '9C0006',
  medium:     'FFEB9C', medFg:    '9C6500',
  low:        'C6EFCE', lowFg:    '276221',
  sectionBg:  'D6E4F0',
  altRow:     'F2F7FB',
};

function hdr(ws, cols) {
  ws.columns = cols;
  const row = ws.getRow(1);
  row.values = cols.map(c => c.header);
  row.eachCell(cell => {
    cell.fill   = { type:'pattern', pattern:'solid', fgColor:{argb:C.headerBg} };
    cell.font   = { bold:true, color:{argb:C.headerFg}, size:10 };
    cell.alignment = { vertical:'middle', horizontal:'center', wrapText:true };
    cell.border = {
      top:{style:'thin'}, bottom:{style:'thin'},
      left:{style:'thin'}, right:{style:'thin'}
    };
  });
  row.height = 30;
  ws.autoFilter = { from:'A1', to:{ row:1, column:cols.length } };
  ws.views = [{ state:'frozen', ySplit:1 }];
}

function statusFill(status) {
  if (status === 'Pass')           return { type:'pattern', pattern:'solid', fgColor:{argb:C.pass} };
  if (status === 'Fail')           return { type:'pattern', pattern:'solid', fgColor:{argb:C.fail} };
  if (status === 'Not Executed')   return { type:'pattern', pattern:'solid', fgColor:{argb:C.notExec} };
  if (status === 'Not Implemented')return { type:'pattern', pattern:'solid', fgColor:{argb:C.notImpl} };
  return {};
}

function styleRow(row, statusCol) {
  const status = row.getCell(statusCol).value;
  const fill   = statusFill(status);
  if (fill.type) row.getCell(statusCol).fill = fill;
  row.eachCell({ includeEmpty:true }, cell => {
    cell.border = {
      top:{style:'thin',color:{argb:'D0D0D0'}},
      bottom:{style:'thin',color:{argb:'D0D0D0'}},
      left:{style:'thin',color:{argb:'D0D0D0'}},
      right:{style:'thin',color:{argb:'D0D0D0'}}
    };
    cell.alignment = { vertical:'top', wrapText:true };
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// SHEET 1 – Automated Tests
// ═══════════════════════════════════════════════════════════════════════════
const ws1 = wb.addWorksheet('Automated Tests', { tabColor:{argb:'1F3864'} });
hdr(ws1, [
  { header:'TC ID',            key:'id',       width:12 },
  { header:'Module',           key:'module',   width:16 },
  { header:'Test Scenario',    key:'scenario', width:42 },
  { header:'Test Type',        key:'type',     width:14 },
  { header:'Tag',              key:'tag',      width:12 },
  { header:'Automation File',  key:'file',     width:32 },
  { header:'Browsers',         key:'browsers', width:22 },
  { header:'Expected Result',  key:'expected', width:38 },
  { header:'Actual Result',    key:'actual',   width:38 },
  { header:'Status',           key:'status',   width:14 },
  { header:'Failure Reason',   key:'reason',   width:40 },
  { header:'Execution Date',   key:'date',     width:16 },
  { header:'Environment',      key:'env',      width:28 },
  { header:'Duration (ms)',    key:'duration', width:14 },
  { header:'Comments',         key:'comments', width:32 },
]);

const execDate = '2026-12-18';
const env      = 'https://dev.effortsengineers.in';
const browsers = 'Chromium, Firefox, WebKit';

const automatedTests = [
  // seed.spec.ts
  {
    id:'AT-001', module:'Home', tag:'@smoke',
    scenario:'seed site context – page title matches /Efforts Engineers/ and primary heading "Industrial Compressor Spare Parts Since 1986" is visible',
    type:'Smoke', file:'tests/e2e/seed.spec.ts',
    expected:'Title matches /Efforts Engineers/; heading "Industrial Compressor Spare Parts Since 1986" visible',
    actual:'Title passed; heading NOT FOUND on dev site (element not found after 5 000 ms)',
    status:'Fail',
    reason:'Home page heading text on dev site does not match "Engineering Excellence Since 1986". Possible content change on dev deployment.',
    duration:'~6 200', browsers, date:execDate, env,
    comments:'Fails on all 3 browsers. Investigate current H1 text on dev home page.'
  },
  // home.spec.ts
  {
    id:'AT-002', module:'Home', tag:'@smoke',
    scenario:'home page exposes site identity and metadata – primary heading visible, title /Efforts Engineers/, meta description non-empty, canonical href non-empty',
    type:'Smoke', file:'tests/e2e/home.spec.ts',
    expected:'Heading visible; title, meta description, canonical all present',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 600', browsers, date:execDate, env, comments:''
  },
  // navigation.spec.ts – NAV-01
  {
    id:'AT-003', module:'Navigation', tag:'@smoke',
    scenario:'Solutions & Spares menu navigates to catalog – links for Products & Catalog, Services & Projects, Custom Sourcing visible; catalog link navigates to /products',
    type:'Smoke', file:'tests/e2e/navigation.spec.ts',
    expected:'All three sub-links visible; /products loads with "Compressor Spares Catalog" heading',
    actual:'Link "Services & Projects" not found in navigation after menu open (element not found)',
    status:'Fail',
    reason:'Nav link label mismatch: test expects "Services & Projects" but live nav may use a different label (e.g. "Services"). Fails all 3 browsers.',
    duration:'~6 900', browsers, date:execDate, env,
    comments:'Catalog link click and /products heading assertion not reached due to earlier failure.'
  },
  // navigation.spec.ts – NAV-02
  {
    id:'AT-004', module:'Navigation', tag:'@regression',
    scenario:'Company & Support menu navigates to contact – About Us, Warranty & FAQ, Contact Us links visible; Contact Us navigates to /contact',
    type:'Regression', file:'tests/e2e/navigation.spec.ts',
    expected:'/contact loads with "Contact Efforts Engineers" heading',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~3 500', browsers, date:execDate, env, comments:''
  },
  // navigation.spec.ts – footer
  {
    id:'AT-005', module:'Navigation', tag:'@regression',
    scenario:'Footer links open legal pages – Privacy Policy navigates to /privacy; Terms of Service navigates to /terms',
    type:'Regression', file:'tests/e2e/navigation.spec.ts',
    expected:'/privacy and /terms load with correct headings',
    actual:'Privacy Policy link passed; Terms of Service link timed out after 30 000 ms (element not found in footer)',
    status:'Fail',
    reason:'Footer "Terms of Service" link not found via getByLabel("Business profiles"). Possible ARIA label mismatch or footer structure change. Timed out on all 3 browsers.',
    duration:'~30 100', browsers, date:execDate, env,
    comments:'Privacy Policy step passes; Terms step times out. Footer ARIA labelling needs investigation.'
  },
  // catalog.spec.ts – filter
  {
    id:'AT-006', module:'Catalog', tag:'@smoke',
    scenario:'Catalog filters products by brand and category – filter by Sabroe shows Cylinder Liner; combined filter excludes Crankshaft',
    type:'Smoke', file:'tests/e2e/catalog.spec.ts',
    expected:'URL contains brand=Sabroe; Cylinder Liner visible; Crankshaft count 0',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~2 800', browsers, date:execDate, env, comments:''
  },
  // catalog.spec.ts – search
  {
    id:'AT-007', module:'Catalog', tag:'@regression',
    scenario:'Catalog search finds matching parts – search "Piston Assembly" shows matches; search "Cylinder Liner" excludes Piston Assembly',
    type:'Regression', file:'tests/e2e/catalog.spec.ts',
    expected:'Search results update correctly for each query',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~3 100', browsers, date:execDate, env, comments:''
  },
  // catalog.spec.ts – product detail
  {
    id:'AT-008', module:'Catalog', tag:'@smoke',
    scenario:'Product detail shows part information and returns to catalog – heading contains "Cylinder Liner"; Compatible models label visible; Back to catalog returns to /products',
    type:'Smoke', file:'tests/e2e/catalog.spec.ts',
    expected:'Detail page renders; back link returns to /products',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~2 500', browsers, date:execDate, env, comments:''
  },
  // quote-builder.spec.ts – retains fields
  {
    id:'AT-009', module:'Quote Builder', tag:'@smoke',
    scenario:'Product quote builder retains selected part and contact fields – 1 item selected; name/email/phone/company/notes fields visible; quantity increments to 2',
    type:'Smoke', file:'tests/e2e/quote-builder.spec.ts',
    expected:'Quote drawer opens with correct item count and all contact fields',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~2 000', browsers, date:execDate, env, comments:''
  },
  // quote-builder.spec.ts – validation
  {
    id:'AT-010', module:'Quote Builder', tag:'@regression',
    scenario:'Quote request validates required contact fields without a live submission – name field required; no POST intercepted',
    type:'Regression', file:'tests/e2e/quote-builder.spec.ts',
    expected:'Required validation fires; no live request sent',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 900', browsers, date:execDate, env, comments:''
  },
  // forms.spec.ts – contact
  {
    id:'AT-011', module:'Contact / RFQ', tag:'@smoke',
    scenario:'Contact form validates required fields and email without a live submission – name required; invalid email fails validity; no POST intercepted',
    type:'Smoke', file:'tests/e2e/forms.spec.ts',
    expected:'Required and email format validation fires; no live submission',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 700', browsers, date:execDate, env, comments:''
  },
  // forms.spec.ts – warranty
  {
    id:'AT-012', module:'Warranty', tag:'@regression',
    scenario:'Warranty claim form validates required claim details – name, email, invoice, issue all required; no POST intercepted',
    type:'Regression', file:'tests/e2e/forms.spec.ts',
    expected:'All four required fields validated; no live submission',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 800', browsers, date:execDate, env, comments:''
  },
  // auth.spec.ts – login
  {
    id:'AT-013', module:'Auth / Portal', tag:'@smoke',
    scenario:'Portal login requires credentials – heading visible; userId and password fields have required attribute; empty submit fails validity; no POST intercepted',
    type:'Smoke', file:'tests/e2e/auth.spec.ts',
    expected:'Login form present with required fields; no live login attempt',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 400', browsers, date:execDate, env, comments:''
  },
  // auth.spec.ts – registration
  {
    id:'AT-014', module:'Auth / Portal', tag:'@regression',
    scenario:'Registration displays account requirements and prevents incomplete submission – heading, required fields, password guidance visible; empty submit fails validity; no POST intercepted',
    type:'Regression', file:'tests/e2e/auth.spec.ts',
    expected:'Registration form present with guidance; no live account created',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~1 600', browsers, date:execDate, env, comments:''
  },
  // mobile.spec.ts
  {
    id:'AT-015', module:'Mobile / Responsive', tag:'@regression',
    scenario:'Mobile navigation works without horizontal overflow – 390 px viewport; toggle visible; Solutions & Spares menu opens; no horizontal scroll',
    type:'Regression', file:'tests/e2e/mobile.spec.ts',
    expected:'Nav toggle works; menu links visible; scrollWidth <= clientWidth',
    actual:'All assertions passed on Chromium, Firefox, WebKit',
    status:'Pass',
    reason:'', duration:'~2 000', browsers, date:execDate, env, comments:''
  },
  // seo.spec.ts
  {
    id:'AT-016', module:'SEO', tag:'@regression',
    scenario:'Key routes expose page-specific SEO metadata – title, heading, meta description, canonical checked for /, /products, /products/89, /contact, /auth/login',
    type:'Regression', file:'tests/e2e/seo.spec.ts',
    expected:'Each route has correct title, heading, non-empty description, canonical matching its own path',
    actual:'Fails at first route (/): heading "Engineering Excellence Since 1986" not found (same root cause as AT-001)',
    status:'Fail',
    reason:'Home page H1 text mismatch on dev site. Fails all 3 browsers at the / route check.',
    duration:'~6 200', browsers, date:execDate, env,
    comments:'Remaining routes not evaluated due to loop failure at first iteration.'
  },
];

automatedTests.forEach((t, i) => {
  const row = ws1.addRow({
    id:t.id, module:t.module, scenario:t.scenario, type:t.type, tag:t.tag,
    file:t.file, browsers:t.browsers, expected:t.expected, actual:t.actual,
    status:t.status, reason:t.reason, date:t.date, env:t.env,
    duration:t.duration, comments:t.comments
  });
  if (i % 2 === 1) {
    row.eachCell({ includeEmpty:true }, cell => {
      if (!cell.fill || !cell.fill.fgColor) {
        cell.fill = { type:'pattern', pattern:'solid', fgColor:{argb:C.altRow} };
      }
    });
  }
  styleRow(row, 10); // status col index
  row.height = 40;
});

module.exports = { wb, C, hdr, styleRow, statusFill };
