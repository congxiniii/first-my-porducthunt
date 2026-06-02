export interface Product {
  id: number;
  name: string;
  tagline: string;
  description: string;
  website_url: string;
  icon_url: string | null;
  launch_date: string;
  votes_count: number;
  created_at: string;
}

export interface ProductForm {
  name: string;
  tagline: string;
  description: string;
  website_url: string;
  icon_url: string;
  launch_date: string;
}

export interface VoteResponse {
  success: boolean;
  new_count: number;
  reason?: string;
}

export interface DateNavigation {
  date: string; // YYYY-MM-DD
  isToday: boolean;
}
