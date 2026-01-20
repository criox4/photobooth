// Import polyfill for Safari canvas filter support
import 'context-filter-polyfill';

/**
 * Photo filter preset definition
 *
 * Used by the photostrip editor to apply visual filters to captured photos.
 * CSS filter strings work in both CSS (style.filter) and Canvas (ctx.filter).
 */
export interface PhotoFilterPreset {
  /** Unique identifier for the preset */
  id: string;
  /** Display name shown in UI */
  name: string;
  /** CSS filter string value (e.g., 'grayscale(100%)') */
  cssFilter: string;
}

/**
 * Available photo filter presets
 *
 * These are applied uniformly to all 4 photos in the strip.
 * Filter order matters: sepia before grayscale to preserve tones.
 */
export const PHOTO_FILTER_PRESETS: PhotoFilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    cssFilter: 'none',
  },
  {
    id: 'bw',
    name: 'B&W',
    cssFilter: 'grayscale(100%)',
  },
  {
    id: 'sepia',
    name: 'Sepia',
    cssFilter: 'sepia(100%) saturate(80%)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    cssFilter: 'sepia(40%) contrast(110%) brightness(90%) saturate(85%)',
  },
];

/**
 * Apply a CSS filter to an image and return the filtered result
 *
 * Uses Canvas 2D context filter property with polyfill for Safari support.
 *
 * @param imageDataUrl - Base64 data URL of the source image
 * @param cssFilter - CSS filter string to apply (e.g., 'grayscale(100%)')
 * @returns Promise resolving to filtered image as base64 data URL
 */
export function applyFilterToImage(
  imageDataUrl: string,
  cssFilter: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Apply CSS-compatible filter (polyfill handles Safari)
      ctx.filter = cssFilter;
      ctx.drawImage(img, 0, 0);

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.src = imageDataUrl;
  });
}
