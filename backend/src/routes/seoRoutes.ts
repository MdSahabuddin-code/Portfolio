
import { Router } from "express";

import {
  getPublicSEOSettings,
  getSEOSettings,
  updateSEOSettings,
} from "../controllers/seoController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";

const router = Router();

// ========================================
// PUBLIC SEO SETTINGS
// GET /api/seo/public
// No authentication required
// ========================================

router.get(
  "/public",
  getPublicSEOSettings
);

// ========================================
// GET SEO SETTINGS
// GET /api/seo
// Requires: seo:view
// ========================================

router.get(
  "/",
  protectAdmin,
  requirePermission("seo:view"),
  getSEOSettings
);

// ========================================
// UPDATE SEO SETTINGS
// PUT /api/seo
// Requires: seo:edit
// ========================================

router.put(
  "/",
  protectAdmin,
  requirePermission("seo:edit"),
  updateSEOSettings
);

export default router;
