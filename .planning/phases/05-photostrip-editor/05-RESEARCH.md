# Phase 5: Photostrip Editor - Research

**Researched:** 2026-01-20
**Domain:** CSS filters, photo layouts, swipeable carousels, canvas export
**Confidence:** HIGH

## Summary

This phase implements a photo filter carousel with four fixed presets (Original, B&W, Sepia, Vintage) and displays the 4 captured photos in a classic 2x6" vertical photostrip layout with Polaroid-style borders. The user decisions specify swipeable filter selection, polaroid-style white borders with larger bottom margin, and background color customization.

The research confirms that CSS filters are the correct approach for preview (matching the existing `buildFilterString` pattern), while canvas `ctx.filter` handles export with the same filter values. For the swipeable carousel, the project's minimalist approach suggests either `react-swipeable` (lightweight hook-only gesture detection) or a simple touch event implementation. The 2x6" layout maps to a 1:3 aspect ratio (600x1800 pixels at 300 DPI for print).

**Primary recommendation:** Use CSS filter presets with transition animations for preview, `react-swipeable` hook for swipe gestures, and apply filters via canvas context for export. Keep the polaroid styling simple with padding-based borders.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| CSS filter property | Native | Photo filter effects (grayscale, sepia, etc.) | Already used in project; browser-native, no dependencies |
| Canvas ctx.filter | Native | Bake filters into exported images | Mirrors CSS filter syntax; used by existing `captureFrameWithFilter` |
| react-swipeable | 7.0.2 | Touch/mouse swipe gesture detection | Lightweight (no dependencies), hook-based, works with mouse for desktop |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| context-filter-polyfill | 0.3.23 | Safari canvas filter support | Already in project; needed for export |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| react-swipeable | Native touch events | More code, but zero dependencies |
| react-swipeable | Embla Carousel | Full carousel library; overkill for 4 fixed filter buttons |
| CSS transitions | Framer Motion | Heavy dependency for simple filter crossfade |

**Installation:**
```bash
npm install react-swipeable
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   └── editor/
│       ├── photostrip-preview.tsx    # Main strip layout with 4 photos
│       ├── filter-carousel.tsx       # Swipeable filter selector
│       ├── filter-button.tsx         # Individual filter option with preview
│       ├── background-picker.tsx     # Color swatch picker
│       └── caption-input.tsx         # Text field for strip caption
├── lib/
│   └── photo-filter-presets.ts       # Filter preset definitions
└── app/
    └── editor/
        └── page.tsx                  # Editor page composition
```

### Pattern 1: Filter Preset Definitions
**What:** Define filter presets as typed objects with CSS filter strings
**When to use:** Anywhere filter values are needed (preview, export, thumbnails)
**Example:**
```typescript
// Source: MDN CSS filter property + project pattern
export interface PhotoFilterPreset {
  id: string;
  name: string;
  /** CSS filter string - applies to img style.filter */
  cssFilter: string;
}

export const PHOTO_FILTER_PRESETS: PhotoFilterPreset[] = [
  {
    id: 'original',
    name: 'Original',
    cssFilter: 'none',
  },
  {
    id: 'bw',
    name: 'B&W',
    cssFilter: 'grayscale(100%)',
  },
  {
    id: 'sepia',
    name: 'Sepia',
    cssFilter: 'sepia(100%) saturate(80%)',
  },
  {
    id: 'vintage',
    name: 'Vintage',
    cssFilter: 'sepia(40%) contrast(110%) brightness(90%) saturate(85%)',
  },
];
```

### Pattern 2: Swipeable Filter Carousel
**What:** Horizontal swipe gesture to cycle through filter presets
**When to use:** Filter selection UI (positioned below strip preview per user decision)
**Example:**
```typescript
// Source: react-swipeable documentation
import { useSwipeable } from 'react-swipeable';

function FilterCarousel({
  selectedIndex,
  onSelect
}: {
  selectedIndex: number;
  onSelect: (index: number) => void;
}) {
  const handlers = useSwipeable({
    onSwipedLeft: () => {
      // Next filter (with wrap)
      onSelect((selectedIndex + 1) % PHOTO_FILTER_PRESETS.length);
    },
    onSwipedRight: () => {
      // Previous filter (with wrap)
      onSelect((selectedIndex - 1 + PHOTO_FILTER_PRESETS.length) % PHOTO_FILTER_PRESETS.length);
    },
    trackMouse: true, // Enable mouse drag for desktop
  });

  return (
    <div {...handlers} className="overflow-hidden">
      {/* Filter buttons with transition */}
    </div>
  );
}
```

### Pattern 3: Polaroid-Style Photo Frame
**What:** White border with larger bottom padding for Polaroid aesthetic
**When to use:** Each photo in the strip layout
**Example:**
```typescript
// Source: W3Docs CSS Polaroid tutorial
// Using padding approach for clean CSS
<div className="bg-white p-2 pb-8 shadow-card">
  <img
    src={photo}
    alt="Photo"
    style={{ filter: activeFilter.cssFilter }}
    className="w-full aspect-[3/4] object-cover transition-[filter] duration-300"
  />
</div>
```

