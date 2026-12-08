import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiPlay,
  FiInfo,
  FiVolume2,
  FiVolumeX,
  FiTrendingUp,
  FiChevronLeft,
  FiChevronRight,
} from 'react-icons/fi';
import useUIStore from '../../store/uiStore';
import useAuthStore from '../../store/authStore';
import { useAddToHistory } from '../../hooks/useMovies';

function extractYouTubeId(movie) {
  if (movie?.trailerKey) return movie.trailerKey;
  if (!movie?.trailerUrl) return '';
  if (movie.trailerUrl.includes('/embed/')) {
    return movie.trailerUrl.split('/embed/')[1]?.split('?')[0] || '';
  }
  const match = movie.trailerUrl.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/);
  return match ? match[1] : '';
}

export default function HeroSection({ movies = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [loadedVideoKey, setLoadedVideoKey] = useState('');
  const iframeRef = useRef(null);

  const { openTrailer, openDetailsModal } = useUIStore();
  const { isAuthenticated } = useAuthStore();
  const addToHistory = useAddToHistory();

  const safeIndex = movies.length > 0 ? currentIndex % movies.length : 0;

  const nextSlide = useCallback(() => {
    if (movies.length <= 1) return;
    setIsMuted(true);
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  }, [movies.length]);

  const prevSlide = useCallback(() => {
    if (movies.length <= 1) return;
    setIsMuted(true);
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  }, [movies.length]);

  useEffect(() => {
    if (movies.length <= 1) return;
    const interval = setInterval(nextSlide, 18000);
    return () => clearInterval(interval);
  }, [movies.length, nextSlide]);

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextMuted ? 'mute' : 'unMute',
          args: '',
        }),
        '*'
      );
    } catch {
      // Ignore postMessage errors if iframe hasn't finished initializing
    }
  };

  if (!movies || movies.length === 0) {
    return (
      <div className="pt-16 md:pt-[70px] px-3 sm:px-6 md:px-8">
        <div className="h-[55vh] md:h-[62vh] min-h-[400px] rounded-xl skeleton w-full" />
      </div>
    );
  }

  const movie = movies[safeIndex] || movies[0];
  const videoId = extractYouTubeId(movie);
  const videoKey = `${movie._id || safeIndex}-${videoId}`;
  const isVideoReady = Boolean(videoId) && loadedVideoKey === videoKey;
  const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
  const hours = Math.floor((movie.runtime || 0) / 60);
  const mins = (movie.runtime || 0) % 60;
  const durationLabel =
    movie.type === 'tv'
      ? `${movie.seasons || 1} Season${(movie.seasons || 1) > 1 ? 's' : ''}`
      : hours > 0
      ? `${hours}h ${mins}m`
      : `${mins}m`;

  const metaParts = [
    movie.type === 'tv' ? 'Series' : 'Movie',
    movie.genres?.[0],
    year,
    durationLabel,
    movie.maturityRating || 'U/A 13+',
  ].filter(Boolean);

  const badges = (movie.badges?.length ? movie.badges : ['Trending']).slice(0, 2);

  const handlePlay = () => {
    if (isAuthenticated && movie._id) {
      addToHistory.mutate({ movieId: movie._id, progress: 15 });
    }
    if (videoId) {
      openTrailer(`https://www.youtube.com/embed/${videoId}?autoplay=1`);
    } else {
      openDetailsModal(movie);
    }
  };

  return (
    <section className="pt-16 md:pt-[72px] px-3 sm:px-6 md:px-8">
      <div className="relative h-[56vh] sm:h-[60vh] md:h-[62vh] min-h-[420px] max-h-[660px] w-full rounded-xl overflow-hidden bg-black shadow-2xl border border-white/10 group">
        {/* Background Backdrop + Autoplaying YouTube Trailer */}
        <AnimatePresence mode="wait">
          <motion.div
            key={movie._id || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeInOut' }}
            className="absolute inset-0 bg-black"
          >
            {/* Fallback / Initial TMDB Backdrop */}
            <img
              src={movie.backdrop || movie.poster}
              alt={movie.title}
              className="w-full h-full object-cover scale-105"
            />

            {/* Real YouTube Background Trailer */}
            {videoId && (
              <div
                className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ${
                  isVideoReady ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <iframe
                  ref={iframeRef}
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&controls=0&loop=1&playlist=${videoId}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1&enablejsapi=1`}
                  title={`${movie.title} trailer`}
                  onLoad={() => setTimeout(() => setLoadedVideoKey(videoKey), 600)}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[125%] h-[145%] min-w-full min-h-full pointer-events-none border-0"
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Cinematic Gradient Overlays (keeps text legible without obscuring video) */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-black/20 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/35 to-transparent pointer-events-none" />

        {/* Audio Mute / Unmute Button (top-right inside hero) */}
        {videoId && (
          <button
            onClick={toggleMute}
            aria-label={isMuted ? 'Unmute trailer' : 'Mute trailer'}
            className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 border border-white/25 text-white flex items-center justify-center transition-all cursor-pointer"
          >
            {isMuted ? <FiVolumeX size={16} /> : <FiVolume2 size={16} />}
          </button>
        )}

        {/* Prev / Next Hover Arrows */}
        {movies.length > 1 && (
          <>
            <button
              onClick={prevSlide}
              aria-label="Previous featured title"
              className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <FiChevronLeft size={20} />
            </button>
            <button
              onClick={nextSlide}
              aria-label="Next featured title"
              className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 border border-white/15 text-white items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
            >
              <FiChevronRight size={20} />
            </button>
          </>
        )}

        {/* Lower-Left Hero Title, Metadata & Buttons */}
        <div className="absolute bottom-6 sm:bottom-8 left-5 sm:left-8 md:left-10 right-5 sm:right-auto z-10 max-w-xl">
          <AnimatePresence mode="wait">
            <motion.div
              key={movie._id || currentIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            >
              {/* Title Logo or Stylized Display Title */}
              {movie.logoUrl ? (
                <img
                  src={movie.logoUrl}
                  alt={movie.title}
                  className="max-h-16 sm:max-h-24 md:max-h-28 w-auto object-contain mb-3 drop-shadow-[0_6px_24px_rgba(0,0,0,0.9)]"
                />
              ) : (
                <h1 className="text-3xl sm:text-5xl md:text-6xl font-black tracking-tight text-white mb-2.5 leading-[1.02] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] uppercase">
                  {movie.title}
                </h1>
              )}

              {/* Metadata line (Series • Genre • Year • Seasons • Rating) */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-neutral-200 mb-3 drop-shadow">
                {metaParts.map((part, idx) => (
                  <span key={`${part}-${idx}`} className="inline-flex items-center gap-2">
                    {idx > 0 && <span className="text-neutral-400">•</span>}
                    <span>{part}</span>
                  </span>
                ))}
              </div>

              {/* Short Description */}
              <p className="hidden sm:line-clamp-2 text-xs sm:text-sm text-neutral-200/90 mb-4 max-w-lg leading-relaxed drop-shadow">
                {movie.description}
              </p>

              {/* Prominent Play & More Info Buttons */}
              <div className="flex items-center gap-3">
                <button
                  onClick={handlePlay}
                  className="bg-white hover:bg-white/90 text-black font-semibold text-sm sm:text-base px-5 sm:px-7 py-2 sm:py-2.5 rounded-md inline-flex items-center gap-2 transition-all active:scale-95 shadow-lg cursor-pointer"
                >
                  <FiPlay size={18} className="fill-black" />
                  Play
                </button>
                <button
                  onClick={() => openDetailsModal(movie)}
                  className="bg-white/20 hover:bg-white/30 backdrop-blur-md text-white font-semibold text-sm sm:text-base px-5 sm:px-6 py-2 sm:py-2.5 rounded-md inline-flex items-center gap-2 transition-all active:scale-95 border border-white/10 cursor-pointer"
                >
                  <FiInfo size={18} />
                  More Info
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Lower-Right Contextual Badges (matches Screenshot 1) */}
        <div className="hidden sm:flex items-center gap-2 absolute bottom-6 sm:bottom-8 right-6 md:right-8 z-10">
          {badges.map((badge) => {
            const isTop10 = badge.includes('#') || badge.toLowerCase().includes('top 10');
            return (
              <div
                key={badge}
                className="bg-black/65 backdrop-blur-md border border-white/15 rounded-md px-3 py-1.5 text-xs font-medium text-white inline-flex items-center gap-1.5 shadow-lg"
              >
                {isTop10 ? (
                  <span className="bg-[#E50914] text-white text-[9px] font-black px-1 py-0.5 rounded-sm leading-none">
                    TOP 10
                  </span>
                ) : (
                  <FiTrendingUp size={13} className="text-[#E50914]" />
                )}
                <span>{badge}</span>
              </div>
            );
          })}
        </div>

        {/* Subtle Slide Dots */}
        {movies.length > 1 && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
            {movies.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setIsMuted(true);
                  setCurrentIndex(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-1 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === safeIndex ? 'w-6 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
