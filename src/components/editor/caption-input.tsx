'use client';

interface CaptionInputProps {
  /** Current caption text */
  value: string;
  /** Callback when caption text changes */
  onChange: (text: string) => void;
  /** Placeholder text for empty input */
  placeholder?: string;
  /** Maximum character length */
  maxLength?: number;
}

/**
 * Text input for photostrip caption
 *
 * Displays at the bottom of the photostrip for personalization.
 * Includes character count indicator.
 * Uses sharp corners per user decisions (no border-radius).
 */
export function CaptionInput({
  value,
  onChange,
  placeholder = 'Add a caption...',
  maxLength = 50,
}: CaptionInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor="caption-input"
        className="text-sm font-medium text-cream-300"
      >
        Caption
      </label>
      <input
        id="caption-input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="
          w-full px-3 py-2
          border-2 border-cream-200
          bg-white text-gray-900
          font-sans
          focus:outline-none focus:border-blush-300 focus:ring-2 focus:ring-blush-200
          transition-colors
        "
        aria-describedby="caption-count"
      />
      <span
        id="caption-count"
        className="text-xs text-cream-300 text-right"
        aria-live="polite"
      >
        {value.length}/{maxLength}
      </span>
    </div>
  );
}
