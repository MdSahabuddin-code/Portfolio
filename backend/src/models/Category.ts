
import mongoose, { Schema, Document } from "mongoose";

// ========================================
// CATEGORY INTERFACE
// ========================================

export interface ICategory extends Document {
  name: string;
  nameKey: string;
  slug: string;
  description: string;
  isActive: boolean;
  sortOrder: number;

  // Mongoose timestamps
  createdAt: Date;
  updatedAt: Date;
}

// ========================================
// CATEGORY SCHEMA
// ========================================

const categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: [true, "Category name is required"],
      trim: true,
    },

    // Used to prevent duplicate names regardless of letter case.
    nameKey: {
      type: String,
      required: true,
      unique: true,
      select: false,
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
      trim: true,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    // Controls category display order and Client Chronicles volume number.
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
// NORMALIZE CATEGORY NAME
// ========================================

categorySchema.pre("validate", function () {
  if (this.name) {
    this.nameKey = this.name.trim().toLowerCase();
  }
});

// ========================================
// INDEXES
// ========================================

categorySchema.index({ sortOrder: 1, name: 1 });

// ========================================
// MODEL
// ========================================

const Category = mongoose.model<ICategory>(
  "Category",
  categorySchema
);

export default Category;
