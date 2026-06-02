import { useInfiniteQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/types";

const PAGE_SIZE = 20;

interface Cursor {
  votesCount: number;
  id: number;
}

interface ProductsResponse {
  products: Product[];
  nextCursor: Cursor | null;
}

async function fetchProducts({
  date,
  cursor,
}: {
  date: string;
  cursor: Cursor | null;
}): Promise<ProductsResponse> {
  // Use cursor-based pagination with the composite index
  // Products are sorted by votes_count DESC, then id DESC as tiebreaker
  let query = supabase
    .from("products")
    .select("*")
    .eq("launch_date", date)
    .order("votes_count", { ascending: false })
    .order("id", { ascending: false })
    .limit(PAGE_SIZE + 1); // Fetch one extra to determine if there's a next page

  // If we have a cursor, add constraint to skip already-fetched items
  // Uses a composite cursor: first by votes_count (lt), then by id (lt) as tiebreaker
  if (cursor !== null) {
    query = query.or(
      `votes_count.lt.${cursor.votesCount},` +
      `and(votes_count.eq.${cursor.votesCount},id.lt.${cursor.id})`
    );
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  const products = data as Product[];
  const hasMore = products.length > PAGE_SIZE;
  const result = hasMore ? products.slice(0, PAGE_SIZE) : products;
  const lastItem = result[result.length - 1];
  const nextCursor = hasMore && lastItem
    ? { votesCount: lastItem.votes_count, id: lastItem.id }
    : null;

  return { products: result, nextCursor };
}

export function useProducts(date: string) {
  return useInfiniteQuery({
    queryKey: ["products", date],
    queryFn: ({ pageParam }) =>
      fetchProducts({ date, cursor: pageParam as Cursor | null }),
    initialPageParam: null as Cursor | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !!date,
  });
}
