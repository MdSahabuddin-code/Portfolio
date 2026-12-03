
import { Request, Response } from "express";
import mongoose from "mongoose";

// ========================================
// GET SYSTEM INFORMATION
// ========================================

export const getSystemInformation = (
  _req: Request,
  res: Response
) => {
  try {
    const databaseState = mongoose.connection.readyState;

    const databaseStatusMap: Record<number, string> = {
      0: "Disconnected",
      1: "Connected",
      2: "Connecting",
      3: "Disconnecting",
    };

    const databaseConnected = databaseState === 1;

    res.status(200).json({
      success: true,
      data: {
        application: {
          name: "S-DevWorks Admin",
          version: "1.0.0",
          status: "Operational",
        },

        backend: {
          status: "Online",
          environment: process.env.NODE_ENV || "development",
          nodeVersion: process.version,
          uptime: Math.floor(process.uptime()),
        },

        database: {
          name: "MongoDB",
          status:
            databaseStatusMap[databaseState] || "Unknown",
          connected: databaseConnected,
        },

        authentication: {
          method: "JWT",
          storage: "HTTP-only Cookie",
        },

        checkedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("System information error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to retrieve system information.",
    });
  }
};
