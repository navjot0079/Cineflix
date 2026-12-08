import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiGlobe, FiChevronDown, FiX } from 'react-icons/fi';
import useAuthStore from '../../store/authStore';
import useUIStore from '../../store/uiStore';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'es', label: 'Español' },
  { code: 'ja', label: '日本語' },
];

const INFO_DETAILS = {
  'Help Center':
    'Need assistance with your CineFlix AI account, personalized recommendations, or playback? Reach out to support@cineflix.ai or check our FAQ above.',
  'Media Center':
    'CineFlix AI surfaces real-time movie and series metadata, trailers, and artwork powered by TMDB.',
  'Investor Relations':
    'CineFlix AI is an independent portfolio streaming & AI recommendation platform built with React, Express, and MongoDB.',
  Jobs:
    'Built by passionate engineers exploring hybrid content-based and collaborative filtering recommendation engines.',
  'Ways to Watch':
    'Stream seamlessly across desktop browsers, tablets, laptops, and mobile phones with responsive adaptive layouts.',
  'Terms of Use':
    'CineFlix AI is a personalized movie recommendation experience for educational and personal entertainment discovery.',
  Privacy:
    'We only store your account profile, watchlist, ratings, and watch history to power your personal recommendations. Never sold to third parties.',
  'Cookie Preferences':
    'Essential HTTP-only cookies are used strictly for secure authentication session refresh.',
  'Legal Notices':
    'Movie and series metadata and images are provided via the TMDB API. This product uses the TMDB API but is not endorsed or certified by TMDB.',
  'Contact Us':
    'Questions or feedback? Contact us at support@cineflix.ai.',
};

export default function Footer() {
  const { isAuthenticated } = useAuthStore();
  const { preferredLanguage, setPreferredLanguage } = useUIStore();
  const [infoModal, setInfoModal] = useState(null);

  const openInfo = (title) => setInfoModal({ title, body: INFO_DETAILS[title] || '' });

  const footerColumns = [
    [
      { label: 'FAQ', to: isAuthenticated ? '/home' : '/', onClick: () => window.scrollTo({ top: 0, behavior: 'smooth' }) },
      { label: 'Investor Relations', action: () => openInfo('Investor Relations') },
      { label: 'Privacy', action: () => openInfo('Privacy') },
      { label: 'Ways to Watch', action: () => openInfo('Ways to Watch') },
    ],
    [
      { label: 'Help Center', action: () => openInfo('Help Center') },
      { label: 'Jobs', action: () => openInfo('Jobs') },
      { label: 'Cookie Preferences', action: () => openInfo('Cookie Preferences') },
      { label: 'Legal Notices', action: () => openInfo('Legal Notices') },
    ],
    [
      { label: 'Account', to: isAuthenticated ? '/profile' : '/login' },
      { label: 'Media Center', action: () => openInfo('Media Center') },
      { label: 'Terms of Use', action: () => openInfo('Terms of Use') },
      { label: 'Contact Us', action: () => openInfo('Contact Us') },
    ],
    [
      { label: 'Movies', to: isAuthenticated ? '/movies' : '/signup' },
      { label: 'TV Shows', to: isAuthenticated ? '/tv-shows' : '/signup' },
      { label: 'My List', to: isAuthenticated ? '/watchlist' : '/login' },
      { label: 'AI Recommendations', to: isAuthenticated ? '/recommendations' : '/signup' },
    ],
  ];

  const linkAnimClass =
    "relative inline-block no-underline text-neutral-400 hover:text-white transition-all duration-300 hover:translate-x-1 pb-0.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#E50914] hover:after:w-full after:transition-all after:duration-300";

  return (
    <footer className="bg-black text-neutral-400 border-t border-white/10 pt-12 pb-14 px-4 sm:px-8 md:px-10">
      <div className="max-w-[1200px] mx-auto">
        <p className="text-sm mb-7">
          Questions?{' '}
          <button
            type="button"
            onClick={() => openInfo('Contact Us')}
            className={`${linkAnimClass} cursor-pointer`}
          >
            Contact us.
          </button>
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-8 mb-8 text-xs sm:text-sm">
          {footerColumns.map((col, colIdx) => (
            <ul key={colIdx} className="space-y-3">
              {col.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link
                      to={item.to}
                      onClick={item.onClick}
                      className={linkAnimClass}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={item.action}
                      className={`${linkAnimClass} text-left cursor-pointer`}
                    >
                      {item.label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ))}
        </div>

        {/* Language Selector */}
        <div className="relative inline-flex items-center mb-6">
          <FiGlobe size={15} className="absolute left-3 text-neutral-300 pointer-events-none" />
          <select
            aria-label="Footer language selector"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
            className="appearance-none bg-[#0f0f0f] border border-white/30 hover:border-white/50 text-white text-xs sm:text-sm rounded px-9 py-1.5 pr-8 outline-none cursor-pointer transition-colors"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code} className="bg-[#141414] text-white">
                {lang.label}
              </option>
            ))}
          </select>
          <FiChevronDown size={14} className="absolute right-2.5 text-neutral-300 pointer-events-none" />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-neutral-500">
          <p className="text-neutral-400 font-medium">CineFlix AI</p>
          <p>© {new Date().getFullYear()} CineFlix AI. Catalog data powered by TMDB.</p>
        </div>
      </div>

      {/* Info Modal */}
      {infoModal && (
        <div
          className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="bg-[#181818] border border-white/15 rounded-xl max-w-md w-full p-6 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold">{infoModal.title}</h3>
              <button
                onClick={() => setInfoModal(null)}
                className="text-neutral-400 hover:text-white p-1 cursor-pointer"
              >
                <FiX size={20} />
              </button>
            </div>
            <p className="text-sm text-neutral-300 leading-relaxed">{infoModal.body}</p>
          </div>
        </div>
      )}
    </footer>
  );
}
