import mongoose from "mongoose";

const lectureRequestSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      default: "Deep Learning Fundamentals",
    },
    status: {
      type: String,
      enum: ["queued", "processing", "ready"],
      default: "ready",
    },
    chaptersCount: {
      type: Number,
      default: 12,
    },
    estimatedDuration: {
      type: String,
      default: "4h 52m",
    },
  },
  { timestamps: true }
);

export const LectureRequest = mongoose.model(
  "LectureRequest",
  lectureRequestSchema
);
