
import { Request, Response } from "express";
import Admin from "../models/Admin";

import {
  comparePassword,
  generateAuthToken,
  hashPassword,
} from "../services/authService";

import { logActivity } from "../services/activityLogService";

const COOKIE_NAME = "sdevworks_admin_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

// ========================================
// POST: ADMIN LOGIN
// ========================================

export const loginAdmin = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({
      email: normalizedEmail,
    }).select("+passwordHash");

    if (!admin || !admin.isActive) {
      await logActivity(req, res, {
        module: "auth",
        action: "failed_login",
        description: `Failed login attempt for ${normalizedEmail}`,
        targetName: normalizedEmail,
      });

      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isPasswordValid = await comparePassword(
      password,
      admin.passwordHash
    );

    if (!isPasswordValid) {
      await logActivity(req, res, {
        module: "auth",
        action: "failed_login",
        description: `Failed login attempt for ${normalizedEmail}`,
        targetId: admin._id.toString(),
        targetName: admin.name,
      });

      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const shouldRemember = rememberMe === true;

    const token = generateAuthToken(
      admin._id.toString(),
      admin.role,
      shouldRemember
    );

    const rememberCookieOptions = shouldRemember
      ? { maxAge: 30 * 24 * 60 * 60 * 1000 }
      : {};

    res.cookie(COOKIE_NAME, token, {
      ...cookieOptions,
      ...rememberCookieOptions,
    });

    res.locals.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions,
    };

    await logActivity(req, res, {
      module: "auth",
      action: "login",
      description: `${admin.name} logged in successfully`,
      targetId: admin._id.toString(),
      targetName: admin.name,
    });

    res.status(200).json({
      success: true,
      message: "Admin login successful",
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// ========================================
// POST: ADMIN LOGOUT
// ========================================

export const logoutAdmin = async (
  req: Request,
  res: Response
) => {
  await logActivity(req, res, {
    module: "auth",
    action: "logout",
    description: `${res.locals.admin?.name || "Administrator"} logged out`,
    targetId: res.locals.admin?.id,
    targetName: res.locals.admin?.name,
  });

  res.clearCookie(COOKIE_NAME, cookieOptions);

  res.status(200).json({
    success: true,
    message: "Admin logout successful",
  });
};

// ========================================
// GET: CURRENTLY LOGGED-IN ADMIN
// ========================================

export const getCurrentAdmin = async (
  _req: Request,
  res: Response
) => {
  try {
    const adminId = res.locals.admin?.id;

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Include isActive because it is checked below.
    const admin = await Admin.findById(adminId).select(
      "name email role permissions recoveryEmail recoveryEmailVerifiedAt isActive"
    );

    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
        recoveryEmail: admin.recoveryEmail || "",
        recoveryEmailVerified: Boolean(
          admin.recoveryEmail && admin.recoveryEmailVerifiedAt
        ),
        recoveryEmailVerifiedAt: admin.recoveryEmailVerifiedAt || null,
      },
    });
  } catch (error) {
    console.error("Get current admin error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve administrator information.",
    });
  }
};

// ========================================
// PUT: UPDATE ADMIN PROFILE
// ========================================

export const updateAdminProfile = async (
  req: Request,
  res: Response
) => {
  try {
    const { name, email } = req.body ?? {};

    if (
      typeof name !== "string" ||
      typeof email !== "string"
    ) {
      res.status(400).json({
        success: false,
        message: "Name and email are required.",
      });
      return;
    }

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2 || trimmedName.length > 80) {
      res.status(400).json({
        success: false,
        message: "Name must be between 2 and 80 characters.",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      normalizedEmail.length > 254 ||
      !emailPattern.test(normalizedEmail)
    ) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
      return;
    }

    const adminId = res.locals.admin?.id;

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
      _id: { $ne: adminId },
    });

    if (existingAdmin) {
      res.status(409).json({
        success: false,
        message: "This email address is already in use.",
      });
      return;
    }

    const admin = await Admin.findById(adminId);

    if (!admin || !admin.isActive) {
      res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    admin.name = trimmedName;
    admin.email = normalizedEmail;

    await admin.save();

    res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({
        success: false,
        message: "This email address is already in use.",
      });
      return;
    }

    console.error("Admin profile update error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update profile. Please try again.",
    });
  }
};

// ========================================
// PUT: CHANGE ADMIN PASSWORD
// ========================================

export const changeAdminPassword = async (
  req: Request,
  res: Response
) => {
  try {
    const { currentPassword, newPassword } = req.body ?? {};

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      !currentPassword ||
      !newPassword
    ) {
      res.status(400).json({
        success: false,
        message: "Current password and new password are required.",
      });
      return;
    }

    if (newPassword.length < 8) {
      res.status(400).json({
        success: false,
        message: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (Buffer.byteLength(newPassword, "utf8") > 72) {
      res.status(400).json({
        success: false,
        message: "New password must not exceed 72 bytes.",
      });
      return;
    }

    const adminId = res.locals.admin?.id;

    if (!adminId) {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in again.",
      });
      return;
    }

    const admin = await Admin.findById(adminId).select("+passwordHash");

    if (!admin || !admin.isActive) {
      res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    const isCurrentPasswordValid = await comparePassword(
      currentPassword,
      admin.passwordHash
    );

    if (!isCurrentPasswordValid) {
      res.status(400).json({
        success: false,
        message: "Current password is incorrect.",
      });
      return;
    }

    const isSamePassword = await comparePassword(
      newPassword,
      admin.passwordHash
    );

    if (isSamePassword) {
      res.status(400).json({
        success: false,
        message: "New password must be different from your current password.",
      });
      return;
    }

    admin.passwordHash = await hashPassword(newPassword);

    admin.passwordChangedAt = new Date(
      Math.floor(Date.now() / 1000) * 1000
    );

    await admin.save();

    res.clearCookie(COOKIE_NAME, cookieOptions);

    res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    console.error("Admin password change error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to change password. Please try again.",
    });
  }
};
