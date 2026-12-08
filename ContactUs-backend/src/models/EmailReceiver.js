const mongoose = require('mongoose');

/**
 * Every inbox that should receive a notification email whenever the public
 * Contact Us form is submitted. Fully managed (add/edit/delete) from the
 * Admin dashboard's Email > Receiver Email page. The mailer re-reads the
 * active receivers from this collection on every submission, so the list
 * always reflects the current database state.
 */
const emailReceiverSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Receiver email is required'],
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
    },
    label: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Label cannot exceed 100 characters'],
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EmailReceiver', emailReceiverSchema);
