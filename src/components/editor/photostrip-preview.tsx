'use client';

/**
 * PhotostripPreview Component
 *
 * Displays 4 photos in a vertical 2x6" strip layout with Polaroid-style frames.
 * Features:
 * - Classic vertical stack arrangement
 * - White Polaroid borders (larger at bottom like instant film)
 * - Background color customization
 * - CSS filter applied to all photos with smooth transition
 * - Staggered slide-in animation
 * - Optional caption at bottom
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
      className="flex flex-col gap-2 p-2"
      style={{
        backgroundColor,
        aspectRatio: '1 / 3',
        boxShadow: 'var(--shadow-elevated)',
      }}
    >
      {/* Photo frames */}
      {photos.map((photo, index) => (
        <div
          key={index}
          className="flex-1 bg-white animate-fly-in"
          style={{
            // Polaroid padding: sides 8px, top 8px, bottom 32px (larger like instant film)
            padding: '8px 8px 32px 8px',
            boxShadow: 'var(--shadow-soft)',
            animationDelay: `${index * 100}ms`,
            animationFillMode: 'backwards',
          }}
        >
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

      {/* Caption */}
      {caption && caption.trim() !== '' && (
        <div
          className="text-center text-sm py-2 animate-fly-in"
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
