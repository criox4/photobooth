'use client';

interface LightSliderProps {
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

/**
 * Styled range slider component for light controls
 *
 * Features:
 * - Label with icon at top
 * - Custom styled track and thumb
 * - Smooth hover/active states
 */
export function LightSlider({
  label,
  icon,
  value,
  min,
  max,
  step,
  onChange,
}: LightSliderProps) {
  return (
    <div className="flex flex-col gap-2">
      {/* Label with icon */}
      <div className="flex items-center gap-2 text-sm font-medium text-sage-500">
        {icon}
        <span>{label}</span>
      </div>

      {/* Range slider */}
      <input
        type="range"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="light-slider w-full h-2 rounded-full bg-cream-200 cursor-pointer appearance-none
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-5
          [&::-webkit-slider-thumb]:h-5
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-blush-400
          [&::-webkit-slider-thumb]:shadow-card
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:duration-150
          [&::-webkit-slider-thumb]:hover:scale-110
          [&::-moz-range-thumb]:appearance-none
          [&::-moz-range-thumb]:w-5
          [&::-moz-range-thumb]:h-5
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-blush-400
          [&::-moz-range-thumb]:shadow-card
          [&::-moz-range-thumb]:cursor-pointer
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:transition-transform
          [&::-moz-range-thumb]:duration-150
          [&::-moz-range-thumb]:hover:scale-110"
      />
    </div>
  );
}
