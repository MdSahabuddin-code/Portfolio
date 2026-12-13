
import { Request, Response } from "express";
import mongoose from "mongoose";

import Category from "../models/Category";
import Project from "../models/Projects";
import { logActivity } from "../services/activityLogService";

// ========================================
// GENERATE UNIQUE CATEGORY SLUG
// ========================================

const generateUniqueSlug = async (
  name: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug =
    name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "category";

  let slug = baseSlug;
  let counter = 2;

  while (
    await Category.findOne({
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
// GET CATEGORY ID
// ========================================

const getCategoryId = (req: Request): string | undefined => {
  const id = req.params.id;

  return Array.isArray(id) ? id[0] : id;
};

// ========================================
// GET: FETCH ACTIVE CATEGORIES (PUBLIC)
// ========================================

export const getCategories = async (
  _req: Request,
  res: Response
) => {
  try {
    const categories = await Category.find({
      isActive: true,
    }).sort({ name: 1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get categories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// ========================================
// GET: FETCH ALL CATEGORIES (ADMIN)
// ========================================

export const getAllCategories = async (
  _req: Request,
  res: Response
) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    });
  } catch (error) {
    console.error("Get all categories error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch categories",
    });
  }
};

// ========================================
// POST: CREATE CATEGORY (ADMIN)
// ========================================

export const createCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, description, isActive } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Category name is required",
      });
      return;
    }

    if (
      description !== undefined &&
      typeof description !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Description must be a string",
      });
      return;
    }

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
      return;
    }

    const trimmedName = name.trim();
    const nameKey = trimmedName.toLowerCase();

    const existingCategory = await Category.findOne({
      nameKey,
    });

    if (existingCategory) {
      res.status(409).json({
        success: false,
        message: "A category with this name already exists",
      });
      return;
    }

    const slug = await generateUniqueSlug(trimmedName);

    const category = await Category.create({
      name: trimmedName,
      nameKey,
      slug,
      description: description?.trim() || "",
      isActive: isActive !== false,
    });

    await logActivity(req, res, {
      module: "categories",
      action: "create",
      description: `Created category: ${category.name}`,
      targetId: category._id.toString(),
      targetName: category.name,
    });

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    console.error("Create category error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to create category",
    });
  }
};

// ========================================
// PUT: UPDATE CATEGORY (ADMIN)
// ========================================

export const updateCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getCategoryId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Valid category ID is required",
      });
      return;
    }

    const category = await Category.findById(id);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    const { name, description, isActive } = req.body;
    const previousName = category.name;
    const previousIsActive = category.isActive;

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        res.status(400).json({
          success: false,
          message: "Category name cannot be empty",
        });
        return;
      }

      const trimmedName = name.trim();
      const nameKey = trimmedName.toLowerCase();

      const duplicate = await Category.findOne({
        nameKey,
        _id: { $ne: id },
      });

      if (duplicate) {
        res.status(409).json({
          success: false,
          message: "A category with this name already exists",
        });
        return;
      }

      const nameChanged = trimmedName !== category.name;

      category.name = trimmedName;
      category.nameKey = nameKey;

      if (nameChanged) {
        category.slug = await generateUniqueSlug(
          trimmedName,
          id
        );
      }
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        res.status(400).json({
          success: false,
          message: "Description must be a string",
        });
        return;
      }

      category.description = description.trim();
    }

    if (isActive !== undefined) {
      if (typeof isActive !== "boolean") {
        res.status(400).json({
          success: false,
          message: "isActive must be a boolean",
        });
        return;
      }

      category.isActive = isActive;
    }

    await category.save();

    await logActivity(req, res, {
      module: "categories",
      action: "update",
      description: `Updated category: ${category.name}`,
      targetId: category._id.toString(),
      targetName: category.name,
    });

    if (previousIsActive !== category.isActive) {
      await logActivity(req, res, {
        module: "categories",
        action: category.isActive ? "activate" : "deactivate",
        description: `${category.isActive ? "Activated" : "Deactivated"} category: ${category.name}`,
        targetId: category._id.toString(),
        targetName: category.name,
      });
    }

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    console.error("Update category error:", error);

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      res.status(409).json({
        success: false,
        message: "A category with this name or slug already exists",
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: "Failed to update category",
    });
  }
};

// ========================================
// DELETE: DELETE CATEGORY (ADMIN)
// ========================================

export const deleteCategory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getCategoryId(req);

    if (!id || !mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Valid category ID is required",
      });
      return;
    }

    const category = await Category.findById(id);

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    const assignedProjects = await Project.countDocuments({
      category: category.name,
    });

    if (assignedProjects > 0) {
      res.status(409).json({
        success: false,
        message:
          "This category is assigned to projects. Remove those assignments before deleting it.",
      });
      return;
    }

    await category.deleteOne();

    await logActivity(req, res, {
      module: "categories",
      action: "delete",
      description: `Deleted category: ${category.name}`,
      targetId: category._id.toString(),
      targetName: category.name,
    });

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    console.error("Delete category error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete category",
    });
  }
};
