import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlay, FiPlus, FiCheck, FiStar, FiClock, FiCalendar, FiFilm } from 'react-icons/fi';
import { useMovie, useSimilarMovies, useReviews, useCreateReview, useAddToWatchlist, useRemoveFromWatchlist } from '../hooks/useMovies';
import useAuthStore from '../store/authStore';
import useUIStore from '../store/uiStore';
import MovieRow from '../components/ui/MovieRow';
import { DetailsSkeleton } from '../components/ui/SkeletonLoader';
import toast from 'react-hot-toast';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuthStore();
  const { openTrailer } = useUIStore();
  const { data: movie, isLoading } = useMovie(id);
  const { data: similar } = useSimilarMovies(id);
  const { data: reviewsData } = useReviews(id);
  const createReview = useCreateReview();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();

  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(7);
  const [inWatchlist, setInWatchlist] = useState(false);

  if (isLoading) return <DetailsSkeleton />;
  if (!movie) return <div className="min-h-screen flex items-center justify-center text-text-secondary">Movie not found</div>;

  const year = movie.releaseDate ? new Date(movie.releaseDate).getFullYear() : '';
  const hours = Math.floor((movie.runtime || 0) / 60);
  const mins = (movie.runtime || 0) % 60;

  const handleWatchlistToggle = async () => {
    if (!isAuthenticated) return toast.error('Please sign in');
    try {
      if (inWatchlist) {
        await removeFromWatchlist.mutateAsync(movie._id);
        setInWatchlist(false);
        toast.success('Removed from watchlist');
      } else {
        await addToWatchlist.mutateAsync(movie._id);
        setInWatchlist(true);
        toast.success('Added to watchlist');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please sign in');
    try {
      await createReview.mutateAsync({ movieId: movie._id, rating: reviewRating, review: reviewText });
      setReviewText('');
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to submit review');
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* Backdrop */}
      <div className="relative h-[60vh] md:h-[70vh]">
        <img
          src={movie.backdrop || movie.poster}
          alt={movie.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 hero-gradient" />
        <div className="absolute inset-0 hero-gradient-left" />
      </div>

      {/* Content */}
      <div className="relative z-10 -mt-48 px-4 md:px-12 pb-10">
        <div className="flex flex-col md:flex-row gap-8 max-w-7xl mx-auto">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-shrink-0 hidden md:block"
          >
            <img
              src={movie.poster || movie.backdrop}
              alt={movie.title}
              className="w-64 rounded-lg shadow-2xl"
            />
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex-1"
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-xs font-bold tracking-wider text-primary uppercase">
                {movie.type === 'tv' ? 'TV Series' : 'Movie'}
              </span>
              <span className="rating-badge text-base">
                <FiStar /> {movie.rating?.toFixed(1)}
              </span>
              <span className="text-success font-semibold text-sm">
                {Math.round((movie.rating / 10) * 100)}% Match
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-black text-white mb-4">{movie.title}</h1>

            <div className="flex flex-wrap items-center gap-4 text-sm text-text-secondary mb-5">
              <span className="flex items-center gap-1"><FiCalendar size={14} /> {year}</span>
              <span className="flex items-center gap-1">
                <FiClock size={14} />
                {movie.type === 'tv' ? `${movie.seasons} Season(s)` : `${hours}h ${mins}m`}
              </span>
              <span className="flex items-center gap-1"><FiFilm size={14} /> {movie.language}</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {movie.genres?.map((genre) => (
                <span key={genre} className="genre-pill">{genre}</span>
              ))}
            </div>

            <p className="text-text-secondary text-base leading-relaxed mb-6 max-w-2xl">
              {movie.description}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 mb-8">
              {movie.trailerUrl && (
                <button onClick={() => openTrailer(movie.trailerUrl)} className="btn-primary py-3 px-8">
                  <FiPlay size={18} /> Watch Trailer
                </button>
              )}
              <button onClick={handleWatchlistToggle} className="btn-secondary py-3 px-6">
                {inWatchlist ? <><FiCheck size={18} /> In Watchlist</> : <><FiPlus size={18} /> Add to Watchlist</>}
              </button>
            </div>

            {/* Cast & Director */}
            {movie.director && (
              <p className="text-sm text-text-secondary mb-2">
                <span className="text-text-muted">Director:</span> <span className="text-white">{movie.director}</span>
              </p>
            )}
            {movie.cast?.length > 0 && (
              <p className="text-sm text-text-secondary mb-6">
                <span className="text-text-muted">Cast:</span>{' '}
                <span className="text-white">{movie.cast.map((c) => c.name).join(', ')}</span>
              </p>
            )}
          </motion.div>
        </div>

        {/* Reviews Section */}
        <div className="max-w-7xl mx-auto mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">Reviews</h2>

          {/* Write Review */}
          {isAuthenticated && (
            <form onSubmit={handleReviewSubmit} className="glass rounded-xl p-6 mb-8">
              <div className="flex items-center gap-4 mb-4">
                <label className="text-sm text-text-secondary">Your Rating:</label>
                <div className="flex items-center gap-1">
                  {[...Array(10)].map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setReviewRating(i + 1)}
                      className={`w-8 h-8 rounded text-sm font-bold transition-all ${
                        i + 1 <= reviewRating ? 'bg-primary text-white' : 'bg-bg-tertiary text-text-muted hover:bg-bg-hover'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Write your review..."
                className="input-field min-h-[80px] resize-none mb-4"
              />
              <button type="submit" className="btn-primary py-2 px-6" disabled={createReview.isPending}>
                {createReview.isPending ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          )}

          {/* Reviews List */}
          <div className="space-y-4">
            {reviewsData?.reviews?.length === 0 && (
              <p className="text-text-muted text-center py-8">No reviews yet. Be the first!</p>
            )}
            {reviewsData?.reviews?.map((review) => (
              <motion.div
                key={review._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass rounded-lg p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={review.user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${review.user?.name}`}
                      alt={review.user?.name}
                      className="w-8 h-8 rounded-full bg-bg-tertiary"
                    />
                    <span className="text-sm font-medium text-white">{review.user?.name}</span>
                  </div>
                  <span className="rating-badge">
                    <FiStar size={12} /> {review.rating}/10
                  </span>
                </div>
                <p className="text-sm text-text-secondary leading-relaxed">{review.review}</p>
                <p className="text-xs text-text-muted mt-2">
                  {new Date(review.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Similar Movies */}
        {similar?.length > 0 && (
          <div className="mt-12">
            <MovieRow title="Similar Movies" movies={similar} />
          </div>
        )}
      </div>
    </div>
  );
}
