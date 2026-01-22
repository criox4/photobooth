/**
 * Light settings types and filter string generation utilities
 *
 * Used by the virtual ring light feature to transform slider values
 * into CSS filter strings for both preview and capture.
 */

/**
 * Light settings that control the virtual ring light effect
 */
export interface LightSettings {
  /** Brightness multiplier: 0.5 (dark) to 1.5 (bright), 1 = normal */
  brightness: number;
  /** Warmth: -1 (cool/blue) to 1 (warm/orange), 0 = neutral */
  warmth: number;
  /** Optional accent tint color (oklch format or null) */
  tintColor: string | null;
  /** Tint intensity: 0 (none) to 1 (full) */
  tintIntensity: number;
}

/**
 * A named preset combining light settings with a display name
 */
export interface LightPreset {
  name: string;
  brightness: number;
  warmth: number;
  tintColor: string | null;
  tintIntensity: number;
  // Image controls (optional - defaults to 100 if not specified)
  contrast?: number;      // 50-150 (100 = default)
  saturation?: number;    // 0-200 (100 = default)
  exposure?: number;      // 50-150 (100 = default)
  // Advanced tone controls (optional - defaults to 0 if not specified)
  shadows?: number;       // -50 to +50 (0 = default)
  highlights?: number;    // -50 to +50 (0 = default)
  blackPoint?: number;    // -50 to +50 (0 = default)
}

/**
 * Default light settings (no adjustment)
 */
export const DEFAULT_LIGHT_SETTINGS: LightSettings = {
  brightness: 1,
  warmth: 0,
  tintColor: null,
  tintIntensity: 0,
};

/**
 * Predefined light presets for quick selection - expanded set
 */
export const LIGHT_PRESETS: LightPreset[] = [
  {
    name: 'Natural',
    brightness: 1,
    warmth: 0,
    tintColor: null,
    tintIntensity: 0,
    // No image controls - clean baseline
  },
  {
    name: 'Warm',
    brightness: 1.05,
    warmth: 0.4,
    tintColor: null,
    tintIntensity: 0,
    contrast: 105,
    saturation: 115,
    exposure: 103,
    shadows: 5,
  },
  {
    name: 'Cool',
    brightness: 1,
    warmth: -0.4,
    tintColor: null,
    tintIntensity: 0,
    contrast: 110,
    saturation: 90,
    exposure: 100,
    highlights: 10,
  },
  {
    name: 'Golden Hour',
    brightness: 1.1,
    warmth: 0.6,
    tintColor: null,
    tintIntensity: 0,
    contrast: 108,
    saturation: 130,
    exposure: 108,
    shadows: -10,
    highlights: 15,
  },
  {
    name: 'Studio',
    brightness: 1.15,
    warmth: 0.1,
    tintColor: null,
    tintIntensity: 0,
    contrast: 115,
    saturation: 105,
    exposure: 110,
    shadows: -15,
    blackPoint: -10,
  },
  {
    name: 'Soft',
    brightness: 0.95,
    warmth: 0.15,
    tintColor: null,
    tintIntensity: 0,
    contrast: 95,
    saturation: 105,
    exposure: 102,
    shadows: 15,
    highlights: -10,
  },
  {
    name: 'Bright',
    brightness: 1.25,
    warmth: 0.1,
    tintColor: null,
    tintIntensity: 0,
    contrast: 105,
    saturation: 120,
    exposure: 115,
    highlights: 20,
  },
  {
    name: 'Moody',
    brightness: 0.85,
    warmth: 0.2,
    tintColor: null,
    tintIntensity: 0,
    contrast: 130,
    saturation: 85,
    exposure: 92,
    shadows: -30,
    blackPoint: -20,
  },
  {
    name: 'Sunset',
    brightness: 1.05,
    warmth: 0.8,
    tintColor: null,
    tintIntensity: 0,
    contrast: 115,
    saturation: 140,
    exposure: 105,
    shadows: -15,
    highlights: 10,
  },
  {
    name: 'Arctic',
    brightness: 1.1,
    warmth: -0.6,
    tintColor: null,
    tintIntensity: 0,
    contrast: 120,
    saturation: 75,
    exposure: 105,
    highlights: 25,
    blackPoint: 10,
  },
];

/**
 * Image controls for basic adjustments (contrast, saturation, exposure)
 */
export interface ImageControls {
  /** Contrast: 50-150 (100 = no change), maps to CSS contrast() */
  contrast: number;
  /** Saturation: 0-200 (100 = no change), maps to CSS saturate() */
  saturation: number;
  /** Exposure: 50-150 (100 = no change), maps to CSS brightness() */
  exposure: number;
}

/**
 * Default image controls (no adjustment)
 */
export const DEFAULT_IMAGE_CONTROLS: ImageControls = {
  contrast: 100,
  saturation: 100,
  exposure: 100,
};

/**
 * Advanced tone controls for professional adjustments
 * CSS filter approximations - not true tonal range targeting
 */
export interface AdvancedToneControls {
  /** Shadows: -50 to +50 (0 = no change), adjusts dark area brightness */
  shadows: number;
  /** Highlights: -50 to +50 (0 = no change), adjusts bright area brightness */
  highlights: number;
  /** Black Point: -50 to +50 (0 = no change), sets darkest tone floor */
  blackPoint: number;
}

