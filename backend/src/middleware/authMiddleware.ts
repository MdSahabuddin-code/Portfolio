
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import Admin from "../models/Admin";

const COOKIE_NAME = "sdevworks_admin_token";

export const protectAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token || typeof token !== "string") {
      res.status(401).json({
        success: false,
        message: "Authentication required. Please log in.",
      });
      return;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is missing");
    }

    const decoded = jwt.verify(token, jwtSecret);

    if (
      typeof decoded === "string" ||
      typeof decoded.adminId !== "string" ||
      !decoded.adminId ||
      typeof decoded.iat !== "number"
    ) {
      res.status(401).json({
        success: false,
        message: "Invalid authentication token.",
      });
      return;
    }

    // Always retrieve the current account and permissions from MongoDB.
    const admin = await Admin.findById(decoded.adminId).select(
      "_id name email role permissions isActive passwordChangedAt"
    );

    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        message: "Admin account is unavailable.",
      });
      return;
    }

    // Invalidate sessions created before a password change.
    if (
      admin.passwordChangedAt &&
      decoded.iat * 1000 < admin.passwordChangedAt.getTime()
    ) {
      res.status(401).json({
        success: false,
        message: "Your password has changed. Please log in again.",
      });
      return;
    }

    // Validate the current database role.
    const allowedRoles = [
      "super_admin",
      "admin",
      "editor",
      "viewer",
    ];

    if (!allowedRoles.includes(admin.role)) {
      res.status(403).json({
        success: false,
        message: "Your account has an invalid role.",
      });
      return;
    }

    // Make authenticated admin information available to controllers
    // and permission middleware.
    res.locals.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      permissions: admin.permissions ?? [],
    };

    next();
  } catch (error) {
    if (
      error instanceof jwt.JsonWebTokenError ||
      error instanceof jwt.TokenExpiredError
    ) {
      res.status(401).json({
        success: false,
        message: "Session is invalid or expired. Please log in again.",
      });
      return;
    }

    console.error("Admin authentication error:", error);

    res.status(500).json({
      success: false,
      message: "Authentication failed.",
    });
  }
};
