# Phase 7: Visual Design Overhaul - Research

**Researched:** 2026-01-21
**Domain:** Visual theming, CSS effects, canvas stickers, typography
**Confidence:** HIGH (core techniques), MEDIUM (sticker library choice)

## Summary

This phase transforms the photobooth from Pinterest pastels to a vibrant space-inspired aesthetic. The overhaul spans multiple domains: a dark cosmic background with static stars, neon multi-color accents (pink, cyan, orange, yellow), space-themed illustrations and decorative elements, kawaii character graphics for empty states and stickers, playful display typography, themed photostrip backgrounds, and a sticker overlay feature that exports with the final image.

The technical implementation leverages existing patterns (oklch colors, Tailwind @theme, canvas export) while adding new capabilities. The star background uses CSS box-shadow technique for static stars (no animation per CONTEXT.md). The sticker feature requires a canvas library for drag-and-drop positioning - react-konva is the established solution for React canvas manipulation with sticker support.

**Primary recommendation:** Use react-konva for stickers with use-image hook, CSS box-shadow for static stars, DynaPuff as the playful display font, and extend the existing @theme color system with neon accent colors.

## Standard Stack

The established libraries/tools for this domain:

### Core (Already Installed)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| tailwindcss | ^4 | CSS framework with @theme | Already in project, oklch support |
| next/font/google | built-in | Optimized Google Fonts loading | Zero layout shift, self-hosted |

### New Dependencies Required
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| react-konva | ^18.2 | Canvas manipulation for stickers | React-native declarative canvas, drag/drop support |
| konva | ^9.3 | Canvas library (peer dep) | Required by react-konva |
| use-image | ^1.1 | Image loading hook for Konva | Official companion to react-konva |

### Supporting (Optional)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| @fontsource/dynapuff | ^5.0 | Local DynaPuff font hosting | If next/font performance is insufficient |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| react-konva | fabric.js | More features but larger bundle, different API style |
| react-konva | Native canvas | More control but no React integration, manual drag-drop |
| CSS box-shadow stars | particles.js | Animated but CONTEXT.md specifies static stars |
| SVG illustrations | Canvas drawings | SVG easier to maintain, scale, and recolor |

**Installation:**
```bash
npm install react-konva konva use-image
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── components/
│   ├── ui/
│   │   ├── star-background.tsx       # Static star field using CSS
│   │   ├── neon-button.tsx           # Neon-styled button component
│   │   └── kawaii-character.tsx      # Character illustration component
│   ├── editor/
│   │   ├── sticker-canvas.tsx        # Konva Stage for sticker placement
│   │   ├── sticker-item.tsx          # Individual draggable sticker
│   │   ├── sticker-picker.tsx        # Sticker selection panel
│   │   └── themed-background-picker.tsx # Space-themed backgrounds
│   └── layout/
│       └── space-layout.tsx          # Dark space theme wrapper
├── lib/
│   ├── space-theme.ts                # Theme color definitions
│   ├── sticker-assets.ts             # Sticker image definitions
│   └── strip-backgrounds.ts          # Extended with space themes
└── assets/
    ├── stickers/                     # Kawaii sticker PNG/SVG files
    └── illustrations/                # Planet, rocket, nebula SVGs
```

### Pattern 1: Static Star Background with CSS Box-Shadow
**What:** Generate multiple star points using box-shadow on a pseudo-element
**When to use:** Background decoration that doesn't animate (per CONTEXT.md)
**Example:**
```typescript
// Source: CSS box-shadow star technique (multiple sources)
// Generate stars at build time or as CSS-in-JS constant

function generateStars(count: number, maxX: number, maxY: number): string {
  const stars: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * maxX);
    const y = Math.floor(Math.random() * maxY);
    stars.push(`${x}px ${y}px #fff`);
  }
  return stars.join(', ');
}

// In component - use CSS custom property or inline style
// Three layers: small (many), medium (some), large (few)
const smallStars = generateStars(200, 2000, 2000);  // 1px dots
const mediumStars = generateStars(100, 2000, 2000); // 2px dots
const largeStars = generateStars(50, 2000, 2000);   // 3px dots
```

### Pattern 2: React-Konva Sticker Canvas
**What:** Konva Stage with draggable Image elements
**When to use:** Sticker overlay feature on photostrip
**Example:**
```typescript
// Source: konvajs.org/docs/react/ and Theodo blog
import { Stage, Layer, Image as KonvaImage, Transformer } from 'react-konva';
import useImage from 'use-image';

