import { Router } from "express";
import {
  getHealth,
  getLandingContent,
} from "../controllers/landingController.js";

const router = Router();

router.get("/health", getHealth);
router.get("/landing", getLandingContent);

export default router;
