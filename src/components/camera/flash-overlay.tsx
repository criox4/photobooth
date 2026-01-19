'use client';

interface FlashOverlayProps {
  /** Whether to show the flash effect */
  show: boolean;
  /** Key for forcing animation restart on each capture */
  flashKey?: number;
}

/**
 * Edge glow flash overlay for capture feedback
 * Renders an inward-pulse glow effect from edges when capturing
 * Uses key prop to force animation restart on subsequent captures
 */
export function FlashOverlay({ show, flashKey }: FlashOverlayProps) {
  if (!show) {
    return null;
  }

  return (
    <div
      key={flashKey}
      className="absolute inset-0 pointer-events-none animate-edge-glow"
      aria-hidden="true"
    />
  );
}
