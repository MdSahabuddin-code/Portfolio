
import { Request, Response } from "express";
import ActivityLog, {
  ActivityModule,
  ActivityAction,
} from "../models/ActivityLog";

interface LogActivityOptions {
  module: ActivityModule;
  action: ActivityAction;
  description: string;
  targetId?: string;
  targetName?: string;
  metadata?: Record<string, unknown>;
}

export const logActivity = async (
  req: Request,
  res: Response,
  options: LogActivityOptions
): Promise<void> => {
  try {
    const admin = res.locals.admin;

    await ActivityLog.create({
      admin: admin?.id || null,
      adminName: admin?.name || "Unknown Administrator",
      adminEmail: admin?.email || "unknown",
      module: options.module,
      action: options.action,
      description: options.description,
      targetId: options.targetId,
      targetName: options.targetName,
      ipAddress: req.ip,
      userAgent: req.get("user-agent") || "",
      metadata: options.metadata || {},
    });
  } catch (error) {
    console.error("Activity logging failed:", error);
  }
};
