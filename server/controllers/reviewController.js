const Review = require('../models/Review');
const Movie = require('../models/Movie');

// @desc    Create a review
// @route   POST /api/reviews/:movieId
exports.createReview = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    // Check if user already reviewed this movie
    const existingReview = await Review.findOne({
      user: req.user._id,
      movie: req.params.movieId,
    });

    if (existingReview) {
      // Update existing review
      existingReview.rating = req.body.rating;
      existingReview.review = req.body.review || existingReview.review;
      await existingReview.save();

      // Recalculate movie rating
      await updateMovieRating(req.params.movieId);

      return res.json({ review: existingReview, message: 'Review updated' });
    }

    const review = await Review.create({
      user: req.user._id,
      movie: req.params.movieId,
      rating: req.body.rating,
      review: req.body.review || '',
    });

    // Update movie rating
    await updateMovieRating(req.params.movieId);

    const populated = await Review.findById(review._id)
      .populate('user', 'name avatar');

    res.status(201).json({ review: populated });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ error: 'Failed to create review' });
  }
};

// @desc    Get reviews for a movie
// @route   GET /api/reviews/:movieId
exports.getMovieReviews = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const total = await Review.countDocuments({ movie: req.params.movieId });
    const reviews = await Review.find({ movie: req.params.movieId })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      reviews,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
exports.deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this review' });
    }

    const movieId = review.movie;
    await Review.findByIdAndDelete(req.params.id);

    // Recalculate movie rating
    await updateMovieRating(movieId);

    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
};

// Helper: recalculate movie average rating
async function updateMovieRating(movieId) {
  const result = await Review.aggregate([
    { $match: { movie: movieId } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);

  if (result.length > 0) {
    await Movie.findByIdAndUpdate(movieId, {
      rating: Math.round(result[0].avgRating * 10) / 10,
    });
  }
}
