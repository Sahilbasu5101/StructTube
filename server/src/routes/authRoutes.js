import { Router } from "express";
import {
  getCurrentUser,
  loginUser,
  registerUser,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();
const authLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 20,
  message: "Too many auth attempts. Please wait a minute and try again.",
});

router.post("/register", authLimiter, registerUser);
router.post("/login", authLimiter, loginUser);
router.get("/me", requireAuth, getCurrentUser);

export default router;
