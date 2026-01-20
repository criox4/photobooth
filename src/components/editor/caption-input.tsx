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
  /** Use dark theme styling */
  dark?: boolean;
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
  dark = false,
}: CaptionInputProps) {
  return (
    <div className="flex flex-col gap-3">
      <label
        htmlFor="caption-input"
        className={`text-base font-semibold ${dark ? 'text-white' : 'text-cream-300'}`}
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
        className={`
          w-full px-4 py-3 text-base
          font-sans
          transition-colors
          ${
            dark
              ? 'bg-white/10 border-2 border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:border-pink-400 focus:ring-2 focus:ring-pink-400/30'
              : 'bg-white border-2 border-cream-200 text-gray-900 focus:outline-none focus:border-blush-300 focus:ring-2 focus:ring-blush-200'
          }
        `}
        aria-describedby="caption-count"
      />
      <span
        id="caption-count"
        className={`text-sm text-right ${dark ? 'text-white/50' : 'text-cream-300'}`}
        aria-live="polite"
      >
        {value.length}/{maxLength}
      </span>
    </div>
  );
}
