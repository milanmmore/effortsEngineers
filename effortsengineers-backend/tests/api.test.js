// __tests__/api.test.js
import { jest } from "@jest/globals";
import request from "supertest";

import * as dbModule from "../config/db.js";

const originalFormSubmitToken = process.env.FORMSUBMIT_TOKEN;

jest.unstable_mockModule("../utils/jwt.js", () => ({
  signToken: jest.fn(() => "test-token"),
  verifyToken: jest.fn(),
}));

const jwtModule = await import("../utils/jwt.js");
const { default: app } = await import("../server.js");

describe("API Endpoints", () => {
  beforeEach(() => {
    process.env.FORMSUBMIT_TOKEN = "test-formsubmit-token";
    jest.spyOn(global, "fetch").mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ success: "true", message: "OK" }),
    });

    // Mock DB
    jest.spyOn(dbModule.default, "query").mockImplementation(async (sql, params) => {
      if (sql.includes("FROM users")) {
        if (params[0] === "exists@example.com") {
          return { rows: [{ id: 1, email: "exists@example.com", password_hash: "hashed" }] };
        }
        return { rows: [] };
      }
      if (sql.includes("COUNT(*)")) {
        return { rows: [{ total: 1 }] };
      }
      if (sql.includes("FROM products")) {
        return { rows: [{ id: 1, name: "Test Product", description: "Desc", price: 99 }] };
      }
      if (sql.includes("FROM quotations")) {
        return { rows: [{ id: 1, customer_name: "Alice", details: "Test", total: 500 }] };
      }
      if (sql.includes("INSERT INTO quotations")) {
        return {
          rows: [{
            id: 1,
            customer_name: params[0],
            product_id: params[1],
            quantity: params[2],
            status: "pending",
          }],
        };
      }
      if (sql.includes("INSERT INTO users")) {
        return { rows: [{ id: 1, name: params[0], email: params[1], role: params[3] }] };
      }
      if (sql.includes("INSERT INTO warranty_claims")) {
        return {
          rows: [{
            id: 1,
            claim_number: params[0],
            status: "new",
            created_at: new Date().toISOString(),
          }],
        };
      }
      return { rows: [] };
    });

    // Mock JWT
    jwtModule.verifyToken.mockImplementation((token) => {
      if (token === "admin-token") return { id: 1, email: "admin@example.com", role: "admin" };
      if (token === "user-token") return { id: 2, email: "user@example.com", role: "user" };
      if (token === "client-token") return { id: 42, email: "client@example.com", role: "client" };
      throw new Error("Invalid token");
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalFormSubmitToken === undefined) {
      delete process.env.FORMSUBMIT_TOKEN;
    } else {
      process.env.FORMSUBMIT_TOKEN = originalFormSubmitToken;
    }
  });

  afterAll(async () => {
    await dbModule.default.pool.end();
  });

  test("health endpoint returns ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", db: "connected" });
  });

  test("register fails with missing fields", async () => {
    const res = await request(app).post("/api/auth/register").send({});
    expect(res.status).toBe(400);
  });

  test("register succeeds with new user", async () => {
    const res = await request(app).post("/api/auth/register").send({
      name: "Milan",
      email: "new@example.com",
      password: "Secret@123",
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
  });

  test.each(["admin@example.com", "user@example.com"])(
    "production registration rejects demo email %s",
    async (email) => {
      const previousNodeEnv = process.env.NODE_ENV;
      const query = jest.spyOn(dbModule.default, "query");
      try {
        process.env.NODE_ENV = "production";
        const res = await request(app).post("/api/auth/register").send({
          name: "Demo Account",
          email,
          password: "Strong-Password1!",
        });

        expect(res.status).toBe(400);
        expect(query).not.toHaveBeenCalled();
      } finally {
        if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = previousNodeEnv;
      }
    }
  );

  test("login fails with wrong credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "wrong@example.com",
      password: "bad",
    });
    expect(res.status).toBe(401);
  });

  test("client dashboard queries are scoped to the authenticated account", async () => {
    const dbQuery = jest.spyOn(dbModule.default, "query");
    dbQuery.mockImplementation(async () => ({ rows: [] }));
    const response = await request(app)
      .get("/api/client/dashboard")
      .set("Authorization", "Bearer client-token");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ quotations: [], orders: [] });
    const quotationQuery = dbQuery.mock.calls.find(([sql]) => sql.includes("FROM quotations q"));
    const orderQuery = dbQuery.mock.calls.find(([sql]) => sql.includes("FROM orders o"));
    expect(quotationQuery[0]).toContain("q.user_id = $2");
    expect(quotationQuery[0]).toContain("LOWER(COALESCE(q.email, '')) = LOWER($3)");
    expect(quotationQuery[1]).toEqual([null, 42, "client@example.com"]);
    expect(orderQuery[0]).toContain("q.user_id = $2 OR o.user_id = $2");
    expect(orderQuery[1]).toEqual([null, 42, "client@example.com"]);
  });

  test("password reset sends the reset link by email and not in the API response", async () => {
    const response = await request(app)
      .post("/api/auth/forgot-password")
      .send({ email: "exists@example.com" });

    expect(response.status).toBe(200);
    expect(response.body.message).toMatch(/If an account with that email exists/);
    expect(JSON.stringify(response.body)).not.toContain("test-token");
    const [, emailRequest] = global.fetch.mock.calls[0];
    const emailPayload = JSON.parse(emailRequest.body);
    expect(emailPayload._to).toBe("exists@example.com");
    expect(emailPayload.Message).toContain("http://localhost:3000/auth/login?resetToken=test-token");
  });

  test("catalog list is paginated by default", async () => {
    const res = await request(app).get("/api/catalog");
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      page: 1,
      pageSize: 24,
      total: 1,
      totalPages: 1,
    });
    expect(Array.isArray(res.body.products)).toBe(true);
  });

  test("warranty claim requires reference and issue, then returns a claim number", async () => {
    const invalid = await request(app).post("/api/warranty/claims").send({
      name: "Test Customer",
      email: "customer@example.com",
      invoice_reference: "INV-123",
    });
    expect(invalid.status).toBe(400);

    const valid = await request(app).post("/api/warranty/claims").send({
      name: "Test Customer",
      company: "Example Plant",
      email: "customer@example.com",
      phone: "+91 90000 00000",
      invoice_reference: "INV-123",
      part: "Valve plate",
      serial: "SN-456",
      issue: "The supplied part has a visible crack.",
    });

    expect(valid.status).toBe(201);
    expect(valid.body.claim.claim_number).toMatch(/^EE-WC-[0-9A-F]{8}$/);
    expect(valid.body.notification.success).toBe(true);
  });

  test("warranty claim accepts running_hours and up to 5 attachments, rejecting more than 5", async () => {
    const attachmentUrls = Array.from({ length: 5 }, (_, index) =>
      `/uploads/images/123e4567-e89b-42d3-a456-42661417400${index}.jpg`
    );

    const valid = await request(app).post("/api/warranty/claims").send({
      name: "Test Customer",
      email: "customer@example.com",
      invoice_reference: "INV-456",
      running_hours: "4200 hrs",
      issue: "Excessive wear observed during inspection.",
      attachment_url: attachmentUrls[0],
      attachment_urls: attachmentUrls,
    });

    expect(valid.status).toBe(201);
    expect(valid.body.claim.claim_number).toMatch(/^EE-WC-[0-9A-F]{8}$/);

    const emailPayload = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(emailPayload.running_hours).toBe("4200 hrs");
    expect(emailPayload.attached_files).toBe(attachmentUrls.join(", "));
    expect(emailPayload._replyto).toBe("customer@example.com");

    const tooMany = await request(app).post("/api/warranty/claims").send({
      name: "Test Customer",
      email: "customer@example.com",
      invoice_reference: "INV-456",
      issue: "Excessive wear observed during inspection.",
      attachment_urls: [
        ...attachmentUrls,
        "/uploads/images/123e4567-e89b-42d3-a456-426614174009.jpg",
      ],
    });
    expect(tooMany.status).toBe(400);
  });

  test("saved warranty claim succeeds when notification delivery fails", async () => {
    global.fetch.mockRejectedValueOnce(new Error("provider unavailable"));
    const response = await request(app).post("/api/warranty/claims").send({
      name: "Test Customer",
      email: "customer@example.com",
      invoice_reference: "INV-123",
      issue: "The supplied part has a visible crack.",
    });

    expect(response.status).toBe(201);
    expect(response.body.claim.claim_number).toMatch(/^EE-WC-[0-9A-F]{8}$/);
    expect(response.body.notification).toMatchObject({
      success: false,
      message: "Email provider could not be reached.",
    });
  });

  test("warranty claim rejects honeypot submissions", async () => {
    const response = await request(app).post("/api/warranty/claims").send({
      name: "Bot",
      email: "bot@example.com",
      invoice_reference: "INV-123",
      issue: "Spam",
      website: "https://spam.example",
    });

    expect(response.status).toBe(400);
  });

  test("inquiry rejects honeypot submissions", async () => {
    const res = await request(app).post("/api/inquiries").send({
      name: "Spam bot",
      email: "spam@example.com",
      website: "https://spam.example",
    });

    expect(res.status).toBe(400);
    expect(res.body.message || res.body.error?.message).toMatch(/Unable to submit inquiry/);
  });

  test("inquiry rejects invalid email addresses", async () => {
    const res = await request(app).post("/api/inquiries").send({
      name: "QA Tester",
      email: "invalid-email",
      phone: "+91 90000 00000",
    });

    expect(res.status).toBe(400);
    expect(res.body.message || res.body.error?.message).toMatch(/valid email/i);
  });

  test("inquiry rejects invalid phone numbers", async () => {
    const res = await request(app).post("/api/inquiries").send({
      name: "QA Tester",
      email: "qa@example.com",
      phone: "123",
    });

    expect(res.status).toBe(400);
    expect(res.body.message || res.body.error?.message).toMatch(/valid phone/i);
  });

  test("inquiry notification includes submitted fields, upload link, and customer reply-to", async () => {
    const attachmentUrl = "/uploads/images/123e4567-e89b-42d3-a456-426614174000.pdf";
    const response = await request(app).post("/api/inquiries").send({
      name: "QA Customer",
      email: "qa.customer@example.com",
      phone: "+1 212 555 0147",
      company: "QA Plant",
      brand: "Grasso",
      model: "RC11",
      part_name: "Valve plate",
      quantity: 2,
      urgency: "Urgent — please advise options",
      destination_country: "Canada",
      message: "Confirm compatibility with the attached drawing.",
      attachment_url: attachmentUrl,
    });

    expect(response.status).toBe(201);
    const [, emailRequest] = global.fetch.mock.calls[0];
    const emailPayload = JSON.parse(emailRequest.body);
    expect(emailPayload).toMatchObject({
      "Customer / Plant Name": "QA Customer",
      company: "QA Plant",
      email: "qa.customer@example.com",
      phone: "+1 212 555 0147",
      brand: "Grasso",
      model: "RC11",
      part_name: "Valve plate",
      quantity: 2,
      urgency: "Urgent — please advise options",
      destination_country: "Canada",
      attached_file: attachmentUrl,
      _replyto: "qa.customer@example.com",
    });
    expect(emailPayload.message).toContain("Confirm compatibility with the attached drawing.");
  });

  test("inquiry rejects invalid quantity values", async () => {
    const res = await request(app).post("/api/inquiries").send({
      name: "QA Tester",
      email: "qa@example.com",
      phone: "+91 90000 00000",
      quantity: 0,
    });

    expect(res.status).toBe(400);
    expect(res.body.message || res.body.error?.message).toMatch(/quantity/i);
  });

  test("saved inquiry succeeds when notification delivery fails", async () => {
    global.fetch.mockRejectedValueOnce(new Error("provider unavailable"));
    const dbQuery = jest.spyOn(dbModule.default, "query");
    const response = await request(app).post("/api/inquiries").send({
      name: "Test Customer",
      email: "customer@example.com",
      phone: "+91 90000 00000",
      brand: "Grasso",
      model: "RC11",
      part_name: "Valve plate",
      quantity: 1,
    });

    expect(response.status).toBe(201);
    expect(response.body.rfqId).toMatch(/^EE-RFQ-[0-9A-Z-]+$/i);
    expect(response.body.notification).toMatchObject({
      success: false,
      message: "Email provider could not be reached.",
    });
    expect(dbQuery).toHaveBeenCalledWith(
      expect.stringContaining("part_name"),
      expect.arrayContaining(["Valve plate", 1])
    );
  });

  test("quotation registration returns a reference and notification result", async () => {
    const response = await request(app).post("/api/client/quotation").send({
      customer_name: "Test Customer",
      email: "customer@example.com",
      phone: "+91 90000 00000",
      product_id: 1,
      quantity: 2,
      items: [{ name: "Valve plate", quantity: 2, brand: "Grasso" }],
    });

    expect(response.status).toBe(201);
    expect(response.body.quoteId).toBe("EE-QT-1");
    expect(response.body.notification.success).toBe(true);
    const emailPayload = JSON.parse(global.fetch.mock.calls.at(-1)[1].body);
    expect(emailPayload.items_requested).toBe(
      "Valve plate (Qty: 2, Make: Grasso)"
    );
  });

  test("quotation email includes each requested item and its quantity", async () => {
    const response = await request(app).post("/api/client/quotation").send({
      customer_name: "Cart QA Customer",
      email: "cart@example.com",
      product_id: 1,
      quantity: 5,
      items: [
        { name: "Cylinder liner", quantity: 2, brand: "Grasso" },
        { name: "Piston ring set", quantity: 3, brand: "Sabroe" },
      ],
    });

    expect(response.status).toBe(201);
    const emailPayload = JSON.parse(global.fetch.mock.calls.at(-1)[1].body);
    expect(emailPayload.items_requested).toBe(
      "Cylinder liner (Qty: 2, Make: Grasso); Piston ring set (Qty: 3, Make: Sabroe)"
    );
  });

  test("saved quotation succeeds when notification delivery fails", async () => {
    global.fetch.mockRejectedValueOnce(new Error("provider unavailable"));
    const response = await request(app).post("/api/client/quotation").send({
      customer_name: "Test Customer",
      email: "customer@example.com",
      product_id: 1,
      quantity: 2,
      items: [{ name: "Valve plate", quantity: 2, brand: "Grasso" }],
    });

    expect(response.status).toBe(201);
    expect(response.body.quoteId).toBe("EE-QT-1");
    expect(response.body.notification).toMatchObject({
      success: false,
      message: "Email provider could not be reached.",
    });
  });

  test("admin quotation creation uses the persisted schema columns", async () => {
    const dbQuery = jest.spyOn(dbModule.default, "query");
    const response = await request(app)
      .post("/api/quotations")
      .set("Authorization", "Bearer admin-token")
      .send({ customer_id: 1, product_id: 2, quantity: 3, price: 250 });

    expect(response.status).toBe(201);
    expect(dbQuery).toHaveBeenCalledWith(
      expect.stringContaining("(client_id, product_id, quantity, total)"),
      [1, 2, 3, 250]
    );
  });

  test("admin can create catalog item", async () => {
    const res = await request(app)
      .post("/api/catalog")
      .set("Authorization", "Bearer admin-token")
      .send({ name: "New Product", description: "Test", price: 100 });
    expect(res.status).toBe(201);
  });

  test("non-admin is forbidden from creating catalog item", async () => {
    const res = await request(app)
      .post("/api/catalog")
      .set("Authorization", "Bearer user-token")
      .send({ name: "New Product", description: "Test", price: 100 });
    expect(res.status).toBe(403);
  });

  test("unauthenticated catalog create is rejected", async () => {
    const res = await request(app)
      .post("/api/catalog")
      .send({ name: "New Product", description: "Test", price: 100 });
    expect(res.status).toBe(401);
  });
});
