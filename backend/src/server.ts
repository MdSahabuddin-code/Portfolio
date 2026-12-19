
import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import path from "path";

import connectDB from "./config/db";

import projectRoutes from "./routes/projectRoutes";
import clientStoryRoutes from "./routes/clientStoryRoutes";
import authRoutes from "./routes/authRoutes";
import categoryRoutes from "./routes/categoryRoutes";
import teamMemberRoutes from "./routes/teamMemberRoutes";
import mediaRoutes from "./routes/mediaRoutes";
import contactRoutes from "./routes/contactRoutes";
import systemRoutes from "./routes/systemRoutes";
import adminUserRoutes from "./routes/adminUserRoutes";
import activityLogRoutes from "./routes/activityLogRoutes";
import seoRoutes from "./routes/seoRoutes";
import maintenanceModeRoutes from "./routes/maintenanceModeRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;

// ========================================
// MIDDLEWARE
// ========================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: "same-site",
    },
  })
);

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  })
);

// Serve uploaded media files
app.use(
  "/uploads",
  express.static(path.join(process.cwd(), "uploads"))
);

app.use(express.json());
app.use(cookieParser());

// ========================================
// API ROUTES
// ========================================

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/client-stories", clientStoryRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/team-members", teamMemberRoutes);
app.use("/api/media", mediaRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/system", systemRoutes);
app.use("/api/admin-users", adminUserRoutes);
app.use("/api/activity-logs", activityLogRoutes);
app.use("/api/seo", seoRoutes);
app.use("/api/maintenance", maintenanceModeRoutes);

// ========================================
// HEALTH CHECK
// ========================================

app.get("/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "S-DevWorks Projects API is running",
    timestamp: new Date().toISOString(),
  });
});

// ========================================
// START SERVER
// ========================================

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
