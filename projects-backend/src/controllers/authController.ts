import { Request, Response } from "express";

import Admin from "../models/Admin";

import {
  CHALLENGE_TTL_MS,
  MAX_OTP_ATTEMPTS,
  OTP_TTL_MS,
  OTP_TTL_SECONDS,
  comparePassword,
  generateAuthToken,
  generateChallengeToken,
  generateOtpCode,
  hashOtpSecretValue,
  maskEmailAddress,
  timingSafeEqualHex,
} from "../services/authService";
import { sendAdminOtpEmail } from "../services/otpMailerService";

// Cookie configuration
const COOKIE_NAME = "sdevworks_admin_token";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

function getClientIp(req: Request): string | null {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || req.ip || null;
}

function emptyOtpState() {
  return {
    codeHash: null,
    expiresAt: null,
    generatedAt: null,
    attempts: 0,
    rememberMePending: false,
    challengeTokenHash: null,
    sentToEmail: null,
  };
}

// POST: Admin Login Step 1 (Verify email + password, save OTP to Admin in DB, send to S-DevWorks mail)
export const loginAdmin = async (req: Request, res: Response) => {
  try {
    const { email, password, rememberMe } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
      return;
    }

    const shouldRemember = rememberMe === true;

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    }).select("+passwordHash +otp.codeHash +otp.challengeTokenHash");

    if (!admin || !admin.isActive) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const isPasswordValid = await comparePassword(password, admin.passwordHash);

    if (!isPasswordValid) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    const otpCode = generateOtpCode();
    const challengeToken = generateChallengeToken();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + OTP_TTL_MS);

    admin.otp = {
      codeHash: hashOtpSecretValue(otpCode),
      expiresAt,
      generatedAt: now,
      attempts: 0,
      rememberMePending: shouldRemember,
      challengeTokenHash: hashOtpSecretValue(challengeToken),
      sentToEmail: null,
    };
    await admin.save();

    try {
      const { sentToEmail } = await sendAdminOtpEmail({
        otpCode,
        adminName: admin.name,
        adminEmail: admin.email,
        ipAddress: getClientIp(req),
        expiresAt,
        expiresInSeconds: OTP_TTL_SECONDS,
      });

      admin.otp.sentToEmail = sentToEmail;
      await admin.save();

      res.status(200).json({
        success: true,
        requiresOtp: true,
        message: "A 6-digit OTP has been sent to S-DevWorks admin mail.",
        data: {
          challengeToken,
          maskedEmail: maskEmailAddress(sentToEmail),
          expiresInSeconds: OTP_TTL_SECONDS,
          expiresAt: expiresAt.toISOString(),
        },
      });
    } catch (mailError) {
      // Roll back pending OTP if SMTP fails so user is not locked in a dead challenge
      admin.otp = emptyOtpState();
      await admin.save();

      console.error("Failed to send Admin OTP email:", mailError);
      res.status(502).json({
        success: false,
        message:
          mailError instanceof Error
            ? `Could not send verification OTP email: ${mailError.message}`
            : "Could not send verification OTP email. Please verify SMTP settings.",
      });
    }
  } catch (error) {
    console.error("Admin login error:", error);

    res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
};

