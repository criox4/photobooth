'use client';

interface PhotoThumbnailsProps {
  /** Array of captured photo data URLs */
  photos: string[];
  /** Total number of slots to display (default: 4) */
  totalSlots?: number;
  /** Index of the slot currently being captured (for highlight) */
  currentIndex?: number;
  /** Use dark theme styling */
  dark?: boolean;
}

/**
 * Horizontal strip of photo thumbnail slots
 * Shows empty slots with numbers and filled slots with captured images
 */
export function PhotoThumbnails({
  photos,
  totalSlots = 4,
  currentIndex,
  dark = false,
}: PhotoThumbnailsProps) {
  const slots = Array.from({ length: totalSlots }, (_, i) => i);

  const emptyBgClass = dark ? 'bg-studio-800' : 'bg-cream-200';
  const ringClass = dark ? 'ring-2 ring-hot-pink' : 'ring-2 ring-blush-400';
  const numberClass = dark ? 'text-studio-600 text-sm font-medium' : 'text-cream-300 text-sm font-medium';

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
              ${!photo ? emptyBgClass : ''}
              ${isCurrentlyCapturing ? ringClass : ''}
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
                <span className={numberClass}>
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
