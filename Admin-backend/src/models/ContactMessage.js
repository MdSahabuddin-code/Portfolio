const mongoose = require('mongoose');

const contactMessageSchema = new mongoose.Schema(
  {
    name: String,
    email: String,
    phone: String,
    message: String,
    ipAddress: String,
    userAgent: String,
    submittedAt: { type: Date, default: Date.now },
    emailNotificationSent: Boolean,
    status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' },
    readAt: { type: Date, default: null },
  },
  { timestamps: true, strict: false }
);

module.exports = mongoose.model('ContactMessage', contactMessageSchema);
