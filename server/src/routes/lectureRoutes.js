import { Router } from "express";
import {
  createLectureRequest,
  listLectureRequests,
  resolveYoutubeLecture,
} from "../controllers/lectureController.js";
import { createRateLimiter } from "../middleware/rateLimit.js";

const router = Router();
const resolveLimiter = createRateLimiter({
  windowMs: 60_000,
  maxRequests: 30,
  message: "Too many YouTube lookups. Please wait a minute and try again.",
});

router.get("/", listLectureRequests);
router.post("/preview", createLectureRequest);
router.post("/resolve", resolveLimiter, resolveYoutubeLecture);

export default router;
