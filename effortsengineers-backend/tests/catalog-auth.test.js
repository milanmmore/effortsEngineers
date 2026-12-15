// __tests__/catalog-auth.test.js
import { jest } from "@jest/globals";
import request from "supertest";
import * as dbModule from "../config/db.js";

// --- Mock JWT ---
jest.unstable_mockModule("../utils/jwt.js", () => ({
  signToken: jest.fn(() => "test-token"),
  verifyToken: jest.fn(),
}));

const jwtModule = await import("../utils/jwt.js");
const { default: app } = await import("../server.js");


beforeEach(() => {
  // JWT role mock
  jwtModule.verifyToken.mockImplementation((token) => {
    if (token === "admin-token") {
      return { id: 1, email: "admin@example.com", role: "admin" };
    }
    if (token === "user-token") {
      return { id: 2, email: "user@example.com", role: "user" };
    }
    throw new Error("Invalid token");
  });

  // DB insert mock
  jest.spyOn(dbModule.default, "query").mockImplementation(async (sql, params) => {
    if (sql.startsWith("INSERT INTO products")) {
      return {
        rows: [{
          id: 1,
          name: params[0],
          description: params[1],
          price: params[2],
          brand: params[3],
          category: params[4],
          oem_no: params[5],
          stock_quantity: params[6],
          image_url: params[7],
          stock_status: params[8],
          series: params[9],
          part_number: params[10],
          photo_id: params[11],
          created_at: new Date(),
        }],
      };
    }
    if (sql.startsWith("UPDATE products")) {
      return {
        rows: [{
          id: params[21],
          name: params[0],
          description: params[1],
          price: params[2],
          brand: params[3],
          category: params[4],
          oem_no: params[5],
          stock_quantity: params[6],
          image_url: params[7],
          stock_status: params[8],
          series: params[9],
          part_number: params[10],
          photo_id: params[11],
          created_at: new Date(),
        }],
      };
    }
    if (sql.includes("COUNT(*)")) {
      return { rows: [{ total: 1 }] };
    }
    if (sql.includes("SELECT DISTINCT brand, series, compatible_models")) {
      return {
        rows: [{ brand: "Grasso", series: "RC Series", compatible_models: "RC11" }],
      };
    }
    if (sql.includes("SELECT DISTINCT brand")) {
      return { rows: [{ brand: "Grasso" }] };
    }
    if (sql.includes("SELECT DISTINCT category")) {
      return { rows: [{ category: "Cylinder Liners" }] };
    }
    if (sql.includes("FROM products")) {
      const product = {
        id: 1,
        name: "Admin Product",
        description: "Test",
        price: 100,
        brand: "Grasso",
        category: "Cylinder Liners",
        oem_no: "GRA-RC11-042",
        stock_quantity: 18,
        stock_status: "In Stock",
        image_url: "/images/liners-bushes.jpg",
        series: "RC Series",
        part_number: "GRA-RC11-042",
        photo_id: "GRA-RC11-LIN-01",
        compatible_models: "RC11",
        material_size: "Cast iron",
        is_published: true,
        created_at: new Date(),
      };
      if (sql.includes("AS part_number")) {
        product.part_number = product.part_number || product.oem_no;
      }
      return {
        rows: [product],
      };
    }
    return { rows: [] };
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

afterAll(async () => {
  await dbModule.default.pool.end();
});

test("admin can create catalog item", async () => {
  const res = await request(app)
    .post("/api/catalog")
    .set("Authorization", "Bearer admin-token")
    .send({
      name: "Admin Product",
      description: "Test",
      price: 100,
      brand: "Grasso",
      category: "Cylinder Liners",
      oem_no: "GRA-RC11-042",
      stock_quantity: 18,
      image_url: "/images/liners-bushes.jpg",
      stock_status: "In Stock",
      series: "RC Series",
      part_number: "GRA-RC11-042",
      photo_id: "GRA-RC11-LIN-01",
    });

  expect(res.status).toBe(201);
  expect(res.body).toMatchObject({
    name: "Admin Product",
    brand: "Grasso",
    category: "Cylinder Liners",
    oem_no: "GRA-RC11-042",
    stock_quantity: 18,
    image_url: "/images/liners-bushes.jpg",
    stock_status: "In Stock",
    series: "RC Series",
    part_number: "GRA-RC11-042",
    photo_id: "GRA-RC11-LIN-01",
  });
});

test("catalog list and item endpoints return product details", async () => {
  const querySpy = jest.spyOn(dbModule.default, "query");
  const listResponse = await request(app).get("/api/catalog");
  const itemResponse = await request(app).get("/api/catalog/1");

  expect(listResponse.status).toBe(200);
  expect(itemResponse.status).toBe(200);
  expect(listResponse.body).toMatchObject({
    page: 1,
    pageSize: 24,
    total: 1,
    totalPages: 1,
  });
  for (const product of [listResponse.body.products[0], itemResponse.body]) {
    expect(product).toMatchObject({
      name: "Admin Product",
      brand: "Grasso",
      category: "Cylinder Liners",
      image_url: "/images/liners-bushes.jpg",
    });
    expect(product).not.toHaveProperty("oem_no");
    expect(product).not.toHaveProperty("stock_quantity");
    expect(product).not.toHaveProperty("photo_id");
  }
  const listCall = querySpy.mock.calls.find(([sql]) => sql.includes("LIMIT"));
  expect(listCall[0]).toMatch(/^SELECT id, name, description, brand, category, image_url, series, COALESCE\(NULLIF\(BTRIM\(part_number\)/i);
  expect(listCall[0]).toMatch(/ORDER BY\s+LOWER\(NULLIF\(BTRIM\(category\), ''\)\) ASC NULLS LAST,\s+LOWER\(NULLIF\(BTRIM\(series\), ''\)\) ASC NULLS LAST/i);
  expect(listCall[0]).not.toMatch(/stock_quantity|photo_status|photo_id|file_name|remarks|page_url/i);
});

test("public catalog ranges returns distinct published brand/model combinations", async () => {
  const querySpy = jest.spyOn(dbModule.default, "query");
  const res = await request(app).get("/api/catalog/ranges");

  expect(res.status).toBe(200);
  expect(res.body).toEqual([
    { brand: "Grasso", series: "RC Series", compatible_models: "RC11" },
  ]);
  expect(querySpy).toHaveBeenCalledWith(
    expect.stringMatching(/SELECT DISTINCT brand, series, compatible_models/),
  );
  expect(querySpy.mock.calls.at(-1)[0]).toMatch(/is_published = TRUE/);
});

test("catalog pagination is enabled by default and placeholder wording is removed", async () => {
  jest.spyOn(dbModule.default, "query").mockImplementation(async (sql) => {
    if (sql.includes("COUNT(*)")) return { rows: [{ total: 2 }] };
    if (sql.includes("FROM products")) {
      return {
        rows: [
          {
            id: 8,
            name: "Grasso V HP (sizes to add)",
            brand: "Grasso",
            category: "Cylinder Liner",
            part_number: "GRA-VHP-100",
            oem_no: "GRA-VHP-100",
            compatible_models: "V HP (other sizes to add), V 450",
            material_size: "Other sizes to add",
          },
          {
            id: 9,
            name: "Carrier 06E Cylinder Liner",
            brand: "Carrier",
            category: "Cylinder Liner",
            part_number: "CAR-06E-100",
            oem_no: "CAR-06E-100",
            compatible_models: "06E (sizes to add)",
            material_size: null,
          },
        ],
      };
    }
    return { rows: [] };
  });

  const res = await request(app).get("/api/catalog");

  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({ page: 1, pageSize: 24, total: 2, totalPages: 1 });
  expect(res.body.products[0]).toMatchObject({
    name: "Grasso V HP",
    part_number: "GRA-VHP-100",
    compatible_models: "V 450",
    material_size: "",
  });
  expect(res.body.products[1]).toMatchObject({
    compatible_models: "06E",
  });
  expect(JSON.stringify(res.body)).not.toMatch(/sizes to add/i);
});

test("retired GET /api/client/catalog requires auth and returns 410", async () => {
  const unauthRes = await request(app).get("/api/client/catalog");
  expect(unauthRes.status).toBe(401);

  const authRes = await request(app)
    .get("/api/client/catalog")
    .set("Authorization", "Bearer user-token");
  expect(authRes.status).toBe(410);
});

test("catalog brand filter is applied by the database query", async () => {
  const querySpy = jest.spyOn(dbModule.default, "query");
  const res = await request(app).get("/api/catalog?brand=Grasso");

  expect(res.status).toBe(200);
  const catalogCall = querySpy.mock.calls.find(([sql]) => sql.includes("LIMIT"));
  expect(catalogCall[0]).toMatch(/WHERE is_published = TRUE AND LOWER\(brand\) = LOWER\(\$1\)/);
  expect(catalogCall[0]).toMatch(/LIMIT \$2 OFFSET \$3/);
  expect(catalogCall[1]).toEqual(["Grasso", 24, 0]);
  expect(res.body).toMatchObject({ page: 1, pageSize: 24, total: 1, totalPages: 1 });
  expect(res.body.products).toHaveLength(1);
});

test("catalog search is applied before pagination by the database query", async () => {
  const querySpy = jest.spyOn(dbModule.default, "query");
  const res = await request(app).get("/api/catalog?q=RC11&page=1");

  expect(res.status).toBe(200);
  const catalogCall = querySpy.mock.calls.find(([sql]) => sql.includes("LIMIT"));
  expect(catalogCall[0]).toContain("compatible_models ILIKE $1");
  expect(catalogCall[0]).toMatch(/LIMIT \$2 OFFSET \$3/);
  expect(catalogCall[1]).toEqual(["%RC11%", 24, 0]);
  expect(res.body.products).toHaveLength(1);
});

test("catalog search rejects queries longer than 120 characters", async () => {
  const res = await request(app).get(`/api/catalog?q=${"x".repeat(121)}`);

  expect(res.status).toBe(400);
  expect(res.body.message || res.body.error?.message).toMatch(/120 characters or fewer/);
});

test("admin can update catalog product details", async () => {
  const res = await request(app)
    .put("/api/catalog/1")
    .set("Authorization", "Bearer admin-token")
    .send({
      name: "Updated Product",
      description: "Updated description",
      price: 125,
      brand: "Bitzer",
      category: "Piston Rings",
      oem_no: "BIT-4N-382",
      stock_quantity: 10,
      image_url: "/images/piston-rings.jpg",
      stock_status: "Low Stock",
      series: "4N Series",
      part_number: "BIT-4N-382",
      photo_id: "BIT-4N-PRG-02",
    });

  expect(res.status).toBe(200);
  expect(res.body).toMatchObject({
    name: "Updated Product",
    brand: "Bitzer",
    category: "Piston Rings",
    oem_no: "BIT-4N-382",
    stock_quantity: 10,
    image_url: "/images/piston-rings.jpg",
  });
});

test("non-admin forbidden from creating catalog item", async () => {
  const res = await request(app)
    .post("/api/catalog")
    .set("Authorization", "Bearer user-token")
    .send({ name: "User Product", description: "Test", price: 100 });

  expect(res.status).toBe(403);
});

test("unauthenticated catalog create is rejected", async () => {
  const res = await request(app)
    .post("/api/catalog")
    .send({ name: "NoAuth Product", description: "Test", price: 100 });

  expect(res.status).toBe(401);
});

test("admin partial update only changes supplied fields", async () => {
  const querySpy = jest.spyOn(dbModule.default, "query");
  const res = await request(app)
    .put("/api/catalog/1")
    .set("Authorization", "Bearer admin-token")
    .send({ price: 150 });

  expect(res.status).toBe(200);
  const updateCall = querySpy.mock.calls.find(([sql]) => sql.startsWith("UPDATE products"));
  expect(updateCall).toBeDefined();
  // name/description/price are wrapped in COALESCE so omissions preserve stored values
  expect(updateCall[0]).toMatch(/name = COALESCE\(\$1, name\)/);
  expect(updateCall[0]).toMatch(/price = COALESCE\(\$3, price\)/);
  expect(updateCall[1][0]).toBeUndefined();
  expect(updateCall[1][2]).toBe(150);
  expect(updateCall[1][21]).toBe("1");
});

test("admin update rejects invalid stock_quantity", async () => {
  const invalidValues = [-1, 1.5, "abc", "   "];

  for (const stock_quantity of invalidValues) {
    const res = await request(app)
      .put("/api/catalog/1")
      .set("Authorization", "Bearer admin-token")
      .send({ stock_quantity });

    expect(res.status).toBe(400);
    expect(res.body.error?.message || res.body.message).toMatch(/stock_quantity/);
  }
});

test("admin update returns 404 for unknown product", async () => {
  jest.spyOn(dbModule.default, "query").mockImplementation(async (sql) => {
    if (sql.startsWith("UPDATE products")) return { rows: [] };
    return { rows: [] };
  });

  const res = await request(app)
    .put("/api/catalog/99999")
    .set("Authorization", "Bearer admin-token")
    .send({ name: "Ghost Product" });

  expect(res.status).toBe(404);
});

test("malformed authorization header is rejected", async () => {
  const res = await request(app)
    .put("/api/catalog/1")
    .set("Authorization", "not-a-bearer-token")
    .send({ name: "Header Test" });

  expect(res.status).toBe(401);
  expect(res.body.error?.message || res.body.message).toMatch(/Malformed authorization header/);
});
