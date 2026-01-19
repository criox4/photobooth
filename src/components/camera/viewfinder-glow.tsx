'use client';

import { useMemo } from 'react';

interface ViewfinderGlowProps {
  warmth: number;
  tintColor: string | null;
  intensity?: number;
  children: React.ReactNode;
}

/**
 * Wrapper component that adds ambient glow effect around children (the viewfinder)
 *
 * Glow color calculation:
 * - Default warm amber: hue=45, chroma=0.12
 * - warmth > 0: shift hue toward orange (45 - warmth*15), increase chroma
 * - warmth < 0: shift hue toward blue (210 + |warmth|*30), adjust chroma
 * - If tintColor provided, use that instead of calculated color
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
  const glowColor = useMemo(() => {
    if (tintColor) {
      // Use the tint color with adjusted alpha for glow
      // Extract the oklch values and add alpha
      // Assuming tintColor is in format "oklch(L C H)"
      const baseColor = tintColor.replace(')', ` / ${0.3 * intensity})`);
      return baseColor;
    }

    // Calculate color from warmth
    let hue: number;
    let chroma: number;
    const lightness = 0.7;

    if (warmth > 0) {
      // Warm: amber to orange (hue 45 toward 30)
      hue = 45 - warmth * 15;
      chroma = 0.12 + warmth * 0.04;
    } else if (warmth < 0) {
      // Cool: shift toward blue (hue 210 to 240)
      const coolAmount = Math.abs(warmth);
      hue = 210 + coolAmount * 30;
      chroma = 0.08 + coolAmount * 0.04;
    } else {
      // Neutral warm amber
      hue = 45;
      chroma = 0.12;
    }

    const alpha = 0.25 * intensity;
    return `oklch(${lightness} ${chroma} ${hue} / ${alpha})`;
  }, [warmth, tintColor, intensity]);

  // Build box-shadow style with layered glow
  const glowStyle = useMemo(
    () => ({
      boxShadow: `0 0 30px ${glowColor}, 0 0 60px ${glowColor}`,
    }),
    [glowColor]
  );

  return (
    <div className="p-6">
      {/* Glow container with transition */}
      <div
        style={glowStyle}
        className="rounded-card transition-shadow duration-300"
      >
        {/* Inner container clips content */}
        <div className="overflow-hidden rounded-card">{children}</div>
      </div>
    </div>
  );
}
