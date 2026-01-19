'use client';

interface CountdownOverlayProps {
  /** Current countdown number to display (3, 2, 1) */
  seconds: number;
}

/**
 * Full-screen overlay displaying animated countdown number
 * Uses key prop on number to restart animation when seconds change
 */
export function CountdownOverlay({ seconds }: CountdownOverlayProps) {
  // Don't render when countdown is complete or not started
  if (!seconds || seconds <= 0) {
    return null;
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
      <span
        key={seconds}
        className="text-9xl font-bold text-white drop-shadow-lg animate-countdown"
        style={{ textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}
      >
        {seconds}
      </span>
    </div>
  );
}
