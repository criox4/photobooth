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
 * Shows empty slots with large numbers and filled slots with captured images
 * Enhanced visual states for better feedback
 */
export function PhotoThumbnails({
  photos,
  totalSlots = 4,
  currentIndex,
  dark = false,
}: PhotoThumbnailsProps) {
  const slots = Array.from({ length: totalSlots }, (_, i) => i);

  return (
    <div className="flex gap-4 justify-center">
      {slots.map((slotIndex) => {
        const photo = photos[slotIndex];
        const isCurrentlyCapturing = currentIndex === slotIndex;
        const isCompleted = slotIndex < photos.length;
        const isUpcoming = slotIndex > photos.length;

        return (
          <div
            key={slotIndex}
            className={`
              relative w-16 h-20 rounded-2xl overflow-hidden transition-all duration-300
              ${
                isCurrentlyCapturing
                  ? 'ring-2 ring-pink-400 ring-offset-4 scale-110 shadow-lg'
                  : isCompleted
                    ? 'shadow-lg'
                    : 'shadow-md'
              }
            `}
            style={{
              backgroundColor: photo ? undefined : dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
              // @ts-expect-error Tailwind CSS custom property for ring-offset-color
              '--tw-ring-offset-color': dark ? 'rgba(0,0,0,0.4)' : 'white',
            }}
          >
            {photo ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={`Captured photo ${slotIndex + 1}`}
                  className="w-full h-full object-cover"
                  style={{ transform: 'scaleX(-1)' }}
                />
                {/* Checkmark overlay for completed photos */}
                <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-green-500 flex items-center justify-center shadow-md">
                  <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span
                  className={`text-2xl font-bold transition-all duration-300 ${
                    isCurrentlyCapturing
                      ? 'text-pink-400 scale-110'
                      : isUpcoming
                        ? dark
                          ? 'text-white/20'
                          : 'text-gray-300'
                        : dark
                          ? 'text-white/40'
                          : 'text-gray-400'
                  }`}
                >
                  {slotIndex + 1}
                </span>
              </div>
            )}

            {/* Pulsing ring for currently capturing slot */}
            {isCurrentlyCapturing && !photo && (
              <div className="absolute inset-0 rounded-2xl ring-2 ring-pink-400 animate-pulse" />
            )}
          </div>
        );
      })}
    </div>
  );
}
