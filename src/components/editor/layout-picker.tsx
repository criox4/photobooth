'use client';

import { STRIP_LAYOUTS, type StripLayoutId } from '@/lib/strip-layouts';

interface LayoutPickerProps {
  /** Currently selected layout ID */
  selectedLayout: StripLayoutId;
  /** Callback when a new layout is selected */
  onLayoutChange: (layoutId: StripLayoutId) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

/**
 * Layout picker for photostrip customization
 *
 * Displays thumbnail icons representing each layout option.
 * Selected layout shows a ring indicator.
 * Uses sharp corners per project decisions (no rounded corners on swatches).
 */
export function LayoutPicker({
  selectedLayout,
  onLayoutChange,
  dark = false,
}: LayoutPickerProps) {
  return (
    <div className="flex flex-col gap-3">
      <label className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-300'}`}>
        Strip Layout
      </label>
      <div className="flex flex-wrap gap-2">
        {STRIP_LAYOUTS.map((layout) => (
          <button
            key={layout.id}
            type="button"
            title={`${layout.name}: ${layout.description}`}
            onClick={() => onLayoutChange(layout.id as StripLayoutId)}
            className={`
              flex flex-col items-center p-2 border transition-all
              ${
                selectedLayout === layout.id
                  ? dark
                    ? 'ring-2 ring-offset-2 ring-offset-transparent ring-pink-400 border-pink-400 bg-white/20'
                    : 'ring-2 ring-offset-2 ring-blush-300 border-blush-400 bg-white/80'
                  : dark
                    ? 'border-white/20 hover:border-white/40 bg-white/10'
                    : 'border-cream-200 hover:border-cream-300 bg-white/40'
              }
            `}
            aria-label={`Select ${layout.name} layout`}
            aria-pressed={selectedLayout === layout.id}
          >
            {/* Layout thumbnail icon */}
            <LayoutIcon layoutId={layout.id} dark={dark} />
            <span className={`text-xs mt-1.5 font-medium ${dark ? 'text-white/70' : 'text-studio-600'}`}>
              {layout.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Renders a simple icon representing the layout arrangement
 */
function LayoutIcon({ layoutId, dark = false }: { layoutId: string; dark?: boolean }) {
  const boxClass = dark ? 'bg-white/40' : 'bg-studio-300';
  const containerClass = 'w-10 h-12 flex';

  switch (layoutId) {
    case 'classic':
      // 4 boxes stacked vertically
      return (
        <div className={`${containerClass} flex-col gap-px`}>
          <div className={`${boxClass} flex-1`} />
          <div className={`${boxClass} flex-1`} />
          <div className={`${boxClass} flex-1`} />
          <div className={`${boxClass} flex-1`} />
        </div>
      );

    case 'grid':
      // 2x2 grid
      return (
        <div className={`${containerClass} flex-wrap gap-px`}>
          <div className={`${boxClass} w-[calc(50%-1px)] h-[calc(50%-1px)]`} />
          <div className={`${boxClass} w-[calc(50%-1px)] h-[calc(50%-1px)]`} />
          <div className={`${boxClass} w-[calc(50%-1px)] h-[calc(50%-1px)]`} />
          <div className={`${boxClass} w-[calc(50%-1px)] h-[calc(50%-1px)]`} />
        </div>
      );

    case 'big-small':
      // 1 large on left, 3 small stacked on right
      return (
        <div className={`${containerClass} gap-px`}>
          <div className={`${boxClass} w-6 h-full`} />
          <div className="flex flex-col gap-px flex-1">
            <div className={`${boxClass} flex-1`} />
            <div className={`${boxClass} flex-1`} />
            <div className={`${boxClass} flex-1`} />
          </div>
        </div>
      );

    case 'side-by-side':
      // 2 columns with 2 photos each
      return (
        <div className={`${containerClass} gap-px`}>
          <div className="flex flex-col gap-px flex-1">
            <div className={`${boxClass} flex-1`} />
            <div className={`${boxClass} flex-1`} />
          </div>
          <div className="flex flex-col gap-px flex-1">
            <div className={`${boxClass} flex-1`} />
            <div className={`${boxClass} flex-1`} />
          </div>
        </div>
      );

    default:
      return null;
  }
}
