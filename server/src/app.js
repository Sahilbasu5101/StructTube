import express from "express";
import cors from "cors";
import landingRoutes from "./routes/landingRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import workspaceRoutes from "./routes/workspaceRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

export function createApp() {
  const app = express();

  const allowedOrigins = (
    process.env.CLIENT_ORIGIN || "http://localhost:5173"
  )
    .split(",")
    .map((origin) => origin.trim());

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: "1mb" }));

  app.use("/api", landingRoutes);
  app.use("/api/auth", authRoutes);
  app.use("/api/lectures", lectureRoutes);
  app.use("/api/workspace", workspaceRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
