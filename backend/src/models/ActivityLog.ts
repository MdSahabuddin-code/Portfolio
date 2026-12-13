
import mongoose, { Document, Schema } from "mongoose";

export type ActivityModule =
  | "auth"
  | "projects"
  | "categories"
  | "team_members"
  | "media"
  | "admin_users";

export type ActivityAction =
  | "login"
  | "logout"
  | "failed_login"
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "unpublish"
  | "activate"
  | "deactivate"
  | "upload";

export interface IActivityLog extends Document {
  createdAt: Date;
  updatedAt: Date;

  admin?: mongoose.Types.ObjectId;
  adminName: string;
  adminEmail: string;
  module: ActivityModule;
  action: ActivityAction;
  description: string;
  targetId?: string;
  targetName?: string;
  ipAddress?: string;
  userAgent?: string;
  metadata?: Record<string, unknown>;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    admin: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },

    adminName: {
      type: String,
      required: true,
      trim: true,
    },

    adminEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    module: {
      type: String,
      required: true,
      enum: [
        "auth",
        "projects",
        "categories",
        "team_members",
        "media",
        "admin_users",
      ],
    },

    action: {
      type: String,
      required: true,
      enum: [
        "login",
        "logout",
        "failed_login",
        "create",
        "update",
        "delete",
        "publish",
        "unpublish",
        "activate",
        "deactivate",
        "upload",
      ],
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    targetId: {
      type: String,
      default: null,
    },

    targetName: {
      type: String,
      default: null,
      trim: true,
    },

    ipAddress: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },

    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ admin: 1, createdAt: -1 });
activityLogSchema.index({ module: 1, action: 1, createdAt: -1 });

const ActivityLog = mongoose.model<IActivityLog>(
  "ActivityLog",
  activityLogSchema
);

export default ActivityLog;
