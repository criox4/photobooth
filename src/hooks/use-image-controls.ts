'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  ImageControls,
  DEFAULT_IMAGE_CONTROLS,
} from '@/lib/filter-utils';

/**
 * Hook return type for useImageControls
 */
export interface UseImageControlsReturn {
  /** Current image control settings */
  controls: ImageControls;
  /** Set contrast value (50-150) */
  setContrast: (value: number) => void;
  /** Set saturation value (0-200) */
  setSaturation: (value: number) => void;
  /** Set exposure value (50-150) */
  setExposure: (value: number) => void;
  /** Reset a single control to its default value */
  resetControl: (control: keyof ImageControls) => void;
  /** Reset all controls to default values */
  resetAll: () => void;
  /** Whether any control differs from default */
  isModified: boolean;
  /** Count of controls that differ from default (0-3) */
  modifiedCount: number;
}

/**
 * Hook for managing basic image controls (contrast, saturation, exposure)
 *
 * Provides reactive state for image adjustments with individual setters and reset functions.
 * Does not compute filter string - combine with useLightSettings in parent component.
 *
 * @returns Image controls state and control functions
 */
export function useImageControls(): UseImageControlsReturn {
  const [controls, setControls] = useState<ImageControls>(DEFAULT_IMAGE_CONTROLS);

  // Individual control updaters
  const setContrast = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, contrast: value }));
  }, []);

  const setSaturation = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, saturation: value }));
  }, []);

  const setExposure = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, exposure: value }));
  }, []);

  // Reset a single control to default
  const resetControl = useCallback((control: keyof ImageControls) => {
    setControls((prev) => ({
      ...prev,
      [control]: DEFAULT_IMAGE_CONTROLS[control],
    }));
  }, []);

  // Reset all controls to defaults
  const resetAll = useCallback(() => {
    setControls(DEFAULT_IMAGE_CONTROLS);
  }, []);

  // Compute modification status
  const isModified = useMemo(() => {
    return (
      controls.contrast !== DEFAULT_IMAGE_CONTROLS.contrast ||
      controls.saturation !== DEFAULT_IMAGE_CONTROLS.saturation ||
      controls.exposure !== DEFAULT_IMAGE_CONTROLS.exposure
    );
  }, [controls]);

  const modifiedCount = useMemo(() => {
    let count = 0;
    if (controls.contrast !== DEFAULT_IMAGE_CONTROLS.contrast) count++;
    if (controls.saturation !== DEFAULT_IMAGE_CONTROLS.saturation) count++;
    if (controls.exposure !== DEFAULT_IMAGE_CONTROLS.exposure) count++;
    return count;
  }, [controls]);

  return {
    controls,
    setContrast,
    setSaturation,
    setExposure,
    resetControl,
    resetAll,
    isModified,
    modifiedCount,
  };
}
