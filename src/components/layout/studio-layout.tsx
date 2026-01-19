'use client';

import { useMemo } from 'react';

interface StudioLayoutProps {
  children: React.ReactNode;
  /** Warmth value (-1 to 1) for glow color temperature */
  warmth?: number;
  /** Optional tint color in oklch format */
  tintColor?: string | null;
  /** Glow intensity (0-1) */
  intensity?: number;
}

/**
 * Dark studio layout with full-viewport ring light effect
 * The glow emanates from all edges of the screen like macOS edge lighting
 * Creates an immersive photo studio atmosphere
 */
export function StudioLayout({
  children,
  warmth = 0,
  tintColor = null,
  intensity = 0.8,
}: StudioLayoutProps) {
  // Calculate glow color based on warmth or tint
  const glowColor = useMemo(() => {
    if (tintColor) {
      // Use tint color with alpha
      return tintColor.replace(')', ` / ${0.4 * intensity})`);
    }

    // Calculate from warmth
    let hue: number;
    let chroma: number;
    const lightness = 0.65;

    if (warmth > 0) {
      // Warm: amber to orange
      hue = 45 - warmth * 20;
      chroma = 0.18 + warmth * 0.08;
    } else if (warmth < 0) {
      // Cool: blue
      const coolAmount = Math.abs(warmth);
      hue = 220 + coolAmount * 30;
      chroma = 0.15 + coolAmount * 0.1;
    } else {
      // Neutral warm
      hue = 45;
      chroma = 0.15;
    }

    return `oklch(${lightness} ${chroma} ${hue} / ${0.35 * intensity})`;
  }, [warmth, tintColor, intensity]);

  // Build the full-viewport glow effect
  const viewportGlowStyle = useMemo(() => ({
    // Multiple layered box shadows from all edges
    boxShadow: [
      // Top edge glow
      `inset 0 80px 120px -40px ${glowColor}`,
      // Bottom edge glow
      `inset 0 -80px 120px -40px ${glowColor}`,
      // Left edge glow
      `inset 80px 0 120px -40px ${glowColor}`,
      // Right edge glow
      `inset -80px 0 120px -40px ${glowColor}`,
      // Corner enhancement - top left
      `inset 60px 60px 100px -30px ${glowColor}`,
      // Corner enhancement - top right
      `inset -60px 60px 100px -30px ${glowColor}`,
      // Corner enhancement - bottom left
      `inset 60px -60px 100px -30px ${glowColor}`,
      // Corner enhancement - bottom right
      `inset -60px -60px 100px -30px ${glowColor}`,
    ].join(', '),
  }), [glowColor]);

  return (
    <div className="min-h-screen bg-studio-950 relative">
      {/* Full-viewport glow layer */}
      <div
        className="fixed inset-0 pointer-events-none transition-all duration-500 ease-out z-0"
        style={viewportGlowStyle}
        aria-hidden="true"
      />

      {/* Header with dark theme */}
      <header className="relative z-10 border-b border-studio-800/50 bg-studio-900/60 backdrop-blur-sm">
        <nav className="mx-auto max-w-7xl px-4 py-4 flex items-center justify-between">
          <span className="text-lg font-semibold text-hot-pink">Photobooth</span>
          <span className="text-xs text-studio-600 uppercase tracking-wider">Studio Mode</span>
        </nav>
      </header>

      {/* Main content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
