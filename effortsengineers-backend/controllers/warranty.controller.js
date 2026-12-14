import { randomUUID } from "node:crypto";
import db from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { sendEmailNotification } from "../utils/emailNotification.js";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_WARRANTY_ATTACHMENTS = 5;
const ATTACHMENT_PATTERN =
  /^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|jpeg|png|webp|heic|heif|pdf|dwg)$/i;

export const createWarrantyClaim = asyncHandler(async (req, res) => {
  const {
    name,
    company,
    email,
    phone,
    invoice_reference,
    part,
    serial,
    running_hours,
    issue,
    attachment_url,
    attachment_urls,
    website,
  } = req.body;

  if (typeof website === "string" && website.trim()) {
    throw new ApiError(400, "Unable to submit warranty claim.");
  }

  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof email !== "string" ||
    !EMAIL_PATTERN.test(email.trim()) ||
    (company && (typeof company !== "string" || company.length > 150)) ||
    (phone && (typeof phone !== "string" || phone.length > 50)) ||
    typeof invoice_reference !== "string" ||
    !invoice_reference.trim() ||
    invoice_reference.trim().length > 120 ||
    (part && (typeof part !== "string" || part.length > 160)) ||
    (serial && (typeof serial !== "string" || serial.length > 120)) ||
    (running_hours && (typeof running_hours !== "string" || running_hours.length > 120)) ||
    typeof issue !== "string" ||
    !issue.trim() ||
    issue.trim().length > 3000
  ) {
    throw new ApiError(400, "Provide valid contact details, an invoice or quotation number, and an issue description.");
  }

  if (attachment_url && (typeof attachment_url !== "string" || !ATTACHMENT_PATTERN.test(attachment_url))) {
    throw new ApiError(400, "Attachment URL must reference an uploaded file.");
  }

  if (attachment_urls !== undefined && !Array.isArray(attachment_urls)) {
    throw new ApiError(400, "attachment_urls must be a list of uploaded file URLs.");
  }

  const normalizedAttachments = [
    ...(Array.isArray(attachment_urls) ? attachment_urls : []),
    ...(attachment_url ? [attachment_url] : []),
  ]
    .filter((url) => typeof url === "string" && url.trim())
    .map((url) => url.trim());

  const uniqueAttachments = [...new Set(normalizedAttachments)];
  if (uniqueAttachments.length > MAX_WARRANTY_ATTACHMENTS) {
    throw new ApiError(400, `Attach at most ${MAX_WARRANTY_ATTACHMENTS} files per warranty claim.`);
  }
  if (uniqueAttachments.some((url) => !ATTACHMENT_PATTERN.test(url))) {
    throw new ApiError(400, "All attachment URLs must reference uploaded files.");
  }

  const primaryAttachment = uniqueAttachments[0] || null;
  const normalizedRunningHours = running_hours?.trim() || null;

  const claimNumber = `EE-WC-${randomUUID().split("-")[0].toUpperCase()}`;
  const result = await db.query(
    `INSERT INTO warranty_claims
      (claim_number, name, company, email, phone, invoice_reference, part, serial, running_hours, issue, attachment_url, attachment_urls)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)
     RETURNING id, claim_number, status, created_at`,
    [
      claimNumber,
      name.trim(),
      company?.trim() || null,
      email.trim(),
      phone?.trim() || null,
      invoice_reference.trim(),
      part?.trim() || null,
      serial?.trim() || null,
      normalizedRunningHours,
      issue.trim(),
      primaryAttachment,
      JSON.stringify(uniqueAttachments),
    ]
  );
  const claim = result.rows[0];
  const notification = await sendEmailNotification({
    subject: `Warranty claim ${claim.claim_number}: ${invoice_reference.trim()}`,
    replyTo: email.trim(),
    reference: claim.claim_number,
    data: {
      Greeting: "Hello, we received a warranty enquiry:",
      "Customer / Plant Name": name.trim(),
      company: company?.trim() || "Not provided",
      email: email.trim(),
      phone: phone?.trim() || "Not provided",
      invoice_or_quotation_number: invoice_reference.trim(),
      part: part?.trim() || "Not provided",
      serial: serial?.trim() || "Not provided",
      running_hours: normalizedRunningHours || "Not provided",
      issue: issue.trim(),
      attached_files: uniqueAttachments.length ? uniqueAttachments.join(", ") : "None",
    },
  });

  res.status(201).json({
    success: true,
    claim,
    notification,
  });
});

export const listWarrantyClaims = asyncHandler(async (_req, res) => {
  const result = await db.query(
    "SELECT * FROM warranty_claims ORDER BY created_at DESC"
  );
  res.json(result.rows);
});

const WARRANTY_STATUSES = new Set([
  "new",
  "reviewing",
  "approved",
  "rejected",
  "closed",
]);

export const updateWarrantyClaimStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const normalizedStatus = typeof status === "string" ? status.trim().toLowerCase() : "";
  if (!WARRANTY_STATUSES.has(normalizedStatus)) {
    throw new ApiError(400, `status must be one of: ${[...WARRANTY_STATUSES].join(", ")}`);
  }

  const result = await db.query(
    `UPDATE warranty_claims
     SET status = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [normalizedStatus, req.params.id]
  );
  if (!result.rows[0]) throw new ApiError(404, "Warranty claim not found.");
  res.json(result.rows[0]);
});
