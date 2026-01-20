/**
 * Strip background definitions for photostrip editor
 *
 * Backgrounds are organized into categories:
 * - simple: Classic solid colors (neutral and pastels)
 * - playful: Bright, fun colors for vibrant photostrips
 */

export type BackgroundCategory = 'simple' | 'playful';

export interface StripBackground {
  id: string;
  name: string;
  value: string; // CSS color (solid colors for canvas compatibility)
  category: BackgroundCategory;
}

export const STRIP_BACKGROUNDS: StripBackground[] = [
  // Simple backgrounds (neutral and soft pastels)
  { id: 'white', name: 'White', value: '#FFFFFF', category: 'simple' },
  { id: 'cream', name: 'Cream', value: '#FFF8E7', category: 'simple' },
  { id: 'soft-gray', name: 'Soft Gray', value: '#F5F5F5', category: 'simple' },
  { id: 'blush', name: 'Blush Pink', value: '#FFE4EC', category: 'simple' },
  { id: 'sage', name: 'Sage Green', value: '#E8F5E9', category: 'simple' },
  { id: 'lavender', name: 'Lavender', value: '#F3E5F5', category: 'simple' },
  { id: 'sky-blue', name: 'Sky Blue', value: '#E3F2FD', category: 'simple' },
  { id: 'peach', name: 'Peach', value: '#FFECD2', category: 'simple' },

  // Playful backgrounds (bright, fun colors)
  { id: 'hot-pink', name: 'Hot Pink', value: '#FF69B4', category: 'playful' },
  { id: 'coral', name: 'Coral', value: '#FF7F7F', category: 'playful' },
  { id: 'sunshine', name: 'Sunshine', value: '#FFD93D', category: 'playful' },
  { id: 'mint', name: 'Mint', value: '#98FB98', category: 'playful' },
  { id: 'aqua', name: 'Aqua', value: '#7FDBFF', category: 'playful' },
  { id: 'periwinkle', name: 'Periwinkle', value: '#CCCCFF', category: 'playful' },
  { id: 'candy-purple', name: 'Candy Purple', value: '#DDA0DD', category: 'playful' },
  { id: 'tangerine', name: 'Tangerine', value: '#FFA07A', category: 'playful' },
];

/**
 * Get a background by its ID
 */
export function getBackgroundById(id: string): StripBackground | undefined {
  return STRIP_BACKGROUNDS.find((bg) => bg.id === id);
}

/**
 * Get all backgrounds in a specific category
 */
export function getBackgroundsByCategory(category: BackgroundCategory): StripBackground[] {
  return STRIP_BACKGROUNDS.filter((bg) => bg.category === category);
}

/**
 * Category metadata for UI tabs
 */
export const BACKGROUND_CATEGORIES: { id: BackgroundCategory; label: string }[] = [
  { id: 'simple', label: 'Simple' },
  { id: 'playful', label: 'Playful' },
];
