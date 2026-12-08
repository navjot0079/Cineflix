import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useInfiniteMovies, useGenres } from '../hooks/useMovies';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';

export default function TVShowsPage() {
  const [selectedGenre, setSelectedGenre] = useState('');
  const [sortBy, setSortBy] = useState('-popularity');
  const observerRef = useRef(null);

  const { data: genres } = useGenres();
  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteMovies({
    type: 'tv',
    genre: selectedGenre || undefined,
    sort: sortBy,
    limit: 20,
  });

  const lastRef = useCallback(
    (node) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) fetchNextPage();
      });
      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, fetchNextPage, hasNextPage]
  );

  const allShows = data?.pages.flatMap((page) => page.movies) || [];

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10">
      <div className="px-4 md:px-12 mb-8">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl md:text-4xl font-bold text-white mb-6"
        >
          TV Shows
        </motion.h1>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <button
            onClick={() => setSelectedGenre('')}
            className={`genre-pill cursor-pointer ${!selectedGenre ? 'active' : ''}`}
          >
            All
          </button>
          {genres?.map((genre) => (
            <button
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              className={`genre-pill cursor-pointer ${selectedGenre === genre ? 'active' : ''}`}
            >
              {genre}
            </button>
          ))}
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="bg-bg-tertiary border border-border rounded px-4 py-2 text-sm text-white outline-none focus:border-primary"
        >
          <option value="-popularity">Most Popular</option>
          <option value="-rating">Highest Rated</option>
          <option value="-releaseDate">Newest</option>
          <option value="title">A-Z</option>
        </select>
      </div>

      {isLoading ? (
        <MovieGridSkeleton count={20} />
      ) : allShows.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-secondary text-lg">No TV shows found</p>
        </div>
      ) : (
        <div className="movie-grid">
          {allShows.map((show, index) => (
            <motion.div
              key={show._id}
              ref={index === allShows.length - 1 ? lastRef : null}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: (index % 20) * 0.03 }}
            >
              <MovieCard movie={show} />
            </motion.div>
          ))}
        </div>
      )}

      {isFetchingNextPage && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
}
