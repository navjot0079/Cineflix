const express = require('express');
const router = express.Router();
const {
  getPersonalizedFeed,
  getSimilar,
  getRecommendations,
  getTrending,
} = require('../controllers/recommendationController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/trending', getTrending);
router.get('/feed', protect, getPersonalizedFeed);
router.get('/similar/:movieId', getSimilar);
router.get('/', protect, getRecommendations);

module.exports = router;
