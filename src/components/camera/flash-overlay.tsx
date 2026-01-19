'use client';

interface FlashOverlayProps {
  /** Whether to show the flash effect */
  show: boolean;
}

/**
 * Full-screen white flash overlay for capture feedback
 * Renders only when show is true, using the flash animation
 */
export function FlashOverlay({ show }: FlashOverlayProps) {
  if (!show) {
    return null;
  }

  return (
    <div
      className="absolute inset-0 bg-white pointer-events-none animate-flash"
      aria-hidden="true"
    />
  );
}
