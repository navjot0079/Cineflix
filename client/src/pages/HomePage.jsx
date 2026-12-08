import { useFeatured, useWatchlist, usePersonalizedFeed } from '../hooks/useMovies';
import useUIStore from '../store/uiStore';
import HeroSection from '../components/ui/HeroSection';
import MovieRow from '../components/ui/MovieRow';
import { HeroSkeleton, MovieRowSkeleton } from '../components/ui/SkeletonLoader';

export default function HomePage() {
  const { isKidsMode, setKidsMode } = useUIStore();
  const { data: featured, isLoading: featuredLoading } = useFeatured(isKidsMode);
  const { data: feed, isLoading: feedLoading, error: feedError } = usePersonalizedFeed(isKidsMode);
  const { data: watchlist } = useWatchlist();

  const watchlistIds = (watchlist || []).map((m) => m._id || m);

  if (featuredLoading) {
    return (
      <div className="min-h-screen bg-black">
        <HeroSkeleton />
        <div className="pt-8 space-y-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <MovieRowSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black pb-12">
      {/* Kids Mode Indicator Banner */}
      {isKidsMode && (
        <div className="pt-16 px-4 md:px-10 -mb-12 relative z-20">
          <div className="bg-gradient-to-r from-sky-500/20 via-fuchsia-500/20 to-amber-500/20 border border-white/15 rounded-lg px-4 py-2 flex items-center justify-between text-xs sm:text-sm">
            <span className="text-white font-medium">
              Kids & Family Mode is active — showing age-appropriate movies & series.
            </span>
            <button
              onClick={() => setKidsMode(false)}
              className="text-amber-300 hover:text-white font-semibold underline cursor-pointer"
            >
              Exit Kids Mode
            </button>
          </div>
        </div>
      )}

      {/* Cinematic Hero Banner with Autoplaying YouTube Trailer */}
      <HeroSection movies={featured || []} />

      {/* Personalized Movie & Series Carousels */}
      <div className="mt-6 md:mt-8 relative z-10 space-y-1">
        {feedLoading ? (
          Array.from({ length: 5 }).map((_, i) => <MovieRowSkeleton key={i} />)
        ) : feedError ? (
          <div className="px-[4%] py-12 text-center">
            <p className="text-neutral-400 text-sm">
              Unable to load personalized recommendations right now. Please refresh in a moment.
            </p>
          </div>
        ) : (
          <>
            {feed?.recommendedForYou?.length > 0 && (
              <MovieRow
                title="Gems for You"
                movies={feed.recommendedForYou}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.continueWatching?.length > 0 && (
              <MovieRow
                title="Continue Watching"
                movies={feed.continueWatching}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.animeForBeginners?.length > 0 && (
              <MovieRow
                title="Anime for Beginners"
                movies={feed.animeForBeginners}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.criticallyAcclaimedTV?.length > 0 && (
              <MovieRow
                title="Critically Acclaimed Bingeworthy TV Shows"
                movies={feed.criticallyAcclaimedTV}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.trending?.length > 0 && (
              <MovieRow
                title="Trending Now"
                movies={feed.trending}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.popularMovies?.length > 0 && (
              <MovieRow
                title="Popular Movies"
                movies={feed.popularMovies}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.top10India?.length > 0 && (
              <MovieRow
                title="Top 10 in India"
                movies={feed.top10India}
                watchlistIds={watchlistIds}
                variant="portrait"
                showRank
              />
            )}

            {feed?.becauseYouWatched?.movies?.length > 0 && (
              <MovieRow
                title={`Because You Watched ${feed.becauseYouWatched.sourceTitle}`}
                movies={feed.becauseYouWatched.movies}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.recentlyAdded?.length > 0 && (
              <MovieRow
                title="Recently Added"
                movies={feed.recentlyAdded}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.myList?.length > 0 && (
              <MovieRow
                title="My List"
                movies={feed.myList}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}

            {feed?.usersAlsoLiked?.length > 0 && (
              <MovieRow
                title="People With Similar Taste Also Liked"
                movies={feed.usersAlsoLiked}
                watchlistIds={watchlistIds}
                variant="landscape"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
