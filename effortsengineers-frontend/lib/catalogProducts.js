import { cleanRangeValue } from "@/lib/brandRanges";

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Title for catalog card links: includes the series alongside the part/category name
 * so repeated categories across series remain distinct link labels.
 */
export function getProductCardTitle(product) {
  const rawName = String(product?.name || "").trim();
  const brand = String(product?.brand || "").trim();
  const series = String(product?.series || "").trim();

  let partName = rawName;
  for (const prefix of [brand, series].filter(Boolean)) {
    partName = partName.replace(new RegExp(`^${escapeRegex(prefix)}\\s*[-–—:]\\s*`, "i"), "").trim();
  }
  if (series) {
    partName = partName.replace(new RegExp(`^${escapeRegex(series)}\\s+`, "i"), "").trim();
  }

  const label = partName || rawName;
  if (!series) return label;
  if (label.toLowerCase().includes(series.toLowerCase())) return label;
  return label ? `${series} - ${label}` : series;
}

export function buildCatalogQueryString({ brand = "", category = "", page = 1, q = "" } = {}) {
  const params = new URLSearchParams();
  const pageNumber = Number(page);
  if (Number.isInteger(pageNumber) && pageNumber > 1) {
    params.set("page", String(pageNumber));
  }
  const normalizedBrand = typeof brand === "string" ? brand.trim() : "";
  if (normalizedBrand && normalizedBrand.toLowerCase() !== "all") {
    params.set("brand", normalizedBrand);
  }
  const normalizedCategory = typeof category === "string" ? category.trim() : "";
  if (normalizedCategory && normalizedCategory.toLowerCase() !== "all") {
    params.set("category", normalizedCategory);
  }
  const normalizedQuery = typeof q === "string" ? q.trim() : "";
  if (normalizedQuery) {
    params.set("q", normalizedQuery);
  }
  return params.toString();
}

export function buildCatalogPath(filters = {}) {
  const search = buildCatalogQueryString(filters);
  return search ? `/products?${search}` : "/products";
}

export function buildProductDetailHref(id, filters = {}) {
  const search = buildCatalogQueryString(filters);
  return search ? `/products/${id}?${search}` : `/products/${id}`;
}

/**
 * Deduplicated title for product detail headings, metadata, and structured data.
 */
export function getProductDetailTitle(product) {
  const rawName = cleanRangeValue(String(product?.name || "")) || String(product?.name || "").trim();
  const brand = String(product?.brand || "").trim();
  if (!brand) return rawName;

  const brandPattern = new RegExp(`^${escapeRegex(brand)}\\b`, "i");
  const strippedBrandPrefix = rawName
    .replace(new RegExp(`^${escapeRegex(brand)}\\s*[-–—:]\\s*`, "i"), "")
    .trim();

  if (strippedBrandPrefix && brandPattern.test(strippedBrandPrefix)) {
    return strippedBrandPrefix;
  }

  return brandPattern.test(rawName) ? rawName : `${brand} ${rawName}`.trim();
}

export function normalizeCatalogProducts(data) {
  if (!Array.isArray(data)) {
    throw new Error("Catalog response was not a product list.");
  }

  return data.map((item) => {
    const stockQuantity = Number(item.stock_quantity);
    const hasStockQuantity = Number.isFinite(stockQuantity) && stockQuantity > 0;
    const stockStatus = item.stock_status?.trim() || (
      hasStockQuantity
        ? `${stockQuantity} ${stockQuantity === 1 ? "unit" : "units"} listed`
        : "Availability on request"
    );

    const partNumber = cleanRangeValue(item.part_number || item.oem_no || "");
    const hasPartNumber = partNumber &&
      !/^(?:part number not listed|not listed|n\/?a|tbd|to be confirmed)$/i.test(partNumber);

    return {
      id: item.id,
      name: cleanRangeValue(item.name || ""),
      brand: item.brand || "",
      category: cleanRangeValue(item.category || ""),
      part_number: hasPartNumber ? partNumber : "",
      series: cleanRangeValue(item.series || ""),
      compatible_models: cleanRangeValue(item.compatible_models || ""),
      material_size: cleanRangeValue(item.material_size || ""),
      description: cleanRangeValue(item.description || ""),
      image: item.image_url || "",
      alt_text: item.alt_text || "",
      stock_status: stockStatus,
      has_explicit_stock: hasStockQuantity || Boolean(item.stock_status && !/availability on request/i.test(item.stock_status)),
      stock_type: /in stock|available/i.test(stockStatus)
        ? "in-stock"
        : /low stock/i.test(stockStatus)
          ? "low-stock"
          : "order",
    };
  });
}
