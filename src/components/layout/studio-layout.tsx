'use client';

import { useMemo } from 'react';
import Link from 'next/link';

interface StudioLayoutProps {
  children: React.ReactNode;
  /** Warmth value (-1 to 1) for glow color temperature */
  warmth?: number;
  /** Optional tint color in oklch format */
  tintColor?: string | null;
  /** Glow intensity (0-1) */
  intensity?: number;
  /** Whether to show the edge glow (default: true) */
  glowEnabled?: boolean;
}

/**
 * Dark studio layout with full-viewport ring light effect
 * The glow emanates from all edges of the screen like macOS edge lighting
 * Creates an immersive photo studio atmosphere - no navbar for full immersion
 */
export function StudioLayout({
  children,
  warmth = 0,
  tintColor = null,
  intensity = 0.8,
  glowEnabled = true,
}: StudioLayoutProps) {
  // Calculate glow color based on warmth or tint
  const glowColor = useMemo(() => {
    if (tintColor) {
      // Use tint color with higher alpha for more visible glow
      const alpha = 0.5 + intensity * 0.4; // 0.5 to 0.9 range
      return tintColor.replace(')', ` / ${alpha})`);
    }

    // Calculate from warmth
    let hue: number;
    let chroma: number;
    const lightness = 0.75;

    if (warmth > 0) {
      // Warm: amber to orange
      hue = 45 - warmth * 20;
      chroma = 0.22 + warmth * 0.12;
    } else if (warmth < 0) {
      // Cool: blue
      const coolAmount = Math.abs(warmth);
      hue = 220 + coolAmount * 30;
      chroma = 0.2 + coolAmount * 0.15;
    } else {
      // Neutral warm
      hue = 45;
      chroma = 0.2;
    }

    const alpha = 0.5 + intensity * 0.4;
    return `oklch(${lightness} ${chroma} ${hue} / ${alpha})`;
  }, [warmth, tintColor, intensity]);

  // Build the full-viewport glow effect
  const viewportGlowStyle = useMemo(
    () => ({
      boxShadow: [
        // Primary edge glows
        `inset 0 150px 200px -60px ${glowColor}`,
        `inset 0 -150px 200px -60px ${glowColor}`,
        `inset 150px 0 200px -60px ${glowColor}`,
        `inset -150px 0 200px -60px ${glowColor}`,
        // Secondary deeper glows
        `inset 0 250px 350px -120px ${glowColor}`,
        `inset 0 -250px 350px -120px ${glowColor}`,
        `inset 250px 0 350px -120px ${glowColor}`,
        `inset -250px 0 350px -120px ${glowColor}`,
        // Corner enhancements
        `inset 120px 120px 180px -50px ${glowColor}`,
        `inset -120px 120px 180px -50px ${glowColor}`,
        `inset 120px -120px 180px -50px ${glowColor}`,
        `inset -120px -120px 180px -50px ${glowColor}`,
      ].join(', '),
    }),
    [glowColor]
  );

  return (
    // Explicit inline background color as fallback for Tailwind issues
    <div
      className="min-h-screen relative"
      style={{ backgroundColor: 'oklch(0.12 0.02 280)' }}
    >
      {/* Full-viewport glow layer - fades in when enabled */}
      <div
        className={`fixed inset-0 pointer-events-none transition-all duration-700 ease-out z-0 ${
          glowEnabled ? 'opacity-100' : 'opacity-0'
        }`}
        style={viewportGlowStyle}
        aria-hidden="true"
      />

      {/* Back button - top left corner, more prominent */}
      <Link
        href="/"
        className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 shadow-lg"
        aria-label="Exit studio mode"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-4 h-4"
        >
          <polyline points="15 18 9 12 15 6" />
        </svg>
        <span className="text-sm font-medium">Exit</span>
      </Link>

      {/* Main content - full height, no header */}
      <main className="relative z-10 min-h-screen flex items-center justify-center px-6 py-8">
        {children}
      </main>
    </div>
  );
}