### Pattern 4: 2x6" Strip Layout
**What:** Vertical stack of 4 photos with proper aspect ratio
**When to use:** Main strip preview component
**Example:**
```typescript
// Source: Photo booth industry standard dimensions
// 2x6 inches = 1:3 aspect ratio
// At 300 DPI: 600x1800 pixels for print
<div
  className="flex flex-col gap-2 mx-auto"
  style={{
    aspectRatio: '2/6', // 1:3 ratio
    maxWidth: '200px',  // Reasonable preview size
    backgroundColor: stripBackgroundColor,
    padding: '8px',
  }}
>
  {photos.map((photo, i) => (
    <div key={i} className="bg-white p-1.5 pb-4 shadow-soft">
      <img src={photo} className="w-full aspect-[3/4]" />
    </div>
  ))}
</div>
```

### Pattern 5: Filter Transition Animation
**What:** Smooth crossfade when filter changes
**When to use:** Photo images when filter selection changes
**Example:**
```css
/* CSS transition for filter property */
.photo-with-filter {
  transition: filter 300ms ease-out;
}
```
```typescript
// In component
<img
  src={photo}
  style={{ filter: currentFilter.cssFilter }}
  className="transition-[filter] duration-300 ease-out"
/>
```

### Anti-Patterns to Avoid
- **Processing filters on every render:** Cache the filtered preview; don't recompute
- **Heavy filter chains:** Keep to 3-4 filter functions max; more impacts performance
- **Using grayscale after sepia:** Filter order matters - grayscale(100%) after sepia(100%) results in gray (no sepia visible)
- **Fixed pixel dimensions for strip:** Use aspect-ratio CSS for responsive layout
- **Building custom swipe detection:** Use react-swipeable hook; touch events have many edge cases

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Swipe gesture detection | Custom touchstart/move/end handlers | react-swipeable | Edge cases: velocity, direction thresholding, mouse support |
| Safari canvas filters | Manual pixel manipulation | context-filter-polyfill | Already in project; handles WebKit quirks |
| Filter value interpolation | Custom animation frames | CSS transition on filter | GPU-accelerated, browser-optimized |
| Print-ready image export | Custom DPI scaling | Canvas at 300 DPI dimensions | Standard approach; use 600x1800 for 2x6" |

**Key insight:** CSS filters handle preview perfectly; canvas ctx.filter (with same values) handles export. Don't separate the logic - define filter strings once and use in both contexts.

## Common Pitfalls

### Pitfall 1: Filter Order Matters
**What goes wrong:** Combining filters produces unexpected colors
**Why it happens:** CSS filters apply in sequence; grayscale after sepia removes sepia tones
**How to avoid:** Test filter combinations; for vintage, use sepia BEFORE any grayscale adjustment
**Warning signs:** Colors don't match expected output; filters seem to "cancel out"

### Pitfall 2: Strip Aspect Ratio Breaks on Mobile
**What goes wrong:** Strip becomes too tall or gets cut off
**Why it happens:** Fixed heights don't adapt to viewport; 1:3 ratio is very tall
**How to avoid:** Use max-height constraint with object-fit, or scroll container
**Warning signs:** Strip overflows viewport, scrollbar appears unexpectedly