// POST: Admin Login Step 2 (Verify 6-digit OTP against DB, reset OTP fields, issue JWT cookie)
export const verifyAdminOtp = async (req: Request, res: Response) => {
  try {
    const { challengeToken, otp } = req.body ?? {};

    if (typeof challengeToken !== "string" || !challengeToken.trim()) {
      res.status(400).json({
        success: false,
        message: "Verification session expired. Please sign in again.",
      });
      return;
    }

    const cleanOtp = String(otp ?? "").trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      res.status(400).json({
        success: false,
        message: "Please enter a valid 6-digit verification code.",
      });
      return;
    }

    const challengeHash = hashOtpSecretValue(challengeToken.trim());
    const admin = await Admin.findOne({
      "otp.challengeTokenHash": challengeHash,
    }).select("+otp.codeHash +otp.challengeTokenHash");

    if (!admin || !admin.isActive || !admin.otp?.generatedAt) {
      res.status(401).json({
        success: false,
        message: "Invalid or expired verification session. Please sign in again.",
      });
      return;
    }

    if (Date.now() - new Date(admin.otp.generatedAt).getTime() > CHALLENGE_TTL_MS) {
      admin.otp = emptyOtpState();
      await admin.save();
      res.status(401).json({
        success: false,
        message: "Verification session expired. Please sign in again.",
      });
      return;
    }

    if (!admin.otp.codeHash || !admin.otp.expiresAt) {
      res.status(400).json({
        success: false,
        otpExpired: true,
        message: "No active OTP found. Please generate a new OTP.",
      });
      return;
    }

    if (new Date(admin.otp.expiresAt).getTime() < Date.now()) {
      res.status(400).json({
        success: false,
        otpExpired: true,
        message: "OTP expired after 3 minutes. Please generate a new OTP.",
      });
      return;
    }

    const expectedHash = admin.otp.codeHash;
    const candidateHash = hashOtpSecretValue(cleanOtp);

    if (!timingSafeEqualHex(candidateHash, expectedHash)) {
      const nextAttempts = Number(admin.otp.attempts || 0) + 1;
      admin.otp.attempts = nextAttempts;

      if (nextAttempts >= MAX_OTP_ATTEMPTS) {
        // Invalidate current OTP code on too many failed attempts; allow resend after expiry
        admin.otp.codeHash = null;
        await admin.save();
        res.status(429).json({
          success: false,
          otpExhausted: true,
          message:
            "Too many incorrect OTP attempts. Please generate a new OTP once the timer completes.",
        });
        return;
      }

      await admin.save();
      const remaining = MAX_OTP_ATTEMPTS - nextAttempts;
      res.status(401).json({
        success: false,
        message: `Incorrect 6-digit OTP. ${remaining} attempt${remaining === 1 ? "" : "s"} remaining.`,
      });
      return;
    }

    const shouldRemember = Boolean(admin.otp.rememberMePending);

    // Clear OTP fields in MongoDB on successful verification
    admin.otp = emptyOtpState();
    await admin.save();

    const token = generateAuthToken(admin._id.toString(), shouldRemember);

    const rememberCookieOptions = shouldRemember
      ? { maxAge: 30 * 24 * 60 * 60 * 1000 }
      : {};

    res.cookie(COOKIE_NAME, token, {
      ...cookieOptions,
      ...rememberCookieOptions,
    });

    res.status(200).json({
      success: true,
      message: "Admin verification successful",
      data: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error("Verify Admin OTP error:", error);
    res.status(500).json({
      success: false,
      message: "OTP verification failed. Please try again.",
    });
  }
};

// POST: Resend / Generate New 6-digit OTP after 3 minutes (180 seconds)
export const resendAdminOtp = async (req: Request, res: Response) => {
  try {
    const { challengeToken } = req.body ?? {};

    if (typeof challengeToken !== "string" || !challengeToken.trim()) {
      res.status(400).json({
        success: false,
        message: "Verification session missing. Please sign in again.",
      });
      return;
    }

    const challengeHash = hashOtpSecretValue(challengeToken.trim());
    const admin = await Admin.findOne({
      "otp.challengeTokenHash": challengeHash,
    }).select("+otp.codeHash +otp.challengeTokenHash");

    if (!admin || !admin.isActive || !admin.otp?.generatedAt) {
      res.status(401).json({
        success: false,
        message: "Verification session expired. Please sign in again.",
      });
      return;
    }

    if (Date.now() - new Date(admin.otp.generatedAt).getTime() > CHALLENGE_TTL_MS) {
      admin.otp = emptyOtpState();
      await admin.save();
      res.status(401).json({
        success: false,
        message: "Verification session expired. Please sign in again.",
      });
      return;
    }

    if (
      admin.otp.expiresAt &&
      new Date(admin.otp.expiresAt).getTime() > Date.now()
    ) {
      const remainingSeconds = Math.ceil(
        (new Date(admin.otp.expiresAt).getTime() - Date.now()) / 1000
      );
      res.status(429).json({
        success: false,
        remainingSeconds,
        message: `Current OTP is still valid. Please wait ${remainingSeconds}s before generating a new OTP.`,
      });
      return;
    }

    const nextOtp = generateOtpCode();
    const nextChallenge = generateChallengeToken();
    const now = new Date();
    const nextExpiresAt = new Date(now.getTime() + OTP_TTL_MS);
    const rememberPending = Boolean(admin.otp.rememberMePending);

    // Reset all OTP fields cleanly in DB with the new OTP
    admin.otp = {
      codeHash: hashOtpSecretValue(nextOtp),
      expiresAt: nextExpiresAt,
      generatedAt: now,
      attempts: 0,
      rememberMePending: rememberPending,
      challengeTokenHash: hashOtpSecretValue(nextChallenge),
      sentToEmail: null,
    };
    await admin.save();

    try {
      const { sentToEmail } = await sendAdminOtpEmail({
        otpCode: nextOtp,
        adminName: admin.name,
        adminEmail: admin.email,
        ipAddress: getClientIp(req),
        expiresAt: nextExpiresAt,
        expiresInSeconds: OTP_TTL_SECONDS,
      });

      admin.otp.sentToEmail = sentToEmail;
      await admin.save();

      res.status(200).json({
        success: true,
        message: "A new 6-digit OTP has been sent to S-DevWorks admin mail.",
        data: {
          challengeToken: nextChallenge,
          maskedEmail: maskEmailAddress(sentToEmail),
          expiresInSeconds: OTP_TTL_SECONDS,
          expiresAt: nextExpiresAt.toISOString(),
        },
      });
    } catch (mailError) {
      admin.otp = emptyOtpState();
      await admin.save();

      console.error("Failed to resend Admin OTP email:", mailError);
      res.status(502).json({
        success: false,
        message: "Could not send a new OTP email. Please try again shortly.",
      });
    }
  } catch (error) {
    console.error("Resend Admin OTP error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate a new OTP. Please try again.",
    });
  }
};

// POST: Cancel pending OTP challenge and reset DB OTP fields cleanly
export const cancelAdminOtp = async (req: Request, res: Response) => {
  try {
    const { challengeToken } = req.body ?? {};
    if (typeof challengeToken === "string" && challengeToken.trim()) {
      const challengeHash = hashOtpSecretValue(challengeToken.trim());
      await Admin.updateOne(
        { "otp.challengeTokenHash": challengeHash },
        { $set: { otp: emptyOtpState() } }
      );
    }

    res.status(200).json({
      success: true,
      message: "OTP session cleared.",
    });
  } catch {
    res.status(200).json({
      success: true,
      message: "OTP session cleared.",
    });
  }
};

// POST: Admin Logout
export const logoutAdmin = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);

  res.status(200).json({
    success: true,
    message: "Admin logout successful",
  });
};

// GET: Currently Logged-in Admin
export const getCurrentAdmin = (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: res.locals.admin,
  });
};
