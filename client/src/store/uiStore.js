import { create } from 'zustand';

const savedLang = typeof window !== 'undefined' ? localStorage.getItem('cineflix_lang') || 'en' : 'en';

const useUIStore = create((set) => ({
  isSearchOpen: false,
  isMobileMenuOpen: false,
  selectedGenre: null,
  isTrailerOpen: false,
  trailerUrl: '',
  isKidsMode: false,
  preferredLanguage: savedLang,
  detailsModalMovie: null,

  toggleSearch: () => set((state) => ({ isSearchOpen: !state.isSearchOpen })),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),

  toggleMobileMenu: () => set((state) => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  setSelectedGenre: (genre) => set({ selectedGenre: genre }),

  openTrailer: (url) => set({ isTrailerOpen: true, trailerUrl: url }),
  closeTrailer: () => set({ isTrailerOpen: false, trailerUrl: '' }),

  toggleKidsMode: () => set((state) => ({ isKidsMode: !state.isKidsMode })),
  setKidsMode: (val) => set({ isKidsMode: Boolean(val) }),

  setPreferredLanguage: (lang) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('cineflix_lang', lang);
    }
    set({ preferredLanguage: lang });
  },

  openDetailsModal: (movie) => set({ detailsModalMovie: movie }),
  closeDetailsModal: () => set({ detailsModalMovie: null }),
}));

export default useUIStore;
