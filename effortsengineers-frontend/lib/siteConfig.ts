/**
 * lib/siteConfig.ts
 *
 * Single source of truth for:
 * - Nav text & links
 * - Top announcement bar
 * - Footer brands & quick links
 * - Company contact details & Pune locations
 *
 * All pages and components import from here to prevent drift.
 */

export interface NavDropdownItem {
  title: string;
  href: string;
  desc: string;
  icon: string;
}

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  dropdown?: NavDropdownItem[];
}

export interface BrandItem {
  name: string;
  label: string;
}

export interface LocationItem {
  id: string;
  shop: string;
  role: string;
  address: string;
  mapUrl: string;
}

export interface ProfileLink {
  label: string;
  url: string;
}

export interface LegalDetails {
  legalEntityName: string;
  gstin: string;
  lastUpdated: string;
  cancellationPolicy: string;
  returnPolicy: string;
  refundPolicy: string;
}

export interface ExportDestination {
  region: string;
  countries: string;
  transit: string;
}

export interface ExportCertificate {
  id: string;
  title: string;
  category: string;
  issuer: string;
  validity: string;
  description: string;
}

export interface PackagingStandard {
  icon: string;
  title: string;
  description: string;
}

export interface ExportStat {
  value: string | number;
  label: string;
}

export interface ExportLogistics {
  hubOrigin: string;
  transitDisclaimer: string;
}

export interface GlobalReachConfig {
  destinations: ExportDestination[];
  certificates: ExportCertificate[];
  packagingStandards: PackagingStandard[];
  customsDocuments: string[];
  stats: ExportStat[];
  logistics: ExportLogistics;
}

// ---------------------------------------------------------------------------
// 1. BRAND & IDENTITY
// ---------------------------------------------------------------------------
export const BRAND_INFO = {
  name: "Efforts Engineers",
  titlePrefix: "EFFORTS",
  titleSuffix: "ENGINEERS",
  tagline: "Compressor Spares & Service Coordination Since 1986",
  taglineSecondary: "Industrial Compressor Spare Parts & Service Coordination",
  establishedYear: 1986,
  yearsInBusinessText: "Compressor spares and service coordination since 1986",
  yearsInBusinessShort: "Since 1986",
};

// ---------------------------------------------------------------------------
// 2. CONTACT DETAILS & LOCATIONS
// ---------------------------------------------------------------------------
const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP || "+91 90960 01010";
const rawPhone = whatsappNumber.replace(/\D/g, "");

const rawBusinessAddress =
  (process.env.NEXT_PUBLIC_ADDRESS || "").trim() ||
  "Shop No. 10, Shirole Park, Vetal Baba Chowk, Senapati Bapat Rd, Shivajinagar, Pune, Maharashtra 411016, India";

// Ensure Pune Shop No. 10 always retains its PIN even if NEXT_PUBLIC_ADDRESS omits it.
const businessAddress = /\bpune\b/i.test(rawBusinessAddress) && !/\b\d{6}\b/.test(rawBusinessAddress)
  ? /\bmaharashtra\b/i.test(rawBusinessAddress)
    ? rawBusinessAddress.replace(/\bmaharashtra\b/i, "Maharashtra 411016")
    : rawBusinessAddress.replace(/\bpune\b/i, "Pune 411016")
  : rawBusinessAddress;

const workshopAddress =
  "Shop No. 11, Shirole Park, Vetal Baba Chowk, Senapati Bapat Rd, Shivajinagar, Pune, Maharashtra 411016, India";

const primaryEmail =
  process.env.NEXT_PUBLIC_PRIMARY_EMAIL || "sales@effortsengineers.in";
const secondaryEmail =
  process.env.NEXT_PUBLIC_SECONDARY_EMAIL || "saurabh@effortsengineers.in";

const defaultBusinessHours = "Mon – Sat: 09:30 – 18:30 IST (Closed on Sundays)";
const businessHours = (process.env.NEXT_PUBLIC_BUSINESS_HOURS || defaultBusinessHours).trim();

const normalizeProfileUrl = (value?: string) => {
  if (!value) return "";
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
};

const linkedInUrl = normalizeProfileUrl(process.env.NEXT_PUBLIC_LINKEDIN_URL);
const googleBusinessUrl = normalizeProfileUrl(process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_PROFILE_URL);
const marketplaceLinks = (process.env.NEXT_PUBLIC_B2B_LISTING_URLS || "")
  .split(",")
  .map((value, index) => ({
    label: `Marketplace listing${index + 1 > 1 ? ` ${index + 1}` : ""}`,
    url: normalizeProfileUrl(value),
  }))
  .filter(({ url }) => Boolean(url));

