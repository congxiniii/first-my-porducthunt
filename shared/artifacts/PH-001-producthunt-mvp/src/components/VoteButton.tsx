import { useState, useEffect, useCallback, useRef } from "react";
import { useVote, hasVoted } from "@/hooks/useVote";
import { cn } from "@/lib/utils";

interface VoteButtonProps {
  productId: number;
  votesCount: number;
}

export default function VoteButton({ productId, votesCount }: VoteButtonProps) {
  const [voted, setVoted] = useState(false);
  const [localCount, setLocalCount] = useState(votesCount);
  const [debouncing, setDebouncing] = useState(false);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const voteMutation = useVote();

  // Check initial vote status
  useEffect(() => {
    let cancelled = false;
    hasVoted(productId).then((result) => {
      if (!cancelled) setVoted(result);
    });
    return () => {
      cancelled = true;
    };
  }, [productId]);

  // Sync local count when prop changes
  useEffect(() => {
    setLocalCount(votesCount);
  }, [votesCount]);

  const handleVote = useCallback(() => {
    if (debouncing || voted) return;

    // Debounce: 3 seconds
    setDebouncing(true);
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      setDebouncing(false);
    }, 3000);

    // Optimistic update
    setVoted(true);
    setLocalCount((c) => c + 1);

    voteMutation.mutate(productId, {
      onError: () => {
        // Rollback on error
        setVoted(false);
        setLocalCount((c) => c - 1);
      },
    });
  }, [debouncing, voted, productId, voteMutation]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, []);

  return (
    <button
      onClick={handleVote}
      disabled={debouncing}
      className={cn(
        "flex flex-col items-center gap-0.5 rounded-lg border px-3 py-1.5 min-w-[3rem] transition-all",
        voted
          ? "bg-primary/10 border-primary text-primary"
          : "hover:bg-secondary hover:border-foreground/20",
        debouncing && "opacity-50 cursor-not-allowed"
      )}
      title={voted ? "You voted!" : "Upvote this product"}
    >
      <span className="text-lg leading-none">▲</span>
      <span className="text-xs font-semibold tabular-nums">{localCount}</span>
    </button>
  );
}
