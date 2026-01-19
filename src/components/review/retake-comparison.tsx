'use client';

interface RetakeComparisonProps {
  originalPhoto: string;
  newPhoto: string;
  onKeepOriginal: () => void;
  onUseNew: () => void;
  /** Use dark theme styling */
  dark?: boolean;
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
  dark = false,
}: RetakeComparisonProps) {
  const titleClass = dark
    ? 'text-xl font-semibold text-cream-100 text-center mb-4'
    : 'text-xl font-semibold text-sage-500 text-center mb-4';

  const labelClass = dark
    ? 'text-sm font-medium text-studio-600'
    : 'text-sm font-medium text-sage-400';

  const secondaryButtonClass = dark
    ? 'px-6 py-3 rounded-pill bg-studio-800 text-cream-200 font-medium shadow-soft hover:bg-studio-700 transition-colors border border-studio-700'
    : 'px-6 py-3 rounded-pill bg-cream-200 text-sage-500 font-medium shadow-soft hover:bg-cream-300 transition-colors';

  const primaryButtonClass = dark
    ? 'px-6 py-3 rounded-pill bg-hot-pink text-white font-medium shadow-soft hover:bg-blush-500 transition-colors'
    : 'px-6 py-3 rounded-pill bg-blush-400 text-white font-medium shadow-soft hover:bg-blush-500 transition-colors';

  return (
    <div className="max-w-2xl mx-auto">
      {/* Title */}
      <h2 className={titleClass}>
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
          <span className={labelClass}>Original</span>
          <button onClick={onKeepOriginal} className={secondaryButtonClass}>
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
          <span className={labelClass}>New</span>
          <button onClick={onUseNew} className={primaryButtonClass}>
            Use New
          </button>
        </div>
      </div>
    </div>
  );
}
