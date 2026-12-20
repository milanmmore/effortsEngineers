const http = require("node:http");
const { URL } = require("node:url");

const brands = ["Grasso", "Sabroe", "Kirloskar", "Vilter", "Mycom", "Carrier"];
const categories = ["Cylinder Liner", "Piston Ring Set"];
const products = Array.from({ length: 496 }, (_, index) => {
  const id = index + 1;
  const brand = brands[index % brands.length];
  const category = categories[index % categories.length];
  return {
    id,
    name: `QA Compressor Part ${String(id).padStart(2, "0")}`,
    description: `Playwright catalog fixture ${id}`,
    price: 100 + id,
    brand,
    category,
    series: `${brand} QA Series`,
    part_number: `QA-${String(id).padStart(4, "0")}`,
    compatible_models: "QA 100, QA 200",
    material_size: null,
    image_url: null,
    stock_status: "Availability on request",
    stock_quantity: 0,
  };
});

const sendJson = (response, status, body) => {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "http://127.0.0.1:3000",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  });
  response.end(JSON.stringify(body));
};

const server = http.createServer(async (request, response) => {
  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "http://127.0.0.1:3000",
      "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    });
    response.end();
    return;
  }

  const url = new URL(request.url, "http://127.0.0.1:5000");
  if (url.pathname === "/api/health") {
    sendJson(response, 200, { status: "ok" });
    return;
  }
  if (url.pathname === "/api/catalog/filters") {
    sendJson(response, 200, { brands, categories });
    return;
  }
  if (url.pathname === "/api/catalog/ranges") {
    sendJson(response, 200, brands.map((brand) => ({
      brand,
      series: `${brand} QA Series`,
      compatible_models: "QA 100, QA 200",
    })));
    return;
  }
  if (url.pathname === "/api/catalog" && request.method === "GET") {
    const brand = url.searchParams.get("brand");
    const category = url.searchParams.get("category");
    const search = (url.searchParams.get("q") || "").toLowerCase();
    const page = Number(url.searchParams.get("page") || 1);
    const filtered = products.filter((product) =>
      (!brand || product.brand === brand) &&
      (!category || product.category === category) &&
      (!search || `${product.name} ${product.brand} ${product.series} ${product.category} ${product.part_number}`.toLowerCase().includes(search))
    );
    const pageSize = 24;
    const start = (page - 1) * pageSize;
    sendJson(response, 200, {
      products: filtered.slice(start, start + pageSize),
      page,
      pageSize,
      total: filtered.length,
      totalPages: Math.ceil(filtered.length / pageSize),
    });
    return;
  }
  if (
    url.pathname.startsWith("/api/catalog/") &&
    request.method === "GET"
  ) {
    const id = Number(url.pathname.split("/").at(-1));
    const product = products.find((item) => item.id === id);
    if (product) {
      sendJson(response, 200, product);
    } else {
      sendJson(response, 404, { message: "Product not found." });
    }
    return;
  }
  if (url.pathname === "/api/client/quotation" && request.method === "POST") {
    let body = "";
    for await (const chunk of request) body += chunk;
    const payload = body ? JSON.parse(body) : {};
    sendJson(response, 201, {
      id: 1,
      quoteId: "EE-QT-PLAYWRIGHT",
      notification: { success: true },
      acceptedItemCount: Array.isArray(payload.items) ? payload.items.length : 0,
    });
    return;
  }

  sendJson(response, 404, { message: "Test API route not found." });
});

server.listen(5000, "127.0.0.1");
