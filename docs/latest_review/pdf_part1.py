from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (SimpleDocTemplate, Paragraph, Spacer, Table,
                                 TableStyle, HRFlowable, PageBreak, KeepTogether)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
from reportlab.platypus import BaseDocTemplate, Frame, PageTemplate
from reportlab.lib.colors import HexColor
import datetime

OUT = r'D:\EffortsEngineers\docs\latest_review\efforts_engineers_dev_audit.pdf'

# ── Palette ──────────────────────────────────────────────────────────────────
NAVY    = HexColor('#1F3864')
RED     = HexColor('#C00000')
ORANGE  = HexColor('#E26B0A')
YELLOW  = HexColor('#FFD966')
GREEN   = HexColor('#375623')
LGREEN  = HexColor('#C6EFCE')
LRED    = HexColor('#FFC7CE')
LORANGE = HexColor('#FFEB9C')
LGREY   = HexColor('#F2F2F2')
MGREY   = HexColor('#595959')
WHITE   = colors.white
BLACK   = colors.black

W, H = A4
MARGIN = 18*mm

# ── Styles ───────────────────────────────────────────────────────────────────
base = getSampleStyleSheet()

def S(name, parent='Normal', **kw):
    return ParagraphStyle(name, parent=base[parent], **kw)

sTitle   = S('sTitle',   fontSize=26, textColor=WHITE,  alignment=TA_CENTER, leading=32, fontName='Helvetica-Bold')
sSub     = S('sSub',     fontSize=11, textColor=WHITE,  alignment=TA_CENTER, leading=16, fontName='Helvetica')
sH1      = S('sH1',      fontSize=14, textColor=NAVY,   leading=20, fontName='Helvetica-Bold', spaceBefore=10, spaceAfter=4)
sH2      = S('sH2',      fontSize=11, textColor=NAVY,   leading=16, fontName='Helvetica-Bold', spaceBefore=8,  spaceAfter=3)
sBody    = S('sBody',    fontSize=9,  textColor=BLACK,  leading=13, fontName='Helvetica',      spaceBefore=2,  spaceAfter=2)
sSmall   = S('sSmall',   fontSize=8,  textColor=MGREY,  leading=11, fontName='Helvetica')
sBullet  = S('sBullet',  fontSize=9,  textColor=BLACK,  leading=13, fontName='Helvetica', leftIndent=12, bulletIndent=4, spaceBefore=1)
sCode    = S('sCode',    fontSize=8,  textColor=HexColor('#333333'), leading=11, fontName='Courier', backColor=LGREY, leftIndent=8)
sVerdict = S('sVerdict', fontSize=13, textColor=WHITE,  alignment=TA_CENTER, leading=18, fontName='Helvetica-Bold')
sLabel   = S('sLabel',   fontSize=8,  textColor=MGREY,  leading=10, fontName='Helvetica-Bold')

def hr(): return HRFlowable(width='100%', thickness=0.5, color=LGREY, spaceAfter=4, spaceBefore=4)
def sp(h=4): return Spacer(1, h*mm)

def badge(text, bg):
    return Paragraph(f'<font color="white"><b> {text} </b></font>',
                     ParagraphStyle('badge', fontSize=8, backColor=bg,
                                    textColor=WHITE, fontName='Helvetica-Bold',
                                    leading=12, alignment=TA_CENTER))

# ── Page template with header/footer ─────────────────────────────────────────
def on_page(canvas, doc):
    canvas.saveState()
    # header bar
    canvas.setFillColor(NAVY)
    canvas.rect(0, H - 14*mm, W, 14*mm, fill=1, stroke=0)
    canvas.setFont('Helvetica-Bold', 9)
    canvas.setFillColor(WHITE)
    canvas.drawString(MARGIN, H - 9*mm, 'Efforts Engineers — Dev Site Audit Report')
    canvas.setFont('Helvetica', 8)
    canvas.drawRightString(W - MARGIN, H - 9*mm, 'dev.effortsengineers.in  |  23 December 2026')
    # footer
    canvas.setFillColor(LGREY)
    canvas.rect(0, 0, W, 10*mm, fill=1, stroke=0)
    canvas.setFont('Helvetica', 7.5)
    canvas.setFillColor(MGREY)
    canvas.drawString(MARGIN, 3.5*mm, 'CONFIDENTIAL — Pre-Production QA. Not for distribution.')
    canvas.drawRightString(W - MARGIN, 3.5*mm, f'Page {doc.page}')
    canvas.restoreState()

doc = BaseDocTemplate(OUT, pagesize=A4,
                      leftMargin=MARGIN, rightMargin=MARGIN,
                      topMargin=20*mm, bottomMargin=14*mm)
frame = Frame(MARGIN, 14*mm, W - 2*MARGIN, H - 34*mm, id='main')
doc.addPageTemplates([PageTemplate(id='main', frames=[frame], onPage=on_page)])

