import { NextResponse } from "next/server";
import legacyRedirects from "./config/legacyRedirects";

const redirectsBySource = new Map(
  legacyRedirects.map(({ source, destination }) => [source, destination])
);

export function proxy(request) {
  const destination = redirectsBySource.get(request.nextUrl.pathname);
  if (!destination) return NextResponse.next();

  return NextResponse.redirect(new URL(destination, request.url), 301);
}

export const config = {
  matcher: [
    "/index.html",
    "/about.html",
    "/About.html",
    "/contact.html",
    "/products.html",
    "/productsourcing.html",
    "/global-reach.html",
    "/services.html",
    "/warranty.html",
    "/admin/dashboard.html",
    "/admin/forecasting.html",
    "/admin/inventory.html",
    "/admin/orders.html",
    "/admin/quotations.html",
    "/auth/login.html",
    "/auth/register.html",
    "/client/catalog.html",
    "/client/dashboard.html",
    "/client/orders.html",
    "/client/quotation.html",
  ],
};
