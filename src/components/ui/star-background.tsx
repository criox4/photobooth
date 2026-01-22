'use client';

import { useMemo } from 'react';

interface StarBackgroundProps {
  className?: string;
}

/**
 * Seeded random number generator for deterministic star positions.
 * Same seed produces same star layout on every render.
 */
function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

/**
 * Generate CSS box-shadow string for star positions.
 * Each star is a point at (x, y) with the specified color.
 */
function generateStarShadow(
  count: number,
  maxX: number,
  maxY: number,
  seed: number,
  color: string = '#fff'
): string {
  const random = seededRandom(seed);
  const stars: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * maxX);
    const y = Math.floor(random() * maxY);
    stars.push(`${x}px ${y}px ${color}`);
  }
  return stars.join(', ');
}

/**
 * Static star background using CSS box-shadow technique.
 * Renders 350 stars across three layers (small, medium, large) for depth.
 * Position fixed, pointer-events-none for use as backdrop.
 */
export function StarBackground({ className = '' }: StarBackgroundProps) {
  // Memoize star positions - only calculate once per component instance
  const starLayers = useMemo(
    () => ({
      // Small stars: 200 x 1px - white dots
      small: generateStarShadow(200, 2000, 2000, 12345),
      // Medium stars: 100 x 2px - white dots
      medium: generateStarShadow(100, 2000, 2000, 67890),
      // Large stars: 50 x 3px - slight blue tint for depth
      large: generateStarShadow(50, 2000, 2000, 11111, 'oklch(0.95 0.05 200 / 0.8)'),
    }),
    []
  );

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Small stars - 1px with slow twinkle */}
      <div
        className="absolute w-[1px] h-[1px] animate-twinkle-slow"
        style={{
          boxShadow: starLayers.small,
          backgroundColor: 'transparent',
        }}
      />
      {/* Medium stars - 2px with medium twinkle */}
      <div
        className="absolute w-[2px] h-[2px] rounded-full animate-twinkle-medium"
        style={{
          boxShadow: starLayers.medium,
          backgroundColor: 'transparent',
        }}
      />
      {/* Large stars - 3px with blue tint and fast twinkle */}
      <div
        className="absolute w-[3px] h-[3px] rounded-full animate-twinkle-fast"
        style={{
          boxShadow: starLayers.large,
          backgroundColor: 'transparent',
        }}
      />
    </div>
  );
}
