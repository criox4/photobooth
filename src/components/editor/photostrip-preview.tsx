'use client';

/**
 * PhotostripPreview Component
 *
 * Displays 4 photos in a classic vertical photobooth strip layout.
 * Features:
 * - Photos stacked vertically with minimal gaps
 * - Thin decorative border around each photo (not thick Polaroid style)
 * - Background color customization (wraps entire strip)
 * - CSS filter applied to all photos with smooth transition
 * - Staggered slide-in animation
 * - Caption at bottom of entire strip only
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
}

export function PhotostripPreview({
  photos,
  cssFilter,
  backgroundColor,
  caption,
}: PhotostripPreviewProps) {
  return (
    <div
      className="flex flex-col"
      style={{
        backgroundColor,
        aspectRatio: '1 / 3',
        boxShadow: 'var(--shadow-elevated)',
        // Padding around the entire strip (colored background shows through)
        padding: '12px',
      }}
    >
      {/* Photos container - stacked with minimal gap */}
      <div className="flex flex-col gap-1 flex-1">
        {photos.map((photo, index) => (
          <div
            key={index}
            className="flex-1 relative animate-fly-in"
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: 'backwards',
            }}
          >
            {/* Thin decorative border around photo */}
            <div
              className="absolute inset-0"
              style={{
                border: '1px solid rgba(0, 0, 0, 0.1)',
              }}
            />
            <img
              src={photo}
              alt={`Photo ${index + 1}`}
              className="h-full w-full object-cover"
              style={{
                filter: cssFilter,
                transition: 'filter 300ms ease-out',
              }}
            />
          </div>
        ))}
      </div>

      {/* Caption - only at bottom of entire strip */}
      {caption && caption.trim() !== '' && (
        <div
          className="text-center text-sm pt-2 animate-fly-in"
          style={{
            color: 'var(--color-studio-700)',
            fontFamily: 'var(--font-sans)',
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
