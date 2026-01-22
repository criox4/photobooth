# Stack Research: v1.1 Image Controls & Animations

**Project:** Web-based Photobooth - v1.1 Polish Features
**Researched:** 2026-01-22
**Overall Confidence:** HIGH

---

## Summary

**No new libraries needed.** The expanded image controls (contrast, saturation, exposure, shadows, highlights, black point) can all be implemented using native CSS filter functions that are already supported by the existing `context-filter-polyfill` for canvas export. The starfield animation should use pure CSS with `box-shadow` for star generation and `@keyframes` for twinkle/drift effects - no JavaScript animation library required. Tooltip z-index issues are solved with a centralized z-index scale in the existing Tailwind v4 theme.

---

## Image Controls

### CSS Filter Approach

The existing codebase uses CSS filters via `buildFilterString()` in `/src/lib/filter-utils.ts`. The current implementation handles brightness and warmth (via sepia + saturate + hue-rotate). The new controls map directly to CSS filter functions:

| Control | CSS Filter | Value Range | Notes |
|---------|-----------|-------------|-------|
| **Contrast** | `contrast()` | 0% (grey) to 200%+ | 100% = no change |
| **Saturation** | `saturate()` | 0% (desaturated) to 200%+ | 100% = no change |
| **Exposure** | `brightness()` | 0% (black) to 200%+ | Simulates exposure; 100% = no change |
| **Shadows** | `brightness()` + `contrast()` combo | Custom math | See implementation notes |
| **Highlights** | `brightness()` limited to midtones | Custom math | See implementation notes |
| **Black Point** | `contrast()` + offset | Custom math | Lifts/crushes blacks |

### Implementation Strategy

**Direct CSS Filters (Simple):**
- Contrast: `contrast(${value}%)`
- Saturation: `saturate(${value}%)`
- Exposure: Already implemented as `brightness()` - can extend range or rename

**Simulated Controls (Compound Filters):**

CSS lacks native shadows/highlights/black point controls like Lightroom. These must be approximated:

```typescript
// Shadows approximation: brightens without blowing highlights
// Combines slight brightness boost with contrast reduction
function buildShadowsFilter(shadowAmount: number): string {
  // shadowAmount: -1 (darken shadows) to 1 (lift shadows)
  if (shadowAmount === 0) return '';

  const brightnessBoost = 100 + shadowAmount * 15; // +-15%
  const contrastReduction = 100 - Math.abs(shadowAmount) * 10; // reduce contrast to preserve highlights
  return `brightness(${brightnessBoost}%) contrast(${contrastReduction}%)`;
}

// Highlights approximation: affects bright areas via saturation/brightness curve
// Less effective than true curves, but serviceable
function buildHighlightsFilter(highlightAmount: number): string {
  // highlightAmount: -1 (darken highlights) to 1 (brighten highlights)
  if (highlightAmount === 0) return '';

  // Negative values desaturate bright areas slightly
  const saturateAdjust = highlightAmount < 0 ? 100 + highlightAmount * 20 : 100;
  const brightnessAdjust = 100 + highlightAmount * 20;
  return `saturate(${saturateAdjust}%) brightness(${brightnessAdjust}%)`;
}

// Black point: crushes or lifts the darkest tones
function buildBlackPointFilter(blackPoint: number): string {
  // blackPoint: -1 (lift blacks/fade) to 1 (crush blacks/more contrast)
  if (blackPoint === 0) return '';

  const contrastValue = 100 + blackPoint * 30; // +-30%
  return `contrast(${contrastValue}%)`;
}
```

**Important:** Filter order matters. The recommended chain is:
```
brightness(exposure) -> contrast -> saturate -> sepia(warmth) -> hue-rotate
```

### Library Recommendations

**No additional libraries needed.** The existing stack handles everything:

| Requirement | Solution | Already Have |
|-------------|----------|--------------|
| CSS filter on preview | Native CSS `filter` property | Yes |
| CSS filter on capture | `context-filter-polyfill` | Yes (v0.3.23) |
| CSS filter on export | Canvas `ctx.filter` with polyfill | Yes |

**Why NOT add a library:**
- Native CSS filters are GPU-accelerated and run at 60fps
- `context-filter-polyfill` already provides Safari canvas support
- Adding glfx.js or similar would require WebGL pipeline changes
- Current architecture applies filters at CSS level, not pixel level

### Limitations to Document

