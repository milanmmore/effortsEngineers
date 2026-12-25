import { cache } from "react";
import { notFound } from "next/navigation";
import { createApiUrl } from "@/lib/apiBaseUrl";
import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { buildCatalogPath, getProductDetailTitle } from "@/lib/catalogProducts";
import ProductDetailClient from "./ProductDetailClient";

export const dynamic = "force-dynamic";

const fetchProductById = cache(async (id) => {
  const response = await fetch(createApiUrl("catalog", id), { cache: "no-store", redirect: "error" });
  if (response.status === 404) return { status: 404, product: null };
  if (!response.ok) return { status: response.status, product: null };
  return { status: response.status, product: await response.json() };
});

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
    const { status, product } = await fetchProductById(id);
    if (status < 200 || status >= 300 || !product) {
      return {
        title: "Product details | Efforts Engineers",
        description: "Compressor spare-part details.",
        robots: { index: false, follow: false },
      };
    }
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

  let productResult;
  try {
    productResult = await fetchProductById(id);
  } catch (error) {
    console.error("Failed to load product details:", error);
    throw new Error("Unable to load product details.");
  }

  if (productResult.status === 404) notFound();
  if (productResult.status < 200 || productResult.status >= 300 || !productResult.product) {
    throw new Error(`Catalog API returned ${productResult.status} for product ${id}.`);
  }

  const product = productResult.product;
  const displayName = getProductDetailTitle(product);
  const productUrl = new URL(`/products/${id}`, SITE_ORIGIN).toString();
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    url: productUrl,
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
  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: new URL("/", SITE_ORIGIN).toString(),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Compressor Spare Parts Catalog",
        item: new URL("/products", SITE_ORIGIN).toString(),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: displayName,
        item: productUrl,
      },
    ],
  };
  const breadcrumbDataJson = JSON.stringify(breadcrumbData).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbDataJson }} />
      <ProductDetailClient product={product} backHref={backHref} />
    </>
  );
}
