import { Router } from "express";
import {
  addVideoToPlaylist,
  clearHistory,
  createPlaylist,
  deleteHistoryItem,
  deletePlaylist,
  getWorkspace,
  listSavedLectures,
  markNotificationsRead,
  removeVideoFromPlaylist,
  saveLectureNote,
  savePlaybackProgress,
  toggleChapterProgress,
  updatePlaylist,
  updateWorkspaceProfile,
  upsertHistoryItem,
} from "../controllers/workspaceController.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// Every workspace endpoint requires a valid Bearer JWT
router.use(requireAuth);

router.get("/:userId", getWorkspace);
router.get("/:userId/lectures", listSavedLectures);
router.patch("/:userId/profile", updateWorkspaceProfile);
router.put("/:userId/notes/:lectureId", saveLectureNote);
router.patch("/:userId/chapters/:lectureId/toggle", toggleChapterProgress);

// Watch History (un-playlisted watched videos)
router.post("/:userId/history", upsertHistoryItem);
router.delete("/:userId/history", clearHistory);
router.delete("/:userId/history/:videoId", deleteHistoryItem);

// Manual Playlist CRUD + video instances
router.post("/:userId/playlists", createPlaylist);
router.patch("/:userId/playlists/:playlistId", updatePlaylist);
router.delete("/:userId/playlists/:playlistId", deletePlaylist);
router.post("/:userId/playlists/:playlistId/videos", addVideoToPlaylist);
router.delete(
  "/:userId/playlists/:playlistId/videos/:videoId",
  removeVideoFromPlaylist
);

// YouTube playback resume progress
router.put("/:userId/progress/:videoId", savePlaybackProgress);

router.post("/:userId/notifications/read-all", markNotificationsRead);

export default router;
