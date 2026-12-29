import crypto from "crypto";
import { LectureRequest } from "../models/LectureRequest.js";
import { getDbStatus } from "../config/db.js";

const memoryLectures = [];

function isValidYoutubeUrl(rawUrl) {
  try {
    const normalized = rawUrl.startsWith("http") ? rawUrl : `https://${rawUrl}`;
    const parsed = new URL(normalized);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    return (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be"
    );
  } catch {
    return false;
  }
}

export async function createLectureRequest(req, res, next) {
  try {
    const url = String(req.body?.url || "").trim();
    if (!url || !isValidYoutubeUrl(url)) {
      return res.status(400).json({
        message: "Please paste a valid YouTube lecture URL.",
      });
    }

    const payload = {
      url,
      title: "Structured Lecture Plan",
      status: "ready",
      chaptersCount: 12,
      estimatedDuration: "4h 52m",
    };

    if (getDbStatus()) {
      const created = await LectureRequest.create(payload);
      return res.status(201).json({
        message: "Lecture structured into 12 chapters.",
        lecture: created,
        storage: "mongodb",
      });
    }

    const created = {
      id: crypto.randomUUID(),
      ...payload,
      createdAt: new Date().toISOString(),
    };
    memoryLectures.unshift(created);

    return res.status(201).json({
      message: "Lecture structured into 12 chapters.",
      lecture: created,
      storage: "memory",
    });
  } catch (error) {
    next(error);
  }
}

export async function listLectureRequests(_req, res, next) {
  try {
    if (getDbStatus()) {
      const items = await LectureRequest.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .lean();
      return res.json({ items, storage: "mongodb" });
    }
    return res.json({ items: memoryLectures.slice(0, 10), storage: "memory" });
  } catch (error) {
    next(error);
  }
}
