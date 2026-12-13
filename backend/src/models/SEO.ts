
import mongoose, { Document, Schema } from "mongoose";

// ========================================
// SEO INTERFACE
// ========================================

export interface ISEO extends Document {
  key: string;

  siteTitle: string;
  titleSeparator: string;
  metaDescription: string;
  siteUrl: string;

  ogTitle: string;
  ogDescription: string;
  ogImage: string;

  defaultKeywords: string[];

  robotsIndex: boolean;
  robotsFollow: boolean;

  googleSiteVerification: string;

  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// SEO SCHEMA
// ========================================

const seoSchema = new Schema<ISEO>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: "global",
    },

    siteTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "S-DevWorks | Independent Digital Studio",
    },

    titleSeparator: {
      type: String,
      trim: true,
      maxlength: 10,
      default: "|",
    },

    metaDescription: {
      type: String,
      trim: true,
      maxlength: 170,
      default:
        "S-DevWorks is an independent digital studio building meaningful digital experiences through technology, design, and collaboration.",
    },

    siteUrl: {
      type: String,
      trim: true,
      default: "",
    },

    ogTitle: {
      type: String,
      trim: true,
      maxlength: 70,
      default: "S-DevWorks | Independent Digital Studio",
    },

    ogDescription: {
      type: String,
      trim: true,
      maxlength: 200,
      default: "Two minds. One vision. Meaningful digital experiences.",
    },

    ogImage: {
      type: String,
      trim: true,
      default: "",
    },

    defaultKeywords: {
      type: [String],
      default: [],
    },

    robotsIndex: {
      type: Boolean,
      default: true,
    },

    robotsFollow: {
      type: Boolean,
      default: true,
    },

    googleSiteVerification: {
      type: String,
      trim: true,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// MODEL
// ========================================

const SEO = mongoose.model<ISEO>("SEO", seoSchema);

export default SEO;
