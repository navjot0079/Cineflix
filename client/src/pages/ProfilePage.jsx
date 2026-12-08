import { motion } from 'framer-motion';
import { FiFilm, FiClock, FiHeart, FiStar } from 'react-icons/fi';
import useAuthStore from '../store/authStore';
import { useWatchHistory, useWatchlist } from '../hooks/useMovies';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';

export default function ProfilePage() {
  const { user } = useAuthStore();
  const { data: watchHistory, isLoading: historyLoading } = useWatchHistory();
  const { data: watchlist, isLoading: watchlistLoading } = useWatchlist();

  const stats = [
    { icon: <FiFilm />, label: 'Watched', value: user?.watchHistory?.length || 0 },
    { icon: <FiHeart />, label: 'Watchlist', value: user?.watchlist?.length || 0 },
    { icon: <FiStar />, label: 'Ratings', value: user?.ratings?.length || 0 },
    { icon: <FiClock />, label: 'Member Since', value: user?.createdAt ? new Date(user.createdAt).getFullYear() : '-' },
  ];

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10 px-4 md:px-12">
      <div className="max-w-5xl mx-auto">
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-xl p-8 mb-8 flex flex-col md:flex-row items-center gap-6"
        >
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.name}`}
            alt={user?.name}
            className="w-24 h-24 rounded-full bg-bg-tertiary border-2 border-primary"
          />
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-bold text-white mb-1">{user?.name}</h1>
            <p className="text-text-secondary text-sm mb-3">{user?.email}</p>
            {user?.bio && <p className="text-text-muted text-sm">{user.bio}</p>}
            <div className="flex flex-wrap gap-2 mt-3">
              {user?.favoriteGenres?.map((genre) => (
                <span key={genre} className="genre-pill">{genre}</span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="glass rounded-xl p-5 text-center"
            >
              <div className="text-primary mb-2 flex justify-center">{stat.icon}</div>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-xs text-text-muted">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Watch History */}
        <h2 className="text-xl font-bold text-white mb-4">Recently Watched</h2>
        {historyLoading ? (
          <MovieGridSkeleton count={6} />
        ) : watchHistory?.length === 0 ? (
          <p className="text-text-muted mb-8">No watch history yet</p>
        ) : (
          <div className="movie-grid mb-10">
            {watchHistory?.slice(0, 12).map((item) => item.movie && (
              <MovieCard key={item.movie._id} movie={item.movie} />
            ))}
          </div>
        )}

        {/* Watchlist */}
        <h2 className="text-xl font-bold text-white mb-4">My Watchlist</h2>
        {watchlistLoading ? (
          <MovieGridSkeleton count={6} />
        ) : watchlist?.length === 0 ? (
          <p className="text-text-muted">Your watchlist is empty</p>
        ) : (
          <div className="movie-grid">
            {watchlist?.map((movie) => (
              <MovieCard key={movie._id} movie={movie} isInWatchlist />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
