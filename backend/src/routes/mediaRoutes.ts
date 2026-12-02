
import { Router, Request, Response, NextFunction } from "express";

import {
  uploadMedia,
  getAllMedia,
  deleteMedia,
} from "../controllers/mediaController";

import { protectAdmin } from "../middleware/authMiddleware";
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

// Upload an image (Admin only)
router.post(
  "/upload",
  protectAdmin,
  handleUpload,
  uploadMedia
);

// Get all media (Admin only)
router.get(
  "/admin/all",
  protectAdmin,
  getAllMedia
);

// Delete media (Admin only)
router.delete(
  "/admin/:id",
  protectAdmin,
  deleteMedia
);

export default router;
