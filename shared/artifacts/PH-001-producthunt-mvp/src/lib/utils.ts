import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind CSS classes with priority support.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format a YYYY-MM-DD date string to a human-readable format.
 * Example: "2026-06-02" → "Jun 2, 2026"
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

/**
 * Check if a date string represents today.
 */
export function isToday(dateStr: string): boolean {
  const today = new Date();
  const date = new Date(dateStr + "T00:00:00");
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
}

/**
 * Get today's date as YYYY-MM-DD.
 */
export function getToday(): string {
  const today = new Date();
  return today.toISOString().slice(0, 10);
}

/**
 * Safely extract hostname from a URL string.
 * Returns the raw url if parsing fails.
 */
export function safeGetHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/**
 * Navigate a date string by `delta` days.
 */
export function shiftDate(dateStr: string, delta: number): string {
  const date = new Date(dateStr + "T00:00:00");
  date.setDate(date.getDate() + delta);
  return date.toISOString().slice(0, 10);
}
