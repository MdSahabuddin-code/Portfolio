
import bcrypt from "bcryptjs";
import crypto from "crypto";

// Generate a cryptographically secure six-digit OTP
export const generateOTP = (): string => {
  return crypto.randomInt(100000, 1000000).toString();
};

// Hash OTP before storing it
export const hashOTP = async (
  otp: string
): Promise<string> => {
  return bcrypt.hash(otp, 12);
};

// Compare submitted OTP with stored hash
export const compareOTP = async (
  otp: string,
  otpHash: string
): Promise<boolean> => {
  return bcrypt.compare(otp, otpHash);
};

// OTP expiry: 10 minutes
export const getOTPExpiry = (): Date => {
  return new Date(Date.now() + 10 * 60 * 1000);
};

// Resend cooldown: 60 seconds
export const getOTPResendTime = (): Date => {
  return new Date(Date.now() + 60 * 1000);
};

// Check whether OTP has expired
export const isOTPExpired = (
  expiresAt: Date
): boolean => {
  return new Date() >= expiresAt;
};

// Maximum incorrect attempts
export const MAX_OTP_ATTEMPTS = 5;

// Maximum OTP resend cooldown in milliseconds
export const OTP_RESEND_COOLDOWN = 60 * 1000;
