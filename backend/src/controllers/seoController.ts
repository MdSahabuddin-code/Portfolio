
import { Request, Response } from "express";

import SEO from "../models/SEO";
import { logActivity } from "../services/activityLogService";

// ========================================
// ALLOWED SEO FIELDS
// ========================================

const ALLOWED_FIELDS = [
  "siteTitle",
  "titleSeparator",
  "metaDescription",
  "siteUrl",
  "ogTitle",
  "ogDescription",
  "ogImage",
  "defaultKeywords",
  "robotsIndex",
  "robotsFollow",
  "googleSiteVerification",
] as const;

type SEOField = (typeof ALLOWED_FIELDS)[number];

// ========================================
// FIELD LENGTH LIMITS
// ========================================

const FIELD_LIMITS: Partial<Record<SEOField, number>> = {
  siteTitle: 70,
  titleSeparator: 10,
  metaDescription: 170,
  ogTitle: 70,
  ogDescription: 200,
  googleSiteVerification: 500,
};

// ========================================
// URL VALIDATION
// ========================================

const isValidHttpUrl = (value: string): boolean => {
  try {
    const url = new URL(value);

    return (
      url.protocol === "http:" ||
      url.protocol === "https:"
    );
  } catch {
    return false;
  }
};

// ========================================
// VALIDATE SEO UPDATE DATA
// ========================================

const validateSEOData = (
  body: unknown
):
  | { valid: true; data: Record<string, unknown> }
  | { valid: false; message: string } => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return {
      valid: false,
      message: "Invalid SEO settings data.",
    };
  }

  const input = body as Record<string, unknown>;
  const inputFields = Object.keys(input);

  if (inputFields.length === 0) {
    return {
      valid: false,
      message: "Please provide at least one SEO setting to update.",
    };
  }

  const unknownFields = inputFields.filter(
    (field) => !ALLOWED_FIELDS.includes(field as SEOField)
  );

  if (unknownFields.length > 0) {
    return {
      valid: false,
      message: `Unsupported SEO field: ${unknownFields.join(", ")}`,
    };
  }

  const data: Record<string, unknown> = {};

  for (const field of ALLOWED_FIELDS) {
    if (!(field in input)) continue;

    const value = input[field];

    if (field === "defaultKeywords") {
      if (
        !Array.isArray(value) ||
        value.length > 30 ||
        !value.every(
          (keyword) =>
            typeof keyword === "string" &&
            keyword.trim().length <= 60
        )
      ) {
        return {
          valid: false,
          message:
            "Keywords must be an array of up to 30 strings, each no longer than 60 characters.",
        };
      }

      data[field] = [
        ...new Set(
          value
            .map((keyword: string) => keyword.trim())
            .filter(Boolean)
        ),
      ];

      continue;
    }

    if (field === "robotsIndex" || field === "robotsFollow") {
      if (typeof value !== "boolean") {
        return {
          valid: false,
          message: `${field} must be a boolean value.`,
        };
      }

      data[field] = value;
      continue;
    }

    if (typeof value !== "string") {
      return {
        valid: false,
        message: `${field} must be a string.`,
      };
    }

    const trimmedValue = value.trim();
    const maxLength = FIELD_LIMITS[field];

    if (maxLength !== undefined && trimmedValue.length > maxLength) {
      return {
        valid: false,
        message: `${field} cannot exceed ${maxLength} characters.`,
      };
    }

    if (field === "siteUrl" || field === "ogImage") {
      if (trimmedValue.length > 2048) {
        return {
          valid: false,
          message: `${field} cannot exceed 2048 characters.`,
        };
      }

      if (trimmedValue && !isValidHttpUrl(trimmedValue)) {
        return {
          valid: false,
          message: `${field} must be a valid HTTP or HTTPS URL.`,
        };
      }
    }

    data[field] = trimmedValue;
  }

  return {
    valid: true,
    data,
  };
};

// ========================================
// GET: PUBLIC SEO SETTINGS
// GET /api/seo/public
// ========================================

export const getPublicSEOSettings = async (
  _req: Request,
  res: Response
) => {
  try {
    const settings = await SEO.findOne({ key: "global" })
      .select(
        "siteTitle titleSeparator metaDescription siteUrl ogTitle ogDescription ogImage defaultKeywords robotsIndex robotsFollow"
      )
      .lean();

    if (!settings) {
      res.status(404).json({
        success: false,
        message: "Public SEO settings are not configured.",
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get public SEO settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve public SEO settings.",
    });
  }
};

// ========================================
// GET: GLOBAL SEO SETTINGS
// GET /api/seo
// ========================================

export const getSEOSettings = async (
  _req: Request,
  res: Response
) => {
  try {
    const settings = await SEO.findOneAndUpdate(
      { key: "global" },
      {
        $setOnInsert: {
          key: "global",
        },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    res.status(200).json({
      success: true,
      data: settings,
    });
  } catch (error) {
    console.error("Get SEO settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve SEO settings.",
    });
  }
};

// ========================================
// PUT: UPDATE GLOBAL SEO SETTINGS
// PUT /api/seo
// ========================================

export const updateSEOSettings = async (
  req: Request,
  res: Response
) => {
  try {
    const validation = validateSEOData(req.body);

    if (!validation.valid) {
      res.status(400).json({
        success: false,
        message: validation.message,
      });
      return;
    }

    const settings = await SEO.findOneAndUpdate(
      { key: "global" },
      {
        $set: validation.data,
        $setOnInsert: {
          key: "global",
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    ).lean();

    await logActivity(req, res, {
      module: "seo",
      action: "update",
      description: `${
        res.locals.admin?.name || "Administrator"
      } updated global SEO settings.`,
      targetName: "Global SEO Settings",
      metadata: {
        changedFields: Object.keys(validation.data),
      },
    });

    res.status(200).json({
      success: true,
      message: "SEO settings updated successfully.",
      data: settings,
    });
  } catch (error) {
    console.error("Update SEO settings error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update SEO settings.",
    });
  }
};
