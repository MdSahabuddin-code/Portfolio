
import { Router } from "express";

import {
  getSystemInformation,
  checkDatabaseHealth,
} from "../controllers/systemController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// ADMIN-ONLY SYSTEM ROUTES
// ========================================

// Admin-only system information
router.get(
  "/info",
  protectAdmin,
  requirePermission("system:view"),
  getSystemInformation
);

// Admin-only live database health check
router.get(
  "/health",
  protectAdmin,
  requirePermission("system:view"),
  checkDatabaseHealth
);

export default router;
