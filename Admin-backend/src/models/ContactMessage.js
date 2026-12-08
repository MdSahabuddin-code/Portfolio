const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    countryCode: String,
    phone: String,
    fullPhone: String,
    message: String,
    ipAddress: String,
    userAgent: String,
    submittedAt: { type: Date, default: Date.now },
    emailNotificationSent: Boolean,
    userConfirmationSent: Boolean,
    userConfirmationError: String,
    status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' },
    readAt: { type: Date, default: null },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