export const DEFAULT_ADVANCED_TONE_CONTROLS: AdvancedToneControls = {
  shadows: 0,
  highlights: 0,
  blackPoint: 0,
};

/**
 * Build CSS filter string from advanced tone controls
 * NOTE: These are CSS filter approximations, not true tonal range targeting
 *
 * @param controls - Advanced tone control values
 * @returns CSS filter string or 'none' if all defaults
 */
export function buildAdvancedToneFilterString(controls: AdvancedToneControls): string {
  const filters: string[] = [];

  // Shadows: Lift dark areas (positive) or crush them (negative)
  // Map -50..+50 to brightness adjustment (100 ± 15%)
  if (controls.shadows !== 0) {
    const shadowBrightness = 100 + (controls.shadows * 0.3);
    filters.push(`brightness(${shadowBrightness.toFixed(1)}%)`);
  }

  // Highlights: Recover bright areas (negative) or boost them (positive)
  // Inverse relationship: positive = brighten already-bright areas
  if (controls.highlights !== 0) {
    const highlightBrightness = 100 + (controls.highlights * 0.2);
    filters.push(`brightness(${highlightBrightness.toFixed(1)}%)`);
  }

  // Black Point: Set floor for darkest tones via contrast adjustment
  // Positive = raise floor (less pure black), Negative = lower floor (deeper blacks)
  if (controls.blackPoint !== 0) {
    const blackPointContrast = 100 + (controls.blackPoint * 0.4);
    filters.push(`contrast(${blackPointContrast.toFixed(1)}%)`);
  }

  return filters.length > 0 ? filters.join(' ') : 'none';
}

/**
 * Build a CSS filter string from light settings
 *
 * Filter order matters (per MDN): brightness -> sepia -> saturate -> hue-rotate
 *
 * @param settings - The light settings to convert
 * @returns CSS filter string (e.g., "brightness(110%) sepia(15%) saturate(105%)")
 */
export function buildFilterString(settings: LightSettings): string {
  const filters: string[] = [];

  // Brightness: CSS percentage, 100% = no change
  const brightnessPercent = Math.round(settings.brightness * 100);
  filters.push(`brightness(${brightnessPercent}%)`);

  // Warmth using sepia + saturate + hue-rotate combination
  if (settings.warmth > 0) {
    // Warm: sepia adds yellow-brown cast
    const sepiaPercent = Math.round(settings.warmth * 35);
    const saturatePercent = Math.round(100 + settings.warmth * 15);
    const hueShift = Math.round(settings.warmth * -5); // Slight shift toward orange

    filters.push(`sepia(${sepiaPercent}%)`);
    filters.push(`saturate(${saturatePercent}%)`);
    if (hueShift !== 0) {
      filters.push(`hue-rotate(${hueShift}deg)`);
    }
  } else if (settings.warmth < 0) {
    // Cool: hue-rotate toward blue, reduce saturation
    const coolAmount = Math.abs(settings.warmth);
    const hueShift = Math.round(coolAmount * 20); // Shift toward blue
    const saturatePercent = Math.round(100 - coolAmount * 10);

    filters.push(`hue-rotate(${hueShift}deg)`);
    filters.push(`saturate(${saturatePercent}%)`);
  }

  // Return 'none' if only default brightness (no effective filter)
  if (filters.length === 1 && brightnessPercent === 100) {
    return 'none';
  }

  return filters.join(' ');
}

/**
 * Build a combined CSS filter string from light settings and image controls
 *
 * Filter order (per RESEARCH.md): exposure (brightness) -> contrast -> saturation -> advanced tone -> light settings
 * This order applies fundamental adjustments first, then tonal, then color, then warmth/tint.
 *
 * @param lightSettings - The light settings to apply
 * @param imageControls - The image controls to apply
 * @param advancedToneControls - Optional advanced tone controls to apply
 * @returns Combined CSS filter string or 'none' if all defaults
 */
export function buildCombinedFilterString(
  lightSettings: LightSettings,
  imageControls: ImageControls,
  advancedToneControls?: AdvancedToneControls
): string {
  const filters: string[] = [];

  // Image controls first: exposure -> contrast -> saturation
  // Only add if value differs from default (100)
  if (imageControls.exposure !== 100) {
    filters.push(`brightness(${imageControls.exposure}%)`);
  }

  if (imageControls.contrast !== 100) {
    filters.push(`contrast(${imageControls.contrast}%)`);
  }

  if (imageControls.saturation !== 100) {
    filters.push(`saturate(${imageControls.saturation}%)`);
  }

  // Advanced tone controls (if provided)
  if (advancedToneControls) {
    const toneFilters = buildAdvancedToneFilterString(advancedToneControls);
    if (toneFilters !== 'none') {
      filters.push(toneFilters);
    }
  }

  // Then add light settings filters
  const lightFilters = buildFilterString(lightSettings);
  if (lightFilters !== 'none') {
    filters.push(lightFilters);
  }

  // Return 'none' if no filters applied
  return filters.length === 0 ? 'none' : filters.join(' ');
}
