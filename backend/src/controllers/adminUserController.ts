
import { Request, Response } from "express";
import mongoose from "mongoose";

import Admin, {
  AdminRole,
  AdminPermission,
} from "../models/Admin";

import { hashPassword } from "../services/authService";
import { logActivity } from "../services/activityLogService";

// ========================================
// ALLOWED ROLES AND PERMISSIONS
// ========================================

const ALLOWED_ROLES: AdminRole[] = [
  "super_admin",
  "admin",
  "editor",
  "viewer",
];

const ALLOWED_PERMISSIONS: AdminPermission[] = [
  // Projects
  "projects:view",
  "projects:create",
  "projects:edit",
  "projects:delete",

  // Client Chronicles
  "client_stories:view",
  "client_stories:edit",

  // Categories
  "categories:view",
  "categories:create",
  "categories:edit",
  "categories:delete",

  // Team Members
  "team_members:view",
  "team_members:create",
  "team_members:edit",
  "team_members:delete",

  // Media
  "media:view",
  "media:upload",
  "media:delete",

  // Contacts
  "contacts:view",
  "contacts:create",
  "contacts:edit",
  "contacts:delete",

  // Settings
  "settings:view",
  "settings:edit",

  // System
  "system:view",

  // SEO
  "seo:view",
  "seo:edit",

  // Maintenance Mode
  "maintenance:view",
  "maintenance:edit",

  // Admin Users
  "admin_users:view",
  "admin_users:create",
  "admin_users:edit",
  "admin_users:deactivate",

  // Roles
  "roles:view",
  "roles:manage",
];

// ========================================
// VALIDATION HELPERS
// ========================================

const isValidRole = (role: unknown): role is AdminRole => {
  return (
    typeof role === "string" &&
    ALLOWED_ROLES.includes(role as AdminRole)
  );
};

const isValidPermissions = (
  permissions: unknown
): permissions is AdminPermission[] => {
  return (
    Array.isArray(permissions) &&
    permissions.every(
      (permission) =>
        typeof permission === "string" &&
        ALLOWED_PERMISSIONS.includes(
          permission as AdminPermission
        )
    ) &&
    new Set(permissions).size === permissions.length
  );
};

const getSingleRouteParam = (
  value: string | string[]
): string => {
  return Array.isArray(value) ? value[0] ?? "" : value;
};

// Super Admin always receives every available permission.
const getAllPermissions = (): AdminPermission[] => {
  return [...ALLOWED_PERMISSIONS];
};

// Convert role identifiers into readable names.
const formatRole = (role: AdminRole): string => {
  const roleNames: Record<AdminRole, string> = {
    super_admin: "Super Admin",
    admin: "Admin",
    editor: "Editor",
    viewer: "Viewer",
  };

  return roleNames[role];
};

// Compare permission arrays without depending on their order.
const havePermissionsChanged = (
  previous: AdminPermission[],
  updated: AdminPermission[]
): boolean => {
  const previousSorted = [...previous].sort();
  const updatedSorted = [...updated].sort();

  return (
    JSON.stringify(previousSorted) !==
    JSON.stringify(updatedSorted)
  );
};

const getAdminData = (admin: any) => ({
  id: admin._id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  permissions: admin.permissions ?? [],
  isActive: admin.isActive,
  createdAt: admin.createdAt,
  updatedAt: admin.updatedAt,
});

// ========================================
// GET: ALL ADMIN USERS
// GET /api/admin-users
// ========================================

export const getAllAdminUsers = async (
  _req: Request,
  res: Response
) => {
  try {
    const admins = await Admin.find()
      .select("-passwordHash")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: admins.length,
      data: admins.map(getAdminData),
    });
  } catch (error) {
    console.error("Get admin users error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve admin accounts.",
    });
  }
};

// ========================================
// POST: CREATE ADMIN USER
// POST /api/admin-users
// ========================================

export const createAdminUser = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      email,
      password,
      role,
      permissions,
    } = req.body ?? {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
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

    if (password.length < 12) {
      res.status(400).json({
        success: false,
        message: "Password must contain at least 12 characters.",
      });
      return;
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      res.status(400).json({
        success: false,
        message: "Password must not exceed 72 bytes.",
      });
      return;
    }

    // New accounts cannot be created as Super Admins.
    if (!isValidRole(role) || role === "super_admin") {
      res.status(400).json({
        success: false,
        message: "A valid non-Super Admin role is required.",
      });
      return;
    }

    const assignedPermissions =
      permissions === undefined ? [] : permissions;

    if (!isValidPermissions(assignedPermissions)) {
      res.status(400).json({
        success: false,
        message: "One or more permissions are invalid.",
      });
      return;
    }

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      res.status(409).json({
        success: false,
        message: "An admin with this email already exists.",
      });
      return;
    }

    const passwordHash = await hashPassword(password);

    const admin = await Admin.create({
      name: trimmedName,
      email: normalizedEmail,
      passwordHash,
      role,
      permissions: assignedPermissions,
      isActive: true,
    });

    await logActivity(req, res, {
      module: "admin_users",
      action: "create",
      description: `Created admin account "${admin.name}"`,
      targetId: admin._id.toString(),
      targetName: admin.name,
      metadata: {
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });

    res.status(201).json({
      success: true,
      message: "Admin account created successfully.",
      data: getAdminData(admin),
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({
        success: false,
        message: "An admin with this email already exists.",
      });
      return;
    }

    console.error("Create admin user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to create admin account.",
    });
  }
};

