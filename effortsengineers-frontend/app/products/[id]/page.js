import { notFound } from "next/navigation";
import { createApiUrl } from "@/lib/apiBaseUrl";
import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { buildCatalogPath, getProductDetailTitle } from "@/lib/catalogProducts";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) {
    return {
      title: "Product details | Efforts Engineers",
      description: "Compressor spare-part details.",
      robots: { index: false, follow: false },
    };
  }

  try {
    const response = await fetch(createApiUrl("catalog", id), { cache: "no-store", redirect: "error" });
    if (!response.ok) {
      return {
        title: "Product details | Efforts Engineers",
        description: "Compressor spare-part details.",
        robots: { index: false, follow: false },
      };
    }
    const product = await response.json();
    const displayName = getProductDetailTitle(product);
    const title = `${displayName} | Efforts Engineers`;
    const description = product.description ||
      `${displayName} compressor spare part. Review compatibility, specifications, and sourcing options.`;
    const canonical = new URL(`/products/${id}`, SITE_ORIGIN).toString();
    let socialImage;
    if (product.image_url && !/\/components\.jpeg(?:[?#]|$)/i.test(product.image_url)) {
      try {
        socialImage = new URL(product.image_url, SITE_ORIGIN).toString();
      } catch {
        console.warn(`Ignoring invalid social image URL for product ${id}.`);
      }
    }
    const defaultSocialImage = new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString();
    const ogImage = socialImage
      ? { url: socialImage, alt: displayName }
      : { url: defaultSocialImage, alt: "Industrial compressor spare parts" };
    return {
      title,
      description,
      robots: !IS_INDEXING_ENABLED
        ? { index: false, follow: false }
        : { index: true, follow: true },
      alternates: { canonical },
      openGraph: {
        type: "website",
        url: canonical,
        title,
        description,
        siteName: "Efforts Engineers",
        images: [ogImage],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [ogImage.url],
      },
    };
  } catch (error) {
    console.error("Failed to load product metadata:", error);
    return {
      title: "Product details | Efforts Engineers",
      description: "Compressor spare-part details.",
      robots: { index: false, follow: false },
    };
  }
}

export default async function ProductDetailPage({ params, searchParams }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const resolvedSearchParams = (await searchParams) || {};
  const backHref = buildCatalogPath({
    brand: typeof resolvedSearchParams.brand === "string" ? resolvedSearchParams.brand.slice(0, 100) : "",
    category: typeof resolvedSearchParams.category === "string" ? resolvedSearchParams.category.slice(0, 100) : "",
    page: Number(resolvedSearchParams.page),
    q: typeof resolvedSearchParams.q === "string" ? resolvedSearchParams.q.slice(0, 120) : "",
  });

  let response;
  try {
    response = await fetch(createApiUrl("catalog", id), { cache: "no-store", redirect: "error" });
  } catch (error) {
    console.error("Failed to load product details:", error);
    throw new Error("Unable to load product details.");
  }

  if (response.status === 404) notFound();
  if (!response.ok) {
    throw new Error(`Catalog API returned ${response.status} for product ${id}.`);
  }

  const product = await response.json();
  const displayName = getProductDetailTitle(product);
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    url: new URL(`/products/${id}`, SITE_ORIGIN).toString(),
    name: displayName,
    description: product.description || undefined,
    category: product.category || undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    mpn: product.part_number || undefined,
    image: product.image_url && !/\/components\.jpeg(?:[?#]|$)/i.test(product.image_url)
      ? product.image_url
      : undefined,
  };
  const structuredDataJson = JSON.stringify(structuredData).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
      <ProductDetailClient product={product} backHref={backHref} />
    </>
  );
}
