import pickle
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (Paragraph, Spacer, Table, TableStyle,
                                 HRFlowable, PageBreak, KeepTogether)
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from reportlab.lib.colors import HexColor

with open('story_part1.pkl', 'rb') as f:
    story = pickle.load(f)

W, H = A4
MARGIN = 18*mm
NAVY    = HexColor('#1F3864')
RED     = HexColor('#C00000')
ORANGE  = HexColor('#E26B0A')
LGREEN  = HexColor('#C6EFCE')
LRED    = HexColor('#FFC7CE')
LORANGE = HexColor('#FFEB9C')
LGREY   = HexColor('#F2F2F2')
MGREY   = HexColor('#595959')
WHITE   = colors.white
BLACK   = colors.black
CW = W - 2*MARGIN

base = getSampleStyleSheet()
def S(n, **kw): return ParagraphStyle(n, parent=base['Normal'], **kw)
sH2   = S('h2p', fontSize=11, textColor=NAVY, fontName='Helvetica-Bold', spaceBefore=8, spaceAfter=3, leading=16)
sBody = S('bdp', fontSize=9,  textColor=BLACK, fontName='Helvetica', leading=13, spaceBefore=2, spaceAfter=2)
sSmall= S('smp', fontSize=8,  textColor=MGREY, fontName='Helvetica', leading=11)

def sp(h=4): return Spacer(1, h*mm)

def sec_hdr(title, bg=NAVY):
    t = Table([[Paragraph(title, S('sh2', fontSize=12, textColor=WHITE,
                fontName='Helvetica-Bold', leading=16))]],
              colWidths=[CW])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), bg),
        ('TOPPADDING', (0,0), (-1,-1), 7),
        ('BOTTOMPADDING', (0,0), (-1,-1), 7),
        ('LEFTPADDING', (0,0), (-1,-1), 10),
    ]))
    return t

def ftable(headers, rows, widths, row_colors=None):
    hstyle = S('fhd', fontSize=8, textColor=WHITE, fontName='Helvetica-Bold',
               leading=11, alignment=TA_CENTER)
    data = [[Paragraph(h, hstyle) for h in headers]]
    for row in rows:
        data.append([Paragraph(str(c) if c else '', sBody) for c in row])
    t = Table(data, colWidths=widths, repeatRows=1)
    ts = [
        ('BACKGROUND', (0,0), (-1,0), NAVY),
        ('BOX',        (0,0), (-1,-1), 0.5, HexColor('#CCCCCC')),
        ('INNERGRID',  (0,0), (-1,-1), 0.3, HexColor('#E0E0E0')),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('LEFTPADDING', (0,0), (-1,-1), 5),
        ('VALIGN',     (0,0), (-1,-1), 'TOP'),
    ]
    for i in range(1, len(rows)+1):
        bg = row_colors[i-1] if row_colors else (WHITE if i%2==1 else LGREY)
        ts.append(('BACKGROUND', (0,i), (-1,i), bg))
    t.setStyle(TableStyle(ts))
    return t

def rc(result):
    if 'FAIL' in result: return LRED
    if 'NOT TESTED' in result or 'PARTIAL' in result: return LORANGE
    return LGREEN

# ── SECTION 1: ROUTE STATUS ──────────────────────────────────────────────────
story.append(sec_hdr('1. ROUTE STATUS — HTTP RESPONSES'))
story.append(sp(3))
route_rows = [
    ('/', '200', 'index, follow', 'dev domain', 'FAIL — noindex required on dev'),
    ('/products', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/contact', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/services', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/about', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/warranty', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/terms', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/privacy', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/global-reach', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/productsourcing', '200', 'index, follow', 'dev domain', 'PASS'),
    ('/auth/login', '200', 'noindex', 'dev domain', 'PASS'),
    ('/auth/register', '200', 'noindex', 'dev domain', 'PASS'),
    ('/client/dashboard', '200', 'noindex', 'dev domain', 'PASS'),
    ('/admin/dashboard', '200', 'noindex', 'dev domain', 'PASS'),
    ('/robots.txt', '200', 'N/A', 'N/A', 'PASS'),
    ('/sitemap.xml', '200', 'N/A', 'N/A', 'PASS — 506 URLs'),
    ('/brochure.pdf', '200', 'N/A', 'N/A', 'PASS — 201 KB'),
]
story.append(ftable(
    ['Route', 'HTTP', 'Robots', 'Canonical', 'Result'],
    route_rows,
    [32*mm, 14*mm, 28*mm, 28*mm, 73*mm],
    [rc(r[4]) for r in route_rows]
))
story.append(sp(4))

