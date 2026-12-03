
import { Router } from "express";

import { getSystemInformation } from "../controllers/systemController";
import { protectAdmin } from "../middleware/authMiddleware";

const router = Router();

// Admin-only system information
router.get("/info", protectAdmin, getSystemInformation);

export default router;
