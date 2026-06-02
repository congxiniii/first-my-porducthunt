import { useTopProducts } from "@/hooks/useTopProducts";
import ProductCard from "@/components/ProductCard";

interface TopProductsProps {
  date: string;
}

export default function TopProducts({ date }: TopProductsProps) {
  const { data: products, isLoading, error } = useTopProducts(date);

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="font-semibold text-lg">🏆 Top 5 Today</h2>
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-20 rounded-lg bg-muted animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (error || !products || products.length === 0) {
    return null; // Don't show sidebar if no data
  }

  return (
    <div className="space-y-3">
      <h2 className="font-semibold text-lg">🏆 Top 5 Today</h2>
      <div className="space-y-2">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            rank={index + 1}
          />
        ))}
      </div>
    </div>
  );
}
