
import { Request, Response } from "express";

import Admin from "../models/Admin";
import PasswordResetOTP from "../models/PasswordResetOTP";

import {
  generateOTP,
  hashOTP,
  compareOTP,
  getOTPExpiry,
  MAX_OTP_ATTEMPTS,
} from "../services/otpService";

import { hashPassword } from "../services/authService";
import { sendRecoveryOTPEmail } from "../services/contactMailer";
import { logActivity } from "../services/activityLogService";

// ========================================
// CONSTANTS
// ========================================

const MIN_PASSWORD_LENGTH = 12;
const MAX_BCRYPT_BYTES = 72;

const OTP_COOLDOWN_MS = 60 * 1000;
const OTP_MAX_REQUESTS_PER_HOUR = 5;

const GENERIC_RESET_RESPONSE =
  "If the account and recovery email are eligible, an OTP will be sent shortly.";

// ========================================
// HELPERS
// ========================================

const normalizeEmail = (email: string): string =>
  email.trim().toLowerCase();

const isValidEmail = (email: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const isValidPassword = (password: string): boolean =>
  password.length >= MIN_PASSWORD_LENGTH &&
  Buffer.byteLength(password, "utf8") <= MAX_BCRYPT_BYTES;

const getRequestAdmin = async (req: Request, res: Response) => {
  const adminId = res.locals.admin?.id;

  if (!adminId) {
    return null;
  }

  return Admin.findById(adminId);
};

// ========================================
// OTP RATE LIMIT
// ========================================

const canRequestOTP = async (
  adminId: string,
  purpose:
    | "recovery_email_verification"
    | "password_reset"
): Promise<boolean> => {
  const now = new Date();

  const oneHourAgo = new Date(
    now.getTime() - 60 * 60 * 1000
  );

  const recentRequests = await PasswordResetOTP.countDocuments({
    admin: adminId,
    purpose,
    channel: "email",
    createdAt: { $gte: oneHourAgo },
  });

  if (recentRequests >= OTP_MAX_REQUESTS_PER_HOUR) {
    return false;
  }

  const latestRequest = await PasswordResetOTP.findOne({
    admin: adminId,
    purpose,
    channel: "email",
  }).sort({ createdAt: -1 });

  if (
    latestRequest &&
    now.getTime() - latestRequest.createdAt.getTime() <
      OTP_COOLDOWN_MS
  ) {
    return false;
  }

  return true;
};

// ========================================
// CREATE AND SEND OTP
// ========================================

const createAndSendEmailOTP = async (data: {
  adminId: string;
  email: string;
  purpose:
    | "recovery_email_verification"
    | "password_reset";
}): Promise<boolean> => {
  const otp = generateOTP();
  const otpHash = await hashOTP(otp);

  const otpRecord = await PasswordResetOTP.create({
    admin: data.adminId,
    purpose: data.purpose,
    channel: "email",
    destination: data.email,
    otpHash,
    expiresAt: getOTPExpiry(),
  });

  const sent = await sendRecoveryOTPEmail({
    email: data.email,
    otp,
    purpose: data.purpose,
  });

  if (!sent) {
    await PasswordResetOTP.deleteOne({
      _id: otpRecord._id,
    });

    return false;
  }

  return true;
};

// ========================================
// VERIFY OTP
// ========================================

const verifyOTPRecord = async (data: {
  adminId: string;
  purpose:
    | "recovery_email_verification"
    | "password_reset";
  email: string;
  otp: string;
}) => {
  const now = new Date();

  const otpRecord = await PasswordResetOTP.findOne({
    admin: data.adminId,
    purpose: data.purpose,
    channel: "email",
    destination: data.email,
    consumedAt: null,
    expiresAt: { $gt: now },
    attempts: { $lt: MAX_OTP_ATTEMPTS },
  })
    .sort({ createdAt: -1 })
    .select("+otpHash");

  if (!otpRecord) {
    return {
      success: false,
      message: "Invalid or expired OTP.",
    };
  }

  const isValid = await compareOTP(
    data.otp,
    otpRecord.otpHash
  );

  if (!isValid) {
    otpRecord.attempts += 1;
    await otpRecord.save();

    return {
      success: false,
      message:
        otpRecord.attempts >= MAX_OTP_ATTEMPTS
          ? "Maximum OTP attempts reached. Please request a new OTP."
          : "Invalid or expired OTP.",
    };
  }

  return {
    success: true,
    otpRecord,
  };
};

// ========================================
// REQUEST RECOVERY EMAIL VERIFICATION OTP
// ========================================

export const requestRecoveryEmailOTP = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const admin = await getRequestAdmin(req, res);

    if (!admin || !admin.isActive) {
      res.status(401).json({
        message: "Administrator authentication required.",
      });
      return;
    }

    const recoveryEmail = normalizeEmail(
      String(req.body.recoveryEmail || "")
    );

    if (!isValidEmail(recoveryEmail)) {
      res.status(400).json({
        message: "Please provide a valid recovery email address.",
      });
      return;
    }

    // Recovery email cannot equal login email.
    if (recoveryEmail === admin.email.toLowerCase()) {
      res.status(400).json({
        message:
          "Recovery email must be different from your S-DevWorks login email.",
      });
      return;
    }

    // Recovery email cannot equal another administrator's login email.
    const loginEmailExists = await Admin.exists({
      email: recoveryEmail,
      _id: { $ne: admin._id },
    });

    if (loginEmailExists) {
      res.status(409).json({
        message:
          "This email address cannot be used as a recovery email.",
      });
      return;
    }

    // Recovery email must be unique.
    const recoveryEmailExists = await Admin.exists({
      recoveryEmail,
      _id: { $ne: admin._id },
    });

    if (recoveryEmailExists) {
      res.status(409).json({
        message:
          "This recovery email is already assigned to another administrator.",
      });
      return;
    }

    if (!(await canRequestOTP(
      admin.id,
      "recovery_email_verification"
    ))) {
      res.status(429).json({
        message:
          "Please wait before requesting another OTP.",
      });
      return;
    }

    // Keep the existing verified email active until the new one is verified.
    admin.pendingRecoveryEmail = recoveryEmail;
    await admin.save();

    const sent = await createAndSendEmailOTP({
      adminId: admin.id,
      email: recoveryEmail,
      purpose: "recovery_email_verification",
    });

    if (!sent) {
      res.status(503).json({
        message:
          "Unable to send verification email. Please try again later.",
      });
      return;
    }

    res.status(200).json({
      message:
        "A verification OTP has been sent to your new recovery email.",
    });
  } catch (error) {
    console.error(
      "Recovery email OTP request failed:",
      error
    );

    res.status(500).json({
      message: "Unable to process recovery email verification.",
    });
  }
};

