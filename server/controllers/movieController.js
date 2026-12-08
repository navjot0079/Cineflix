const Movie = require('../models/Movie');
const { ensureFreshCatalog, enrichMovieFromTMDB } = require('../services/tmdbService');

// @desc    Get movies (paginated, filterable)
// @route   GET /api/movies
exports.getMovies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      genre,
      type,
      minRating,
      maxRating,
      year,
      sort = '-createdAt',
      language,
      category,
      kids,
    } = req.query;

    const filter = {};
    if (genre) filter.genres = { $in: genre.split(',') };
    if (type) filter.type = type;
    if (language) filter.$or = [{ language }, { originalLanguage: language.toLowerCase() }];
    if (category) filter.categories = category;
    if (kids === 'true') filter.isKids = true;
    if (minRating || maxRating) {
      filter.rating = {};
      if (minRating) filter.rating.$gte = parseFloat(minRating);
      if (maxRating) filter.rating.$lte = parseFloat(maxRating);
    }
    if (year) {
      const startOfYear = new Date(`${year}-01-01`);
      const endOfYear = new Date(`${year}-12-31`);
      filter.releaseDate = { $gte: startOfYear, $lte: endOfYear };
    }

    const total = await Movie.countDocuments(filter);
    const movies = await Movie.find(filter)
      .sort(sort)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .select('-__v');

    res.json({
      movies,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch movies' });
  }
};

// @desc    Get single movie
// @route   GET /api/movies/:id
exports.getMovieById = async (req, res) => {
  try {
    let movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    movie = await enrichMovieFromTMDB(movie);
    res.json({ movie });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch movie' });
  }
};

// @desc    Get trending movies
// @route   GET /api/movies/trending
exports.getTrending = async (req, res) => {
  try {
    const { limit = 15, type } = req.query;
    const filter = {};
    if (type) filter.type = type;

    const movies = await Movie.find(filter)
      .sort({ weeklyViewCount: -1, popularity: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch trending movies' });
  }
};

// @desc    Get top rated movies
// @route   GET /api/movies/top-rated
exports.getTopRated = async (req, res) => {
  try {
    const { limit = 15, type } = req.query;
    const filter = {};
    if (type) filter.type = type;

    const movies = await Movie.find(filter)
      .sort({ rating: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch top rated movies' });
  }
};

// @desc    Get featured movies (for hero section)
// @route   GET /api/movies/featured
exports.getFeatured = async (req, res) => {
  try {
    await ensureFreshCatalog().catch(() => {});
    const { kids } = req.query;
    const baseFilter = kids === 'true' ? { isKids: true } : {};

    let movies = await Movie.find({
      ...baseFilter,
      featured: true,
      trailerKey: { $exists: true, $ne: '' },
    })
      .sort({ popularity: -1 })
      .limit(6)
      .select('-__v');

    if (movies.length < 3) {
      movies = await Movie.find({
        ...baseFilter,
        trailerKey: { $exists: true, $ne: '' },
      })
        .sort({ popularity: -1, rating: -1 })
        .limit(6)
        .select('-__v');
    }

    if (movies.length === 0) {
      movies = await Movie.find(baseFilter)
        .sort({ popularity: -1, rating: -1 })
        .limit(6)
        .select('-__v');
    }

    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch featured movies' });
  }
};

// @desc    Get public landing page data (trending top 10 + poster collage)
// @route   GET /api/movies/landing
exports.getLandingData = async (req, res) => {
  try {
    await ensureFreshCatalog().catch(() => {});

    let trending = await Movie.find({ categories: 'trending' })
      .sort({ popularity: -1 })
      .limit(10)
      .select('title poster backdrop type rating releaseDate genres trailerKey trailerUrl maturityRating seasons runtime description')
      .lean();

    if (trending.length < 10) {
      trending = await Movie.find()
        .sort({ popularity: -1 })
        .limit(10)
        .select('title poster backdrop type rating releaseDate genres trailerKey trailerUrl maturityRating seasons runtime description')
        .lean();
    }

    const collageDocs = await Movie.find({ poster: { $ne: '' } })
      .sort({ popularity: -1 })
      .limit(32)
      .select('poster title')
      .lean();

    res.json({
      trending,
      collagePosters: collageDocs.map((m) => ({ _id: m._id, poster: m.poster, title: m.title })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch landing data' });
  }
};

// @desc    Get movies by genre
// @route   GET /api/movies/genre/:genre
exports.getByGenre = async (req, res) => {
  try {
    const { limit = 15, page = 1 } = req.query;
    const movies = await Movie.find({ genres: req.params.genre })
      .sort({ popularity: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .select('-__v');

    res.json({ movies, genre: req.params.genre });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch genre movies' });
  }
};

// @desc    Search movies
// @route   GET /api/movies/search
exports.searchMovies = async (req, res) => {
  try {
    const { q, limit = 20 } = req.query;
    if (!q || q.trim().length < 2) {
      return res.json({ movies: [] });
    }

    const regex = new RegExp(q.trim(), 'i');
    const movies = await Movie.find({
      $or: [
        { title: regex },
        { description: regex },
        { genres: regex },
        { director: regex },
        { 'cast.name': regex },
      ],
    })
      .sort({ popularity: -1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
};

// @desc    Create movie (admin)
// @route   POST /api/movies
exports.createMovie = async (req, res) => {
  try {
    const movie = await Movie.create(req.body);
    res.status(201).json({ movie });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create movie' });
  }
};

// @desc    Update movie (admin)
// @route   PUT /api/movies/:id
exports.updateMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ movie });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update movie' });
  }
};

// @desc    Delete movie (admin)
// @route   DELETE /api/movies/:id
exports.deleteMovie = async (req, res) => {
  try {
    const movie = await Movie.findByIdAndDelete(req.params.id);
    if (!movie) {
      return res.status(404).json({ error: 'Movie not found' });
    }
    res.json({ message: 'Movie deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete movie' });
  }
};

// @desc    Get all genres
// @route   GET /api/movies/genres/list
exports.getGenres = async (req, res) => {
  try {
    const genres = await Movie.distinct('genres');
    res.json({ genres: genres.sort() });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch genres' });
  }
};
