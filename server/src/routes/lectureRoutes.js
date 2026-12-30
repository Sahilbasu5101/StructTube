import { Router } from "express";
import {
  createLectureRequest,
  listLectureRequests,
  resolveYoutubeLecture,
} from "../controllers/lectureController.js";

const router = Router();

router.get("/", listLectureRequests);
router.post("/preview", createLectureRequest);
router.post("/resolve", resolveYoutubeLecture);

export default router;