interface Sticker {
  id: string;
  src: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

function StickerCanvas({
  backgroundImage,
  stickers,
  onStickerUpdate
}: Props) {
  const stageRef = useRef<Konva.Stage>(null);

  // Export with stickers
  const exportWithStickers = () => {
    if (!stageRef.current) return null;
    return stageRef.current.toDataURL({ pixelRatio: 2 });
  };

  return (
    <Stage ref={stageRef} width={width} height={height}>
      <Layer>
        {/* Background photostrip */}
        <KonvaImage image={backgroundImg} />

        {/* Draggable stickers */}
        {stickers.map(sticker => (
          <DraggableSticker
            key={sticker.id}
            sticker={sticker}
            onDragEnd={(newPos) => onStickerUpdate(sticker.id, newPos)}
          />
        ))}
      </Layer>
    </Stage>
  );
}
```

### Pattern 3: Neon Glow Effect with oklch
**What:** Layered text-shadow/box-shadow for neon effect
**When to use:** Buttons, headings, accent elements
**Example:**
```css
/* Source: CSS-Tricks neon text tutorial */
.neon-text {
  color: oklch(0.95 0.05 350); /* Near-white core */
  text-shadow:
    0 0 2px oklch(1 0 0),           /* White hot center */
    0 0 10px oklch(0.8 0.25 330),   /* Pink inner glow */
    0 0 20px oklch(0.7 0.25 330),   /* Pink mid glow */
    0 0 40px oklch(0.6 0.2 330);    /* Pink outer glow */
}

.neon-button {
  box-shadow:
    0 0 5px oklch(0.8 0.25 195),    /* Cyan glow */
    0 0 10px oklch(0.7 0.25 195),
    0 0 20px oklch(0.6 0.2 195),
    inset 0 0 10px oklch(0.8 0.15 195 / 0.3);
}
```

### Pattern 4: Themed Photostrip Backgrounds
**What:** Extend background picker with space-themed options
**When to use:** Strip background selection (simple AND playful options)
**Example:**
```typescript
// Extend existing STRIP_BACKGROUNDS array
export const STRIP_BACKGROUNDS = [
  // Simple options (existing)
  { name: 'Cream', value: 'oklch(0.97 0.01 85)', type: 'simple' },
  { name: 'Blush Pink', value: 'oklch(0.95 0.02 350)', type: 'simple' },

  // Space-themed options (new)
  { name: 'Deep Space', value: 'oklch(0.12 0.02 280)', type: 'playful' },
  { name: 'Nebula Purple', value: 'linear-gradient(135deg, oklch(0.15 0.05 280) 0%, oklch(0.2 0.08 320) 100%)', type: 'playful' },
  { name: 'Cosmic Pink', value: 'linear-gradient(180deg, oklch(0.18 0.04 280) 0%, oklch(0.25 0.12 350) 100%)', type: 'playful' },
] as const;
```

### Anti-Patterns to Avoid
- **Animated stars when static requested:** CONTEXT.md explicitly says "Not animated - static cosmic backdrop"
- **Large sticker library bundle:** Use dynamic imports for sticker assets
- **Canvas filters on every render:** Cache filtered images, only re-filter when filter changes
- **Blocking font load:** Always use `display: 'swap'` with next/font

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Draggable/resizable stickers | Custom mouse event handlers | react-konva + Transformer | Touch support, hit detection, transforms are complex |
| Image loading for canvas | Manual Image() with onload | use-image hook | Handles loading states, crossOrigin, cleanup |
| Canvas export with overlays | Native canvas layering | Konva Stage.toDataURL() | Automatic layer composition, pixelRatio support |
| Google Font optimization | @font-face manual | next/font/google | Self-hosting, zero layout shift, preloading |
| Random star positions | Runtime calculation | Pre-generated constant | Avoid layout recalc, deterministic results |

**Key insight:** The sticker feature appears simple but requires: hit detection, touch events, drag boundaries, resize handles, rotation, z-ordering, and export composition. react-konva handles all of these declaratively.

## Common Pitfalls

### Pitfall 1: Canvas Export with Cross-Origin Images
**What goes wrong:** `toDataURL()` throws security error when images are from different origins
**Why it happens:** Canvas is "tainted" by cross-origin images without CORS headers
**How to avoid:** Use `useImage(src, 'anonymous')` for all Konva images; ensure sticker assets are local or have CORS headers
**Warning signs:** "SecurityError: The operation is insecure" in console

### Pitfall 2: Star Background Performance
**What goes wrong:** Page becomes sluggish with too many box-shadows or during scroll
**Why it happens:** Box-shadow is repainted on every frame if the element moves
**How to avoid:** Use `position: fixed` for star layer, limit to ~350 total stars across layers, use `will-change: auto` (not `transform`)
**Warning signs:** Janky scrolling, high paint times in DevTools

### Pitfall 3: Sticker Z-Index Fighting with Transformer
**What goes wrong:** Transformer handles appear behind other stickers
**Why it happens:** Konva uses layer order for z-index, Transformer must be separate
**How to avoid:** Keep Transformer in same layer but render after all stickers; use `moveToTop()` on selected sticker
**Warning signs:** Can't resize sticker when others overlap

### Pitfall 4: Font Not Applied to Canvas Text
**What goes wrong:** Canvas text renders in fallback font
**Why it happens:** Canvas `ctx.font` doesn't wait for font load
**How to avoid:** Always `await document.fonts.ready` before canvas text rendering (existing pattern in export-utils.ts)
**Warning signs:** Exported image has wrong font

### Pitfall 5: Mobile Touch Events on Stickers
**What goes wrong:** Stickers don't drag on mobile, or page scrolls instead
**Why it happens:** Touch events need explicit handling, conflict with scroll
**How to avoid:** react-konva handles this; ensure Stage container has `touch-action: none`
**Warning signs:** Works on desktop, fails on touch devices

## Code Examples

Verified patterns from official sources:

### Complete Star Background Component
```typescript
// Source: CSS-Tricks, MDN box-shadow documentation
'use client';

import { useMemo } from 'react';

interface StarBackgroundProps {
  className?: string;
}

// Pre-generate deterministic star positions (seeded random for consistency)
function seededRandom(seed: number): () => number {
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

function generateStarShadow(
  count: number,
  maxX: number,
  maxY: number,
  seed: number
): string {
  const random = seededRandom(seed);
  const stars: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = Math.floor(random() * maxX);
    const y = Math.floor(random() * maxY);
    stars.push(`${x}px ${y}px #fff`);
  }
  return stars.join(', ');
}

export function StarBackground({ className = '' }: StarBackgroundProps) {
  // Memoize star positions - only calculate once
  const starLayers = useMemo(() => ({
    small: generateStarShadow(200, 2000, 2000, 12345),
    medium: generateStarShadow(100, 2000, 2000, 67890),
    large: generateStarShadow(50, 2000, 2000, 11111),
  }), []);

  return (
    <div className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Small stars - 1px */}
      <div
        className="absolute w-[1px] h-[1px]"
        style={{
          boxShadow: starLayers.small,
          backgroundColor: 'transparent',
        }}
      />
      {/* Medium stars - 2px with slight glow */}
      <div
        className="absolute w-[2px] h-[2px] rounded-full"
        style={{
          boxShadow: starLayers.medium,
          backgroundColor: 'transparent',
        }}
      />
      {/* Large stars - 3px with more glow */}
      <div
        className="absolute w-[3px] h-[3px] rounded-full"
        style={{
          boxShadow: starLayers.large.split(', ').map(s =>
            s.replace('#fff', 'oklch(0.95 0.05 200 / 0.8)')
          ).join(', '),
          backgroundColor: 'transparent',
        }}
      />
    </div>
  );
}
```

### Draggable Sticker Component
```typescript
// Source: konvajs.org/docs/react/, Theodo blog
'use client';

