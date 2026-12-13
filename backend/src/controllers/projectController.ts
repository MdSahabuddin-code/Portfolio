
import { Request, Response } from "express";
import mongoose from "mongoose";
import Project from "../models/Projects";
import { logActivity } from "../services/activityLogService";

// Generate a unique URL-friendly slug
const generateUniqueSlug = async (
  title: string,
  excludeId?: string
): Promise<string> => {
  const baseSlug =
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "project";

  let slug = baseSlug;
  let counter = 2;

  while (
    await Project.findOne({
      slug,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
};

// Normalize Express route parameter to a single string
const getProjectId = (req: Request): string | undefined => {
  const id = req.params.id;

  if (Array.isArray(id)) {
    return id[0];
  }

  return id;
};

// GET: Fetch all published projects (Public)
export const getProjects = async (_req: Request, res: Response) => {
  try {
    const projects = await Project.find({ published: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// GET: Fetch a single published project by slug (Public)
export const getProjectBySlug = async (
  req: Request,
  res: Response
) => {
  try {
    const project = await Project.findOne({
      slug: req.params.slug,
      published: true,
    });

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch project",
    });
  }
};

// GET: Fetch all projects, including drafts (Admin)
export const getAllProjects = async (_req: Request, res: Response) => {
  try {
    const projects = await Project.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error("Get all projects error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch projects",
    });
  }
};

// POST: Create a project (Admin)
export const createProject = async (req: Request, res: Response) => {
  try {
    const {
      title,
      description,
      category,
      technologies,
      developers,
      githubUrl,
      youtubeUrl,
      liveUrl,
      thumbnail,
      images,
      featured,
      published,
    } = req.body;

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof description !== "string" ||
      !description.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      res.status(400).json({
        success: false,
        message: "Title, description and category are required",
      });
      return;
    }

    const slug = await generateUniqueSlug(title);

    const project = await Project.create({
      title: title.trim(),
      slug,
      description: description.trim(),
      category: category.trim(),
      technologies: Array.isArray(technologies) ? technologies : [],
      developers: Array.isArray(developers) ? developers : [],
      githubUrl: githubUrl || "",
      youtubeUrl: youtubeUrl || "",
      liveUrl: liveUrl || "",
      thumbnail: thumbnail || "",
      images: Array.isArray(images) ? images : [],
      featured: featured === true,
      published: published === true,
    });

    await logActivity(req, res, {
      module: "projects",
      action: "create",
      description: `Created project: ${project.title}`,
      targetId: project._id.toString(),
      targetName: project.title,
    });

    if (project.published) {
      await logActivity(req, res, {
        module: "projects",
        action: "publish",
        description: `Published project: ${project.title}`,
        targetId: project._id.toString(),
        targetName: project.title,
      });
    }

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create project",
    });
  }
};

// PUT: Update a project (Admin)
export const updateProject = async (req: Request, res: Response) => {
  try {
    const id = getProjectId(req);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Project ID is required",
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const existingProject = await Project.findById(id);

    if (!existingProject) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    const wasPublished = existingProject.published;
    const body = req.body;

    const updates: {
      title?: string;
      slug?: string;
      description?: string;
      category?: string;
      technologies?: string[];
      developers?: string[];
      githubUrl?: string;
      youtubeUrl?: string;
      liveUrl?: string;
      thumbnail?: string;
      images?: string[];
      featured?: boolean;
      published?: boolean;
    } = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        res.status(400).json({
          success: false,
          message: "Project title cannot be empty",
        });
        return;
      }

      updates.title = body.title.trim();

      if (updates.title !== existingProject.title) {
        updates.slug = await generateUniqueSlug(
          body.title.trim(),
          id
        );
      }
    }

    if (body.description !== undefined) {
      updates.description = body.description;
    }

    if (body.category !== undefined) {
      updates.category = body.category;
    }

    if (body.technologies !== undefined) {
      updates.technologies = body.technologies;
    }

    if (body.developers !== undefined) {
      updates.developers = body.developers;
    }

    if (body.githubUrl !== undefined) {
      updates.githubUrl = body.githubUrl;
    }

    if (body.youtubeUrl !== undefined) {
      updates.youtubeUrl = body.youtubeUrl;
    }

    if (body.liveUrl !== undefined) {
      updates.liveUrl = body.liveUrl;
    }

    if (body.thumbnail !== undefined) {
      updates.thumbnail = body.thumbnail;
    }

    if (body.images !== undefined) {
      updates.images = body.images;
    }

    if (body.featured !== undefined) {
      updates.featured = body.featured === true;
    }

    if (body.published !== undefined) {
      updates.published = body.published === true;
    }

    const updatedProject = await Project.findByIdAndUpdate(
      id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedProject) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    await logActivity(req, res, {
      module: "projects",
      action: "update",
      description: `Updated project: ${updatedProject.title}`,
      targetId: updatedProject._id.toString(),
      targetName: updatedProject.title,
    });

    // Record publishing status changes separately
    if (body.published !== undefined && wasPublished !== updatedProject.published) {
      await logActivity(req, res, {
        module: "projects",
        action: updatedProject.published ? "publish" : "unpublish",
        description: `${updatedProject.published ? "Published" : "Unpublished"} project: ${updatedProject.title}`,
        targetId: updatedProject._id.toString(),
        targetName: updatedProject.title,
      });
    }

    res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: updatedProject,
    });
  } catch (error) {
    console.error("Update project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update project",
    });
  }
};

// DELETE: Delete a project (Admin)
export const deleteProject = async (req: Request, res: Response) => {
  try {
    const id = getProjectId(req);

    if (!id) {
      res.status(400).json({
        success: false,
        message: "Project ID is required",
      });
      return;
    }

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
      return;
    }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      res.status(404).json({
        success: false,
        message: "Project not found",
      });
      return;
    }

    await logActivity(req, res, {
      module: "projects",
      action: "delete",
      description: `Deleted project: ${project.title}`,
      targetId: project._id.toString(),
      targetName: project.title,
    });

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete project",
    });
  }
};
