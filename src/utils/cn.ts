import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['2xs'] }],
      rounded: [{ rounded: ['control', 'panel'] }],
      shadow: [{ shadow: ['subtle', 'surface', 'popover', 'brand'] }]
    }
  }
});

/**
 * Merge conditional class names and resolve Tailwind CSS v4 utility conflicts
 * (including Vexa custom `@theme inline` font-size, radius, and shadow tokens).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
