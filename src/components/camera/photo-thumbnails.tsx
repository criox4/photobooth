'use client';

interface PhotoThumbnailsProps {
  /** Array of captured photo data URLs */
  photos: string[];
  /** Total number of slots to display (default: 4) */
  totalSlots?: number;
  /** Index of the slot currently being captured (for highlight) */
  currentIndex?: number;
}

/**
 * Horizontal strip of photo thumbnail slots
 * Shows empty slots with numbers and filled slots with captured images
 */
export function PhotoThumbnails({
  photos,
  totalSlots = 4,
  currentIndex,
}: PhotoThumbnailsProps) {
  const slots = Array.from({ length: totalSlots }, (_, i) => i);

  return (
    <div className="flex gap-3 justify-center">
      {slots.map((slotIndex) => {
        const photo = photos[slotIndex];
        const isCurrentlyCapturing = currentIndex === slotIndex;

        return (
          <div
            key={slotIndex}
            className={`
              w-16 aspect-[3/4] rounded-lg overflow-hidden shadow-card
              ${!photo ? 'bg-cream-200' : ''}
              ${isCurrentlyCapturing ? 'ring-2 ring-blush-400' : ''}
            `}
          >
            {photo ? (
              <img
                src={photo}
                alt={`Captured photo ${slotIndex + 1}`}
                className="w-full h-full object-cover"
                style={{ transform: 'scaleX(-1)' }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-cream-300 text-sm font-medium">
                  {slotIndex + 1}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
