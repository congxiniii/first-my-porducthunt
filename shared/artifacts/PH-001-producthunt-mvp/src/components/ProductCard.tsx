import { Link } from "react-router-dom";
import VoteButton from "@/components/VoteButton";
import { safeGetHostname } from "@/lib/utils";
import type { Product } from "@/types";

interface ProductCardProps {
  product: Product;
  rank?: number;
}

export default function ProductCard({ product, rank }: ProductCardProps) {
  return (
    <div className="group flex items-start gap-4 rounded-lg border bg-card p-4 transition-all hover:shadow-md animate-fade-in">
      {/* Rank badge (for sidebar top 5) */}
      {rank !== undefined && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm">
          {rank}
        </div>
      )}

      {/* Icon */}
      <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-secondary overflow-hidden">
        {product.icon_url ? (
          <img
            src={product.icon_url}
            alt={`${product.name} icon`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-lg font-bold text-muted-foreground">
            {product.name.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <Link
          to={`/product/${product.id}`}
          className="hover:underline underline-offset-2"
        >
          <h3 className="font-semibold text-foreground truncate">
            {product.name}
          </h3>
        </Link>
        <p className="text-sm text-muted-foreground line-clamp-1 mt-0.5">
          {product.tagline}
        </p>
        <div className="flex items-center gap-3 mt-2">
          {product.website_url && (
            <a
              href={product.website_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs text-muted-foreground hover:text-primary transition-colors"
            >
              {safeGetHostname(product.website_url)}
            </a>
          )}
        </div>
      </div>

      {/* Vote button */}
      <div className="flex-shrink-0">
        <VoteButton productId={product.id} votesCount={product.votes_count} />
      </div>
    </div>
  );
}
