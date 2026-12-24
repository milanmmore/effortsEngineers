"use client";

import React, { useEffect, useRef, useState } from "react";
import API from "@/lib/axiosClient";
import SITE_CONFIG from "@/config/site";
import HoneypotField from "@/components/HoneypotField";

const MAX_ATTACHMENT_SIZE = 5 * 1024 * 1024;
const PHONE_PATTERN = /^\+?[0-9][0-9\s().-]{6,19}[0-9]$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_ATTACHMENT_EXTENSIONS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".pdf", ".dwg",
]);

function resolveEnquiryBrand(brand) {
  if (typeof brand !== "string") return "";
  const normalized = brand.trim().toLowerCase();
  if (!normalized) return "";
  return (
    SITE_CONFIG.enquiryBrands.find(({ name }) => name.toLowerCase() === normalized)?.name ||
    ""
  );
}

const initialFormData = {
  name: "",
  email: "",
  phone: "",
  company: "",
  brand: "",
  model: "",
  part_name: "",
  quantity: "1",
  urgency: "Standard — timing to be confirmed",
  destination_country: "",
  message: "",
  warranty_reference: "",
  issue_description: "",
  website: "",
};

const inputStyle = {
  width: "100%",
  padding: "11px 14px",
  border: "1px solid var(--line)",
  borderRadius: "6px",
  fontSize: "0.9rem",
  background: "white",
};

const labelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  fontSize: "0.85rem",
  fontWeight: 700,
};

