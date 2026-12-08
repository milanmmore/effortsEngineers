// controllers/quotation.controller.js
import db from "../config/db.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";

const ALLOWED_STATUSES = ["draft", "pending", "sent", "accepted", "rejected", "expired"];

// GET /api/quotations
export const listQuotations = asyncHandler(async (req, res) => {
  const result = await db.query("SELECT * FROM quotations ORDER BY created_at DESC");
  res.json(result.rows);
});

// GET /api/quotations/:id
export const getQuotation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await db.query("SELECT * FROM quotations WHERE id = $1", [id]);

  if (result.rows.length === 0) {
    throw new ApiError(404, "Quotation not found");
  }

  const quotation = result.rows[0];
  try {
    const itemsResult = await db.query(
      "SELECT * FROM quotation_items WHERE quotation_id = $1 ORDER BY id ASC",
      [id]
    );
    quotation.items = itemsResult.rows;
  } catch {
    quotation.items = [];
  }

  res.json(quotation);
});

// POST /api/quotations
export const createQuotation = asyncHandler(async (req, res) => {
  const clientId = Number(req.body.client_id ?? req.body.customer_id);
  const productId = Number(req.body.product_id);
  const quantity = Number(req.body.quantity);
  const total = Number(req.body.total ?? req.body.price);

  if (
    !Number.isInteger(clientId) || clientId <= 0 ||
    !Number.isInteger(productId) || productId <= 0 ||
    !Number.isInteger(quantity) || quantity <= 0 ||
    !Number.isFinite(total) || total < 0
  ) {
    throw new ApiError(400, "A valid customer, product, quantity, and non-negative total are required.");
  }

  const result = await db.query(
    `INSERT INTO quotations (client_id, product_id, quantity, total)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [clientId, productId, quantity, total]
  );

  res.status(201).json(result.rows[0]);
});

// PUT /api/quotations/:id/status
export const updateQuotationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status, total } = req.body;

  if (!status) {
    throw new ApiError(400, "status is required");
  }

  if (!ALLOWED_STATUSES.includes(String(status).toLowerCase())) {
    throw new ApiError(
      400,
      `status must be one of: ${ALLOWED_STATUSES.join(", ")}`
    );
  }

  if (
    total !== undefined &&
    total !== null &&
    ((typeof total === "string" && total.trim() === "") ||
      !Number.isFinite(Number(total)) ||
      Number(total) < 0)
  ) {
    throw new ApiError(400, "total must be a non-negative number");
  }

  const result = await db.query(
    `UPDATE quotations
     SET status = $1, total = COALESCE($2, total)
     WHERE id = $3
     RETURNING *`,
    [status, total !== undefined ? total : null, id]
  );

  if (result.rows.length === 0) {
    throw new ApiError(404, "Quotation not found");
  }

  res.json(result.rows[0]);
});
