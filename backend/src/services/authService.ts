
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import { AdminRole } from "../models/Admin";

// Hash password before saving it
export const hashPassword = async (
  password: string
): Promise<string> => {
  const saltRounds = 12;
  return await bcrypt.hash(password, saltRounds);
};

// Compare entered password with stored hash
export const comparePassword = async (
  password: string,
  passwordHash: string
): Promise<boolean> => {
  return await bcrypt.compare(password, passwordHash);
};

// Generate JWT authentication token
export const generateAuthToken = (
  adminId: string,
  role: AdminRole,
  rememberMe: boolean = false
): string => {
  const jwtSecret = process.env.JWT_SECRET;

  if (!jwtSecret) {
    throw new Error(
      "JWT_SECRET is missing from environment variables"
    );
  }

  return jwt.sign(
    {
      adminId,
      role,
    },
    jwtSecret,
    {
      expiresIn: rememberMe ? "30d" : "1d",
    }
  );
};
