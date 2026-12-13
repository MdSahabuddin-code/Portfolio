
import { Router } from "express";

import { protectAdmin } from "../middleware/authMiddleware";
import { requireSuperAdmin } from "../middleware/permissionMiddleware";

import {
  getActivityLogs,
  exportActivityLogsPDF,
} from "../controllers/activityLogController";

const router = Router();

// Only authenticated Super Admins can access Activity Logs.
router.use(protectAdmin, requireSuperAdmin);

// Export PDF route
router.get("/export/pdf", exportActivityLogsPDF);

// Activity Logs listing route
router.get("/", getActivityLogs);

export default router;
