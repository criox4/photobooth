'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  LightSettings,
  LightPreset,
  DEFAULT_LIGHT_SETTINGS,
  LIGHT_PRESETS,
  buildFilterString,
} from '@/lib/filter-utils';

/**
 * Hook return type for useLightSettings
 */
export interface UseLightSettingsReturn {
  /** Current light settings */
  settings: LightSettings;
  /** Computed CSS filter string from current settings */
  filterString: string;
  /** Set brightness value (0.5-1.5) */
  setBrightness: (value: number) => void;
  /** Set warmth value (-1 to 1) */
  setWarmth: (value: number) => void;
  /** Set tint color (oklch string or null) */
  setTintColor: (color: string | null) => void;
  /** Set tint intensity (0-1) */
  setTintIntensity: (value: number) => void;
  /** Apply a preset's settings */
  applyPreset: (preset: LightPreset) => void;
  /** Reset to default settings */
  reset: () => void;
  /** Available presets */
  presets: LightPreset[];
  /** Whether comparison mode is active (showing original) */
  isComparing: boolean;
  /** Set comparison mode state */
  setIsComparing: (comparing: boolean) => void;
}

/**
 * Hook for managing virtual ring light settings
 *
 * Provides reactive state for light settings with computed CSS filter string
 * that updates automatically when settings change.
 *
 * @returns Light settings state and control functions
 */
export function useLightSettings(): UseLightSettingsReturn {
  const [settings, setSettings] = useState<LightSettings>(DEFAULT_LIGHT_SETTINGS);
  const [isComparing, setIsComparing] = useState(false);

  // Compute filter string from settings (memoized for performance)
  const filterString = useMemo(() => buildFilterString(settings), [settings]);

  // Individual setting updaters
  const setBrightness = useCallback((value: number) => {
    setSettings((prev) => ({ ...prev, brightness: value }));
  }, []);

  const setWarmth = useCallback((value: number) => {
    setSettings((prev) => ({ ...prev, warmth: value }));
  }, []);

  const setTintColor = useCallback((color: string | null) => {
    setSettings((prev) => ({ ...prev, tintColor: color }));
  }, []);

  const setTintIntensity = useCallback((value: number) => {
    setSettings((prev) => ({ ...prev, tintIntensity: value }));
  }, []);

  // Apply a preset's values - only brightness and warmth, preserve ring light settings
  const applyPreset = useCallback((preset: LightPreset) => {
    setSettings((prev) => ({
      ...prev,
      brightness: preset.brightness,
      warmth: preset.warmth,
      // Keep existing tintColor and tintIntensity - ring light is separate
    }));
  }, []);

  // Reset to default settings
  const reset = useCallback(() => {
    setSettings(DEFAULT_LIGHT_SETTINGS);
  }, []);

  return {
    settings,
    filterString,
    setBrightness,
    setWarmth,
    setTintColor,
    setTintIntensity,
    applyPreset,
    reset,
    presets: LIGHT_PRESETS,
    isComparing,
    setIsComparing,
  };
}
