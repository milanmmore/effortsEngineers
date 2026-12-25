"use client";
import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { QuoteContext } from "@/context/QuoteContext";
import API from "@/lib/axiosClient";
import { buildCatalogPath, buildProductDetailHref, getProductCardTitle, normalizeCatalogProducts } from "@/lib/catalogProducts";
import { CONTACT_CONFIG } from "@/config/contactConfig";
import SITE_CONFIG from "@/config/site";
import EnquiryForm from "@/components/EnquiryForm";
import ProductImage from "@/components/ProductImage";

const ADDITIONAL_PRODUCT_CATEGORIES = [
  {
    name: "A.C. & Refrigeration Accessories",
    examples: "Solenoid valves, cutouts, safety valves, and gauges.",
  },
  {
    name: "Hardware Material",
    examples: "Bolts, nuts, hosepipes, and springs.",
  },
];

function getCatalogPageHref(page, brand, category, query, totalPages = page) {
  const targetPage = Math.min(Math.max(page, 1), totalPages);
  return buildCatalogPath({ page: targetPage, brand, category, q: query });
}

function getVisibleCatalogPages(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages]);
  for (let pageNumber = currentPage - 1; pageNumber <= currentPage + 1; pageNumber += 1) {
    if (pageNumber > 1 && pageNumber < totalPages) pages.add(pageNumber);
  }

  const orderedPages = [...pages].sort((left, right) => left - right);
  return orderedPages.flatMap((pageNumber, index) => {
    const previousPage = orderedPages[index - 1];
    return [
      ...(previousPage && pageNumber - previousPage > 1 ? ["ellipsis"] : []),
      pageNumber,
    ];
  });
}

