# Phase 3: Virtual Ring Light - Research

**Researched:** 2026-01-19
**Domain:** Real-time video filters, CSS/Canvas filters, UI controls
**Confidence:** HIGH

## Summary

This phase implements real-time lighting enhancement for the webcam feed with brightness, warmth, and color tint controls. The standard approach uses CSS filters on the video element for real-time preview, then copies those filters to the canvas context during capture.

The key technical challenge is Safari's lack of support for `CanvasRenderingContext2D.filter`. This requires either a polyfill (context-filter-polyfill) or building the filter string dynamically and applying it to both CSS and canvas contexts.

**Primary recommendation:** Use CSS `filter` property on video element for preview, copy filter value to canvas context during capture using `getComputedStyle()`. Use context-filter-polyfill for Safari compatibility. Build filter strings from slider state values.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| CSS `filter` property | Native | Real-time video preview effects | Hardware-accelerated, no dependencies |
| `CanvasRenderingContext2D.filter` | Native | Apply filters during capture | Matches CSS filter syntax exactly |
| context-filter-polyfill | 0.3.14+ | Safari compatibility | Only polyfill for canvas filter; supports all needed functions |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Native `<input type="range">` | HTML5 | Slider controls | Simpler than external libraries, fully customizable with Tailwind |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS filters | WebGL shaders | WebGL is overkill for brightness/warmth; CSS is simpler and sufficient |
| context-filter-polyfill | Manual pixel manipulation | Polyfill is faster and maintains CSS filter syntax compatibility |
| Native range input | MUI/Radix sliders | External dependency not needed; native + Tailwind styling is sufficient |

**Installation:**
```bash
npm install context-filter-polyfill
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── hooks/
│   └── use-light-settings.ts     # Light settings state and filter string generation
├── components/
│   └── camera/
│       ├── light-panel.tsx       # Floating control panel with sliders
│       ├── light-presets.tsx     # Preset thumbnails
│       ├── light-slider.tsx      # Reusable styled slider component
│       └── viewfinder-glow.tsx   # Ambient glow wrapper for viewfinder
├── lib/
│   └── filter-utils.ts           # Filter string builders and constants
```

### Pattern 1: CSS Filter on Video, Copy to Canvas
**What:** Apply CSS filter to video element for preview; read computed style and apply to canvas during capture
**When to use:** Always - this is the standard pattern for filtered video capture
**Example:**
```typescript
// Source: MDN - Taking still photos
// Preview: Apply filter via CSS/style
<video style={{ filter: filterString }} />

// Capture: Copy filter to canvas context
function captureWithFilter(video: HTMLVideoElement, canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  const videoStyles = window.getComputedStyle(video);
  const filterValue = videoStyles.getPropertyValue('filter');

  ctx.filter = filterValue !== 'none' ? filterValue : 'none';
  ctx.drawImage(video, 0, 0);

  return canvas.toDataURL('image/jpeg', 0.92);
}
```

### Pattern 2: Filter String Generation from Slider State
**What:** Generate CSS filter strings from normalized slider values (0-1 range)
**When to use:** When building filter controls with multiple parameters
**Example:**
```typescript
// Source: CSS-Tricks filter property
interface LightSettings {
  brightness: number;  // 0-2 (1 = normal)
  warmth: number;      // -1 to 1 (0 = neutral)
  tintColor: string | null;
  tintIntensity: number; // 0-1
}

function buildFilterString(settings: LightSettings): string {
  const filters: string[] = [];

  // Brightness: CSS expects percentage, 100% = no change
  filters.push(`brightness(${settings.brightness * 100}%)`);

  // Warmth: Use sepia + hue-rotate combination
  // Positive warmth = warm (orange/yellow), negative = cool (blue)
  if (settings.warmth > 0) {
    // Warm: sepia adds yellow-brown, slight hue shift toward orange
    filters.push(`sepia(${settings.warmth * 40}%)`);
    filters.push(`saturate(${100 + settings.warmth * 20}%)`);
  } else if (settings.warmth < 0) {
    // Cool: hue-rotate toward blue, reduce saturation slightly
    filters.push(`hue-rotate(${settings.warmth * 30}deg)`);
    filters.push(`saturate(${100 + settings.warmth * 10}%)`);
  }

  return filters.join(' ');
}
```

