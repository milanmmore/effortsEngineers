const LEGACY_REDIRECTS = [
  ["/index.html", "/"],
  ["/about.html", "/about"],
  ["/About.html", "/about"],
  ["/contact.html", "/contact"],
  ["/products.html", "/products"],
  ["/productsourcing.html", "/productsourcing"],
  ["/global-reach.html", "/global-reach"],
  ["/services.html", "/services"],
  ["/warranty.html", "/warranty"],
  ["/admin/dashboard.html", "/admin/dashboard"],
  ["/admin/forecasting.html", "/admin/forecasting"],
  ["/admin/inventory.html", "/admin/inventory"],
  ["/admin/orders.html", "/admin/orders"],
  ["/admin/quotations.html", "/admin/quotations"],
  ["/auth/login.html", "/auth/login"],
  ["/auth/register.html", "/auth/register"],
  ["/client/catalog.html", "/client/catalog"],
  ["/client/dashboard.html", "/client/dashboard"],
  ["/client/orders.html", "/client/orders"],
  ["/client/quotation.html", "/client/quotation"],
];

module.exports = LEGACY_REDIRECTS.map(([source, destination]) => ({
  source,
  destination,
  permanent: true,
}));