CSS filters cannot do:
- True curves adjustment (S-curve, RGB curves)
- Per-channel manipulation (R, G, B separate)
- True shadows/highlights separation (like Lightroom)
- Vignette (would need gradient overlay)

**If these are needed later:** Use SVG filters with `<feComponentTransfer>` for curves, or WebGL shaders. But for v1.1, CSS filter approximations provide 80% of the value with 0% additional complexity.

---

## Star Animation

### Recommended Approach: Pure CSS

Use CSS `box-shadow` to generate stars and `@keyframes` for twinkling/drifting. This approach:
- Zero JavaScript overhead
- GPU-accelerated via `transform` and `opacity`
- Works with existing Tailwind v4 theme system
- No runtime calculations

### Implementation Pattern

**Star generation via SCSS-like box-shadow (or CSS-in-JS):**

```css
/* Define in globals.css @theme section */
@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@keyframes drift {
  from { transform: translateY(0); }
  to { transform: translateY(-100vh); }
}

.starfield {
  position: fixed;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.starfield-layer {
  position: absolute;
  width: 2px;
  height: 2px;
  border-radius: 50%;
  background: transparent;
  /* Generate stars via box-shadow - example with 3 stars */
  box-shadow:
    120px 50px #fff,
    340px 180px #fff,
    560px 90px #fff;
  animation: drift 60s linear infinite;
}

.starfield-layer--twinkle {
  animation: twinkle 3s ease-in-out infinite, drift 60s linear infinite;
}
```

**Multi-layer parallax:**
```css
.starfield-layer--far {
  animation-duration: 120s; /* Slower = further away */
  opacity: 0.4;
}

.starfield-layer--mid {
  animation-duration: 80s;
  opacity: 0.6;
}

.starfield-layer--near {
  animation-duration: 40s;
  opacity: 1;
}
```

### Star Position Generation

Generate star positions at build time or use a small utility:

```typescript
// utils/generate-stars.ts
function generateStarShadows(count: number, width: number, height: number): string {
  const shadows: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * width);
    const y = Math.floor(Math.random() * height * 2); // 2x height for seamless loop
    const opacity = 0.3 + Math.random() * 0.7;
    shadows.push(`${x}px ${y}px rgba(255,255,255,${opacity})`);
  }
  return shadows.join(',');
}
```

Alternatively, use a deterministic approach (seeded random) and store the result in CSS custom properties.

### Performance Considerations

**DO:**
- Use `transform` and `opacity` only (GPU composited)
- Limit to 3 layers with ~100-200 stars each
- Use `will-change: transform` sparingly (only on animated layers)
- Use `pointer-events: none` on starfield container

**DO NOT:**
- Animate `box-shadow` values directly (triggers repaints)
- Use JavaScript requestAnimationFrame for star movement
- Create hundreds of individual DOM elements for stars
- Use Canvas API for simple decorative animation

### Tailwind v4 Integration

Add custom animation to globals.css @theme:

```css
@theme {
  /* Existing animations... */

  /* Star animations */
  --animate-twinkle: twinkle 3s ease-in-out infinite;
  --animate-drift-slow: drift 120s linear infinite;
  --animate-drift-mid: drift 80s linear infinite;
  --animate-drift-fast: drift 40s linear infinite;
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@keyframes drift {
  from { transform: translateY(0); }
  to { transform: translateY(-100vh); }
}
```

Then use: `className="animate-twinkle"` or `className="animate-drift-slow"`

---

## Tooltip Z-Index

### The Problem

Tooltips may appear behind other UI elements when stacking contexts conflict. Common causes:
- Parent elements with `transform`, `opacity < 1`, or `position: relative/absolute` create new stacking contexts
- Random z-index values lead to "arms race" (z-index: 9999, then 99999...)

### Recommended Pattern: Centralized Z-Index Scale

Add to globals.css @theme:

```css
@theme {
  /* Z-Index Scale - centralized layer management */
  --z-base: 0;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-fixed: 300;
  --z-modal-backdrop: 400;
  --z-modal: 500;
  --z-popover: 600;
  --z-tooltip: 700;
  --z-notification: 800;
  --z-max: 9999;
}
```

### Usage in Components

```tsx
// Tooltip component
<div
  className="absolute"
  style={{ zIndex: 'var(--z-tooltip)' }}
>
  {tooltipContent}
</div>

// Or with Tailwind arbitrary value
<div className="absolute z-[var(--z-tooltip)]">
  {tooltipContent}
</div>
```