### Pattern 3: Custom Hook for Light Settings
**What:** Encapsulate light settings state, filter string generation, and preset application
**When to use:** To keep component logic clean and reusable
**Example:**
```typescript
// Source: React patterns
interface LightPreset {
  name: string;
  brightness: number;
  warmth: number;
  tintColor: string | null;
  tintIntensity: number;
}

function useLightSettings() {
  const [settings, setSettings] = useState<LightSettings>(DEFAULT_SETTINGS);

  const filterString = useMemo(() => buildFilterString(settings), [settings]);

  const applyPreset = useCallback((preset: LightPreset) => {
    setSettings({
      brightness: preset.brightness,
      warmth: preset.warmth,
      tintColor: preset.tintColor,
      tintIntensity: preset.tintIntensity,
    });
  }, []);

  return { settings, setSettings, filterString, applyPreset };
}
```

### Pattern 4: Dynamic Glow Effect (Edge Light Style)
**What:** CSS box-shadow that changes color based on warmth/tint settings
**When to use:** For ambient visual feedback matching the lighting adjustments
**Example:**
```typescript
// Source: CSS-Tricks glow effects
function getGlowStyle(warmth: number, tintColor: string | null): React.CSSProperties {
  // Base glow color shifts with warmth
  let glowHue = 45; // Default warm yellow
  if (warmth < 0) {
    glowHue = 210 + (warmth * -30); // Shift toward blue for cool
  } else {
    glowHue = 45 - (warmth * 20); // Shift toward orange for warm
  }

  const glowColor = tintColor || `oklch(0.9 0.15 ${glowHue})`;

  return {
    boxShadow: `
      0 0 20px ${glowColor},
      0 0 40px ${glowColor},
      0 0 60px ${glowColor}
    `,
    transition: 'box-shadow 0.3s ease',
  };
}
```

### Anti-Patterns to Avoid
- **Applying filters with getImageData/putImageData:** CPU-intensive, causes frame drops. Use CSS/canvas filter property instead.
- **Creating new canvas for each capture:** Reuse a single offscreen canvas to avoid memory allocation overhead.
- **Not importing polyfill:** Forgetting to import context-filter-polyfill will break Safari capture.
- **Storing filter string in state:** Derive it with useMemo from settings instead to avoid sync issues.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Safari canvas filter support | Manual pixel manipulation | context-filter-polyfill | Polyfill is tested, maintains CSS syntax compatibility |
| Color temperature filter | Complex color matrix math | CSS sepia() + hue-rotate() + saturate() | Combination achieves warm/cool effect with native filters |
| Slider component | Custom drag handling | Native `<input type="range">` | Native handles accessibility, mobile touch, keyboard |
| Filter value copying | Manual string building | `getComputedStyle().getPropertyValue('filter')` | Gets exact computed value including browser normalization |

**Key insight:** CSS filters are surprisingly capable for color grading. The combination of sepia (adds warmth), hue-rotate (shifts color), and saturate (intensity) can simulate professional color temperature adjustments without WebGL.

## Common Pitfalls

### Pitfall 1: Safari Canvas Filter Not Working
**What goes wrong:** Captured photos have no filter effects in Safari
**Why it happens:** Safari does not support `CanvasRenderingContext2D.filter` (as of Safari 26.3)
**How to avoid:** Import context-filter-polyfill at application entry point
**Warning signs:** Filters work in Chrome/Firefox preview but not in Safari capture

### Pitfall 2: Filter Order Matters
**What goes wrong:** Unexpected color results when combining filters
**Why it happens:** CSS filters are applied sequentially; each filter modifies the output of the previous
**How to avoid:** Use consistent order: brightness -> sepia -> saturate -> hue-rotate
**Warning signs:** Same values produce different results depending on code path

### Pitfall 3: Mirrored Video Capture Issues
**What goes wrong:** Captured photo is mirrored differently than preview
**Why it happens:** CSS `transform: scaleX(-1)` mirrors display but canvas captures unmirrored
**How to avoid:** Apply mirroring in capture function: `ctx.scale(-1, 1); ctx.drawImage(video, -width, 0)`
**Warning signs:** User sees mirrored preview but captured photo is flipped

### Pitfall 4: Slider Performance with Frequent Updates
**What goes wrong:** Janky/laggy slider movement
**Why it happens:** Re-rendering entire component tree on every slider change
**How to avoid:** Isolate slider state updates; use CSS variable updates instead of React state for real-time preview
**Warning signs:** Visible delay between slider movement and filter effect

