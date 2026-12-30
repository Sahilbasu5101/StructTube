import mongoose from "mongoose";

const chapterSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    startTime: { type: String, required: true },
    duration: { type: String, required: true },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    question: { type: String, required: true },
    options: { type: [String], default: [] },
    correctIndex: { type: Number, required: true },
    explanation: { type: String, default: "" },
  },
  { _id: false }
);

const savedLectureSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    videoId: { type: String, required: true },
    id: { type: String, required: true },
    title: { type: String, required: true },
    course: { type: String, default: "Imported from YouTube" },
    youtubeUrl: { type: String, required: true },
    durationLabel: { type: String, default: "Live import" },
    lengthType: {
      type: String,
      enum: ["short", "medium", "long"],
      default: "medium",
    },
    progressPercent: { type: Number, default: 0 },
    metadataSource: {
      type: String,
      enum: ["oembed", "fallback", "ai"],
      default: "oembed",
    },
    chapters: { type: [chapterSchema], default: [] },
    aiSummaryPoints: { type: [String], default: [] },
    quizzes: { type: [quizSchema], default: [] },
  },
  { timestamps: true }
);

savedLectureSchema.index({ userId: 1, videoId: 1 }, { unique: true });

export const SavedLecture = mongoose.model("SavedLecture", savedLectureSchema);
