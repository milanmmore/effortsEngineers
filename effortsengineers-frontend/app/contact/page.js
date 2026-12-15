import ContactClient from "./ContactClient";

export const dynamic = "force-dynamic";

export default async function ContactPage({ searchParams }) {
  const params = await searchParams;
  const initialBrand = typeof params?.brand === "string" ? params.brand.slice(0, 100) : "";
  const initialCategory = typeof params?.category === "string" ? params.category.slice(0, 160) : "";
  const initialSearch = typeof params?.search === "string" ? params.search.slice(0, 160) : "";

  return (
    <ContactClient
      initialBrand={initialBrand}
      initialPartName={initialCategory || initialSearch}
    />
  );
}
