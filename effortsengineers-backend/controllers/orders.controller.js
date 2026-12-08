// controllers/orders.controller.js
import db from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

// GET /api/orders
export const listOrders = asyncHandler(async (req, res) => {
  const result = await db.query(
    `SELECT o.*,
       COALESCE(c.name, q.customer_name) AS customer_name,
       c.email AS customer_email,
       p.name AS product_name,
       q.total AS quotation_total
     FROM orders o
     LEFT JOIN clients c ON c.id = o.customer_id
     LEFT JOIN products p ON p.id = o.product_id
     LEFT JOIN quotations q ON q.id = o.quotation_id
     ORDER BY o.created_at DESC`
  );
  res.json(result.rows);
});

// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query("SELECT * FROM orders WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, "Order not found");
  }

  res.json(result.rows[0]);
});

// POST /api/orders
export const createOrder = asyncHandler(async (req, res) => {
  const customerId = Number(req.body.customer_id);
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);

  if (
    !Number.isInteger(customerId) || customerId <= 0 ||
    !Number.isInteger(productId) || productId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0
  ) {
    throw new ApiError(400, "customer_id, product_id, and a positive integer quantity are required.");
  }

  const result = await db.query(
    `INSERT INTO orders (customer_id, product_id, quantity)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [customerId, productId, quantity]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/orders/:id
export const updateOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { quantity, status } = req.body;

  if (quantity === undefined && status === undefined) {
    throw new ApiError(400, "Missing required fields");
  }

  const quantityNumber = quantity === undefined ? undefined : Number(quantity);
  if (quantity !== undefined && (!Number.isInteger(quantityNumber) || quantityNumber <= 0)) {
    throw new ApiError(400, "quantity must be a positive integer");
  }

  const allowedStatuses = new Set([
    "pending",
    "processing",
    "packed (vci ready)",
    "dispatched",
    "delivered",
    "cancelled",
  ]);
  const normalizedStatus = status === undefined ? undefined : String(status).trim().toLowerCase();
  if (status !== undefined && !allowedStatuses.has(normalizedStatus)) {
    throw new ApiError(400, "status must be pending, processing, packed, dispatched, delivered, or cancelled");
  }

  const result = await db.query(
    `UPDATE orders
     SET quantity = COALESCE($1, quantity),
         status = COALESCE($2, status)
     WHERE id = $3
     RETURNING *`,
    [quantityNumber ?? null, normalizedStatus ?? null, id]
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, "Order not found");
  }

  res.json(result.rows[0]);
});

// DELETE /api/orders/:id
export const deleteOrder = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const result = await db.query("DELETE FROM orders WHERE id = $1 RETURNING id", [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, "Order not found");
  }

  res.json({ message: "Order deleted successfully" });
});
