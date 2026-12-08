const express = require('express');
const router = express.Router();
const {
  createReview,
  getMovieReviews,
  deleteReview,
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const { reviewValidation } = require('../middleware/validate');

router.get('/:movieId', getMovieReviews);
router.post('/:movieId', protect, reviewValidation, createReview);
router.delete('/:id', protect, deleteReview);

module.exports = router;
