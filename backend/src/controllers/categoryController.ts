
import { Request, Response } from "express";
import mongoose from "mongoose";

import Category from "../models/Category";
import Project from "../models/Projects";
import ClientStory from "../models/ClientStory";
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
// SORT CATEGORIES
// ========================================

const sortCategories = (
  categories: Awaited<ReturnType<typeof Category.find>>
) => {
  return categories.sort((a, b) => {
    const aOrder =
      Number.isInteger(a.sortOrder) && a.sortOrder > 0
        ? a.sortOrder
        : 0;

    const bOrder =
      Number.isInteger(b.sortOrder) && b.sortOrder > 0
        ? b.sortOrder
        : 0;

    // Legacy categories without an order come first.
    if (aOrder === 0 && bOrder !== 0) return -1;
    if (bOrder === 0 && aOrder !== 0) return 1;

    // Preserve existing display order.
    if (aOrder !== bOrder) {
      return aOrder - bOrder;
    }

    // Use creation date to resolve duplicate positions.
    const aDate = a.createdAt?.getTime() ?? 0;
    const bDate = b.createdAt?.getTime() ?? 0;

    return aDate - bDate;
  });
};

// ========================================
// SAVE SEQUENTIAL CATEGORY ORDER
// ========================================

const saveCategoryOrder = async (
  categories: Awaited<ReturnType<typeof Category.find>>
) => {
  if (categories.length === 0) return;

  const operations = categories.map((category, index) => {
    const nextOrder = index + 1;

    category.sortOrder = nextOrder;

    return {
      updateOne: {
        filter: { _id: category._id },
        update: {
          $set: {
            sortOrder: nextOrder,
          },
        },
      },
    };
  });

  await Category.bulkWrite(operations, {
    ordered: true,
  });
};

// ========================================
// GET CATEGORIES IN DISPLAY ORDER
// ========================================

const getCategoriesInDisplayOrder = async () => {
  const categories = await Category.find();

  sortCategories(categories);

  // Normalize legacy and duplicate positions.
  await saveCategoryOrder(categories);

  return categories;
};

// ========================================
// GET: FETCH ACTIVE CATEGORIES (PUBLIC)
// ========================================

