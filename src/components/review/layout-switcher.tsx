'use client';

export type LayoutMode = 'grid' | 'vertical' | 'horizontal';

interface LayoutSwitcherProps {
  layout: LayoutMode;
  onLayoutChange: (layout: LayoutMode) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

const layouts: { mode: LayoutMode; label: string; icon: React.ReactNode }[] = [
  {
    mode: 'grid',
    label: '2x2 Grid',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5"
      >
        {/* 2x2 grid of squares */}
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="8" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
        <rect x="13" y="13" width="8" height="8" rx="1" />
      </svg>
    ),
  },
  {
    mode: 'vertical',
    label: 'Vertical Strip',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5"
      >
        {/* 4 stacked horizontal bars */}
        <rect x="4" y="2" width="16" height="4" rx="1" />
        <rect x="4" y="8" width="16" height="4" rx="1" />
        <rect x="4" y="14" width="16" height="4" rx="1" />
        <rect x="4" y="20" width="16" height="2" rx="1" />
      </svg>
    ),
  },
  {
    mode: 'horizontal',
    label: 'Horizontal Row',
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="size-5"
      >
        {/* 4 side-by-side vertical bars */}
        <rect x="2" y="4" width="4" height="16" rx="1" />
        <rect x="8" y="4" width="4" height="16" rx="1" />
        <rect x="14" y="4" width="4" height="16" rx="1" />
        <rect x="20" y="4" width="2" height="16" rx="1" />
      </svg>
    ),
  },
];

export function LayoutSwitcher({ layout, onLayoutChange, dark = false }: LayoutSwitcherProps) {
  const getButtonClass = (isActive: boolean) => {
    if (dark) {
      return isActive
        ? 'bg-hot-pink/20 text-hot-pink shadow-soft'
        : 'bg-studio-800 text-studio-600 hover:bg-studio-700 hover:text-cream-200';
    }
    return isActive
      ? 'bg-blush-100 text-blush-500 shadow-soft'
      : 'bg-cream-100 text-sage-400 hover:bg-cream-200 hover:text-sage-500';
  };

  return (
    <div className="flex gap-2 justify-center">
      {layouts.map(({ mode, label, icon }) => {
        const isActive = layout === mode;
        return (
          <button
            key={mode}
            type="button"
            onClick={() => onLayoutChange(mode)}
            aria-label={label}
            aria-pressed={isActive}
            className={`p-2 rounded-lg transition-all duration-200 ${getButtonClass(isActive)}`}
          >
            {icon}
          </button>
        );
      })}
    </div>
  );
}
