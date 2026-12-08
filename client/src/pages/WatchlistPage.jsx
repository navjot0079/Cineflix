import { motion } from 'framer-motion';
import { FiTrash2 } from 'react-icons/fi';
import { useWatchlist, useRemoveFromWatchlist } from '../hooks/useMovies';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';
import toast from 'react-hot-toast';

export default function WatchlistPage() {
  const { data: watchlist, isLoading } = useWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10 px-4 md:px-12">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-3xl md:text-4xl font-bold text-white mb-2"
      >
        My Watchlist
      </motion.h1>
      <p className="text-text-secondary mb-8">
        {watchlist?.length || 0} titles saved
      </p>

      {isLoading ? (
        <MovieGridSkeleton count={12} />
      ) : watchlist?.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-text-secondary text-lg mb-2">Your watchlist is empty</p>
          <p className="text-text-muted text-sm">Browse movies and add them to your watchlist</p>
        </div>
      ) : (
        <div className="movie-grid">
          {watchlist.map((movie, index) => (
            <motion.div
              key={movie._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04 }}
            >
              <MovieCard movie={movie} isInWatchlist />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
