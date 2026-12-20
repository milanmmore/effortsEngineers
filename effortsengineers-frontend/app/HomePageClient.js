"use client";
import React, { useContext } from "react";
import Link from "next/link";
import { QuoteContext } from "@/context/QuoteContext";
import SITE_CONFIG from "@/config/site";
import EnquiryForm from "@/components/EnquiryForm";
import HowItWorks from "@/components/HowItWorks";
import InterfaceIcon from "@/components/InterfaceIcon";

export default function HomePageClient({ brandRangesSection }) {
  const { setIsDrawerOpen } = useContext(QuoteContext);

  const servicesList = [
    {
      title: "Compressor Spare Parts",
      description: "Sourcing support for industrial refrigeration and compressor replacement parts.",
      icon: "settings",
    },
    {
      title: "Parts Identification",
      description: "Review of compressor make, model, serial, nameplate, and part references.",
      icon: "bolt",
    },
    {
      title: "Technical Enquiry Support",
      description: "Coordination with suppliers to confirm compatibility and available specifications.",
      icon: "clipboard",
    },
    {
      title: "Overhaul Parts Coordination",
      description: "Enquiry support for planned maintenance and compressor overhaul requirements.",
      icon: "box",
    },
    {
      title: "Supplier Documentation",
      description: "Request applicable inspection and material records for the quoted requirement.",
      icon: "shield",
    },
    {
      title: "Export Coordination",
      description: "Order-based coordination for packaging, shipping, and destination requirements.",
      icon: "wrench",
    },
  ];

  const whyChooseUsPoints = [
    {
      title: "Decades of Experience",
      description: "Supporting compressor-spares requirements since 1986.",
      icon: "building",
    },
    {
      title: "Technical Expertise",
      description: "We review compressor details and coordinate sourcing enquiries.",
      icon: "bolt",
    },
    {
      title: "Coordinated Sourcing",
      description: "Parts sourcing and technical enquiries coordinated with vetted suppliers and specialist partners.",
      icon: "shield",
    },
    {
      title: "Customer-Centric Service",
      description: "Responsive communication from enquiry and part identification through dispatch.",
      icon: "settings",
    },
  ];

  return (
    <main>
      {/* 1. HERO BANNER */}
      <section className="hero-industrial">
        <div className="hero-container">
          {/* Left Hero Content */}
          <div>
            <div className="hero-badge-pill">
              <span>★</span> {SITE_CONFIG.tagline}
            </div>
            <h1 className="hero-title">
              Industrial Compressor Spare Parts <span>Since 1986</span>
            </h1>
            <p style={{ fontSize: "1.18rem", fontWeight: 600, color: "var(--amber)", marginBottom: "14px", lineHeight: 1.45 }}>
              Replacement spare parts and coordinated overhaul support for industrial compressors.
            </p>
            <p className="hero-subtitle">
              Share the compressor make, model, serial number, and part reference. We coordinate with suppliers to confirm compatibility, availability, pricing, and dispatch estimates.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                className="btn btn-primary hero-btn"
              >
                Request a Quote
              </button>
              <Link href="/services" className="btn btn-amber hero-btn">
                Our Services
              </Link>
            </div>

            {/* Statistics / Highlights Section */}
            <dl className="hero-stats-strip">
              <div className="hero-stat-item">
                <dt style={{ fontSize: "1.1rem", lineHeight: 1.25 }}>40+ Years</dt>
                <dd style={{ textTransform: "none", letterSpacing: "normal", fontSize: "0.78rem" }}>Industry Experience</dd>
              </div>
              <div className="hero-stat-item">
                <dt style={{ fontSize: "1.02rem", lineHeight: 1.25 }}>Compressor Spares</dt>
                <dd style={{ textTransform: "none", letterSpacing: "normal", fontSize: "0.78rem" }}>Parts identified by make and model</dd>
              </div>
              <div className="hero-stat-item">
                <dt style={{ fontSize: "1.02rem", lineHeight: 1.25 }}>Enquiry Support</dt>
                <dd style={{ textTransform: "none", letterSpacing: "normal", fontSize: "0.78rem" }}>Technical Requirements Reviewed</dd>
              </div>
              <div className="hero-stat-item">
                <dt style={{ fontSize: "1.02rem", lineHeight: 1.25 }}>Customer Focused</dt>
                <dd style={{ textTransform: "none", letterSpacing: "normal", fontSize: "0.78rem" }}>Coordinated Sourcing &amp; Dispatch</dd>
              </div>
            </dl>
          </div>

          {/* Right Hero Enquiry Callout */}
          <div className="hero-rfq-card">
            <div className="rfq-card-header">
              <span className="eyebrow" style={{ color: "var(--primary)" }}>Compressor Parts Enquiries</span>
              <h2>Need a Compressor Spare?</h2>
              <p>Share the compressor make, model, and part reference. We will review the requirement and confirm sourcing options.</p>
            </div>
            <Link href="/contact" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
              Get In Touch →
            </Link>
          </div>
        </div>
      </section>

      {/* 2. ABOUT COMPANY SECTION */}
      <section className="section-shell" id="about" style={{ background: "#f8fafc" }}>
        <div className="section-header">
          <span className="eyebrow">Company Profile</span>
          <h2 className="section-title"><b>About</b> Efforts Engineers</h2>
          <div className="separator-line" />
        </div>
        <div style={{ maxWidth: "880px", margin: "0 auto", textAlign: "center", fontSize: "1.08rem", lineHeight: 1.8, color: "var(--text)" }}>
          <p style={{ marginBottom: "18px" }}>
            Established in 1986, Efforts Engineers coordinates sourcing enquiries for industrial compressor spare parts through its supplier network. Compatibility, availability, and documentation are confirmed for each requirement.
          </p>
          <p style={{ color: "var(--text-muted)", margin: "0 0 24px" }}>
            Our team reviews equipment details and part references, then coordinates supplier enquiries for the specified requirement.
          </p>
          <div>
            <Link href="/about" className="btn btn-outline">
              Learn More About Our Journey →
            </Link>
          </div>
        </div>
      </section>

      {/* 3. WHY CHOOSE US */}
      <section className="section-shell" style={{ background: "#f0f9ff" }}>
        <div className="section-header">
          <span className="eyebrow">Proven Engineering Heritage</span>
          <h2 className="section-title"><b>Why Industries Trust</b> Efforts Engineers</h2>
          <p className="section-desc">
            Supporting manufacturing, process, and industrial facilities with compressor spare-parts sourcing and service coordination.
          </p>
          <div className="separator-line" />
        </div>

        <div className="why-choose-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
          {whyChooseUsPoints.map((point, idx) => (
            <div key={idx} className="why-card">
              <div className="why-icon-box"><InterfaceIcon name={point.icon} size={24} /></div>
              <h3>{point.title}</h3>
              <p>{point.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. SERVICES SECTION */}
      <section className="section-shell" id="services">
        <div className="section-header">
          <span className="eyebrow">Comprehensive Solutions</span>
          <h2 className="section-title"><b>Our</b> Services</h2>
          <p className="section-desc">
            Compressor parts sourcing and service coordination based on the equipment and order requirements.
          </p>
          <div className="separator-line" />
        </div>

        <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", marginBottom: "40px" }}>
          {servicesList.map((service, idx) => (
            <div
              key={idx}
              className="service-card"
              style={{
                padding: "30px",
                borderTop: "4px solid var(--primary)",
                background: "white",
                borderRadius: "12px",
                border: "1px solid var(--line)",
                borderTopColor: "var(--primary)",
                boxShadow: "var(--shadow-sm)",
                display: "flex",
                flexDirection: "column",
              }}
            >
              <div style={{ color: "var(--primary)", marginBottom: "16px" }}>
                <InterfaceIcon name={service.icon} size={30} />
              </div>
              <h3 style={{ fontSize: "1.25rem", marginBottom: "12px" }}>{service.title}</h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", lineHeight: 1.6, margin: 0, flex: 1 }}>
                {service.description}
              </p>
            </div>
          ))}
        </div>

        <div style={{ textAlign: "center" }}>
          <Link href="/services" className="btn btn-outline">
            View Compressor Services &amp; Coordination →
          </Link>
        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section style={{ 
        background: `
          radial-gradient(circle at 85% 30%, rgba(2, 132, 199, 0.2) 0%, transparent 55%),
          radial-gradient(circle at 15% 70%, rgba(14, 165, 233, 0.1) 0%, transparent 45%),
          linear-gradient(135deg, #09121f 0%, #0f1a2e 50%, #152238 100%)
        `,
        color: "white", 
        padding: "70px 1rem",
        textAlign: "center"
      }}>
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <h2 style={{ color: "white", fontSize: "clamp(2rem, 3.5vw, 2.7rem)", fontWeight: 800, marginBottom: "18px" }}>
            Looking for a Compressor Spare Part?
          </h2>
          <p style={{ color: "#cbd5e1", fontSize: "1.15rem", lineHeight: 1.65, marginBottom: "30px" }}>
            Share a model number, part reference, nameplate photo, or drawing so we can review the requirement.
          </p>
          <Link href="/contact" className="btn btn-amber" style={{ padding: "14px 32px", fontSize: "1.05rem", fontWeight: 700 }}>
            Get In Touch
          </Link>
        </div>
      </section>

      {/* 6. COMPATIBILITY & CATALOG (OPTIONAL IF PREVIEWED) */}
      {brandRangesSection}

      {/* 7. ENQUIRY SECTION */}
      <section id="home-enquiry" className="section-shell" style={{ background: "#f8fafc" }}>
        <div className="section-header">
          <span className="eyebrow">Compressor Parts Enquiries</span>
          <h2 className="section-title"><b>Tell Us What</b> You Need</h2>
          <p className="section-desc">
            Share your contact details and compressor requirement. Standard, urgent, breakdown, and planned-overhaul enquiries are welcome.
          </p>
          <div className="separator-line" />
        </div>
        <EnquiryForm source="Home page" title="Submit a Compressor Parts Enquiry" />
      </section>

      <HowItWorks />
    </main>
  );
}