// ========================================
// PUT: UPDATE ADMIN USER
// PUT /api/admin-users/:id
// ========================================

export const updateAdminUser = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getSingleRouteParam(req.params.id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admin account ID.",
      });
      return;
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    const currentAdminId = res.locals.admin?.id;

    const {
      name,
      email,
      role,
      permissions,
    } = req.body ?? {};

    // Preserve original values for activity logging.
    const previousName = admin.name;
    const previousEmail = admin.email;
    const previousRole = admin.role;
    const previousPermissions = [...(admin.permissions ?? [])];

    // Admins cannot change their own role or permissions.
    if (
      currentAdminId === admin._id.toString() &&
      (role !== undefined || permissions !== undefined)
    ) {
      res.status(403).json({
        success: false,
        message: "You cannot change your own role or permissions.",
      });
      return;
    }

    // UPDATE NAME
    if (name !== undefined) {
      if (typeof name !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid admin name.",
        });
        return;
      }

      const trimmedName = name.trim();

      if (trimmedName.length < 2 || trimmedName.length > 80) {
        res.status(400).json({
          success: false,
          message: "Name must be between 2 and 80 characters.",
        });
        return;
      }

      admin.name = trimmedName;
    }

    // UPDATE EMAIL
    if (email !== undefined) {
      if (typeof email !== "string") {
        res.status(400).json({
          success: false,
          message: "Invalid email address.",
        });
        return;
      }

      const normalizedEmail = email.trim().toLowerCase();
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

      const existingAdmin = await Admin.findOne({
        email: normalizedEmail,
        _id: { $ne: admin._id },
      });

      if (existingAdmin) {
        res.status(409).json({
          success: false,
          message: "This email address is already in use.",
        });
        return;
      }

      admin.email = normalizedEmail;
    }

    // UPDATE ROLE
    if (role !== undefined) {
      if (!isValidRole(role)) {
        res.status(400).json({
          success: false,
          message: "Invalid admin role.",
        });
        return;
      }

      // Protect the last active Super Admin.
      if (
        admin.role === "super_admin" &&
        admin.isActive &&
        role !== "super_admin"
      ) {
        const activeSuperAdmins = await Admin.countDocuments({
          role: "super_admin",
          isActive: true,
        });

        if (activeSuperAdmins <= 1) {
          res.status(400).json({
            success: false,
            message: "The last active Super Admin cannot be demoted.",
          });
          return;
        }
      }

      admin.role = role;
    }

    // UPDATE PERMISSIONS
    if (
      permissions !== undefined &&
      !isValidPermissions(permissions)
    ) {
      res.status(400).json({
        success: false,
        message: "One or more permissions are invalid.",
      });
      return;
    }

    if (admin.role === "super_admin") {
      // Super Admin always receives every permission.
      admin.permissions = getAllPermissions();
    } else if (permissions !== undefined) {
      admin.permissions = permissions;
    }

    await admin.save();

    // ========================================
    // GENERATE ACCURATE ACTIVITY DESCRIPTION
    // ========================================

    const roleChanged = previousRole !== admin.role;

    const permissionsChanged = havePermissionsChanged(
      previousPermissions,
      admin.permissions ?? []
    );

    const nameChanged = previousName !== admin.name;
    const emailChanged = previousEmail !== admin.email;

    const profileFieldsChanged =
      nameChanged || emailChanged;

    const descriptions: string[] = [];

    // ROLE CHANGE DESCRIPTION
    if (roleChanged) {
      if (
        previousRole !== "super_admin" &&
        admin.role === "super_admin"
      ) {
        descriptions.push(
          `Promoted administrator "${admin.name}" from ${formatRole(previousRole)} to Super Admin`
        );
      } else if (
        previousRole === "super_admin" &&
        admin.role !== "super_admin"
      ) {
        descriptions.push(
          `Demoted Super Admin "${admin.name}" to ${formatRole(admin.role)}`
        );
      } else {
        descriptions.push(
          `Changed administrator "${admin.name}" role from ${formatRole(previousRole)} to ${formatRole(admin.role)}`
        );
      }
    }

    // PERMISSION CHANGE DESCRIPTION
    if (permissionsChanged) {
      descriptions.push(
        `Updated permissions for administrator "${admin.name}"`
      );
    }

    // NAME OR EMAIL CHANGE DESCRIPTION
    if (profileFieldsChanged) {
      descriptions.push(
        `Updated administrator account details for "${admin.name}"`
      );
    }

    const activityDescription =
      descriptions.length > 0
        ? descriptions.join("; ")
        : `Updated admin account "${admin.name}"`;

    // ACTIVITY LOG
    await logActivity(req, res, {
      module: "admin_users",
      action: "update",
      description: activityDescription,
      targetId: admin._id.toString(),
      targetName: admin.name,
      metadata: {
        previousName,
        previousEmail,
        previousRole,
        previousPermissions,

        updatedName: admin.name,
        updatedEmail: admin.email,
        updatedRole: admin.role,
        updatedPermissions: admin.permissions,

        roleChanged,
        permissionsChanged,
        profileFieldsChanged,

        updatedFields: Object.keys(req.body ?? {}),
      },
    });

    res.status(200).json({
      success: true,
      message: "Admin account updated successfully.",
      data: getAdminData(admin),
    });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({
        success: false,
        message: "This email address is already in use.",
      });
      return;
    }

    console.error("Update admin user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update admin account.",
    });
  }
};

