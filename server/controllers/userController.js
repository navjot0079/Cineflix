const User = require('../models/User');
const Movie = require('../models/Movie');

// @desc    Get user profile
// @route   GET /api/users/profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('watchlist', 'title poster rating genres releaseDate runtime type')
      .populate('watchHistory.movie', 'title poster rating genres releaseDate runtime type');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get profile' });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, bio, avatar, favoriteGenres } = req.body;
    const updateFields = {};
    if (name !== undefined) updateFields.name = name;
    if (bio !== undefined) updateFields.bio = bio;
    if (avatar !== undefined) updateFields.avatar = avatar;
    if (favoriteGenres !== undefined) updateFields.favoriteGenres = favoriteGenres;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// @desc    Add movie to watchlist
// @route   POST /api/users/watchlist/:movieId
exports.addToWatchlist = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    const user = await User.findById(req.user._id);
    if (user.watchlist.includes(req.params.movieId)) {
      return res.status(400).json({ error: 'Movie already in watchlist' });
    }

    user.watchlist.push(req.params.movieId);
    await user.save({ validateBeforeSave: false });

    res.json({ message: 'Added to watchlist', watchlist: user.watchlist });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
};

// @desc    Remove movie from watchlist
// @route   DELETE /api/users/watchlist/:movieId
exports.removeFromWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.watchlist = user.watchlist.filter(
      (id) => id.toString() !== req.params.movieId
    );
    await user.save({ validateBeforeSave: false });

    res.json({ message: 'Removed from watchlist', watchlist: user.watchlist });
  } catch (error) {
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
};

// @desc    Add to watch history
// @route   POST /api/users/history/:movieId
exports.addToWatchHistory = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    const user = await User.findById(req.user._id);
    const existingIndex = user.watchHistory.findIndex(
      (h) => h.movie.toString() === req.params.movieId
    );

    if (existingIndex >= 0) {
      user.watchHistory[existingIndex].watchedAt = Date.now();
      user.watchHistory[existingIndex].progress = req.body.progress || 0;
    } else {
      user.watchHistory.push({
        movie: req.params.movieId,
        progress: req.body.progress || 0,
      });
    }

    await user.save({ validateBeforeSave: false });

    // Increment movie view count
    await Movie.findByIdAndUpdate(req.params.movieId, {
      $inc: { viewCount: 1, weeklyViewCount: 1 },
    });

    res.json({ message: 'Watch history updated' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update watch history' });
  }
};

// @desc    Rate a movie
// @route   POST /api/users/rate/:movieId
exports.rateMovie = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 10) {
      return res.status(400).json({ error: 'Rating must be between 1 and 10' });
    }

    const movie = await Movie.findById(req.params.movieId);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }

    const user = await User.findById(req.user._id);
    const existingRating = user.ratings.find(
      (r) => r.movie.toString() === req.params.movieId
    );

    if (existingRating) {
      existingRating.rating = rating;
      existingRating.ratedAt = Date.now();
    } else {
      user.ratings.push({ movie: req.params.movieId, rating });
    }

    await user.save({ validateBeforeSave: false });
    res.json({ message: 'Rating saved', rating });
  } catch (error) {
    res.status(500).json({ error: 'Failed to rate movie' });
  }
};

// @desc    Get watchlist
// @route   GET /api/users/watchlist
exports.getWatchlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('watchlist', 'title poster rating genres releaseDate runtime type backdrop');
    res.json({ watchlist: user.watchlist });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get watchlist' });
  }
};

// @desc    Get watch history
// @route   GET /api/users/history
exports.getWatchHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('watchHistory.movie', 'title poster rating genres releaseDate runtime type backdrop');
    
    const history = user.watchHistory
      .sort((a, b) => b.watchedAt - a.watchedAt)
      .slice(0, 20);

    res.json({ watchHistory: history });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get watch history' });
  }
};

// @desc    Change password
// @route   PUT /api/users/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to change password' });
  }
};
