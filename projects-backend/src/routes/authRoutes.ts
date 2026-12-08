import { Router } from "express";
import rateLimit from "express-rate-limit";

import {
  cancelAdminOtp,
  getCurrentAdmin,
  loginAdmin,
  logoutAdmin,
  resendAdminOtp,
  verifyAdminOtp,
} from "../controllers/authController";

import { protectAdmin } from "../middleware/authMiddleware";

const router = Router();

const otpActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many verification attempts. Please wait and try again.",
  },
});

// Admin login Step 1 (email + password -> generates 3-min OTP and sends email)
router.post("/login", otpActionLimiter, loginAdmin);

// Admin login Step 2 (verify 6-digit OTP against DB and issue auth cookie)
router.post("/verify-otp", otpActionLimiter, verifyAdminOtp);

// Generate a brand-new OTP after the 3-minute (180s) window expires
router.post("/resend-otp", otpActionLimiter, resendAdminOtp);

// Clear pending OTP state if Admin returns to login credentials step
router.post("/cancel-otp", cancelAdminOtp);

// Admin logout
router.post("/logout", logoutAdmin);

// Get currently authenticated admin
router.get("/me", protectAdmin, getCurrentAdmin);

export default router;