### Pitfall 5: Glow Effect Bleeding Outside Container
**What goes wrong:** Ambient glow extends beyond viewfinder bounds, overlapping other UI
**Why it happens:** box-shadow extends outside element bounds by default
**How to avoid:** Wrap viewfinder in container with padding equal to max glow radius; use `overflow: visible` on inner, controlled container on outer
**Warning signs:** Glow overlaps controls or gets clipped unexpectedly

## Code Examples

Verified patterns from official sources:

### Capture Frame with Filter (MDN Pattern)
```typescript
// Source: https://developer.mozilla.org/en-US/docs/Web/API/Media_Capture_and_Streams_API/Taking_still_photos
import 'context-filter-polyfill'; // Import once at app entry

export function captureFrameWithFilter(
  video: HTMLVideoElement,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): string | null {
  if (!video.videoWidth || !video.videoHeight) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Get computed filter from video element
  const videoStyles = window.getComputedStyle(video);
  const filterValue = videoStyles.getPropertyValue('filter');

  // Apply filter to canvas context (polyfill handles Safari)
  ctx.filter = filterValue !== 'none' ? filterValue : 'none';

  // Handle mirrored video (selfie mode)
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL(format, quality);
}
```

### CSS Filter String Builder
```typescript
// Source: CSS-Tricks almanac/properties/f/filter + MDN filter functions
export interface LightSettings {
  brightness: number;     // 0.5 to 1.5 (1 = normal)
  warmth: number;         // -1 to 1 (0 = neutral, positive = warm, negative = cool)
  tintColor: string | null;  // oklch color or null
  tintIntensity: number;  // 0 to 1
}

export const DEFAULT_LIGHT_SETTINGS: LightSettings = {
  brightness: 1,
  warmth: 0,
  tintColor: null,
  tintIntensity: 0,
};

export function buildFilterString(settings: LightSettings): string {
  const filters: string[] = [];

  // Brightness (CSS percentage: 100% = no change)
  const brightnessPercent = Math.round(settings.brightness * 100);
  filters.push(`brightness(${brightnessPercent}%)`);

  // Warmth using sepia + hue-rotate + saturate combination
  if (settings.warmth > 0) {
    // Warm: sepia adds yellow-brown cast
    const sepiaPercent = Math.round(settings.warmth * 35);
    const saturatePercent = Math.round(100 + settings.warmth * 15);
    const hueShift = Math.round(settings.warmth * -5); // Slight shift toward orange

    filters.push(`sepia(${sepiaPercent}%)`);
    filters.push(`saturate(${saturatePercent}%)`);
    if (hueShift !== 0) {
      filters.push(`hue-rotate(${hueShift}deg)`);
    }
  } else if (settings.warmth < 0) {
    // Cool: hue-rotate toward blue
    const coolAmount = Math.abs(settings.warmth);
    const hueShift = Math.round(coolAmount * 20); // Shift toward blue
    const saturatePercent = Math.round(100 - coolAmount * 10);

    filters.push(`hue-rotate(${hueShift}deg)`);
    filters.push(`saturate(${saturatePercent}%)`);
  }

  // Note: Tint overlay would be handled separately via CSS overlay or SVG filter
  // CSS filters don't support arbitrary color tinting directly

  return filters.join(' ') || 'none';
}
```

### Styled Range Slider with Tailwind
```typescript
// Source: GitHub tailwindlabs/tailwindcss discussion #8748
interface LightSliderProps {
  label: string;
  icon: React.ReactNode;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

export function LightSlider({ label, icon, value, min, max, step, onChange }: LightSliderProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
        {icon}
        {label}
      </label>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="
          w-full h-2 rounded-full appearance-none cursor-pointer
          bg-cream-200
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-5
          [&::-webkit-slider-thumb]:h-5
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-blush-400
          [&::-webkit-slider-thumb]:shadow-card
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110
          [&::-moz-range-thumb]:w-5
          [&::-moz-range-thumb]:h-5
          [&::-moz-range-thumb]:rounded-full
          [&::-moz-range-thumb]:bg-blush-400
          [&::-moz-range-thumb]:border-0
          [&::-moz-range-thumb]:shadow-card
          [&::-moz-range-thumb]:cursor-pointer
        "
      />
    </div>
  );
}
```

