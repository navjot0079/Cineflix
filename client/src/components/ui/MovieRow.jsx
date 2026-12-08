import { useRef, useState, useEffect } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import MovieCard from './MovieCard';

export default function MovieRow({
  title,
  movies = [],
  watchlistIds = [],
  variant = 'landscape',
  showRank = false,
}) {
  const rowRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const updateScrollButtons = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeft(scrollLeft > 16);
    setShowRight(scrollLeft < scrollWidth - clientWidth - 16);
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [movies.length]);

  if (!movies || movies.length === 0) return null;

  const scroll = (direction) => {
    if (!rowRef.current) return;
    const scrollAmount = Math.max(rowRef.current.clientWidth * 0.8, 320);
    rowRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  const cardWidthClass =
    variant === 'landscape'
      ? 'w-[210px] sm:w-[240px] md:w-[265px] lg:w-[285px]'
      : 'w-[150px] sm:w-[175px] md:w-[195px] lg:w-[215px]';

  return (
    <section className="mb-6 md:mb-8 relative group/row">
      <h2 className="text-base sm:text-lg md:text-xl font-bold text-white mb-2 px-[4%] tracking-tight">
        {title}
      </h2>

      <div className="relative">
        {/* Left Arrow */}
        {showLeft && (
          <button
            onClick={() => scroll('left')}
            aria-label={`Scroll ${title} left`}
            className="hidden sm:flex absolute left-0 top-3 bottom-3 w-12 z-40 bg-gradient-to-r from-black/90 via-black/60 to-transparent items-center justify-start pl-2 opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 cursor-pointer"
          >
            <FiChevronLeft size={30} className="text-white hover:scale-110 transition-transform" />
          </button>
        )}

        {/* Horizontal Scrollable Track */}
        <div
          ref={rowRef}
          onScroll={updateScrollButtons}
          className="movie-row scroll-smooth"
        >
          {movies.map((movie, index) => (
            <div key={movie._id || `${title}-${index}`} className={cardWidthClass}>
              <MovieCard
                movie={movie}
                variant={variant}
                rank={showRank ? index + 1 : undefined}
                isInWatchlist={watchlistIds.includes(movie._id)}
              />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        {showRight && (
          <button
            onClick={() => scroll('right')}
            aria-label={`Scroll ${title} right`}
            className="hidden sm:flex absolute right-0 top-3 bottom-3 w-12 z-40 bg-gradient-to-l from-black/90 via-black/60 to-transparent items-center justify-end pr-2 opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 cursor-pointer"
          >
            <FiChevronRight size={30} className="text-white hover:scale-110 transition-transform" />
          </button>
        )}
      </div>
    </section>
  );
}
