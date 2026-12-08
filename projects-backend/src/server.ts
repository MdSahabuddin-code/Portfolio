
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import connectDB from "./config/db";
import projectRoutes from "./routes/projectRoutes";
import authRoutes from "./routes/authRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// Middleware
app.use(helmet());

const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((item) => item.trim())
  .filter(Boolean);
const allowedOrigins = new Set([
  ...configuredOrigins,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
]);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS blocked origin: ${origin}`));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);

// Health Check — public, unauthenticated liveness/readiness probe. Reports
// DB connectivity so a "server up but DB down" state is distinguishable
// from a fully healthy service (used by the Admin System Check dashboard).
const DB_STATE_LABELS = ["disconnected", "connected", "connecting", "disconnecting"];

app.get("/health", (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbConnected = dbState === 1;

  res.status(dbConnected ? 200 : 503).json({
    success: dbConnected,
    service: "projects-backend",
    message: dbConnected
      ? "S-DevWorks Projects API is running"
      : "Projects API is running but the database is not connected",
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      connected: dbConnected,
      state: DB_STATE_LABELS[dbState] || "unknown",
    },
    timestamp: new Date().toISOString(),
  });
});

// Start Server
const startServer = async () => {
  try {
    console.log("Starting S-DevWorks Projects API...");
    console.log("Connecting to MongoDB...");

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Projects API running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
