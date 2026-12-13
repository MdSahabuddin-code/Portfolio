
import { Request, Response } from "express";
import fs from "fs/promises";
import path from "path";

import Media from "../models/Media";
import Project from "../models/Projects";
import TeamMember from "../models/TeamMember";
import { logActivity } from "../services/activityLogService";

// ========================================
// ALLOWED IMAGE FORMATS
// ========================================

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
];

const ALLOWED_CATEGORIES = [
  "team",
  "project",
  "general",
];

// ========================================
// UPLOAD MEDIA
// ========================================

export const uploadMedia = async (
  req: Request,
  res: Response
): Promise<void> => {
  const uploadedFile = req.file;

  try {
    if (!uploadedFile) {
      res.status(400).json({
        success: false,
        message: "Please select an image to upload",
      });
      return;
    }

    const category =
      typeof req.body.category === "string"
        ? req.body.category.trim()
        : "general";

    if (!ALLOWED_CATEGORIES.includes(category)) {
      res.status(400).json({
        success: false,
        message: "Invalid media category",
      });
      return;
    }

    const { fileTypeFromFile } = await import("file-type");

    const detectedType = await fileTypeFromFile(
      uploadedFile.path
    );

    if (
      !detectedType ||
      !ALLOWED_IMAGE_TYPES.includes(detectedType.mime)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid image file. Please upload a valid image.",
      });
      return;
    }

    if (detectedType.mime !== uploadedFile.mimetype) {
      res.status(400).json({
        success: false,
        message: "Image format validation failed",
      });
      return;
    }

    const baseUrl = (
      process.env.API_PUBLIC_URL ||
      `${req.protocol}://${req.get("host")}`
    ).replace(/\/+$/, "");

    const imageUrl = `${baseUrl}/uploads/media/${uploadedFile.filename}`;

    const media = await Media.create({
      filename: uploadedFile.filename,
      originalName: path.basename(uploadedFile.originalname),
      url: imageUrl,
      mimeType: detectedType.mime,
      size: uploadedFile.size,
      category,
    });

    await logActivity(req, res, {
      module: "media",
      action: "upload",
      description: `Uploaded media "${media.originalName}"`,
      targetId: media._id.toString(),
      targetName: media.originalName,
      metadata: {
        filename: media.filename,
        category: media.category,
        mimeType: media.mimeType,
        size: media.size,
      },
    });

    res.status(201).json({
      success: true,
      message: "Media uploaded successfully",
      data: media,
    });
  } catch (error) {
    console.error("Upload media error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to upload media",
    });
  } finally {
    if (uploadedFile) {
      const savedMedia = await Media.exists({
        filename: uploadedFile.filename,
      }).catch(() => null);

      if (!savedMedia) {
        await fs.unlink(uploadedFile.path).catch(() => {});
      }
    }
  }
};

// ========================================
// GET ALL MEDIA (ADMIN)
// ========================================

export const getAllMedia = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { category, search } = req.query;

    const filter: Record<string, unknown> = {};

    if (
      typeof category === "string" &&
      ["team", "project", "general"].includes(category)
    ) {
      filter.category = category;
    }

    if (typeof search === "string" && search.trim()) {
      filter.originalName = {
        $regex: search.trim(),
        $options: "i",
      };
    }

    const media = await Media.find(filter).sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: media.length,
      data: media,
    });
  } catch (error) {
    console.error("Get all media error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to retrieve media",
    });
  }
};

// ========================================
// DELETE MEDIA (ADMIN)
// ========================================

export const deleteMedia = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !Media.schema.path("_id") ||
      !id.match(/^[0-9a-fA-F]{24}$/)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid media ID",
      });
      return;
    }

    const media = await Media.findById(id);

    if (!media) {
      res.status(404).json({
        success: false,
        message: "Media not found",
      });
      return;
    }

    const projectUsingImage = await Project.findOne({
      $or: [
        { thumbnail: media.url },
        { images: media.url },
      ],
    });

    if (projectUsingImage) {
      res.status(409).json({
        success: false,
        message:
          "This image is being used by a project. Remove it from the project before deleting.",
      });
      return;
    }

    const teamMemberUsingImage = await TeamMember.findOne({
      image: media.url,
    });

    if (teamMemberUsingImage) {
      res.status(409).json({
        success: false,
        message:
          "This image is being used by a team member. Remove it from the team member before deleting.",
      });
      return;
    }

    const mediaName = media.originalName;
    const mediaId = media._id.toString();

    const filePath = path.join(
      process.cwd(),
      "uploads",
      "media",
      media.filename
    );

    await fs.unlink(filePath);

    await media.deleteOne();

    await logActivity(req, res, {
      module: "media",
      action: "delete",
      description: `Deleted media "${mediaName}"`,
      targetId: mediaId,
      targetName: mediaName,
      metadata: {
        filename: media.filename,
        category: media.category,
        mimeType: media.mimeType,
        size: media.size,
      },
    });

    res.status(200).json({
      success: true,
      message: "Media deleted successfully",
    });
  } catch (error) {
    console.error("Delete media error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete media",
    });
  }
};
