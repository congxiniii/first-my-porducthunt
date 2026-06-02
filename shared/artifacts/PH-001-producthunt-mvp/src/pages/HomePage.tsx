import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { useProducts } from "@/hooks/useProducts";
import DateNavigator from "@/components/DateNavigator";
import ProductCard from "@/components/ProductCard";
import ProductCardSkeleton from "@/components/ProductCardSkeleton";
import TopProducts from "@/components/TopProducts";
import EmptyState from "@/components/EmptyState";
import { getToday } from "@/lib/utils";

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const date = searchParams.get("date") || getToday();
  const [showSkeleton, setShowSkeleton] = useState(true);

  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error,
  } = useProducts(date);

  // Intersection Observer for infinite scroll
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(handleObserver, {
      rootMargin: "200px",
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [handleObserver]);

  // Show skeleton briefly on first load
  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => setShowSkeleton(false), 200);
      return () => clearTimeout(timer);
    }
    setShowSkeleton(true);
  }, [isLoading]);

  const handleDateChange = (newDate: string) => {
    setSearchParams(newDate !== getToday() ? { date: newDate } : {});
  };

  const allProducts = data?.pages.flatMap((page) => page.products) ?? [];

  return (
    <div className="flex gap-8">
      {/* Main content */}
      <div className="flex-1 min-w-0">
        <DateNavigator date={date} onDateChange={handleDateChange} />

        {/* Loading state */}
        {isLoading && (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-lg font-semibold mb-2">Failed to load products</h2>
            <p className="text-muted-foreground text-sm">
              {error instanceof Error ? error.message : "An unexpected error occurred"}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !error && allProducts.length === 0 && (
          <EmptyState date={date} />
        )}

        {/* Product list */}
        {!showSkeleton && !error && allProducts.length > 0 && (
          <div className="space-y-3">
            {allProducts.map((product, index) => (
              <div
                key={product.id}
                className="animate-slide-up"
                style={{ animationDelay: `${Math.min(index * 30, 300)}ms` }}
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}

        {/* Infinite scroll trigger */}
        <div ref={loadMoreRef} className="py-4">
          {isFetchingNextPage && (
            <div className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <ProductCardSkeleton key={`more-${i}`} />
              ))}
            </div>
          )}
          {!hasNextPage && allProducts.length > 0 && !isLoading && (
            <p className="text-center text-sm text-muted-foreground py-4">
              You've reached the end
            </p>
          )}
        </div>
      </div>

      {/* Sidebar — Top 5 */}
      <aside className="hidden lg:block w-80 flex-shrink-0">
        <div className="sticky top-20">
          <TopProducts date={date} />
        </div>
      </aside>
    </div>
  );
}
