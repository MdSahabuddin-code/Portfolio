
import { Router, Request, Response, NextFunction } from "express";

import {
  uploadMedia,
  getAllMedia,
  deleteMedia,
} from "../controllers/mediaController";

import { protectAdmin } from "../middleware/authMiddleware";
import { requirePermission } from "../middleware/permissionMiddleware";
import upload from "../config/multer";

const router = Router();

// Handle Multer upload errors
const handleUpload = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  upload.single("image")(req, res, (error: any) => {
    if (error) {
      const message =
        error.code === "LIMIT_FILE_SIZE"
          ? "Image size must not exceed 10 MB"
          : error.message || "Image upload failed";

      res.status(400).json({
        success: false,
        message,
      });

      return;
    }

    next();
  });
};

// ========================================
// ADMIN PROTECTED ROUTES
// ========================================

// Upload an image
router.post(
  "/upload",
  protectAdmin,
  requirePermission("media:upload"),
  handleUpload,
  uploadMedia
);

// Get all media
router.get(
  "/admin/all",
  protectAdmin,
  requirePermission("media:view"),
  getAllMedia
);

// Delete media
router.delete(
  "/admin/:id",
  protectAdmin,
  requirePermission("media:delete"),
  deleteMedia
);

export default router;