export const CONTACT_DETAILS = {
  phone: whatsappNumber,
  phoneRaw: rawPhone,
  whatsapp: whatsappNumber,
  whatsappRaw: rawPhone,
  primaryEmail,
  secondaryEmail,
  emails: [...new Set([primaryEmail, secondaryEmail].filter(Boolean))],
  businessHours,
  businessHoursLabel: businessHours,
  openingHours: ["Mo-Sa 09:30-18:30"],
  address: businessAddress,
  workshopAddress,
  locations: [
    {
      id: "office",
      shop: "Shop No. 10",
      role: "Office",
      address: businessAddress,
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(businessAddress)}`,
    },
    {
      id: "workshop",
      shop: "Shop No. 11",
      role: "Sourcing Coordination",
      address: workshopAddress,
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(workshopAddress)}`,
    },
  ] as LocationItem[],
  profileLinks: [
    {
      label: "Facebook",
      url: "https://www.facebook.com/effortsengg/",
    },
    ...(linkedInUrl
      ? [{ label: "LinkedIn", url: linkedInUrl }]
      : []),
    ...(googleBusinessUrl
      ? [{ label: "Google Business Profile", url: googleBusinessUrl }]
      : []),
    ...marketplaceLinks,
  ] as ProfileLink[],
  exportDestinationCount: 29,
};

// ---------------------------------------------------------------------------
// 2b. LEGAL, TAX & COMMERCIAL POLICY DETAILS (CONFIGURABLE VIA ENV)
// ---------------------------------------------------------------------------
export const LEGAL_DETAILS: LegalDetails = {
  legalEntityName:
    (process.env.NEXT_PUBLIC_LEGAL_ENTITY_NAME || "").trim() ||
    "Efforts Engineers",
  gstin:
    (process.env.NEXT_PUBLIC_GSTIN || "").trim() ||
    "27AAAFE3616N1ZD",
  lastUpdated:
    (process.env.NEXT_PUBLIC_LEGAL_LAST_UPDATED || "").trim() ||
    "December 2026",
  cancellationPolicy:
    (process.env.NEXT_PUBLIC_CANCELLATION_POLICY || "").trim() ||
    "Orders cannot be cancelled once confirmed and processed by Efforts Engineers. Specially sourced, customized, or made-to-order components are non-cancellable once procurement or manufacturing has commenced. Any cancellation request before order confirmation is subject to approval by Efforts Engineers.",
  returnPolicy:
    (process.env.NEXT_PUBLIC_RETURN_POLICY || "").trim() ||
    "Returns or replacements will be considered only for verified manufacturing defects, products damaged during transit, or incorrectly supplied parts. Customers must report visible damage or incorrect supply in writing within 7 calendar days of delivery, providing the invoice reference, product details, and supporting photographs. Manufacturing defect claims will be reviewed according to applicable warranty terms. All returns require prior written authorization and are subject to inspection and verification. Products damaged due to improper installation, misuse, or unauthorized modifications are not eligible for return, except where required by applicable law.",
  refundPolicy:
    (process.env.NEXT_PUBLIC_REFUND_POLICY || "").trim() ||
    "Approved returns or verified defective-part claims will be settled through product replacement, credit note, or refund, as appropriate. Approved refunds or credits will be processed within 15 business days following successful inspection and claim approval. Freight, customs duties, and handling charges are generally non-refundable unless otherwise agreed in writing or required by applicable law.",
};

// ---------------------------------------------------------------------------
// 3. TOP ANNOUNCEMENT BAR
// ---------------------------------------------------------------------------
export const TOP_BAR_CONFIG = {
  announcement: "Industrial compressor parts sourcing and coordination",
  phone: CONTACT_DETAILS.phone,
  phoneRaw: CONTACT_DETAILS.phoneRaw,
  email: CONTACT_DETAILS.primaryEmail,
};

