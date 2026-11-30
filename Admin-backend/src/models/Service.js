const mongoose = require('mongoose');

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, required: true, trim: true },
    // Foreign key reference to the Category collection, same pattern as
    // Project, so services and projects share one source of truth for
    // category names.
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Service category is required'],
    },
    features: { type: [String], default: [] },
    actualPrice: { type: Number, required: true, min: 0 },
    currentPrice: { type: Number, required: true, min: 0 },
    published: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Discount is always derived from actualPrice/currentPrice at read time —
// never stored, so it can never drift out of sync with the two prices.
serviceSchema.virtual('discountPercent').get(function discountPercent() {
  if (!this.actualPrice || this.actualPrice <= 0 || this.currentPrice >= this.actualPrice) {
    return 0;
  }
  return Math.round(((this.actualPrice - this.currentPrice) / this.actualPrice) * 100);
});

module.exports = mongoose.model('Service', serviceSchema);
