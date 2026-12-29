import { Router } from "express";
import {
  createLectureRequest,
  listLectureRequests,
} from "../controllers/lectureController.js";

const router = Router();

router.get("/", listLectureRequests);
router.post("/preview", createLectureRequest);

export default router;
