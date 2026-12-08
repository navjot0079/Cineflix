const express = require('express');
const router = express.Router();
const {
  getProfile,
  updateProfile,
  addToWatchlist,
  removeFromWatchlist,
  addToWatchHistory,
  rateMovie,
  getWatchlist,
  getWatchHistory,
  changePassword,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { updateProfileValidation } = require('../middleware/validate');

router.use(protect); // All user routes are protected

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidation, updateProfile);
router.put('/change-password', changePassword);
router.get('/watchlist', getWatchlist);
router.post('/watchlist/:movieId', addToWatchlist);
router.delete('/watchlist/:movieId', removeFromWatchlist);
router.get('/history', getWatchHistory);
router.post('/history/:movieId', addToWatchHistory);
router.post('/rate/:movieId', rateMovie);

module.exports = router;
