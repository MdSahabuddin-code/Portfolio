const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    subtitle: { type: String, trim: true, default: '' },
    description: { type: String, required: true, trim: true },
    // Foreign key reference to the Category collection (industrial
    // primary/foreign key pattern instead of a free-text string).
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Project category is required'],
    },
    year: { type: String, trim: true, default: '' },
    technologies: { type: [String], default: [] },
    developers: { type: [String], default: [] },
    githubUrl: { type: String, trim: true, default: '' },
    youtubeUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator(value) {
          if (!value) return true;
          return /^(https?:\/\/)?(www\.|m\.)?(youtube\.com\/(watch\?v=|embed\/|shorts\/|live\/)[\w-]+|youtu\.be\/[\w-]+)(\S*)?$/i.test(
            value
          );
        },
        message: 'Video link must be a valid YouTube URL.',
      },
    },
    liveUrl: { type: String, trim: true, default: '' },
    thumbnail: { type: String, trim: true, default: '' },
    images: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    published: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Project', projectSchema);
