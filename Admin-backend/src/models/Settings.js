const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'S-DevWorks' },
    siteDescription: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    socialLinks: { type: Map, of: String, default: {} },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
