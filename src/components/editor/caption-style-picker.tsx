'use client';

import {
  type CaptionStyle,
  type CaptionSize,
  type CaptionAlignment,
  type CaptionPosition,
  CAPTION_SIZES,
  CAPTION_ALIGNMENTS,
  CAPTION_POSITIONS,
  ROTATION_MIN,
  ROTATION_MAX,
} from '@/lib/caption-styles';

interface CaptionStylePickerProps {
  /** Current caption style configuration */
  style: CaptionStyle;
  /** Callback when style changes */
  onStyleChange: (style: CaptionStyle) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

/**
 * Caption style picker for font size, alignment, rotation, and position
 *
 * Compact layout using icons and small controls.
 * Follows project patterns with sharp corners.
 */
export function CaptionStylePicker({
  style,
  onStyleChange,
  dark = false,
}: CaptionStylePickerProps) {
  const updateStyle = (updates: Partial<CaptionStyle>) => {
    onStyleChange({ ...style, ...updates });
  };

  return (
    <div className="flex flex-col gap-4">
      <h2
        className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-400'}`}
      >
        Caption Style
      </h2>

      {/* Size and Position on same row */}
      <div className="flex gap-4">
        {/* Font Size */}
        <div className="flex-1 flex flex-col gap-2">
          <label
            className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-cream-300'}`}
          >
            Size
          </label>
          <div className="flex gap-1">
            {(Object.keys(CAPTION_SIZES) as CaptionSize[]).map((size) => {
              const isSelected = style.size === size;
              return (
                <button
                  key={size}
                  onClick={() => updateStyle({ size })}
                  className={`
                    flex-1 py-2.5 text-sm font-medium transition-all duration-200
                    ${
                      dark
                        ? isSelected
                          ? 'bg-pink-500/30 border-2 border-pink-400'
                          : 'bg-white/5 border-2 border-white/10 hover:bg-white/10 hover:border-white/20'
                        : isSelected
                          ? 'bg-blush-100 border-2 border-blush-300'
                          : 'bg-white border-2 border-cream-200 hover:border-cream-300'
                    }
                  `}
                  aria-pressed={isSelected}
                >
                  <span className={dark ? 'text-white' : 'text-gray-900'}>
                    {CAPTION_SIZES[size].label.charAt(0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Position */}
        <div className="flex-1 flex flex-col gap-2">
          <label
            className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-cream-300'}`}
          >
            Position
          </label>
          <div className="flex gap-1">
            {CAPTION_POSITIONS.map((position) => {
              const isSelected = style.position === position;
              return (
                <button
                  key={position}
                  onClick={() => updateStyle({ position })}
                  className={`
                    flex-1 py-2.5 flex items-center justify-center gap-1 transition-all duration-200
                    ${
                      dark
                        ? isSelected
                          ? 'bg-pink-500/30 border-2 border-pink-400'
                          : 'bg-white/5 border-2 border-white/10 hover:bg-white/10 hover:border-white/20'
                        : isSelected
                          ? 'bg-blush-100 border-2 border-blush-300'
                          : 'bg-white border-2 border-cream-200 hover:border-cream-300'
                    }
                  `}
                  aria-pressed={isSelected}
                  aria-label={`Position at ${position}`}
                >
                  <PositionIcon
                    position={position}
                    className={`w-5 h-5 ${dark ? 'text-white' : 'text-gray-700'}`}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Alignment and Slant on same row */}
      <div className="flex gap-4">
        {/* Alignment */}
        <div className="flex flex-col gap-2">
          <label
            className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-cream-300'}`}
          >
            Align
          </label>
          <div className="flex gap-1">
            {CAPTION_ALIGNMENTS.map((alignment) => {
              const isSelected = style.alignment === alignment;
              return (
                <button
                  key={alignment}
                  onClick={() => updateStyle({ alignment })}
                  className={`
                    p-2.5 flex items-center justify-center transition-all duration-200
                    ${
                      dark
                        ? isSelected
                          ? 'bg-pink-500/30 border-2 border-pink-400'
                          : 'bg-white/5 border-2 border-white/10 hover:bg-white/10 hover:border-white/20'
                        : isSelected
                          ? 'bg-blush-100 border-2 border-blush-300'
                          : 'bg-white border-2 border-cream-200 hover:border-cream-300'
                    }
                  `}
                  aria-pressed={isSelected}
                  aria-label={`Align ${alignment}`}
                >
                  <AlignmentIcon
                    alignment={alignment}
                    className={`w-5 h-5 ${dark ? 'text-white' : 'text-gray-700'}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Rotation/Slant */}
        <div className="flex-1 flex flex-col gap-2 min-w-0">
          <div className="flex items-center justify-between">
            <label
              className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-cream-300'}`}
            >
              Slant
            </label>
            <span
              className={`text-xs tabular-nums ${dark ? 'text-white/50' : 'text-cream-200'}`}
            >
              {style.rotation > 0 ? '+' : ''}
              {style.rotation}deg
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs ${dark ? 'text-white/40' : 'text-cream-200'}`}
            >
              {ROTATION_MIN}
            </span>
            <input
              type="range"
              min={ROTATION_MIN}
              max={ROTATION_MAX}
              step={1}
              value={style.rotation}
              onChange={(e) => updateStyle({ rotation: parseInt(e.target.value) })}
              className={`
                flex-1 h-2 appearance-none cursor-pointer
                ${dark ? 'bg-white/10' : 'bg-cream-200'}
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-pink-500
                [&::-webkit-slider-thumb]:cursor-pointer
                [&::-webkit-slider-thumb]:shadow-md
                [&::-moz-range-thumb]:appearance-none
                [&::-moz-range-thumb]:w-4
                [&::-moz-range-thumb]:h-4
                [&::-moz-range-thumb]:rounded-full
                [&::-moz-range-thumb]:bg-pink-500
                [&::-moz-range-thumb]:cursor-pointer
                [&::-moz-range-thumb]:border-0
                [&::-moz-range-thumb]:shadow-md
              `}
            />
            <span
              className={`text-xs ${dark ? 'text-white/40' : 'text-cream-200'}`}
            >
              +{ROTATION_MAX}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Alignment icons (inline SVG per project pattern)
 */
function AlignmentIcon({
  alignment,
  className,
}: {
  alignment: CaptionAlignment;
  className?: string;
}) {
  switch (alignment) {
    case 'left':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="15" y2="12" />
          <line x1="3" y1="18" x2="18" y2="18" />
        </svg>
      );
    case 'center':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="6" y1="12" x2="18" y2="12" />
          <line x1="4" y1="18" x2="20" y2="18" />
        </svg>
      );
    case 'right':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="9" y1="12" x2="21" y2="12" />
          <line x1="6" y1="18" x2="21" y2="18" />
        </svg>
      );
  }
}

/**
 * Position icons (inline SVG per project pattern)
 */
function PositionIcon({
  position,
  className,
}: {
  position: CaptionPosition;
  className?: string;
}) {
  switch (position) {
    case 'top':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="7" y1="8" x2="17" y2="8" />
        </svg>
      );
    case 'bottom':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
        >
          <rect x="3" y="3" width="18" height="18" rx="2" />
          <line x1="7" y1="16" x2="17" y2="16" />
        </svg>
      );
  }
}
