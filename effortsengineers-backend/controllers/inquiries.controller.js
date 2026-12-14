// controllers/inquiries.controller.js
import db from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import { sendEmailNotification } from "../utils/emailNotification.js";
import { randomUUID } from "node:crypto";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const normalizeAndValidatePhone = (phone) => {
  if (typeof phone !== "string") return null;
  const trimmed = phone.trim();
  if (!/^\+?[0-9][0-9\s().-]*[0-9]$/.test(trimmed)) return null;
  const digitCount = trimmed.replace(/\D/g, "").length;
  if (digitCount < 7 || digitCount > 20) return null;
  return trimmed;
};

// In-memory fallback if table doesn't exist
const memoryInquiries = [
  {
    id: "EE-RFQ-1041",
    name: "Rajesh Sharma",
    company: "Apex Cold Storage Pvt Ltd",
    email: "rajesh@apexcold.in",
    phone: "+91 98230 45671",
    brand: "Grasso",
    model: "RC11",
    part_name: "Cylinder Liner & Piston Ring Set",
    quantity: 4,
    urgency: "Immediate breakdown — requested priority handling",
    message: "Urgent breakdown at Gujarat cold facility. Please confirm availability and dispatch estimate.",
    status: "new",
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: "EE-RFQ-1040",
    name: "Capt. Arvind Nair",
    company: "Oceanic Fleet Technical Services",
    email: "technical@oceanicfleet.com",
    phone: "+91 97654 11223",
    brand: "Carrier",
    model: "5H120",
    part_name: "Connecting Rod & Suction Valve Assembly",
    quantity: 6,
    urgency: "Scheduled Overhaul (3-5 days)",
    message: "Vessel calling at Nhava Sheva port next week. Need quotation with MTC certificates.",
    status: "quoted",
    created_at: new Date(Date.now() - 3600000 * 22).toISOString(),
  },
  {
    id: "EE-RFQ-1039",
    name: "Sunil Kulkarni",
    company: "Mahalaxmi Dairy Products",
    email: "s.kulkarni@mahalaxmidairy.com",
    phone: "+91 94220 89012",
    brand: "Kirloskar",
    model: "KC6",
    part_name: "Crankshaft Bush & Oil Pump Assembly",
    quantity: 2,
    urgency: "Standard Delivery",
    message: "Requirement for ammonia refrigeration plant preventive maintenance.",
    status: "completed",
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
];

export const createInquiry = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    phone,
    company,
    brand,
    model,
    part_name,
    quantity,
    urgency,
    message,
    attachment_url,
    website,
  } = req.body;

  if (typeof website === "string" && website.trim()) {
    throw new ApiError(400, "Unable to submit inquiry.");
  }

  const normalizedName = typeof name === "string" ? name.trim() : "";
  const normalizedEmail = typeof email === "string" ? email.trim() : "";
  const normalizedPhone = normalizeAndValidatePhone(phone);

  if (!normalizedName || (!normalizedEmail && !normalizedPhone)) {
    throw new ApiError(400, "Name and either email or phone are required");
  }

  if (normalizedEmail && !EMAIL_PATTERN.test(normalizedEmail)) {
    throw new ApiError(400, "A valid email address is required.");
  }

  if (typeof phone === "string" && phone.trim() && !normalizedPhone) {
    throw new ApiError(400, "A valid phone number with 7 to 20 digits is required.");
  }

  const quantityNumber = Number(quantity);
  if (quantity !== undefined && quantity !== null && quantity !== "" &&
      (!Number.isInteger(quantityNumber) || quantityNumber < 1 || quantityNumber > 100000)) {
    throw new ApiError(400, "Quantity must be a whole number between 1 and 100000.");
  }

  if (
    attachment_url &&
    !/^\/uploads\/images\/[0-9a-f-]{36}\.(?:jpg|jpeg|png|webp|heic|heif|pdf|dwg)$/i.test(attachment_url)
  ) {
    throw new ApiError(400, "Attachment URL must reference an uploaded file.");
  }

  const rfqId = `EE-RFQ-${randomUUID().toUpperCase()}`;
  const inquiryMessage = [
    message || "",
    attachment_url ? `Attached file: ${attachment_url}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  const inquiryRecord = {
    id: rfqId,
    name: normalizedName,
    email: normalizedEmail || "N/A",
    phone: normalizedPhone || "N/A",
    company: company || "N/A",
    brand: brand || "Unspecified",
    model: model || "Unspecified",
    part_name: part_name || "General Spares Requirement",
    quantity: quantityNumber || 1,
    urgency: urgency || "Standard Delivery",
    message: inquiryMessage,
    attachment_url: attachment_url || null,
    status: "new",
    created_at: new Date().toISOString(),
  };

  try {
    // Attempt database insert if table exists
    await db.query(
      `INSERT INTO inquiries (
         rfq_number, name, email, phone, company, brand, model, part_name,
         quantity, urgency, destination_country, attachment_url, message, status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        rfqId,
        normalizedName,
        normalizedEmail || null,
        normalizedPhone || null,
        company || null,
        brand || null,
        model || null,
        part_name || null,
        inquiryRecord.quantity,
        urgency || null,
        req.body.destination_country || null,
        attachment_url || null,
        inquiryMessage,
        "new",
      ]
    );
    console.log(`[DB] Successfully inserted inquiry ${rfqId} into database table inquiries`);
  } catch (err) {
    if (err.code !== "42P01" || process.env.NODE_ENV === "production") {
      console.error(`[DB ERROR] Failed to persist inquiry ${rfqId}:`, {
        code: err.code,
        message: err.message,
      });
      throw new ApiError(503, "Your inquiry could not be saved. Please try again later.");
    }
    console.warn("Inquiries table is missing; storing this submission in the development memory fallback.");
    memoryInquiries.unshift(inquiryRecord);
  }

  const notification = await sendEmailNotification({
    subject: `Technical RFQ: ${inquiryRecord.brand} - ${inquiryRecord.part_name}`,
    replyTo: normalizedEmail || undefined,
    reference: rfqId,
    data: {
      Greeting: "Hello, we received a compressor parts enquiry:",
      "Customer / Plant Name": normalizedName,
      reference: rfqId,
      company: inquiryRecord.company,
      email: inquiryRecord.email,
      phone: inquiryRecord.phone,
      brand: inquiryRecord.brand,
      model: inquiryRecord.model,
      part_name: inquiryRecord.part_name,
      quantity: inquiryRecord.quantity,
      urgency: inquiryRecord.urgency,
      destination_country: req.body.destination_country?.trim() || "Not specified",
      message: inquiryMessage || "No additional notes provided.",
      attached_file: attachment_url || "None",
      "Submission Time": inquiryRecord.created_at,
    },
  });

  res.status(201).json({
    success: true,
    message: "Inquiry / RFQ submitted successfully. Our engineering team will review your request and follow up using the contact details provided.",
    rfqId,
    inquiry: inquiryRecord,
    notification,
  });
});

export const listInquiries = asyncHandler(async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM inquiries ORDER BY created_at DESC");
    return res.json(result.rows || []);
  } catch (err) {
    if (err.code !== "42P01" || process.env.NODE_ENV === "production") {
      console.error("Failed to load inquiries from the database:", {
        code: err.code,
        message: err.message,
      });
      throw new ApiError(503, "Inquiry records are temporarily unavailable.");
    }
    console.warn("Inquiries table is missing; returning development memory fallback records.");
  }
  res.json(memoryInquiries);
});

const INQUIRY_STATUSES = new Set([
  "new",
  "reviewing",
  "quoted",
  "dispatched",
  "completed",
  "cancelled",
]);

export const updateInquiryStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const normalizedStatus = typeof status === "string" ? status.trim().toLowerCase() : "";
  if (!INQUIRY_STATUSES.has(normalizedStatus)) {
    throw new ApiError(400, `status must be one of: ${[...INQUIRY_STATUSES].join(", ")}`);
  }

  const result = await db.query(
    `UPDATE inquiries
     SET status = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [normalizedStatus, req.params.id]
  );
  if (!result.rows[0]) throw new ApiError(404, "Inquiry not found.");
  res.json(result.rows[0]);
});
