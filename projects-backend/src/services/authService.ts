import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const OTP_TTL_SECONDS = 180;
export const OTP_TTL_MS = OTP_TTL_SECONDS * 1000;
export const MAX_OTP_ATTEMPTS = 5;
export const CHALLENGE_TTL_MS = 30 * 60 * 1000;

function getJwtSecret(): string {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET is missing from environment variables");
  }
  return jwtSecret;
}

// 1. Hash password before saving it
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// 2. Compare entered password with stored hash
export const comparePassword = async (
  password: string,
  passwordHash: string
): Promise<boolean> => {
  return await bcrypt.compare(password, passwordHash);
};

// 3. Generate JWT authentication token
export const generateAuthToken = (
  adminId: string,
  rememberMe: boolean = false
): string => {
  return jwt.sign(
    {
      adminId,
      role: "admin",
    },
    getJwtSecret(),
    {
      expiresIn: rememberMe ? "30d" : "1d",
    }
  );
};

// 4. Generate a 6-digit numeric OTP
export const generateOtpCode = (): string => {
  return crypto.randomInt(100000, 1000000).toString();
};

// 5. Generate an opaque login-challenge token tying step 1 & step 2
export const generateChallengeToken = (): string => {
  return crypto.randomBytes(32).toString("hex");
};

// 6. Hash sensitive OTP / challenge strings with HMAC-SHA256
export const hashOtpSecretValue = (value: string): string => {
  return crypto
    .createHmac("sha256", getJwtSecret())
    .update(String(value))
    .digest("hex");
};

// 7. Constant-time comparison for hex digests
export const timingSafeEqualHex = (a: string, b: string): boolean => {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
};

// 8. Mask email for display (e.g. "sd***l@gmail.com")
export const maskEmailAddress = (email: string): string => {
  const clean = String(email || "").trim();
  const [localPart, domain] = clean.split("@");
  if (!localPart || !domain) return "S-DevWorks mail";
  if (localPart.length <= 2) {
    return `${localPart[0]}***@${domain}`;
  }
  return `${localPart.slice(0, 2)}***${localPart.slice(-1)}@${domain}`;
};
