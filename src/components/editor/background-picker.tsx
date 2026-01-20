'use client';

/**
 * Strip background color options matching design system palette
 */
export const STRIP_BACKGROUNDS = [
  { name: 'Cream', value: 'oklch(0.97 0.01 85)' },
  { name: 'Blush Pink', value: 'oklch(0.95 0.02 350)' },
  { name: 'Sage Green', value: 'oklch(0.95 0.02 140)' },
  { name: 'Lavender', value: 'oklch(0.95 0.02 290)' },
] as const;

interface BackgroundPickerProps {
  /** Currently selected background color value */
  selectedColor: string;
  /** Callback when a new color is selected */
  onColorChange: (color: string) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

/**
 * Background color picker for photostrip customization
 *
 * Displays a row of color swatches from the design palette.
 * Selected swatch shows a ring indicator.
 * Uses sharp corners per user decisions (no rounded corners).
 */
export function BackgroundPicker({
  selectedColor,
  onColorChange,
  dark = false,
}: BackgroundPickerProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-300'}`}>
        Background
      </label>
      <div className="flex gap-3">
        {STRIP_BACKGROUNDS.map((bg) => (
          <button
            key={bg.name}
            type="button"
            title={bg.name}
            onClick={() => onColorChange(bg.value)}
            className={`
              w-10 h-10 border-2 transition-all
              ${
                selectedColor === bg.value
                  ? dark
                    ? 'ring-2 ring-offset-2 ring-offset-transparent ring-pink-400 border-pink-400'
                    : 'ring-2 ring-offset-2 ring-blush-300 border-blush-400'
                  : dark
                    ? 'border-white/30 hover:border-white/50'
                    : 'border-cream-200 hover:border-cream-300'
              }
            `}
            style={{ backgroundColor: bg.value }}
            aria-label={`Select ${bg.name} background`}
            aria-pressed={selectedColor === bg.value}
          />
        ))}
      </div>
    </div>
  );
}
