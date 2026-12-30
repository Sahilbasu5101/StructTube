import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    subject: { type: String, default: "General", trim: true, maxlength: 50 },
    lectureIds: { type: [String], default: [] },
    lectureCount: { type: Number, default: 0 },
    completedCount: { type: Number, default: 0 },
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
    playlists: {
      type: [playlistSchema],
      default: [],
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
