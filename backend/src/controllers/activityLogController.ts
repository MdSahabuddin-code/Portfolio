
import { Request, Response } from "express";
import mongoose from "mongoose";
import PDFDocument from "pdfkit";

import ActivityLog, {
  ActivityModule,
  ActivityAction,
} from "../models/ActivityLog";

import { logActivity } from "../services/activityLogService";

// ========================================
// VALID FILTER VALUES
// ========================================

const ALLOWED_MODULES: ActivityModule[] = [
  "auth",
  "projects",
  "categories",
  "team_members",
  "media",
  "admin_users",
  "activity_logs",
];

const ALLOWED_ACTIONS: ActivityAction[] = [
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
  "download",
];

// ========================================
// SHARED FILTER BUILDER
// ========================================

const buildActivityFilter = (query: Request["query"]) => {
  const {
    module,
    action,
    admin,
    search,
    startDate,
    endDate,
  } = query;

  const filter: Record<string, any> = {};

  if (
    module !== undefined &&
    (typeof module !== "string" ||
      !ALLOWED_MODULES.includes(module as ActivityModule))
  ) {
    throw new Error("Invalid activity module.");
  }

  if (
    action !== undefined &&
    (typeof action !== "string" ||
      !ALLOWED_ACTIONS.includes(action as ActivityAction))
  ) {
    throw new Error("Invalid activity action.");
  }

  if (
    admin !== undefined &&
    (typeof admin !== "string" ||
      !mongoose.Types.ObjectId.isValid(admin))
  ) {
    throw new Error("Invalid administrator ID.");
  }

  if (module) filter.module = module;
  if (action) filter.action = action;
  if (admin) filter.admin = admin;

  if (startDate || endDate) {
    const createdAt: {
      $gte?: Date;
      $lte?: Date;
    } = {};

    if (typeof startDate === "string") {
      const start = new Date(startDate);

      if (Number.isNaN(start.getTime())) {
        throw new Error("Invalid start date.");
      }

      createdAt.$gte = start;
    }

    if (typeof endDate === "string") {
      const end = new Date(endDate);

      if (Number.isNaN(end.getTime())) {
        throw new Error("Invalid end date.");
      }

      end.setHours(23, 59, 59, 999);
      createdAt.$lte = end;
    }

    if (
      createdAt.$gte &&
      createdAt.$lte &&
      createdAt.$gte > createdAt.$lte
    ) {
      throw new Error("Start date cannot be after end date.");
    }

    filter.createdAt = createdAt;
  }

  if (typeof search === "string" && search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );

    const searchRegex = new RegExp(escapedSearch, "i");

    filter.$or = [
      { adminName: searchRegex },
      { adminEmail: searchRegex },
      { description: searchRegex },
      { targetName: searchRegex },
    ];
  }

  return filter;
};

// ========================================
// HANDLE FILTER ERRORS
// ========================================

const handleFilterError = (
  error: unknown,
  res: Response
): boolean => {
  const message =
    error instanceof Error ? error.message : "";

  if (
    message.startsWith("Invalid") ||
    message.startsWith("Start date")
  ) {
    res.status(400).json({
      success: false,
      message,
    });

    return true;
  }

  return false;
};

// ========================================
// GET: ACTIVITY LOGS
// GET /api/activity-logs
// ========================================

export const getActivityLogs = async (
  req: Request,
  res: Response
) => {
  try {
    const page = req.query.page ?? "1";
    const limit = req.query.limit ?? "20";

    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      pageNumber < 1 ||
      !Number.isInteger(limitNumber) ||
      limitNumber < 1 ||
      limitNumber > 100
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid pagination values.",
      });
      return;
    }

    const filter = buildActivityFilter(req.query);
    const skip = (pageNumber - 1) * limitNumber;

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limitNumber)
        .lean(),

      ActivityLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
        hasNextPage: skip + logs.length < total,
        hasPreviousPage: pageNumber > 1,
      },
    });
  } catch (error) {
    if (handleFilterError(error, res)) return;

    console.error("Get activity logs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve activity logs.",
    });
  }
};

