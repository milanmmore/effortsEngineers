// routes/chat.routes.js
import express from "express";
import rateLimit from "express-rate-limit";
import { processChatMessage } from "../controllers/chat.controller.js";

const router = express.Router();

const chatRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  skip: () => process.env.NODE_ENV === "test",
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Too many chat requests. Please try again later." },
});

router.post("/", chatRateLimit, processChatMessage);

export default router;

