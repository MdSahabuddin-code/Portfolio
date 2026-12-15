
import { Router } from "express";

import {
  getPublicMaintenanceStatus,
  getMaintenanceMode,
  updateMaintenanceMode,
} from "../controllers/maintenanceModeController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC MAINTENANCE STATUS
// GET /api/maintenance/public
// No authentication required
// ========================================

router.get(
  "/public",
  getPublicMaintenanceStatus
);

// ========================================
// GET MAINTENANCE SETTINGS
// GET /api/maintenance
// Requires: maintenance:view
// ========================================

router.get(
  "/",
  protectAdmin,
  requirePermission("maintenance:view"),
  getMaintenanceMode
);

// ========================================
// UPDATE MAINTENANCE SETTINGS
// PUT /api/maintenance
// Requires: maintenance:edit
// ========================================

router.put(
  "/",
  protectAdmin,
  requirePermission("maintenance:edit"),
  updateMaintenanceMode
);

export default router;