# ── SECTION 2: SECURITY HEADERS ──────────────────────────────────────────────
story.append(sec_hdr('2. SECURITY HEADERS'))
story.append(sp(3))
sec_rows = [
    ('Content-Security-Policy', 'present', 'PASS', 'Resolved since last audit'),
    ('Strict-Transport-Security', 'present', 'PASS', 'Resolved since last audit'),
    ('X-Content-Type-Options', 'nosniff', 'PASS', 'Resolved since last audit'),
    ('X-Frame-Options', 'DENY', 'PASS', 'Resolved since last audit'),
    ('X-Powered-By', 'hidden', 'PASS', 'Next.js header suppressed'),
    ('Referrer-Policy', 'not verified', 'NOT TESTED', 'Requires curl -I check'),
    ('Permissions-Policy', 'not verified', 'NOT TESTED', 'Requires curl -I check'),
    ('HTTPS redirect HTTP->HTTPS', 'not verified', 'NOT TESTED', 'Production domain only'),
]
story.append(ftable(
    ['Header', 'Value Observed', 'Result', 'Notes'],
    sec_rows,
    [55*mm, 35*mm, 25*mm, 60*mm],
    [rc(r[2]) for r in sec_rows]
))
story.append(sp(4))

# ── SECTION 3: SEO ───────────────────────────────────────────────────────────
story.append(sec_hdr('3. SEO & METADATA'))
story.append(sp(3))
seo_rows = [
    ('Dev indexing — robots meta', 'index, follow on all public pages', 'FAIL — CRITICAL', 'ALLOW_DEV_INDEXING still active. Remove env var and redeploy.'),
    ('robots.txt — dev', 'Allows / for all bots', 'FAIL', 'Dev should Disallow: / for all bots.'),
    ('Sitemap.xml', '506 URLs, HTTP 200, valid urlset', 'PASS', 'Switch to production domain at cutover.'),
    ('Canonical tags', 'Point to dev.effortsengineers.in', 'FAIL', 'Must point to effortsengineers.in at production cutover.'),
    ('Unique page titles', 'All tested pages unique', 'PASS', 'Playwright seo.spec.ts passed'),
    ('Meta descriptions', 'Present and non-empty', 'PASS', 'All tested pages pass'),
    ('H1 — Home', 'Industrial Compressor Spare Parts Since 1986', 'PASS', 'Confirmed live'),
    ('Open Graph metadata', 'og:title, description, url, image present', 'PASS', 'SEO-HOME-001 passed'),
    ('JSON-LD structured data', '1 valid block on Home', 'PASS', 'SEO-HOME-004 passed'),
    ('Heading hierarchy', 'Single H1, logical sequence', 'PASS', 'SEO-HOME-003 passed'),
    ('Image alt attributes', 'Zero missing alt on Home', 'PASS', 'SEO-HOME-002 passed'),
    ('Product title deduplication', 'Sabroe CMO Series - Cylinder Liner (no repeat)', 'PASS', 'M1/M11 fix applied. seo.spec.ts fixture needs healing.'),
    ('Internal link syntax', 'No invalid href values on Home', 'PASS', 'SEO-HOME-006 passed'),
    ('llms.txt / GEO file', 'Returns 200 with business facts', 'PASS', 'Confirmed in prior audit'),
]
story.append(ftable(
    ['Check', 'Observed', 'Result', 'Notes / Fix'],
    seo_rows,
    [42*mm, 45*mm, 22*mm, 66*mm],
    [rc(r[2]) for r in seo_rows]
))
story.append(PageBreak())

