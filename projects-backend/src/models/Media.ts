
import mongoose, { Schema, Document } from "mongoose";

export interface IMedia extends Document {
  filename: string;
  originalName: string;
  url: string;
  mimeType: string;
  size: number;
  category: "team" | "project" | "general";
}

const mediaSchema = new Schema<IMedia>(
  {
    filename: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    url: {
      type: String,
      required: true,
      trim: true,
    },

    mimeType: {
      type: String,
      required: true,
      trim: true,
    },

    size: {
      type: Number,
      required: true,
      min: 0,
    },

    category: {
      type: String,
      enum: ["team", "project", "general"],
      default: "general",
    },
  },
  {
    timestamps: true,
  }
);

// Avoid model recompilation during development.
const Media =
  mongoose.models.Media ||
  mongoose.model<IMedia>("Media", mediaSchema);

export default Media;
