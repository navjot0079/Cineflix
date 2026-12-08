import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiSearch,
  FiMenu,
  FiX,
  FiBell,
  FiChevronDown,
  FiGlobe,
  FiUser,
  FiSettings,
  FiLogOut,
  FiBookmark,
  FiZap,
} from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';
import { useDebounce } from '../../hooks/useDebounce';
import { useSearchMovies, useTrending } from '../../hooks/useMovies';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'es', label: 'Español' },
  { code: 'ja', label: '日本語' },
];

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [profileMenuUrl, setProfileMenuUrl] = useState(null);
  const [notifMenuUrl, setNotifMenuUrl] = useState(null);
  const { user, isAuthenticated, logout } = useAuthStore();
  const {
    isSearchOpen,
    toggleSearch,
    closeSearch,
    isMobileMenuOpen,
    toggleMobileMenu,
    closeMobileMenu,
    isKidsMode,
    toggleKidsMode,
    preferredLanguage,
    setPreferredLanguage,
    openDetailsModal,
  } = useUIStore();

  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const currentUrl = `${location.pathname}${location.search}`;
  const showProfileMenu = profileMenuUrl === currentUrl;
  const showNotifications = notifMenuUrl === currentUrl;

  const debouncedSearch = useDebounce(searchQuery, 300);
  const { data: searchResults } = useSearchMovies(debouncedSearch);
  const { data: trendingNotifications } = useTrending(5);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    closeMobileMenu();
    closeSearch();
  }, [location.pathname, location.search, closeMobileMenu, closeSearch]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        closeSearch();
        setSearchQuery('');
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuUrl(null);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifMenuUrl(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [closeSearch]);

  const handleSearchSelect = (movieId) => {
    navigate(`/movie/${movieId}`);
    closeSearch();
    setSearchQuery('');
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      closeSearch();
      setSearchQuery('');
    }
  };

  const handleHomeClick = () => {
    if (location.pathname === '/home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleKidsClick = () => {
    toggleKidsMode();
    if (location.pathname !== '/home') {
      navigate('/home');
    }
  };

  const navLinks = [
    { to: '/home', label: 'Home', match: (u) => u === '/home' },
    { to: '/tv-shows', label: 'Shows', match: (u) => u.startsWith('/tv-shows') },
    {
      to: '/movies',
      label: 'Movies',
      match: (u) =>
        u.startsWith('/movies') &&
        !u.includes('category=recently_added') &&
        !u.includes('browse=languages'),
    },
    {
      to: '/movies?category=recently_added',
      label: 'New & Popular',
      match: (u) => u.includes('category=recently_added'),
    },
    { to: '/watchlist', label: 'My List', match: (u) => u.startsWith('/watchlist') },
    {
      to: '/movies?browse=languages',
      label: 'Browse by Languages',
      match: (u) => u.includes('browse=languages'),
    },
  ];

  // Unauthenticated pre-login header (matches Screenshot 3)
  if (!isAuthenticated) {
    const isLanding = location.pathname === '/';
    return (
      <header
        className={`${
          isLanding ? 'absolute top-0 left-0 right-0 z-50' : 'fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md'
        }`}
      >
        <div className="max-w-[1400px] mx-auto flex items-center justify-between px-4 sm:px-8 md:px-14 py-5">
          <Link to="/" className="flex items-center gap-1.5 flex-shrink-0">
            <span className="text-2xl sm:text-3xl md:text-[34px] font-black tracking-tighter text-[#E50914] select-none">
              CINEFLIX
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest bg-[#E50914]/20 text-[#E50914] border border-[#E50914]/40 px-1.5 py-0.5 rounded">
              AI
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {isLanding && (
              <div className="relative flex items-center">
                <FiGlobe
                  size={15}
                  className="absolute left-3 text-white pointer-events-none"
                />
                <select
                  aria-label="Select Language"
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="appearance-none bg-black/70 border border-white/35 hover:border-white/60 text-white text-xs sm:text-sm font-medium rounded px-8 py-1.5 pr-7 outline-none cursor-pointer transition-colors"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code} className="bg-[#141414] text-white">
                      {lang.label}
                    </option>
                  ))}
                </select>
                <FiChevronDown
                  size={14}
                  className="absolute right-2.5 text-white pointer-events-none"
                />
              </div>
            )}

            {location.pathname !== '/login' && (
              <Link
                to="/login"
                className="bg-[#E50914] hover:bg-[#f6121d] text-white text-xs sm:text-sm font-semibold px-4 py-1.5 sm:py-2 rounded transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>
    );
  }

  // Signed-in Netflix Navigation Bar (matches Screenshots 1 & 2)
  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-black/95 backdrop-blur-md shadow-2xl border-b border-white/5'
          : 'bg-gradient-to-b from-black via-black/90 to-black/60'
      }`}
    >
      <div className="flex items-center justify-between px-4 md:px-10 py-3">
        {/* Left: Logo + Nav Links */}
        <div className="flex items-center gap-4 xl:gap-6">
          <Link
            to="/home"
            onClick={handleHomeClick}
            className="flex items-center gap-1 flex-shrink-0"
          >
            <span className="text-2xl md:text-[28px] font-black tracking-tighter text-[#E50914]">
              CINEFLIX
            </span>
            <span className="text-[10px] font-bold text-[#E50914] border border-[#E50914]/40 bg-[#E50914]/15 px-1 py-0.5 rounded leading-none">
              AI
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = link.match(currentUrl);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={link.to === '/home' ? handleHomeClick : undefined}
                  className={`text-sm font-medium px-3.5 py-1.5 rounded-full transition-all duration-200 whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2a2a2a] text-white shadow-inner'
                      : 'text-neutral-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right: Search, Notifications, Children/Kids, Avatar */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Search */}
          <div ref={searchRef} className="relative">
            <AnimatePresence>
              {isSearchOpen ? (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSearchSubmit}
                  className="flex items-center"
                >
                  <div className="relative w-full">
                    <FiSearch
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
                      size={16}
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Titles, genres, people..."
                      className="w-full bg-black/90 border border-white/30 rounded-md pl-9 pr-3 py-1.5 text-sm text-white outline-none focus:border-white placeholder:text-neutral-500"
                      autoFocus
                    />
                  </div>
                </motion.form>
              ) : (
                <button
                  onClick={toggleSearch}
                  aria-label="Search"
                  className="text-white hover:text-neutral-300 transition-colors p-1.5 cursor-pointer"
                >
                  <FiSearch size={20} />
                </button>
              )}
            </AnimatePresence>

            {isSearchOpen && searchResults && searchResults.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute top-11 right-0 w-80 max-h-96 overflow-y-auto bg-[#181818] rounded-lg shadow-2xl border border-white/15"
              >
                {searchResults.slice(0, 8).map((movie) => (
                  <button
                    key={movie._id}
                    onClick={() => handleSearchSelect(movie._id)}
                    className="flex items-center gap-3 w-full p-2.5 hover:bg-white/10 transition-colors text-left cursor-pointer"
                  >
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="w-10 h-14 object-cover rounded bg-neutral-800"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">{movie.title}</p>
                      <p className="text-xs text-neutral-400 truncate">
                        {movie.genres?.slice(0, 2).join(' • ')}{' '}
                        {movie.releaseDate ? `• ${new Date(movie.releaseDate).getFullYear()}` : ''}
                      </p>
                    </div>
                  </button>
                ))}
                {searchQuery.length >= 2 && (
                  <button
                    onClick={handleSearchSubmit}
                    className="w-full p-2.5 text-xs font-medium text-[#E50914] hover:bg-white/10 transition-colors text-center border-t border-white/10 cursor-pointer"
                  >
                    View all results for “{searchQuery}”
                  </button>
                )}
              </motion.div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifMenuUrl((prev) => (prev === currentUrl ? null : currentUrl))}
              aria-label="Notifications"
              className="relative text-white hover:text-neutral-300 transition-colors p-1.5 cursor-pointer"
            >
              <FiBell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E50914]" />
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-11 w-80 bg-[#141414]/95 backdrop-blur-xl border border-white/15 rounded-lg shadow-2xl overflow-hidden"
                >
                  <div className="px-4 py-2.5 border-b border-white/10 flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-neutral-300">
                      New & Trending
                    </span>
                    <span className="text-[11px] text-[#E50914] font-medium">TMDB Live</span>
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-white/5">
                    {(trendingNotifications || []).map((item) => (
                      <button
                        key={item._id}
                        onClick={() => {
                          setNotifMenuUrl(null);
                          openDetailsModal(item);
                        }}
                        className="w-full flex items-center gap-3 p-3 hover:bg-white/10 transition-colors text-left cursor-pointer"
                      >
                        <img
                          src={item.backdrop || item.poster}
                          alt={item.title}
                          className="w-16 h-10 object-cover rounded bg-neutral-800 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">{item.title}</p>
                          <p className="text-[11px] text-neutral-400">
                            {item.type === 'tv' ? 'New Series' : 'Trending Movie'} • ★{' '}
                            {item.rating?.toFixed(1)}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Kids / Children Toggle (matches Screenshot 1) */}
          <button
            onClick={handleKidsClick}
            title={isKidsMode ? 'Exit Children mode' : 'Switch to Children mode'}
            className={`hidden sm:flex items-center gap-2 px-2 py-1 rounded-md transition-all cursor-pointer ${
              isKidsMode
                ? 'bg-white/20 ring-1 ring-amber-400 text-white'
                : 'text-neutral-200 hover:bg-white/10'
            }`}
          >
            <span className="w-7 h-7 rounded bg-gradient-to-br from-sky-400 via-fuchsia-500 to-amber-400 flex items-center justify-center text-[9px] font-black text-white tracking-tight shadow">
              kids
            </span>
            <span className="text-xs font-medium hidden xl:inline">
              {isKidsMode ? 'Exit Kids' : 'Children'}
            </span>
          </button>

          {/* Profile Avatar & Dropdown */}
          <div ref={profileRef} className="relative hidden md:block">
            <button
              onClick={() => setProfileMenuUrl((prev) => (prev === currentUrl ? null : currentUrl))}
              className="flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer"
            >
              <img
                src={
                  user?.avatar ||
                  `https://api.dicebear.com/7.x/fun-emoji/svg?seed=${encodeURIComponent(
                    user?.name || 'CineFlix'
                  )}`
                }
                alt="Profile"
                className="w-8 h-8 rounded-md object-cover bg-amber-400"
              />
              <FiChevronDown
                size={14}
                className={`text-white transition-transform duration-200 ${
                  showProfileMenu ? 'rotate-180' : ''
                }`}
              />
            </button>

            <AnimatePresence>
              {showProfileMenu && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="absolute right-0 top-11 w-56 bg-[#141414]/95 backdrop-blur-xl rounded-lg shadow-2xl border border-white/15 overflow-hidden"
                >
                  <div className="p-3 border-b border-white/10">
                    <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-neutral-400 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <FiUser size={15} /> Profile Settings
                  </Link>
                  <Link
                    to="/watchlist"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <FiBookmark size={15} /> My List
                  </Link>
                  <Link
                    to="/recommendations"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <FiZap size={15} /> AI Picks
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <FiSettings size={15} /> Account Settings
                  </Link>
                  <button
                    onClick={() => {
                      logout();
                      navigate('/');
                    }}
                    className="w-full flex items-center gap-2.5 text-left px-3.5 py-2.5 text-sm text-neutral-300 hover:bg-white/10 hover:text-white transition-colors border-t border-white/10 cursor-pointer"
                  >
                    <FiLogOut size={15} /> Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            onClick={toggleMobileMenu}
            aria-label="Toggle Menu"
            className="lg:hidden text-white p-1 cursor-pointer"
          >
            {isMobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden bg-black/95 backdrop-blur-md border-t border-white/10 overflow-hidden"
          >
            <div className="px-4 py-4 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`block px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    link.match(currentUrl)
                      ? 'bg-[#2a2a2a] text-white'
                      : 'text-neutral-300 hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <button
                onClick={handleKidsClick}
                className="w-full text-left px-3 py-2.5 rounded-md text-sm font-medium text-amber-300 hover:bg-white/10 cursor-pointer"
              >
                {isKidsMode ? '✓ Children Mode Active (Tap to exit)' : 'Children Mode'}
              </button>
              <hr className="border-white/10 my-2" />
              <Link to="/profile" className="block px-3 py-2 text-sm text-neutral-300">
                Profile Settings
              </Link>
              <Link to="/recommendations" className="block px-3 py-2 text-sm text-neutral-300">
                AI Picks
              </Link>
              <Link to="/settings" className="block px-3 py-2 text-sm text-neutral-300">
                Account Settings
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="block px-3 py-2 text-sm text-[#E50914] font-medium cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