// ========================================
// PATCH: ACTIVATE / DEACTIVATE ADMIN
// PATCH /api/admin-users/:id/status
// ========================================

export const updateAdminUserStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getSingleRouteParam(req.params.id);
    const { isActive } = req.body ?? {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admin account ID.",
      });
      return;
    }

    if (typeof isActive !== "boolean") {
      res.status(400).json({
        success: false,
        message: "A valid account status is required.",
      });
      return;
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    const currentAdminId = res.locals.admin?.id;

    if (
      currentAdminId === admin._id.toString() &&
      !isActive
    ) {
      res.status(403).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
      return;
    }

    // Protect the last active Super Admin.
    if (
      admin.role === "super_admin" &&
      admin.isActive &&
      !isActive
    ) {
      const activeSuperAdmins = await Admin.countDocuments({
        role: "super_admin",
        isActive: true,
      });

      if (activeSuperAdmins <= 1) {
        res.status(400).json({
          success: false,
          message: "The last active Super Admin cannot be deactivated.",
        });
        return;
      }
    }

    const previousIsActive = admin.isActive;

    admin.isActive = isActive;

    await admin.save();

    if (previousIsActive !== admin.isActive) {
      await logActivity(req, res, {
        module: "admin_users",
        action: admin.isActive ? "activate" : "deactivate",
        description: `${admin.isActive ? "Activated" : "Deactivated"} admin account "${admin.name}"`,
        targetId: admin._id.toString(),
        targetName: admin.name,
        metadata: {
          email: admin.email,
          role: admin.role,
        },
      });
    }

    res.status(200).json({
      success: true,
      message: isActive
        ? "Admin account activated successfully."
        : "Admin account deactivated successfully.",
      data: getAdminData(admin),
    });
  } catch (error) {
    console.error("Update admin status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update admin account status.",
    });
  }
};

// ========================================
// DELETE: ADMIN USER
// DELETE /api/admin-users/:id
// ========================================

export const deleteAdminUser = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getSingleRouteParam(req.params.id);

    // Validate account ID.
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid admin account ID.",
      });
      return;
    }

    const admin = await Admin.findById(id);

    if (!admin) {
      res.status(404).json({
        success: false,
        message: "Admin account not found.",
      });
      return;
    }

    const currentAdminId = res.locals.admin?.id;

    // Prevent deleting the currently logged-in account.
    if (currentAdminId === admin._id.toString()) {
      res.status(403).json({
        success: false,
        message: "You cannot delete your own account.",
      });
      return;
    }

    // Protect the last active Super Admin.
    if (admin.role === "super_admin" && admin.isActive) {
      const activeSuperAdmins = await Admin.countDocuments({
        role: "super_admin",
        isActive: true,
      });

      if (activeSuperAdmins <= 1) {
        res.status(400).json({
          success: false,
          message: "The last active Super Admin cannot be deleted.",
        });
        return;
      }
    }

    // Preserve account details for the deletion activity record.
    const deletedAdmin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
      permissions: admin.permissions ?? [],
    };

    // Permanently delete only the Admin document.
    // Existing ActivityLog documents remain untouched.
    await Admin.deleteOne({
      _id: admin._id,
    });

    // Record the deletion separately.
    await logActivity(req, res, {
      module: "admin_users",
      action: "delete",
      description: `Permanently deleted admin account "${deletedAdmin.name}"`,
      targetId: deletedAdmin.id,
      targetName: deletedAdmin.name,
      metadata: {
        email: deletedAdmin.email,
        role: deletedAdmin.role,
        isActive: deletedAdmin.isActive,
        permissions: deletedAdmin.permissions,
        deletionType: "permanent",
      },
    });

    res.status(200).json({
      success: true,
      message: `Admin account "${deletedAdmin.name}" deleted successfully.`,
      data: {
        id: deletedAdmin.id,
        name: deletedAdmin.name,
        email: deletedAdmin.email,
      },
    });
  } catch (error) {
    console.error("Delete admin user error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to delete admin account.",
    });
  }
};
