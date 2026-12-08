import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import api from '../api/axios';

// ========= MOVIE QUERIES =========

export function useMovies(params = {}) {
  return useQuery({
    queryKey: ['movies', params],
    queryFn: async () => {
      const { data } = await api.get('/movies', { params });
      return data;
    },
  });
}

export function useMovie(id) {
  return useQuery({
    queryKey: ['movie', id],
    queryFn: async () => {
      const { data } = await api.get(`/movies/${id}`);
      return data.movie;
    },
    enabled: !!id,
  });
}

export function useTrending(limit = 15) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: async () => {
      const { data } = await api.get('/movies/trending', { params: { limit } });
      return data.movies;
    },
  });
}

export function useTopRated(limit = 15) {
  return useQuery({
    queryKey: ['topRated', limit],
    queryFn: async () => {
      const { data } = await api.get('/movies/top-rated', { params: { limit } });
      return data.movies;
    },
  });
}

export function useFeatured(kidsMode = false) {
  return useQuery({
    queryKey: ['featured', kidsMode],
    queryFn: async () => {
      const { data } = await api.get('/movies/featured', {
        params: kidsMode ? { kids: true } : {},
      });
      return data.movies;
    },
  });
}

export function useLandingData() {
  return useQuery({
    queryKey: ['landingData'],
    queryFn: async () => {
      const { data } = await api.get('/movies/landing');
      return data;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useGenreMovies(genre, limit = 15) {
  return useQuery({
    queryKey: ['genre', genre, limit],
    queryFn: async () => {
      const { data } = await api.get(`/movies/genre/${genre}`, { params: { limit } });
      return data.movies;
    },
    enabled: !!genre,
  });
}

export function useSearchMovies(query) {
  return useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      const { data } = await api.get('/movies/search', { params: { q: query } });
      return data.movies;
    },
    enabled: !!query && query.length >= 2,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: async () => {
      const { data } = await api.get('/movies/genres/list');
      return data.genres;
    },
    staleTime: 5 * 60 * 1000,
  });
}

export function useInfiniteMovies(params = {}) {
  return useInfiniteQuery({
    queryKey: ['infiniteMovies', params],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await api.get('/movies', { params: { ...params, page: pageParam } });
      return data;
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.page < lastPage.pagination.pages) {
        return lastPage.pagination.page + 1;
      }
      return undefined;
    },
    initialPageParam: 1,
  });
}

// ========= RECOMMENDATION QUERIES =========

export function usePersonalizedFeed(kidsMode = false) {
  return useQuery({
    queryKey: ['personalizedFeed', kidsMode],
    queryFn: async () => {
      const { data } = await api.get('/recommendations/feed', {
        params: kidsMode ? { kids: true } : {},
      });
      return data;
    },
    staleTime: 3 * 60 * 1000,
  });
}

export function useSimilarMovies(movieId) {
  return useQuery({
    queryKey: ['similar', movieId],
    queryFn: async () => {
      const { data } = await api.get(`/recommendations/similar/${movieId}`);
      return data.movies;
    },
    enabled: !!movieId,
  });
}

export function useRecommendations(limit = 30) {
  return useQuery({
    queryKey: ['recommendations', limit],
    queryFn: async () => {
      const { data } = await api.get('/recommendations', { params: { limit } });
      return data.recommendations;
    },
  });
}

// ========= REVIEW QUERIES =========

export function useReviews(movieId) {
  return useQuery({
    queryKey: ['reviews', movieId],
    queryFn: async () => {
      const { data } = await api.get(`/reviews/${movieId}`);
      return data;
    },
    enabled: !!movieId,
  });
}

export function useCreateReview() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ movieId, rating, review }) => {
      const { data } = await api.post(`/reviews/${movieId}`, { rating, review });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['reviews', variables.movieId] });
    },
  });
}

// ========= USER MUTATIONS =========

export function useAddToWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (movieId) => {
      const { data } = await api.post(`/users/watchlist/${movieId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (movieId) => {
      const { data } = await api.delete(`/users/watchlist/${movieId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });
}

export function useWatchlist() {
  return useQuery({
    queryKey: ['watchlist'],
    queryFn: async () => {
      const { data } = await api.get('/users/watchlist');
      return data.watchlist;
    },
  });
}

export function useWatchHistory() {
  return useQuery({
    queryKey: ['watchHistory'],
    queryFn: async () => {
      const { data } = await api.get('/users/history');
      return data.watchHistory;
    },
  });
}

export function useAddToHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ movieId, progress }) => {
      const { data } = await api.post(`/users/history/${movieId}`, { progress });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchHistory'] });
    },
  });
}

export function useRateMovie() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ movieId, rating }) => {
      const { data } = await api.post(`/users/rate/${movieId}`, { rating });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['personalizedFeed'] });
    },
  });
}

