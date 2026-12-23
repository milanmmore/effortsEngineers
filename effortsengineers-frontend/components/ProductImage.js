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
  "piston assembly": "/images/piston-assembly.jpg",
  "piston ring set": "/images/piston-ring-set.jpg",
  "connecting rod": "/images/connecting-rods.jpg",
  "gudgeon pin and bush": "/images/liners-bushes.jpg",
  "crankshaft": "/images/compressor-parts.jpg",
  "suction valve plate": "/images/piston-rings.jpg",
  "discharge valve assembly": "/images/discharge-valve.jpg",
  "valve spring and cage": "/images/piston-rings.jpg",
  "cylinder head cover": "/images/compressor-parts.jpg",
  "gasket and overhaul kit": "/images/gaskets.jpg",
  "shaft seal": "/images/shaft-seal.jpg",
  "oil pump assembly": "/images/oil-pump.jpg",
  "oil filter and strainer": "/images/oil-filters.jpg",
  "unloader and capacity control": "/images/compressor-parts.jpg",
  "safety head and relief valve": "/images/relief-valve.jpg",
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
    <>
      <img
        src={effectiveSrc}
        alt={isRepresentative
          ? `Representative ${category || label || "compressor spare"} image, not product-specific`
          : alt || `${label || "Compressor spare"} photo`}
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
      />
      {isRepresentative && (
        <span className="representative-photo-label">Representative image</span>
      )}
    </>
  );
}
