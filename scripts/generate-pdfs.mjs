// Regenerate the two placeholder PDFs in /public:
//   - consent-form.pdf  (single-page tenant screening consent template)
//   - sample-report.pdf (4-page sample verification report)
//
// Run with: npm run generate-pdfs
// Output:   public/consent-form.pdf, public/sample-report.pdf
//
// Both PDFs are placeholders. Replace the wording and add a real wordmark before launch.

import PDFDocument from "pdfkit";
import { createWriteStream, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const publicDir = resolve(__dirname, "..", "public");
mkdirSync(publicDir, { recursive: true });

// Shared palette
const INK = "#1c1917";
const INK_MUTED = "#57534e";
const RULE = "#d6d3d1";
const BRAND = "#2153cf";
const SAGE = "#3a6c50";
const PAGE_W = 612; // 8.5" at 72dpi
const PAGE_H = 792; // 11"
const MARGIN = 56;

function drawWordmark(doc, x, y) {
  // Simple geometric house mark + brand text
  doc.save();
  doc.fillColor(BRAND);
  // House silhouette
  doc.moveTo(x, y + 12)
    .lineTo(x + 8, y + 4)
    .lineTo(x + 16, y + 12)
    .lineTo(x + 16, y + 22)
    .lineTo(x, y + 22)
    .closePath()
    .fill();
  doc.fillColor(INK);
  doc.font("Helvetica-Bold").fontSize(12).text("RentCheck", x + 22, y + 9);
  doc.restore();
}

function drawFooter(doc, leftText, rightText) {
  const y = PAGE_H - 36;
  doc.save();
  doc.strokeColor(RULE).lineWidth(0.5).moveTo(MARGIN, y - 10).lineTo(PAGE_W - MARGIN, y - 10).stroke();
  doc.font("Helvetica").fontSize(8).fillColor(INK_MUTED);
  doc.text(leftText, MARGIN, y - 4, { width: 300, align: "left" });
  doc.text(rightText, PAGE_W - MARGIN - 300, y - 4, { width: 300, align: "right" });
  doc.restore();
}

function drawHorizontalRule(doc, y) {
  doc.save();
  doc.strokeColor(RULE).lineWidth(0.5).moveTo(MARGIN, y).lineTo(PAGE_W - MARGIN, y).stroke();
  doc.restore();
}

function drawFieldLine(doc, label, x, y, width) {
  doc.font("Helvetica").fontSize(9).fillColor(INK_MUTED).text(label, x, y);
  doc.strokeColor(INK).lineWidth(0.7).moveTo(x, y + 24).lineTo(x + width, y + 24).stroke();
}

// ── consent-form.pdf ────────────────────────────────────────────────────────
function buildConsentForm() {
  const path = resolve(publicDir, "consent-form.pdf");
  const doc = new PDFDocument({
    size: "LETTER",
    margins: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN },
    info: {
      Title: "Tenant Screening Consent Form",
      Author: "RentCheck",
      Subject: "Consent for tenant verification — template",
    },
  });
  const stream = createWriteStream(path);
  doc.pipe(stream);

  drawWordmark(doc, MARGIN, MARGIN - 24);

  // Title
  doc.font("Helvetica-Bold").fontSize(18).fillColor(INK)
    .text("Tenant Screening Consent Form", MARGIN, MARGIN + 14);
  doc.font("Helvetica").fontSize(10).fillColor(INK_MUTED)
    .text("Template prepared by RentCheck. To be completed before a landlord-side verification can begin.", MARGIN, MARGIN + 36, { width: PAGE_W - 2 * MARGIN });

  drawHorizontalRule(doc, MARGIN + 64);

  // Applicant fields
  doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text("Applicant", MARGIN, MARGIN + 78);
  const colA = MARGIN;
  const colB = MARGIN + 270;
  const fieldW = 240;

  drawFieldLine(doc, "Full legal name", colA, MARGIN + 100, fieldW);
  drawFieldLine(doc, "Date of birth (YYYY-MM-DD)", colB, MARGIN + 100, fieldW);
  drawFieldLine(doc, "Current address", colA, MARGIN + 144, fieldW + 270);
  drawFieldLine(doc, "Email", colA, MARGIN + 188, fieldW);
  drawFieldLine(doc, "Phone", colB, MARGIN + 188, fieldW);

  // Property + landlord
  doc.font("Helvetica-Bold").fontSize(11).text("Property &  landlord", MARGIN, MARGIN + 232);
  drawFieldLine(doc, "Property being applied for (address)", colA, MARGIN + 254, fieldW + 270);
  drawFieldLine(doc, "Landlord or property manager name", colA, MARGIN + 298, fieldW);
  drawFieldLine(doc, "Landlord contact email or phone", colB, MARGIN + 298, fieldW);

  // Authorization paragraph
  doc.font("Helvetica-Bold").fontSize(11).text("Authorization", MARGIN, MARGIN + 342);
  const authText =
    "I authorize the landlord named above, or a verification service acting on their behalf (RentCheck — rentcheck.ca), to verify information I have provided in support of my tenancy application. I understand that the verification may include the following categories, drawn from publicly accessible sources and the references I have provided:";
  doc.font("Helvetica").fontSize(10).fillColor(INK).text(authText, MARGIN, MARGIN + 362, {
    width: PAGE_W - 2 * MARGIN,
    lineGap: 2,
  });

  const bullets = [
    "Identity (name, date of birth, address) cross-reference against public records.",
    "Address history consistency over the past five years.",
    "Eviction history and tenancy-related court records, where publicly accessible.",
    "Employment-claim verification with my stated employer (limited to confirming employment, not salary).",
    "Validation of the references I have provided.",
    "Open social-media presence and other publicly available online information relevant to tenancy.",
  ];
  let bulletY = MARGIN + 422;
  doc.font("Helvetica").fontSize(10).fillColor(INK);
  bullets.forEach((b) => {
    doc.text("·", MARGIN + 6, bulletY);
    doc.text(b, MARGIN + 16, bulletY, { width: PAGE_W - 2 * MARGIN - 16, lineGap: 1 });
    bulletY += 18;
  });

  // Exclusions
  doc.font("Helvetica-Oblique").fontSize(9).fillColor(INK_MUTED).text(
    "This check expressly excludes credit-bureau reports and any information about race, religion, family status, sexual orientation, disability, or other grounds protected under applicable provincial human-rights codes.",
    MARGIN,
    bulletY + 8,
    { width: PAGE_W - 2 * MARGIN, lineGap: 1 }
  );

  // Signature block
  const sigY = PAGE_H - 168;
  doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text("Signatures", MARGIN, sigY);
  drawFieldLine(doc, "Applicant signature", colA, sigY + 22, fieldW);
  drawFieldLine(doc, "Date", colB, sigY + 22, fieldW);
  drawFieldLine(doc, "Landlord signature", colA, sigY + 66, fieldW);
  drawFieldLine(doc, "Date", colB, sigY + 66, fieldW);

  drawFooter(doc, "rentcheck.ca · Tenant Screening Consent Form · v1.0", "Page 1 of 1");

  doc.end();
  return new Promise((res) => stream.on("finish", () => res(path)));
}

