
import { Router } from "express";

import {
  getAllAdminUsers,
  createAdminUser,
  updateAdminUser,
  updateAdminUserStatus,
  deleteAdminUser,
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
router.get("/", getAllAdminUsers);

// POST /api/admin-users
router.post("/", createAdminUser);

// PUT /api/admin-users/:id
router.put("/:id", updateAdminUser);

// PATCH /api/admin-users/:id/status
router.patch("/:id/status", updateAdminUserStatus);

// DELETE /api/admin-users/:id
router.delete("/:id", deleteAdminUser);

export default router;
