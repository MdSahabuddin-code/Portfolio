
import { Request, Response } from "express";
import mongoose from "mongoose";

import ClientStory, {
  IClientStoryPalette,
  ClientStoryStatus,
} from "../models/ClientStory";

import Category from "../models/Category";

import { logActivity } from "../services/activityLogService";

// ========================================
// CATEGORY HELPERS
// ========================================

// Find an active category by name.
const getActiveCategory = async (value: unknown) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  return Category.findOne({
    nameKey: value.trim().toLowerCase(),
    isActive: true,
  });
};

// Find a category by name, including inactive categories.
// Used when reading existing stories.
const getStoryCategory = async (categoryName: string) => {
  return Category.findOne({
    nameKey: categoryName.trim().toLowerCase(),
  });
};

// Generate the displayed volume number from category order.
const formatVolume = (sortOrder: number): string => {
  return String(sortOrder).padStart(2, "0");
};

// Add the current category-derived volume to a story response.
const serializeStory = async (story: any) => {
  const category = await getStoryCategory(story.category);

  const data =
    typeof story.toObject === "function"
      ? story.toObject()
      : { ...story };

  return {
    ...data,
    volume: category
      ? formatVolume(category.sortOrder)
      : data.volume,
  };
};

// Sort stories by category display order,
// followed by story display order.
const sortStoriesByCategory = async (stories: any[]) => {
  const categories = await Category.find().select(
    "name sortOrder"
  );

  const categoryOrder = new Map<string, number>();

  categories.forEach((category) => {
    categoryOrder.set(
      category.name.trim().toLowerCase(),
      category.sortOrder
    );
  });

  stories.sort((a, b) => {
    const aCategoryOrder =
      categoryOrder.get(a.category.trim().toLowerCase()) ??
      Number.MAX_SAFE_INTEGER;

    const bCategoryOrder =
      categoryOrder.get(b.category.trim().toLowerCase()) ??
      Number.MAX_SAFE_INTEGER;

    if (aCategoryOrder !== bCategoryOrder) {
      return aCategoryOrder - bCategoryOrder;
    }

    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }

    return (
      new Date(a.createdAt).getTime() -
      new Date(b.createdAt).getTime()
    );
  });

  return Promise.all(stories.map(serializeStory));
};

// ========================================
// ROUTE PARAMETER
// ========================================

const getStoryId = (req: Request): string | undefined => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// ========================================
// SLUG GENERATION
// ========================================

const generateUniqueSlug = async (
  value: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug =
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "client-story";

  let slug = baseSlug;
  let counter = 2;

  while (
    await ClientStory.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// ========================================
// PALETTE VALIDATION
// ========================================

const normalizePalette = (
  palette: unknown
): IClientStoryPalette | null => {
  if (
    !palette ||
    typeof palette !== "object" ||
    Array.isArray(palette)
  ) {
    return null;
  }

  const data = palette as Record<string, unknown>;

  const fields = [
    "bg",
    "motifColor",
    "fg",
    "accent",
    "tag",
  ] as const;

  const normalized = {} as IClientStoryPalette;

  for (const field of fields) {
    if (
      typeof data[field] !== "string" ||
      !(data[field] as string).trim()
    ) {
      return null;
    }

    normalized[field] = (data[field] as string).trim();
  }

  normalized.tag = normalized.tag.toUpperCase();

  return normalized;
};

// ========================================
// STRING VALIDATION
// ========================================

const isValidString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

// ========================================
// GET: ALL PUBLISHED STORIES (PUBLIC)
// ========================================

export const getClientStories = async (
  _req: Request,
  res: Response
) => {
  try {
    const stories = await ClientStory.find({
      status: "published",
    });

    const sortedStories = await sortStoriesByCategory(stories);

    res.status(200).json({
      success: true,
      count: sortedStories.length,
      data: sortedStories,
    });
  } catch (error) {
    console.error("Get client stories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch client stories",
    });
  }
};

// ========================================
// GET: SINGLE PUBLISHED STORY (PUBLIC)
// ========================================

export const getClientStoryBySlug = async (
  req: Request,
  res: Response
) => {
  try {
    const slug = req.params.slug;

    const story = await ClientStory.findOne({
      slug,
      status: "published",
    });

    if (!story) {
      res.status(404).json({
        success: false,
        message: "Client story not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: await serializeStory(story),
    });
  } catch (error) {
    console.error("Get client story error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch client story",
    });
  }
};

// ========================================
// GET: ALL STORIES (ADMIN)
// ========================================

export const getAllClientStories = async (
  _req: Request,
  res: Response
) => {
  try {
    const stories = await ClientStory.find();

    const sortedStories = await sortStoriesByCategory(stories);

    res.status(200).json({
      success: true,
      count: sortedStories.length,
      data: sortedStories,
    });
  } catch (error) {
    console.error("Get all client stories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch client stories",
    });
  }
};

