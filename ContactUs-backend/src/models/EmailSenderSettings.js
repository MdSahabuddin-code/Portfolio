const mongoose = require('mongoose');

/**
 * Singleton document holding the outgoing mail account used to send the
 * "new contact form submission" notification email. Managed entirely from
 * the Admin dashboard's Email > Sender Email page — no restart required
 * when it changes, since the mailer re-reads this document on every send.
 */
const emailSenderSettingsSchema = new mongoose.Schema(
  {
    provider: {
      type: String,
      trim: true,
      lowercase: true,
      enum: ['gmail', 'outlook', 'yahoo', 'custom'],
      default: 'gmail',
    },
    email: {
      type: String,
      required: [true, 'Sender email address is required'],
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
    },
    // The Gmail "App Password" (or equivalent SMTP password for another
    // provider) used to authenticate the outgoing mail account.
    appPassword: {
      type: String,
      required: [true, 'Email app password is required'],
      trim: true,
    },
    // Only used when provider === 'custom' (anything other than the
    // well-known services Nodemailer recognises by name).
    smtpHost: {
      type: String,
      trim: true,
      default: '',
    },
    smtpPort: {
      type: Number,
      default: null,
    },
    smtpSecure: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmailSenderSettings', emailSenderSettingsSchema);
