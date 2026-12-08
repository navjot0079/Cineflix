const NodeCache = require('node-cache');
const Movie = require('../models/Movie');

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_BACKDROP_BASE = 'https://image.tmdb.org/t/p/w1280';
const TMDB_LOGO_BASE = 'https://image.tmdb.org/t/p/w500';
const TMDB_PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';

const tmdbCache = new NodeCache({ stdTTL: 60 * 60 * 4, checkperiod: 600 }); // 4-hour cache

const GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Mystery',
  10749: 'Romance',
  878: 'Sci-Fi',
  10770: 'Drama',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
  10759: 'Action',
  10762: 'Kids',
  10763: 'Documentary',
  10764: 'Reality',
  10765: 'Sci-Fi',
  10766: 'Drama',
  10767: 'Talk',
  10768: 'War',
};

const LANGUAGE_MAP = {
  en: 'English',
  hi: 'Hindi',
  ja: 'Japanese',
  ko: 'Korean',
  es: 'Spanish',
  fr: 'French',
  de: 'German',
  it: 'Italian',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  zh: 'Chinese',
  pt: 'Portuguese',
  tr: 'Turkish',
};

function getApiKey() {
  return (process.env.TMDB_API_KEY || '').trim();
}

async function tmdbFetch(endpoint, params = {}, retries = 3) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('TMDB_API_KEY is not configured');
  }

  const isBearer = apiKey.startsWith('eyJ') || apiKey.length > 40;
  const url = new URL(`${TMDB_BASE_URL}${endpoint}`);
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null) url.searchParams.set(k, String(v));
  });
  if (!isBearer) {
    url.searchParams.set('api_key', apiKey);
  }

  const headers = { Accept: 'application/json' };
  if (isBearer) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url.toString(), { headers });
      if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error(`TMDB API error ${res.status} on ${endpoint}: ${body.slice(0, 200)}`);
      }
      return await res.json();
    } catch (err) {
      if (attempt === retries) throw err;
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
}

function mapGenres(genreIds = [], genresArray = []) {
  if (Array.isArray(genresArray) && genresArray.length > 0) {
    const mapped = genresArray
      .map((g) => GENRE_MAP[g.id] || g.name)
      .filter(Boolean);
    return [...new Set(mapped)];
  }
  const mapped = (genreIds || [])
    .map((id) => GENRE_MAP[id])
    .filter(Boolean);
  return mapped.length > 0 ? [...new Set(mapped)] : ['Drama'];
}

function pickYouTubeTrailer(videosResult) {
  const list = videosResult?.results || [];
  const yt = list.filter((v) => v.site === 'YouTube' && v.key);
  if (!yt.length) return '';

  const officialTrailer = yt.find((v) => v.official && v.type === 'Trailer');
  if (officialTrailer) return officialTrailer.key;

  const anyTrailer = yt.find((v) => v.type === 'Trailer');
  if (anyTrailer) return anyTrailer.key;

  const officialTeaser = yt.find((v) => v.official && v.type === 'Teaser');
  if (officialTeaser) return officialTeaser.key;

  const anyTeaser = yt.find((v) => v.type === 'Teaser');
  return anyTeaser ? anyTeaser.key : yt[0].key;
}

function pickLogoUrl(imagesResult) {
  const logos = imagesResult?.logos || [];
  if (!logos.length) return '';
  const enLogo =
    logos.find((l) => l.iso_639_1 === 'en' && l.file_path && !l.file_path.endsWith('.svg')) ||
    logos.find((l) => l.iso_639_1 === 'en' && l.file_path) ||
    logos.find((l) => !l.iso_639_1 && l.file_path);
  return enLogo?.file_path ? `${TMDB_LOGO_BASE}${enLogo.file_path}` : '';
}

function pickMaturityRating(details, mediaType) {
  if (mediaType === 'tv') {
    const results = details?.content_ratings?.results || [];
    const inRating = results.find((r) => r.iso_3166_1 === 'IN')?.rating;
    const usRating = results.find((r) => r.iso_3166_1 === 'US')?.rating;
    return inRating || usRating || 'U/A 13+';
  }
  const results = details?.release_dates?.results || [];
  const inCert = results
    .find((r) => r.iso_3166_1 === 'IN')
    ?.release_dates?.find((d) => d.certification)?.certification;
  const usCert = results
    .find((r) => r.iso_3166_1 === 'US')
    ?.release_dates?.find((d) => d.certification)?.certification;
  return inCert || usCert || (details?.adult ? 'A' : 'U/A 13+');
}

