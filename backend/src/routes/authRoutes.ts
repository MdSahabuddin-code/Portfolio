import { Router } from "express";

import {
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/authController";

import { protectAdmin } from "../middleware/authMiddleware";

const router = Router();

// Authentication
router.post("/login", loginAdmin);
router.post("/logout", protectAdmin, logoutAdmin);

// Current admin profile
router.get("/me", protectAdmin, getCurrentAdmin);
router.put("/profile", protectAdmin, updateAdminProfile);

// Security
router.put("/change-password", protectAdmin, changeAdminPassword);

export default router;