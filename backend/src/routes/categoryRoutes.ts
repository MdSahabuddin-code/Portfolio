
import { Router } from "express";

import {
  getCategories,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC ROUTES
// ========================================

// GET /api/categories
// Fetch active categories.
router.get("/", getCategories);

// ========================================
// ADMIN ROUTES (PROTECTED)
// ========================================

// GET /api/categories/admin/all
// Fetch all categories, including inactive ones.
router.get(
  "/admin/all",
  protectAdmin,
  requirePermission("categories:view"),
  getAllCategories
);

// POST /api/categories/admin/create
// Create a category.
router.post(
  "/admin/create",
  protectAdmin,
  requirePermission("categories:create"),
  createCategory
);

// PUT /api/categories/admin/:id
// Update a category.
router.put(
  "/admin/:id",
  protectAdmin,
  requirePermission("categories:edit"),
  updateCategory
);

// DELETE /api/categories/admin/:id
// Delete a category.
router.delete(
  "/admin/:id",
  protectAdmin,
  requirePermission("categories:delete"),
  deleteCategory
);

export default router;