### Escaping Stacking Contexts

For tooltips that must escape parent stacking contexts, use portal rendering:

```tsx
// Render tooltip at document.body level
import { createPortal } from 'react-dom';

function Tooltip({ children, content, position }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div onMouseEnter={() => setIsOpen(true)} onMouseLeave={() => setIsOpen(false)}>
        {children}
      </div>
      {isOpen && createPortal(
        <div
          className="fixed"
          style={{
            zIndex: 'var(--z-tooltip)',
            top: position.y,
            left: position.x
          }}
        >
          {content}
        </div>,
        document.body
      )}
    </>
  );
}
```

### Existing Codebase Audit

Check current z-index usage to ensure consistency:
- Modal overlays should use `--z-modal-backdrop` and `--z-modal`
- Dropdown menus should use `--z-dropdown`
- Tooltips should use `--z-tooltip`

---

## Integration Notes

### How New Controls Integrate with Existing System

**Current architecture (no changes needed):**

1. **User adjusts slider** -> `useLightSettings` hook updates state
2. **State change** -> `buildFilterString()` generates CSS filter string
3. **Preview** -> CSS filter applied to video element and photo previews
4. **Capture** -> `captureFrameWithFilter()` reads computed CSS filter, applies to canvas via polyfill
5. **Export** -> `exportPhotostrip()` applies CSS filter to canvas context

**Extension for new controls:**

1. Add new state to `LightSettings` interface in `/src/lib/filter-utils.ts`:
   ```typescript
   interface LightSettings {
     brightness: number;      // existing
     warmth: number;          // existing
     contrast: number;        // NEW: 0.5 to 1.5, 1 = no change
     saturation: number;      // NEW: 0.5 to 1.5, 1 = no change
     shadows: number;         // NEW: -1 to 1, 0 = no change
     highlights: number;      // NEW: -1 to 1, 0 = no change
     blackPoint: number;      // NEW: -1 to 1, 0 = no change
     tintColor: string | null;
     tintIntensity: number;
   }
   ```

2. Update `buildFilterString()` to include new filters in correct order

3. Add sliders to light panel UI

4. **No changes to capture or export** - they already read computed CSS filter

### Starfield Integration

- Create new component: `/src/components/landing/starfield.tsx`
- Add to landing page layout (page.tsx or layout wrapper)
- Use `position: fixed` with `pointer-events: none` to avoid interfering with UI
- Ensure it's below main content in z-index (`--z-base` or negative)

### What NOT to Add

| Dont Add | Why |
|----------|-----|
| glfx.js | Current CSS filter approach works; WebGL adds complexity |
| GSAP | Overkill for simple CSS animations |
| Framer Motion for starfield | Pure CSS is more performant for this use case |
| SVG filters for basic controls | CSS filters sufficient for v1.1 scope |
| react-tooltip library | Native implementation with portal is simpler |

---

## Sources

### Official Documentation (HIGH confidence)
- [MDN CSS filter](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Complete filter function reference
- [MDN CSS filter contrast()](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/contrast) - Contrast function syntax
- [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter) - Related filter property
- [Tailwind CSS Animation](https://tailwindcss.com/docs/animation) - v4 animation utilities
- [web.dev Animation Performance](https://web.dev/animations-guide/) - GPU acceleration best practices

### Community Resources (MEDIUM confidence)
- [CSS-Tricks filter](https://css-tricks.com/almanac/properties/f/filter/) - Practical examples
- [Smashing Magazine GPU Animation](https://www.smashingmagazine.com/2016/12/gpu-animation-doing-it-right/) - Composite layer optimization
- [Keith Clark Pure CSS Starfield](https://codepen.io/keithclark/pen/DQdKbg) - Implementation pattern
- [Josh Comeau Stacking Contexts](https://www.joshwcomeau.com/css/stacking-contexts/) - Z-index best practices
- [CSS GPU Acceleration Guide](https://www.lexo.ch/blog/2025/01/boost-css-performance-with-will-change-and-transform-translate3d-why-gpu-acceleration-matters/) - will-change usage

### Verified in Codebase (HIGH confidence)
- `/src/lib/filter-utils.ts` - Current filter implementation
- `/src/lib/export-utils.ts` - Canvas export with ctx.filter
- `/src/lib/capture-utils.ts` - Frame capture with CSS filter
- `/src/app/globals.css` - Existing @keyframes and @theme structure
- `package.json` - context-filter-polyfill v0.3.23 already installed
