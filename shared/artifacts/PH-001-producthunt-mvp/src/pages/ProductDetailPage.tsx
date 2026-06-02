import { useParams, Link } from "react-router-dom";
import { useProduct } from "@/hooks/useProduct";
import VoteButton from "@/components/VoteButton";
import { formatDate } from "@/lib/utils";

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const productId = id ? parseInt(id, 10) : undefined;

  const { data: product, isLoading, error } = useProduct(productId);

  // Loading state
  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto animate-pulse">
        <div className="h-8 bg-muted rounded w-2/3 mb-4" />
        <div className="h-5 bg-muted rounded w-1/2 mb-8" />
        <div className="h-32 bg-muted rounded mb-6" />
        <div className="flex gap-4">
          <div className="h-12 w-12 rounded-lg bg-muted" />
          <div className="h-10 w-20 rounded bg-muted" />
        </div>
      </div>
    );
  }

  // Error / not found state
  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-4xl mb-4">🔍</div>
        <h2 className="text-xl font-semibold mb-2">Product not found</h2>
        <p className="text-muted-foreground mb-6">
          {error
            ? error instanceof Error
              ? error.message
              : "Failed to load product"
            : "The product you're looking for doesn't exist or has been removed."}
        </p>
        <Link
          to="/"
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {/* Breadcrumb */}
      <nav className="text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      {/* Product header */}
      <div className="flex items-start gap-6 mb-8">
        {/* Icon */}
        <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-secondary overflow-hidden">
          {product.icon_url ? (
            <img
              src={product.icon_url}
              alt={`${product.name} icon`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-muted-foreground">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <h1 className="text-3xl font-bold mb-1">{product.name}</h1>
          <p className="text-lg text-muted-foreground mb-4">{product.tagline}</p>

          <div className="flex flex-wrap items-center gap-4">
            <VoteButton
              productId={product.id}
              votesCount={product.votes_count}
            />

            {product.website_url && (
              <a
                href={product.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium hover:bg-secondary transition-colors"
              >
                🌐 Visit Website
              </a>
            )}

            <span className="text-sm text-muted-foreground">
              Launched {formatDate(product.launch_date)}
            </span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="prose prose-sm max-w-none">
        <h2 className="text-lg font-semibold mb-3">About</h2>
        <div className="text-muted-foreground leading-relaxed whitespace-pre-line">
          {product.description}
        </div>
      </div>

      {/* Metadata */}
      <div className="mt-8 border-t pt-6">
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-muted-foreground">Launch Date</dt>
            <dd className="font-medium">{formatDate(product.launch_date)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Votes</dt>
            <dd className="font-medium">{product.votes_count}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Website</dt>
            <dd>
              <a
                href={product.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {product.website_url}
              </a>
            </dd>
          </div>
          {product.icon_url && (
            <div>
              <dt className="text-muted-foreground">Icon URL</dt>
              <dd>
                <a
                  href={product.icon_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline truncate block"
                >
                  {product.icon_url}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
    </div>
  );
}
