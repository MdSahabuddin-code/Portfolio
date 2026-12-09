
import { Request, Response, NextFunction } from "express";
import {
  AdminPermission,
} from "../models/Admin";

export const requireSuperAdmin = (
  _req: Request,
  res: Response,
  next: NextFunction
) => {
  if (res.locals.admin?.role !== "super_admin") {
    res.status(403).json({
      success: false,
      message: "Super Admin access is required.",
    });
    return;
  }

  next();
};

export const requirePermission = (
  permission: AdminPermission
) => {
  return (
    _req: Request,
    res: Response,
    next: NextFunction
  ) => {
    const admin = res.locals.admin;

    if (!admin) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    // Super Admins bypass individual permission checks.
    if (admin.role === "super_admin") {
      next();
      return;
    }

    const permissions: string[] = admin.permissions ?? [];

    if (!permissions.includes(permission)) {
      res.status(403).json({
        success: false,
        message: "You do not have permission to perform this action.",
        requiredPermission: permission,
      });
      return;
    }

    next();
  };
};
