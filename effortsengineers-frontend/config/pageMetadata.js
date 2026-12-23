import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";

const pageMetadata = {
  about: {
    path: "/about",
    title: "About Efforts Engineers | Established in Pune in 1986",
    description: "Learn about Efforts Engineers, a Pune-based supplier-network partner for industrial refrigeration and compressor spare parts.",
  },
  contact: {
    path: "/contact",
    title: "Contact Efforts Engineers in Pune | Compressor Parts Enquiries",
    description: "Contact our Pune team about compressor spare parts, sourcing, quotations, or engineering coordination. Share a model number, part reference, photo, or drawing.",
  },
  products: {
    path: "/products",
    title: "Industrial Compressor Spare Parts Catalog | Efforts Engineers",
    description: "Browse replacement compressor spare parts by brand, model series, and component category. Request a quote to confirm compatibility, availability, pricing, and delivery.",
  },
  globalReach: {
    path: "/global-reach",
    title: "Compressor Spares Export from India | Efforts Engineers",
    description: "Review export support, shipment documentation, packaging options, and destination-specific arrangements for compressor spare parts.",
  },
  productsourcing: {
    path: "/productsourcing",
    title: "Custom Compressor Parts Sourcing | Efforts Engineers",
    description: "Request sourcing support for hard-to-find and discontinued compressor parts using a model number, part reference, photo, or drawing.",
  },
  services: {
    path: "/services",
    title: "Compressor Services & Coordination | Efforts Engineers",
    description: "Explore compressor assessment, reverse-engineering, and overhaul coordination arranged with external specialists.",
  },
  warranty: {
    path: "/warranty",
    title: "Product Warranty Terms & Support | Efforts Engineers",
    description: "Learn how product-specific warranty coverage and claims are reviewed according to the accepted quotation or order documents.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy | Efforts Engineers",
    description: "Privacy policy and data protection practices for customer enquiries, portal accounts, and orders at Efforts Engineers.",
  },
  terms: {
    path: "/terms",
    title: "Terms & Conditions | Efforts Engineers",
    description: "Commercial and legal terms for parts quotations, orders, delivery, and services at Efforts Engineers.",
  },
  login: {
    path: "/auth/login",
    title: "Customer Portal Sign In | Efforts Engineers",
    description: "Sign in to the Efforts Engineers customer portal to access quotations, order information, and account services.",
    noindex: true,
  },
  register: {
    path: "/auth/register",
    title: "Register for the Customer Portal | Efforts Engineers",
    description: "Create an Efforts Engineers customer portal account to access quotation and order services.",
    noindex: true,
  },
  clientDashboard: {
    path: "/client/dashboard",
    title: "Customer Dashboard | Efforts Engineers",
    description: "View customer account information and available order and quotation services in the Efforts Engineers portal.",
    noindex: true,
  },
  clientCatalog: {
    path: "/client/catalog",
    title: "Customer Product Catalog | Efforts Engineers",
    description: "Browse compressor spare-parts catalog information available to Efforts Engineers customer portal users.",
    noindex: true,
  },
  clientOrders: {
    path: "/client/orders",
    title: "Customer Orders | Efforts Engineers",
    description: "Review order information and dispatch updates available in the Efforts Engineers customer portal.",
    noindex: true,
  },
  clientQuotation: {
    path: "/client/quotation",
    title: "Customer Quotations | Efforts Engineers",
    description: "Review and print quotation information available in the Efforts Engineers customer portal.",
    noindex: true,
  },
  adminDashboard: {
    path: "/admin/dashboard",
    title: "Parts Catalog & Photo Master | Efforts Engineers Admin",
    description: "Internal catalog administration for managing product, photo, model compatibility, stock, and publishing details.",
    noindex: true,
  },
  adminForecasting: {
    path: "/admin/forecasting",
    title: "Inventory Forecasting | Efforts Engineers Administration",
    description: "Efforts Engineers internal inventory forecasting dashboard.",
    noindex: true,
  },
  adminInventory: {
    path: "/admin/inventory",
    title: "Inventory Management | Efforts Engineers Administration",
    description: "Efforts Engineers internal compressor spare-parts inventory management.",
    noindex: true,
  },
  adminOrders: {
    path: "/admin/orders",
    title: "Order Management | Efforts Engineers Administration",
    description: "Efforts Engineers internal customer order management.",
    noindex: true,
  },
  adminQuotations: {
    path: "/admin/quotations",
    title: "Quotation Management | Efforts Engineers Administration",
    description: "Efforts Engineers internal RFQ and quotation management.",
    noindex: true,
  },
  adminInquiries: {
    path: "/admin/inquiries",
    title: "Parts Enquiries | Efforts Engineers Administration",
    description: "Internal parts enquiry review and status management.",
    noindex: true,
  },
  adminWarranty: {
    path: "/admin/warranty",
    title: "Warranty Claims | Efforts Engineers Administration",
    description: "Internal warranty claim review and status management.",
    noindex: true,
  },
};

export function getPageMetadata(pageKey) {
  const page = pageMetadata[pageKey];
  if (!page) {
    throw new Error(`Missing page metadata for "${pageKey}".`);
  }

  const shouldNoIndex = !IS_INDEXING_ENABLED || Boolean(page.noindex);
  const canonical = new URL(page.path, SITE_ORIGIN).toString();

  return {
    title: page.title,
    description: page.description,
    robots: shouldNoIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    alternates: {
      canonical,
    },
    openGraph: {
      type: "website",
      url: canonical,
      title: page.title,
      description: page.description,
      siteName: "Efforts Engineers",
      images: [
        {
          url: new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString(),
          alt: "Industrial compressor spare parts",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString()],
    },
  };
}

export default pageMetadata;