# ── SECTION 4: FUNCTIONALITY ─────────────────────────────────────────────────
story.append(sec_hdr('4. FUNCTIONALITY'))
story.append(sp(3))
func_rows = [
    ('Home page loads HTTP 200', 'PASS', 'Confirmed live'),
    ('H1 correct: Industrial Compressor Spare Parts Since 1986', 'PASS', 'Confirmed live via audit script'),
    ('40+ Years claim (inaccurate — should be 40 Years)', 'FAIL', 'Live site still shows 40+. M2 open.'),
    ('Sourced on Enquiry section (Bitzer, Bock, Daikin)', 'PASS', 'Confirmed live — B1 resolved'),
    ('Doubled asterisk on Compressor Make field', 'PASS', 'Not found in live HTML — N2 resolved'),
    ('Navigation — Solutions & Spares dropdown', 'PASS', 'Playwright navigation.spec.ts passed'),
    ('Navigation — Company & Support dropdown', 'PASS', 'Playwright navigation.spec.ts passed'),
    ('Nav accessible name includes description text', 'FAIL', 'Received: "Compressor Services & Coordination Service coordination through external partners". Test expects name only.'),
    ('Footer legal links (Privacy, Terms)', 'PASS', 'Playwright navigation.spec.ts passed'),
    ('Quote Builder button functional', 'PASS', 'Playwright quote-builder.spec.ts: drawer opens, 1 item selected'),
    ('Quote quantity increment', 'PASS', 'Playwright quote-builder.spec.ts passed'),
    ('Quote required field validation', 'PASS', 'Playwright quote-builder.spec.ts passed'),
    ('Catalog loads HTTP 200', 'PASS', 'Confirmed live'),
    ('Catalog pagination present', 'PASS', 'Confirmed live — 24 per page, 21 pages'),
    ('Catalog placeholder text (sizes to add)', 'PASS', 'Not found in live /products HTML — H2 resolved'),
    ('Catalog representative image badge', 'PASS', 'Badge present on catalog cards — resolved'),
    ('Catalog brand filter (Sabroe)', 'FAIL', 'Playwright catalog.spec.ts: Cylinder Liner link not found after M1 title fix. Spec needs healing.'),
    ('Catalog search', 'FAIL', 'Playwright catalog.spec.ts: same locator failure after title deduplication'),
    ('Product detail page', 'FAIL', 'Playwright catalog.spec.ts: locator failure blocks detail test'),
    ('Product title no brand repeat', 'PASS', 'getProductCardTitle/getProductDetailTitle applied — M1/M11 resolved'),
    ('Back to catalog preserves filters', 'PASS', 'Code verified'),
    ('Pagination Previous disabled on page 1', 'PASS', 'span aria-disabled=true — R4 resolved'),
    ('Contact form required field validation', 'PASS', 'Playwright forms.spec.ts passed'),
    ('Contact form email validation', 'PASS', 'Playwright forms.spec.ts passed'),
    ('Honeypot field hidden (aria-hidden)', 'PASS', 'aria-hidden confirmed in live HTML — M12 resolved'),
    ('Honeypot text visible to users', 'PASS', 'Leave this field empty NOT in live HTML'),
    ('Warranty form required fields', 'PASS', 'Playwright forms.spec.ts passed'),
    ('Warranty running hours field present', 'PASS', 'Playwright warranty-claim.spec.ts fills field'),
    ('Warranty 6th file blocked', 'PASS', 'Playwright warranty-claim.spec.ts passed'),
    ('Warranty unsupported file type rejected', 'PASS', 'Playwright warranty-claim.spec.ts passed'),
    ('Enquiry form attachment upload (mocked)', 'PASS', 'Playwright enquiry-submission.spec.ts passed'),
    ('Enquiry oversized file rejected', 'PASS', 'Playwright enquiry-submission.spec.ts passed'),
    ('Portal login required fields', 'PASS', 'Playwright auth.spec.ts passed'),
    ('Portal registration required fields', 'PASS', 'Playwright auth.spec.ts passed'),
    ('Portal login flow (mocked API)', 'FAIL', 'client-portal.spec.ts: URL stays at /auth/login after mocked login — heading not found'),
    ('Portal session expiry redirect', 'PASS', 'Playwright client-portal.spec.ts passed'),
    ('Portal logout clears session', 'PASS', 'Playwright client-portal.spec.ts passed'),
    ('Unauthenticated /client/dashboard redirects', 'PASS', 'Playwright rbac.spec.ts passed'),
    ('Forgot password flow (mocked)', 'FAIL', 'Playwright client-portal.spec.ts: Forgot Password button not found — timeout 30s'),
    ('Admin dashboard redirect for client role', 'FAIL', 'Playwright rbac.spec.ts: redirects to /auth/login not / — test assertion wrong'),
    ('Contact page email shown', 'FAIL', 'Personal email saurabh@ shown. sales@effortsengineers.in not present. L2 open.'),
    ('Contact page PIN 411016', 'PASS', 'Confirmed in live HTML'),
    ('Terms GSTIN present', 'PASS', 'Confirmed in live HTML'),
    ('Terms cancellation/refund clause', 'PASS', 'Confirmed in live HTML'),
    ('Terms pricing indicator clause (no prices on site)', 'FAIL', 'pricing indicator text still in Terms. M10 open.'),
    ('Terms of Service label (should be Terms & Conditions)', 'PASS', 'Not found in live HTML — R3 resolved'),
    ('Brochure PDF accessible', 'PASS', 'HTTP 200, 201KB — confirmed'),
    ('Mobile no horizontal overflow at 390px', 'PASS', 'Playwright mobile.spec.ts passed'),
    ('Mobile hamburger menu opens', 'PASS', 'Playwright mobile.spec.ts passed'),
    ('Mobile dropdowns accessible by tap', 'PASS', 'Playwright mobile.spec.ts passed'),
]
story.append(ftable(
    ['Check', 'Result', 'Evidence / Notes'],
    func_rows,
    [80*mm, 22*mm, 73*mm],
    [rc(r[1]) for r in func_rows]
))
story.append(PageBreak())

print("Part 2 done")
with open('story_part2.pkl', 'wb') as f:
    pickle.dump(story, f)
print("Saved")
