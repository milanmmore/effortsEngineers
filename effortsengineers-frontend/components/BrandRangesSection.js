import Link from "next/link";
import { countBrandSeries } from "@/lib/brandRanges";

export default function BrandRangesSection({
  id,
  eyebrow,
  title,
  description,
  brandRanges,
  sourcedBrandRanges = [],
  loadError = "",
  collapsible = false,
}) {
  return (
    <section className="section-shell" id={id}>
      <div className="section-header">
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="section-title">{title}</h2>
        <p className="section-desc">{description}</p>
        <div className="separator-line" />
      </div>

      {loadError && <p role="alert">{loadError}</p>}
      {!loadError && (
        <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
          {brandRanges.map(({ brand, ranges }) => (
            <article key={brand} className="why-card" style={{ padding: "26px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                <h3 style={{ margin: 0, fontSize: "1.1rem" }}>{brand}</h3>
                <Link
                  href={`/products?brand=${encodeURIComponent(brand)}`}
                  style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--primary)" }}
                >
                  View parts →
                </Link>
              </div>
              {collapsible && ranges.length > 2 ? (
                <details className="brand-range-details">
                  <summary style={{ cursor: "pointer", fontSize: "0.9rem", fontWeight: 600, color: "var(--primary-dark)" }}>
                    Show {countBrandSeries(ranges)} series &amp; model ranges
                  </summary>
                  <ul style={{ margin: "12px 0 0", paddingLeft: "18px", fontSize: "0.9rem" }}>
                    {ranges.map((range) => <li key={range} style={{ marginBottom: "8px" }}>{range}</li>)}
                  </ul>
                </details>
              ) : (
                <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "0.9rem" }}>
                  {ranges.map((range) => <li key={range} style={{ marginBottom: "8px" }}>{range}</li>)}
                </ul>
              )}
            </article>
          ))}
        </div>
      )}

      {sourcedBrandRanges.length > 0 && (
        <div id="sourced-on-enquiry" style={{ marginTop: "48px" }}>
          <div className="section-header" style={{ marginBottom: "28px" }}>
            <span className="eyebrow">Sourced on Enquiry</span>
            <h3 className="section-title" style={{ fontSize: "clamp(1.5rem, 2.5vw, 2rem)" }}>
              <b>Additional Makes</b> Sourced on Enquiry
            </h3>
            <p className="section-desc" style={{ fontSize: "1rem" }}>
              These brands are not currently listed in the online catalog and are sourced through our supplier network on request. Share the compressor nameplate, model, or part reference.
            </p>
          </div>
          <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 260px), 1fr))" }}>
            {sourcedBrandRanges.map(({ brand, ranges }) => (
              <article key={brand} className="why-card" style={{ padding: "26px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
                  <h4 style={{ margin: 0, fontSize: "1.1rem" }}>{brand}</h4>
                  <span className="badge badge-order">Sourced on Enquiry</span>
                </div>
                <ul style={{ margin: "0 0 16px", paddingLeft: "18px", fontSize: "0.9rem", flex: 1 }}>
                  {ranges.map((range) => <li key={range} style={{ marginBottom: "8px" }}>{range}</li>)}
                </ul>
                <Link
                  href={`/contact?brand=${encodeURIComponent(brand)}`}
                  className="btn btn-outline"
                  style={{ width: "100%", justifyContent: "center", padding: "10px 14px", fontSize: "0.88rem" }}
                >
                  Enquire about {brand} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
