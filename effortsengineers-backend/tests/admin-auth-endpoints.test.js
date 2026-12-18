import { jest } from "@jest/globals";
import request from "supertest";
import * as dbModule from "../config/db.js";

jest.unstable_mockModule("../utils/jwt.js", () => ({
  signToken: jest.fn(() => "test-token"),
  verifyToken: jest.fn((token) => {
    if (token === "admin-token") return { id: 1, email: "admin@example.com", role: "admin" };
    if (token === "client-token") return { id: 2, email: "client@example.com", role: "client" };
    throw new Error("Invalid token");
  }),
}));

const { default: app } = await import("../server.js");

describe("Admin Quotations & Orders Auth & Inventory Route Consolidation", () => {
  beforeEach(() => {
    jest.spyOn(dbModule.default, "query").mockImplementation(async (sql, params = []) => {
      if (sql.includes("FROM quotations")) {
        return {
          rows: [
            { id: 1, client_id: 1, product_id: 1, quantity: 2, total: 1000, status: "pending" },
          ],
        };
      }
      if (sql.includes("FROM orders")) {
        return {
          rows: [
            { id: 1, customer_id: 1, product_id: 1, quantity: 2, status: "processing" },
          ],
        };
      }
      if (sql.includes("UPDATE inventory")) {
        return {
          rows: [
            { id: 1, product_id: 5, quantity: 20, updated_at: new Date().toISOString() },
          ],
        };
      }
      if (sql.includes("UPDATE orders")) {
        return { rows: [{ id: 1, status: params[1] || "processing", quantity: params[0] || 2 }] };
      }
      if (sql.includes("UPDATE inquiries")) {
        return { rows: [{ id: 1, rfq_number: "EE-RFQ-1", status: params[0] }] };
      }
      if (sql.includes("UPDATE warranty_claims")) {
        return { rows: [{ id: 2, claim_number: "EE-WC-1", status: params[0] }] };
      }
      if (sql.includes("FROM warranty_claims")) {
        return { rows: [{ id: 2, claim_number: "EE-WC-1", status: "new" }] };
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

  // 1. Quotations endpoint auth
  test("GET /api/quotation rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/quotation");
    expect(res.status).toBe(401);
  });

  test("GET /api/quotations rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/quotations");
    expect(res.status).toBe(401);
  });

  test("GET /api/quotations rejects non-admin users", async () => {
    const res = await request(app)
      .get("/api/quotations")
      .set("Authorization", "Bearer client-token");
    expect(res.status).toBe(403);
  });

  test("GET /api/quotations succeeds for admin users", async () => {
    const res = await request(app)
      .get("/api/quotations")
      .set("Authorization", "Bearer admin-token");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // 2. Orders endpoint auth
  test("GET /api/orders rejects unauthenticated requests", async () => {
    const res = await request(app).get("/api/orders");
    expect(res.status).toBe(401);
  });

  test("GET /api/orders rejects non-admin users", async () => {
    const res = await request(app)
      .get("/api/orders")
      .set("Authorization", "Bearer client-token");
    expect(res.status).toBe(403);
  });

  test("GET /api/orders/:id rejects a client trying another user's order URL", async () => {
    const res = await request(app)
      .get("/api/orders/98765")
      .set("Authorization", "Bearer client-token");
    expect(res.status).toBe(403);
  });

  test("GET /api/orders succeeds for admin users", async () => {
    const res = await request(app)
      .get("/api/orders")
      .set("Authorization", "Bearer admin-token");
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  // 3. Consolidated inventory stock update route
  test("PATCH /api/inventory/stock updates stock for admin", async () => {
    const res = await request(app)
      .patch("/api/inventory/stock")
      .set("Authorization", "Bearer admin-token")
      .send({ product_id: 5, quantity: 20 });

    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(20);
  });

  test("removed duplicate route PATCH /api/admin/inventory/:id returns 404", async () => {
    const res = await request(app)
      .patch("/api/admin/inventory/5")
      .set("Authorization", "Bearer admin-token")
      .send({ quantity: 20 });

    expect(res.status).toBe(404);
  });

  test("warranty claim list is restricted to administrators", async () => {
    expect((await request(app).get("/api/warranty/claims")).status).toBe(401);
    const clientResponse = await request(app)
      .get("/api/warranty/claims")
      .set("Authorization", "Bearer client-token");
    expect(clientResponse.status).toBe(403);
    const adminResponse = await request(app)
      .get("/api/warranty/claims")
      .set("Authorization", "Bearer admin-token");
    expect(adminResponse.status).toBe(200);
    expect(adminResponse.body).toHaveLength(1);
  });

  test("admins can update inquiry and warranty claim statuses", async () => {
    const inquiryResponse = await request(app)
      .patch("/api/inquiries/1/status")
      .set("Authorization", "Bearer admin-token")
      .send({ status: "reviewing" });
    expect(inquiryResponse.status).toBe(200);
    expect(inquiryResponse.body.status).toBe("reviewing");

    const claimResponse = await request(app)
      .patch("/api/warranty/claims/2/status")
      .set("Authorization", "Bearer admin-token")
      .send({ status: "approved" });
    expect(claimResponse.status).toBe(200);
    expect(claimResponse.body.status).toBe("approved");
  });

  test("admins cannot set unsupported inquiry or warranty statuses", async () => {
    const inquiryResponse = await request(app)
      .patch("/api/inquiries/1/status")
      .set("Authorization", "Bearer admin-token")
      .send({ status: "not-a-status" });
    expect(inquiryResponse.status).toBe(400);

    const claimResponse = await request(app)
      .patch("/api/warranty/claims/2/status")
      .set("Authorization", "Bearer admin-token")
      .send({ status: "not-a-status" });
    expect(claimResponse.status).toBe(400);
  });

  test("admins can update an order status without resending quantity", async () => {
    const response = await request(app)
      .put("/api/orders/1")
      .set("Authorization", "Bearer admin-token")
      .send({ status: "Dispatched" });
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("dispatched");
  });
});
