'use client';

import { useState } from 'react';
import { getStickersByCategory, type Sticker } from '@/lib/sticker-assets';

interface StickerPickerProps {
  onStickerSelect: (stickerId: string) => void;
  dark?: boolean;
}

type StickerCategory = Sticker['category'];

const CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'flork', label: 'Flork' },
  { id: 'food', label: 'Food' },
  { id: 'fun', label: 'Fun' },
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'love', label: 'Love' },
  { id: 'moods', label: 'Moods' },
  { id: 'nature', label: 'Nature' },
  { id: 'space', label: 'Space' },
];

/**
 * Sticker selection panel with category tabs
 *
 * Displays stickers in a grid, filtered by category (Kawaii/Space).
 * Click on a sticker to add it to the canvas.
 */
export function StickerPicker({ onStickerSelect, dark = false }: StickerPickerProps) {
  const [activeCategory, setActiveCategory] = useState<StickerCategory>('kawaii');

  const filteredStickers = getStickersByCategory(activeCategory);

  return (
    <div className="flex flex-col gap-3">
      <label className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-300'}`}>
        Stickers
      </label>

      {/* Category tabs */}
      <div className="flex gap-1 overflow-x-auto scrollbar-none pb-1">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`
              px-3 py-1.5 text-sm font-medium transition-all whitespace-nowrap flex-shrink-0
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

      {/* Sticker grid with scroll */}
      <div className="max-h-[320px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
        <div className="grid grid-cols-3 gap-2 pr-1">
          {filteredStickers.map((sticker) => (
            <button
              key={sticker.id}
              type="button"
              title={sticker.name}
              onClick={() => onStickerSelect(sticker.id)}
              className={`
                w-[60px] h-[60px] flex items-center justify-center
                rounded-lg transition-all
                ${
                  dark
                    ? 'bg-white/20 backdrop-blur-sm hover:bg-white/30 hover:ring-2 hover:ring-white/40'
                    : 'bg-cream-100/80 backdrop-blur-sm hover:bg-cream-200 hover:ring-2 hover:ring-cream-300'
                }
                hover:scale-110
              `}
              aria-label={`Add ${sticker.name} sticker`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sticker.src}
                alt={sticker.name}
                className="w-10 h-10 object-contain"
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
