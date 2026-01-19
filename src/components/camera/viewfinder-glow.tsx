'use client';

import { useMemo } from 'react';

interface ViewfinderGlowProps {
  warmth: number;
  tintColor: string | null;
  intensity?: number;
  children: React.ReactNode;
}

/**
 * Wrapper component that adds ambient edge glow effect around children (the viewfinder)
 * Similar to macOS edge lighting - a visible, constant glow that reflects lighting settings
 *
 * Glow color calculation:
 * - warmth > 0: warm amber/orange glow
 * - warmth < 0: cool blue glow
 * - If tintColor provided, use that color for the glow
 *
 * @param warmth - Warmth value (-1 to 1) for color temperature
 * @param tintColor - Optional oklch color string to use instead of calculated
 * @param intensity - Glow intensity (0-1), default 0.8
 * @param children - Content to wrap (viewfinder)
 */
export function ViewfinderGlow({
  warmth,
  tintColor,
  intensity = 0.8,
  children,
}: ViewfinderGlowProps) {
  // Calculate glow color based on warmth or use tint color
  const { innerGlow, outerGlow } = useMemo(() => {
    let hue: number;
    let chroma: number;
    const lightness = 0.75;

    if (tintColor) {
      // Use tint color - extract values and create glow colors
      // tintColor format: "oklch(L C H)"
      const innerAlpha = 0.6 * intensity;
      const outerAlpha = 0.35 * intensity;
      const inner = tintColor.replace(')', ` / ${innerAlpha})`);
      const outer = tintColor.replace(')', ` / ${outerAlpha})`);
      return { innerGlow: inner, outerGlow: outer };
    }

    // Calculate color from warmth
    if (warmth > 0) {
      // Warm: amber to orange (hue 45 toward 25)
      hue = 45 - warmth * 20;
      chroma = 0.15 + warmth * 0.05;
    } else if (warmth < 0) {
      // Cool: shift toward blue (hue 220 to 250)
      const coolAmount = Math.abs(warmth);
      hue = 220 + coolAmount * 30;
      chroma = 0.12 + coolAmount * 0.06;
    } else {
      // Neutral: subtle warm amber
      hue = 45;
      chroma = 0.12;
    }

    const innerAlpha = 0.5 * intensity;
    const outerAlpha = 0.25 * intensity;

    return {
      innerGlow: `oklch(${lightness} ${chroma} ${hue} / ${innerAlpha})`,
      outerGlow: `oklch(${lightness} ${chroma} ${hue} / ${outerAlpha})`,
    };
  }, [warmth, tintColor, intensity]);

  // Build box-shadow style with layered glow for depth (like macOS edge lighting)
  const glowStyle = useMemo(
    () => ({
      boxShadow: [
        // Inner tight glow - most visible
        `0 0 20px 4px ${innerGlow}`,
        // Mid glow - softer spread
        `0 0 40px 8px ${outerGlow}`,
        // Outer ambient glow - subtle spread
        `0 0 80px 16px ${outerGlow}`,
      ].join(', '),
    }),
    [innerGlow, outerGlow]
  );

  return (
    <div className="p-8">
      {/* Glow container with smooth transition */}
      <div
        style={glowStyle}
        className="rounded-2xl transition-shadow duration-500 ease-out"
      >
        {/* Inner container clips content */}
        <div className="overflow-hidden rounded-2xl">{children}</div>
      </div>
    </div>
  );
}
