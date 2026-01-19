'use client';

interface RetakeComparisonProps {
  originalPhoto: string;
  newPhoto: string;
  onKeepOriginal: () => void;
  onUseNew: () => void;
}

/**
 * Side-by-side comparison UI for retake workflow
 * Shows original and new photo with action buttons
 */
export function RetakeComparison({
  originalPhoto,
  newPhoto,
  onKeepOriginal,
  onUseNew,
}: RetakeComparisonProps) {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Title */}
      <h2 className="text-xl font-semibold text-sage-500 text-center mb-4">
        Compare Photos
      </h2>

      {/* Side-by-side container */}
      <div className="flex gap-6 justify-center items-stretch">
        {/* Original photo column */}
        <div className="flex-1 flex flex-col items-center gap-3">
          <div className="aspect-[3/4] w-full rounded-card overflow-hidden shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={originalPhoto}
              alt="Original photo"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-sm font-medium text-sage-400">Original</span>
          <button
            onClick={onKeepOriginal}
            className="
              px-6 py-3 rounded-pill
              bg-cream-200 text-sage-500
              font-medium shadow-soft
              hover:bg-cream-300 transition-colors
            "
          >
            Keep Original
          </button>
        </div>

        {/* New photo column */}
        <div className="flex-1 flex flex-col items-center gap-3">
          <div className="aspect-[3/4] w-full rounded-card overflow-hidden shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={newPhoto}
              alt="New photo"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="text-sm font-medium text-sage-400">New</span>
          <button
            onClick={onUseNew}
            className="
              px-6 py-3 rounded-pill
              bg-blush-400 text-white
              font-medium shadow-soft
              hover:bg-blush-500 transition-colors
            "
          >
            Use New
          </button>
        </div>
      </div>
    </div>
  );
}
