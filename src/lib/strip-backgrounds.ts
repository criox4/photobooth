/**
 * Strip background definitions for photostrip editor
 *
 * Backgrounds are organized into categories:
 * - simple: Solid pastel colors from design system
 * - space: Gradient backgrounds with cosmic themes
 */

export type BackgroundCategory = 'simple' | 'space';

export interface StripBackground {
  id: string;
  name: string;
  value: string; // CSS color or gradient
  category: BackgroundCategory;
}

export const STRIP_BACKGROUNDS: StripBackground[] = [
  // Simple backgrounds (solid colors from design system)
  { id: 'cream', name: 'Cream', value: 'oklch(0.97 0.01 85)', category: 'simple' },
  { id: 'blush', name: 'Blush Pink', value: 'oklch(0.95 0.02 350)', category: 'simple' },
  { id: 'sage', name: 'Sage Green', value: 'oklch(0.95 0.02 140)', category: 'simple' },
  { id: 'lavender', name: 'Lavender', value: 'oklch(0.95 0.02 290)', category: 'simple' },
  { id: 'white', name: 'White', value: 'oklch(0.99 0.005 0)', category: 'simple' },
  { id: 'black', name: 'Black', value: 'oklch(0.1 0.02 280)', category: 'simple' },

  // Space backgrounds (gradients with cosmic themes)
  { id: 'deep-space', name: 'Deep Space', value: 'oklch(0.08 0.02 280)', category: 'space' },
  {
    id: 'nebula-purple',
    name: 'Nebula Purple',
    value: 'linear-gradient(135deg, oklch(0.15 0.05 280) 0%, oklch(0.22 0.1 320) 100%)',
    category: 'space',
  },
  {
    id: 'cosmic-pink',
    name: 'Cosmic Pink',
    value: 'linear-gradient(180deg, oklch(0.12 0.03 280) 0%, oklch(0.25 0.15 350) 100%)',
    category: 'space',
  },
  {
    id: 'aurora-cyan',
    name: 'Aurora Cyan',
    value: 'linear-gradient(135deg, oklch(0.1 0.02 280) 0%, oklch(0.3 0.12 195) 100%)',
    category: 'space',
  },
  {
    id: 'sunset-glow',
    name: 'Sunset Glow',
    value:
      'linear-gradient(180deg, oklch(0.15 0.04 280) 0%, oklch(0.4 0.18 50) 50%, oklch(0.35 0.2 350) 100%)',
    category: 'space',
  },
  {
    id: 'neon-night',
    name: 'Neon Night',
    value:
      'linear-gradient(135deg, oklch(0.08 0.02 280) 0%, oklch(0.2 0.15 350) 50%, oklch(0.25 0.12 195) 100%)',
    category: 'space',
  },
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
  { id: 'space', label: 'Space' },
];
