import { Router } from "express";
import {
  createPlaylist,
  getWorkspace,
  markNotificationsRead,
  saveLectureNote,
  toggleChapterProgress,
  updateWorkspaceProfile,
} from "../controllers/workspaceController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Every workspace endpoint requires a valid Bearer JWT
router.use(requireAuth);

router.get("/:userId", getWorkspace);
router.patch("/:userId/profile", updateWorkspaceProfile);
router.put("/:userId/notes/:lectureId", saveLectureNote);
router.patch("/:userId/chapters/:lectureId/toggle", toggleChapterProgress);
router.post("/:userId/playlists", createPlaylist);
router.post("/:userId/notifications/read-all", markNotificationsRead);

export default router;
