import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merge Tailwind CSS classes with proper override handling
 * @param {...any} inputs - Classes to merge
 * @returns {string} Merged class string
 */
export const cn = (...inputs) => {
  return twMerge(clsx(inputs));
};