function normalizeBaseItem(item, fallbackType) {
  const mediaType = item.media_type === 'tv' || fallbackType === 'tv' ? 'tv' : 'movie';
  if (!item.poster_path && !item.backdrop_path) return null;

  const title = mediaType === 'tv' ? item.name || item.original_name : item.title || item.original_title;
  if (!title) return null;

  const dateStr = mediaType === 'tv' ? item.first_air_date : item.release_date;
  const parsedDate = dateStr ? new Date(dateStr) : new Date('2024-01-01');
  const releaseDate = Number.isNaN(parsedDate.getTime()) ? new Date('2024-01-01') : parsedDate;

  const genres = mapGenres(item.genre_ids, item.genres);
  const isKids =
    !item.adult &&
    (genres.includes('Family') || genres.includes('Kids') || (genres.includes('Animation') && !genres.includes('Horror')));

  return {
    tmdbId: item.id,
    type: mediaType,
    title,
    description: (item.overview || `${title} is now streaming on CineFlix AI.`).slice(0, 1900),
    genres,
    poster: item.poster_path ? `${TMDB_POSTER_BASE}${item.poster_path}` : `${TMDB_BACKDROP_BASE}${item.backdrop_path}`,
    backdrop: item.backdrop_path ? `${TMDB_BACKDROP_BASE}${item.backdrop_path}` : `${TMDB_POSTER_BASE}${item.poster_path}`,
    releaseDate,
    runtime: mediaType === 'tv' ? 45 : 115,
    seasons: mediaType === 'tv' ? 1 : 0,
    rating: Number((item.vote_average || 7.2).toFixed(1)),
    popularity: Math.round(item.popularity || 50),
    originalLanguage: item.original_language || 'en',
    language: LANGUAGE_MAP[item.original_language] || (item.original_language || 'English').toUpperCase(),
    isKids,
    viewCount: Math.round((item.vote_count || 100) * 3),
    weeklyViewCount: Math.round((item.popularity || 50) * 20),
  };
}

async function fetchTMDBDetails(tmdbId, mediaType) {
  const append =
    mediaType === 'tv'
      ? 'videos,credits,content_ratings,images'
      : 'videos,credits,release_dates,images';
  const details = await tmdbFetch(`/${mediaType}/${tmdbId}`, {
    append_to_response: append,
    include_image_language: 'en,null',
  });

  const trailerKey = pickYouTubeTrailer(details.videos);
  const logoUrl = pickLogoUrl(details.images);
  const maturityRating = pickMaturityRating(details, mediaType);

  const cast = (details.credits?.cast || []).slice(0, 8).map((c) => ({
    name: c.name,
    character: c.character || '',
    photo: c.profile_path ? `${TMDB_PROFILE_BASE}${c.profile_path}` : '',
  }));

  let director = '';
  if (mediaType === 'tv') {
    director = (details.created_by || []).map((c) => c.name).slice(0, 2).join(', ');
  } else {
    const dir = (details.credits?.crew || []).find((c) => c.job === 'Director');
    director = dir?.name || '';
  }

  const runtime =
    mediaType === 'tv'
      ? details.episode_run_time?.[0] || details.last_episode_to_air?.runtime || 45
      : details.runtime || 115;

  const seasons = mediaType === 'tv' ? details.number_of_seasons || 1 : 0;

  return {
    trailerKey,
    trailerUrl: trailerKey ? `https://www.youtube.com/embed/${trailerKey}` : '',
    logoUrl,
    tagline: details.tagline || '',
    maturityRating,
    cast,
    director,
    runtime: Math.max(1, runtime),
    seasons,
    genres: mapGenres([], details.genres),
  };
}

async function enrichMovieFromTMDB(movieDoc) {
  if (!movieDoc || !movieDoc.tmdbId) return movieDoc;
  if (movieDoc.trailerKey && movieDoc.cast?.length > 0 && movieDoc.maturityRating) {
    return movieDoc;
  }
  try {
    const enriched = await fetchTMDBDetails(movieDoc.tmdbId, movieDoc.type || 'movie');
    const updated = await Movie.findByIdAndUpdate(
      movieDoc._id,
      { $set: enriched },
      { new: true }
    );
    return updated || movieDoc;
  } catch (err) {
    console.warn(`TMDB enrich skipped for ${movieDoc.title}:`, err.message);
    return movieDoc;
  }
}

