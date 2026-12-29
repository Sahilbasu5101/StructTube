import { getDbStatus } from "../config/db.js";

export function getHealth(_req, res) {
  res.json({
    status: "ok",
    service: "structtube-api",
    database: getDbStatus() ? "connected" : "fallback-memory",
    timestamp: new Date().toISOString(),
  });
}

export function getLandingContent(_req, res) {
  res.json({
    brand: "StructTube",
    marqueeCourses: [
      "MIT 6.S191 · Deep Learning Fundamentals",
      "Stanford CS229 · Machine Learning",
      "Harvard CS50 · Web Systems",
      "MIT 18.06 · Linear Algebra",
      "Khan Academy · Organic Chemistry",
      "Yale PSYC 110 · Introduction to Psychology",
    ],
    featuredLecture: {
      course: "MIT 6.S191 · 4h 52m",
      title: "Deep Learning Fundamentals",
      progress: 42,
      streakDays: 6,
      weeklyStudyTime: "3h 40m",
    },
  });
}
