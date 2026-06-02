import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { getVisitorId } from "@/lib/visitor";
import type { VoteResponse } from "@/types";

async function castVote(productId: number): Promise<VoteResponse> {
  const visitorId = await getVisitorId();

  // Call the Supabase RPC function for atomic voting
  const { data, error } = await supabase.rpc("vote_for_product", {
    p_product_id: productId,
    p_visitor_id: visitorId,
  });

  if (error) {
    throw new Error(error.message);
  }

  return data as VoteResponse;
}

export function useVote() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (productId: number) => castVote(productId),
    onSuccess: (response, productId) => {
      // Optimistically update the cache
      queryClient.setQueriesData(
        { queryKey: ["products"] },
        (oldData: any) => {
          if (!oldData) return oldData;

          // Handle infinite query data structure
          if (oldData.pages) {
            return {
              ...oldData,
              pages: oldData.pages.map((page: any) => ({
                ...page,
                products: page.products.map((p: any) =>
                  p.id === productId
                    ? { ...p, votes_count: response.new_count }
                    : p
                ),
              })),
            };
          }

          // Handle array (single page)
          if (Array.isArray(oldData)) {
            return oldData.map((p: any) =>
              p.id === productId
                ? { ...p, votes_count: response.new_count }
                : p
            );
          }

          return oldData;
        }
      );

      // Also update individual product cache
      queryClient.setQueryData(["product", productId], (oldData: any) => {
        if (!oldData) return oldData;
        return { ...oldData, votes_count: response.new_count };
      });
    },
  });
}

/**
 * Check whether the current visitor has already voted for a product.
 * Used by VoteButton to show "voted" state on page load, before any interaction.
 */
export async function hasVoted(productId: number): Promise<boolean> {
  const visitorId = await getVisitorId();

  const { data, error } = await supabase
    .from("votes")
    .select("id")
    .eq("product_id", productId)
    .eq("visitor_id", visitorId)
    .maybeSingle();

  if (error) {
    console.error("Error checking vote status:", error.message);
    return false;
  }

  return data !== null;
}
