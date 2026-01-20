'use client';

import { useSwipeable } from 'react-swipeable';
import { PHOTO_FILTER_PRESETS } from '@/lib/photo-filter-presets';
import { FilterButton } from './filter-button';

/**
 * FilterCarousel Component
 *
 * Swipeable filter selection UI with all filters visible.
 * Users can swipe left/right to navigate between filters,
 * or tap directly on a filter button to select it.
 *
 * Features:
 * - Touch swipe gestures via react-swipeable
 * - Mouse drag support for desktop
 * - Wrap-around navigation (last -> first, first -> last)
 * - Visual swipe hint text
 */

interface FilterCarouselProps {
  /** Currently selected filter index */
  selectedIndex: number;
  /** Callback when a filter is selected */
  onSelect: (index: number) => void;
  /** Photo URL for filter thumbnails */
  samplePhoto: string;
  /** Use dark theme styling */
  dark?: boolean;
}

export function FilterCarousel({
  selectedIndex,
  onSelect,
  samplePhoto,
  dark = false,
}: FilterCarouselProps) {
  const totalFilters = PHOTO_FILTER_PRESETS.length;

  // Navigate to next filter (wrap around)
  const goNext = () => {
    onSelect((selectedIndex + 1) % totalFilters);
  };

  // Navigate to previous filter (wrap around)
  const goPrevious = () => {
    onSelect((selectedIndex - 1 + totalFilters) % totalFilters);
  };

  // Configure swipe handlers
  const swipeHandlers = useSwipeable({
    onSwipedLeft: goNext,
    onSwipedRight: goPrevious,
    trackMouse: true,
    preventScrollOnSwipe: true,
  });

  return (
    <div className="flex flex-col items-center gap-1.5">
      {/* Filter buttons row with swipe handling */}
      <div
        {...swipeHandlers}
        className="flex items-center justify-center gap-2 py-1 px-2 cursor-grab active:cursor-grabbing"
      >
        {PHOTO_FILTER_PRESETS.map((preset, index) => (
          <FilterButton
            key={preset.id}
            preset={preset}
            isSelected={index === selectedIndex}
            onClick={() => onSelect(index)}
            samplePhoto={samplePhoto}
            dark={dark}
            compact
          />
        ))}
      </div>

      {/* Swipe hint */}
      <p className={`text-[10px] ${dark ? 'text-white/50' : 'text-studio-600'}`}>
        Swipe to change filter
      </p>
    </div>
  );
}
