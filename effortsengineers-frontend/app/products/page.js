import ProductsClient from "./ProductsClient";
import BrandRangesSection from "@/components/BrandRangesSection";
import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { createApiUrl } from "@/lib/apiBaseUrl";
import SITE_CONFIG from "@/config/site";
import { getServerBrandRanges } from "@/lib/serverBrandRanges";
import { getProductCardTitle } from "@/lib/catalogProducts";

export const dynamic = "force-dynamic";

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const requestedPage = Number(params?.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 1 ? requestedPage : 1;
  const hasFilters = Boolean(params?.brand || params?.category || params?.q);
  const canonicalPath = page > 1 && !hasFilters ? `/products?page=${page}` : "/products";
  const title = page > 1
    ? `Compressor Spares Catalog – Page ${page} | Efforts Engineers`
    : "Industrial Compressor Spare Parts Catalog | Efforts Engineers";
  const description = page > 1
    ? `Browse page ${page} of our replacement compressor spare parts catalog by brand, model series, and category. Request a quote for pricing and stock.`
    : "Browse replacement compressor spare parts by brand, model series, and category. Request a quote for compatibility, availability, and pricing.";
  const canonical = new URL(canonicalPath, SITE_ORIGIN).toString();
  const socialImage = new URL("/images/hero-industrial.jpg", SITE_ORIGIN).toString();

  const robots = !IS_INDEXING_ENABLED
    ? { index: false, follow: false }
    : hasFilters
      ? { index: false, follow: true }
      : { index: true, follow: true };

  return {
    title,
    description,
    alternates: { canonical },
    robots,
    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: "Efforts Engineers",
      images: [
        {
          url: socialImage,
          alt: "Industrial compressor spare parts",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [socialImage],
    },
  };
}

async function fetchJson(url) {
  const response = await fetch(url, { cache: "no-store", redirect: "error" });
  if (!response.ok) {
    throw new Error(`Catalog API returned ${response.status}.`);
  }
  return response.json();
}

export default async function ProductsPage({ searchParams }) {
  const params = await searchParams;
  const requestedBrand = params?.brand;
  const requestedCategory = typeof params?.category === "string" ? params.category.slice(0, 100) : "";
  const requestedPage = Number(params?.page);
  const initialPage = Number.isSafeInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const initialBrand = (
    typeof requestedBrand === "string" &&
    SITE_CONFIG.brands.find(({ name }) => name.toLowerCase() === requestedBrand.trim().toLowerCase())?.name
  ) || "All";
  const initialCategory = requestedCategory || "All";
  const initialQuery = typeof params?.q === "string" ? params.q.slice(0, 120) : "";
  const catalogUrl = createApiUrl("catalog");
  catalogUrl.searchParams.set("page", String(initialPage));
  if (initialBrand !== "All") catalogUrl.searchParams.set("brand", initialBrand);
  if (initialCategory !== "All") catalogUrl.searchParams.set("category", initialCategory);
  if (initialQuery) catalogUrl.searchParams.set("q", initialQuery);

  const [[catalogOutcome, filtersOutcome], brandRangesResult] = await Promise.all([
    Promise.allSettled([
      fetchJson(catalogUrl.toString()),
      fetchJson(createApiUrl("catalog", "filters")),
    ]),
    getServerBrandRanges(),
  ]);
  const initialCatalog = catalogOutcome.status === "fulfilled" ? catalogOutcome.value : null;
  const initialFilters = filtersOutcome.status === "fulfilled" ? filtersOutcome.value : null;
  const initialError = catalogOutcome.status === "rejected"
    ? "The catalog is temporarily unavailable. Please retry loading products."
    : "";
  const initialFilterWarning = filtersOutcome.status === "rejected"
    ? "Brand and category filters could not be loaded."
    : "";

  if (catalogOutcome.status === "rejected") {
    console.error("Failed to render initial product catalog:", catalogOutcome.reason);
  }
  if (filtersOutcome.status === "rejected") {
    console.error("Failed to render product catalog filters:", filtersOutcome.reason);
  }

  const listedProducts = initialCatalog?.products || [];
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Industrial Compressor Spare Parts Catalog",
    description:
      "Browse replacement compressor spare parts organised by brand, series, and component category.",
    url: new URL(
      initialPage === 1 ? "/products" : `/products?page=${initialPage}`,
      SITE_ORIGIN
    ).toString(),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: listedProducts.length
        ? listedProducts.map((product, index) => ({
          "@type": "ListItem",
          position: ((initialCatalog?.page || 1) - 1) * (initialCatalog?.pageSize || listedProducts.length) + index + 1,
          item: {
            "@type": "Product",
            url: new URL(`/products/${product.id}`, SITE_ORIGIN).toString(),
            name: getProductCardTitle(product),
            description: product.description || undefined,
            category: product.category || undefined,
            brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
            mpn: product.part_number || undefined,
            image: product.image_url && !/\/components\.jpeg(?:[?#]|$)/i.test(product.image_url)
              ? product.image_url
              : undefined,
          },
        }))
        : [],
    },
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
    ],
  };
  const breadcrumbDataJson = JSON.stringify(breadcrumbData).replace(/</g, "\\u003c");

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbDataJson }} />
      <ProductsClient
        initialCatalog={initialCatalog}
        initialBrands={initialFilters?.brands || []}
        initialCategories={initialFilters?.categories || []}
        initialBrand={initialBrand}
        initialCategory={initialCategory}
        initialQuery={initialQuery}
        initialError={initialError}
        initialFilterWarning={initialFilterWarning}
      />
      <BrandRangesSection
        id="catalog-model-guide-title"
        eyebrow="Compressor Compatibility Guide"
        title={<><b>Browse Parts</b> by Brand and Model Family</>}
        description="Model series and compatible models are shown from catalog listings. Compatibility, specifications, availability, and pricing are confirmed for each enquiry."
        brandRanges={brandRangesResult.brandRanges}
        sourcedBrandRanges={brandRangesResult.sourcedBrandRanges}
        loadError={brandRangesResult.loadError}
      />
    </>
  );
}
