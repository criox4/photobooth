/**
 * Caption styling options for photostrip customization
 *
 * Provides font size, text alignment, rotation/slant, and position options
 * for customizing the caption appearance on photostrips.
 */

/**
 * Font size options with pixel values
 */
export const CAPTION_SIZES = {
  sm: { label: 'Small', value: 12 },
  md: { label: 'Medium', value: 16 },
  lg: { label: 'Large', value: 20 },
  xl: { label: 'Extra Large', value: 24 },
} as const;

export type CaptionSize = keyof typeof CAPTION_SIZES;

/**
 * Text alignment options
 */
export const CAPTION_ALIGNMENTS = ['left', 'center', 'right'] as const;

export type CaptionAlignment = (typeof CAPTION_ALIGNMENTS)[number];

/**
 * Vertical position options for caption placement
 */
export const CAPTION_POSITIONS = ['top', 'bottom'] as const;

export type CaptionPosition = (typeof CAPTION_POSITIONS)[number];

/**
 * Rotation range for caption slant (-15 to +15 degrees)
 */
export const ROTATION_MIN = -15;
export const ROTATION_MAX = 15;
export const ROTATION_DEFAULT = 0;

/**
 * Complete caption style configuration
 */
export interface CaptionStyle {
  /** Font size preset */
  size: CaptionSize;
  /** Text alignment */
  alignment: CaptionAlignment;
  /** Rotation in degrees (-15 to +15) */
  rotation: number;
  /** Vertical position on strip */
  position: CaptionPosition;
}

/**
 * Default caption style
 */
export const DEFAULT_CAPTION_STYLE: CaptionStyle = {
  size: 'md',
  alignment: 'center',
  rotation: 0,
  position: 'bottom',
};

/**
 * Get pixel value for a font size preset
 */
export function getCaptionFontSize(size: CaptionSize): number {
  return CAPTION_SIZES[size].value;
}

/**
 * Get label for a font size preset
 */
export function getCaptionSizeLabel(size: CaptionSize): string {
  return CAPTION_SIZES[size].label;
}