// ========================================
// POST: CREATE CLIENT STORY (ADMIN)
// ========================================

export const createClientStory = async (
  req: Request,
  res: Response
) => {
  try {
    const body = req.body;

    const requiredFields = [
      "category",
      "client",
      "shortTitle",
      "deliverable",
      "snippet",
      "message",
      "reviewer",
      "credit",
    ];

    for (const field of requiredFields) {
      if (!isValidString(body[field])) {
        res.status(400).json({
          success: false,
          message: `${field} is required`,
        });
        return;
      }
    }

    // Validate category against the central Categories collection.
    const category = await getActiveCategory(body.category);

    if (!category) {
      res.status(400).json({
        success: false,
        message: "Selected category does not exist or is inactive",
      });
      return;
    }

    const palette = normalizePalette(body.palette);

    if (!palette) {
      res.status(400).json({
        success: false,
        message: "Invalid or incomplete story palette",
      });
      return;
    }

    const status: ClientStoryStatus =
      body.status === "published" ? "published" : "draft";

    if (
      body.status !== undefined &&
      !["draft", "published"].includes(body.status)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid publishing status",
      });
      return;
    }

    if (
      body.sortOrder !== undefined &&
      (typeof body.sortOrder !== "number" ||
        !Number.isFinite(body.sortOrder) ||
        body.sortOrder < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid display order",
      });
      return;
    }

    if (
      body.featured !== undefined &&
      typeof body.featured !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "Featured must be a boolean",
      });
      return;
    }

    const slug = await generateUniqueSlug(
      isValidString(body.slug) ? body.slug : body.client
    );

    const volume = formatVolume(category.sortOrder);

    const story = await ClientStory.create({
      slug,
      volume,
      category: category.name,
      client: body.client.trim(),
      shortTitle: body.shortTitle.trim(),
      deliverable: body.deliverable.trim(),
      snippet: body.snippet.trim(),
      message: body.message.trim(),
      reviewer: body.reviewer.trim(),
      credit: body.credit.trim(),
      palette,
      status,
      featured: body.featured === true,
      sortOrder: body.sortOrder ?? 0,
    });

    await logActivity(req, res, {
      module: "client_stories",
      action: "create",
      description: `Created client story: ${story.client}`,
      targetId: story._id.toString(),
      targetName: story.client,
    });

    if (story.status === "published") {
      await logActivity(req, res, {
        module: "client_stories",
        action: "publish",
        description: `Published client story: ${story.client}`,
        targetId: story._id.toString(),
        targetName: story.client,
      });
    }

    res.status(201).json({
      success: true,
      message: "Client story created successfully",
      data: await serializeStory(story),
    });
  } catch (error) {
    console.error("Create client story error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create client story",
    });
  }
};

// ========================================
// PUT: UPDATE CLIENT STORY (ADMIN)
// ========================================

