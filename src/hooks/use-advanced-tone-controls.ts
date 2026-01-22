'use client';

import { useState, useMemo, useCallback } from 'react';
import {
  AdvancedToneControls,
  DEFAULT_ADVANCED_TONE_CONTROLS,
} from '@/lib/filter-utils';

export interface UseAdvancedToneControlsReturn {
  controls: AdvancedToneControls;
  setShadows: (value: number) => void;
  setHighlights: (value: number) => void;
  setBlackPoint: (value: number) => void;
  resetControl: (control: keyof AdvancedToneControls) => void;
  resetAll: () => void;
  isModified: boolean;
  modifiedCount: number;
}

export function useAdvancedToneControls(): UseAdvancedToneControlsReturn {
  const [controls, setControls] = useState<AdvancedToneControls>(
    DEFAULT_ADVANCED_TONE_CONTROLS
  );

  const setShadows = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, shadows: value }));
  }, []);

  const setHighlights = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, highlights: value }));
  }, []);

  const setBlackPoint = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, blackPoint: value }));
  }, []);

  const resetControl = useCallback((control: keyof AdvancedToneControls) => {
    setControls((prev) => ({
      ...prev,
      [control]: DEFAULT_ADVANCED_TONE_CONTROLS[control],
    }));
  }, []);

  const resetAll = useCallback(() => {
    setControls(DEFAULT_ADVANCED_TONE_CONTROLS);
  }, []);

  const isModified = useMemo(() => {
    return (
      controls.shadows !== DEFAULT_ADVANCED_TONE_CONTROLS.shadows ||
      controls.highlights !== DEFAULT_ADVANCED_TONE_CONTROLS.highlights ||
      controls.blackPoint !== DEFAULT_ADVANCED_TONE_CONTROLS.blackPoint
    );
  }, [controls]);

  const modifiedCount = useMemo(() => {
    let count = 0;
    if (controls.shadows !== DEFAULT_ADVANCED_TONE_CONTROLS.shadows) count++;
    if (controls.highlights !== DEFAULT_ADVANCED_TONE_CONTROLS.highlights) count++;
    if (controls.blackPoint !== DEFAULT_ADVANCED_TONE_CONTROLS.blackPoint) count++;
    return count;
  }, [controls]);

  return {
    controls,
    setShadows,
    setHighlights,
    setBlackPoint,
    resetControl,
    resetAll,
    isModified,
    modifiedCount,
  };
}