export const getCategories = async (
  _req: Request,
  res: Response
) => {
  try {
    const orderedCategories =
      await getCategoriesInDisplayOrder();

    const categories = orderedCategories.filter(
      (category) => category.isActive
    );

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
    const categories =
      await getCategoriesInDisplayOrder();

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
    const {
      name,
      description,
      isActive,
      sortOrder,
    } = req.body;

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

    if (
      sortOrder !== undefined &&
      (!Number.isInteger(sortOrder) || sortOrder < 1)
    ) {
      res.status(400).json({
        success: false,
        message: "Sort order must be a positive integer",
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

    const categories =
      await getCategoriesInDisplayOrder();

    const finalSortOrder =
      sortOrder ?? categories.length + 1;

    if (finalSortOrder > categories.length + 1) {
      res.status(400).json({
        success: false,
        message: `Sort order cannot exceed ${categories.length + 1}`,
      });
      return;
    }

    const slug = await generateUniqueSlug(trimmedName);

    // Create at the end first.
    const category = await Category.create({
      name: trimmedName,
      nameKey,
      slug,
      description: description?.trim() || "",
      isActive: isActive !== false,
      sortOrder: categories.length + 1,
    });

    // Insert into the requested position.
    categories.splice(
      finalSortOrder - 1,
      0,
      category
    );

    // Renumber every category.
    await saveCategoryOrder(categories);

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

    const orderedCategories =
      await getCategoriesInDisplayOrder();

    const currentIndex = orderedCategories.findIndex(
      (item) => item._id.toString() === id
    );

    if (currentIndex === -1) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    const category = orderedCategories[currentIndex];

    const {
      name,
      description,
      isActive,
      sortOrder,
    } = req.body;

    const previousName = category.name;
    const previousIsActive = category.isActive;

    // ========================================
    // VALIDATE DISPLAY ORDER
    // ========================================

    if (sortOrder !== undefined) {
      if (
        !Number.isInteger(sortOrder) ||
        sortOrder < 1
      ) {
        res.status(400).json({
          success: false,
          message: "Sort order must be a positive integer",
        });
        return;
      }

      if (sortOrder > orderedCategories.length) {
        res.status(400).json({
          success: false,
          message: `Sort order cannot exceed ${orderedCategories.length}`,
        });
        return;
      }
    }

    // ========================================
    // CATEGORY NAME
    // ========================================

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

    // ========================================
    // CATEGORY DESCRIPTION
    // ========================================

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

    // ========================================
    // CATEGORY STATUS
    // ========================================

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

    // ========================================
    // SAVE CATEGORY DETAILS
    // ========================================

    await category.save();

    // ========================================
    // MOVE CATEGORY IF ORDER CHANGED
    // ========================================

    if (
      sortOrder !== undefined &&
      sortOrder !== currentIndex + 1
    ) {
      const [movedCategory] =
        orderedCategories.splice(currentIndex, 1);

      orderedCategories.splice(
        sortOrder - 1,
        0,
        movedCategory
      );

      await saveCategoryOrder(orderedCategories);
    }

    // ========================================
    // SYNC CATEGORY NAME WITH ASSIGNED RECORDS
    // ========================================

    if (previousName !== category.name) {
      const [projectResult, storyResult] = await Promise.all([
        Project.updateMany(
          { category: previousName },
          { $set: { category: category.name } }
        ),

        ClientStory.updateMany(
          { category: previousName },
          { $set: { category: category.name } }
        ),
      ]);

      console.log("Category rename synchronization:", {
        previousName,
        newName: category.name,
        projectsUpdated: projectResult.modifiedCount,
        clientStoriesUpdated: storyResult.modifiedCount,
      });
    }

    // ========================================
    // ACTIVITY LOG: UPDATE
    // ========================================

    await logActivity(req, res, {
      module: "categories",
      action: "update",
      description: `Updated category: ${category.name}`,
      targetId: category._id.toString(),
      targetName: category.name,
    });

    // ========================================
    // ACTIVITY LOG: ACTIVATE / DEACTIVATE
    // ========================================

    if (previousIsActive !== category.isActive) {
      await logActivity(req, res, {
        module: "categories",
        action: category.isActive ? "activate" : "deactivate",
        description: `${category.isActive ? "Activated" : "Deactivated"} category: ${category.name}`,
        targetId: category._id.toString(),
        targetName: category.name,
      });
    }

    // Fetch updated category data.
    const updatedCategory = await Category.findById(id);

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: updatedCategory,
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

    const orderedCategories =
      await getCategoriesInDisplayOrder();

    const category = orderedCategories.find(
      (item) => item._id.toString() === id
    );

    if (!category) {
      res.status(404).json({
        success: false,
        message: "Category not found",
      });
      return;
    }

    // ========================================
    // CHECK CATEGORY ASSIGNMENTS
    // ========================================

    const [assignedProjects, assignedStories] = await Promise.all([
      Project.countDocuments({
        category: category.name,
      }),

      ClientStory.countDocuments({
        category: category.name,
      }),
    ]);

    if (assignedProjects > 0 || assignedStories > 0) {
      res.status(409).json({
        success: false,
        message:
          "This category is assigned to projects or client stories. Remove those assignments before deleting it.",
        data: {
          assignedProjects,
          assignedStories,
        },
      });
      return;
    }

    // ========================================
    // DELETE CATEGORY
    // ========================================

    await category.deleteOne();

    // Remove category from the list.
    const remainingCategories = orderedCategories.filter(
      (item) => item._id.toString() !== id
    );

    // Renumber remaining categories.
    await saveCategoryOrder(remainingCategories);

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
