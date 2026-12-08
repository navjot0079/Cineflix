import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiCheck, FiPlay, FiInfo, FiStar } from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import {
  useAddToWatchlist,
  useRemoveFromWatchlist,
  useAddToHistory,
} from '../../hooks/useMovies';
import toast from 'react-hot-toast';

export default function MovieCard({
  movie,
  isInWatchlist = false,
  variant = 'portrait',
  rank,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [watchlistOverride, setWatchlistOverride] = useState(null);
  const { isAuthenticated } = useAuthStore();
  const { openDetailsModal, openTrailer } = useUIStore();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();
  const addToHistory = useAddToHistory();
  const navigate = useNavigate();

  const inWatchlist = watchlistOverride !== null ? watchlistOverride : isInWatchlist;

  if (!movie) return null;

  const isLandscape = variant === 'landscape';
  const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
  const hours = Math.floor((movie.runtime || 0) / 60);
  const mins = (movie.runtime || 0) % 60;
  const runtimeStr =
    movie.type === 'tv'
      ? `${movie.seasons || 1} Season${(movie.seasons || 1) > 1 ? 's' : ''}`
      : hours > 0
      ? `${hours}h ${mins}m`
      : `${mins}m`;

  const badges = movie.badges || [];
  const isTop10 = badges.some((b) => b.includes('#') || b.toLowerCase().includes('top 10'));
  const isRecentlyAdded = badges.some((b) => b.toLowerCase().includes('recently'));

  const handleCardClick = () => {
    if (isAuthenticated) {
      openDetailsModal(movie);
    } else {
      navigate(`/movie/${movie._id}`);
    }
  };

  const handlePlay = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isAuthenticated && movie._id) {
      addToHistory.mutate({ movieId: movie._id, progress: 20 });
    }
    if (movie.trailerKey) {
      openTrailer(`https://www.youtube.com/embed/${movie.trailerKey}?autoplay=1`);
    } else if (movie.trailerUrl) {
      openTrailer(movie.trailerUrl);
    } else {
      navigate(`/movie/${movie._id}`);
    }
  };

  const handleMoreInfo = (e) => {
    e.preventDefault();
    e.stopPropagation();
    openDetailsModal(movie);
  };

  const handleWatchlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.error('Please sign in to use My List');
      return;
    }
    try {
      if (inWatchlist) {
        await removeFromWatchlist.mutateAsync(movie._id);
        setWatchlistOverride(false);
        toast.success('Removed from My List');
      } else {
        await addToWatchlist.mutateAsync(movie._id);
        setWatchlistOverride(true);
        toast.success('Added to My List');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update My List');
    }
  };

  return (
    <motion.div
      onClick={handleCardClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.07, zIndex: 30 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`relative rounded-lg overflow-hidden cursor-pointer bg-[#141414] shadow-lg transition-shadow duration-200 ${
        isHovered ? 'shadow-[0_14px_34px_rgba(0,0,0,0.85)] ring-1 ring-white/20' : ''
      }`}
    >
      {/* Thumbnail Image */}
      <div className={isLandscape ? 'aspect-video bg-[#181818]' : 'aspect-[2/3] bg-[#181818]'}>
        <img
          src={isLandscape ? movie.backdrop || movie.poster : movie.poster || movie.backdrop}
          alt={movie.title}
          className="w-full h-full object-cover transition-transform duration-500"
          loading="lazy"
        />
      </div>

      {/* Subtle Resting Overlay for Landscape Cards (matches Screenshots 1 & 2) */}
      {isLandscape && !isHovered && (
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-2.5 pointer-events-none">
          {movie.logoUrl ? (
            <img
              src={movie.logoUrl}
              alt={movie.title}
              className="max-h-8 max-w-[68%] object-contain object-left drop-shadow-lg"
              loading="lazy"
            />
          ) : (
            <p className="text-xs sm:text-sm font-bold text-white line-clamp-1 drop-shadow">
              {movie.title}
            </p>
          )}
        </div>
      )}

      {/* TOP 10 Red Corner Badge (matches Screenshot 1 & 2) */}
      {(isTop10 || rank) && (
        <div className="absolute top-0 left-0 bg-[#E50914] text-white text-[9px] font-black leading-tight px-1.5 py-1 rounded-br-md shadow-md pointer-events-none flex flex-col items-center">
          <span>TOP</span>
          <span className="text-[11px]">{rank || '10'}</span>
        </div>
      )}

      {/* Recently Added Red Pill at Bottom Center (matches Screenshot 1 & 2) */}
      {isRecentlyAdded && !isHovered && !movie.progress && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-[#E50914] text-white text-[10px] font-bold px-2 py-0.5 rounded-sm whitespace-nowrap shadow pointer-events-none">
          Recently added
        </div>
      )}

      {/* Continue Watching Progress Bar */}
      {movie.progress > 0 && (
        <div className="absolute bottom-0 inset-x-0 h-1 bg-white/25 pointer-events-none">
          <div
            className="h-full bg-[#E50914]"
            style={{ width: `${Math.min(100, Math.max(8, movie.progress))}%` }}
          />
        </div>
      )}

      {/* Rating Badge for Portrait Cards */}
      {!isLandscape && movie.rating > 0 && !isHovered && (
        <div className="absolute top-2 right-2 bg-black/75 backdrop-blur-sm rounded px-1.5 py-0.5 text-[11px] font-bold text-amber-400 flex items-center gap-0.5 pointer-events-none">
          <FiStar size={10} /> {movie.rating?.toFixed(1)}
        </div>
      )}

      {/* Hover Overlay with Play, My List, More Info & Metadata */}
      <motion.div
        initial={false}
        animate={{ opacity: isHovered ? 1 : 0 }}
        transition={{ duration: 0.18 }}
        className={`absolute inset-0 bg-gradient-to-t from-black/95 via-black/65 to-black/15 flex flex-col justify-end p-3 ${
          isHovered ? 'pointer-events-auto' : 'pointer-events-none'
        }`}
      >
        <div className="flex items-center gap-2 mb-2">
          <button
            onClick={handlePlay}
            aria-label={`Play ${movie.title}`}
            className="w-8 h-8 rounded-full bg-white hover:bg-white/85 flex items-center justify-center transition-colors cursor-pointer"
          >
            <FiPlay size={14} className="text-black fill-black ml-0.5" />
          </button>
          <button
            onClick={handleWatchlistToggle}
            aria-label={inWatchlist ? 'Remove from My List' : 'Add to My List'}
            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all cursor-pointer ${
              inWatchlist
                ? 'border-[#46D369] bg-[#46D369]/20 text-[#46D369]'
                : 'border-white/60 hover:border-white text-white bg-black/40'
            }`}
          >
            {inWatchlist ? <FiCheck size={14} /> : <FiPlus size={14} />}
          </button>
          <button
            onClick={handleMoreInfo}
            aria-label={`More info about ${movie.title}`}
            className="ml-auto w-8 h-8 rounded-full border-2 border-white/60 hover:border-white bg-black/40 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <FiInfo size={14} />
          </button>
        </div>

        <h3 className="text-xs sm:text-sm font-bold text-white line-clamp-1 mb-0.5">
          {movie.title}
        </h3>
        <div className="flex items-center gap-1.5 text-[11px] text-neutral-300 mb-1">
          <span className="text-[#46D369] font-semibold">
            {Math.round(((movie.rating || 7) / 10) * 100)}% Match
          </span>
          {movie.maturityRating && (
            <span className="border border-neutral-500 px-1 text-[9px] rounded">
              {movie.maturityRating}
            </span>
          )}
          {year && <span>{year}</span>}
          <span>•</span>
          <span>{runtimeStr}</span>
        </div>
        <div className="flex flex-wrap gap-1">
          {movie.genres?.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="text-[10px] text-neutral-300 bg-white/10 px-1.5 py-0.5 rounded"
            >
              {genre}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
