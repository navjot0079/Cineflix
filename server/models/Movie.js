const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    index: true,
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  genres: {
    type: [String],
    required: [true, 'At least one genre is required'],
    index: true,
  },
  poster: {
    type: String,
    default: '',
  },
  backdrop: {
    type: String,
    default: '',
  },
  trailerUrl: {
    type: String,
    default: '',
  },
  releaseDate: {
    type: Date,
    required: true,
  },
  runtime: {
    type: Number,
    required: true,
    min: 1,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 10,
  },
  popularity: {
    type: Number,
    default: 0,
  },
  cast: [{
    name: { type: String, required: true },
    character: { type: String, default: '' },
    photo: { type: String, default: '' },
  }],
  director: {
    type: String,
    default: '',
  },
  language: {
    type: String,
    default: 'English',
  },
  type: {
    type: String,
    enum: ['movie', 'tv'],
    default: 'movie',
    index: true,
  },
  seasons: {
    type: Number,
    default: 0,
  },
  viewCount: {
    type: Number,
    default: 0,
  },
  weeklyViewCount: {
    type: Number,
    default: 0,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  tmdbId: {
    type: Number,
    index: true,
  },
  trailerKey: {
    type: String,
    default: '',
  },
  logoUrl: {
    type: String,
    default: '',
  },
  tagline: {
    type: String,
    default: '',
  },
  maturityRating: {
    type: String,
    default: '',
  },
  originalLanguage: {
    type: String,
    default: 'en',
    index: true,
  },
  badges: {
    type: [String],
    default: [],
  },
  categories: {
    type: [String],
    default: [],
    index: true,
  },
  isKids: {
    type: Boolean,
    default: false,
    index: true,
  },
}, {
  timestamps: true,
});

// Text index for search (use dummy language_override so Movie.language like 'Korean'/'Japanese' doesn't collide with MongoDB stemmer)
movieSchema.index({ title: 'text', description: 'text' }, { language_override: 'textSearchLang' });

// Compound indexes for common queries
movieSchema.index({ type: 1, genres: 1 });
movieSchema.index({ tmdbId: 1, type: 1 }, { unique: true, sparse: true });
movieSchema.index({ popularity: -1 });
movieSchema.index({ rating: -1 });
movieSchema.index({ viewCount: -1 });
movieSchema.index({ releaseDate: -1 });
movieSchema.index({ featured: 1 });

module.exports = mongoose.model('Movie', movieSchema);
