
import { Router } from "express";

import {
  loginAdmin,
  logoutAdmin,
  getCurrentAdmin,
  updateAdminProfile,
  changeAdminPassword,
} from "../controllers/authController";

import {
  requestRecoveryEmailOTP,
  verifyRecoveryEmailOTP,
  requestPasswordResetOTP,
  resetAdminPassword,
} from "../controllers/recoveryController";

import { protectAdmin } from "../middleware/authMiddleware";

const router = Router();

// ========================================
// AUTHENTICATION
// ========================================

router.post("/login", loginAdmin);
router.post("/logout", protectAdmin, logoutAdmin);

// ========================================
// CURRENT ADMIN PROFILE
// ========================================

router.get("/me", protectAdmin, getCurrentAdmin);
router.put("/profile", protectAdmin, updateAdminProfile);

// ========================================
// PASSWORD MANAGEMENT
// ========================================

router.put(
  "/change-password",
  protectAdmin,
  changeAdminPassword
);

// ========================================
// RECOVERY EMAIL VERIFICATION
// ========================================

router.post(
  "/recovery/email/request-otp",
  protectAdmin,
  requestRecoveryEmailOTP
);

router.post(
  "/recovery/email/verify-otp",
  protectAdmin,
  verifyRecoveryEmailOTP
);

// ========================================
// FORGOT PASSWORD
// ========================================

router.post(
  "/forgot-password/request-otp",
  requestPasswordResetOTP
);

router.post(
  "/forgot-password/reset",
  resetAdminPassword
);

export default router;
