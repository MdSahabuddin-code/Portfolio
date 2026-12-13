import mongoose, { Schema, Document } from "mongoose";

// ========================================
// PROJECT SEO INTERFACE
// ========================================

export interface IProjectSEO {
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  noIndex?: boolean;
}

// ========================================
// PROJECT INTERFACE
// ========================================

export interface IProject extends Document {
  title: string;
  slug: string;
  description: string;
  category: string;

  technologies: string[];
  developers: string[];

  githubUrl?: string;
  youtubeUrl?: string;
  liveUrl?: string;

  thumbnail?: string;
  images: string[];

  featured: boolean;
  published: boolean;

  seo?: IProjectSEO;
}

// ========================================
// PROJECT SEO SCHEMA
// ========================================

const projectSEOSchema = new Schema<IProjectSEO>(
  {
    metaTitle: {
      type: String,
      trim: true,
      maxlength: 70,
    },

    metaDescription: {
      type: String,
      trim: true,
      maxlength: 170,
    },

    focusKeyword: {
      type: String,
      trim: true,
    },

    canonicalUrl: {
      type: String,
      trim: true,
    },

    ogTitle: {
      type: String,
      trim: true,
      maxlength: 70,
    },

    ogDescription: {
      type: String,
      trim: true,
      maxlength: 200,
    },

    ogImage: {
      type: String,
      trim: true,
    },

    noIndex: {
      type: Boolean,
      default: false,
    },
  },
  {
    _id: false,
  }
);

// ========================================
// PROJECT SCHEMA
// ========================================

const projectSchema = new Schema<IProject>(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Project category is required"],
      trim: true,
    },

    technologies: {
      type: [String],
      required: true,
      default: [],
    },

    developers: {
      type: [String],
      required: true,
      default: [],
    },

    githubUrl: {
      type: String,
      trim: true,
    },

    youtubeUrl: {
      type: String,
      trim: true,
    },

    liveUrl: {
      type: String,
      trim: true,
    },

    thumbnail: {
      type: String,
      trim: true,
    },

    images: {
      type: [String],
      default: [],
    },

    featured: {
      type: Boolean,
      default: false,
    },

    published: {
      type: Boolean,
      default: false,
    },

    seo: {
      type: projectSEOSchema,
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// EXPORT PROJECT MODEL
// ========================================

const Project = mongoose.model<IProject>("Project", projectSchema);

export default Project;