// ── sample-report.pdf ───────────────────────────────────────────────────────
function buildSampleReport() {
  const path = resolve(publicDir, "sample-report.pdf");
  const doc = new PDFDocument({
    size: "LETTER",
    margins: { top: MARGIN, bottom: MARGIN + 24, left: MARGIN, right: MARGIN },
    info: {
      Title: "Tenant Verification Report — Sample",
      Author: "RentCheck",
      Subject: "Sample verification report (illustrative only)",
    },
  });
  const stream = createWriteStream(path);
  doc.pipe(stream);

  const totalPages = 4;
  const reportId = "TVR-SAMPLE-001";
  const renderHeader = (pageLabel) => {
    drawWordmark(doc, MARGIN, MARGIN - 24);
    // Sample banner
    doc.save();
    doc.rect(PAGE_W - MARGIN - 130, MARGIN - 28, 130, 20).fillColor("#fef3c7").fill();
    doc.fillColor("#92400e").font("Helvetica-Bold").fontSize(8)
      .text("SAMPLE — ILLUSTRATIVE ONLY", PAGE_W - MARGIN - 128, MARGIN - 22, { width: 126, align: "center" });
    doc.restore();
    drawHorizontalRule(doc, MARGIN + 4);
  };
  const renderFooter = (pageN) => {
    drawFooter(doc, `RentCheck · ${reportId} · CONFIDENTIAL`, `Page ${pageN} of ${totalPages}`);
  };

  // ── PAGE 1: Cover ──
  renderHeader();
  doc.font("Helvetica").fontSize(10).fillColor(INK_MUTED).text("Tenant Verification Report", MARGIN, MARGIN + 14);
  doc.font("Helvetica-Bold").fontSize(28).fillColor(INK)
    .text("123 Example Avenue", MARGIN, MARGIN + 32);
  doc.font("Helvetica").fontSize(14).fillColor(INK_MUTED)
    .text("Toronto, Ontario", MARGIN, MARGIN + 66);

  // Metadata grid
  const metaY = MARGIN + 120;
  const metaRow = (label, value, y) => {
    doc.font("Helvetica").fontSize(9).fillColor(INK_MUTED).text(label, MARGIN, y);
    doc.font("Helvetica-Bold").fontSize(11).fillColor(INK).text(value, MARGIN, y + 12);
  };
  metaRow("REPORT ID", reportId, metaY);
  metaRow("REPORT TYPE", "Tenant-side (Verify a Landlord)", metaY + 44);
  metaRow("TIER", "Full Check", metaY + 88);
  metaRow("PREPARED", "May 19, 2026", metaY + 132);
  metaRow("DELIVERY SLA", "48 hours from payment", metaY + 176);

  // Risk band callout
  const bandY = MARGIN + 360;
  doc.save();
  doc.roundedRect(MARGIN, bandY, PAGE_W - 2 * MARGIN, 130, 12).fillColor("#f3f8f5").fill();
  doc.roundedRect(MARGIN, bandY, PAGE_W - 2 * MARGIN, 130, 12).strokeColor("#c4ddce").lineWidth(1).stroke();
  doc.font("Helvetica").fontSize(10).fillColor(SAGE).text("RISK BAND", MARGIN + 24, bandY + 18);
  doc.font("Helvetica-Bold").fontSize(48).fillColor(SAGE).text("LOW", MARGIN + 24, bandY + 34);
  doc.font("Helvetica").fontSize(11).fillColor(INK).text(
    "All verifiable claims check out. No duplicate-listing matches, no identity inconsistencies, no concerning communication patterns. Proceed with normal due diligence — view the unit in person before signing, transfer funds through the platform if available, and request a receipt.",
    MARGIN + 24 + 130,
    bandY + 28,
    { width: PAGE_W - 2 * MARGIN - 24 - 130 - 24, lineGap: 2 }
  );
  doc.restore();

  // Confidentiality note
  doc.font("Helvetica-Oblique").fontSize(9).fillColor(INK_MUTED).text(
    "This sample is provided for demonstration purposes. Subject names and findings are fictional. Real reports follow the same format but contain client- and case-specific information.",
    MARGIN,
    PAGE_H - 132,
    { width: PAGE_W - 2 * MARGIN, lineGap: 1 }
  );

  renderFooter(1);

  // ── PAGES 2-3: Findings ──
  const findings = [
    {
      title: "1. Property listing legitimacy",
      verdict: "Verified",
      body: "The listing photographs were submitted to reverse-image search across Google Images, Yandex, and TinEye. No duplicate listings were found on other marketplaces or across foreign-market sites. The photographs do not appear elsewhere on the open web.",
      source: "Reverse image search — Google Images, Yandex, TinEye (queried 2026-05-18). Kijiji listing page metadata.",
    },
    {
      title: "2. Property ownership cross-reference",
      verdict: "Verified",
      body: "The name appearing on the listing matches the owner of record for the property at 123 Example Avenue per the Ontario provincial land registry. The name has been associated with that title since 2019.",
      source: "Ontario Land Registry, public title search (2026-05-18). Cross-referenced against City of Toronto property assessment roll.",
    },
    {
      title: "3. Market price comparison",
      verdict: "Within range",
      body: "Asking rent of $2,400/month is 8% below the median for 2-bedroom units in the surrounding 2-km radius (median $2,610, n=37 active listings). This is within normal market variance and not at the typical scam-listing threshold (15% or more below market).",
      source: "Realtor.ca, Zumper, PadMapper active listings (queried 2026-05-18). Methodology: same beds/baths, within 2 km, active in last 14 days.",
    },
    {
      title: "4. Landlord identity — OSINT",
      verdict: "Verified",
      body: "The landlord's stated name returns a consistent online presence: LinkedIn profile (12 years of professional history aligned with stated employer), public Facebook profile with photos consistent with the same individual, and a small-business directory listing matching the stated phone number. No adverse press, no complaint-site mentions, no association with prior fraud reports.",
      source: "LinkedIn (public profile), Facebook (public profile), Yellow Pages business listing, RipoffReport / Better Business Bureau searches (no results).",
    },
    {
      title: "5. Communication-pattern analysis",
      verdict: "No red flags",
      body: "Two screenshots of the WhatsApp exchange were reviewed. No urgency tactics (\"need to lock this in today\"), no requests for off-platform e-transfer before viewing, no inconsistencies between the landlord's stated location and their replies. The conversation maintains a steady cadence and is consistent with a genuine landlord-tenant interaction.",
      source: "Direct review of submitted message screenshots. Cross-referenced against the FTC and CAFC scam-script catalogue (no matches).",
    },
  ];

  const renderFinding = (f) => {
    const startY = doc.y;
    doc.font("Helvetica-Bold").fontSize(12).fillColor(INK).text(f.title, MARGIN, startY);
    // Verdict pill
    const verdictText = f.verdict.toUpperCase();
    const verdictWidth = doc.widthOfString(verdictText) + 14;
    doc.save();
    doc.roundedRect(PAGE_W - MARGIN - verdictWidth, startY + 2, verdictWidth, 14, 7).fillColor("#e1eee6").fill();
    doc.fillColor(SAGE).font("Helvetica-Bold").fontSize(8).text(verdictText, PAGE_W - MARGIN - verdictWidth + 7, startY + 5);
    doc.restore();

    doc.moveDown(0.5);
    doc.font("Helvetica").fontSize(10).fillColor(INK).text(f.body, MARGIN, doc.y, {
      width: PAGE_W - 2 * MARGIN,
      lineGap: 2,
    });
    doc.moveDown(0.3);
    doc.font("Helvetica-Oblique").fontSize(8).fillColor(INK_MUTED).text("Source: " + f.source, MARGIN, doc.y, {
      width: PAGE_W - 2 * MARGIN,
      lineGap: 1,
    });
    doc.moveDown(0.8);
  };

  // Page 2
  doc.addPage();
  renderHeader();
  doc.font("Helvetica-Bold").fontSize(18).fillColor(INK).text("Findings", MARGIN, MARGIN + 14);
  doc.y = MARGIN + 50;
  findings.slice(0, 3).forEach(renderFinding);
  renderFooter(2);

  // Page 3
  doc.addPage();
  renderHeader();
  doc.font("Helvetica-Bold").fontSize(18).fillColor(INK).text("Findings (continued)", MARGIN, MARGIN + 14);
  doc.y = MARGIN + 50;
  findings.slice(3).forEach(renderFinding);

  // What we couldn't verify
  doc.moveDown(0.5);
  doc.font("Helvetica-Bold").fontSize(14).fillColor(INK).text("What we couldn't verify", MARGIN, doc.y, { width: PAGE_W - 2 * MARGIN });
  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(10).fillColor(INK);
  const limitations = [
    "Whether the unit's interior matches the photographs — only an in-person viewing can confirm this.",
    "Any unfiled disputes between the landlord and prior tenants. Only court-filed records are publicly accessible.",
  ];
  limitations.forEach((l) => {
    doc.text("·", MARGIN + 6, doc.y);
    doc.text(l, MARGIN + 16, doc.y, { width: PAGE_W - 2 * MARGIN - 16, lineGap: 1 });
    doc.moveDown(0.2);
  });

  // Recommendation
  doc.moveDown(0.6);
  doc.font("Helvetica-Bold").fontSize(14).fillColor(INK).text("Recommendation", MARGIN, doc.y, { width: PAGE_W - 2 * MARGIN });
  doc.moveDown(0.3);
  doc.font("Helvetica").fontSize(11).fillColor(INK).text(
    "Proceed with normal due diligence. Verify the unit interior in person before signing or transferring any funds. Use a traceable payment method for the deposit (Interac e-transfer with auto-deposit enabled, or a bank draft). Request a written receipt. There are no findings in this report that would warrant additional caution beyond standard practice.",
    MARGIN,
    doc.y,
    { width: PAGE_W - 2 * MARGIN, lineGap: 2 }
  );
  renderFooter(3);

  // ── PAGE 4: Methodology ──
  doc.addPage();
  renderHeader();
  doc.font("Helvetica-Bold").fontSize(18).fillColor(INK).text("Methodology", MARGIN, MARGIN + 14);
  doc.font("Helvetica").fontSize(10).fillColor(INK_MUTED).text(
    "Every source consulted during preparation of this report, including those that returned no results.",
    MARGIN, MARGIN + 42, { width: PAGE_W - 2 * MARGIN }
  );

  const sources = [
    ["Reverse image search", "Google Images, Yandex Images, TinEye — full set of listing photographs"],
    ["Provincial land registry", "Ontario Land Registry, public title search by address"],
    ["Municipal records", "City of Toronto property assessment roll"],
    ["Market comparables", "Realtor.ca, Zumper, PadMapper — active listings within 2km, last 14 days"],
    ["Open social media", "LinkedIn public profile, Facebook public profile, Instagram username search"],
    ["Business directories", "Yellow Pages, Google Business listing"],
    ["Adverse-press review", "Google News (12 months), Bing News, RipoffReport, Better Business Bureau Canada"],
    ["Scam-script catalogue", "FTC and Canadian Anti-Fraud Centre published scam-script library"],
    ["Sanctions and watchlists", "OSFI consolidated list — no match"],
  ];

  let sY = MARGIN + 90;
  sources.forEach(([source, detail]) => {
    doc.font("Helvetica-Bold").fontSize(10).fillColor(INK).text(source, MARGIN, sY);
    doc.font("Helvetica").fontSize(10).fillColor(INK_MUTED).text(detail, MARGIN + 170, sY, { width: PAGE_W - 2 * MARGIN - 170 });
    sY += 28;
  });

  doc.moveDown(2);
  doc.font("Helvetica-Oblique").fontSize(9).fillColor(INK_MUTED).text(
    "All findings reflect publicly accessible information as of the report date. No restricted databases, paid investigative tools, or non-public sources were used.",
    MARGIN, sY + 24, { width: PAGE_W - 2 * MARGIN, lineGap: 1 }
  );

  renderFooter(4);

  doc.end();
  return new Promise((res) => stream.on("finish", () => res(path)));
}

console.log("Generating placeholder PDFs into", publicDir);
const [consentPath, reportPath] = await Promise.all([buildConsentForm(), buildSampleReport()]);
console.log("  ✓", consentPath);
console.log("  ✓", reportPath);
