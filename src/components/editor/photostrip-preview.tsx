'use client';

import { getLayoutById, type StripLayoutId } from '@/lib/strip-layouts';

/**
 * PhotostripPreview Component
 *
 * Displays 4 photos in various layout arrangements.
 * Features:
 * - Multiple layout options (classic, grid, big+small, side-by-side)
 * - Background color customization (wraps entire strip)
 * - CSS filter applied to all photos with smooth transition
 * - Staggered slide-in animation
 * - Caption at bottom of entire strip
 */

interface PhotostripPreviewProps {
  /** Array of 4 photo data URLs */
  photos: string[];
  /** CSS filter string to apply to all photos */
  cssFilter: string;
  /** Strip background color (CSS color value) */
  backgroundColor: string;
  /** Optional caption text at bottom of strip */
  caption?: string;
  /** Layout ID to use for photo arrangement */
  layout?: StripLayoutId;
  /** CSS font-family for caption text */
  captionFontFamily?: string;
}

export function PhotostripPreview({
  photos,
  cssFilter,
  backgroundColor,
  caption,
  layout = 'classic',
  captionFontFamily = 'var(--font-geist-sans)',
}: PhotostripPreviewProps) {
  const layoutConfig = getLayoutById(layout);
  const aspectRatio = layoutConfig?.aspectRatio || '1 / 3';

  return (
    <div
      className="flex flex-col"
      style={{
        backgroundColor,
        aspectRatio,
        boxShadow: 'var(--shadow-elevated)',
        padding: '12px',
      }}
    >
      {/* Photos container - layout varies based on selected layout */}
      <div className="flex-1">
        {layout === 'classic' && (
          <ClassicLayout photos={photos} cssFilter={cssFilter} />
        )}
        {layout === 'grid' && (
          <GridLayout photos={photos} cssFilter={cssFilter} />
        )}
        {layout === 'big-small' && (
          <BigSmallLayout photos={photos} cssFilter={cssFilter} />
        )}
        {layout === 'side-by-side' && (
          <SideBySideLayout photos={photos} cssFilter={cssFilter} />
        )}
      </div>

      {/* Caption - at bottom of entire strip */}
      {caption && caption.trim() !== '' && (
        <div
          className="text-center text-sm pt-2 animate-fly-in"
          style={{
            color: 'var(--color-studio-700)',
            fontFamily: captionFontFamily,
            animationDelay: '400ms',
            animationFillMode: 'backwards',
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
}

/**
 * Shared photo component with animation and filter
 */
function Photo({
  src,
  index,
  cssFilter,
  className = '',
}: {
  src: string;
  index: number;
  cssFilter: string;
  className?: string;
}) {
  return (
    <div
      className={`relative animate-fly-in ${className}`}
      style={{
        animationDelay: `${index * 100}ms`,
        animationFillMode: 'backwards',
      }}
    >
      {/* Thin decorative border around photo */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          border: '1px solid rgba(0, 0, 0, 0.1)',
        }}
      />
      <img
        src={src}
        alt={`Photo ${index + 1}`}
        className="h-full w-full object-cover"
        style={{
          filter: cssFilter,
          transition: 'filter 300ms ease-out',
        }}
      />
    </div>
  );
}

/**
 * Classic Strip Layout: 4 photos stacked vertically
 */
function ClassicLayout({
  photos,
  cssFilter,
}: {
  photos: string[];
  cssFilter: string;
}) {
  return (
    <div className="flex flex-col gap-1 h-full">
      {photos.map((photo, index) => (
        <Photo
          key={index}
          src={photo}
          index={index}
          cssFilter={cssFilter}
          className="flex-1"
        />
      ))}
    </div>
  );
}

/**
 * Grid Layout: 2x2 square grid
 */
function GridLayout({
  photos,
  cssFilter,
}: {
  photos: string[];
  cssFilter: string;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 h-full">
      {photos.map((photo, index) => (
        <Photo
          key={index}
          src={photo}
          index={index}
          cssFilter={cssFilter}
        />
      ))}
    </div>
  );
}

/**
 * Big + Small Layout: 1 large photo on left, 3 smaller stacked on right
 */
function BigSmallLayout({
  photos,
  cssFilter,
}: {
  photos: string[];
  cssFilter: string;
}) {
  return (
    <div className="flex gap-1 h-full">
      {/* Large photo on left (first photo) */}
      <Photo
        src={photos[0]}
        index={0}
        cssFilter={cssFilter}
        className="w-2/3"
      />
      {/* 3 smaller photos stacked on right */}
      <div className="flex flex-col gap-1 w-1/3">
        {photos.slice(1).map((photo, index) => (
          <Photo
            key={index + 1}
            src={photo}
            index={index + 1}
            cssFilter={cssFilter}
            className="flex-1"
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Side by Side Layout: 2 columns with 2 photos each
 */
function SideBySideLayout({
  photos,
  cssFilter,
}: {
  photos: string[];
  cssFilter: string;
}) {
  return (
    <div className="flex gap-1 h-full">
      {/* Left column: photos 0 and 1 */}
      <div className="flex flex-col gap-1 flex-1">
        <Photo
          src={photos[0]}
          index={0}
          cssFilter={cssFilter}
          className="flex-1"
        />
        <Photo
          src={photos[1]}
          index={1}
          cssFilter={cssFilter}
          className="flex-1"
        />
      </div>
      {/* Right column: photos 2 and 3 */}
      <div className="flex flex-col gap-1 flex-1">
        <Photo
          src={photos[2]}
          index={2}
          cssFilter={cssFilter}
          className="flex-1"
        />
        <Photo
          src={photos[3]}
          index={3}
          cssFilter={cssFilter}
          className="flex-1"
        />
      </div>
    </div>
  );
}
