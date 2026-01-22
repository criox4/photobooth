'use client';

import { useState } from 'react';
import { ImageControls } from '@/lib/filter-utils';

interface ImageControlsPanelProps {
  controls: ImageControls;
  onContrastChange: (value: number) => void;
  onSaturationChange: (value: number) => void;
  onExposureChange: (value: number) => void;
  onResetControl: (control: keyof ImageControls) => void;
  onResetAll: () => void;
  modifiedCount: number;
}

/**
 * Collapsible panel for basic image controls (Contrast, Saturation, Exposure)
 *
 * Follows LightPanel styling patterns with collapsible sections and modified indicators.
 */
export function ImageControlsPanel({
  controls,
  onContrastChange,
  onSaturationChange,
  onExposureChange,
  onResetControl,
  onResetAll,
  modifiedCount,
}: ImageControlsPanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  // Convert CSS percentage values to user-facing display values (centered at 0)
  const getDisplayValue = (cssValue: number, range: 'small' | 'large') => {
    if (range === 'small') {
      // Contrast and Exposure: 50-150 CSS → -50 to +50 display
      return cssValue - 100;
    } else {
      // Saturation: 0-200 CSS → -100 to +100 display
      return cssValue - 100;
    }
  };

  // Convert user slider input to CSS percentage values
  const toCSSValue = (displayValue: number, range: 'small' | 'large') => {
    if (range === 'small') {
      // -50 to +50 display → 50-150 CSS
      return displayValue + 100;
    } else {
      // -100 to +100 display → 0-200 CSS
      return displayValue + 100;
    }
  };

  // Format display value with +/- prefix
  const formatDisplayValue = (value: number) => {
    if (value > 0) return `+${value}`;
    return value.toString();
  };

  // Check if a control is modified from default
  const isModified = (control: keyof ImageControls) => {
    const defaults = { contrast: 100, saturation: 100, exposure: 100 };
    return controls[control] !== defaults[control];
  };

  return (
    <div className="space-y-5">
      {/* Header - collapsible */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-between w-full text-left"
      >
        <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
          Basic {modifiedCount > 0 && `(${modifiedCount})`}
        </h3>
        <svg
          className={`w-4 h-4 text-white/50 transition-transform ${collapsed ? '' : 'rotate-180'}`}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Controls - hidden when collapsed */}
      {!collapsed && (
        <div className="space-y-6">
          {/* Contrast slider */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-base font-medium text-white/90">Contrast</label>
                {isModified('contrast') && (
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
                  {formatDisplayValue(getDisplayValue(controls.contrast, 'small'))}
                </span>
                {isModified('contrast') && (
                  <button
                    onClick={() => onResetControl('contrast')}
                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Reset contrast"
                    title="Reset to default"
                  >
                    <svg className="w-3.5 h-3.5 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <input
              type="range"
              value={getDisplayValue(controls.contrast, 'small')}
              min={-50}
              max={50}
              step={1}
              onChange={(e) => onContrastChange(toCSSValue(parseInt(e.target.value), 'small'))}
              className="w-full h-3 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-runnable-track]:rounded-full
                [&::-webkit-slider-runnable-track]:bg-white/20
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-6
                [&::-webkit-slider-thumb]:h-6
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:shadow-lg
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:duration-150
                [&::-webkit-slider-thumb]:hover:scale-110
                [&::-moz-range-track]:rounded-full
                [&::-moz-range-track]:bg-white/20
                [&::-moz-range-thumb]:appearance-none
                [&::-moz-range-thumb]:w-6
                [&::-moz-range-thumb]:h-6
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-white
                [&::-moz-range-thumb]:border-0
                [&::-moz-range-thumb]:shadow-lg
                [&::-moz-range-thumb]:cursor-pointer"
            />
          </div>

          {/* Saturation slider */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-base font-medium text-white/90">Saturation</label>
                {isModified('saturation') && (
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
                  {formatDisplayValue(getDisplayValue(controls.saturation, 'large'))}
                </span>
                {isModified('saturation') && (
                  <button
                    onClick={() => onResetControl('saturation')}
                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Reset saturation"
                    title="Reset to default"
                  >
                    <svg className="w-3.5 h-3.5 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <input
              type="range"
              value={getDisplayValue(controls.saturation, 'large')}
              min={-100}
              max={100}
              step={1}
              onChange={(e) => onSaturationChange(toCSSValue(parseInt(e.target.value), 'large'))}
              className="w-full h-3 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-runnable-track]:rounded-full
                [&::-webkit-slider-runnable-track]:bg-white/20
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-6
                [&::-webkit-slider-thumb]:h-6
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:shadow-lg
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:duration-150
                [&::-webkit-slider-thumb]:hover:scale-110
                [&::-moz-range-track]:rounded-full
                [&::-moz-range-track]:bg-white/20
                [&::-moz-range-thumb]:appearance-none
                [&::-moz-range-thumb]:w-6
                [&::-moz-range-thumb]:h-6
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-white
                [&::-moz-range-thumb]:border-0
                [&::-moz-range-thumb]:shadow-lg
                [&::-moz-range-thumb]:cursor-pointer"
            />
          </div>

          {/* Exposure slider */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label className="text-base font-medium text-white/90">Exposure</label>
                {isModified('exposure') && (
                  <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
                  {formatDisplayValue(getDisplayValue(controls.exposure, 'small'))}
                </span>
                {isModified('exposure') && (
                  <button
                    onClick={() => onResetControl('exposure')}
                    className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                    aria-label="Reset exposure"
                    title="Reset to default"
                  >
                    <svg className="w-3.5 h-3.5 text-white/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                      <path d="M21 3v5h-5" />
                      <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                      <path d="M3 21v-5h5" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
            <input
              type="range"
              value={getDisplayValue(controls.exposure, 'small')}
              min={-50}
              max={50}
              step={1}
              onChange={(e) => onExposureChange(toCSSValue(parseInt(e.target.value), 'small'))}
              className="w-full h-3 rounded-full appearance-none cursor-pointer
                [&::-webkit-slider-runnable-track]:rounded-full
                [&::-webkit-slider-runnable-track]:bg-white/20
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-6
                [&::-webkit-slider-thumb]:h-6
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-white
                [&::-webkit-slider-thumb]:shadow-lg
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:duration-150
                [&::-webkit-slider-thumb]:hover:scale-110
                [&::-moz-range-track]:rounded-full
                [&::-moz-range-track]:bg-white/20
                [&::-moz-range-thumb]:appearance-none
                [&::-moz-range-thumb]:w-6
                [&::-moz-range-thumb]:h-6
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-white
                [&::-moz-range-thumb]:border-0
                [&::-moz-range-thumb]:shadow-lg
                [&::-moz-range-thumb]:cursor-pointer"
            />
          </div>

          {/* Reset All button */}
          <button
            onClick={onResetAll}
            disabled={modifiedCount === 0}
            className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium text-white/70 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/5"
          >
            Reset All
          </button>
        </div>
      )}
    </div>
  );
}
