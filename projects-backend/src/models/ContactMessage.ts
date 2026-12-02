
import mongoose, { Schema, Document } from "mongoose";

export type ContactStatus = "new" | "read" | "responded";

export interface IContactMessage extends Document {
  name: string;
  email: string;
  phone: string | null;
  message: string;
  ipAddress: string | null;
  userAgent: string | null;
  submittedAt: Date;
  emailNotificationSent: boolean;

  status: ContactStatus;
  adminNote: string;
  source: "website" | "manual";
  respondedAt: Date | null;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      maxlength: [254, "Email cannot exceed 254 characters"],
    },

    phone: {
      type: String,
      trim: true,
      default: null,
      maxlength: [20, "Phone number cannot exceed 20 characters"],
    },

    message: {
      type: String,
      required: [true, "Message is required"],
      trim: true,
      minlength: [5, "Message must be at least 5 characters"],
      maxlength: [1000, "Message cannot exceed 1000 characters"],
    },

    ipAddress: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },

    submittedAt: {
      type: Date,
      default: Date.now,
    },

    emailNotificationSent: {
      type: Boolean,
      default: false,
    },

    status: {
      type: String,
      enum: ["new", "read", "responded"],
      default: "new",
    },

    adminNote: {
      type: String,
      trim: true,
      default: "",
      maxlength: [2000, "Admin note cannot exceed 2000 characters"],
    },

    source: {
      type: String,
      enum: ["website", "manual"],
      default: "website",
    },

    respondedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ContactMessage = mongoose.model<IContactMessage>(
  "ContactMessage",
  contactMessageSchema
);

export default ContactMessage;
