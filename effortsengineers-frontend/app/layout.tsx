import React from "react";
import type { Metadata } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { QuoteProvider } from "@/context/QuoteContext";
import { Header, Footer } from "@/components/layout";
import QuoteBuilderDrawer from "@/components/QuoteBuilderDrawer";
import AIChatbot from "@/components/AIChatbot";
import FacebookButton from "@/components/FacebookButton";
import WhatsAppButton from "@/components/WhatsAppButton";
import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { siteConfig } from "@/lib/siteConfig";
import "./globals.css";

const localBusinessData = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: siteConfig.name,
  url: SITE_ORIGIN,
  logo: new URL("/images/efforts-logo.jpg", SITE_ORIGIN).toString(),
  image: new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString(),
  telephone: siteConfig.phone,
  email: siteConfig.primaryEmail,
  sameAs: siteConfig.profileLinks.map(({ url }) => url),
  ...(siteConfig.openingHours.length > 0 && {
    openingHours: siteConfig.openingHours,
  }),
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.replace(/,\s*Pune\b.*$/i, "").trim(),
    addressLocality: "Pune",
    addressRegion: "Maharashtra",
    postalCode: "411016",
    addressCountry: "IN",
  },
};

export const metadata: Metadata = {
  title: "Efforts Engineers | Industrial Compressor Spare Parts",
  description: "Compressor spares across 17 industrial makes including Grasso, Kirloskar, Carrier, Sabroe, Mycom, and Vilter.",
  metadataBase: new URL(SITE_ORIGIN),
  openGraph: {
    type: "website",
    url: new URL("/", SITE_ORIGIN).toString(),
    title: "Efforts Engineers | Industrial Compressor Spare Parts",
    description: "Compressor spares across 17 industrial makes including Grasso, Kirloskar, Carrier, Sabroe, Mycom, and Vilter.",
    siteName: siteConfig.name,
    images: [
      {
        url: new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString(),
        alt: "Industrial compressor spare parts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Efforts Engineers | Industrial Compressor Spare Parts",
    description: "Compressor spares across 17 industrial makes including Grasso, Kirloskar, Carrier, Sabroe, Mycom, and Vilter.",
    images: [new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString()],
  },
  alternates: {
    canonical: new URL("/", SITE_ORIGIN).toString(),
  },
  robots: {
    index: IS_INDEXING_ENABLED,
    follow: IS_INDEXING_ENABLED,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(localBusinessData).replace(/</g, "\\u003c"),
          }}
        />
        <AuthProvider>
          <QuoteProvider>
            <Header />
            {children}
            <Footer />
            <QuoteBuilderDrawer />
            {/* Floating Action Dock: Facebook, WhatsApp, and AI Assistant */}
            <div className="floating-action-dock">
              <FacebookButton />
              <WhatsAppButton />
              <AIChatbot />
            </div>
          </QuoteProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
