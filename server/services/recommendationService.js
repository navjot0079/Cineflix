const NodeCache = require('node-cache');
const Movie = require('../models/Movie');
const User = require('../models/User');

// Cache: TTL in seconds
const cache = new NodeCache({ stdTTL: 1800, checkperiod: 300 });

/**
 * CineFlix AI Recommendation Engine
 *
 * Score = 0.4 × GenreSimilarity + 0.3 × WatchHistorySimilarity + 0.2 × UserRatings + 0.1 × GlobalPopularity
 */

// Jaccard similarity for genre sets
function jaccardSimilarity(setA, setB) {
  if (!setA.length || !setB.length) return 0;
  const a = new Set(setA.map((g) => g.toLowerCase()));
  const b = new Set(setB.map((g) => g.toLowerCase()));
  const intersection = new Set([...a].filter((x) => b.has(x)));
  const union = new Set([...a, ...b]);
  return intersection.size / union.size;
}

// Cosine similarity for rating vectors
function cosineSimilarity(vecA, vecB) {
  if (vecA.length !== vecB.length || vecA.length === 0) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

// Normalize value to 0-1 range
function normalize(value, min, max) {
  if (max === min) return 0.5;
  return (value - min) / (max - min);
}

/**
 * Content-Based Filtering:
 * Score movies by genre similarity to user's preferred genres
 */
async function contentBasedScore(movie, userGenres, watchedMovieGenres) {
  // Combine user's explicit favorite genres with genres from watch history
  const allPreferredGenres = [...new Set([...userGenres, ...watchedMovieGenres])];
  return jaccardSimilarity(movie.genres, allPreferredGenres);
}

/**
 * Watch History Similarity:
 * How similar is this movie to what the user has watched?
 */
function watchHistorySimilarity(movie, watchedMovies) {
  if (!watchedMovies.length) return 0;
  let totalSimilarity = 0;
  for (const watched of watchedMovies) {
    if (watched.genres) {
      totalSimilarity += jaccardSimilarity(movie.genres, watched.genres);
    }
  }
  return totalSimilarity / watchedMovies.length;
}

/**
 * User Rating Score:
 * Average rating the user gave to similar-genre movies
 */
function userRatingScore(movie, userRatings, allMovies) {
  if (!userRatings.length) return 0.5; // neutral for new users
  const ratedMovies = userRatings
    .map((r) => {
      const m = allMovies.find((am) => am._id.toString() === r.movie.toString());
      return m ? { ...r, genres: m.genres } : null;
    })
    .filter(Boolean);

  let totalWeight = 0;
  let weightedSum = 0;
  for (const rated of ratedMovies) {
    const similarity = jaccardSimilarity(movie.genres, rated.genres);
    if (similarity > 0) {
      weightedSum += (rated.rating / 10) * similarity;
      totalWeight += similarity;
    }
  }
  return totalWeight > 0 ? weightedSum / totalWeight : 0.5;
}

/**
 * Global Popularity Score:
 * Normalized by max popularity across all movies
 */
function globalPopularityScore(movie, maxPopularity) {
  return normalize(movie.popularity + movie.viewCount, 0, maxPopularity);
}

/**
 * Main recommendation function
 */
async function getPersonalizedRecommendations(userId, limit = 20) {
  const cacheKey = `recs_${userId}_${limit}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const user = await User.findById(userId)
      .populate('watchHistory.movie', 'genres title')
      .populate('watchlist', '_id');

    if (!user) return [];

    // Get all candidate movies
    const allMovies = await Movie.find().lean();
    if (!allMovies.length) return [];

    // User's watched movie IDs (to exclude)
    const watchedIds = new Set(
      user.watchHistory.map((h) => h.movie?._id?.toString()).filter(Boolean)
    );
    const watchlistIds = new Set(
      user.watchlist.map((w) => w._id?.toString()).filter(Boolean)
    );

    // User's genre preferences from watch history
    const watchedMovieGenres = user.watchHistory
      .flatMap((h) => h.movie?.genres || []);

    // Max popularity for normalization
    const maxPopularity = Math.max(
      ...allMovies.map((m) => m.popularity + m.viewCount),
      1
    );

    // Score each candidate movie
    const candidates = allMovies
      .filter((m) => !watchedIds.has(m._id.toString())) // Exclude watched
      .map((movie) => {
        const genreScore = contentBasedScore(
          movie,
          user.favoriteGenres,
          watchedMovieGenres
        );
        const historyScore = watchHistorySimilarity(
          movie,
          user.watchHistory.map((h) => h.movie).filter(Boolean)
        );
        const ratingScore = userRatingScore(movie, user.ratings || [], allMovies);
        const popularityScore = globalPopularityScore(movie, maxPopularity);

        // Apply the formula
        const score =
          0.4 * genreScore +
          0.3 * historyScore +
          0.2 * ratingScore +
          0.1 * popularityScore;

        return {
          movie,
          score,
          reasons: {
            genreMatch: genreScore > 0.3,
            similarToWatched: historyScore > 0.3,
            highlyRatedSimilar: ratingScore > 0.6,
            trending: popularityScore > 0.7,
          },
        };
      });

    // Sort by score and take top N
    candidates.sort((a, b) => b.score - a.score);
    const results = candidates.slice(0, limit);

    cache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error('Recommendation error:', error);
    return [];
  }
}

/**
 * Get similar movies based on genre overlap
 */
async function getSimilarMovies(movieId, limit = 12) {
  const cacheKey = `similar_${movieId}_${limit}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const movie = await Movie.findById(movieId);
    if (!movie) return [];

    const allMovies = await Movie.find({ _id: { $ne: movieId } }).lean();

    const scored = allMovies.map((candidate) => ({
      movie: candidate,
      similarity: jaccardSimilarity(movie.genres, candidate.genres),
    }));

    scored.sort((a, b) => b.similarity - a.similarity);
    const results = scored.slice(0, limit).map((s) => s.movie);

    cache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error('Similar movies error:', error);
    return [];
  }
}

