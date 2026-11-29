
import { Router } from "express";

import {
  getTeamMembers,
  getAllTeamMembers,
  createTeamMember,
  updateTeamMember,
  deleteTeamMember,
} from "../controllers/teamMemberController";

import { protectAdmin } from "../middleware/authMiddleware";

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
router.get("/admin/all", protectAdmin, getAllTeamMembers);

// Create team member
router.post("/admin/create", protectAdmin, createTeamMember);

// Update team member
router.put("/admin/:id", protectAdmin, updateTeamMember);

// Delete team member
router.delete("/admin/:id", protectAdmin, deleteTeamMember);

export default router;