import { useRef, useEffect } from 'react';
import { Image as KonvaImage, Transformer } from 'react-konva';
import useImage from 'use-image';
import type Konva from 'konva';

interface StickerProps {
  src: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (attrs: { x: number; y: number; width: number; rotation: number }) => void;
}

export function DraggableSticker({
  src,
  x,
  y,
  width,
  rotation,
  isSelected,
  onSelect,
  onChange,
}: StickerProps) {
  const [image] = useImage(src);
  const shapeRef = useRef<Konva.Image>(null);
  const trRef = useRef<Konva.Transformer>(null);

  // Calculate height maintaining aspect ratio
  const height = image ? (width * image.height) / image.width : width;

  // Attach transformer when selected
  useEffect(() => {
    if (isSelected && trRef.current && shapeRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  return (
    <>
      <KonvaImage
        ref={shapeRef}
        image={image}
        x={x}
        y={y}
        width={width}
        height={height}
        rotation={rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={(e) => {
          onChange({
            x: e.target.x(),
            y: e.target.y(),
            width,
            rotation,
          });
        }}
        onTransformEnd={() => {
          const node = shapeRef.current;
          if (!node) return;

          onChange({
            x: node.x(),
            y: node.y(),
            width: Math.max(20, node.width() * node.scaleX()),
            rotation: node.rotation(),
          });
          // Reset scale after applying to width
          node.scaleX(1);
          node.scaleY(1);
        }}
      />
      {isSelected && (
        <Transformer
          ref={trRef}
          rotateEnabled
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          boundBoxFunc={(oldBox, newBox) => {
            // Limit minimum size
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }
            return newBox;
          }}
        />
      )}
    </>
  );
}
```

### Neon Color Theme Extension
```css
/* Source: Current globals.css pattern + neon color research */
@theme {
  /* Existing studio colors remain */

  /* Neon Accent Colors - High chroma for glow effect */
  --color-neon-pink: oklch(0.75 0.25 350);
  --color-neon-cyan: oklch(0.8 0.2 195);
  --color-neon-orange: oklch(0.8 0.2 50);
  --color-neon-yellow: oklch(0.9 0.18 90);

  /* Neon with glow (for shadows) */
  --color-neon-pink-glow: oklch(0.6 0.25 350 / 0.6);
  --color-neon-cyan-glow: oklch(0.65 0.2 195 / 0.6);
  --color-neon-orange-glow: oklch(0.65 0.2 50 / 0.6);
  --color-neon-yellow-glow: oklch(0.75 0.18 90 / 0.6);

  /* Deep space background */
  --color-space-950: oklch(0.08 0.02 280);  /* Near black */
  --color-space-900: oklch(0.12 0.025 280); /* Current studio bg */
}
```

### DynaPuff Font Loading
```typescript
// Source: Next.js font optimization docs
// In app/layout.tsx or a fonts.ts utility file

import { DynaPuff } from 'next/font/google';

export const dynapuff = DynaPuff({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-dynapuff',
  weight: ['400', '500', '600', '700'],
});

// Then in layout.tsx body:
// <body className={`${geistSans.variable} ${geistMono.variable} ${dynapuff.variable}`}>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| particles.js for backgrounds | CSS box-shadow or CSS Houdini | 2023+ | Lighter weight, no JS for static |
| CSS rgb() colors | oklch() in modern browsers | 2023 | Perceptually uniform, wider gamut |
| @font-face manual | next/font self-hosting | Next.js 13+ | Zero layout shift, better caching |
| Canvas manual events | react-konva declarative | Ongoing | React-friendly, touch support |
| Icon fonts | Inline SVG | 2020+ | Better accessibility, styling |

**Deprecated/outdated:**
- **particles.js**: Overkill for static backgrounds, adds unnecessary JS
- **hex/rgb colors**: oklch provides better color manipulation
- **Manual font loading**: next/font handles optimization automatically

## Open Questions

Things that couldn't be fully resolved:

1. **Sticker asset source/licensing**
   - What we know: Free kawaii SVG resources exist (FreeSVG.org, Vecteezy, Freepik)
   - What's unclear: Which specific assets to use, licensing verification needed
   - Recommendation: Create custom simple line-art characters or use public domain sources

2. **Space illustration assets**
   - What we know: Free space icon sets exist (Flaticon, Speckyboy)
   - What's unclear: Best format (SVG vs PNG), specific style consistency
   - Recommendation: Use SVG for illustrations (scalable, recolorable), curate a consistent set

3. **Sticker canvas integration with export**
   - What we know: react-konva can export with `toDataURL()`
   - What's unclear: How to integrate with existing `exportPhotostrip()` function
   - Recommendation: Either render photostrip to Konva canvas first, or composite the two canvases

## Sources

### Primary (HIGH confidence)
- [Konva.js React Documentation](https://konvajs.org/docs/react/) - Sticker implementation patterns
- [Next.js Font Optimization](https://nextjs.org/docs/app/getting-started/fonts) - Google Fonts loading
- [MDN box-shadow](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-shadow) - Star background technique
- [CSS-Tricks Neon Text](https://css-tricks.com/how-to-create-neon-text-with-css/) - Neon glow effects
- [Tailwind CSS v4 Colors](https://tailwindcolor.com/) - OKLCH color system

### Secondary (MEDIUM confidence)
- [Theodo react-konva stickers blog](https://blog.theodo.com/2020/11/react-konva-stickers/) - Sticker component architecture
- [Google Design DynaPuff](https://design.google/library/sticking-around-dynapuff-typeface) - Font characteristics
- [Build with Matija Next.js 15 + Tailwind v4 fonts](https://www.buildwithmatija.com/blog/how-to-use-custom-google-fonts-in-next-js-15-and-tailwind-v4) - Font configuration

### Tertiary (LOW confidence - verify before using)
- Various kawaii SVG resource sites - Licensing needs verification
- Space icon packs - Style consistency needs curation

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - react-konva is well-documented, established solution
- Architecture: HIGH - Patterns follow existing codebase conventions
- Star background: HIGH - CSS technique is well-documented
- Sticker implementation: MEDIUM - Integration with existing export needs planning
- Asset sourcing: LOW - Specific assets not yet selected

**Research date:** 2026-01-21
**Valid until:** 2026-02-21 (30 days - technologies are stable)
