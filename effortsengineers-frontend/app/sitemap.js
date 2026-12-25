import { IS_INDEXING_ENABLED, SITE_ORIGIN } from "@/config/siteOrigin";
import { createApiUrl } from "@/lib/apiBaseUrl";

export const dynamic = "force-dynamic";

const STATIC_LAST_MODIFIED = new Date("2026-12-24");

const publicPaths = [
  "/",
  "/about",
  "/contact",
  "/products",
  "/global-reach",
  "/productsourcing",
  "/services",
  "/warranty",
  "/privacy",
  "/terms",
];

async function fetchCatalogPage(page) {
  const url = createApiUrl("catalog");
  url.searchParams.set("page", String(page));
  const response = await fetch(url, { next: { revalidate: 3600 }, redirect: "error" });
  if (!response.ok) {
    throw new Error(`Catalog API returned ${response.status} while generating sitemap.`);
  }
  const data = await response.json();
  if (!Array.isArray(data.products) || !Number.isInteger(data.totalPages)) {
    throw new Error("Catalog API returned invalid pagination data while generating sitemap.");
  }
  return data;
}

function getProductLastModified(product) {
  const timestamp = product.updated_at || product.created_at;
  if (!timestamp) return undefined;

  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

export default async function sitemap() {
  if (!IS_INDEXING_ENABLED) return [];

  let latestProductLastModified;
  const productEntries = [];
  try {
    const firstPage = await fetchCatalogPage(1);
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(firstPage.totalPages - 1, 0) }, (_, index) =>
        fetchCatalogPage(index + 2)
      )
    );
    const products = [firstPage, ...remainingPages]
      .flatMap(({ products: pageProducts }) => pageProducts);
    for (const product of products) {
      const lastModified = getProductLastModified(product);
      if (lastModified && (!latestProductLastModified || lastModified > latestProductLastModified)) {
        latestProductLastModified = lastModified;
      }
      productEntries.push({
        url: new URL(`/products/${product.id}`, SITE_ORIGIN).toString(),
        ...(lastModified && { lastModified }),
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch (error) {
    console.error("Catalog unavailable while building sitemap; serving public static routes only:", error);
  }

  const paths = publicPaths.map((path) => ({
    url: new URL(path, SITE_ORIGIN).toString(),
    lastModified: path === "/products" && latestProductLastModified
      ? latestProductLastModified
      : STATIC_LAST_MODIFIED,
    changeFrequency: path === "/products" ? "daily" : "monthly",
    priority: path === "/" ? 1 : path === "/products" ? 0.9 : 0.7,
  }));

  paths.push(...productEntries);

  return paths;
}