async function syncTMDBCatalog({ force = false } = {}) {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.warn('⚠️ TMDB_API_KEY not set — skipping TMDB sync');
    return { synced: 0 };
  }

  if (!force && tmdbCache.get('catalogSynced')) {
    return { synced: 0, cached: true };
  }

  console.log('🎬 Syncing movies & TV shows from TMDB API...');

  // Ensure text index uses safe language_override so Korean/Japanese/Hindi titles insert cleanly
  try {
    const indexes = await Movie.collection.indexes();
    const oldTextIdx = indexes.find((idx) => idx.key && idx.key._fts === 'text' && idx.language_override !== 'textSearchLang');
    if (oldTextIdx) {
      await Movie.collection.dropIndex(oldTextIdx.name);
      await Movie.syncIndexes();
      console.log('🔧 Rebuilt Movie text index with safe language_override');
    }
  } catch (idxErr) {
    // Collection may not exist yet on fresh DB
  }

  // Clean up any legacy non-TMDB placeholder movies (e.g. from old seed.js with picsum.photos)
  const legacyDeleted = await Movie.deleteMany({
    $or: [
      { tmdbId: { $exists: false } },
      { tmdbId: null },
      { poster: /picsum\.photos/i },
    ],
  });
  if (legacyDeleted.deletedCount > 0) {
    console.log(`🧹 Removed ${legacyDeleted.deletedCount} legacy seed records`);
  }

  const fetchSpecs = [
    ['/trending/all/week', { language: 'en-US', page: 1 }],
    ['/movie/popular', { language: 'en-US', page: 1 }],
    ['/tv/top_rated', { language: 'en-US', page: 1 }],
    ['/tv/popular', { language: 'en-US', page: 1 }],
    ['/discover/tv', { with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc', page: 1 }],
    ['/discover/movie', { with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc', page: 1 }],
    ['/movie/now_playing', { language: 'en-US', page: 1 }],
    ['/tv/on_the_air', { language: 'en-US', page: 1 }],
    ['/discover/movie', { with_genres: '16,10751', sort_by: 'popularity.desc', page: 1 }],
    ['/discover/movie', { watch_region: 'IN', with_origin_country: 'IN', sort_by: 'popularity.desc', page: 1 }],
  ];

  const batchResponses = [];
  for (let i = 0; i < fetchSpecs.length; i += 3) {
    const slice = fetchSpecs.slice(i, i + 3);
    const resChunk = await Promise.all(slice.map(([ep, p]) => tmdbFetch(ep, p)));
    batchResponses.push(...resChunk);
  }

  const [
    trendingAll,
    popularMovies,
    topRatedTV,
    popularTV,
    animeTV,
    animeMovies,
    nowPlayingMovies,
    onTheAirTV,
    kidsFamilyMovies,
    indiaMovies,
  ] = batchResponses;

  const itemMap = new Map();

  const registerBatch = (items = [], fallbackType, category, options = {}) => {
    items.forEach((raw, idx) => {
      const normalized = normalizeBaseItem(raw, fallbackType);
      if (!normalized) return;
      const key = `${normalized.type}:${normalized.tmdbId}`;
      const existing = itemMap.get(key) || {
        ...normalized,
        categories: new Set(),
        badges: new Set(),
        featured: false,
      };
      existing.categories.add(category);
      if (options.top10 && idx < 10) {
        existing.badges.add(normalized.type === 'tv' ? `#${idx + 1} in Shows` : `#${idx + 1} in Movies`);
      }
      if (options.badge && idx < 8) {
        existing.badges.add(options.badge);
      }
      if (options.featuredCount && idx < options.featuredCount) {
        existing.featured = true;
      }
      if (category === 'anime' && !existing.genres.includes('Anime')) {
        existing.genres = [...new Set([...existing.genres, 'Anime'])];
      }
      itemMap.set(key, existing);
    });
  };

  registerBatch(trendingAll.results, 'movie', 'trending', { top10: true, featuredCount: 5 });
  registerBatch(popularMovies.results, 'movie', 'popular_movies', { badge: 'Popular' });
  registerBatch(topRatedTV.results, 'tv', 'top_rated_tv', { featuredCount: 2 });
  registerBatch(popularTV.results, 'tv', 'top_rated_tv');
  registerBatch(animeTV.results, 'tv', 'anime');
  registerBatch(animeMovies.results, 'movie', 'anime');
  registerBatch(nowPlayingMovies.results, 'movie', 'recently_added', { badge: 'Recently added' });
  registerBatch(onTheAirTV.results, 'tv', 'recently_added', { badge: 'Recently added' });
  registerBatch(kidsFamilyMovies.results, 'movie', 'kids');
  registerBatch(indiaMovies.results, 'movie', 'india_top10', { top10: true });

  const allEntries = [...itemMap.values()];

  // Enrich featured + top trending + top anime + top TV with trailers, logos, cast & ratings
  const entriesToEnrich = allEntries
    .filter(
      (e) =>
        e.featured ||
        e.categories.has('trending') ||
        e.categories.has('india_top10') ||
        e.categories.has('top_rated_tv')
    )
    .slice(0, 32);

  const enrichedMap = new Map();
  const chunkSize = 6;
  for (let i = 0; i < entriesToEnrich.length; i += chunkSize) {
    const chunk = entriesToEnrich.slice(i, i + chunkSize);
    const results = await Promise.all(
      chunk.map(async (entry) => {
        try {
          const details = await fetchTMDBDetails(entry.tmdbId, entry.type);
          return { key: `${entry.type}:${entry.tmdbId}`, details };
        } catch (err) {
          return { key: `${entry.type}:${entry.tmdbId}`, details: null };
        }
      })
    );
    results.forEach(({ key, details }) => {
      if (details) enrichedMap.set(key, details);
    });
  }

  let upserted = 0;
  for (const entry of allEntries) {
    const key = `${entry.type}:${entry.tmdbId}`;
    const extra = enrichedMap.get(key) || {};
    const docData = {
      tmdbId: entry.tmdbId,
      type: entry.type,
      title: entry.title,
      description: entry.description,
      genres: extra.genres?.length
        ? [...new Set([...extra.genres, ...(entry.categories.has('anime') ? ['Anime'] : [])])]
        : entry.genres,
      poster: entry.poster,
      backdrop: entry.backdrop,
      releaseDate: entry.releaseDate,
      runtime: extra.runtime || entry.runtime,
      seasons: extra.seasons !== undefined ? extra.seasons : entry.seasons,
      rating: entry.rating,
      popularity: entry.popularity,
      originalLanguage: entry.originalLanguage,
      language: entry.language,
      isKids: entry.isKids,
      featured: entry.featured,
      categories: [...entry.categories],
      badges: [...entry.badges].slice(0, 3),
      viewCount: entry.viewCount,
      weeklyViewCount: entry.weeklyViewCount,
      ...(extra.trailerKey !== undefined ? { trailerKey: extra.trailerKey } : {}),
      ...(extra.trailerUrl !== undefined ? { trailerUrl: extra.trailerUrl } : {}),
      ...(extra.logoUrl !== undefined ? { logoUrl: extra.logoUrl } : {}),
      ...(extra.tagline !== undefined ? { tagline: extra.tagline } : {}),
      ...(extra.maturityRating !== undefined ? { maturityRating: extra.maturityRating } : {}),
      ...(extra.cast?.length ? { cast: extra.cast } : {}),
      ...(extra.director ? { director: extra.director } : {}),
    };

    await Movie.findOneAndUpdate(
      { tmdbId: entry.tmdbId, type: entry.type },
      { $set: docData },
      { upsert: true, new: true }
    );
    upserted += 1;
  }

  tmdbCache.set('catalogSynced', true);
  console.log(`✅ Synced ${upserted} real TMDB movies & TV shows`);
  return { synced: upserted };
}

async function ensureFreshCatalog() {
  const count = await Movie.countDocuments({ tmdbId: { $exists: true, $ne: null } });
  const legacyCount = await Movie.countDocuments({ poster: /picsum\.photos/i });
  if (count === 0 || legacyCount > 0 || !tmdbCache.get('catalogSynced')) {
    return syncTMDBCatalog({ force: count === 0 || legacyCount > 0 });
  }
  return { synced: 0, cached: true };
}

module.exports = {
  tmdbFetch,
  syncTMDBCatalog,
  ensureFreshCatalog,
  enrichMovieFromTMDB,
};