export const updateClientStory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getStoryId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid client story ID",
      });
      return;
    }

    const story = await ClientStory.findById(id);

    if (!story) {
      res.status(404).json({
        success: false,
        message: "Client story not found",
      });
      return;
    }

    const body = req.body;
    const wasPublished = story.status === "published";

    // Volume is deliberately excluded.
    // It is calculated from the category display order.
    const stringFields = [
      "client",
      "shortTitle",
      "deliverable",
      "snippet",
      "message",
      "reviewer",
      "credit",
    ] as const;

    for (const field of stringFields) {
      if (body[field] !== undefined) {
        if (!isValidString(body[field])) {
          res.status(400).json({
            success: false,
            message: `${field} cannot be empty`,
          });
          return;
        }

        story[field] = body[field].trim();
      }
    }

    // Validate category only when a new category is submitted.
    if (body.category !== undefined) {
      const category = await getActiveCategory(body.category);

      if (!category) {
        res.status(400).json({
          success: false,
          message: "Selected category does not exist or is inactive",
        });
        return;
      }

      story.category = category.name;
      story.volume = formatVolume(category.sortOrder);
    }

    if (body.slug !== undefined) {
      if (!isValidString(body.slug)) {
        res.status(400).json({
          success: false,
          message: "Slug cannot be empty",
        });
        return;
      }

      story.slug = await generateUniqueSlug(body.slug, id);
    }

    if (body.palette !== undefined) {
      const palette = normalizePalette(body.palette);

      if (!palette) {
        res.status(400).json({
          success: false,
          message: "Invalid or incomplete story palette",
        });
        return;
      }

      story.palette = palette;
    }

    if (body.status !== undefined) {
      if (!["draft", "published"].includes(body.status)) {
        res.status(400).json({
          success: false,
          message: "Invalid publishing status",
        });
        return;
      }

      story.status = body.status;
    }

    if (body.featured !== undefined) {
      if (typeof body.featured !== "boolean") {
        res.status(400).json({
          success: false,
          message: "Featured must be a boolean",
        });
        return;
      }

      story.featured = body.featured;
    }

    if (body.sortOrder !== undefined) {
      if (
        typeof body.sortOrder !== "number" ||
        !Number.isFinite(body.sortOrder) ||
        body.sortOrder < 0
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid display order",
        });
        return;
      }

      story.sortOrder = body.sortOrder;
    }

    await story.save();

    await logActivity(req, res, {
      module: "client_stories",
      action: "update",
      description: `Updated client story: ${story.client}`,
      targetId: story._id.toString(),
      targetName: story.client,
    });

    if (wasPublished !== (story.status === "published")) {
      await logActivity(req, res, {
        module: "client_stories",
        action: story.status === "published" ? "publish" : "unpublish",
        description: `${story.status === "published" ? "Published" : "Unpublished"} client story: ${story.client}`,
        targetId: story._id.toString(),
        targetName: story.client,
      });
    }

    res.status(200).json({
      success: true,
      message: "Client story updated successfully",
      data: await serializeStory(story),
    });
  } catch (error) {
    console.error("Update client story error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update client story",
    });
  }
};

// ========================================
// PATCH: PUBLISH / UNPUBLISH CLIENT STORY
// ========================================

export const updateClientStoryStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getStoryId(req);
    const { status } = req.body;

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid client story ID",
      });
      return;
    }

    if (!["draft", "published"].includes(status)) {
      res.status(400).json({
        success: false,
        message: "Status must be draft or published",
      });
      return;
    }

    const story = await ClientStory.findById(id);

    if (!story) {
      res.status(404).json({
        success: false,
        message: "Client story not found",
      });
      return;
    }

    if (story.status === status) {
      res.status(200).json({
        success: true,
        message: `Client story is already ${status}`,
        data: await serializeStory(story),
      });
      return;
    }

    story.status = status;
    await story.save();

    await logActivity(req, res, {
      module: "client_stories",
      action: status === "published" ? "publish" : "unpublish",
      description: `${status === "published" ? "Published" : "Unpublished"} client story: ${story.client}`,
      targetId: story._id.toString(),
      targetName: story.client,
    });

    res.status(200).json({
      success: true,
      message: `Client story ${status === "published" ? "published" : "unpublished"} successfully`,
      data: await serializeStory(story),
    });
  } catch (error) {
    console.error("Update client story status error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update client story status",
    });
  }
};

// ========================================
// DELETE: CLIENT STORY (ADMIN)
// ========================================

export const deleteClientStory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getStoryId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid client story ID",
      });
      return;
    }

    const story = await ClientStory.findByIdAndDelete(id);

    if (!story) {
      res.status(404).json({
        success: false,
        message: "Client story not found",
      });
      return;
    }

    await logActivity(req, res, {
      module: "client_stories",
      action: "delete",
      description: `Deleted client story: ${story.client}`,
      targetId: story._id.toString(),
      targetName: story.client,
    });

    res.status(200).json({
      success: true,
      message: "Client story deleted successfully",
    });
  } catch (error) {
    console.error("Delete client story error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete client story",
    });
  }
};
