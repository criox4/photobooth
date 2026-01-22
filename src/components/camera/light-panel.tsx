'use client';

import { useState } from 'react';
import { LightSettings, LightPreset, ImageControls, AdvancedToneControls } from '@/lib/filter-utils';
import { ImageControlsPanel } from './image-controls-panel';
import { AdvancedToneControlsPanel } from './advanced-tone-controls-panel';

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
  imageControls: ImageControls;
  onContrastChange: (value: number) => void;
  onSaturationChange: (value: number) => void;
  onExposureChange: (value: number) => void;
  onResetImageControl: (control: keyof ImageControls) => void;
  onResetAllImageControls: () => void;
  imageControlsModifiedCount: number;
  advancedToneControls: AdvancedToneControls;
  onShadowsChange: (value: number) => void;
  onHighlightsChange: (value: number) => void;
  onBlackPointChange: (value: number) => void;
  onResetAdvancedToneControl: (control: keyof AdvancedToneControls) => void;
  advancedToneModifiedCount: number;
  onResetAllAdvancedTone: () => void;
}

// Extended tint color options for ring light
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
type ImageSubTab = 'basic' | 'tone';

/**
 * Tabbed control panel for studio capture - LARGER UI elements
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
  imageControls,
  onContrastChange,
  onSaturationChange,
  onExposureChange,
  onResetImageControl,
  onResetAllImageControls,
  imageControlsModifiedCount,
  advancedToneControls,
  onShadowsChange,
  onHighlightsChange,
  onBlackPointChange,
  onResetAdvancedToneControl,
  advancedToneModifiedCount,
  onResetAllAdvancedTone,
}: LightPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('image');
  const [imageSubTab, setImageSubTab] = useState<ImageSubTab>('basic');

  // Total modified count for reset button
  const totalModifiedCount = imageControlsModifiedCount + advancedToneModifiedCount;

  // Combined reset handler
  const handleResetAllControls = () => {
    onResetAllImageControls();
    onResetAllAdvancedTone();
  };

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
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
      label: 'Ring Light',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="4" />
        </svg>
      ),
    },
    {
      id: 'tips',
      label: 'Tips',
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
        </svg>
      ),
    },
  ];

  return (
    <div className="w-96 flex flex-col gap-4">
      {/* Panel container with glass effect */}
      <div
        className="rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', backdropFilter: 'blur(20px)' }}
      >
        {/* Tab bar - LARGER */}
        <div className="flex border-b border-white/10">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-2.5 py-5 text-base font-medium transition-all duration-200 ${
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

        {/* Tab content - LARGER padding */}
        <div className="p-6">
          {/* IMAGE TAB */}
          {activeTab === 'image' && (
            <div className="space-y-7">
              {/* Quick Presets - LARGER buttons */}
              <div className="space-y-4">
                <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
                  Quick Presets
                </h3>
                <div className="grid grid-cols-5 gap-3">
                  {presets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => onPresetSelect(preset)}
                      className={`group relative w-14 h-14 rounded-2xl transition-all duration-200 ${
                        isPresetActive(preset)
                          ? 'ring-3 ring-pink-400 ring-offset-2 scale-105'
                          : 'hover:scale-110 hover:shadow-lg'
                      }`}
                      style={{
                        background: getPresetGradient(preset),
                        // @ts-expect-error Tailwind CSS custom property for ring-offset-color
                        '--tw-ring-offset-color': 'rgba(0,0,0,0.3)',
                      }}
                      title={preset.name}
                    >
                      <span
                        className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-xs text-white/70 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none"
                        style={{ zIndex: 'var(--z-tooltip)' }}
                      >
                        {preset.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brightness - LARGER slider */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-base font-medium text-white/90">Brightness</label>
                  <span className="text-base text-pink-400 font-semibold tabular-nums">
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

              {/* Temperature - LARGER slider */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-base font-medium text-white/90">Temperature</label>
                  <span className="text-base text-pink-400 font-semibold">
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
                    className="w-full h-3 rounded-full appearance-none cursor-pointer
                      [&::-webkit-slider-runnable-track]:rounded-full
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
                      [&::-moz-range-thumb]:appearance-none
                      [&::-moz-range-thumb]:w-6
                      [&::-moz-range-thumb]:h-6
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
                <div className="flex justify-between text-xs text-white/40">
                  <span>Cool</span>
                  <span>Neutral</span>
                  <span>Warm</span>
                </div>
              </div>

              {/* Compare toggle - LARGER */}
              <button
                onClick={() => onCompareToggle(!isComparing)}
                className="flex items-center gap-4 w-full cursor-pointer py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div
                  className={`relative w-12 h-7 rounded-full transition-colors ${
                    isComparing ? 'bg-pink-500' : 'bg-white/20'
                  }`}
                >
                  <div
                    className={`absolute top-1 w-5 h-5 rounded-full bg-white shadow-md transition-transform ${
                      isComparing ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </div>
                <span className="text-base text-white/80">Compare with original</span>
              </button>

              {/* Divider */}
              <div className="h-px bg-white/10" />

              {/* Basic/Tone Sub-tabs */}
              <div className="flex rounded-xl bg-white/5 p-1">
                <button
                  onClick={() => setImageSubTab('basic')}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    imageSubTab === 'basic'
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  Basic {imageControlsModifiedCount > 0 && `(${imageControlsModifiedCount})`}
                </button>
                <button
                  onClick={() => setImageSubTab('tone')}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    imageSubTab === 'tone'
                      ? 'bg-white/10 text-white'
                      : 'text-white/60 hover:text-white/80'
                  }`}
                >
                  Tone {advancedToneModifiedCount > 0 && `(${advancedToneModifiedCount})`}
                </button>
              </div>

              {/* Sub-tab content */}
              {imageSubTab === 'basic' && (
                <ImageControlsPanel
                  controls={imageControls}
                  onContrastChange={onContrastChange}
                  onSaturationChange={onSaturationChange}
                  onExposureChange={onExposureChange}
                  onResetControl={onResetImageControl}
                />
              )}

              {imageSubTab === 'tone' && (
                <AdvancedToneControlsPanel
                  controls={advancedToneControls}
                  onShadowsChange={onShadowsChange}
                  onHighlightsChange={onHighlightsChange}
                  onBlackPointChange={onBlackPointChange}
                  onResetControl={onResetAdvancedToneControl}
                />
              )}

              {/* Global Reset All button */}
              <button
                onClick={handleResetAllControls}
                disabled={totalModifiedCount === 0}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium text-white/70 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white/5"
              >
                Reset All
              </button>
            </div>
          )}

          {/* GLOW TAB */}
          {activeTab === 'glow' && (
            <div className="space-y-7">
              <p className="text-base text-white/60">
                Select a color to enable the ring light effect around your screen
              </p>

              {/* Color Grid - LARGER buttons */}
              <div className="grid grid-cols-5 gap-3">
                {TINT_COLORS.map((tint) => (
                  <button
                    key={tint.name}
                    onClick={() => onTintColorChange(tint.value)}
                    className={`group relative w-14 h-14 rounded-2xl transition-all duration-200 ${
                      settings.tintColor === tint.value
                        ? 'ring-3 ring-pink-400 ring-offset-2 scale-105'
                        : 'hover:scale-110 hover:shadow-lg'
                    }`}
                    style={{
                      backgroundColor: tint.color,
                      // @ts-expect-error Tailwind CSS custom property for ring-offset-color
                      '--tw-ring-offset-color': 'rgba(0,0,0,0.3)',
                    }}
                    title={tint.name}
                  >
                    {tint.value === null && (
                      <svg
                        className="w-5 h-5 absolute inset-0 m-auto text-white/60"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    )}
                    <span
                      className="absolute -bottom-7 left-1/2 -translate-x-1/2 text-xs text-white/70 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none"
                      style={{ zIndex: 'var(--z-tooltip)' }}
                    >
                      {tint.name}
                    </span>
                  </button>
                ))}
              </div>

              {/* Glow Intensity - LARGER slider */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-base font-medium text-white/90">Intensity</label>
                  <span
                    className={`text-base font-semibold tabular-nums ${
                      settings.tintColor === null || settings.tintIntensity === 0
                        ? 'text-white/40'
                        : 'text-pink-400'
                    }`}
                  >
                    {settings.tintColor === null
                      ? 'Off'
                      : settings.tintIntensity === 0
                        ? 'Off'
                        : `${Math.round(settings.tintIntensity * 100)}%`}
                  </span>
                </div>
                <input
                  type="range"
                  value={settings.tintIntensity}
                  min={0}
                  max={1}
                  step={0.01}
                  onChange={(e) => onTintIntensityChange(parseFloat(e.target.value))}
                  disabled={settings.tintColor === null}
                  className="w-full h-3 rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed
                    [&::-webkit-slider-runnable-track]:rounded-full
                    [&::-webkit-slider-runnable-track]:bg-white/20
                    [&::-webkit-slider-thumb]:appearance-none
                    [&::-webkit-slider-thumb]:w-6
                    [&::-webkit-slider-thumb]:h-6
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
                    [&::-moz-range-thumb]:w-6
                    [&::-moz-range-thumb]:h-6
                    [&::-moz-range-thumb]:rounded-full
                    [&::-moz-range-thumb]:bg-pink-400
                    [&::-moz-range-thumb]:border-0
                    [&::-moz-range-thumb]:shadow-lg
                    [&::-moz-range-thumb]:cursor-pointer"
                />
                <p className="text-sm text-white/40">
                  {settings.tintColor === null
                    ? 'Select a color above to enable the ring light'
                    : 'Drag to adjust the ring light brightness'}
                </p>
              </div>
            </div>
          )}

          {/* TIPS TAB */}
          {activeTab === 'tips' && (
            <div className="space-y-5">
              <p className="text-base text-white/60">Get the best photos with these tips</p>

              <ul className="space-y-5">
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
                  <li key={i} className="flex gap-4 items-start">
                    <span className="text-xl">{tip.emoji}</span>
                    <div>
                      <h4 className="text-base font-medium text-white/90">{tip.title}</h4>
                      <p className="text-sm text-white/50">{tip.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      {/* Reset button */}
      <button
        onClick={onReset}
        className="text-base text-white/40 hover:text-white/70 transition-colors py-3 text-center"
      >
        Reset to defaults
      </button>
    </div>
  );
}
