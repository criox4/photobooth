'use client';

import type { PhotoFilterPreset } from '@/lib/photo-filter-presets';

/**
 * FilterButton Component
 *
 * Individual filter option button with a preview thumbnail.
 * Shows a sample photo with the filter applied and the filter name below.
 * Selected state shows a ring indicator with slight scale increase.
 */

interface FilterButtonProps {
  /** The filter preset to display */
  preset: PhotoFilterPreset;
  /** Whether this filter is currently selected */
  isSelected: boolean;
  /** Callback when button is clicked */
  onClick: () => void;
  /** Photo URL for thumbnail preview */
  samplePhoto: string;
  /** Use dark theme styling */
  dark?: boolean;
}

export function FilterButton({
  preset,
  isSelected,
  onClick,
  samplePhoto,
  dark = false,
}: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 transition-transform duration-150"
      style={{
        transform: isSelected ? 'scale(1.08)' : 'scale(1)',
      }}
    >
      {/* Preview thumbnail */}
      <div
        className="w-16 h-16 overflow-hidden"
        style={{
          outline: isSelected ? '3px solid var(--color-hot-pink)' : '2px solid transparent',
          outlineOffset: '2px',
        }}
      >
        <img
          src={samplePhoto}
          alt={`${preset.name} filter preview`}
          className="w-full h-full object-cover"
          style={{
            filter: preset.cssFilter,
          }}
        />
      </div>

      {/* Filter name */}
      <span
        className="text-xs font-medium"
        style={{
          color: isSelected
            ? 'var(--color-hot-pink)'
            : dark
              ? 'rgba(255, 255, 255, 0.7)'
              : 'var(--color-studio-600)',
        }}
      >
        {preset.name}
      </span>
    </button>
  );
}
