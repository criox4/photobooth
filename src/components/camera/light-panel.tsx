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

// Extended tint color options for edge glow
const TINT_COLORS = [
  { name: 'None', value: null, bg: 'bg-gray-400' },
  { name: 'Blush Pink', value: 'oklch(0.75 0.12 350)', bg: 'bg-blush-300' },
  { name: 'Hot Pink', value: 'oklch(0.7 0.25 350)', bg: 'bg-pink-400' },
  { name: 'Coral', value: 'oklch(0.75 0.15 25)', bg: 'bg-orange-300' },
  { name: 'Peach', value: 'oklch(0.85 0.1 50)', bg: 'bg-orange-200' },
  { name: 'Golden', value: 'oklch(0.85 0.12 75)', bg: 'bg-amber-300' },
  { name: 'Lemon', value: 'oklch(0.9 0.12 95)', bg: 'bg-yellow-300' },
  { name: 'Mint', value: 'oklch(0.8 0.12 160)', bg: 'bg-emerald-300' },
  { name: 'Sage', value: 'oklch(0.75 0.08 140)', bg: 'bg-sage-300' },
  { name: 'Cyan', value: 'oklch(0.8 0.12 200)', bg: 'bg-cyan-300' },
  { name: 'Sky Blue', value: 'oklch(0.75 0.12 230)', bg: 'bg-sky-400' },
  { name: 'Lavender', value: 'oklch(0.8 0.1 290)', bg: 'bg-lavender-300' },
  { name: 'Purple', value: 'oklch(0.7 0.15 300)', bg: 'bg-purple-400' },
  { name: 'Cream', value: 'oklch(0.95 0.02 85)', bg: 'bg-cream-200' },
  { name: 'White', value: 'oklch(0.98 0.01 0)', bg: 'bg-white' },
];

// SVG Icons (inline per project pattern)
function SunIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z" />
    </svg>
  );
}

function ChevronDownIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={`w-4 h-4 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function SparklesIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M5 19l1 3 1-3 3-1-3-1-1-3-1 3-3 1 3 1z" />
    </svg>
  );
}

function LightbulbIcon() {
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
    </svg>
  );
}

/**
 * Control panel with two collapsible sections:
 * 1. Image Settings - presets, brightness, warmth
 * 2. Edge Glow - color, intensity
 * Plus photo tips at the bottom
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
  const [imageSettingsExpanded, setImageSettingsExpanded] = useState(true);
  const [edgeGlowExpanded, setEdgeGlowExpanded] = useState(true);
  const [tipsExpanded, setTipsExpanded] = useState(false);

  // Get warmth-based gradient for preset thumbnail
  const getPresetGradient = (preset: LightPreset) => {
    if (preset.warmth > 0) {
      const intensity = Math.round(preset.warmth * 100);
      return `linear-gradient(135deg, oklch(0.9 0.08 80) 0%, oklch(0.85 0.12 50) ${intensity}%)`;
    } else if (preset.warmth < 0) {
      const intensity = Math.round(Math.abs(preset.warmth) * 100);
      return `linear-gradient(135deg, oklch(0.9 0.04 230) 0%, oklch(0.85 0.1 250) ${intensity}%)`;
    }
    return 'linear-gradient(135deg, oklch(0.95 0.01 85) 0%, oklch(0.9 0.02 85) 100%)';
  };

  const isPresetActive = (preset: LightPreset) =>
    preset.brightness === settings.brightness &&
    preset.warmth === settings.warmth;

  return (
    <div className="w-80 space-y-3">
      {/* Section 1: Image Settings */}
      <div className="bg-studio-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-studio-800/50">
        <button
          onClick={() => setImageSettingsExpanded(!imageSettingsExpanded)}
          className="w-full flex items-center justify-between p-4 hover:bg-studio-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <SunIcon />
            <span className="font-semibold text-cream-100">Image Settings</span>
          </div>
          <ChevronDownIcon className={`text-studio-600 transform transition-transform ${imageSettingsExpanded ? '' : '-rotate-90'}`} />
        </button>

        {imageSettingsExpanded && (
          <div className="px-4 pb-4 space-y-4">
            {/* Quick Presets */}
            <div className="space-y-2">
              <p className="text-xs text-studio-600 uppercase tracking-wider">Quick Presets</p>
              <div className="flex gap-2 flex-wrap">
                {presets.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => onPresetSelect(preset)}
                    className={`group relative w-8 h-8 rounded-full transition-all ${
                      isPresetActive(preset)
                        ? 'ring-2 ring-hot-pink ring-offset-2 ring-offset-studio-900'
                        : 'hover:scale-110'
                    }`}
                    style={{ background: getPresetGradient(preset) }}
                    title={preset.name}
                  >
                    <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-cream-200 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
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
                {settings.brightness < 0.8 ? 'Darker' : settings.brightness > 1.2 ? 'Brighter' : 'Normal'}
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
                <span>Cool</span>
                <span>Warm</span>
              </div>
            </div>

            {/* Compare toggle */}
            <label className="flex items-center gap-3 cursor-pointer pt-2">
              <input
                type="checkbox"
                checked={isComparing}
                onChange={(e) => onCompareToggle(e.target.checked)}
                className="w-4 h-4 rounded border-studio-700 bg-studio-800 text-hot-pink focus:ring-hot-pink"
              />
              <span className="text-sm text-cream-200">Preview Original</span>
            </label>
          </div>
        )}
      </div>

      {/* Section 2: Edge Glow */}
      <div className="bg-studio-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-studio-800/50">
        <button
          onClick={() => setEdgeGlowExpanded(!edgeGlowExpanded)}
          className="w-full flex items-center justify-between p-4 hover:bg-studio-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <SparklesIcon />
            <span className="font-semibold text-hot-pink">Edge Glow</span>
          </div>
          <ChevronDownIcon className={`text-studio-600 transform transition-transform ${edgeGlowExpanded ? '' : '-rotate-90'}`} />
        </button>

        {edgeGlowExpanded && (
          <div className="px-4 pb-4 space-y-4">
            <p className="text-xs text-studio-600">Select a color for the ring light glow around your screen</p>

            {/* Color Grid */}
            <div className="grid grid-cols-5 gap-2">
              {TINT_COLORS.map((tint) => (
                <button
                  key={tint.name}
                  onClick={() => onTintColorChange(tint.value)}
                  className={`group relative w-10 h-10 rounded-xl transition-all ${tint.bg} ${
                    settings.tintColor === tint.value
                      ? 'ring-2 ring-hot-pink ring-offset-2 ring-offset-studio-900 scale-105'
                      : 'hover:scale-110'
                  } ${tint.value === null ? 'opacity-50' : ''}`}
                  title={tint.name}
                >
                  {tint.value === null && (
                    <svg className="w-4 h-4 absolute inset-0 m-auto text-gray-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="18" y1="6" x2="6" y2="18" />
                    </svg>
                  )}
                </button>
              ))}
            </div>

            {/* Glow Intensity */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-cream-200">Glow Intensity</span>
                <span className="text-sm text-hot-pink font-medium">{Math.round(settings.tintIntensity * 100)}%</span>
              </div>
              <input
                type="range"
                value={settings.tintIntensity}
                min={0}
                max={1}
                step={0.01}
                onChange={(e) => onTintIntensityChange(parseFloat(e.target.value))}
                className="w-full h-2 rounded-full bg-studio-800 cursor-pointer appearance-none
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-5
                  [&::-webkit-slider-thumb]:h-5
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-hot-pink
                  [&::-webkit-slider-thumb]:shadow-lg
                  [&::-webkit-slider-thumb]:cursor-pointer
                  [&::-moz-range-thumb]:appearance-none
                  [&::-moz-range-thumb]:w-5
                  [&::-moz-range-thumb]:h-5
                  [&::-moz-range-thumb]:rounded-full
                  [&::-moz-range-thumb]:bg-hot-pink
                  [&::-moz-range-thumb]:shadow-lg
                  [&::-moz-range-thumb]:border-0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Photo Tips */}
      <div className="bg-studio-900/80 backdrop-blur-sm rounded-2xl overflow-hidden border border-studio-800/50">
        <button
          onClick={() => setTipsExpanded(!tipsExpanded)}
          className="w-full flex items-center justify-between p-4 hover:bg-studio-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <LightbulbIcon />
            <span className="font-semibold text-sunny-yellow">Tips for Best Photos</span>
          </div>
          <ChevronDownIcon className={`text-studio-600 transform transition-transform ${tipsExpanded ? '' : '-rotate-90'}`} />
        </button>

        {tipsExpanded && (
          <div className="px-4 pb-4">
            <ul className="space-y-3 text-sm">
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">1.</span>
                <span><strong className="text-cream-100">Dark room</strong> — The darker your environment, the more the ring light effect will illuminate your face</span>
              </li>
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">2.</span>
                <span><strong className="text-cream-100">Face the screen</strong> — Position yourself so the screen light hits your face evenly</span>
              </li>
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">3.</span>
                <span><strong className="text-cream-100">Use a Mac</strong> — MacBook cameras are excellent, especially the newer M-series models</span>
              </li>
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">4.</span>
                <span><strong className="text-cream-100">Clean your lens</strong> — A quick wipe can make a huge difference</span>
              </li>
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">5.</span>
                <span><strong className="text-cream-100">High intensity glow</strong> — Crank up the glow intensity for more dramatic lighting</span>
              </li>
              <li className="flex gap-2 text-cream-200">
                <span className="text-sunny-yellow">6.</span>
                <span><strong className="text-cream-100">Warm tones flatter</strong> — Golden Hour and Warm presets are universally flattering</span>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* Reset button */}
      <button
        onClick={onReset}
        className="w-full text-sm text-studio-600 hover:text-hot-pink transition-colors py-3 border border-studio-800 rounded-xl hover:border-hot-pink bg-studio-900/50"
      >
        Reset All to Default
      </button>
    </div>
  );
}
