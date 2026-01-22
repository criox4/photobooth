'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { StarBackground } from '@/components/ui/star-background';

interface StudioLayoutProps {
  children: React.ReactNode;
  /** Warmth value (-1 to 1) for glow color temperature */
  warmth?: number;
  /** Optional tint color in oklch format */
  tintColor?: string | null;
  /** Glow intensity (0-1) */
  intensity?: number;
  /** Whether to show the ring light (default: false) */
  glowEnabled?: boolean;
}

/**
 * Dark studio layout with ring light effect like macOS
 * Creates a visible rounded rectangle ring around the viewport with a glow emanating from it
 */
export function StudioLayout({
  children,
  warmth = 0,
  tintColor = null,
  intensity = 0.5,
  glowEnabled = false,
}: StudioLayoutProps) {
  // Calculate ring light color based on tint or warmth
  const ringColor = useMemo(() => {
    if (tintColor) {
      return tintColor;
    }

    // Calculate from warmth
    let hue: number;
    let chroma: number;
    const lightness = 0.8;

    if (warmth > 0) {
      hue = 45 - warmth * 20;
      chroma = 0.2 + warmth * 0.1;
    } else if (warmth < 0) {
      const coolAmount = Math.abs(warmth);
      hue = 220 + coolAmount * 30;
      chroma = 0.18 + coolAmount * 0.12;
    } else {
      hue = 45;
      chroma = 0.18;
    }

    return `oklch(${lightness} ${chroma} ${hue})`;
  }, [warmth, tintColor]);

  // Ring light styles - visible border with glow
  const ringLightStyle = useMemo(() => {
    const effectiveIntensity = Math.max(0.3, intensity);
    const glowAlpha = 0.4 + effectiveIntensity * 0.4;
    const ringAlpha = 0.7 + effectiveIntensity * 0.3;

    // Create the ring color with alpha
    const ringWithAlpha = tintColor
      ? tintColor.replace(')', ` / ${ringAlpha})`)
      : ringColor.replace(')', ` / ${ringAlpha})`);

    const glowWithAlpha = tintColor
      ? tintColor.replace(')', ` / ${glowAlpha})`)
      : ringColor.replace(')', ` / ${glowAlpha})`);

    return {
      // Visible ring border
      border: `6px solid ${ringWithAlpha}`,
      borderRadius: '48px',
      // Glow effect emanating from the ring
      boxShadow: [
        // Inner glow (inside the ring)
        `inset 0 0 60px 20px ${glowWithAlpha}`,
        // Outer glow layers
        `0 0 40px 10px ${glowWithAlpha}`,
        `0 0 80px 20px ${glowWithAlpha}`,
        `0 0 120px 40px ${glowWithAlpha}`,
        `0 0 200px 60px ${glowWithAlpha}`,
      ].join(', '),
    };
  }, [ringColor, tintColor, intensity]);

  return (
    <div
      className="min-h-screen relative flex items-start justify-center p-8 pt-24"
      style={{ backgroundColor: 'oklch(0.08 0.02 280)' }}
    >
      {/* Star background - lowest layer */}
      <StarBackground />

      {/* Ring light - full viewport with 36px padding */}
      <div
        className={`fixed inset-9 transition-all duration-500 ease-out pointer-events-none ${
          glowEnabled ? 'opacity-100' : 'opacity-0'
        }`}
        style={ringLightStyle}
        aria-hidden="true"
      />

      {/* Back button - top left corner, more prominent */}
      <Link
        href="/"
        className="fixed top-8 left-8 z-50 flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 shadow-lg"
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
          <polyline points="15 18 9 12 15 6" />
        </svg>
        <span className="text-base font-medium">Exit</span>
      </Link>

      {/* Main content - above stars and ring light */}
      <main className="relative z-10 w-full max-w-6xl mx-auto">{children}</main>
    </div>
  );
}