// ========================================
// GET: EXPORT ACTIVITY LOGS AS PDF
// GET /api/activity-logs/export/pdf
// ========================================

export const exportActivityLogsPDF = async (
  req: Request,
  res: Response
) => {
  try {
    const filter = buildActivityFilter(req.query);

    const logs = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    const generatedAt = new Date();

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      'attachment; filename="S-DevWorks-Activity-Logs.pdf"'
    );

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: {
        top: 45,
        bottom: 45,
        left: 30,
        right: 30,
      },
      bufferPages: true,
    });

    doc.pipe(res);

    // ========================================
    // RECORD SUCCESSFUL PDF DOWNLOAD
    // ========================================

    const downloadMetadata = {
      recordCount: logs.length,
      filters: {
        module:
          typeof req.query.module === "string"
            ? req.query.module
            : "",
        action:
          typeof req.query.action === "string"
            ? req.query.action
            : "",
        admin:
          typeof req.query.admin === "string"
            ? req.query.admin
            : "",
        search:
          typeof req.query.search === "string"
            ? req.query.search
            : "",
        startDate:
          typeof req.query.startDate === "string"
            ? req.query.startDate
            : "",
        endDate:
          typeof req.query.endDate === "string"
            ? req.query.endDate
            : "",
      },
    };

    res.once("finish", () => {
      void logActivity(req, res, {
        module: "activity_logs",
        action: "download",
        description: `${
          res.locals.admin?.name || "Administrator"
        } downloaded Activity Log PDF (${logs.length} records)`,
        targetName: "Activity Log PDF",
        metadata: downloadMetadata,
      });
    });

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const left = 30;
    const right = pageWidth - 30;
    const availableWidth = right - left;

    // ========================================
    // HEADER
    // ========================================

    const addHeader = () => {
      doc
        .font("Helvetica-Bold")
        .fontSize(19)
        .fillColor("#171717")
        .text("S-DevWorks", left, 28);

      doc
        .font("Helvetica")
        .fontSize(9)
        .fillColor("#9B7942")
        .text("ACTIVITY LOG REPORT", left, 52);

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#555555")
        .text(
          `Generated: ${generatedAt.toLocaleString("en-IN")}`,
          right - 230,
          35,
          {
            width: 230,
            align: "right",
          }
        );

      doc
        .moveTo(left, 70)
        .lineTo(right, 70)
        .strokeColor("#D6BD8B")
        .lineWidth(1)
        .stroke();
    };

    // ========================================
    // FOOTER
    // ========================================

    const addFooter = (
      pageNumber: number,
      totalPages: number
    ) => {
      // Temporarily disable the bottom margin
      // to prevent PDFKit from creating extra pages.

      const previousBottomMargin = doc.page.margins.bottom;

      doc.page.margins.bottom = 0;

      doc
        .font("Helvetica")
        .fontSize(8)
        .fillColor("#777777")
        .text(
          `S-DevWorks | Confidential | Page ${pageNumber} of ${totalPages}`,
          left,
          pageHeight - 28,
          {
            width: availableWidth,
            align: "center",
            lineBreak: false,
          }
        );

      doc.page.margins.bottom = previousBottomMargin;
    };

    // ========================================
    // HELPERS
    // ========================================

    const formatValue = (value: unknown): string => {
      if (
        value === null ||
        value === undefined ||
        value === ""
      ) {
        return "—";
      }

      return String(value);
    };

    // ========================================
    // REPORT SUMMARY
    // ========================================

    addHeader();

    doc
      .font("Helvetica-Bold")
      .fontSize(11)
      .fillColor("#171717")
      .text("Report Summary", left, 85);

    doc
      .font("Helvetica")
      .fontSize(9)
      .fillColor("#444444")
      .text(`Total records: ${logs.length}`, left, 103);

    const appliedFilters = [
      req.query.module
        ? `Module: ${req.query.module}`
        : "",
      req.query.action
        ? `Action: ${req.query.action}`
        : "",
      req.query.admin
        ? `Admin ID: ${req.query.admin}`
        : "",
      req.query.search
        ? `Search: ${req.query.search}`
        : "",
      req.query.startDate
        ? `From: ${req.query.startDate}`
        : "",
      req.query.endDate
        ? `To: ${req.query.endDate}`
        : "",
    ].filter(Boolean);

    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#444444")
      .text(
        `Filters: ${
          appliedFilters.length
            ? appliedFilters.join(" | ")
            : "None"
        }`,
        left,
        119,
        {
          width: availableWidth,
        }
      );

    // ========================================
    // TABLE CONFIGURATION
    // ========================================

    const columns = [
      { title: "Date & Time", width: 105 },
      { title: "Administrator", width: 125 },
      { title: "Module", width: 75 },
      { title: "Action", width: 65 },
      { title: "Description", width: 190 },
      { title: "Target", width: 145 },
    ];

    const originalWidth = columns.reduce(
      (sum, column) => sum + column.width,
      0
    );

    columns.forEach((column) => {
      column.width =
        (column.width / originalWidth) * availableWidth;
    });

    const tableX = left;
    let y = 148;
    const rowPadding = 5;

    // ========================================
    // TABLE HEADER
    // ========================================

    const drawTableHeader = () => {
      doc
        .rect(tableX, y, availableWidth, 23)
        .fill("#171717");

      let x = tableX;

      columns.forEach((column) => {
        doc
          .font("Helvetica-Bold")
          .fontSize(8)
          .fillColor("#FFFFFF")
          .text(
            column.title,
            x + rowPadding,
            y + 7,
            {
              width: column.width - rowPadding * 2,
            }
          );

        x += column.width;
      });

      y += 23;
    };

    drawTableHeader();

    // ========================================
    // TABLE ROWS
    // ========================================

    logs.forEach((log, index) => {
      const values = [
        new Date(log.createdAt).toLocaleString("en-IN"),
        `${formatValue(log.adminName)}\n${formatValue(log.adminEmail)}`,
        formatValue(log.module),
        formatValue(log.action),
        formatValue(log.description),
        formatValue(log.targetName),
      ];

      const heights = values.map((value, columnIndex) =>
        doc
          .font("Helvetica")
          .fontSize(columnIndex === 1 ? 7 : 8)
          .heightOfString(value, {
            width:
              columns[columnIndex].width -
              rowPadding * 2,
          })
      );

      const rowHeight =
        Math.max(...heights) + rowPadding * 2;

      // Start a new page when necessary.

      if (y + rowHeight > pageHeight - 50) {
        doc.addPage();

        addHeader();

        y = 85;

        drawTableHeader();
      }

      doc
        .rect(tableX, y, availableWidth, rowHeight)
        .fill(index % 2 === 0 ? "#F5F2EC" : "#FFFFFF");

      let x = tableX;

      values.forEach((value, columnIndex) => {
        doc
          .font("Helvetica")
          .fontSize(columnIndex === 1 ? 7 : 8)
          .fillColor("#333333")
          .text(
            value,
            x + rowPadding,
            y + rowPadding,
            {
              width:
                columns[columnIndex].width -
                rowPadding * 2,
              height: rowHeight - rowPadding * 2,
            }
          );

        x += columns[columnIndex].width;
      });

      doc
        .moveTo(tableX, y + rowHeight)
        .lineTo(right, y + rowHeight)
        .strokeColor("#E0DDD7")
        .lineWidth(0.5)
        .stroke();

      y += rowHeight;
    });

    // ========================================
    // EMPTY STATE
    // ========================================

    if (logs.length === 0) {
      doc
        .font("Helvetica")
        .fontSize(10)
        .fillColor("#777777")
        .text(
          "No activity records found for the selected filters.",
          left,
          y + 20
        );
    }

    // ========================================
    // PAGE NUMBERS
    // ========================================

    // Capture actual report pages before adding footers.

    const pages = doc.bufferedPageRange();
    const totalPages = pages.count;

    for (let index = 0; index < totalPages; index++) {
      doc.switchToPage(pages.start + index);

      addFooter(index + 1, totalPages);
    }

    // ========================================
    // FINISH PDF
    // ========================================

    doc.end();
  } catch (error) {
    if (handleFilterError(error, res)) return;

    console.error("Export activity logs PDF error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to export activity logs.",
      });
    }
  }
};
