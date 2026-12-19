
import { Router } from "express";

import {
  getClientStories,
  getClientStoryBySlug,
  getAllClientStories,
  createClientStory,
  updateClientStory,
  updateClientStoryStatus,
  deleteClientStory,
} from "../controllers/clientStoryController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC ROUTES
// ========================================

// GET /api/client-stories
// Fetch all published client stories
router.get("/", getClientStories);

// GET /api/client-stories/:slug
// Fetch one published client story
router.get("/:slug", getClientStoryBySlug);

// ========================================
// ADMIN ROUTES (PROTECTED)
// ========================================

// GET /api/client-stories/admin/all
// Fetch all stories, including drafts
router.get(
  "/admin/all",
  protectAdmin,
  requirePermission("client_stories:view"),
  getAllClientStories
);

// POST /api/client-stories/admin/create
// Create a new client story
router.post(
  "/admin/create",
  protectAdmin,
  requirePermission("client_stories:edit"),
  createClientStory
);

// PUT /api/client-stories/admin/:id
// Update an existing client story
router.put(
  "/admin/:id",
  protectAdmin,
  requirePermission("client_stories:edit"),
  updateClientStory
);

// PATCH /api/client-stories/admin/:id/status
// Publish or unpublish a client story
router.patch(
  "/admin/:id/status",
  protectAdmin,
  requirePermission("client_stories:edit"),
  updateClientStoryStatus
);

// DELETE /api/client-stories/admin/:id
// Delete a client story
router.delete(
  "/admin/:id",
  protectAdmin,
  requirePermission("client_stories:edit"),
  deleteClientStory
);

export default router;
