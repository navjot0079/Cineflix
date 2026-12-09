import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiSearch } from 'react-icons/fi';
import { useSearchMovies } from '../hooks/useMovies';
import { useDebounce } from '../hooks/useDebounce';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';
import { useState } from 'react';

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(searchQuery);
  const [previousSearchQuery, setPreviousSearchQuery] = useState(searchQuery);
  const debouncedQuery = useDebounce(query, 300);
  const { data: movies, isLoading } = useSearchMovies(debouncedQuery);

  if (searchQuery !== previousSearchQuery) {
    setPreviousSearchQuery(searchQuery);
    setQuery(searchQuery);
  }

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10 px-4 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Search input */}
        <div className="relative max-w-xl mb-8">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted" size={20} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search movies, TV shows, genres..."
            className="input-field pl-12 text-lg py-4"
            autoFocus
          />
        </div>

        {/* Results */}
        <h2 className="text-xl font-bold text-white mb-6">
          {debouncedQuery ? `Results for "${debouncedQuery}"` : 'Start typing to search'}
        </h2>

        {isLoading ? (
          <MovieGridSkeleton count={12} />
        ) : movies?.length === 0 && debouncedQuery ? (
          <div className="text-center py-20">
            <p className="text-text-secondary text-lg mb-2">No results found for "{debouncedQuery}"</p>
            <p className="text-text-muted text-sm">Try a different search term</p>
          </div>
        ) : (
          <div className="movie-grid">
            {movies?.map((movie, index) => (
              <motion.div
                key={movie._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
              >
                <MovieCard movie={movie} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