story = []

# ════════════════════════════════════════════════════════════════════════════
# COVER PAGE
# ════════════════════════════════════════════════════════════════════════════
story.append(sp(8))
# Navy cover block
cover_data = [[Paragraph('EFFORTS ENGINEERS', sTitle)],
              [Paragraph('Dev Site Comprehensive Audit Report', sSub)],
              [Paragraph('dev.effortsengineers.in', sSub)],
              [Paragraph('Audit Date: 23 December 2026  |  Auditor: Automated + Manual Review', sSmall)]]
cover_tbl = Table(cover_data, colWidths=[W - 2*MARGIN])
cover_tbl.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,-1), NAVY),
    ('TOPPADDING',    (0,0), (-1,-1), 8),
    ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ('LEFTPADDING',   (0,0), (-1,-1), 12),
    ('RIGHTPADDING',  (0,0), (-1,-1), 12),
    ('ROWBACKGROUNDS', (0,0), (-1,-1), [NAVY]),
]))
story.append(cover_tbl)
story.append(sp(6))

# Verdict banner
verdict_tbl = Table([[Paragraph('VERDICT: NOT READY FOR PRODUCTION', sVerdict)]], colWidths=[W - 2*MARGIN])
verdict_tbl.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,-1), RED),
    ('TOPPADDING', (0,0), (-1,-1), 10),
    ('BOTTOMPADDING', (0,0), (-1,-1), 10),
]))
story.append(verdict_tbl)
story.append(sp(6))

# Executive summary box
exec_items = [
    '7 Blockers must be resolved before production cutover.',
    'Security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options) are now present — resolved since last audit.',
    'Dev site still emits index, follow — ALLOW_DEV_INDEXING override is active (Critical).',
    'Catalog placeholder text "(sizes to add)" confirmed absent from live products page — resolved.',
    'Representative image badge now present on catalog cards — resolved.',
    '40+ Years claim still on Home page — inaccurate (should be 40 Years or Since 1986).',
    'Personal email (saurabh@) shown on Contact page instead of sales@effortsengineers.in.',
    'GSTIN and cancellation/refund terms now present on /terms — resolved.',
    'Pricing indicator clause still in Terms but no prices shown on site.',
    '3 Playwright test specs need healing after M1 title deduplication fix.',
    '60 of 140 test cases require live E2E execution (email, real devices, Lighthouse).',
]
exec_rows = [[Paragraph('EXECUTIVE SUMMARY', sH2)]]
for item in exec_items:
    exec_rows.append([Paragraph(f'• {item}', sBullet)])
exec_tbl = Table(exec_rows, colWidths=[W - 2*MARGIN])
exec_tbl.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (0,0), HexColor('#EBF3FB')),
    ('BACKGROUND', (0,1), (-1,-1), WHITE),
    ('BOX', (0,0), (-1,-1), 0.5, NAVY),
    ('TOPPADDING', (0,0), (-1,-1), 4),
    ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ('LEFTPADDING', (0,0), (-1,-1), 8),
]))
story.append(exec_tbl)
story.append(sp(4))

# Scope table
scope_data = [
    [Paragraph('AUDIT SCOPE', sLabel), Paragraph('TOOLS USED', sLabel), Paragraph('ENVIRONMENT', sLabel)],
    [Paragraph('Functionality, SEO, Accessibility,\nSecurity, Mobile, Performance,\nForms, Navigation, Legal', sBody),
     Paragraph('Playwright Chromium (40 tests)\nJest Backend Mock (121 tests)\nNode.js HTTP audit script\nManual code review', sBody),
     Paragraph('Target: dev.effortsengineers.in\nBrowser: Chromium\nDate: 23 Dec 2026\nBackend: Railway / PostgreSQL', sBody)],
]
scope_tbl = Table(scope_data, colWidths=[(W-2*MARGIN)/3]*3)
scope_tbl.setStyle(TableStyle([
    ('BACKGROUND', (0,0), (-1,0), NAVY),
    ('TEXTCOLOR',  (0,0), (-1,0), WHITE),
    ('BACKGROUND', (0,1), (-1,-1), LGREY),
    ('BOX',        (0,0), (-1,-1), 0.5, NAVY),
    ('INNERGRID',  (0,0), (-1,-1), 0.3, HexColor('#CCCCCC')),
    ('TOPPADDING', (0,0), (-1,-1), 5),
    ('BOTTOMPADDING', (0,0), (-1,-1), 5),
    ('LEFTPADDING', (0,0), (-1,-1), 6),
    ('VALIGN', (0,0), (-1,-1), 'TOP'),
]))
story.append(scope_tbl)
story.append(PageBreak())

print("Cover page done")
# Save checkpoint
import pickle
with open('story_part1.pkl', 'wb') as f:
    pickle.dump(story, f)
print("Part 1 saved")
