import { useRef, useState, useEffect } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import useUIStore from '../../store/uiStore';

export default function TrendingCarousel({ items = [], isLoading = false }) {
  const rowRef = useRef(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);
  const { openDetailsModal } = useUIStore();

  const updateButtons = () => {
    if (!rowRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = rowRef.current;
    setShowLeft(scrollLeft > 16);
    setShowRight(scrollLeft < scrollWidth - clientWidth - 16);
  };

  useEffect(() => {
    updateButtons();
    window.addEventListener('resize', updateButtons);
    return () => window.removeEventListener('resize', updateButtons);
  }, [items.length]);

  const scroll = (dir) => {
    if (!rowRef.current) return;
    const amount = Math.max(rowRef.current.clientWidth * 0.75, 280);
    rowRef.current.scrollBy({
      left: dir === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-8 md:px-10 pt-8 pb-10">
      <h2 className="text-xl sm:text-2xl font-bold text-white mb-5">Trending Now</h2>

      {isLoading ? (
        <div className="flex gap-6 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="w-[155px] sm:w-[185px] aspect-[2/3] rounded-lg skeleton shrink-0" />
          ))}
        </div>
      ) : (
        <div className="relative group">
          {showLeft && (
            <button
              onClick={() => scroll('left')}
              aria-label="Scroll trending left"
              className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-30 h-28 w-8 rounded-lg bg-[#1a1a1a]/90 hover:bg-[#2a2a2a] text-white items-center justify-center transition-all shadow-xl cursor-pointer"
            >
              <FiChevronLeft size={22} />
            </button>
          )}

          <div
            ref={rowRef}
            onScroll={updateButtons}
            className="flex gap-6 sm:gap-8 overflow-x-auto pl-5 pr-4 py-3 scroll-smooth snap-x snap-mandatory"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {items.slice(0, 10).map((item, idx) => (
              <button
                key={item._id || idx}
                onClick={() => openDetailsModal(item)}
                className="relative shrink-0 snap-start w-[140px] sm:w-[175px] md:w-[190px] text-left group/card cursor-pointer focus:outline-none"
              >
                <div className="aspect-[2/3] w-full rounded-lg overflow-hidden bg-[#181818] shadow-xl transition-transform duration-300 group-hover/card:scale-105">
                  <img
                    src={item.poster || item.backdrop}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span
                  aria-hidden="true"
                  className="absolute -left-4 sm:-left-5 bottom-1 z-20 text-[72px] sm:text-[90px] md:text-[102px] font-black leading-none rank-number-stroke select-none transition-transform duration-300 group-hover/card:scale-105"
                >
                  {idx + 1}
                </span>
              </button>
            ))}
          </div>

          {showRight && (
            <button
              onClick={() => scroll('right')}
              aria-label="Scroll trending right"
              className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-30 h-28 w-8 rounded-lg bg-[#1a1a1a]/90 hover:bg-[#2a2a2a] text-white items-center justify-center transition-all shadow-xl cursor-pointer"
            >
              <FiChevronRight size={22} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
