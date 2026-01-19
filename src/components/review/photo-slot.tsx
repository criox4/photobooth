'use client';

interface PhotoSlotProps {
  photo: string;
  index: number;
  onRetake: (index: number) => void;
  className?: string;
}

/**
 * Photo slot with hover overlay for retake action
 * Shows photo with darkened overlay and retake button on hover
 */
export function PhotoSlot({ photo, index, onRetake, className = '' }: PhotoSlotProps) {
  return (
    <div
      className={`group relative rounded-card overflow-hidden shadow-card ${className}`}
    >
      {/* Photo image */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={photo}
        alt={`Captured photo ${index + 1}`}
        className="w-full h-full object-cover"
      />

      {/* Hover overlay with retake button */}
      <div
        className="
          absolute inset-0 bg-black/40
          opacity-0 group-hover:opacity-100
          transition-opacity duration-200
          flex items-center justify-center
        "
      >
        <button
          onClick={() => onRetake(index)}
          className="
            px-4 py-2
            bg-white rounded-pill
            shadow-soft font-medium text-sage-500
            hover:bg-cream-100 transition-colors
          "
        >
          Retake
        </button>
      </div>
    </div>
  );
}
