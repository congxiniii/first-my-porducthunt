import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Product } from "@/types";

async function fetchTopProducts(date: string): Promise<Product[]> {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("launch_date", date)
    .order("votes_count", { ascending: false })
    .order("id", { ascending: false })
    .limit(5);

  if (error) {
    throw new Error(error.message);
  }

  return data as Product[];
}

export function useTopProducts(date: string) {
  return useQuery({
    queryKey: ["topProducts", date],
    queryFn: () => fetchTopProducts(date),
    enabled: !!date,
  });
}
