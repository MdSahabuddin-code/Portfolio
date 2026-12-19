
import mongoose, { Document, Schema } from "mongoose";

// ========================================
// ADMIN ROLES
// ========================================

export type AdminRole =
  | "super_admin"
  | "admin"
  | "editor"
  | "viewer";

// ========================================
// ADMIN PERMISSIONS
// ========================================

export type AdminPermission =
  | "projects:view"
  | "projects:create"
  | "projects:edit"
  | "projects:delete"
  | "client_stories:view"
  | "client_stories:edit"
  | "categories:view"
  | "categories:create"
  | "categories:edit"
  | "categories:delete"
  | "team_members:view"
  | "team_members:create"
  | "team_members:edit"
  | "team_members:delete"
  | "media:view"
  | "media:upload"
  | "media:delete"
  | "contacts:view"
  | "contacts:create"
  | "contacts:edit"
  | "contacts:delete"
  | "settings:view"
  | "settings:edit"
  | "system:view"
  | "seo:view"
  | "seo:edit"
  | "maintenance:view"
  | "maintenance:edit"
  | "admin_users:view"
  | "admin_users:create"
  | "admin_users:edit"
  | "admin_users:deactivate"
  | "roles:view"
  | "roles:manage";

// ========================================
// ADMIN INTERFACE
// ========================================

export interface IAdmin extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermission[];
  isActive: boolean;
  passwordChangedAt?: Date;
  recoveryEmail?: string;
  recoveryEmailVerifiedAt?: Date | null;
  pendingRecoveryEmail?: string;
}

// ========================================
// ADMIN SCHEMA
// ========================================

const adminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: [true, "Admin name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Admin email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["super_admin", "admin", "editor", "viewer"],
      default: "admin",
    },

    permissions: {
      type: [String],
      default: [],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    passwordChangedAt: {
      type: Date,
      default: null,
    },

    recoveryEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },

    recoveryEmailVerifiedAt: {
      type: Date,
      default: null,
    },

    pendingRecoveryEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// RECOVERY EMAIL INDEX
// ========================================

adminSchema.index(
  { recoveryEmail: 1 },
  {
    unique: true,
    name: "unique_verified_recovery_email",
    partialFilterExpression: {
      recoveryEmail: { $type: "string" },
      recoveryEmailVerifiedAt: { $type: "date" },
    },
  }
);

// ========================================
// MODEL
// ========================================

const Admin = mongoose.model<IAdmin>("Admin", adminSchema);

export default Admin;