// ========================================
// VERIFY RECOVERY EMAIL OTP
// ========================================

export const verifyRecoveryEmailOTP = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const admin = await getRequestAdmin(req, res);

    if (!admin || !admin.isActive) {
      res.status(401).json({
        message: "Administrator authentication required.",
      });
      return;
    }

    const otp = String(req.body.otp || "").trim();

    if (!/^\d{6}$/.test(otp)) {
      res.status(400).json({
        message: "Please enter a valid six-digit OTP.",
      });
      return;
    }

    const pendingEmail = admin.pendingRecoveryEmail;

    if (!pendingEmail) {
      res.status(400).json({
        message: "No pending recovery email verification found.",
      });
      return;
    }

    const result = await verifyOTPRecord({
      adminId: admin.id,
      purpose: "recovery_email_verification",
      email: pendingEmail,
      otp,
    });

    if (!result.success || !result.otpRecord) {
      res.status(400).json({
        message: result.message || "Invalid or expired OTP.",
      });
      return;
    }

    // Consume the OTP before activating the new recovery email.
    const consumed = await PasswordResetOTP.findOneAndUpdate(
      {
        _id: result.otpRecord._id,
        consumedAt: null,
        expiresAt: { $gt: new Date() },
        attempts: { $lt: MAX_OTP_ATTEMPTS },
      },
      {
        $set: {
          consumedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!consumed) {
      res.status(400).json({
        message: "Invalid or expired OTP.",
      });
      return;
    }

    // Recheck uniqueness before promoting the pending email.
    const duplicate = await Admin.exists({
      $or: [
        { email: pendingEmail },
        { recoveryEmail: pendingEmail },
      ],
      _id: { $ne: admin._id },
    });

    if (duplicate) {
      res.status(409).json({
        message:
          "This recovery email is already assigned elsewhere.",
      });
      return;
    }

    admin.recoveryEmail = pendingEmail;
    admin.recoveryEmailVerifiedAt = new Date();

    admin.pendingRecoveryEmail = undefined;

    await admin.save();

    res.status(200).json({
      message: "Recovery email verified successfully.",
      recoveryEmail: admin.recoveryEmail,
      recoveryEmailVerified: true,
    });
  } catch (error) {
    console.error(
      "Recovery email verification failed:",
      error
    );

    res.status(500).json({
      message: "Unable to verify recovery email.",
    });
  }
};

