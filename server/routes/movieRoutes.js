const express = require('express');
const router = express.Router();
const {
  getMovies,
  getMovieById,
  getTrending,
  getTopRated,
  getFeatured,
  getLandingData,
  getByGenre,
  searchMovies,
  getGenres,
} = require('../controllers/movieController');
const { paginationValidation } = require('../middleware/validate');

// Public routes
router.get('/landing', getLandingData);
router.get('/search', searchMovies);
router.get('/trending', getTrending);
router.get('/top-rated', getTopRated);
router.get('/featured', getFeatured);
router.get('/genres/list', getGenres);
router.get('/genre/:genre', getByGenre);
router.get('/', paginationValidation, getMovies);
router.get('/:id', getMovieById);

module.exports = router;