// ---------------------------------------------------------------------------
// 4. NAVIGATION ITEMS & LABELS
// ---------------------------------------------------------------------------
export const NAV_ITEMS: NavItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/",
  },
  {
    id: "solutions",
    label: "Solutions & Spares",
    dropdown: [
      {
        title: "Products & Catalog",
        href: "/products",
        desc: "Ammonia, Freon, Air & Gas compressor spares",
        icon: "box",
      },
      {
        title: "Compressor Services & Coordination",
        href: "/services",
        desc: "Service coordination through external partners",
        icon: "settings",
      },
      {
        title: "Custom Sourcing",
        href: "/productsourcing",
        desc: "Hard-to-find spares & reverse engineering",
        icon: "search",
      },
    ],
  },
  {
    id: "global-reach",
    label: "Global Reach",
    href: "/global-reach",
  },
  {
    id: "company",
    label: "Company & Support",
    dropdown: [
      {
        title: "About Us",
        href: "/about",
        desc: `${BRAND_INFO.yearsInBusinessText} · Compressor-parts sourcing`,
        icon: "building",
      },
      {
        title: "Warranty & FAQ",
        href: "/warranty",
        desc: "Order-specific warranty terms & claim enquiries",
        icon: "shield",
      },
      {
        title: "Contact Us",
        href: "/contact",
        desc: "Direct RFQs, sourcing coordination & contact details",
        icon: "phone",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// 5. BRANDS LIST (SHARED BETWEEN CATALOG FILTER & FOOTER)
// ---------------------------------------------------------------------------
export const CATALOG_BRANDS: BrandItem[] = [
  { name: "Carrier", label: "Carrier" },
  { name: "Grasso", label: "Grasso" },
  { name: "Kirloskar", label: "Kirloskar" },
  { name: "Mycom", label: "Mycom" },
  { name: "Sabroe", label: "Sabroe" },
  { name: "Vilter", label: "Vilter" },
];

export const OTHER_SOURCED_BRANDS: BrandItem[] = [
  { name: "Bitzer", label: "Bitzer" },
  { name: "Bock", label: "Bock" },
  { name: "Daikin", label: "Daikin" },
  { name: "York", label: "York" },
  { name: "Copeland", label: "Copeland" },
  { name: "Trane", label: "Trane" },
  { name: "Ingersoll Rand", label: "Ingersoll Rand" },
  { name: "Atlas Copco", label: "Atlas Copco" },
  { name: "CPT", label: "CPT" },
  { name: "Accel Sabroe", label: "Accel Sabroe" },
  { name: "Voltas", label: "Voltas" },
];

export const ALL_BRANDS: BrandItem[] = [
  ...CATALOG_BRANDS,
  ...OTHER_SOURCED_BRANDS,
].sort((left, right) => left.name.localeCompare(right.name));

export const ENQUIRY_BRANDS: BrandItem[] = [
  ...ALL_BRANDS,
  { name: "Other", label: "Other Make" },
];

// ---------------------------------------------------------------------------
// 6. FOOTER QUICK LINKS
// ---------------------------------------------------------------------------
export const FOOTER_QUICK_LINKS = [
  { href: "/products", label: "Product Catalog" },
  { href: "/services", label: "Compressor Services & Coordination" },
  { href: "/global-reach", label: "Global Reach & Logistics" },
  { href: "/global-reach#certificates", label: "Request Order Documentation" },
  { href: "/warranty", label: "Warranty Terms & Support" },
  { href: "/about", label: "Company Story & Timeline" },
  { href: "/client/dashboard", label: "Customer Portal & Order Tracking" },
  { href: "/contact", label: "Inquiry & RFQ Desk" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
];

// ---------------------------------------------------------------------------
// 7. GLOBAL REACH & EXPORT LOGISTICS CONFIGURATION
// ---------------------------------------------------------------------------
const DEFAULT_TRANSIT_LABEL = "Air & Sea — route and schedule checked";

export const EXPORT_DESTINATIONS: ExportDestination[] = [
  { region: "Middle East & Gulf", countries: "UAE, Saudi Arabia, Oman, Qatar, Kuwait, Bahrain", transit: DEFAULT_TRANSIT_LABEL },
  { region: "Southeast Asia", countries: "Singapore, Malaysia, Indonesia, Vietnam, Thailand, Philippines", transit: DEFAULT_TRANSIT_LABEL },
  { region: "Africa", countries: "Nigeria, Kenya, South Africa, Egypt, Ghana, Tanzania", transit: DEFAULT_TRANSIT_LABEL },
  { region: "Europe", countries: "Germany, Netherlands, UK, Greece, Italy, Poland", transit: DEFAULT_TRANSIT_LABEL },
  { region: "Americas", countries: "USA, Canada, Brazil, Mexico, Chile", transit: DEFAULT_TRANSIT_LABEL },
];

export const EXPORT_CERTIFICATES: ExportCertificate[] = [
  {
    id: "SUPPLIER-QUALITY",
    title: "Supplier Quality Documentation",
    category: "Supplier Documentation",
    issuer: "Relevant supplier, where available",
    validity: "Availability and scope vary by supplier",
    description: "Quality-system documents may be requested for review. Certification status applies to the named supplier only and does not imply that Efforts Engineers is certified.",
  },
  {
    id: "MATERIAL-INSPECTION",
    title: "Material & Inspection Records",
    category: "Product Documentation",
    issuer: "Relevant supplier or testing provider, where applicable",
    validity: "Availability depends on the product and accepted order terms",
    description: "Material, dimensional, or test records can be discussed for a specific part. Any applicable documentation must be confirmed before ordering.",
  },
  {
    id: "WARRANTY-TERMS",
    title: "Product Warranty Terms",
    category: "Order Documentation",
    issuer: "As stated in the accepted quotation or order",
    validity: "Product- and order-specific",
    description: "Warranty coverage, period, eligibility, and remedies apply only when stated in the accepted quotation or order documents.",
  },
  {
    id: "SHIPPING-DOCUMENTS",
    title: "Shipping & Packaging Documents",
    category: "Export Documentation",
    issuer: "Prepared as applicable to the order and destination",
    validity: "Confirmed per shipment",
    description: "Required shipping and packaging records vary by destination and shipment. Packaging options and applicable documents are confirmed for each order.",
  },
];

export const PACKAGING_STANDARDS: PackagingStandard[] = [
  {
    icon: "🛡️",
    title: "Corrosion Protection",
    description: "Protective coatings may be specified for suitable machined surfaces.",
  },
  {
    icon: "📦",
    title: "VCI Packaging",
    description: "Available when appropriate and stated in the shipment arrangements.",
  },
  {
    icon: "🌲",
    title: "ISPM-15 Wood Packaging",
    description: "Where required, treated by an approved method stated on the applicable certificate. Crating options are confirmed per shipment.",
  },
];

export const CUSTOMS_DOCUMENTS: string[] = [
  "Commercial Invoice with Harmonized System (HS) Codes",
  "Certificate of Origin, where applicable",
  "Packing List with Gross/Net Weights & Dimensions",
  "Material or dimensional inspection records, where available and agreed",
];

export const EXPORT_STATS: ExportStat[] = [
  {
    value: CONTACT_DETAILS.exportDestinationCount,
    label: "Potential Destination Countries",
  },
  {
    value: "Per Shipment",
    label: "Packaging arrangements confirmed",
  },
  {
    value: "Per Destination",
    label: "Transit estimate checked",
  },
  {
    value: "On Request",
    label: "Supplier documents checked for availability",
  },
];

export const EXPORT_LOGISTICS: ExportLogistics = {
  hubOrigin: "Based in Pune with access to Mumbai air cargo and Nhava Sheva (JNPT) port routes. Dispatch schedules and transit depend on confirmed availability, carriers, customs, and destination.",
  transitDisclaimer: "Dispatch schedules and transit estimates depend on order processing, carrier schedules, customs clearance, and destination.",
};

export const GLOBAL_REACH_CONFIG: GlobalReachConfig = {
  destinations: EXPORT_DESTINATIONS,
  certificates: EXPORT_CERTIFICATES,
  packagingStandards: PACKAGING_STANDARDS,
  customsDocuments: CUSTOMS_DOCUMENTS,
  stats: EXPORT_STATS,
  logistics: EXPORT_LOGISTICS,
};

// ---------------------------------------------------------------------------
// 8. UNIFIED SITE CONFIG EXPORT
// ---------------------------------------------------------------------------
export const siteConfig = {
  ...BRAND_INFO,
  ...CONTACT_DETAILS,
  legal: LEGAL_DETAILS,
  topBar: TOP_BAR_CONFIG,
  navItems: NAV_ITEMS,
  catalogBrands: CATALOG_BRANDS,
  otherSourcedBrands: OTHER_SOURCED_BRANDS,
  brands: ALL_BRANDS,
  enquiryBrands: ENQUIRY_BRANDS,
  quickLinks: FOOTER_QUICK_LINKS,
  exportDestinations: EXPORT_DESTINATIONS,
  exportCertificates: EXPORT_CERTIFICATES,
  packagingStandards: PACKAGING_STANDARDS,
  customsDocuments: CUSTOMS_DOCUMENTS,
  exportStats: EXPORT_STATS,
  exportLogistics: EXPORT_LOGISTICS,
  globalReach: GLOBAL_REACH_CONFIG,
};

export default siteConfig;
