const dotenv = require('dotenv');
const connectDB = require('../config/db');
const { ensureFreshCatalog, syncTMDBCatalog } = require('../services/tmdbService');

dotenv.config();

/**
 * Auto-sync real movies and TV shows from TMDB API on server startup.
 * Replaces any legacy hardcoded seed entries with live TMDB catalog items.
 */
async function autoSeedMovies() {
  try {
    await ensureFreshCatalog();
  } catch (error) {
    console.error('❌ TMDB auto-sync error:', error.message);
  }
}

if (require.main === module) {
  connectDB()
    .then(() => syncTMDBCatalog({ force: true }))
    .then((res) => {
      console.log('🎬 TMDB manual seed complete:', res);
      process.exit(0);
    })
    .catch((err) => {
      console.error('❌ TMDB seed failed:', err);
      process.exit(1);
    });
}

module.exports = { autoSeedMovies };
