export function MovieCardSkeleton() {
  return (
    <div className="w-[210px] sm:w-[240px] md:w-[265px] lg:w-[285px] flex-shrink-0">
      <div className="aspect-video skeleton rounded-lg" />
    </div>
  );
}

export function MovieRowSkeleton({ count = 6 }) {
  return (
    <div className="mb-8">
      <div className="skeleton h-6 w-48 mb-3 mx-[4%] rounded" />
      <div className="flex gap-3 px-[4%] overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <MovieCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="pt-16 md:pt-[72px] px-3 sm:px-6 md:px-8">
      <div className="relative h-[56vh] md:h-[62vh] min-h-[420px] w-full rounded-xl overflow-hidden">
        <div className="skeleton w-full h-full" />
        <div className="absolute bottom-8 left-8 space-y-4">
          <div className="skeleton h-12 w-72 rounded" />
          <div className="skeleton h-4 w-56 rounded" />
          <div className="flex gap-3">
            <div className="skeleton h-10 w-28 rounded-md" />
            <div className="skeleton h-10 w-36 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function MovieGridSkeleton({ count = 12 }) {
  return (
    <div className="movie-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="aspect-[2/3] skeleton rounded-md" />
      ))}
    </div>
  );
}

export function DetailsSkeleton() {
  return (
    <div className="pt-20">
      <div className="skeleton h-[60vh] w-full" />
      <div className="px-4 md:px-12 -mt-32 relative z-10 space-y-4">
        <div className="skeleton h-10 w-80 rounded" />
        <div className="skeleton h-4 w-48 rounded" />
        <div className="skeleton h-24 w-full max-w-2xl rounded" />
      </div>
    </div>
  );
}