### Ambient Glow Component
```typescript
// Source: CSS-Tricks glow effects, codersblock.com/blog/creating-glow-effects-with-css
interface ViewfinderGlowProps {
  warmth: number;
  tintColor: string | null;
  children: React.ReactNode;
}

export function ViewfinderGlow({ warmth, tintColor, children }: ViewfinderGlowProps) {
  // Calculate glow color based on warmth setting
  const glowStyle = useMemo(() => {
    // Default to warm amber
    let hue = 45;
    let chroma = 0.12;

    if (warmth > 0) {
      // Warm: shift toward orange (hue ~30-45)
      hue = 45 - warmth * 15;
      chroma = 0.12 + warmth * 0.05;
    } else if (warmth < 0) {
      // Cool: shift toward blue (hue ~210-240)
      hue = 210 + Math.abs(warmth) * 30;
      chroma = 0.10 + Math.abs(warmth) * 0.03;
    }

    const glowColor = tintColor || `oklch(0.85 ${chroma} ${hue})`;

    return {
      boxShadow: `
        0 0 30px ${glowColor},
        0 0 60px ${glowColor}
      `,
    };
  }, [warmth, tintColor]);

  return (
    <div
      className="rounded-card transition-shadow duration-300"
      style={glowStyle}
    >
      {children}
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| WebGL for all filters | CSS filters for simple effects | 2020+ | CSS filters are now hardware-accelerated and sufficient for brightness/color |
| Manual pixel loops | Canvas `filter` property | 2018 (Chrome 52+) | Massive performance improvement, but Safari still lacks support |
| jQuery slider plugins | Native `<input type="range">` + CSS | 2020+ | No dependencies, better accessibility, touch support |
| Fixed glow colors | CSS custom properties for dynamic glow | 2022+ | Enables reactive UI that responds to user settings |

**Deprecated/outdated:**
- Manual getImageData/putImageData for simple color adjustments: Use CSS/canvas filter instead
- -webkit-filter prefix: No longer needed for modern browsers (except Safari canvas which doesn't support it anyway)
- Third-party slider libraries for simple cases: Native input + Tailwind arbitrary variants is sufficient

## Open Questions

Things that couldn't be fully resolved:

1. **Color Tint Implementation**
   - What we know: CSS filters don't support arbitrary color tinting; would need SVG filter or overlay
   - What's unclear: Best approach for subtle pastel tints from design system (blush, sage, lavender)
   - Recommendation: Use semi-transparent overlay div with `mix-blend-mode: overlay` or `color`; test with design system colors

2. **Before/After Toggle Performance**
   - What we know: Toggle needs to switch between filtered and unfiltered view
   - What's unclear: Whether to use two video elements or toggle filter on single element
   - Recommendation: Toggle filter string between actual value and 'none' on single video element; simpler and avoids duplicate streams

3. **Preset Thumbnail Generation**
   - What we know: User wants thumbnail swatches showing color temperature of each preset
   - What's unclear: Whether to pre-generate images or use CSS-only representation
   - Recommendation: Use small colored squares with gradient matching preset's warmth; simpler than generating actual preview images

## Sources

### Primary (HIGH confidence)
- [MDN - CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) - Canvas filter API
- [MDN - CSS filter property](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - All filter functions
- [MDN - Taking still photos](https://developer.mozilla.org/en-US/docs/Web/API/Media_Capture_and_Streams_API/Taking_still_photos) - Video capture with filters pattern
- [Can I Use - CanvasRenderingContext2D.filter](https://caniuse.com/mdn-api_canvasrenderingcontext2d_filter) - Browser compatibility data

### Secondary (MEDIUM confidence)
- [context-filter-polyfill GitHub](https://github.com/davidenke/context-filter-polyfill) - Safari polyfill
- [CSS-Tricks - filter property](https://css-tricks.com/almanac/properties/f/filter/) - Filter combinations and best practices
- [Tailwind CSS Discussion #8748](https://github.com/tailwindlabs/tailwindcss/discussions/8748) - Range slider styling with arbitrary variants

### Tertiary (LOW confidence)
- WebSearch results for color temperature formulas - sepia + hue-rotate combination patterns
- WebSearch results for glow effects - layered box-shadow techniques

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - CSS/canvas filter APIs are well-documented and stable
- Architecture: HIGH - Pattern from official MDN documentation
- Pitfalls: MEDIUM - Safari issue is well-documented; filter order is less commonly discussed
- Color temperature formula: MEDIUM - Derived from multiple sources but no single authoritative reference

**Research date:** 2026-01-19
**Valid until:** 2026-03-19 (60 days - stable APIs, polyfill actively maintained)
