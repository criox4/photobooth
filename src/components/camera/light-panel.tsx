'use client';

import { useState } from 'react';
import { LightSlider } from './light-slider';
import { LightSettings, LightPreset } from '@/lib/filter-utils';

interface LightPanelProps {
  settings: LightSettings;
  presets: LightPreset[];
  onBrightnessChange: (value: number) => void;
  onWarmthChange: (value: number) => void;
  onTintColorChange: (color: string | null) => void;
  onTintIntensityChange: (value: number) => void;
  onPresetSelect: (preset: LightPreset) => void;
  onReset: () => void;
  isComparing: boolean;
  onCompareToggle: (comparing: boolean) => void;
}

// Tint color options using design system colors
const TINT_COLORS = [
  { name: 'None', value: null, bg: 'bg-gray-200' },
  { name: 'Blush', value: 'oklch(0.85 0.06 350)', bg: 'bg-blush-300' },
  { name: 'Sage', value: 'oklch(0.85 0.06 140)', bg: 'bg-sage-300' },
  { name: 'Lavender', value: 'oklch(0.85 0.06 290)', bg: 'bg-lavender-300' },
  { name: 'Cream', value: 'oklch(0.95 0.015 85)', bg: 'bg-cream-200' },
  { name: 'Golden', value: 'oklch(0.85 0.08 75)', bg: 'bg-amber-200' },
];

// SVG Icons (inline per project pattern)
function SunIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

function ThermometerIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
    </svg>
  );
}

function ChevronDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`w-4 h-4 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function DropletIcon() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  );
}

/**
 * Collapsible control panel for virtual ring light settings
 *
 * Features:
 * - Collapsible with expand/collapse toggle
 * - Preset thumbnails for quick selection
 * - Brightness and warmth sliders
 * - Tint color swatches with intensity slider
 * - Compare toggle and reset button
 */
export function LightPanel({
  settings,
  presets,
  onBrightnessChange,
  onWarmthChange,
  onTintColorChange,
  onTintIntensityChange,
  onPresetSelect,
  onReset,
  isComparing,
  onCompareToggle,
}: LightPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Get warmth-based gradient for preset thumbnail
  const getPresetGradient = (preset: LightPreset) => {
    // Map warmth (-1 to 1) to a color
    if (preset.warmth > 0) {
      // Warm: yellow to orange
      const intensity = Math.round(preset.warmth * 100);
      return `linear-gradient(135deg, oklch(0.9 0.08 80) 0%, oklch(0.85 0.1 50) ${intensity}%)`;
    } else if (preset.warmth < 0) {
      // Cool: light blue to blue
      const intensity = Math.round(Math.abs(preset.warmth) * 100);
      return `linear-gradient(135deg, oklch(0.9 0.04 230) 0%, oklch(0.85 0.08 250) ${intensity}%)`;
    }
    // Neutral
    return 'linear-gradient(135deg, oklch(0.95 0.01 85) 0%, oklch(0.9 0.02 85) 100%)';
  };

  // Check if a preset matches current settings
  const isPresetActive = (preset: LightPreset) =>
    preset.brightness === settings.brightness &&
    preset.warmth === settings.warmth &&
    preset.tintColor === settings.tintColor &&
    preset.tintIntensity === settings.tintIntensity;

  return (
    <div className="w-64 bg-white/90 backdrop-blur-sm rounded-card shadow-card overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-cream-50 transition-colors"
      >
        <span className="font-semibold text-sage-500">Light</span>
        <ChevronDownIcon
          className={`transform transition-transform duration-200 ${
            isExpanded ? '' : '-rotate-90'
          }`}
        />
      </button>

      {/* Collapsible content */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4">
          {/* Presets section */}
          <div className="space-y-2">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">
              Presets
            </span>
            <div className="flex gap-2 flex-wrap">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => onPresetSelect(preset)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    isPresetActive(preset)
                      ? 'ring-2 ring-blush-400 ring-offset-2'
                      : 'hover:scale-110'
                  }`}
                  style={{ background: getPresetGradient(preset) }}
                  title={preset.name}
                />
              ))}
            </div>
          </div>

          {/* Brightness slider */}
          <LightSlider
            label="Brightness"
            icon={<SunIcon />}
            value={settings.brightness}
            min={0.5}
            max={1.5}
            step={0.01}
            onChange={onBrightnessChange}
          />

          {/* Warmth slider */}
          <LightSlider
            label="Warmth"
            icon={<ThermometerIcon />}
            value={settings.warmth}
            min={-1}
            max={1}
            step={0.01}
            onChange={onWarmthChange}
          />

          {/* Tint section */}
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-sage-500">
              <DropletIcon />
              <span>Accent Tint</span>
            </div>
            <div className="flex gap-2 flex-wrap">
              {TINT_COLORS.map((tint) => (
                <button
                  key={tint.name}
                  onClick={() => onTintColorChange(tint.value)}
                  className={`w-6 h-6 rounded-full transition-all ${tint.bg} ${
                    settings.tintColor === tint.value
                      ? 'ring-2 ring-blush-400 ring-offset-1'
                      : 'hover:scale-110'
                  }`}
                  title={tint.name}
                />
              ))}
            </div>

            {/* Tint intensity slider (only visible when tint selected) */}
            {settings.tintColor && (
              <div className="pt-2">
                <input
                  type="range"
                  value={settings.tintIntensity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(e) =>
                    onTintIntensityChange(parseFloat(e.target.value))
                  }
                  className="w-full h-1.5 rounded-full bg-cream-200 cursor-pointer appearance-none
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-4
                    [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-blush-300
                    [&::-webkit-slider-thumb]:shadow-soft
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:w-4
                    [&::-moz-range-thumb]:h-4
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-blush-300
                    [&::-moz-range-thumb]:shadow-soft
                    [&::-moz-range-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:border-0"
                />
                <span className="text-xs text-gray-400">Intensity</span>
              </div>
            )}
          </div>

          {/* Compare toggle */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isComparing}
              onChange={(e) => onCompareToggle(e.target.checked)}
              className="w-4 h-4 rounded border-cream-300 text-blush-400 focus:ring-blush-300"
            />
            <span className="text-sm text-gray-600">Show Original</span>
          </label>

          {/* Reset button */}
          <button
            onClick={onReset}
            className="w-full text-sm text-gray-500 hover:text-blush-500 transition-colors py-1"
          >
            Reset to Default
          </button>
        </div>
      )}
    </div>
  );
}
