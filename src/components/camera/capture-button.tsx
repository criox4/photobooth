'use client';

interface CaptureButtonProps {
  onClick: () => void;
  disabled?: boolean;
  children?: React.ReactNode;
}

/**
 * Camera shutter-style capture button
 * Large circular button with inner white circle for shutter aesthetic
 * Uses hot-pink for better visibility on dark backgrounds
 */
export function CaptureButton({ onClick, disabled = false, children }: CaptureButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-20 h-20 rounded-full
        bg-hot-pink hover:bg-blush-500 active:bg-blush-600
        shadow-elevated transition-all duration-150
        flex items-center justify-center
        focus:ring-2 focus:ring-hot-pink/50 focus:ring-offset-2 focus:ring-offset-studio-950 focus:outline-none
        ${disabled ? 'opacity-50 cursor-not-allowed hover:bg-hot-pink' : ''}
      `}
      aria-label="Capture photo"
    >
      {children ?? (
        <div className="w-16 h-16 rounded-full bg-white" />
      )}
    </button>
  );
}
