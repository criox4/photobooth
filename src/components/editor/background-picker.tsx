'use client';

import { useState } from 'react';
import {
  STRIP_BACKGROUNDS,
  BACKGROUND_CATEGORIES,
  type BackgroundCategory,
} from '@/lib/strip-backgrounds';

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
 * Displays backgrounds organized by category (Simple, Space).
 * Simple backgrounds are solid colors, Space backgrounds include gradients.
 * Selected swatch shows a ring indicator.
 * Uses sharp corners per user decisions (no rounded corners).
 */
export function BackgroundPicker({
  selectedColor,
  onColorChange,
  dark = false,
}: BackgroundPickerProps) {
  const [activeCategory, setActiveCategory] = useState<BackgroundCategory>('simple');

  // Filter backgrounds by active category
  const filteredBackgrounds = STRIP_BACKGROUNDS.filter((bg) => bg.category === activeCategory);

  // Check if value is a gradient (for proper CSS property)
  const isGradient = (value: string) => value.includes('gradient');

  return (
    <div className="flex flex-col gap-3">
      <label className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-300'}`}>
        Background
      </label>

      {/* Category tabs */}
      <div className="flex gap-1">
        {BACKGROUND_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`
              px-3 py-1.5 text-sm font-medium transition-all
              ${
                activeCategory === cat.id
                  ? dark
                    ? 'bg-white/20 text-white border-b-2 border-pink-400'
                    : 'bg-blush-100 text-blush-400 border-b-2 border-blush-400'
                  : dark
                    ? 'bg-transparent text-white/60 hover:bg-white/10 hover:text-white/80'
                    : 'bg-transparent text-cream-300 hover:bg-cream-100 hover:text-cream-400'
              }
            `}
            aria-pressed={activeCategory === cat.id}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Background swatches grid */}
      <div className="flex flex-wrap gap-3">
        {filteredBackgrounds.map((bg) => (
          <button
            key={bg.id}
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
            style={
              isGradient(bg.value) ? { background: bg.value } : { backgroundColor: bg.value }
            }
            aria-label={`Select ${bg.name} background`}
            aria-pressed={selectedColor === bg.value}
          />
        ))}
      </div>
    </div>
  );
}
