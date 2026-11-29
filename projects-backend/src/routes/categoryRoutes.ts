
import { Router } from "express";

import {
  getCategories,
  getAllCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController";

import { protectAdmin } from "../middleware/authMiddleware";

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
router.get("/admin/all", protectAdmin, getAllCategories);

// POST /api/categories/admin/create
// Create a category.
router.post("/admin/create", protectAdmin, createCategory);

// PUT /api/categories/admin/:id
// Update a category.
router.put("/admin/:id", protectAdmin, updateCategory);

// DELETE /api/categories/admin/:id
// Delete a category.
router.delete("/admin/:id", protectAdmin, deleteCategory);

export default router;
