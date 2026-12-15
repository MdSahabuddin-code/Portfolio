
import { Request, Response } from "express";
import PDFDocument from "pdfkit";

import ActivityLog, {
  ActivityModule,
  ActivityAction,
} from "../models/ActivityLog";

// ========================================
// QUERY HELPERS
// ========================================

const getQueryString = (
  value: unknown
): string => {
  return typeof value === "string" ? value.trim() : "";
};

const buildActivityLogFilter = (query: Request["query"]) => {
  const filter: Record<string, any> = {};

  const module = getQueryString(query.module);
  const action = getQueryString(query.action);
  const search = getQueryString(query.search);
  const admin = getQueryString(query.admin);
  const from = getQueryString(query.from);
  const to = getQueryString(query.to);

  if (module) {
    filter.module = module;
  }

  if (action) {
    filter.action = action;
  }

  if (admin) {
    filter.admin = admin;
  }

  if (search) {
    const searchRegex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );

    filter.$or = [
      { adminName: searchRegex },
      { adminEmail: searchRegex },
      { description: searchRegex },
      { targetName: searchRegex },
      { targetId: searchRegex },
    ];
  }

  if (from || to) {
    filter.createdAt = {};

    if (from) {
      const fromDate = new Date(from);

      if (!Number.isNaN(fromDate.getTime())) {
        filter.createdAt.$gte = fromDate;
      }
    }

    if (to) {
      const toDate = new Date(to);

      if (!Number.isNaN(toDate.getTime())) {
        toDate.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = toDate;
      }
    }

    if (Object.keys(filter.createdAt).length === 0) {
      delete filter.createdAt;
    }
  }

  return filter;
};

// ========================================
// GET ACTIVITY LOGS
// ========================================

export const getActivityLogs = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const pageValue = Number(req.query.page);
    const limitValue = Number(req.query.limit);

    const page =
      Number.isFinite(pageValue) && pageValue > 0
        ? Math.floor(pageValue)
        : 1;

    const limit =
      Number.isFinite(limitValue) && limitValue > 0
        ? Math.min(Math.floor(limitValue), 100)
        : 20;

    const skip = (page - 1) * limit;

    const filter = buildActivityLogFilter(req.query);

    const [logs, total] = await Promise.all([
      ActivityLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      ActivityLog.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get activity logs error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve activity logs.",
    });
  }
};

// ========================================
// EXPORT ACTIVITY LOGS AS PDF
// ========================================

export const exportActivityLogsPDF = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const filter = buildActivityLogFilter(req.query);

    // Prevent an excessively large PDF export.
    const logs = await ActivityLog.find(filter)
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean();

    const doc = new PDFDocument({
      size: "A4",
      margins: {
        top: 45,
        bottom: 45,
        left: 45,
        right: 45,
      },
      bufferPages: true,
      info: {
        Title: "S-DevWorks Activity Logs",
        Author: "S-DevWorks",
        Subject: "Administrator Activity Report",
      },
    });

    const filename = `sdevworks-activity-logs-${new Date()
      .toISOString()
      .slice(0, 10)}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    doc.pipe(res);

    // ------------------------------------
    // DOCUMENT HEADER
    // ------------------------------------

    doc
      .fontSize(20)
      .font("Helvetica-Bold")
      .text("S-DevWorks", { align: "center" });

    doc
      .moveDown(0.3)
      .fontSize(15)
      .font("Helvetica-Bold")
      .text("Administrator Activity Logs", {
        align: "center",
      });

    doc
      .moveDown(0.4)
      .fontSize(9)
      .font("Helvetica")
      .text(`Generated: ${new Date().toLocaleString()}`, {
        align: "center",
      });

    doc
      .moveDown(0.3)
      .text(`Total records: ${logs.length}`, {
        align: "center",
      });

    doc.moveDown(1);

    doc
      .moveTo(45, doc.y)
      .lineTo(550, doc.y)
      .stroke();

    doc.moveDown(0.8);

    // ------------------------------------
    // ACTIVITY LOG ENTRIES
    // ------------------------------------

    if (logs.length === 0) {
      doc
        .fontSize(11)
        .text("No activity logs found for the selected filters.", {
          align: "center",
        });
    } else {
      logs.forEach((log, index) => {
        const createdAt = log.createdAt
          ? new Date(log.createdAt).toLocaleString()
          : "Unknown date";

        const details = [
          `#${index + 1}  ${createdAt}`,
          `Administrator: ${log.adminName} (${log.adminEmail})`,
          `Module: ${log.module}  |  Action: ${log.action}`,
          `Description: ${log.description}`,
        ];

        if (log.targetName) {
          details.push(`Target: ${log.targetName}`);
        }

        if (log.targetId) {
          details.push(`Target ID: ${log.targetId}`);
        }

        if (log.ipAddress) {
          details.push(`IP Address: ${log.ipAddress}`);
        }

        doc
          .font("Helvetica-Bold")
          .fontSize(10)
          .text(details[0]);

        doc
          .font("Helvetica")
          .fontSize(9)
          .text(details.slice(1).join("\n"), {
            width: 500,
            lineGap: 3,
          });

        doc.moveDown(0.6);

        if (index < logs.length - 1) {
          doc
            .moveTo(45, doc.y)
            .lineTo(550, doc.y)
            .lineWidth(0.5)
            .strokeColor("#cccccc")
            .stroke();

          doc.strokeColor("#000000");
          doc.moveDown(0.6);
        }
      });
    }

    // ------------------------------------
    // FOOTER
    // ------------------------------------

    const pages = doc.bufferedPageRange();

    for (
      let pageIndex = pages.start;
      pageIndex < pages.start + pages.count;
      pageIndex++
    ) {
      doc.switchToPage(pageIndex);

      doc
        .font("Helvetica")
        .fontSize(8)
        .text(
          `S-DevWorks | Confidential Administrator Report | Page ${pageIndex + 1} of ${pages.count}`,
          45,
          800,
          {
            width: 505,
            align: "center",
            lineBreak: false,
          }
        );
    }

    doc.end();
  } catch (error) {
    console.error("Export activity logs PDF error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Unable to export activity logs PDF.",
      });
    } else {
      res.end();
    }
  }
};
