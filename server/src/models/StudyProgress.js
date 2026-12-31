import mongoose from "mongoose";

const videoEntrySchema = new mongoose.Schema(
  {
    lectureId: { type: String, required: true, trim: true, maxlength: 120 },
    videoId: { type: String, required: true, trim: true, maxlength: 32 },
    title: { type: String, required: true, trim: true, maxlength: 240 },
    course: {
      type: String,
      default: "Imported from YouTube",
      trim: true,
      maxlength: 140,
    },
    thumbnailUrl: { type: String, default: "", trim: true, maxlength: 400 },
    durationLabel: {
      type: String,
      default: "Live import",
      trim: true,
      maxlength: 40,
    },
    addedAt: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  { _id: false }
);

const playlistSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    subject: { type: String, default: "General", trim: true, maxlength: 50 },
    description: { type: String, default: "", trim: true, maxlength: 300 },
    videos: { type: [videoEntrySchema], default: [] },
    // Retained only for backward-compatible migration from older documents
    lectureIds: { type: [String], default: [] },
    lectureCount: { type: Number, default: 0 },
    completedCount: { type: Number, default: 0 },
    updatedAt: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  { _id: false }
);

const playbackProgressSchema = new mongoose.Schema(
  {
    lectureId: { type: String, default: "" },
    videoId: { type: String, required: true },
    currentTimeSec: { type: Number, default: 0, min: 0 },
    durationSec: { type: Number, default: 0, min: 0 },
    progressPercent: { type: Number, default: 0, min: 0, max: 100 },
    completed: { type: Boolean, default: false },
    lastWatchedAt: {
      type: String,
      default: () => new Date().toISOString(),
    },
  },
  { _id: false }
);

const notificationSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    timeAgo: { type: String, default: "Just now" },
    read: { type: Boolean, default: false },
  },
  { _id: false }
);

const studyProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    profile: {
      handle: { type: String, default: "@learner.studies" },
      bio: {
        type: String,
        default: "Building consistency one structured lecture at a time.",
      },
      quote: {
        type: String,
        default: "Small daily blocks beat last-night marathons.",
      },
    },
    completedChapters: {
      type: Map,
      of: [String],
      default: {},
    },
    notesByLecture: {
      type: Map,
      of: String,
      default: {},
    },
    studyActivity: {
      type: Map,
      of: Number,
      default: {},
    },
    playlistsInitialized: {
      type: Boolean,
      default: true,
    },
    playlists: {
      type: [playlistSchema],
      default: [],
    },
    history: {
      type: [videoEntrySchema],
      default: [],
    },
    playbackProgress: {
      type: Map,
      of: playbackProgressSchema,
      default: {},
    },
    notifications: {
      type: [notificationSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const StudyProgress = mongoose.model(
  "StudyProgress",
  studyProgressSchema
);
