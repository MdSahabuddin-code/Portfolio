
import { Request, Response } from "express";
import mongoose from "mongoose";

import TeamMember from "../models/TeamMember";

// ========================================
// GET PUBLIC TEAM MEMBERS
// ========================================

export const getTeamMembers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const members = await TeamMember.find({ isActive: true })
      .sort({ displayOrder: 1, createdAt: 1 });

    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    console.error("Get team members error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch team members",
    });
  }
};

// ========================================
// GET ALL TEAM MEMBERS (ADMIN)
// ========================================

export const getAllTeamMembers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const members = await TeamMember.find()
      .sort({ displayOrder: 1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: members.length,
      data: members,
    });
  } catch (error) {
    console.error("Get all team members error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch team members",
    });
  }
};

// ========================================
// CREATE TEAM MEMBER
// ========================================

export const createTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      name,
      role,
      bio,
      image,
      skills,
      socialLinks,
      isActive,
      displayOrder,
    } = req.body;

    // Validate name
    if (!name || typeof name !== "string" || !name.trim()) {
      res.status(400).json({
        success: false,
        message: "Team member name is required",
      });
      return;
    }

    // Validate role
    if (!role || typeof role !== "string" || !role.trim()) {
      res.status(400).json({
        success: false,
        message: "Team member role is required",
      });
      return;
    }

    // Validate bio
    if (bio !== undefined && typeof bio !== "string") {
      res.status(400).json({
        success: false,
        message: "Bio must be a string",
      });
      return;
    }

    // Validate image
    if (image !== undefined && typeof image !== "string") {
      res.status(400).json({
        success: false,
        message: "Image must be a string",
      });
      return;
    }

    // Validate skills
    if (
      skills !== undefined &&
      (!Array.isArray(skills) ||
        !skills.every(
          (skill: unknown) =>
            typeof skill === "string" && skill.trim()
        ))
    ) {
      res.status(400).json({
        success: false,
        message: "Skills must be an array of non-empty strings",
      });
      return;
    }

    // Validate social links
    if (
      socialLinks !== undefined &&
      (!socialLinks ||
        typeof socialLinks !== "object" ||
        Array.isArray(socialLinks))
    ) {
      res.status(400).json({
        success: false,
        message: "Social links must be an object",
      });
      return;
    }

    // Validate isActive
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

    // Validate displayOrder
    if (
      displayOrder !== undefined &&
      (!Number.isInteger(displayOrder) || displayOrder < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Display order must be a non-negative integer",
      });
      return;
    }

    // Create team member
    const member = await TeamMember.create({
      name: name.trim(),
      role: role.trim(),
      bio,
      image,
      skills,
      socialLinks,
      isActive,
      displayOrder,
    });

    res.status(201).json({
      success: true,
      message: "Team member created successfully",
      data: member,
    });
  } catch (error) {
    console.error("Create team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to create team member",
    });
  }
};

// ========================================
// UPDATE TEAM MEMBER
// ========================================

export const updateTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    // Validate MongoDB ID
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid team member ID",
      });
      return;
    }

    const member = await TeamMember.findById(id);

    if (!member) {
      res.status(404).json({
        success: false,
        message: "Team member not found",
      });
      return;
    }

    const {
      name,
      role,
      bio,
      image,
      skills,
      socialLinks,
      isActive,
      displayOrder,
    } = req.body;

    // Validate name
    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Team member name cannot be empty",
      });
      return;
    }

    // Validate role
    if (
      role !== undefined &&
      (typeof role !== "string" || !role.trim())
    ) {
      res.status(400).json({
        success: false,
        message: "Team member role cannot be empty",
      });
      return;
    }

    // Validate bio
    if (bio !== undefined && typeof bio !== "string") {
      res.status(400).json({
        success: false,
        message: "Bio must be a string",
      });
      return;
    }

    // Validate image
    if (image !== undefined && typeof image !== "string") {
      res.status(400).json({
        success: false,
        message: "Image must be a string",
      });
      return;
    }

    // Validate skills
    if (
      skills !== undefined &&
      (!Array.isArray(skills) ||
        !skills.every(
          (skill: unknown) =>
            typeof skill === "string" && skill.trim()
        ))
    ) {
      res.status(400).json({
        success: false,
        message: "Skills must be an array of non-empty strings",
      });
      return;
    }

    // Validate social links
    if (
      socialLinks !== undefined &&
      (!socialLinks ||
        typeof socialLinks !== "object" ||
        Array.isArray(socialLinks))
    ) {
      res.status(400).json({
        success: false,
        message: "Social links must be an object",
      });
      return;
    }

    // Validate isActive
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

    // Validate displayOrder
    if (
      displayOrder !== undefined &&
      (!Number.isInteger(displayOrder) || displayOrder < 0)
    ) {
      res.status(400).json({
        success: false,
        message: "Display order must be a non-negative integer",
      });
      return;
    }

    // Update basic fields
    if (name !== undefined) member.name = name.trim();
    if (role !== undefined) member.role = role.trim();
    if (bio !== undefined) member.bio = bio.trim();
    if (image !== undefined) member.image = image.trim();

    if (skills !== undefined) {
      member.skills = skills.map((skill: string) => skill.trim());
    }

    // Update social links
    if (socialLinks !== undefined) {
      const allowedKeys = ["github", "linkedin", "website"];

      for (const key of Object.keys(socialLinks)) {
        if (!allowedKeys.includes(key)) {
          res.status(400).json({
            success: false,
            message: `Unsupported social link field: ${key}`,
          });
          return;
        }

        if (typeof socialLinks[key] !== "string") {
          res.status(400).json({
            success: false,
            message: `${key} link must be a string`,
          });
          return;
        }
      }

      member.socialLinks = {
        github:
          socialLinks.github !== undefined
            ? socialLinks.github.trim()
            : member.socialLinks.github,

        linkedin:
          socialLinks.linkedin !== undefined
            ? socialLinks.linkedin.trim()
            : member.socialLinks.linkedin,

        website:
          socialLinks.website !== undefined
            ? socialLinks.website.trim()
            : member.socialLinks.website,
      };
    }

    if (isActive !== undefined) {
      member.isActive = isActive;
    }

    if (displayOrder !== undefined) {
      member.displayOrder = displayOrder;
    }

    await member.save();

    res.status(200).json({
      success: true,
      message: "Team member updated successfully",
      data: member,
    });
  } catch (error) {
    console.error("Update team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to update team member",
    });
  }
};

// ========================================
// DELETE TEAM MEMBER
// ========================================

export const deleteTeamMember = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    // Validate MongoDB ID
    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid team member ID",
      });
      return;
    }

    const member = await TeamMember.findById(id);

    if (!member) {
      res.status(404).json({
        success: false,
        message: "Team member not found",
      });
      return;
    }

    await member.deleteOne();

    res.status(200).json({
      success: true,
      message: "Team member deleted successfully",
    });
  } catch (error) {
    console.error("Delete team member error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to delete team member",
    });
  }
};
