
import mongoose, { Document, Schema } from "mongoose";

// ========================================
// OTP PURPOSES
// ========================================

export type OTPPurpose =
  | "recovery_email_verification"
  | "password_reset";

// ========================================
// OTP CHANNEL
// ========================================

export type OTPChannel = "email";

// ========================================
// OTP INTERFACE
// ========================================

export interface IPasswordResetOTP extends Document {
  admin: mongoose.Types.ObjectId;
  purpose: OTPPurpose;
  channel: OTPChannel;
  destination: string;
  otpHash: string;
  expiresAt: Date;
  attempts: number;
  verifiedAt?: Date | null;
  consumedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// OTP SCHEMA
// ========================================

const passwordResetOTPSchema =
  new Schema<IPasswordResetOTP>(
    {
      admin: {
        type: Schema.Types.ObjectId,
        ref: "Admin",
        required: true,
        index: true,
      },

      purpose: {
        type: String,
        enum: [
          "recovery_email_verification",
          "password_reset",
        ],
        required: true,
      },

      channel: {
        type: String,
        enum: ["email"],
        default: "email",
        required: true,
      },

      destination: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
      },

      otpHash: {
        type: String,
        required: true,
        select: false,
      },

      expiresAt: {
        type: Date,
        required: true,
      },

      attempts: {
        type: Number,
        default: 0,
        min: 0,
      },

      verifiedAt: {
        type: Date,
        default: null,
      },

      consumedAt: {
        type: Date,
        default: null,
      },
    },
    { timestamps: true }
  );

// ========================================
// INDEXES
// ========================================

// Automatically remove expired OTP records.
passwordResetOTPSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

// Efficiently find OTP records for an admin and purpose.
passwordResetOTPSchema.index({
  admin: 1,
  purpose: 1,
  channel: 1,
  createdAt: -1,
});

// ========================================
// MODEL
// ========================================

const PasswordResetOTP =
  mongoose.model<IPasswordResetOTP>(
    "PasswordResetOTP",
    passwordResetOTPSchema
  );

export default PasswordResetOTP;
