import { Router } from "express";
import {
  createPlaylist,
  getWorkspace,
  markNotificationsRead,
  saveLectureNote,
  toggleChapterProgress,
  updateWorkspaceProfile,
} from "../controllers/workspaceController.js";

const router = Router();

router.get("/:userId", getWorkspace);
router.patch("/:userId/profile", updateWorkspaceProfile);
router.put("/:userId/notes/:lectureId", saveLectureNote);
router.patch("/:userId/chapters/:lectureId/toggle", toggleChapterProgress);
router.post("/:userId/playlists", createPlaylist);
router.post("/:userId/notifications/read-all", markNotificationsRead);

export default router;