export default function EnquiryForm({
  source = "Website enquiry",
  title = "Send a Technical Requirement / RFQ",
  description = "Share your compressor and part details. Our team will review fitment and sourcing options.",
  warranty = false,
  initialBrand = "",
  initialPartName = "",
}) {
  const resolvedInitialBrand = resolveEnquiryBrand(initialBrand);
  const resolvedInitialPartName = typeof initialPartName === "string" ? initialPartName.trim() : "";

  const [formData, setFormData] = useState(() => ({
    ...initialFormData,
    brand: resolvedInitialBrand,
    part_name: resolvedInitialPartName,
  }));
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [rfqNumber, setRfqNumber] = useState("");
  const [notificationWarning, setNotificationWarning] = useState("");
  const hasEditedBrandRef = useRef(false);

  useEffect(() => {
    if (!hasEditedBrandRef.current) {
      setFormData((current) => ({ ...current, brand: resolvedInitialBrand }));
    }
  }, [resolvedInitialBrand]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedBrand = resolveEnquiryBrand(params.get("brand"));
    const requestedCategory = params.get("category");
    const requestedSearch = params.get("search");
    if (requestedBrand && !resolvedInitialBrand && !hasEditedBrandRef.current) {
      setFormData((current) => ({ ...current, brand: requestedBrand }));
    }
    if ((requestedCategory || requestedSearch) && !resolvedInitialPartName) {
      setFormData((current) => ({
        ...current,
        part_name: requestedCategory || requestedSearch,
      }));
    }
  }, [resolvedInitialBrand, resolvedInitialPartName]);

  const updateField = (event) => {
    const { name, value } = event.target;
    if (name === "brand") {
      hasEditedBrandRef.current = true;
    }
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleAttachmentChange = (event) => {
    const file = event.target.files?.[0] || null;
    setSubmitError("");

    const extension = file?.name.match(/\.[^.]+$/)?.[0].toLowerCase();
    if (file && !ALLOWED_ATTACHMENT_EXTENSIONS.has(extension)) {
      setAttachmentFile(null);
      event.target.value = "";
      setSubmitError("Choose a JPEG, PNG, WebP, PDF, or DWG file.");
      return;
    }

    if (file && file.size > MAX_ATTACHMENT_SIZE) {
      setAttachmentFile(null);
      event.target.value = "";
      setSubmitError("The file must be 5 MB or smaller.");
      return;
    }

    setAttachmentFile(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmedEmail = formData.email.trim();
    const trimmedPhone = formData.phone.trim();

    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setSubmitError("Enter a valid email address.");
      return;
    }

    if (!PHONE_PATTERN.test(trimmedPhone)) {
      setSubmitError("Enter a valid phone number with 7 to 20 digits.");
      return;
    }

    const digitCount = trimmedPhone.replace(/\D/g, "").length;
    if (digitCount < 7 || digitCount > 20) {
      setSubmitError("Enter a valid phone number with 7 to 20 digits.");
      return;
    }

    if (!warranty && !formData.brand.trim()) {
      setSubmitError("Select a compressor make.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      let attachmentUrl = "";
      if (attachmentFile) {
        const uploadData = new FormData();
        uploadData.append("image", attachmentFile);

        const uploadResponse = await API.post("/uploads/images", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        attachmentUrl = new URL(
          uploadResponse.data.file.url,
          API.defaults.baseURL
        ).toString();
      }

      const inquiryResponse = await API.post("/inquiries", {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        company: formData.company,
        brand: formData.brand,
        model: formData.model,
        part_name: formData.part_name,
        quantity: formData.quantity,
        urgency: formData.urgency,
        destination_country: formData.destination_country,
        website: formData.website,
        message: [
          `Enquiry source: ${source}`,
          warranty && `Invoice / Quotation Number: ${formData.warranty_reference}`,
          warranty && `Issue Description: ${formData.issue_description}`,
          formData.message && `${warranty ? "Additional Notes" : "Requirements / Notes"}: ${formData.message}`,
        ].filter(Boolean).join("\n\n"),
        attachment_url: attachmentUrl ? new URL(attachmentUrl).pathname : "",
      });
      const reference = inquiryResponse.data?.rfqId;
      if (!reference) {
        throw new Error("The inquiry service did not return a reference number.");
      }

      if (!inquiryResponse.data?.notification?.success) {
        console.error(
          "Inquiry email notification failed:",
          inquiryResponse.data?.notification?.message || "No delivery confirmation was returned."
        );
        setNotificationWarning(
          "Your enquiry was received, but we could not confirm the email notification. Please contact us with this reference if you need to follow up."
        );
      }
      setRfqNumber(reference);
    } catch (error) {
      console.error("Failed to submit enquiry:", error);
      setSubmitError(
        error.response?.data?.message ||
          error.message ||
          "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    hasEditedBrandRef.current = false;
    setFormData({
      ...initialFormData,
      brand: resolvedInitialBrand,
      part_name: resolvedInitialPartName,
    });
    setAttachmentFile(null);
    setSubmitError("");
    setRfqNumber("");
    setNotificationWarning("");
  };

  return (
    <section
      aria-labelledby="enquiry-form-title"
      style={{
        background: "white",
        borderRadius: "16px",
        border: "1px solid var(--line)",
        padding: "clamp(22px, 4vw, 40px)",
        boxShadow: "var(--shadow-sm)",
      }}
    >
      {rfqNumber ? (
        <div role="status" style={{ textAlign: "center", padding: "24px 0" }}>
          <div style={{ fontSize: "2.5rem", color: "#065f46", marginBottom: "10px" }}>✓</div>
          <h2 id="enquiry-form-title">Enquiry received</h2>
          <p>
            Reference: <strong>{rfqNumber}</strong>. The team will review your details and follow up using the contact information provided.
          </p>
          {!notificationWarning && formData.email && (
            <p>A confirmation email should arrive at {formData.email} shortly.</p>
          )}
          {notificationWarning && <p role="alert">{notificationWarning}</p>}
          <button type="button" className="btn btn-primary" onClick={resetForm}>
            Submit Another Enquiry
          </button>
        </div>
      ) : (
        <>
          <h2 id="enquiry-form-title" style={{ fontSize: "1.6rem", marginBottom: "8px" }}>
            {title}
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginBottom: "25px" }}>
            {description}
          </p>

          <form method="post" onSubmit={handleSubmit} style={{ display: "grid", gap: "16px" }}>
            <HoneypotField value={formData.website} onChange={updateField} />
            {submitError && (
              <p role="alert" style={{ margin: 0, padding: "12px 14px", border: "1px solid #fca5a5", borderRadius: "6px", color: "#991b1b", background: "#fef2f2" }}>
                {submitError}
              </p>
            )}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
              <label style={labelStyle}>
                Contact Name *
                <input name="name" type="text" autoComplete="name" required maxLength={120} value={formData.name} onChange={updateField} style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Company / Plant
                <input name="company" type="text" autoComplete="organization" maxLength={160} value={formData.company} onChange={updateField} style={inputStyle} />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
              <label style={labelStyle}>
                Email Address *
                <input name="email" type="email" autoComplete="email" required maxLength={254} value={formData.email} onChange={updateField} style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Phone / WhatsApp *
                <input
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  minLength={7}
                  maxLength={40}
                  pattern="\+?[0-9][0-9\s().\-]{5,38}[0-9]"
                  title="Enter a valid phone number with 7 to 20 digits"
                  value={formData.phone}
                  onChange={updateField}
                  style={inputStyle}
                />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
              <label style={labelStyle}>
                Compressor Make{warranty ? "" : " *"}
                <select name="brand" required={!warranty} value={formData.brand} onChange={updateField} style={inputStyle}>
                  <option value="">Select make</option>
                  {SITE_CONFIG.enquiryBrands.map(({ name }) => <option key={name} value={name}>{name}</option>)}
                </select>
              </label>
              <label style={labelStyle}>
                Model / Serial
                <input name="model" type="text" maxLength={120} value={formData.model} onChange={updateField} style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Part Name / Number{warranty ? "" : " *"}
                <input name="part_name" type="text" required={!warranty} maxLength={160} value={formData.part_name} onChange={updateField} style={inputStyle} />
              </label>
              {!warranty && (
                <label style={labelStyle}>
                  Quantity
                  <input name="quantity" type="number" min="1" max="100000" required value={formData.quantity} onChange={updateField} style={inputStyle} />
                </label>
              )}
            </div>

            {warranty ? (
              <>
                <label style={labelStyle}>
                  Invoice / Quotation Number *
                  <input name="warranty_reference" type="text" required maxLength={120} value={formData.warranty_reference} onChange={updateField} style={inputStyle} />
                </label>
                <label style={labelStyle}>
                  Describe the issue *
                  <textarea name="issue_description" rows="4" required maxLength={3000} value={formData.issue_description} onChange={updateField} style={{ ...inputStyle, fontFamily: "inherit" }} />
                </label>
              </>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
                <label style={labelStyle}>
                  Urgency
                  <select name="urgency" value={formData.urgency} onChange={updateField} style={inputStyle}>
                    <option>Standard — timing to be confirmed</option>
                    <option>Urgent — please advise options</option>
                    <option>Breakdown — priority requested</option>
                    <option value="Planned Overhaul">Planned Overhaul</option>
                  </select>
                </label>
                <label style={labelStyle}>
                  Destination Country (if exporting)
                  <input name="destination_country" type="text" maxLength={100} value={formData.destination_country} onChange={updateField} style={inputStyle} />
                </label>
              </div>
            )}

            {!warranty && (
              <label style={labelStyle}>
                Technical Requirements / Notes
                <textarea
                  name="message"
                  rows="4"
                  maxLength={3000}
                  value={formData.message}
                  onChange={updateField}
                  onPaste={(event) => {
                    const pastedText = event.clipboardData.getData("text");
                    const field = event.currentTarget;
                    const selectedLength = field.selectionEnd - field.selectionStart;
                    if (field.value.length - selectedLength + pastedText.length > 3000) {
                      event.preventDefault();
                      setSubmitError("Technical requirements and notes must be 3,000 characters or fewer.");
                    }
                  }}
                  style={{ ...inputStyle, fontFamily: "inherit" }}
                />
                <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 400 }}>
                  Maximum 3,000 characters.
                </span>
              </label>
            )}

            <label style={labelStyle}>
              Attach Nameplate Photo or Drawing (optional)
              <input name="attachment" type="file" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,.dwg,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,application/acad" onChange={handleAttachmentChange} style={inputStyle} />
              <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 400 }}>
                JPEG, PNG, WebP, HEIC / HEIF, PDF, or DWG; maximum 5 MB.
                {attachmentFile ? ` Selected: ${attachmentFile.name}` : ""}
              </span>
            </label>

            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ padding: "14px", fontSize: "1rem" }}>
              {isSubmitting
                ? "Submitting Enquiry..."
                : warranty
                  ? "Submit Warranty Enquiry →"
                  : formData.urgency === "Planned Overhaul"
                    ? "Submit Planned Overhaul Enquiry →"
                    : formData.urgency === "Standard — timing to be confirmed"
                      ? "Submit Enquiry / RFQ →"
                      : "Submit Urgent RFQ →"}
            </button>
            <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "var(--text-muted)", textAlign: "center" }}>
              By submitting, you agree to our <a href="/terms" style={{ color: "var(--primary-dark)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}>Terms &amp; Conditions</a> and <a href="/privacy" style={{ color: "var(--primary-dark)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}>Privacy Policy</a>.
            </p>
          </form>
        </>
      )}
    </section>
  );
}