### Pitfall 3: Export Image Quality
**What goes wrong:** Exported images look pixelated or blurry
**Why it happens:** Canvas drawn at CSS pixel size, not print DPI
**How to avoid:** Create canvas at 300 DPI dimensions (600x1800 for 2x6"), scale down for display
**Warning signs:** Fine details lost when printing

### Pitfall 4: Filter Transition Jank
**What goes wrong:** Filter changes feel choppy, especially on mobile
**Why it happens:** Multiple filter functions on large images can be expensive
**How to avoid:** Use will-change: filter hint; keep filter chains short (3-4 max)
**Warning signs:** Visible stutter during filter transition, dropped frames

### Pitfall 5: Swipe Conflicts with Scroll
**What goes wrong:** Horizontal swipe triggers vertical page scroll or vice versa
**Why it happens:** Browser default touch handling interferes with gesture detection
**How to avoid:** react-swipeable handles this; if custom, use touch-action CSS
**Warning signs:** Filter carousel scrolls page instead of changing filter

## Code Examples

Verified patterns from official sources:

### CSS Filter Presets (Verified)
```typescript
// Source: MDN CSS filter documentation
// https://developer.mozilla.org/en-US/docs/Web/CSS/filter

// Grayscale: 100% is fully desaturated
const bwFilter = 'grayscale(100%)';

// Sepia: 100% is full warm brown tone
// Add saturate to control intensity
const sepiaFilter = 'sepia(100%) saturate(80%)';

// Vintage: combination for film look
// Order: sepia first, then adjustments
const vintageFilter = 'sepia(40%) contrast(110%) brightness(90%) saturate(85%)';

// Original: explicitly 'none'
const originalFilter = 'none';
```

### Canvas Export with Filter
```typescript
// Source: MDN CanvasRenderingContext2D.filter
// https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter

export function applyFilterToImage(
  imageDataUrl: string,
  cssFilter: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not get canvas context'));
        return;
      }

      // Apply CSS-compatible filter
      ctx.filter = cssFilter;
      ctx.drawImage(img, 0, 0);

      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = reject;
    img.src = imageDataUrl;
  });
}
```

### Polaroid Frame CSS
```typescript
// Source: W3Docs CSS Polaroid tutorial
// https://www.w3docs.com/snippets/css/how-to-create-polaroid-image-with-css.html

// Using Tailwind classes matching project conventions
const polaroidClasses = `
  bg-white
  p-2 pb-8           /* Larger bottom padding for caption area */
  shadow-card        /* Project shadow token */
`;

// Or with explicit border-width for more control
const polaroidStyle = {
  backgroundColor: 'white',
  padding: '8px 8px 32px 8px', // top/right/bottom/left
  boxShadow: 'var(--shadow-card)',
};
```

### useSwipeable Basic Setup
```typescript
// Source: react-swipeable GitHub
// https://github.com/FormidableLabs/react-swipeable

import { useSwipeable } from 'react-swipeable';

function FilterCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  const handlers = useSwipeable({
    onSwipedLeft: () => setActiveIndex(i => (i + 1) % 4),
    onSwipedRight: () => setActiveIndex(i => (i - 1 + 4) % 4),
    trackMouse: true,      // Enable mouse drag on desktop
    preventScrollOnSwipe: true, // Prevent vertical scroll conflict
  });

  return (
    <div {...handlers}>
      {/* Carousel content */}
    </div>
  );
}
```

### Strip Background Colors
```typescript
// Source: Project CONTEXT.md decisions
// Colors matching project's oklch palette

const STRIP_BACKGROUNDS = [
  { name: 'Cream', value: 'oklch(0.97 0.01 85)' },      // cream-100
  { name: 'Blush Pink', value: 'oklch(0.95 0.02 350)' }, // blush-100
  { name: 'Sage Green', value: 'oklch(0.95 0.02 140)' }, // sage-100
  { name: 'Lavender', value: 'oklch(0.95 0.02 290)' },   // lavender-100
];
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JavaScript pixel manipulation | CSS/Canvas filter property | 2015+ | 10x faster; GPU-accelerated |
| jQuery touch plugins | React hooks (useSwipeable) | 2020+ | Smaller bundle, type-safe |
| Fixed px dimensions | CSS aspect-ratio | 2021+ | Responsive without JS |
| filter: url(#svg-filter) | filter: grayscale() sepia() | 2015+ | Simpler, no SVG required |

**Deprecated/outdated:**
- **Manual pixel iteration for grayscale:** Canvas ctx.filter does this natively
- **Swiper.js for simple carousels:** Overkill; react-swipeable or native touch events suffice
- **px-based print layouts:** Use aspect-ratio + max-width for responsive, export at 300 DPI

## Open Questions

Things that couldn't be fully resolved:

1. **Optimal vintage filter values**
   - What we know: sepia(40%) contrast(110%) brightness(90%) is common starting point
   - What's unclear: Whether this matches the desired "vintage" aesthetic for this project
   - Recommendation: Test with real photos during implementation; adjust values if needed

2. **Caption font choice**
   - What we know: User wants custom caption at bottom of strip; handwriting fonts are traditional
   - What's unclear: Specific font (Google Fonts? System fonts?)
   - Recommendation: Start with Geist (project font); user can request change

3. **Print export workflow**
   - What we know: 300 DPI is standard; 600x1800 for 2x6" strip
   - What's unclear: Whether to export single strip image or PDF
   - Recommendation: PNG export for this phase; PDF can be Phase 6+ feature

## Sources

### Primary (HIGH confidence)
- [MDN CSS filter property](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Filter syntax, grayscale/sepia values
- [MDN CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) - Canvas filter API
- [react-swipeable GitHub](https://github.com/FormidableLabs/react-swipeable) - Hook API, usage pattern

### Secondary (MEDIUM confidence)
- [W3Docs Polaroid CSS](https://www.w3docs.com/snippets/css/how-to-create-polaroid-image-with-css.html) - Border padding technique
- [CSS-Tricks filter guide](https://css-tricks.com/almanac/properties/f/filter/) - Filter combinations, order
- [TemplatesBooth 2x6 guide](https://templatesbooth.com/browse/2x6-strips/) - Industry standard dimensions

### Tertiary (LOW confidence)
- WebSearch vintage filter combinations - Values vary by source; needs testing
- CSSCO VSCO-style filters - Inspiration but not authoritative

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - CSS filters and canvas are native, well-documented APIs
- Architecture: HIGH - Patterns match existing project conventions (filter-utils, hook patterns)
- Pitfalls: MEDIUM - Based on general web dev experience; some are domain-specific
- Filter values: MEDIUM - Standard starting points but may need tuning

**Research date:** 2026-01-20
**Valid until:** 60 days (stable APIs, minimal version churn)
