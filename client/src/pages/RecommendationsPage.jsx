import { motion } from 'framer-motion';
import { FiZap } from 'react-icons/fi';
import { useRecommendations } from '../hooks/useMovies';
import MovieCard from '../components/ui/MovieCard';
import { MovieGridSkeleton } from '../components/ui/SkeletonLoader';

export default function RecommendationsPage() {
  const { data: recommendations, isLoading } = useRecommendations(40);

  return (
    <div className="min-h-screen bg-bg-primary pt-20 pb-10 px-4 md:px-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 mb-2">
          <FiZap className="text-primary" size={28} />
          <h1 className="text-3xl md:text-4xl font-bold text-white">Your Recommendations</h1>
        </div>
        <p className="text-text-secondary mb-8">
          Personalized picks based on your viewing history, ratings, and preferences
        </p>

        {isLoading ? (
          <MovieGridSkeleton count={20} />
        ) : recommendations?.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-text-secondary text-lg mb-2">No recommendations yet</p>
            <p className="text-text-muted text-sm">Watch and rate some movies to get personalized recommendations</p>
          </div>
        ) : (
          <div className="movie-grid">
            {recommendations.map((rec, index) => {
              const movie = rec._id ? rec : { ...rec, _id: rec._id || index };
              return (
                <motion.div
                  key={movie._id || index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <MovieCard movie={movie} />
                  {rec.reasons && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {rec.reasons.genreMatch && <span className="text-[10px] text-success">Genre Match</span>}
                      {rec.reasons.trending && <span className="text-[10px] text-warning">Trending</span>}
                      {rec.reasons.similarToWatched && <span className="text-[10px] text-blue-400">Similar</span>}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
