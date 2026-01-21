'use client';

import { getLayoutById, type StripLayoutId } from '@/lib/strip-layouts';
import {
  type CaptionStyle,
  getCaptionFontSize,
  DEFAULT_CAPTION_STYLE,
} from '@/lib/caption-styles';

/**
 * PhotostripPreview Component
 *
 * Displays 4 photos in various layout arrangements.
 * Features:
 * - Multiple layout options (classic, grid, big+small, side-by-side)
 * - Background color customization (wraps entire strip)
 * - CSS filter applied to all photos with smooth transition
 * - Staggered slide-in animation
 * - Caption with customizable size, alignment, rotation, and position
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
  /** Caption styling options (size, alignment, rotation, position) */
  captionStyle?: CaptionStyle;
  /** Fixed width for the strip - useful for consistent sizing in containers */
  fixedWidth?: number;
  /** Fill available height - width will be calculated from aspect ratio */
  fillHeight?: boolean;
}

export function PhotostripPreview({
  photos,
  cssFilter,
  backgroundColor,
  caption,
  layout = 'classic',
  captionFontFamily = 'var(--font-geist-sans)',
  captionStyle = DEFAULT_CAPTION_STYLE,
  fixedWidth,
  fillHeight = false,
}: PhotostripPreviewProps) {
  const layoutConfig = getLayoutById(layout);
  const aspectRatio = layoutConfig?.aspectRatio || '1 / 3';

  // Get computed caption styles
  const captionFontSize = getCaptionFontSize(captionStyle.size);
  const captionAlignClass =
    captionStyle.alignment === 'left'
      ? 'text-left'
      : captionStyle.alignment === 'right'
        ? 'text-right'
        : 'text-center';

  // Render caption element with position-aware padding
  const captionPaddingClass = captionStyle.position === 'top' ? 'pb-2' : 'pt-2';
  const captionElement = caption && caption.trim() !== '' && (
    <div
      className={`${captionAlignClass} ${captionPaddingClass} animate-fly-in`}
      style={{
        color: 'var(--color-studio-700)',
        fontFamily: captionFontFamily,
        fontSize: `${captionFontSize}px`,
        transform: captionStyle.rotation !== 0 ? `rotate(${captionStyle.rotation}deg)` : undefined,
        marginTop: captionStyle.position === 'top' ? '-3px' : undefined,
        animationDelay: '400ms',
        animationFillMode: 'backwards',
      }}
    >
      {caption}
    </div>
  );

  // Sizing strategy depends on layout type:
  // - Classic (1:3 aspect ratio): Fill available height, compute width from aspect ratio
  // - Other layouts (3:4, 1:2): Use a reasonable max width, let height be determined by aspect ratio
  //
  // This is because:
  // - Classic strip is very tall/narrow - looks best when it fills viewport height
  // - Other layouts are more square/wide - should be constrained by width, not height
  const isClassicLayout = layout === 'classic';

  // Determine if background is a gradient (contains 'gradient')
  const isGradient = backgroundColor.includes('gradient');

  const containerStyle: React.CSSProperties = {
    // Use 'background' for gradients, 'backgroundColor' for solid colors
    ...(isGradient ? { background: backgroundColor } : { backgroundColor }),
    boxShadow: 'var(--shadow-elevated)',
    padding: '12px',
    aspectRatio,
    ...(fixedWidth ? { width: `${fixedWidth}px` } : {}),
    // fillHeight behavior differs by layout type
    ...(fillHeight && isClassicLayout
      ? { height: '100%', maxHeight: '100%', width: 'auto' }
      : {}),
    ...(fillHeight && !isClassicLayout
      ? { width: '100%', maxWidth: '380px', height: 'auto' }
      : {}),
  };

  return (
    <div
      className="flex flex-col"
      style={containerStyle}
    >
      {/* Caption at top if position is 'top' */}
      {captionStyle.position === 'top' && captionElement}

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

      {/* Caption at bottom if position is 'bottom' */}
      {captionStyle.position === 'bottom' && captionElement}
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
