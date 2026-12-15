
import { Request, Response } from "express";

import MaintenanceMode from "../models/MaintenanceMode";
import { logActivity } from "../services/activityLogService";

// ========================================
// DEFAULT MAINTENANCE SETTINGS
// ========================================

const DEFAULT_SETTINGS = {
  key: "global",
  isEnabled: false,
  heading: "We'll Be Back Soon",
  message:
    "We're currently improving our website to serve you better. Please check back soon.",
  expectedReturnAt: null,
};

// ========================================
// GET OR CREATE GLOBAL SETTINGS
// ========================================

const getOrCreateMaintenanceMode = async () => {
  let settings = await MaintenanceMode.findOne({ key: "global" });

  if (!settings) {
    settings = await MaintenanceMode.create(DEFAULT_SETTINGS);
  }

  return settings;
};

// ========================================
// PUBLIC: GET MAINTENANCE STATUS
// ========================================

export const getPublicMaintenanceStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const settings = await getOrCreateMaintenanceMode();

    res.status(200).json({
      success: true,
      data: {
        isEnabled: settings.isEnabled,
        heading: settings.heading,
        message: settings.message,
        expectedReturnAt: settings.expectedReturnAt,
      },
    });
  } catch (error) {
    console.error("Get public maintenance status error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve maintenance status.",
    });
  }
};

// ========================================
// ADMIN: GET MAINTENANCE SETTINGS
// ========================================

export const getMaintenanceMode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const settings = await getOrCreateMaintenanceMode();

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get maintenance settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve maintenance settings.",
    });
  }
};

// ========================================
// ADMIN: UPDATE MAINTENANCE SETTINGS
// ========================================

export const updateMaintenanceMode = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      isEnabled,
      heading,
      message,
      expectedReturnAt,
    } = req.body;

    // ------------------------------------
    // VALIDATE INPUT
    // ------------------------------------

    if (
      isEnabled !== undefined &&
      typeof isEnabled !== "boolean"
    ) {
      res.status(400).json({
        success: false,
        message: "Maintenance status must be a boolean value.",
      });
      return;
    }

    if (heading !== undefined) {
      if (
        typeof heading !== "string" ||
        !heading.trim() ||
        heading.trim().length > 120
      ) {
        res.status(400).json({
          success: false,
          message: "Heading must contain 1–120 characters.",
        });
        return;
      }
    }

    if (message !== undefined) {
      if (
        typeof message !== "string" ||
        !message.trim() ||
        message.trim().length > 1000
      ) {
        res.status(400).json({
          success: false,
          message: "Message must contain 1–1000 characters.",
        });
        return;
      }
    }

    let parsedReturnDate: Date | null | undefined;

    if (expectedReturnAt !== undefined) {
      if (expectedReturnAt === null || expectedReturnAt === "") {
        parsedReturnDate = null;
      } else {
        parsedReturnDate = new Date(expectedReturnAt);

        if (Number.isNaN(parsedReturnDate.getTime())) {
          res.status(400).json({
            success: false,
            message: "Please provide a valid expected return date.",
          });
          return;
        }
      }
    }

    // ------------------------------------
    // BUILD UPDATE
    // ------------------------------------

    const updateFields: Record<string, unknown> = {
      updatedBy: res.locals.admin?.id || null,
    };

    if (isEnabled !== undefined) {
      updateFields.isEnabled = isEnabled;
    }

    if (heading !== undefined) {
      updateFields.heading = heading.trim();
    }

    if (message !== undefined) {
      updateFields.message = message.trim();
    }

    if (expectedReturnAt !== undefined) {
      updateFields.expectedReturnAt = parsedReturnDate;
    }

    // ------------------------------------
    // SAVE SETTINGS
    // ------------------------------------

    const settings = await MaintenanceMode.findOneAndUpdate(
      { key: "global" },
      {
        $set: updateFields,
        $setOnInsert: {
          key: DEFAULT_SETTINGS.key,
          ...(isEnabled === undefined && {
            isEnabled: DEFAULT_SETTINGS.isEnabled,
          }),
          ...(heading === undefined && {
            heading: DEFAULT_SETTINGS.heading,
          }),
          ...(message === undefined && {
            message: DEFAULT_SETTINGS.message,
          }),
          ...(expectedReturnAt === undefined && {
            expectedReturnAt: DEFAULT_SETTINGS.expectedReturnAt,
          }),
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    // ------------------------------------
    // ACTIVITY LOG
    // ------------------------------------

    await logActivity(req, res, {
      module: "maintenance_mode",
      action: "update",
      description: settings.isEnabled
        ? "Maintenance mode settings updated and maintenance mode is enabled."
        : "Maintenance mode settings updated and maintenance mode is disabled.",
      targetName: "Global Maintenance Mode",
      metadata: {
        isEnabled: settings.isEnabled,
        heading: settings.heading,
        expectedReturnAt: settings.expectedReturnAt,
      },
    });

    // ------------------------------------
    // RESPONSE
    // ------------------------------------

    res.status(200).json({
      success: true,
      message: "Maintenance mode settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Update maintenance settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update maintenance settings.",
    });
  }
};
