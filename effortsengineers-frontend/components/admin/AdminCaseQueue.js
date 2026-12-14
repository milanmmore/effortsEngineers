"use client";

import React, { useCallback, useEffect, useState } from "react";
import API from "@/lib/axiosClient";

const QUEUE_CONFIG = {
  inquiries: {
    endpoint: "/inquiries",
    title: "Parts Enquiries",
    description: "Review incoming RFQs and update their handling status.",
    statuses: ["new", "reviewing", "quoted", "dispatched", "completed", "cancelled"],
    reference: (record) => record.rfq_number || record.id,
    summary: (record) => [
      record.brand,
      record.model,
      record.part_name,
      record.quantity != null ? `Qty ${record.quantity}` : "",
      record.urgency,
      record.destination_country ? `Destination: ${record.destination_country}` : "",
    ].filter(Boolean).join(" · "),
  },
  warranty: {
    endpoint: "/warranty/claims",
    title: "Warranty Claims",
    description: "Review warranty claims against the applicable order terms.",
    statuses: ["new", "reviewing", "approved", "rejected", "closed"],
    reference: (record) => record.claim_number || record.id,
    summary: (record) => [
      record.invoice_reference,
      record.part,
      record.serial,
      record.running_hours ? `Running hours: ${record.running_hours}` : "",
    ].filter(Boolean).join(" · "),
  },
};

export default function AdminCaseQueue({ type }) {
  const config = QUEUE_CONFIG[type];
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await API.get(config.endpoint);
      if (!Array.isArray(data)) throw new Error("The service returned an invalid record list.");
      setRecords(data);
    } catch (error) {
      console.error(`Failed to load ${type}:`, error);
      setLoadError("Records could not be loaded. Please retry.");
    } finally {
      setLoading(false);
    }
  }, [config.endpoint, type]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  const updateStatus = async (record, status) => {
    setUpdatingId(record.id);
    setActionError("");
    try {
      const { data } = await API.patch(`${config.endpoint}/${record.id}/status`, { status });
      setRecords((current) => current.map((item) => item.id === record.id ? data : item));
    } catch (error) {
      console.error(`Failed to update ${type} status:`, error);
      setActionError(`Could not update ${config.title.toLowerCase()} status. Please retry.`);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <section>
      <header style={{ marginBottom: "24px" }}>
        <span className="eyebrow" style={{ color: "var(--primary)" }}>Operations Console</span>
        <h1 style={{ fontSize: "2rem", margin: 0 }}>{config.title}</h1>
        <p style={{ color: "var(--text-muted)", margin: "4px 0 0" }}>{config.description}</p>
      </header>

      {loadError && (
        <div role="alert">
          <p>{loadError}</p>
          <button type="button" className="btn btn-outline" onClick={loadRecords}>Retry</button>
        </div>
      )}
      {actionError && <p role="alert">{actionError}</p>}
      {loading ? (
        <p role="status">Loading records...</p>
      ) : !loadError && records.length === 0 ? (
        <p>No {type === "inquiries" ? "parts enquiries" : "warranty claims"} found.</p>
      ) : (
        <div style={{ display: "grid", gap: "14px" }}>
          {records.map((record) => (
            <article key={record.id} className="why-card" style={{ padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", flexWrap: "wrap" }}>
                <div>
                  <h2 style={{ margin: "0 0 4px", fontSize: "1.1rem" }}>{config.reference(record)}</h2>
                  <strong>{record.name || "Name not provided"}</strong>
                  {record.company && <div>{record.company}</div>}
                </div>
                <label style={{ display: "grid", gap: "4px", fontWeight: 600 }}>
                  Status
                  <select
                    value={String(record.status || "new").toLowerCase()}
                    disabled={updatingId === record.id}
                    onChange={(event) => updateStatus(record, event.target.value)}
                  >
                    {config.statuses.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </label>
              </div>
              <p style={{ margin: "12px 0 6px" }}>{config.summary(record) || "Requirement details not provided"}</p>
              {record.email && <div><a href={`mailto:${record.email}`}>{record.email}</a></div>}
              {record.phone && <div><a href={`tel:${record.phone}`}>{record.phone}</a></div>}
              {record.message && <p style={{ whiteSpace: "pre-wrap" }}>{record.message}</p>}
              {record.issue && <p style={{ whiteSpace: "pre-wrap" }}>{record.issue}</p>}
              {(() => {
                const attachments = [
                  ...(Array.isArray(record.attachment_urls) ? record.attachment_urls : []),
                  ...(record.attachment_url ? [record.attachment_url] : []),
                ].filter((url, idx, list) => typeof url === "string" && url && list.indexOf(url) === idx);
                return attachments.length > 0 ? (
                  <p>
                    {attachments.map((url, idx) => (
                      <React.Fragment key={url}>
                        {idx > 0 && " · "}
                        <a href={url} target="_blank" rel="noreferrer">
                          View attachment{attachments.length > 1 ? ` ${idx + 1}` : ""}
                        </a>
                      </React.Fragment>
                    ))}
                  </p>
                ) : null;
              })()}
              <small style={{ color: "var(--text-muted)" }}>
                Received: {record.created_at ? new Date(record.created_at).toLocaleString() : "Date not recorded"}
              </small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
