import mongoose, { Document, Schema } from "mongoose";

export interface IAdminOtp {
  codeHash: string | null;
  expiresAt: Date | null;
  generatedAt: Date | null;
  attempts: number;
  rememberMePending: boolean;
  challengeTokenHash: string | null;
  sentToEmail: string | null;
}

// Admin document structure
export interface IAdmin extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: "admin";
  isActive: boolean;
  otp: IAdminOtp;
}

// Admin schema
const adminSchema = new Schema<IAdmin>(
  {
    name: {
      type: String,
      required: [true, "Admin name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Admin email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["admin"],
      default: "admin",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    otp: {
      codeHash: {
        type: String,
        default: null,
        select: false,
      },
      expiresAt: {
        type: Date,
        default: null,
      },
      generatedAt: {
        type: Date,
        default: null,
      },
      attempts: {
        type: Number,
        default: 0,
      },
      rememberMePending: {
        type: Boolean,
        default: false,
      },
      challengeTokenHash: {
        type: String,
        default: null,
        select: false,
      },
      sentToEmail: {
        type: String,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Create Admin model
const Admin = mongoose.model<IAdmin>("Admin", adminSchema);

export default Admin;
