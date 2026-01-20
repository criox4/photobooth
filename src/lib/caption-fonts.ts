/**
 * Caption font definitions for photostrip customization
 *
 * Includes a mix of aesthetic fonts popular on Instagram:
 * - Default system font (Geist)
 * - Elegant serif (Playfair Display)
 * - Fun retro script (Pacifico)
 * - Bold all-caps (Bebas Neue)
 * - Clean modern sans (Montserrat)
 * - Elegant cursive (Dancing Script)
 * - Bold condensed (Oswald)
 */

export interface CaptionFont {
  /** Unique identifier */
  id: string;
  /** Display name shown in picker */
  name: string;
  /** CSS font-family value */
  fontFamily: string;
  /** CSS variable name for Next.js font */
  cssVariable: string;
}

export const CAPTION_FONTS: CaptionFont[] = [
  {
    id: 'geist',
    name: 'Geist',
    fontFamily: 'var(--font-geist-sans)',
    cssVariable: '--font-geist-sans',
  },
  {
    id: 'playfair',
    name: 'Playfair Display',
    fontFamily: 'var(--font-playfair)',
    cssVariable: '--font-playfair',
  },
  {
    id: 'pacifico',
    name: 'Pacifico',
    fontFamily: 'var(--font-pacifico)',
    cssVariable: '--font-pacifico',
  },
  {
    id: 'bebas',
    name: 'Bebas Neue',
    fontFamily: 'var(--font-bebas)',
    cssVariable: '--font-bebas',
  },
  {
    id: 'montserrat',
    name: 'Montserrat',
    fontFamily: 'var(--font-montserrat)',
    cssVariable: '--font-montserrat',
  },
  {
    id: 'dancing',
    name: 'Dancing Script',
    fontFamily: 'var(--font-dancing)',
    cssVariable: '--font-dancing',
  },
  {
    id: 'oswald',
    name: 'Oswald',
    fontFamily: 'var(--font-oswald)',
    cssVariable: '--font-oswald',
  },
];

export type CaptionFontId = CaptionFont['id'];

/**
 * Get a caption font by ID
 */
export function getCaptionFontById(id: string): CaptionFont | undefined {
  return CAPTION_FONTS.find((font) => font.id === id);
}

/**
 * Get the default caption font
 */
export function getDefaultCaptionFont(): CaptionFont {
  return CAPTION_FONTS[0];
}
