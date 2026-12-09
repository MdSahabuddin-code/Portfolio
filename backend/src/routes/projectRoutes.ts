
import { Router } from "express";

import {
  getProjects,
  getProjectBySlug,
  getAllProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../controllers/projectController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC ROUTES
// ========================================

// GET /api/projects
// Fetch all published projects
router.get("/", getProjects);

// GET /api/projects/:slug
// Fetch one published project
router.get("/:slug", getProjectBySlug);

// ========================================
// ADMIN ROUTES (PROTECTED)
// ========================================

// GET /api/projects/admin/all
// Fetch all projects, including drafts
router.get(
  "/admin/all",
  protectAdmin,
  requirePermission("projects:view"),
  getAllProjects
);

// POST /api/projects/admin/create
// Create a new project
router.post(
  "/admin/create",
  protectAdmin,
  requirePermission("projects:create"),
  createProject
);

// PUT /api/projects/admin/:id
// Update an existing project
router.put(
  "/admin/:id",
  protectAdmin,
  requirePermission("projects:edit"),
  updateProject
);

// DELETE /api/projects/admin/:id
// Delete a project
router.delete(
  "/admin/:id",
  protectAdmin,
  requirePermission("projects:delete"),
  deleteProject
);

export default router;
