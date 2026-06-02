export default function ProductCardSkeleton() {
  return (
    <div className="flex items-start gap-4 rounded-lg border bg-card p-4 animate-pulse">
      {/* Icon skeleton */}
      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-muted" />

      {/* Content skeleton */}
      <div className="flex-1 space-y-2">
        <div className="h-5 bg-muted rounded w-1/3" />
        <div className="h-4 bg-muted rounded w-2/3" />
        <div className="h-3 bg-muted rounded w-1/4" />
      </div>

      {/* Vote button skeleton */}
      <div className="flex-shrink-0 w-10 h-10 rounded bg-muted" />
    </div>
  );
}
