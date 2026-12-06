
import { Router } from "express";

import {
  getSystemInformation,
  checkDatabaseHealth,
} from "../controllers/systemController";

import { protectAdmin } from "../middleware/authMiddleware";

const router = Router();

// Admin-only system information
router.get("/info", protectAdmin, getSystemInformation);

// Admin-only live database health check
router.get("/health", protectAdmin, checkDatabaseHealth);

export default router;