function ProductsContent({
  initialCatalog,
  initialBrands = [],
  initialCategories = [],
  initialBrand = "All",
  initialCategory = "All",
  initialQuery = "",
  initialError = "",
  initialFilterWarning = "",
}) {
  const { addItem, setIsDrawerOpen } = useContext(QuoteContext);

  const [products, setProducts] = useState(
    normalizeCatalogProducts(initialCatalog?.products || [])
  );
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [brands, setBrands] = useState(initialBrands);
  const [categories, setCategories] = useState(initialCategories);
  const [page, setPage] = useState(initialCatalog?.page || 1);
  const [total, setTotal] = useState(initialCatalog?.total || 0);
  const [totalPages, setTotalPages] = useState(initialCatalog?.totalPages || 0);
  const [isLoading, setIsLoading] = useState(!initialCatalog && !initialError);
  const [loadError, setLoadError] = useState(initialError);
  const [filterWarning, setFilterWarning] = useState(initialFilterWarning);
  const searchTimer = useRef(null);

  const loadProducts = useCallback(async (brand = "All", category = "All", nextPage = 1, query = "") => {
    setIsLoading(true);
    setLoadError("");
    try {
      const { data } = await API.get("/catalog", {
        timeout: 30000,
        params: {
          page: nextPage,
          ...(brand !== "All" && { brand }),
          ...(category !== "All" && { category }),
          ...(query.trim() && { q: query.trim() }),
        },
      });
      setProducts(normalizeCatalogProducts(data.products));
      setPage(data.page);
      setTotal(data.total);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error("Failed to load product catalog:", error);
      setLoadError(
        error.code === "ECONNABORTED"
          ? "The catalog request timed out. Check your connection and try again."
          : "Unable to load products. Check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => () => clearTimeout(searchTimer.current), []);

  useEffect(() => {
    if (initialCatalog || initialError) return;
    const requestedBrand = new URLSearchParams(window.location.search).get("brand");
    const brand = (
      typeof requestedBrand === "string" &&
      SITE_CONFIG.brands.find(({ name }) => name.toLowerCase() === requestedBrand.trim().toLowerCase())?.name
    ) || "All";
    const category = initialCategory;
    setSelectedBrand(brand);
    setSelectedCategory(category);
    const loadFiltersAndProducts = async () => {
      try {
        const { data } = await API.get("/catalog/filters");
        setBrands(data.brands);
        setCategories(data.categories);
        setFilterWarning("");
      } catch (error) {
        console.error("Failed to load catalog filters:", error);
        setFilterWarning("Brand and category filters could not be loaded.");
      }
      await loadProducts(brand, category);
    };
    loadFiltersAndProducts();
  }, [initialCatalog, initialError, initialCategory, loadProducts]);

  const brandsList = useMemo(
    () => ["All", ...new Set([
      ...SITE_CONFIG.brands.map(({ name }) => name),
      ...brands,
      ...(selectedBrand !== "All" ? [selectedBrand] : []),
    ])],
    [brands, selectedBrand]
  );
  const categoryList = useMemo(
    () => ["All", ...new Set(categories)],
    [categories]
  );

  const handleFiltersChange = (brand, category) => {
    clearTimeout(searchTimer.current);
    setSelectedBrand(brand);
    setSelectedCategory(category);
    setPage(1);
    const url = new URL(window.location.href);
    if (brand === "All") url.searchParams.delete("brand");
    else url.searchParams.set("brand", brand);
    window.history.replaceState({}, "", url);
    loadProducts(brand, category, 1, searchTerm);
  };

  const handleClearFilters = () => {
    clearTimeout(searchTimer.current);
    setSelectedBrand("All");
    setSelectedCategory("All");
    setSearchTerm("");
    setPage(1);
    const url = new URL(window.location.href);
    url.searchParams.delete("brand");
    url.searchParams.delete("category");
    url.searchParams.delete("q");
    window.history.replaceState({}, "", url);
    loadProducts("All", "All", 1, "");
  };

  const handleSearchChange = (event) => {
    const query = event.target.value;
    setSearchTerm(query);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(
      () => loadProducts(selectedBrand, selectedCategory, 1, query),
      300
    );
  };

  const unavailableBrands = (SITE_CONFIG.otherSourcedBrands || []).filter(
    ({ name }) => !brands.some((availableBrand) => availableBrand.toLowerCase() === name.toLowerCase())
  );
  return (
    <main className="section-shell catalog-section-shell">
      <div className="section-header">
        <span className="eyebrow">Replacement Spares Guide</span>
        <h1 className="section-title"><b>Compressor Spares</b> Catalog</h1>
        <p className="section-desc">
          Browse replacement components organised by compressor brand, series, and part category. Share your equipment nameplate or part reference with our engineering desk.
        </p>
        <div className="separator-line" />
      </div>

      <section aria-labelledby="additional-categories-title" style={{ marginBottom: "32px" }}>
        <h2 id="additional-categories-title" style={{ fontSize: "1.35rem", marginBottom: "16px" }}>
          Accessories & Hardware
        </h2>
        <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {ADDITIONAL_PRODUCT_CATEGORIES.map(({ name, examples }) => (
            <article key={name} className="why-card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem" }}>{name}</h3>
              <p style={{ margin: "0 0 14px" }}>{examples}</p>
              <Link className="btn btn-outline" href={`/contact?category=${encodeURIComponent(name)}`}>
                  Enquire about this category →
              </Link>
            </article>
          ))}
        </div>
      </section>

      <div className="catalog-toolbar">
        <div className="search-input-wrap">
          <input
            type="text"
            aria-label="Search replacement parts by brand, series, model, or component"
            placeholder="Search by brand, series, model, or component..."
            value={searchTerm}
            onChange={handleSearchChange}
          />
        </div>

        {filterWarning && <p role="status" style={{ color: "var(--text-muted)" }}>{filterWarning}</p>}

        <div className="filter-selects">
          <select
            aria-label="Filter by brand"
            value={brandsList.includes(selectedBrand) ? selectedBrand : "All"}
            onChange={(event) => handleFiltersChange(event.target.value, "All")}
          >
            {brandsList.map((brand) => (
              <option key={brand} value={brand}>Brand: {brand}</option>
            ))}
          </select>

          <select
            aria-label="Filter by category"
            value={categoryList.includes(selectedCategory) ? selectedCategory : "All"}
            onChange={(event) => handleFiltersChange(selectedBrand, event.target.value)}
          >
            {categoryList.map((category) => (
              <option key={category} value={category}>Category: {category}</option>
            ))}
          </select>

          <button onClick={() => setIsDrawerOpen(true)} className="btn btn-amber" style={{ padding: "8px 16px", fontSize: "0.85rem" }}>
            📋 Open Quote Builder
          </button>
          <button
            type="button"
            onClick={handleClearFilters}
            className="btn btn-outline"
            disabled={selectedBrand === "All" && selectedCategory === "All" && !searchTerm}
          >
            Clear filters
          </button>
        </div>
      </div>

      <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginBottom: "25px", fontSize: "0.85rem", alignItems: "center" }}>
        <span style={{ fontWeight: 700, color: "var(--navy)" }}>
          Product specifications and sourcing options are reviewed per requirement.
        </span>
        <span style={{ marginLeft: "auto", color: "var(--text-muted)", fontWeight: 600 }}>
          Showing {products.length} on this page of {total} matching products
        </span>
      </div>

      <h2 className="section-title" style={{ fontSize: "1.4rem", marginBottom: "18px" }}>Compressor Spare Parts</h2>

      {!isLoading && !loadError && selectedBrand === "All" && unavailableBrands.length > 0 && (
        <section aria-labelledby="enquire-about-make-title" style={{ marginBottom: "28px" }}>
          <h2 id="enquire-about-make-title" style={{ fontSize: "1.25rem" }}>Enquire About Other Makes</h2>
          <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))" }}>
            {unavailableBrands.map(({ name }) => (
              <article key={name} className="why-card" style={{ padding: "20px" }}>
                <h3 style={{ margin: "0 0 8px" }}>{name}</h3>
                <p style={{ margin: "0 0 12px" }}>No catalog items are currently listed for this make. Ask our team about a specific model or part.</p>
                <Link className="btn btn-outline" href={`/contact?brand=${encodeURIComponent(name)}`}>
                  Enquire about {name}
                </Link>
              </article>
            ))}
          </div>
        </section>
      )}

      {isLoading ? (
        <p role="status" style={{ textAlign: "center", padding: "40px" }}>Loading products...</p>
      ) : loadError ? (
        <div role="alert" style={{ textAlign: "center", padding: "40px" }}>
          <p>{loadError}</p>
          <button type="button" className="btn btn-primary" onClick={() => loadProducts(selectedBrand, selectedCategory, page, searchTerm)}>
            Retry loading catalog
          </button>
        </div>
      ) : products.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", background: "white", borderRadius: "12px", border: "1px solid var(--line)" }}>
          <h3>{selectedBrand !== "All" ? `No listed products found for ${selectedBrand}.` : "No matching spare parts found."}</h3>
          <p style={{ color: "var(--text-muted)", maxWidth: "500px", margin: "10px auto 20px" }}>
            Our team can source a wide range of components that may not all be listed online. Send your compressor drawing or sample reference for assistance.
          </p>
          <Link
            href={`/contact?${new URLSearchParams({
              ...(selectedBrand !== "All" && { brand: selectedBrand }),
              ...(selectedCategory !== "All" && { category: selectedCategory }),
              ...(searchTerm && { search: searchTerm }),
            }).toString()}`}
            className="btn btn-primary"
          >
            {selectedBrand !== "All" ? `Enquire about ${selectedBrand}` : "Submit Custom Part Requirement"} →
          </Link>
        </div>
      ) : (
        <div className="catalog-grid">
          {products.map((item) => (
            <div key={item.id} className="product-card-modern">
              <div className="product-thumb">
                <ProductImage
                  src={item.image}
                  alt={item.alt_text || item.name}
                  label={item.category || getProductCardTitle(item)}
                  category={item.category}
                />
                {item.has_explicit_stock ? (
                  <span className={`badge badge-${item.stock_type} stock-floating-pill`}>
                    {item.stock_status}
                  </span>
                ) : (
                  <span className="badge badge-order stock-floating-pill">
                    Quote on Request
                  </span>
                )}
                {item.brand && <span className="brand-floating-tag">{item.brand}</span>}
              </div>
              <div className="product-info">
                {item.part_number && (
                  <span className="product-oem-no">PART NO: {item.part_number}</span>
                )}
                <h3>
                  <Link href={buildProductDetailHref(item.id, { brand: selectedBrand, category: selectedCategory, page, q: searchTerm })}>
                    {getProductCardTitle(item)}
                  </Link>
                </h3>
                {item.description && <p>{item.description}</p>}
                {(item.series || item.category || item.compatible_models || item.material_size) && (
                  <dl style={{ margin: "0 0 16px", fontSize: "0.85rem" }}>
                    {item.series && (
                      <div><dt style={{ display: "inline", fontWeight: 700 }}>Series: </dt><dd style={{ display: "inline", margin: 0 }}>{item.series}</dd></div>
                    )}
                    {item.category && (
                      <div><dt style={{ display: "inline", fontWeight: 700 }}>Category: </dt><dd style={{ display: "inline", margin: 0 }}>{item.category}</dd></div>
                    )}
                    {item.compatible_models && (
                      <div><dt style={{ display: "inline", fontWeight: 700 }}>Compatible models: </dt><dd style={{ display: "inline", margin: 0 }}>{item.compatible_models}</dd></div>
                    )}
                    {item.material_size && (
                      <div><dt style={{ display: "inline", fontWeight: 700 }}>Material / size: </dt><dd style={{ display: "inline", margin: 0 }}>{item.material_size}</dd></div>
                    )}
                  </dl>
                )}
                <div className="product-card-bottom">
                  <Link
                    href={buildProductDetailHref(item.id, { brand: selectedBrand, category: selectedCategory, page, q: searchTerm })}
                    className="btn btn-outline"
                    style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                    aria-label={`View details for ${getProductCardTitle(item)}${item.part_number ? `, part number ${item.part_number}` : ""}`}
                  >
                    View details
                  </Link>
                  <button
                    onClick={() => addItem(item)}
                    className="btn btn-primary"
                    style={{ padding: "8px 16px", fontSize: "0.85rem" }}
                  >
                    + Add to Quote
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && !loadError && totalPages > 1 && (
        <nav aria-label="Catalog pages" className="catalog-pagination">
          {page <= 1 ? (
            <span
              className="btn btn-outline"
              aria-disabled="true"
              style={{ opacity: 0.5, cursor: "not-allowed" }}
            >
              Previous
            </span>
          ) : (
            <a
              className="btn btn-outline"
              href={getCatalogPageHref(page - 1, selectedBrand, selectedCategory, searchTerm, totalPages)}
            >
              Previous
            </a>
          )}
          <div className="catalog-page-links" aria-label="Choose catalog page">
            {getVisibleCatalogPages(page, totalPages).map((catalogPage, index) => (
              catalogPage === "ellipsis" ? (
                <span key={`ellipsis-${index}`} aria-hidden="true">…</span>
              ) : (
                <a
                  key={catalogPage}
                  href={getCatalogPageHref(catalogPage, selectedBrand, selectedCategory, searchTerm, totalPages)}
                  aria-current={catalogPage === page ? "page" : undefined}
                  aria-label={`Catalog page ${catalogPage}`}
                >
                  {catalogPage}
                </a>
              )
            ))}
          </div>
          {page >= totalPages ? (
            <span
              className="btn btn-outline"
              aria-disabled="true"
              style={{ opacity: 0.5, cursor: "not-allowed" }}
            >
              Next
            </span>
          ) : (
            <a
              className="btn btn-outline"
              href={getCatalogPageHref(page + 1, selectedBrand, selectedCategory, searchTerm, totalPages)}
            >
              Next
            </a>
          )}
        </nav>
      )}

      <div style={{ marginTop: "60px", background: "var(--navy)", color: "white", borderRadius: "16px", padding: "40px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "20px" }}>
        <div>
          <h3 style={{ color: "white", marginBottom: "8px" }}>Looking For an Obsolete or Hard-To-Find Component?</h3>
          <p style={{ color: "#cbd5e1", margin: 0, fontSize: "0.95rem" }}>
            Share drawings, photographs, or worn-sample details for an enquiry. Feasibility, supplier or partner capability, and scope are confirmed before quotation.
          </p>
        </div>
        <Link href="/contact" className="btn btn-amber">
          Contact Our Sourcing Team →
        </Link>
      </div>
      <div style={{ marginTop: "60px" }}>
        <EnquiryForm
          source="Product catalog"
          title="Ask About a Compressor Spare Part"
          initialBrand={selectedBrand !== "All" ? selectedBrand : ""}
        />
      </div>
      <section aria-labelledby="shop-locations-title" style={{ marginTop: "60px" }}>
        <div className="section-header">
          <span className="eyebrow">Visit or Contact</span>
          <h2 id="shop-locations-title" className="section-title"><b>Pune</b> Locations</h2>
          <p className="section-desc">
            Our catalog is shared across locations. Contact us to confirm the right point of contact for your requirement.
          </p>
        </div>
        <div className="services-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          {CONTACT_CONFIG.locations.map((location) => (
            <article key={location.id} className="why-card" style={{ padding: "22px" }}>
              <h3 style={{ margin: "0 0 8px", fontSize: "1.05rem" }}>
                {location.shop} · {location.role}
              </h3>
              <p style={{ margin: 0 }}>
                {location.address}<br />
                <a href={location.mapUrl} target="_blank" rel="noreferrer">View on Google Maps</a>
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function ProductsClient(props) {
  return <ProductsContent {...props} />;
}
