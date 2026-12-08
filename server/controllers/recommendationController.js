const {
  getPersonalizedRecommendations,
  getSimilarMovies,
  getTrendingMovies,
  collaborativeRecommendations,
} = require('../services/recommendationService');
const { ensureFreshCatalog } = require('../services/tmdbService');
const Movie = require('../models/Movie');
const User = require('../models/User');

// @desc    Get personalized feed for home page
// @route   GET /api/recommendations/feed
exports.getPersonalizedFeed = async (req, res) => {
  try {
    await ensureFreshCatalog().catch(() => {});
    const userId = req.user._id;
    const isKidsMode = req.query.kids === 'true';
    const kidsFilter = isKidsMode ? { isKids: true } : {};

    // Fetch personalized recommendations, trending, collaborative, and user lists in parallel
    const [personalized, trendingFallback, collaborative, userDoc] = await Promise.all([
      getPersonalizedRecommendations(userId, 24),
      getTrendingMovies(16),
      collaborativeRecommendations(userId, 16),
      User.findById(userId)
        .populate('watchlist')
        .populate('watchHistory.movie')
        .lean(),
    ]);

    const filterKids = (arr) =>
      isKidsMode ? arr.filter((m) => m && m.isKids) : arr.filter(Boolean);

    const [
      animeForBeginners,
      criticallyAcclaimedTV,
      trendingNow,
      popularMovies,
      top10India,
      recentlyAdded,
    ] = await Promise.all([
      Movie.find({ ...kidsFilter, $or: [{ categories: 'anime' }, { genres: 'Anime' }, { genres: 'Animation' }] })
        .sort({ popularity: -1 })
        .limit(16)
        .lean(),
      Movie.find({ ...kidsFilter, type: 'tv' })
        .sort({ rating: -1, popularity: -1 })
        .limit(16)
        .lean(),
      Movie.find({ ...kidsFilter, categories: 'trending' })
        .sort({ popularity: -1 })
        .limit(16)
        .lean(),
      Movie.find({ ...kidsFilter, type: 'movie' })
        .sort({ popularity: -1 })
        .limit(16)
        .lean(),
      Movie.find({ ...kidsFilter, categories: 'india_top10' })
        .sort({ popularity: -1 })
        .limit(10)
        .lean(),
      Movie.find({ ...kidsFilter, categories: 'recently_added' })
        .sort({ releaseDate: -1, popularity: -1 })
        .limit(16)
        .lean(),
    ]);

    // Continue Watching from watch history
    const rawHistory = (userDoc?.watchHistory || [])
      .filter((h) => h.movie)
      .sort((a, b) => new Date(b.watchedAt) - new Date(a.watchedAt));

    const continueWatching = filterKids(
      rawHistory.map((h) => ({
        ...h.movie,
        progress: h.progress || 0,
      }))
    ).slice(0, 15);

    // Because You Watched...
    let becauseYouWatched = null;
    if (rawHistory.length > 0 && rawHistory[0].movie?._id) {
      const lastWatched = rawHistory[0].movie;
      const similar = filterKids(await getSimilarMovies(lastWatched._id, 16));
      if (similar.length > 0) {
        becauseYouWatched = {
          sourceTitle: lastWatched.title,
          movies: similar,
        };
      }
    }

    // My List (Watchlist)
    const myList = filterKids(userDoc?.watchlist || []);

    // Genre rows for depth
    const genres = ['Action', 'Drama', 'Sci-Fi', 'Thriller', 'Comedy', 'Horror'];
    const genreRows = await Promise.all(
      genres.map(async (genre) => {
        const movies = await Movie.find({ ...kidsFilter, genres: genre })
          .sort({ popularity: -1 })
          .limit(15)
          .lean();
        return { title: genre, movies };
      })
    );

    // Top rated
    const topRated = await Movie.find(kidsFilter)
      .sort({ rating: -1, popularity: -1 })
      .limit(15)
      .lean();

    const gemsForYou = filterKids(personalized.map((r) => r.movie || r)).slice(0, 16);
    const resolvedTrending = trendingNow.length > 0 ? trendingNow : filterKids(trendingFallback);
    const resolvedTop10India =
      top10India.length >= 6
        ? top10India
        : resolvedTrending.slice(0, 10);

    res.json({
      recommendedForYou: gemsForYou.length > 0 ? gemsForYou : resolvedTrending,
      animeForBeginners,
      criticallyAcclaimedTV,
      trending: resolvedTrending,
      popularMovies,
      top10India: resolvedTop10India,
      continueWatching,
      becauseYouWatched,
      recentlyAdded,
      myList,
      usersAlsoLiked: filterKids(collaborative),
      topRated,
      genreRows: genreRows.filter((row) => row.movies.length > 0),
    });
  } catch (error) {
    console.error('Personalized feed error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};

// @desc    Get similar movies
// @route   GET /api/recommendations/similar/:movieId
exports.getSimilar = async (req, res) => {
  try {
    const movies = await getSimilarMovies(req.params.movieId, 12);
    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get similar movies' });
  }
};

// @desc    Get personalized recommendations page
// @route   GET /api/recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const userId = req.user._id;
    const { limit = 30 } = req.query;

    const recommendations = await getPersonalizedRecommendations(
      userId,
      parseInt(limit)
    );

    res.json({
      recommendations: recommendations.map((r) => ({
        ...r.movie,
        score: r.score,
        reasons: r.reasons,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
};

// @desc    Get trending (public)
// @route   GET /api/recommendations/trending
exports.getTrending = async (req, res) => {
  try {
    await ensureFreshCatalog().catch(() => {});
    const { limit = 15 } = req.query;
    const movies = await getTrendingMovies(parseInt(limit));
    res.json({ movies });
  } catch (error) {
    res.status(500).json({ error: 'Failed to get trending' });
  }
};
