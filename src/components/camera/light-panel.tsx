'use client';

import { useState } from 'react';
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
  { name: 'None', value: null, color: '#6B7280' },
  { name: 'Blush Pink', value: 'oklch(0.75 0.12 350)', color: '#F9A8D4' },
  { name: 'Hot Pink', value: 'oklch(0.7 0.25 350)', color: '#EC4899' },
  { name: 'Coral', value: 'oklch(0.75 0.15 25)', color: '#FB923C' },
  { name: 'Peach', value: 'oklch(0.85 0.1 50)', color: '#FDBA74' },
  { name: 'Golden', value: 'oklch(0.85 0.12 75)', color: '#FCD34D' },
  { name: 'Lemon', value: 'oklch(0.9 0.12 95)', color: '#FDE047' },
  { name: 'Mint', value: 'oklch(0.8 0.12 160)', color: '#6EE7B7' },
  { name: 'Cyan', value: 'oklch(0.8 0.12 200)', color: '#67E8F9' },
  { name: 'Sky Blue', value: 'oklch(0.75 0.12 230)', color: '#7DD3FC' },
  { name: 'Lavender', value: 'oklch(0.8 0.1 290)', color: '#C4B5FD' },
  { name: 'Purple', value: 'oklch(0.7 0.15 300)', color: '#A78BFA' },
  { name: 'White', value: 'oklch(0.98 0.01 0)', color: '#FFFFFF' },
];

type Tab = 'image' | 'glow' | 'tips';