/**
 * Get trending movies with time-decay
 */
async function getTrendingMovies(limit = 15) {
  const cacheKey = `trending_${limit}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const movies = await Movie.find().lean();
    const now = Date.now();
    const DECAY_LAMBDA = 0.01; // decay factor

    const scored = movies.map((movie) => {
      const daysSinceCreated =
        (now - new Date(movie.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      const trendScore =
        (movie.weeklyViewCount + movie.viewCount * 0.1) *
        Math.exp(-DECAY_LAMBDA * daysSinceCreated);
      return { movie, trendScore };
    });

    scored.sort((a, b) => b.trendScore - a.trendScore);
    const results = scored.slice(0, limit).map((s) => s.movie);

    cache.set(cacheKey, results, 3600); // 1 hour TTL
    return results;
  } catch (error) {
    console.error('Trending error:', error);
    return [];
  }
}

/**
 * Collaborative filtering: Find what similar users liked
 */
async function collaborativeRecommendations(userId, limit = 15) {
  const cacheKey = `collab_${userId}_${limit}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  try {
    const currentUser = await User.findById(userId);
    if (!currentUser || !currentUser.ratings.length) return [];

    // Get other users with ratings
    const otherUsers = await User.find({
      _id: { $ne: userId },
      'ratings.0': { $exists: true },
    }).select('ratings watchHistory');

    if (!otherUsers.length) return [];

    // Get all unique movie IDs across ratings
    const allMovieIds = new Set();
    currentUser.ratings.forEach((r) => allMovieIds.add(r.movie.toString()));
    otherUsers.forEach((u) =>
      u.ratings.forEach((r) => allMovieIds.add(r.movie.toString()))
    );
    const movieIdList = [...allMovieIds];

    // Build rating vector for current user
    const currentVector = movieIdList.map((mid) => {
      const r = currentUser.ratings.find((x) => x.movie.toString() === mid);
      return r ? r.rating : 0;
    });

    // Find similar users
    const similarUsers = otherUsers
      .map((otherUser) => {
        const otherVector = movieIdList.map((mid) => {
          const r = otherUser.ratings.find((x) => x.movie.toString() === mid);
          return r ? r.rating : 0;
        });
        return {
          user: otherUser,
          similarity: cosineSimilarity(currentVector, otherVector),
        };
      })
      .filter((u) => u.similarity > 0.1)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10);

    // Collect movies highly rated by similar users that current user hasn't seen
    const currentWatched = new Set(
      currentUser.ratings.map((r) => r.movie.toString())
    );
    const recommendations = new Map();

    for (const { user: simUser, similarity } of similarUsers) {
      for (const rating of simUser.ratings) {
        const movieId = rating.movie.toString();
        if (!currentWatched.has(movieId) && rating.rating >= 7) {
          const current = recommendations.get(movieId) || {
            movieId,
            score: 0,
            count: 0,
          };
          current.score += rating.rating * similarity;
          current.count += 1;
          recommendations.set(movieId, current);
        }
      }
    }

    // Sort and fetch movie data
    const sorted = [...recommendations.values()]
      .sort((a, b) => b.score / b.count - a.score / a.count)
      .slice(0, limit);

    const movieIds = sorted.map((r) => r.movieId);
    const movies = await Movie.find({ _id: { $in: movieIds } }).lean();

    cache.set(cacheKey, movies);
    return movies;
  } catch (error) {
    console.error('Collaborative filtering error:', error);
    return [];
  }
}

// Invalidate user caches when they interact
function invalidateUserCache(userId) {
  const keys = cache.keys().filter((k) => k.includes(userId));
  keys.forEach((k) => cache.del(k));
}

module.exports = {
  getPersonalizedRecommendations,
  getSimilarMovies,
  getTrendingMovies,
  collaborativeRecommendations,
  invalidateUserCache,
};
