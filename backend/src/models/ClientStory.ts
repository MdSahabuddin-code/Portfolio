
import mongoose, { Document, Schema } from "mongoose";

// ========================================
// CLIENT STORY TYPES
// ========================================

export type ClientStoryStatus = "draft" | "published";

// ========================================
// CLIENT STORY PALETTE INTERFACE
// ========================================

export interface IClientStoryPalette {
  bg: string;
  motifColor: string;
  fg: string;
  accent: string;
  tag: string;
}

// ========================================
// CLIENT STORY INTERFACE
// ========================================

export interface IClientStory extends Document {
  slug: string;
  volume: string;

  // Uses the category name from the Categories collection.
  category: string;

  client: string;
  shortTitle: string;
  deliverable: string;

  snippet: string;
  message: string;
  reviewer: string;
  credit: string;

  palette: IClientStoryPalette;

  status: ClientStoryStatus;
  featured: boolean;
  sortOrder: number;

  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// CLIENT STORY PALETTE SCHEMA
// ========================================

const clientStoryPaletteSchema = new Schema<IClientStoryPalette>(
  {
    bg: {
      type: String,
      required: [true, "Background color is required"],
      trim: true,
    },

    motifColor: {
      type: String,
      required: [true, "Motif color is required"],
      trim: true,
    },

    fg: {
      type: String,
      required: [true, "Foreground color is required"],
      trim: true,
    },

    accent: {
      type: String,
      required: [true, "Accent color is required"],
      trim: true,
    },

    tag: {
      type: String,
      required: [true, "Category tag is required"],
      trim: true,
      uppercase: true,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// CLIENT STORY SCHEMA
// ========================================

const clientStorySchema = new Schema<IClientStory>(
  {
    // Unique identifier preserved from existing CLIENT_STORIES.
    slug: {
      type: String,
      required: [true, "Client story slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Book volume displayed on the shelf.
    volume: {
      type: String,
      required: [true, "Volume number is required"],
      trim: true,
    },

    // Category name from the central Categories collection.
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
    },

    // Client and project information.
    client: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
      maxlength: 120,
    },

    shortTitle: {
      type: String,
      required: [true, "Short title is required"],
      trim: true,
      maxlength: 100,
    },

    deliverable: {
      type: String,
      required: [true, "Deliverable is required"],
      trim: true,
      maxlength: 180,
    },

    // Testimonial content.
    snippet: {
      type: String,
      required: [true, "Testimonial snippet is required"],
      trim: true,
      maxlength: 300,
    },

    message: {
      type: String,
      required: [true, "Testimonial message is required"],
      trim: true,
      maxlength: 3000,
    },

    reviewer: {
      type: String,
      required: [true, "Reviewer information is required"],
      trim: true,
      maxlength: 150,
    },

    credit: {
      type: String,
      required: [true, "Project credit is required"],
      trim: true,
      maxlength: 250,
    },

    // Visual settings used to generate book artwork.
    palette: {
      type: clientStoryPaletteSchema,
      required: [true, "Story palette is required"],
    },

    // ========================================
    // PUBLISHING SETTINGS
    // ========================================

    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      required: true,
    },

    featured: {
      type: Boolean,
      default: false,
    },

    sortOrder: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// INDEXES
// ========================================

clientStorySchema.index({ status: 1, sortOrder: 1 });
clientStorySchema.index({ category: 1, status: 1 });
clientStorySchema.index({ featured: 1, status: 1 });

// ========================================
// MODEL
// ========================================

const ClientStory = mongoose.model<IClientStory>(
  "ClientStory",
  clientStorySchema
);

export default ClientStory;
