import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Utility function for conditionally combining class names.
 * Uses clsx for logic + tailwind-merge to handle conflicting Tailwind classes.
 */
export function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}
