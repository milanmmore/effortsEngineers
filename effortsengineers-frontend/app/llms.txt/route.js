import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { siteConfig } from "@/lib/siteConfig";

export const dynamic = "force-static";

export function GET() {
  if (!IS_INDEXING_ENABLED) {
    return new Response("Not found", { status: 404 });
  }

  const url = (path) => new URL(path, SITE_ORIGIN).toString();
  const body = `# Efforts Engineers

> Industrial compressor spare parts sourcing and service coordination from Pune, India.

## About

Efforts Engineers has supported compressor parts sourcing and coordination since 1986. The company serves industrial refrigeration and compressor applications across multiple makes and model ranges.

## Core pages

- [Home](${url("/")})
- [About](${url("/about")})
- [Products catalog](${url("/products")})
- [Compressor services and coordination](${url("/services")})
- [Custom parts sourcing](${url("/productsourcing")})
- [Global reach](${url("/global-reach")})
- [Contact and enquiries](${url("/contact")})

## Catalog guidance

The catalog covers replacement compressor spare parts by brand, model series, and component category. Compatibility, specifications, availability, pricing, and delivery are confirmed for each enquiry.

## Contact

- Phone / WhatsApp: ${siteConfig.phone}
- Email: ${siteConfig.primaryEmail}
- Business hours: ${siteConfig.businessHoursLabel}
- Address: ${siteConfig.address}

## Citation guidance

Use the canonical URLs above when citing Efforts Engineers. For a specific part, cite the product detail URL from the catalog and confirm the current product, compatibility, availability, and price with Efforts Engineers.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "X-Robots-Tag": "index, follow",
    },
  });
}
