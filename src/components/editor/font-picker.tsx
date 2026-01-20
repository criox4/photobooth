'use client';

import { CAPTION_FONTS, type CaptionFontId } from '@/lib/caption-fonts';

interface FontPickerProps {
  /** Currently selected font ID */
  selectedFont: CaptionFontId;
  /** Callback when font selection changes */
  onFontChange: (fontId: CaptionFontId) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

/**
 * Font picker for caption text
 *
 * Displays available fonts with each option previewed in its own font style.
 * Uses sharp corners per project design decisions.
 */
export function FontPicker({
  selectedFont,
  onFontChange,
  dark = false,
}: FontPickerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2
        className={`text-sm font-semibold ${dark ? 'text-white' : 'text-cream-400'}`}
      >
        Caption Font
      </h2>
      <div className="flex flex-wrap gap-1.5">
        {CAPTION_FONTS.map((font) => {
          const isSelected = selectedFont === font.id;
          return (
            <button
              key={font.id}
              onClick={() => onFontChange(font.id)}
              className={`
                px-2 py-1.5 text-center transition-all duration-200
                ${
                  dark
                    ? isSelected
                      ? 'bg-pink-500/30 border-2 border-pink-400 ring-1 ring-pink-400/30'
                      : 'bg-white/5 border-2 border-white/10 hover:bg-white/10 hover:border-white/20'
                    : isSelected
                      ? 'bg-blush-100 border-2 border-blush-300 ring-1 ring-blush-200'
                      : 'bg-white border-2 border-cream-200 hover:border-cream-300'
                }
              `}
              aria-pressed={isSelected}
              aria-label={`Select ${font.name} font`}
            >
              <span
                className={`text-xs ${dark ? 'text-white' : 'text-gray-900'}`}
                style={{ fontFamily: font.fontFamily }}
              >
                {font.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
