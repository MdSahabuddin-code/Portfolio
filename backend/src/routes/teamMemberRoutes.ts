
import { Router } from "express";

import {
  getTeamMembers,
  getAllTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/teamMemberController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC ROUTES
// ========================================

// Get active team members
router.get("/", getTeamMembers);

// ========================================
// ADMIN PROTECTED ROUTES
// ========================================

// Get all team members
router.get(
  "/admin/all",
  protectAdmin,
  requirePermission("team_members:view"),
  getAllTeamMembers
);

// Create team member
router.post(
  "/admin/create",
  protectAdmin,
  requirePermission("team_members:create"),
  createTeamMember
);

// Update team member
router.put(
  "/admin/:id",
  protectAdmin,
  requirePermission("team_members:edit"),
  updateTeamMember
);

// Delete team member
router.delete(
  "/admin/:id",
  protectAdmin,
  requirePermission("team_members:delete"),
  deleteTeamMember
);

export default router;
