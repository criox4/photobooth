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
  // Calculate glow color based on warmth or tint - INCREASED intensity multipliers
  const glowColor = useMemo(() => {
    if (tintColor) {
      // Use tint color with higher alpha for more visible glow
      const alpha = 0.5 + (intensity * 0.4); // 0.5 to 0.9 range
      return tintColor.replace(')', ` / ${alpha})`);
    }

    // Calculate from warmth
    let hue: number;
    let chroma: number;
    const lightness = 0.7; // Brighter

    if (warmth > 0) {
      // Warm: amber to orange
      hue = 45 - warmth * 20;
      chroma = 0.2 + warmth * 0.1; // More saturated
    } else if (warmth < 0) {
      // Cool: blue
      const coolAmount = Math.abs(warmth);
      hue = 220 + coolAmount * 30;
      chroma = 0.18 + coolAmount * 0.12; // More saturated
    } else {
      // Neutral warm
      hue = 45;
      chroma = 0.18;
    }

    const alpha = 0.45 + (intensity * 0.35); // 0.45 to 0.8 range
    return `oklch(${lightness} ${chroma} ${hue} / ${alpha})`;
  }, [warmth, tintColor, intensity]);

  // Build the full-viewport glow effect - LARGER spread and more layers
  const viewportGlowStyle = useMemo(() => ({
    boxShadow: [
      // Primary edge glows - larger spread
      `inset 0 120px 180px -50px ${glowColor}`,
      `inset 0 -120px 180px -50px ${glowColor}`,
      `inset 120px 0 180px -50px ${glowColor}`,
      `inset -120px 0 180px -50px ${glowColor}`,
      // Secondary edge glows - softer spread
      `inset 0 200px 300px -100px ${glowColor}`,
      `inset 0 -200px 300px -100px ${glowColor}`,
      `inset 200px 0 300px -100px ${glowColor}`,
      `inset -200px 0 300px -100px ${glowColor}`,
      // Corner enhancements
      `inset 100px 100px 150px -40px ${glowColor}`,
      `inset -100px 100px 150px -40px ${glowColor}`,
      `inset 100px -100px 150px -40px ${glowColor}`,
      `inset -100px -100px 150px -40px ${glowColor}`,
    ].join(', '),
  }), [glowColor]);

  return (
    <div className="min-h-screen bg-studio-950 relative">
      {/* Full-viewport glow layer - fades in when enabled */}
      <div
        className={`fixed inset-0 pointer-events-none transition-all duration-700 ease-out z-0 ${
          glowEnabled ? 'opacity-100' : 'opacity-0'
        }`}
        style={viewportGlowStyle}
        aria-hidden="true"
      />

      {/* Close button - top right corner */}
      <Link
        href="/"
        className="fixed top-4 right-4 z-50 p-3 rounded-full bg-studio-900/80 border border-studio-800 text-studio-600 hover:text-cream-200 hover:bg-studio-800 transition-colors backdrop-blur-sm"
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
          className="w-5 h-5"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </Link>

      {/* Main content - full height, no header */}
      <main className="relative z-10 min-h-screen flex items-center justify-center px-4 py-8">
        {children}
      </main>
    </div>
  );
}
