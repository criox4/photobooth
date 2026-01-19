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
    <div className="w-72 bg-studio-900/80 backdrop-blur-sm rounded-card shadow-card overflow-hidden border border-studio-800/50">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-studio-800/50 transition-colors"
      >
        <div>
          <span className="font-semibold text-hot-pink">Virtual Ring Light</span>
          <p className="text-xs text-studio-600 text-left">Adjust lighting for your photos</p>
        </div>
        <ChevronDownIcon
          className={`text-studio-600 transform transition-transform duration-200 ${
            isExpanded ? '' : '-rotate-90'
          }`}
        />
      </button>

      {/* Collapsible content */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-5">
          {/* Presets section */}
          <div className="space-y-2">
            <div>
              <span className="text-xs font-medium text-studio-600 uppercase tracking-wider">
                Quick Presets
              </span>
              <p className="text-xs text-studio-700 mt-0.5">Tap to apply a lighting mood</p>
            </div>
            <div className="flex gap-2 flex-wrap">
              {presets.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => onPresetSelect(preset)}
                  className={`group relative w-9 h-9 rounded-full transition-all ${
                    isPresetActive(preset)
                      ? 'ring-2 ring-blush-400 ring-offset-2'
                      : 'hover:scale-110'
                  }`}
                  style={{ background: getPresetGradient(preset) }}
                  title={preset.name}
                >
                  {/* Tooltip on hover */}
                  <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-cream-200 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Brightness slider */}
          <div className="space-y-1">
            <LightSlider
              label="Brightness"
              icon={<SunIcon />}
              value={settings.brightness}
              min={0.5}
              max={1.5}
              step={0.01}
              onChange={onBrightnessChange}
              dark
            />
            <p className="text-[10px] text-studio-600 pl-6">
              {settings.brightness < 0.8 ? 'Darker' : settings.brightness > 1.2 ? 'Brighter' : 'Normal'} lighting
            </p>
          </div>

          {/* Warmth slider */}
          <div className="space-y-1">
            <LightSlider
              label="Color Temperature"
              icon={<ThermometerIcon />}
              value={settings.warmth}
              min={-1}
              max={1}
              step={0.01}
              onChange={onWarmthChange}
              dark
            />
            <div className="flex justify-between text-[10px] text-studio-600 pl-6">
              <span>Cool (blue)</span>
              <span>Warm (orange)</span>
            </div>
          </div>

          {/* Tint section */}
          <div className="space-y-2">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-hot-pink">
                <DropletIcon />
                <span>Edge Glow Color</span>
              </div>
              <p className="text-[10px] text-studio-600 pl-6 mt-0.5">
                Changes the ring light color around the screen
              </p>
            </div>
            <div className="flex gap-2 flex-wrap pl-6">
              {TINT_COLORS.map((tint) => (
                <button
                  key={tint.name}
                  onClick={() => onTintColorChange(tint.value)}
                  className={`w-7 h-7 rounded-full transition-all ${tint.bg} ${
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
              <div className="pt-1 pl-6">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-studio-600">Glow Intensity</span>
                  <span className="text-xs text-cream-200">{Math.round(settings.tintIntensity * 100)}%</span>
                </div>
                <input
                  type="range"
                  value={settings.tintIntensity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(e) =>
                    onTintIntensityChange(parseFloat(e.target.value))
                  }
                  className="w-full h-1.5 rounded-full bg-studio-800 cursor-pointer appearance-none
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-4
                    [&::-webkit-slider-thumb]:h-4
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-hot-pink
                    [&::-webkit-slider-thumb]:shadow-soft
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:w-4
                    [&::-moz-range-thumb]:h-4
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-hot-pink
                    [&::-moz-range-thumb]:shadow-soft
                    [&::-moz-range-thumb]:cursor-pointer
                    [&::-moz-range-thumb]:border-0"
                />
              </div>
            )}
          </div>

          {/* Divider */}
          <div className="border-t border-studio-800 pt-3">
            {/* Compare toggle */}
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isComparing}
                onChange={(e) => onCompareToggle(e.target.checked)}
                className="w-4 h-4 rounded border-studio-700 bg-studio-800 text-hot-pink focus:ring-hot-pink"
              />
              <div>
                <span className="text-sm text-cream-200">Preview Original</span>
                <p className="text-[10px] text-studio-600">See how it looks without effects</p>
              </div>
            </label>
          </div>

          {/* Reset button */}
          <button
            onClick={onReset}
            className="w-full text-sm text-studio-600 hover:text-hot-pink transition-colors py-2 border border-studio-800 rounded-lg hover:border-hot-pink"
          >
            Reset to Default
          </button>
        </div>
      )}
    </div>
  );
}
