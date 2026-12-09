
import { Router } from "express";

import {
  getAllAdminUsers,
  createAdminUser,
  updateAdminUser,
  updateAdminUserStatus,
} from "../controllers/adminUserController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requireSuperAdmin } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// ADMIN USER MANAGEMENT
// SUPER ADMIN ONLY
// ========================================

// Every route requires authentication and Super Admin access.
router.use(protectAdmin, requireSuperAdmin);

// GET /api/admin-users
// Get all admin accounts
router.get("/", getAllAdminUsers);

// POST /api/admin-users
// Create a new admin account
router.post("/", createAdminUser);

// PUT /api/admin-users/:id
// Update admin details, role and permissions
router.put("/:id", updateAdminUser);

// PATCH /api/admin-users/:id/status
// Activate or deactivate an admin account
router.patch("/:id/status", updateAdminUserStatus);

export default router;
