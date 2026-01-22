'use client';

import { AdvancedToneControls } from '@/lib/filter-utils';

interface AdvancedToneControlsPanelProps {
  controls: AdvancedToneControls;
  onShadowsChange: (value: number) => void;
  onHighlightsChange: (value: number) => void;
  onBlackPointChange: (value: number) => void;
  onResetControl: (control: keyof AdvancedToneControls) => void;
}

/**
 * Panel for advanced tone controls (Shadows, Highlights, Black Point)
 *
 * Used as tab content within LightPanel. No collapsible header - parent handles tab switching.
 */
export function AdvancedToneControlsPanel({
  controls,
  onShadowsChange,
  onHighlightsChange,
  onBlackPointChange,
  onResetControl,
}: AdvancedToneControlsPanelProps) {
  // Format display value with +/- prefix
  const formatDisplayValue = (value: number) => {
    if (value > 0) return `+${value}`;
    return value.toString();
  };

  // Check if a control is modified from default
  const isModified = (control: keyof AdvancedToneControls) => {
    const defaults = { shadows: 0, highlights: 0, blackPoint: 0 };
    return controls[control] !== defaults[control];
  };

  return (
    <div className="space-y-6">
      {/* Shadows slider */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-base font-medium text-white/90">Shadows</label>
            {isModified('shadows') && (
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
              {formatDisplayValue(controls.shadows)}
            </span>
            {isModified('shadows') && (
              <button
                onClick={() => onResetControl('shadows')}
                className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Reset shadows"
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
          value={controls.shadows}
          min={-50}
          max={50}
          step={1}
          onChange={(e) => onShadowsChange(parseInt(e.target.value))}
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
          title="Adjust brightness of dark areas"
        />
      </div>

      {/* Highlights slider */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-base font-medium text-white/90">Highlights</label>
            {isModified('highlights') && (
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
              {formatDisplayValue(controls.highlights)}
            </span>
            {isModified('highlights') && (
              <button
                onClick={() => onResetControl('highlights')}
                className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Reset highlights"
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
          value={controls.highlights}
          min={-50}
          max={50}
          step={1}
          onChange={(e) => onHighlightsChange(parseInt(e.target.value))}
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
          title="Control brightness of light areas"
        />
      </div>

      {/* Black Point slider */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <label className="text-base font-medium text-white/90">Black Point</label>
            {isModified('blackPoint') && (
              <span className="w-1.5 h-1.5 rounded-full bg-pink-400" title="Modified from default" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base text-pink-400 font-semibold tabular-nums min-w-[3rem] text-right">
              {formatDisplayValue(controls.blackPoint)}
            </span>
            {isModified('blackPoint') && (
              <button
                onClick={() => onResetControl('blackPoint')}
                className="w-5 h-5 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
                aria-label="Reset black point"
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
          value={controls.blackPoint}
          min={-50}
          max={50}
          step={1}
          onChange={(e) => onBlackPointChange(parseInt(e.target.value))}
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
          title="Set the darkest tone"
        />
      </div>
    </div>
  );
}
