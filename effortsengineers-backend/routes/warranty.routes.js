import express from "express";
import rateLimit from "express-rate-limit";
import {
  createWarrantyClaim,
  listWarrantyClaims,
  updateWarrantyClaimStatus,
} from "../controllers/warranty.controller.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();

const claimRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many warranty claims. Please try again later." },
});

router.post("/claims", claimRateLimit, createWarrantyClaim);
router.get("/claims", requireAuth, requireRole("admin"), listWarrantyClaims);
router.patch("/claims/:id/status", requireAuth, requireRole("admin"), updateWarrantyClaimStatus);

export default router;
