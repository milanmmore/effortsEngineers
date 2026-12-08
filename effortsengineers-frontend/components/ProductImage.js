"use client";

import { useState } from "react";

function isGenericCatalogImage(src) {
  if (!src) return true;

  try {
    return new URL(src, "https://catalog.invalid").pathname
      .toLowerCase()
      .endsWith("/components.jpeg");
  } catch {
    return true;
  }
}

const CATEGORY_IMAGE_MAP = {
  "cylinder liner": "/images/liners-bushes.jpg",
  "main bearing and bush": "/images/liners-bushes.jpg",
  "gudgeon pin and bush": "/images/liners-bushes.jpg",
  "piston ring set": "/images/piston-rings.jpg",
  "connecting rod": "/images/connecting-rods.jpg",
  "gasket and overhaul kit": "/images/seals-kits.jpg",
  "shaft seal": "/images/seals-kits.jpg",
};

export function getRepresentativeCategoryImageUrl(category) {
  if (!category || typeof category !== "string") return "";
  const normalized = category.toLowerCase().trim();
  return CATEGORY_IMAGE_MAP[normalized] || "";
}

export default function ProductImage({ src, alt, label, category }) {
  const [failed, setFailed] = useState(false);

  const isRepresentative = !src || isGenericCatalogImage(src);
  const effectiveSrc = isRepresentative
    ? getRepresentativeCategoryImageUrl(category || label)
    : src;

  if (failed || !effectiveSrc) {
    return (
      <div className="product-photo-placeholder" role="img" aria-label={`${label} photo available on request`}>
        <span>Product photo on request</span>
        <strong>{label || "Compressor spare part"}</strong>
      </div>
    );
  }

  return (
    <img
      src={effectiveSrc}
      alt={isRepresentative
        ? `Representative ${category || label || "compressor spare"} image, not product-specific`
        : alt || `${label || "Compressor spare"} photo`}
      onError={() => setFailed(true)}
    />
  );
}
