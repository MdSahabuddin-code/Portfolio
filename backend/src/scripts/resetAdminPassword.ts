
import dotenv from "dotenv";
import mongoose from "mongoose";
import Admin from "../models/Admin";
import { hashPassword } from "../services/authService";

dotenv.config();

const resetAdminPassword = async () => {
  try {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
    }

    if (password.length < 12) {
      throw new Error("Password must be at least 12 characters");
    }

    if (Buffer.byteLength(password, "utf8") > 72) {
      throw new Error("Password must not exceed 72 bytes");
    }

    const mongoURI = process.env.MONGODB_URI;

    if (!mongoURI) {
      throw new Error("MONGODB_URI is missing");
    }

    await mongoose.connect(mongoURI);

    const admin = await Admin.findOne({ email }).select("+passwordHash");

    if (!admin) {
      throw new Error(`No admin account found for: ${email}`);
    }

    if (admin.role !== "super_admin") {
      throw new Error("The selected account is not a Super Admin");
    }

    if (!admin.isActive) {
      throw new Error("The selected Super Admin account is inactive");
    }

    admin.passwordHash = await hashPassword(password);

    admin.passwordChangedAt = new Date(
      Math.floor(Date.now() / 1000) * 1000
    );

    await admin.save();

    console.log("--------------------------------");
    console.log("Password reset successfully!");
    console.log(`Administrator: ${admin.name}`);
    console.log(`Login email: ${admin.email}`);
    console.log("--------------------------------");
  } catch (error) {
    console.error("Password reset failed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

resetAdminPassword();
