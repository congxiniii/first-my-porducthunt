import { Link } from "react-router-dom";
import { formatDate } from "@/lib/utils";

interface EmptyStateProps {
  date: string;
}

export default function EmptyState({ date }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div className="text-5xl mb-4">📭</div>
      <h2 className="text-xl font-semibold mb-2">
        No products for {formatDate(date)}
      </h2>
      <p className="text-muted-foreground mb-6 max-w-md">
        There are no products launched on this day yet. Be the first to submit
        one!
      </p>
      <Link
        to="/submit"
        className="inline-flex items-center justify-center rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
      >
        Submit a Product
      </Link>
    </div>
  );
}
