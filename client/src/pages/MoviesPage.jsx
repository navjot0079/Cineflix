import { useState, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useInfiniteMovies, useGenres } from '../hooks/useMovies';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';

const BROWSE_LANGUAGES = ['All', 'English', 'Hindi', 'Japanese', 'Korean', 'Spanish', 'French'];

export default function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sortBy, setSortBy] = useState('-popularity');
  const observerRef = useRef(null);

  const selectedGenre = searchParams.get('genre') || '';
  const selectedLanguage = searchParams.get('language') || '';
  const categoryParam = searchParams.get('category') || '';
  const browseParam = searchParams.get('browse') || '';
  const isNewAndPopular = categoryParam === 'recently_added';
  const isBrowseLanguages = browseParam === 'languages';

  const { data: genres } = useGenres();
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteMovies({
    type: isNewAndPopular || isBrowseLanguages ? undefined : 'movie',
    category: categoryParam || undefined,
    language: selectedLanguage || undefined,
    genre: selectedGenre || undefined,
    sort: sortBy,
    limit: 20,
  });

  const lastMovieRef = useCallback(
    (node) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });
      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, fetchNextPage, hasNextPage]
  );

  const allMovies = data?.pages.flatMap((page) => page.movies) || [];

  const handleGenreChange = (genre) => {
    const next = new URLSearchParams(searchParams);
    if (genre) next.set('genre', genre);
    else next.delete('genre');
    setSearchParams(next);
  };

  const handleLanguageChange = (lang) => {
    const val = lang === 'All' ? '' : lang;
    const next = new URLSearchParams(searchParams);
    if (val) next.set('language', val);
    else next.delete('language');
    setSearchParams(next);
  };

  const heading = isNewAndPopular
    ? 'New & Popular'
    : isBrowseLanguages
    ? 'Browse by Languages'
    : 'Movies';

  return (
    <div className="min-h-screen bg-black pt-24 pb-12">
      <div className="px-4 md:px-12 mb-8">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-white mb-6"
        >
          {heading}
        </motion.h1>

        {/* Language Pills when browsing by languages */}
        {isBrowseLanguages && (
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            {BROWSE_LANGUAGES.map((lang) => {
              const active = (lang === 'All' && !selectedLanguage) || selectedLanguage === lang;
              return (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`genre-pill cursor-pointer ${active ? 'active' : ''}`}
                >
                  {lang}
                </button>
              );
            })}
          </div>
        )}

        {/* Genre Filters */}
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <button
            onClick={() => handleGenreChange('')}
            className={`genre-pill cursor-pointer ${!selectedGenre ? 'active' : ''}`}
          >
            All Genres
          </button>
          {genres?.map((genre) => (
            <button
              key={genre}
              onClick={() => handleGenreChange(genre)}
              className={`genre-pill cursor-pointer ${selectedGenre === genre ? 'active' : ''}`}
            >
              {genre}
            </button>
          ))}
        </div>

        {/* Sort */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-[#181818] border border-white/15 rounded px-4 py-2 text-sm text-white outline-none focus:border-[#E50914]"
        >
          <option value="-popularity">Most Popular</option>
          <option value="-rating">Highest Rated</option>
          <option value="-releaseDate">Newest</option>
          <option value="releaseDate">Oldest</option>
          <option value="title">A-Z</option>
        </select>
      </div>

      {isLoading ? (
        <MovieGridSkeleton count={20} />
      ) : allMovies.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-neutral-400 text-lg">No titles found</p>
          <button
            onClick={() => {
              handleGenreChange('');
              handleLanguageChange('All');
            }}
            className="text-[#E50914] mt-2 hover:underline cursor-pointer"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="movie-grid">
          {allMovies.map((movie, index) => (
            <motion.div
              key={movie._id}
              ref={index === allMovies.length - 1 ? lastMovieRef : null}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (index % 20) * 0.025 }}
            >
              <MovieCard movie={movie} variant="portrait" />
            </motion.div>
          ))}
        </div>
      )}

      {isFetchingNextPage && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-3 border-[#E50914] border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
