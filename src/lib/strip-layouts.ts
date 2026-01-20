/**
 * Strip Layout Definitions
 *
 * Defines different arrangements for displaying 4 photos in a photostrip.
 * Each layout specifies aspect ratio and how photos are positioned.
 */

export interface StripLayout {
  /** Unique identifier for the layout */
  id: string;
  /** Display name for UI */
  name: string;
  /** Aspect ratio as CSS value (width / height) */
  aspectRatio: string;
  /** Short description of the layout */
  description: string;
}

/**
 * Available strip layouts for 4 photos
 *
 * 1. Classic Strip (6x2): 4 photos stacked vertically, tall and narrow
 * 2. Grid 2x2 (6x4): 4 photos in a square grid
 * 3. Big + 3 Small (6x4): 1 large photo with 3 smaller stacked beside it
 * 4. Side by Side (6x2): 2 columns with 2 photos each
 */
export const STRIP_LAYOUTS: StripLayout[] = [
  {
    id: 'classic',
    name: 'Classic Strip',
    aspectRatio: '1 / 3',
    description: '4 photos stacked vertically',
  },
  {
    id: 'grid',
    name: 'Grid 2x2',
    aspectRatio: '3 / 4',
    description: '2x2 square grid',
  },
  {
    id: 'big-small',
    name: 'Big + Small',
    aspectRatio: '3 / 4',
    description: '1 large + 3 small',
  },
  {
    id: 'side-by-side',
    name: 'Side by Side',
    aspectRatio: '1 / 2',
    description: '2 columns of 2',
  },
] as const;

export type StripLayoutId = typeof STRIP_LAYOUTS[number]['id'];

/**
 * Get a layout by its ID
 */
export function getLayoutById(id: string): StripLayout | undefined {
  return STRIP_LAYOUTS.find(layout => layout.id === id);
}
