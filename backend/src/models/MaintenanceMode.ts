
import mongoose, { Document, Schema } from "mongoose";

// ========================================
// MAINTENANCE MODE INTERFACE
// ========================================

export interface IMaintenanceMode extends Document {
  key: string;

  isEnabled: boolean;

  heading: string;

  message: string;

  expectedReturnAt?: Date | null;

  updatedBy?: mongoose.Types.ObjectId | null;

  createdAt: Date;

  updatedAt: Date;
}

// ========================================
// MAINTENANCE MODE SCHEMA
// ========================================

const maintenanceModeSchema = new Schema<IMaintenanceMode>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "global",
      immutable: true,
      trim: true,
    },

    isEnabled: {
      type: Boolean,
      default: false,
      required: true,
    },

    heading: {
      type: String,
      default: "We'll Be Back Soon",
      required: true,
      trim: true,
      maxlength: 120,
    },

    message: {
      type: String,
      default:
        "We're currently improving our website to serve you better. Please check back soon.",
      required: true,
      trim: true,
      maxlength: 1000,
    },

    expectedReturnAt: {
      type: Date,
      default: null,
    },

    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// ========================================
// INDEXES
// ========================================

maintenanceModeSchema.index(
  { key: 1 },
  { unique: true, name: "unique_maintenance_mode_key" }
);

// ========================================
// MODEL
// ========================================

const MaintenanceMode = mongoose.model<IMaintenanceMode>(
  "MaintenanceMode",
  maintenanceModeSchema
);

export default MaintenanceMode;