/**
 * Tabbed control panel for studio capture
 * Clean, spacious design with three tabs:
 * 1. Image - presets, brightness, warmth
 * 2. Glow - edge glow color and intensity
 * 3. Tips - photography best practices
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
  const [activeTab, setActiveTab] = useState<Tab>('image');

  // Get warmth-based gradient for preset thumbnail
  const getPresetGradient = (preset: LightPreset) => {
    if (preset.warmth > 0) {
      const intensity = Math.round(preset.warmth * 100);
      return `linear-gradient(135deg, oklch(0.92 0.06 80) 0%, oklch(0.85 0.14 45) ${intensity}%)`;
    } else if (preset.warmth < 0) {
      const intensity = Math.round(Math.abs(preset.warmth) * 100);
      return `linear-gradient(135deg, oklch(0.92 0.03 230) 0%, oklch(0.85 0.12 250) ${intensity}%)`;
    }
    return 'linear-gradient(135deg, oklch(0.96 0.01 85) 0%, oklch(0.92 0.02 85) 100%)';
  };

  const isPresetActive = (preset: LightPreset) =>
    preset.brightness === settings.brightness && preset.warmth === settings.warmth;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    {
      id: 'image',
      label: 'Image',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
        </svg>
      ),
    },
    {
      id: 'glow',
      label: 'Glow',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
          <path d="M5 19l1 3 1-3 3-1-3-1-1-3-1 3-3 1 3 1z" />
        </svg>
      ),
    },
    {
      id: 'tips',
      label: 'Tips',
      icon: (
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-80 flex flex-col gap-4">
      {/* Panel container with glass effect */}
      <div
        className="rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(20px)' }}
      >
        {/* Tab bar */}
        <div className="flex border-b border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2 py-4 text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'text-white bg-white/10 border-b-2 border-pink-400'
                  : 'text-white/60 hover:text-white/80 hover:bg-white/5'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="p-5">
          {/* IMAGE TAB */}
          {activeTab === 'image' && (
            <div className="space-y-6">
              {/* Quick Presets */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold text-white/50 uppercase tracking-wider">
                  Quick Presets
                </h3>
                <div className="grid grid-cols-5 gap-3">
                  {presets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => onPresetSelect(preset)}
                      className={`group relative aspect-square rounded-xl transition-all duration-200 ${
                        isPresetActive(preset)
                          ? 'ring-2 ring-pink-400 ring-offset-2 scale-105'
                          : 'hover:scale-110 hover:shadow-lg'
                      }`}
                      style={{
                        background: getPresetGradient(preset),
                        ringOffsetColor: 'rgba(0,0,0,0.3)',
                      }}
                      title={preset.name}
                    >
                      {/* Tooltip on hover */}
                      <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-white/70 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brightness */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-white/90">Brightness</label>
                  <span className="text-sm text-pink-400 font-medium tabular-nums">
                    {Math.round(settings.brightness * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  value={settings.brightness}
                  min={0.5}
                  max={1.5}
                  step={0.01}
                  onChange={(e) => onBrightnessChange(parseFloat(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer
                    [&::-webkit-slider-runnable-track]:rounded-full
                    [&::-webkit-slider-runnable-track]:bg-white/20
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:h-5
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
                    [&::-moz-range-thumb]:w-5
                    [&::-moz-range-thumb]:h-5
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-white
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:shadow-lg
                    [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>

              {/* Temperature */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-white/90">Temperature</label>
                  <span className="text-sm text-pink-400 font-medium">
                    {settings.warmth > 0 ? 'Warm' : settings.warmth < 0 ? 'Cool' : 'Neutral'}
                  </span>
                </div>
                <div className="relative">
                  <input
                    type="range"
                    value={settings.warmth}
                    min={-1}
                    max={1}
                    step={0.01}
                    onChange={(e) => onWarmthChange(parseFloat(e.target.value))}
                    className="w-full h-2 rounded-full appearance-none cursor-pointer
                      [&::-webkit-slider-runnable-track]:rounded-full
                      [&::-webkit-slider-thumb]:appearance-none
                      [&::-webkit-slider-thumb]:w-5
                      [&::-webkit-slider-thumb]:h-5
                      [&::-webkit-slider-thumb]:rounded-full
                      [&::-webkit-slider-thumb]:bg-white
                      [&::-webkit-slider-thumb]:shadow-lg
                      [&::-webkit-slider-thumb]:cursor-pointer
                      [&::-webkit-slider-thumb]:transition-transform
                      [&::-webkit-slider-thumb]:duration-150
                      [&::-webkit-slider-thumb]:hover:scale-110
                      [&::-moz-range-thumb]:appearance-none
                      [&::-moz-range-thumb]:w-5
                      [&::-moz-range-thumb]:h-5
                      [&::-moz-range-thumb]:rounded-full
                      [&::-moz-range-thumb]:bg-white
                      [&::-moz-range-thumb]:border-0
                      [&::-moz-range-thumb]:shadow-lg
                      [&::-moz-range-thumb]:cursor-pointer"
                    style={{
                      background:
                        'linear-gradient(to right, oklch(0.7 0.15 250), oklch(0.95 0.02 85), oklch(0.8 0.15 45))',
                    }}
                  />
                </div>
                <div className="flex justify-between text-[10px] text-white/40">
                  <span>Cool</span>
                  <span>Neutral</span>
                  <span>Warm</span>
                </div>
              </div>

              {/* Compare toggle */}
              <label className="flex items-center gap-3 cursor-pointer py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                <div
                  className={`relative w-10 h-6 rounded-full transition-colors ${
                    isComparing ? 'bg-pink-500' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow-md transition-transform ${
                      isComparing ? 'translate-x-5' : 'translate-x-1'
                    }`}
                  />
                </div>
                <span className="text-sm text-white/80">Compare with original</span>
              </label>
              <input
                type="checkbox"
                checked={isComparing}
                onChange={(e) => onCompareToggle(e.target.checked)}
                className="sr-only"
              />
            </div>
          )}

          {/* GLOW TAB */}
          {activeTab === 'glow' && (
            <div className="space-y-6">
              <p className="text-sm text-white/60">
                Choose a color for the ring light effect around your screen
              </p>

              {/* Color Grid */}
              <div className="grid grid-cols-5 gap-3">
                {TINT_COLORS.map((tint) => (
                  <button
                    key={tint.name}
                    onClick={() => onTintColorChange(tint.value)}
                    className={`group relative aspect-square rounded-xl transition-all duration-200 ${
                      settings.tintColor === tint.value
                        ? 'ring-2 ring-pink-400 ring-offset-2 scale-105'
                        : 'hover:scale-110 hover:shadow-lg'
                    }`}
                    style={{
                      backgroundColor: tint.color,
                      ringOffsetColor: 'rgba(0,0,0,0.3)',
                    }}
                    title={tint.name}
                  >
                    {/* X icon for "None" */}
                    {tint.value === null && (
                      <svg
                        className="w-4 h-4 absolute inset-0 m-auto text-white/60"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                    {/* Tooltip */}
                    <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] text-white/70 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                      {tint.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Glow Intensity */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-white/90">Intensity</label>
                  <span
                    className={`text-sm font-medium tabular-nums ${
                      settings.tintIntensity === 0 ? 'text-white/40' : 'text-pink-400'
                    }`}
                  >
                    {settings.tintIntensity === 0 ? 'Off' : `${Math.round(settings.tintIntensity * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  value={settings.tintIntensity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(e) => onTintIntensityChange(parseFloat(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer
                    [&::-webkit-slider-runnable-track]:rounded-full
                    [&::-webkit-slider-runnable-track]:bg-white/20
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-5
                    [&::-webkit-slider-thumb]:h-5
                    [&::-webkit-slider-thumb]:rounded-full
                    [&::-webkit-slider-thumb]:bg-pink-400
                    [&::-webkit-slider-thumb]:shadow-lg
                    [&::-webkit-slider-thumb]:cursor-pointer
                    [&::-webkit-slider-thumb]:transition-transform
                    [&::-webkit-slider-thumb]:duration-150
                    [&::-webkit-slider-thumb]:hover:scale-110
                    [&::-moz-range-track]:rounded-full
                    [&::-moz-range-track]:bg-white/20
                    [&::-moz-range-thumb]:appearance-none
                    [&::-moz-range-thumb]:w-5
                    [&::-moz-range-thumb]:h-5
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-pink-400
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:shadow-lg
                    [&::-moz-range-thumb]:cursor-pointer"
                />
                <p className="text-xs text-white/40">
                  {settings.tintColor === null
                    ? 'Select a color above to enable the glow'
                    : 'Increase intensity for a more dramatic ring light effect'}
                </p>
              </div>
            </div>
          )}

          {/* TIPS TAB */}
          {activeTab === 'tips' && (
            <div className="space-y-4">
              <p className="text-sm text-white/60">Get the best photos with these tips</p>

              <ul className="space-y-4">
                {[
                  {
                    emoji: '🌙',
                    title: 'Dark room',
                    desc: 'The darker your space, the more the ring light illuminates your face',
                  },
                  {
                    emoji: '🖥️',
                    title: 'Face the screen',
                    desc: 'Position yourself so the screen light hits your face evenly',
                  },
                  {
                    emoji: '💻',
                    title: 'Use a Mac',
                    desc: 'MacBook cameras are excellent, especially newer M-series models',
                  },
                  {
                    emoji: '✨',
                    title: 'Clean your lens',
                    desc: 'A quick wipe makes a huge difference in clarity',
                  },
                  {
                    emoji: '☀️',
                    title: 'Try warm tones',
                    desc: 'Golden Hour and Warm presets are universally flattering',
                  },
                  {
                    emoji: '💡',
                    title: 'High intensity',
                    desc: 'Crank up the glow for more dramatic studio lighting',
                  },
                ].map((tip, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="text-lg">{tip.emoji}</span>
                    <div>
                      <h4 className="text-sm font-medium text-white/90">{tip.title}</h4>
                      <p className="text-xs text-white/50">{tip.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Reset button - outside the card */}
      <button
        onClick={onReset}
        className="text-sm text-white/40 hover:text-white/70 transition-colors py-2 text-center"
      >
        Reset to defaults
      </button>
    </div>
  );
}
