
import mongoose, { Schema, Document } from "mongoose";

export interface ICategory extends Document {
  name: string;
  nameKey: string;
  slug: string;
  description: string;
  isActive: boolean;
}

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
  },
  {
    timestamps: true,
  }
);

// Keep the normalized name synchronized before saving.
categorySchema.pre("validate", function () {
  if (this.name) {
    this.nameKey = this.name.trim().toLowerCase();
  }
});

const Category = mongoose.model<ICategory>(
  "Category",
  categorySchema
);

export default Category;
