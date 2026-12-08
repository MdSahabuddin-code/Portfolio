const mongoose = require('mongoose');

/**
 * Stores each Contact Us submission from the portfolio site.
 * No authentication is attached to these documents — the form is public.
 */
const contactMessageSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
    },
    countryCode: {
      type: String,
      trim: true,
      default: '+91',
      maxlength: [8, 'Country code cannot exceed 8 characters'],
    },
    phone: {
      type: String,
      trim: true,
      default: null,
      maxlength: [20, 'Phone number cannot exceed 20 characters'],
    },
    fullPhone: {
      type: String,
      trim: true,
      default: null,
      maxlength: [28, 'Full phone number cannot exceed 28 characters'],
    },
    message: {
      type: String,
      required: [true, 'Message is required'],
      trim: true,
      minlength: [5, 'Message must be at least 5 characters'],
      maxlength: [1000, 'Message cannot exceed 1000 characters'],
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
    emailReceivers: {
      type: [String],
      default: [],
    },
    emailDeliveredTo: {
      type: [String],
      default: [],
    },
    emailFailureReason: {
      type: String,
      trim: true,
      default: null,
    },
    userConfirmationSent: {
      type: Boolean,
      default: false,
    },
    userConfirmationError: {
      type: String,
      trim: true,
      default: null,
    },
    status: {
      type: String,
      enum: ['new', 'read', 'responded'],
      default: 'new',
    },
    adminNote: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin note cannot exceed 1000 characters'],
    },
    source: {
      type: String,
      enum: ['website', 'manual'],
      default: 'website',
    },
  },
  {
    timestamps: true, // adds createdAt / updatedAt as well
  }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