// ========================================
// REQUEST PASSWORD RESET OTP
// ========================================

export const requestPasswordResetOTP = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const loginEmail = normalizeEmail(
      String(req.body.email || "")
    );

    if (!isValidEmail(loginEmail)) {
      res.status(200).json({
        message: GENERIC_RESET_RESPONSE,
      });
      return;
    }

    const admin = await Admin.findOne({
      email: loginEmail,
      isActive: true,
    });

    // Never disclose whether the account exists or has recovery configured.
    if (
      !admin ||
      !admin.recoveryEmail ||
      !admin.recoveryEmailVerifiedAt
    ) {
      res.status(200).json({
        message: GENERIC_RESET_RESPONSE,
      });
      return;
    }

    if (!(await canRequestOTP(
      admin.id,
      "password_reset"
    ))) {
      res.status(200).json({
        message: GENERIC_RESET_RESPONSE,
      });
      return;
    }

    const sent = await createAndSendEmailOTP({
      adminId: admin.id,
      email: admin.recoveryEmail,
      purpose: "password_reset",
    });

    if (!sent) {
      res.status(200).json({
        message: GENERIC_RESET_RESPONSE,
      });
      return;
    }

    res.status(200).json({
      message: GENERIC_RESET_RESPONSE,
    });
  } catch (error) {
    console.error(
      "Password reset OTP request failed:",
      error
    );

    res.status(200).json({
      message: GENERIC_RESET_RESPONSE,
    });
  }
};

// ========================================
// RESET ADMIN PASSWORD
// ========================================

export const resetAdminPassword = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const loginEmail = normalizeEmail(
      String(req.body.email || "")
    );

    const otp = String(req.body.otp || "").trim();

    const newPassword = String(
      req.body.newPassword || ""
    );

    const confirmPassword = String(
      req.body.confirmPassword || ""
    );

    if (
      !isValidEmail(loginEmail) ||
      !/^\d{6}$/.test(otp)
    ) {
      res.status(400).json({
        message: "Invalid password reset request.",
      });
      return;
    }

    if (!isValidPassword(newPassword)) {
      res.status(400).json({
        message:
          "Password must contain at least 12 characters and must not exceed 72 UTF-8 bytes.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      res.status(400).json({
        message: "Passwords do not match.",
      });
      return;
    }

    const admin = await Admin.findOne({
      email: loginEmail,
      isActive: true,
    });

    if (
      !admin ||
      !admin.recoveryEmail ||
      !admin.recoveryEmailVerifiedAt
    ) {
      res.status(400).json({
        message: "Invalid or expired password reset request.",
      });
      return;
    }

    const result = await verifyOTPRecord({
      adminId: admin.id,
      purpose: "password_reset",
      email: admin.recoveryEmail,
      otp,
    });

    if (!result.success || !result.otpRecord) {
      res.status(400).json({
        message: result.message || "Invalid or expired OTP.",
      });
      return;
    }

    // Prevent OTP reuse and concurrent reset attempts.
    const consumed = await PasswordResetOTP.findOneAndUpdate(
      {
        _id: result.otpRecord._id,
        consumedAt: null,
        expiresAt: { $gt: new Date() },
        attempts: { $lt: MAX_OTP_ATTEMPTS },
      },
      {
        $set: {
          consumedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!consumed) {
      res.status(400).json({
        message: "Invalid or expired password reset request.",
      });
      return;
    }

    const newPasswordHash = await hashPassword(newPassword);

    admin.passwordHash = newPasswordHash;

    // Align timestamp to the nearest second.
    admin.passwordChangedAt = new Date(
      Math.floor(Date.now() / 1000) * 1000
    );

    await admin.save();

    // Record the reset against the actual administrator.
    res.locals.admin = admin;

    await logActivity(req, res, {
      module: "auth",
      action: "password_reset",
      description: "Administrator password reset completed.",
      targetId: admin.id,
      targetName: admin.name,
    });

    res.status(200).json({
      message:
        "Password reset successfully. Please log in using your new password.",
    });
  } catch (error) {
    console.error(
      "Administrator password reset failed:",
      error
    );

    res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};
