import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiX, FiPlay, FiPlus, FiCheck, FiStar, FiExternalLink } from 'react-icons/fi';
import useUIStore from '../../store/uiStore';
import useAuthStore from '../../store/authStore';
import {
  useMovie,
  useWatchlist,
  useAddToWatchlist,
  useRemoveFromWatchlist,
  useAddToHistory,
} from '../../hooks/useMovies';
import toast from 'react-hot-toast';

export default function MovieDetailsModal() {
  const { detailsModalMovie, closeDetailsModal, openTrailer } = useUIStore();
  const { isAuthenticated } = useAuthStore();
  const movieId = detailsModalMovie?._id;

  const { data: fullMovie } = useMovie(movieId);
  const { data: watchlist } = useWatchlist();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();
  const addToHistory = useAddToHistory();

  const movie = fullMovie || detailsModalMovie;
  const isInWatchlist = Boolean(
    watchlist?.some((item) => (item._id || item) === movie?._id)
  );

  useEffect(() => {
    if (!detailsModalMovie) return;
    const handleEsc = (e) => {
      if (e.key === 'Escape') closeDetailsModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [detailsModalMovie, closeDetailsModal]);

  if (!detailsModalMovie || !movie) return null;

  const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
  const hours = Math.floor((movie.runtime || 0) / 60);
  const mins = (movie.runtime || 0) % 60;
  const durationStr =
    movie.type === 'tv'
      ? `${movie.seasons || 1} Season${(movie.seasons || 1) > 1 ? 's' : ''}`
      : hours > 0
      ? `${hours}h ${mins}m`
      : `${mins}m`;

  const videoId =
    movie.trailerKey ||
    (movie.trailerUrl?.includes('/embed/')
      ? movie.trailerUrl.split('/embed/')[1]?.split('?')[0]
      : '');

  const handlePlay = () => {
    if (isAuthenticated && movie._id) {
      addToHistory.mutate({ movieId: movie._id, progress: 25 });
    }
    if (videoId) {
      openTrailer(`https://www.youtube.com/embed/${videoId}?autoplay=1`);
    } else if (movie.trailerUrl) {
      openTrailer(movie.trailerUrl);
    } else {
      toast('No trailer available — opening details page', { icon: '🎬' });
    }
  };

  const handleWatchlistToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please sign in to manage My List');
      return;
    }
    try {
      if (isInWatchlist) {
        await removeFromWatchlist.mutateAsync(movie._id);
        toast.success('Removed from My List');
      } else {
        await addToWatchlist.mutateAsync(movie._id);
        toast.success('Added to My List');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update My List');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
        onClick={closeDetailsModal}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.92, opacity: 0, y: 20 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl bg-[#181818] rounded-xl overflow-hidden shadow-2xl border border-white/10 my-auto"
        >
          {/* Close */}
          <button
            onClick={closeDetailsModal}
            aria-label="Close details"
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-colors border border-white/15 cursor-pointer"
          >
            <FiX size={20} />
          </button>

          {/* Hero Backdrop */}
          <div className="relative h-64 sm:h-80 w-full bg-black">
            <img
              src={movie.backdrop || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#181818] via-black/30 to-transparent" />

            <div className="absolute bottom-5 left-6 right-6">
              {movie.logoUrl ? (
                <img
                  src={movie.logoUrl}
                  alt={movie.title}
                  className="max-h-16 w-auto object-contain mb-3 drop-shadow-xl"
                />
              ) : (
                <h2 className="text-2xl sm:text-4xl font-black text-white mb-3 drop-shadow-lg">
                  {movie.title}
                </h2>
              )}

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={handlePlay}
                  className="bg-white text-black hover:bg-white/90 font-semibold px-6 py-2 rounded-md inline-flex items-center gap-2 transition active:scale-95 cursor-pointer"
                >
                  <FiPlay size={18} className="fill-black" /> Play
                </button>
                <button
                  onClick={handleWatchlistToggle}
                  className="w-10 h-10 rounded-full border-2 border-white/60 hover:border-white bg-black/40 text-white flex items-center justify-center transition cursor-pointer"
                  title={isInWatchlist ? 'Remove from My List' : 'Add to My List'}
                >
                  {isInWatchlist ? <FiCheck size={18} className="text-success" /> : <FiPlus size={18} />}
                </button>
                <Link
                  to={`/movie/${movie._id}`}
                  onClick={closeDetailsModal}
                  className="ml-auto text-xs sm:text-sm text-neutral-300 hover:text-white inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 px-3 py-2 rounded-md transition"
                >
                  Full Page & Reviews <FiExternalLink size={14} />
                </Link>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5 text-sm">
                <span className="text-[#46D369] font-semibold">
                  {Math.round(((movie.rating || 7) / 10) * 100)}% Match
                </span>
                {year && <span className="text-neutral-300">{year}</span>}
                <span className="border border-neutral-600 px-1.5 py-0.5 text-xs text-neutral-300 rounded">
                  {movie.maturityRating || 'U/A 13+'}
                </span>
                <span className="text-neutral-300">{durationStr}</span>
                {movie.rating > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-400 text-xs font-semibold">
                    <FiStar size={12} /> {movie.rating.toFixed(1)}
                  </span>
                )}
              </div>

              {movie.tagline && (
                <p className="text-sm italic text-neutral-400">“{movie.tagline}”</p>
              )}

              <p className="text-sm sm:text-base text-neutral-200 leading-relaxed">
                {movie.description}
              </p>
            </div>

            <div className="space-y-3 text-xs sm:text-sm">
              {movie.cast?.length > 0 && (
                <div>
                  <span className="text-neutral-400">Cast: </span>
                  <span className="text-neutral-200">
                    {movie.cast.slice(0, 5).map((c) => c.name).join(', ')}
                  </span>
                </div>
              )}
              {movie.genres?.length > 0 && (
                <div>
                  <span className="text-neutral-400">Genres: </span>
                  <span className="text-neutral-200">{movie.genres.join(', ')}</span>
                </div>
              )}
              {movie.director && (
                <div>
                  <span className="text-neutral-400">
                    {movie.type === 'tv' ? 'Creator: ' : 'Director: '}
                  </span>
                  <span className="text-neutral-200">{movie.director}</span>
                </div>
              )}
              {movie.language && (
                <div>
                  <span className="text-neutral-400">Language: </span>
                  <span className="text-neutral-200">{movie.language}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
