'use client';

import { useState, useEffect } from 'react';
import { LayoutSwitcher, LayoutMode } from './layout-switcher';
import { PhotoSlot } from './photo-slot';

interface PhotoGridProps {
  photos: string[];
  onRetake?: (index: number) => void;
  /** Use dark theme styling */
  dark?: boolean;
}

const containerClasses: Record<LayoutMode, string> = {
  grid: 'grid grid-cols-2 gap-4 max-w-md mx-auto',
  vertical: 'flex flex-col gap-3 items-center max-w-32 mx-auto',
  horizontal: 'flex flex-row gap-3 justify-center items-center overflow-x-auto',
};

const slotClasses: Record<LayoutMode, string> = {
  grid: 'aspect-[3/4] w-full',
  vertical: 'aspect-[3/4] w-full',
  horizontal: 'aspect-[3/4] h-48 flex-shrink-0',
};

export function PhotoGrid({ photos, onRetake, dark = false }: PhotoGridProps) {
  const [layout, setLayout] = useState<LayoutMode>('grid');
  const [isHydrated, setIsHydrated] = useState(false);

  // Load layout from localStorage on mount (client-side only)
  useEffect(() => {
    const savedLayout = localStorage.getItem('reviewLayout') as LayoutMode | null;
    if (savedLayout && ['grid', 'vertical', 'horizontal'].includes(savedLayout)) {
      setLayout(savedLayout);
    }
    setIsHydrated(true);
  }, []);

  // Save layout to localStorage when it changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('reviewLayout', layout);
    }
  }, [layout, isHydrated]);

  const handleLayoutChange = (newLayout: LayoutMode) => {
    setLayout(newLayout);
  };

  return (
    <div className="space-y-6">
      {/* Layout Switcher */}
      <LayoutSwitcher layout={layout} onLayoutChange={handleLayoutChange} dark={dark} />

      {/* Photo Container */}
      <div className={containerClasses[layout]}>
        {photos.map((photo, index) => (
          <div
            key={index}
            className={`
              ${slotClasses[layout]}
              opacity-0 animate-fly-in
            `}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <PhotoSlot
              photo={photo}
              index={index}
              onRetake={onRetake || (() => {})}
              className="w-full h-full"
              dark={dark}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
