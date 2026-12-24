"use client";

import React, { useState } from "react";
import Link from "next/link";
import API from "@/lib/axiosClient";
import HoneypotField from "@/components/HoneypotField";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_ATTACHMENTS = 5;
const FILE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif", ".pdf", ".dwg"]);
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

export default function WarrantyClaimForm() {
  const [values, setValues] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    invoice_reference: "",
    part: "",
    serial: "",
    running_hours: "",
    issue: "",
    website: "",
  });
  const [attachments, setAttachments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [claimNumber, setClaimNumber] = useState("");
  const [notificationWarning, setNotificationWarning] = useState("");

  const updateValue = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const selectAttachments = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    setError("");
    if (!selectedFiles.length) return;

    const combined = [...attachments, ...selectedFiles];
    if (combined.length > MAX_ATTACHMENTS) {
      event.target.value = "";
      setError(`You can attach up to ${MAX_ATTACHMENTS} files per warranty claim.`);
      return;
    }

    for (const file of selectedFiles) {
      const extension = file.name.match(/\.[^.]+$/)?.[0].toLowerCase();
      if (!FILE_EXTENSIONS.has(extension)) {
        event.target.value = "";
        setError("Choose JPEG, PNG, WebP, HEIC / HEIF, PDF, or DWG files.");
        return;
      }
      if (file.size > MAX_FILE_SIZE) {
        event.target.value = "";
        setError(`"${file.name}" exceeds the 5 MB file limit.`);
        return;
      }
    }

    setAttachments(combined);
    event.target.value = "";
  };

  const removeAttachment = (indexToRemove) => {
    setAttachments((current) => current.filter((_, index) => index !== indexToRemove));
  };

  const submitClaim = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");
    try {
      const attachmentPaths = [];
      for (const file of attachments) {
        const uploadData = new FormData();
        uploadData.append("image", file);
        const uploadResponse = await API.post("/uploads/images", uploadData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        attachmentPaths.push(new URL(uploadResponse.data.file.url, API.defaults.baseURL).pathname);
      }

      const { data } = await API.post("/warranty/claims", {
        ...values,
        attachment_url: attachmentPaths[0] || "",
        attachment_urls: attachmentPaths,
      });
      if (!data.claim?.claim_number) {
        throw new Error("The warranty service did not return a claim reference.");
      }

      if (!data.notification?.success) {
        console.error(
          "Warranty claim notification failed:",
          data.notification?.message || "No delivery confirmation was returned."
        );
        setNotificationWarning(
          "Your claim was saved, but the email notification could not be confirmed. Please contact us with this reference if you need to follow up."
        );
      }
      setClaimNumber(data.claim.claim_number);
    } catch (submitError) {
      console.error("Failed to submit warranty claim:", submitError);
      setError(
        submitError.response?.data?.message ||
          submitError.message ||
          "Unable to submit your claim. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (claimNumber) {
    return (
      <section role="status" aria-live="polite" style={{ background: "white", border: "1px solid var(--line)", borderRadius: "16px", padding: "32px" }}>
        <h2>Warranty claim received</h2>
        <p>Your reference number is <strong>{claimNumber}</strong>. The claim will be reviewed against the applicable order terms.</p>
        {notificationWarning && <p role="alert">{notificationWarning}</p>}
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "20px" }}>
          <Link href="/products" className="btn btn-primary">Browse Catalog</Link>
          <Link href="/contact" className="btn btn-outline">Contact Our Team</Link>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="warranty-claim-title" style={{ background: "white", border: "1px solid var(--line)", borderRadius: "16px", padding: "clamp(22px, 4vw, 40px)", boxShadow: "var(--shadow-sm)" }}>
      <h2 id="warranty-claim-title" className="section-title"><b>Submit a</b> Warranty Claim</h2>
      <p className="section-desc">Provide the order reference and issue details. Submission does not confirm warranty eligibility or a remedy.</p>
      <form onSubmit={submitClaim} style={{ display: "grid", gap: "16px" }}>
        <HoneypotField value={values.website} onChange={updateValue} />

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
          <label style={labelStyle}>Name *
            <input name="name" required maxLength={100} autoComplete="name" value={values.name} onChange={updateValue} style={inputStyle} />
          </label>
          <label style={labelStyle}>Company / Plant
            <input name="company" maxLength={150} autoComplete="organization" value={values.company} onChange={updateValue} style={inputStyle} />
          </label>
          <label style={labelStyle}>Email *
            <input name="email" type="email" required maxLength={254} autoComplete="email" value={values.email} onChange={updateValue} style={inputStyle} />
          </label>
          <label style={labelStyle}>Phone
            <input name="phone" type="tel" maxLength={50} autoComplete="tel" value={values.phone} onChange={updateValue} style={inputStyle} />
          </label>
        </div>

        <label style={labelStyle}>Invoice / Quotation Number *
          <input name="invoice_reference" required maxLength={120} value={values.invoice_reference} onChange={updateValue} style={inputStyle} />
        </label>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: "14px" }}>
          <label style={labelStyle}>Part
            <input name="part" maxLength={160} value={values.part} onChange={updateValue} style={inputStyle} />
          </label>
          <label style={labelStyle}>Serial Number
            <input name="serial" maxLength={120} value={values.serial} onChange={updateValue} style={inputStyle} />
          </label>
          <label style={labelStyle}>Compressor Running Hours (if applicable)
            <input
              name="running_hours"
              maxLength={120}
              placeholder="e.g., 4,200 hrs or Unused / DOA"
              value={values.running_hours}
              onChange={updateValue}
              style={inputStyle}
            />
          </label>
        </div>

        <label style={labelStyle}>Describe the issue &amp; operating conditions *
          <textarea name="issue" required maxLength={3000} rows="5" value={values.issue} onChange={updateValue} style={{ ...inputStyle, fontFamily: "inherit" }} />
        </label>

        <div style={labelStyle}>
          <label style={labelStyle}>
            Photos, Nameplate &amp; Operating Logs (up to {MAX_ATTACHMENTS} files)
            <input
              name="attachment"
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.heic,.heif,.pdf,.dwg,image/jpeg,image/png,image/webp,image/heic,image/heif,application/pdf,application/acad"
              onChange={selectAttachments}
              style={inputStyle}
            />
          </label>
          <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 400 }}>
            Upload failed-component photos, nameplate image, or operating log extracts (JPEG, PNG, WebP, HEIC / HEIF, PDF, or DWG; max 5 MB per file, up to {MAX_ATTACHMENTS} files).
          </span>
          {attachments.length > 0 && (
            <ul style={{ margin: "6px 0 0", paddingLeft: "18px", fontSize: "0.82rem", fontWeight: 500 }}>
              {attachments.map((file, index) => (
                <li key={`${file.name}-${index}`} style={{ marginBottom: "4px" }}>
                  {file.name}{" "}
                  <button
                    type="button"
                    onClick={() => removeAttachment(index)}
                    style={{ background: "none", border: "none", color: "#b91c1c", cursor: "pointer", textDecoration: "underline", fontSize: "0.8rem" }}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {error && <p role="alert" style={{ color: "#b91c1c", margin: 0 }}>{error}</p>}
        <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ padding: "14px", fontSize: "1rem" }}>
          {isSubmitting ? "Submitting Claim..." : "Submit Warranty Claim"}
        </button>
        <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: "var(--text-muted)", textAlign: "center" }}>
          By submitting, you agree to our <a href="/terms" style={{ color: "var(--primary-dark)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}>Terms &amp; Conditions</a> and <a href="/privacy" style={{ color: "var(--primary-dark)", fontWeight: 600, textDecoration: "underline", textUnderlineOffset: "3px" }}>Privacy Policy</a>.
        </p>
      </form>
    </section>
  );
}
