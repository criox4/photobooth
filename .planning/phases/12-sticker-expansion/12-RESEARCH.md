# Phase 12: Sticker Expansion - Research

**Researched:** 2026-01-23
**Domain:** SVG asset management, sticker system architecture, content creation workflow
**Confidence:** HIGH

## Summary

Phase 12 expands the sticker library by adding new stickers to the existing Space category and introducing three new categories (Food & drinks, Nature, Love & hearts). This is primarily a content creation phase, not a technical implementation challenge.

The codebase has a well-established sticker system with clear patterns for adding content:
1. **SVG files** stored in `/public/stickers/` (or `/public/illustrations/` for Space category)
2. **Metadata** defined in `src/lib/sticker-assets.ts` with TypeScript type safety
3. **Category tabs** automatically rendered by `StickerPicker` component
4. **Export system** already handles stickers correctly (Phase 8 fix ensures no visual artifacts)

The standard approach is hand-drawn or designed SVGs following existing visual patterns (simple shapes, bright colors, kawaii/cute aesthetic). SVG complexity ranges from 13-34 lines of code (typically 20-25 lines), file sizes under 2KB, optimized for web rendering.

**Primary recommendation:** Create SVG files matching existing v1.0 visual style, add entries to `sticker-assets.ts`, update TypeScript types for new categories. No functional code changes needed beyond metadata.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| SVG | 1.1 | Sticker format | Scalable, small file size, browser-native |
| TypeScript | 5.x | Type definitions | Already used for sticker metadata |
| React | 18.x | Component rendering | Existing framework |
| Konva.js | 9.x | Canvas rendering | Already integrated for sticker system |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| SVGO/SVGOMG | Latest | SVG optimization | Post-creation cleanup (optional) |
| Figma/Inkscape | Latest | SVG creation | Design stickers before coding |
| Browser DevTools | Latest | Visual verification | Test rendering at different sizes |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| SVG files | PNG/WebP raster | SVG scales perfectly, smaller file size for simple graphics |
| Inline SVG in code | External files | External files easier to manage, edit, and replace |
| Single stickers folder | Category subfolders | Current flat structure works fine, no need to reorganize |

**Installation:**
```bash
# No new dependencies needed
# All sticker functionality already exists
```

## Architecture Patterns

### Current Sticker System Structure
```
public/
├── stickers/               # Main sticker directory
│   ├── star-eyes.svg      # Kawaii category
│   ├── rainbow.svg        # Fun category
│   ├── cursed-*.svg       # Moods category
│   ├── flork-*.svg        # Flork category
│   └── [NEW: food, nature, love stickers]
└── illustrations/          # Space category only
    ├── planet-pink.svg
    ├── rocket.svg
    └── [NEW: space additions]

src/lib/sticker-assets.ts   # Central registry
├── Sticker interface       # id, name, src, category, defaultWidth
├── STICKERS array          # All sticker definitions
└── Helper functions        # getStickerById, getStickersByCategory
```

### Pattern 1: Adding Stickers to Existing Category
**What:** Add stickers to Space category (already exists)
**When to use:** Expanding existing category
**Steps:**
1. Create SVG files in `/public/illustrations/` (Space uses this folder, not `/stickers/`)
2. Add entries to `STICKERS` array in `sticker-assets.ts`
3. No TypeScript type changes needed (category already exists)

**Example:**
```typescript
// In src/lib/sticker-assets.ts, add to STICKERS array
{
  id: 'planet-saturn',
  name: 'Saturn',
  src: '/illustrations/planet-saturn.svg',
  category: 'space',
  defaultWidth: 80,
},
```

### Pattern 2: Adding New Category
**What:** Add new categories (Food & drinks, Nature, Love & hearts)
**When to use:** Introducing new sticker type
**Steps:**
1. Update TypeScript type for `category` field in `Sticker` interface
2. Create SVG files in `/public/stickers/`
3. Add entries to `STICKERS` array
4. Add category to `CATEGORIES` array in `sticker-picker.tsx`

**Example:**
```typescript
// 1. Update type in src/lib/sticker-assets.ts
export interface Sticker {
  id: string;
  name: string;
  src: string;
  category: 'kawaii' | 'space' | 'fun' | 'moods' | 'flork' | 'food' | 'nature' | 'love';
  defaultWidth: number;
}

// 2. Add sticker definitions
{
  id: 'coffee-happy',
  name: 'Happy Coffee',
  src: '/stickers/coffee-happy.svg',
  category: 'food',
  defaultWidth: 60,
},

// 3. Update categories in src/components/editor/sticker-picker.tsx
const CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'food', label: 'Food & Drinks' },
  { id: 'fun', label: 'Fun' },
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'love', label: 'Love & Hearts' },
  { id: 'moods', label: 'Moods' },
  { id: 'nature', label: 'Nature' },
  { id: 'space', label: 'Space' },
];
```

**Important:** Categories are ordered alphabetically in the picker (user decision from CONTEXT.md).

### Pattern 3: SVG File Conventions
**What:** Consistent SVG structure for maintainability
**Conventions observed:**
- **ViewBox:** Usually `"0 0 100 100"` for square stickers, adjust for non-square (e.g., rainbow is `"0 0 100 60"`)
- **Namespace:** Always include `xmlns="http://www.w3.org/2000/svg"`
- **Comments:** Optional but helpful for complex shapes (e.g., `<!-- Left star eye -->`)
- **Colors:** Use hex codes or named colors, avoid CSS variables (won't work in canvas export)
- **Complexity:** 13-34 lines typical, average ~22 lines
- **No external dependencies:** Self-contained SVG, no external stylesheets or fonts

**Example structure:**
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <!-- Background or main shape -->
  <circle cx="50" cy="50" r="45" fill="#FFCC00"/>

  <!-- Details -->
  <circle cx="35" cy="45" r="5" fill="#333"/>
  <circle cx="65" cy="45" r="5" fill="#333"/>

  <!-- Smile or other features -->
  <path d="M35 60 Q50 70 65 60" stroke="#333" stroke-width="2" fill="none"/>
</svg>
```

### Pattern 4: Naming Conventions
**ID naming:** `category-descriptor` or `descriptor-modifier`
- Kawaii: `star-eyes`, `heart-cheeks`, `sparkle-wink`
- Fun: `rainbow`, `big-heart`, `party-popper`
- Moods: `cursed-pleading`, `cursed-smug` (category prefix)
- Flork: `flork-balloon`, `flork-cake` (category prefix)
- Space: `planet-pink`, `rocket` (no prefix needed)

**Display names:** Friendly, capitalized
- `'Star Eyes'`, `'Happy Cloud'`, `'Pink Planet'`

**File names:** Match ID, kebab-case
- `star-eyes.svg`, `cursed-pleading.svg`, `planet-pink.svg`

### Anti-Patterns to Avoid
- **Complex gradients:** Current stickers use simple linear gradients sparingly (planets, rocket flames). Avoid radial gradients or complex effects.
- **Text in SVG:** Never use `<text>` elements (font availability issues, export problems)
- **Embedded images:** Don't use `<image>` tags linking to external files
- **Animation:** No `<animate>` or CSS animations (won't export)
- **Responsive sizing via CSS:** Stickers are sized by `defaultWidth` prop, not CSS

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| SVG creation from scratch | Custom SVG generation code | Hand-draw or use design tool | Visual design requires human creativity |
| Sticker discovery | Automatic file scanning | Manual registration in `sticker-assets.ts` | Type safety, explicit control, metadata management |
| Category management | Database or CMS | TypeScript union types | Simple, type-safe, no runtime overhead |
| SVG optimization | Manual code cleanup | SVGO/SVGOMG | Established tools, battle-tested |
| File naming validation | Custom linter | Manual review | Simple enough to verify manually |

**Key insight:** The sticker system is intentionally simple - manual metadata entry provides type safety and explicit control without complexity. No need for dynamic asset discovery or database-driven content.

## Common Pitfalls

### Pitfall 1: Forgetting to Update TypeScript Category Union Type
**What goes wrong:** Add new category to `CATEGORIES` array in `sticker-picker.tsx` but forget to update the type in `sticker-assets.ts`. TypeScript compilation fails with "Type 'food' is not assignable to type 'kawaii | space | fun | moods | flork'".

**Why it happens:** Category type is defined in two places - the interface and the picker component. They must stay in sync.

**How to avoid:**
1. Update `Sticker` interface type FIRST in `sticker-assets.ts`
2. Then update `CATEGORIES` array in `sticker-picker.tsx`
3. TypeScript will catch if you do it in wrong order

**Warning signs:**
- TypeScript error: `Type '"food"' is not assignable to type StickerCategory`
- Stickers don't appear in picker even though files exist
- Category tab shows but clicking it shows no stickers

---

### Pitfall 2: Using Inconsistent File Paths
**What goes wrong:** Add Space stickers to `/public/stickers/` instead of `/public/illustrations/`, or vice versa for other categories. Stickers don't load, broken image icons appear.

**Why it happens:** Space category uses a different folder for historical reasons (reusing illustration assets from landing page).

**How to avoid:**
1. **Space category ONLY:** Use `/illustrations/` folder, path prefix `/illustrations/`
2. **All other categories:** Use `/stickers/` folder, path prefix `/stickers/`
3. Check existing stickers in same category for path pattern

**Warning signs:**
- 404 errors in browser console
- Broken image icons in sticker picker
- Stickers visible in file system but not in UI

**Current folder convention:**
```typescript
// Space stickers (existing pattern)
src: '/illustrations/planet-pink.svg'

// All other categories
src: '/stickers/star-eyes.svg'
```

---

### Pitfall 3: Non-Square ViewBox Without Aspect Ratio Consideration
**What goes wrong:** Create non-square sticker (e.g., wide rainbow) with `viewBox="0 0 100 60"` but use same `defaultWidth` as square stickers. Sticker appears stretched or cropped when rendered.

**Why it happens:** `defaultWidth` determines the rendered width, height is calculated from SVG's aspect ratio. Non-square stickers need adjusted `defaultWidth` to look balanced.

**How to avoid:**
1. Most stickers should be square (`viewBox="0 0 100 100"`)
2. Non-square stickers need carefully chosen `defaultWidth`:
   - Wide stickers (rainbow): Increase `defaultWidth` to 90+
   - Tall stickers: Decrease `defaultWidth` to 50-60
3. Test at multiple sizes in the editor

**Warning signs:**
- Sticker looks too small compared to others
- Sticker appears distorted vs SVG preview
- Users complain sticker is wrong size

**Reference from codebase:**
```typescript
// Square sticker (typical)
{ viewBox: "0 0 100 100", defaultWidth: 60 }

// Wide sticker (rainbow)
{ viewBox: "0 0 100 60", defaultWidth: 90 }

// Tall sticker (if needed)
{ viewBox: "0 0 60 100", defaultWidth: 45 }
```

---

### Pitfall 4: Using CSS Variables in SVG Colors
**What goes wrong:** Use Tailwind or CSS custom properties like `fill="var(--color-pink-500)"` in SVG. Colors render as black in canvas export, even though they look correct in picker.

**Why it happens:** When Konva exports to canvas, SVG is converted to image. CSS variables aren't resolved in this context - only explicit color values work.

**How to avoid:**
1. Always use explicit color values: hex (`#FF69B4`), rgb/rgba, or named colors (`pink`)
2. Never use CSS variables, Tailwind classes, or `currentColor`
3. Test export after creating stickers (success criteria #3)

**Warning signs:**
- Sticker looks colorful in picker but black/gray in exported image
- Console warnings about invalid color values during export
- Inconsistent colors between preview and download

**Good:**
```svg
<circle fill="#FF69B4"/>
<path fill="rgba(255,105,180,0.5)"/>
```

**Bad:**
```svg
<circle fill="var(--pink-500)"/>
<path class="fill-pink-500"/>
```

---

### Pitfall 5: Overcomplex SVG Paths
**What goes wrong:** Create stickers with hundreds of path points (exported from Illustrator with default settings). File size bloats to 50KB+, rendering slows down, picker lags.

**Why it happens:** Vector editing tools export with unnecessary precision (0.0001px coordinates) and don't simplify paths.

**How to avoid:**
1. Simplify paths in design tool before export (Illustrator: Object → Path → Simplify)
2. Target 13-34 lines of SVG code (current range)
3. Use basic shapes where possible (circle, ellipse, rect) instead of paths
4. Run through SVGOMG if file exceeds ~2KB

**Warning signs:**
- SVG file over 5KB
- More than 40-50 lines of code
- Path has 20+ coordinate pairs
- Decimal coordinates with 4+ decimal places (e.g., `x="23.3821"`)

**Target complexity:**
- Simple sticker: 13-20 lines (e.g., `big-heart.svg` at 13 lines)
- Medium complexity: 20-28 lines (most existing stickers)
- Complex sticker: 28-34 lines (e.g., `flork-pompoms.svg` at 34 lines)

---

### Pitfall 6: Category Sort Order Mismatch
**What goes wrong:** Add categories to `CATEGORIES` array in visual/importance order (Food first because it's exciting), but user expects alphabetical order. Confusion and potential rejection of PR.

**Why it happens:** Developer prioritizes what feels important rather than following established convention.

**How to avoid:**
1. **User decision from CONTEXT.md:** Categories must be alphabetically ordered
2. Current order: Flork, Fun, Kawaii, Moods, Space (already alphabetical)
3. New order must be: Food & Drinks, Fun, Kawaii, Love & Hearts, Moods, Nature, Space

**Warning signs:**
- Categories appear in non-alphabetical order
- User feedback: "Why is X before Y?"

**Correct alphabetical order:**
```typescript
const CATEGORIES = [
  { id: 'food', label: 'Food & Drinks' },
  { id: 'flork', label: 'Flork' },
  { id: 'fun', label: 'Fun' },
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'love', label: 'Love & Hearts' },
  { id: 'moods', label: 'Moods' },
  { id: 'nature', label: 'Nature' },
  { id: 'space', label: 'Space' },
];
```

## Code Examples

### Adding Space Stickers (Existing Category)
```typescript
// File: src/lib/sticker-assets.ts
// Add to STICKERS array in the Space section (currently lines 263-292)

// Space stickers
{
  id: 'planet-pink',
  name: 'Pink Planet',
  src: '/illustrations/planet-pink.svg',
  category: 'space',
  defaultWidth: 80,
},
// ... existing space stickers ...
{
  id: 'astronaut-wave',
  name: 'Astronaut',
  src: '/illustrations/astronaut-wave.svg',
  category: 'space',
  defaultWidth: 75,
},
{
  id: 'ufo-classic',
  name: 'UFO',
  src: '/illustrations/ufo-classic.svg',
  category: 'space',
  defaultWidth: 70,
},
{
  id: 'planet-saturn',
  name: 'Saturn',
  src: '/illustrations/planet-saturn.svg',
  category: 'space',
  defaultWidth: 85,
},
```

### Adding New Categories (Food, Nature, Love)
```typescript
// File: src/lib/sticker-assets.ts

// 1. Update Sticker interface (line 5)
export interface Sticker {
  id: string;
  name: string;
  src: string;
  category: 'kawaii' | 'space' | 'fun' | 'moods' | 'flork' | 'food' | 'nature' | 'love';
  defaultWidth: number;
}

// 2. Add new sticker definitions to STICKERS array
export const STICKERS: Sticker[] = [
  // ... existing stickers ...

  // Food & Drinks stickers
  {
    id: 'coffee-happy',
    name: 'Happy Coffee',
    src: '/stickers/coffee-happy.svg',
    category: 'food',
    defaultWidth: 60,
  },
  {
    id: 'donut-smile',
    name: 'Smiling Donut',
    src: '/stickers/donut-smile.svg',
    category: 'food',
    defaultWidth: 65,
  },

  // Nature stickers
  {
    id: 'cloud-cute',
    name: 'Cute Cloud',
    src: '/stickers/cloud-cute.svg',
    category: 'nature',
    defaultWidth: 70,
  },
  {
    id: 'flower-happy',
    name: 'Happy Flower',
    src: '/stickers/flower-happy.svg',
    category: 'nature',
    defaultWidth: 60,
  },

  // Love & Hearts stickers
  {
    id: 'heart-sparkle',
    name: 'Sparkle Heart',
    src: '/stickers/heart-sparkle.svg',
    category: 'love',
    defaultWidth: 60,
  },
  {
    id: 'kiss-mark',
    name: 'Kiss Mark',
    src: '/stickers/kiss-mark.svg',
    category: 'love',
    defaultWidth: 55,
  },
];
```

### Updating Category Tabs
```typescript
// File: src/components/editor/sticker-picker.tsx
// Update CATEGORIES array (currently lines 13-19)

const CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'food', label: 'Food & Drinks' },
  { id: 'flork', label: 'Flork' },
  { id: 'fun', label: 'Fun' },
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'love', label: 'Love & Hearts' },
  { id: 'moods', label: 'Moods' },
  { id: 'nature', label: 'Nature' },
  { id: 'space', label: 'Space' },
];
```

### SVG Template for Food Category (Kawaii Style)
```svg
<!-- File: public/stickers/coffee-happy.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <!-- Coffee cup body -->
  <rect x="25" y="35" width="50" height="45" rx="5" fill="#8B6F47"/>
  <rect x="27" y="37" width="46" height="41" rx="4" fill="#A0826D"/>

  <!-- Coffee liquid -->
  <ellipse cx="50" cy="42" rx="20" ry="6" fill="#654321"/>

  <!-- Handle -->
  <path d="M75 50 Q85 50 85 60 Q85 70 75 70"
        stroke="#8B6F47" stroke-width="5" fill="none"/>

  <!-- Kawaii face -->
  <circle cx="40" cy="55" r="3" fill="#333"/>
  <circle cx="60" cy="55" r="3" fill="#333"/>
  <circle cx="42" cy="53" r="1" fill="white"/>
  <circle cx="62" cy="53" r="1" fill="white"/>

  <!-- Happy smile -->
  <path d="M42 65 Q50 72 58 65"
        stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>

  <!-- Blush -->
  <ellipse cx="32" cy="62" rx="4" ry="3" fill="#FFB5C5"/>
  <ellipse cx="68" cy="62" rx="4" ry="3" fill="#FFB5C5"/>

  <!-- Steam -->
  <path d="M45 28 Q43 22 45 18"
        stroke="#DDD" stroke-width="2" fill="none" opacity="0.7"/>
  <path d="M55 25 Q57 20 55 15"
        stroke="#DDD" stroke-width="2" fill="none" opacity="0.7"/>
</svg>
```

### SVG Template for Nature Category (Simple Style)
```svg
<!-- File: public/stickers/flower-happy.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <!-- Stem -->
  <rect x="47" y="55" width="6" height="35" fill="#4CAF50"/>

  <!-- Leaf -->
  <ellipse cx="35" cy="70" rx="12" ry="8" fill="#66BB6A"/>

  <!-- Petals (5 petals around center) -->
  <circle cx="50" cy="30" r="12" fill="#FFB5E8"/>
  <circle cx="70" cy="40" r="12" fill="#FFB5E8"/>
  <circle cx="65" cy="60" r="12" fill="#FFB5E8"/>
  <circle cx="35" cy="60" r="12" fill="#FFB5E8"/>
  <circle cx="30" cy="40" r="12" fill="#FFB5E8"/>

  <!-- Center face -->
  <circle cx="50" cy="45" r="15" fill="#FFD93D"/>

  <!-- Happy face -->
  <circle cx="44" cy="43" r="2" fill="#333"/>
  <circle cx="56" cy="43" r="2" fill="#333"/>
  <path d="M44 50 Q50 54 56 50"
        stroke="#333" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>
```

### SVG Template for Love Category (Playful Style)
```svg
<!-- File: public/stickers/heart-sparkle.svg -->
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
  <!-- Main heart -->
  <path d="M50 85 C25 65 15 50 15 35 C15 22 25 15 35 20 C42 24 47 32 50 38 C53 32 58 24 65 20 C75 15 85 22 85 35 C85 50 75 65 50 85"
        fill="#FF1493"/>

  <!-- Gradient overlay for depth -->
  <path d="M50 85 C25 65 15 50 15 35 C15 22 25 15 35 20 C42 24 47 32 50 38 C53 32 58 24 65 20 C75 15 85 22 85 35 C85 50 75 65 50 85"
        fill="url(#heartGradient)" opacity="0.3"/>

  <defs>
    <linearGradient id="heartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" style="stop-color:#FFF;stop-opacity:1"/>
      <stop offset="100%" style="stop-color:#FFF;stop-opacity:0"/>
    </linearGradient>
  </defs>

  <!-- Sparkles -->
  <circle cx="25" cy="25" r="3" fill="#FFD700"/>
  <circle cx="75" cy="30" r="2" fill="#FFD700"/>
  <circle cx="30" cy="70" r="2.5" fill="#FFD700"/>
  <circle cx="70" cy="75" r="2" fill="#FFD700"/>

  <!-- Star sparkles -->
  <path d="M50 20 L51 17 L52 20 L55 20 L53 22 L54 25 L51 23 L48 25 L49 22 L47 20 Z"
        fill="#FFE566"/>
  <path d="M82 50 L83 48 L84 50 L86 50 L85 51 L86 53 L83 52 L81 53 L82 51 L80 50 Z"
        fill="#FFE566"/>
</svg>
```

## Visual Style Guidelines

Based on analysis of existing stickers, here are the visual patterns by category:

### Color Palettes by Category

**Kawaii (existing):**
- Base: Yellow faces (#FFEB3B, #FFF59D), pastels
- Accents: Pink blush (#FFB5C5), bright feature colors (#FF69B4)
- Eyes: Dark brown (#333, #4A3728)

**Fun (existing):**
- Vibrant, saturated colors: #FF6B6B (red), #FFD93D (yellow), #6BCB77 (green), #4D96FF (blue)
- High contrast, energetic

**Moods (existing):**
- Yellow base (#FFCC00, #FFD93D) for all emoji faces
- Consistent facial features across set
- Dark pupils (#4A3728)

**Flork (existing):**
- White blob bodies, black outlines (#333)
- Accent colors: Red (#FF4444), pink blush (#FFB5C5)
- Minimalist, sketch-like

**Space (existing):**
- Pink gradients (#FF6B9D, #E75A8D), cyan accents (#6BE6E6)
- Gold stars (#FFE566)
- Gradient effects common

**Food & Drinks (NEW - target style):**
- Warm food colors: Browns (#8B6F47), yellows (#FFD93D)
- Kawaii faces on food items
- Pink blush (#FFB5C5) consistent with kawaii
- Vibrant but appetizing palette

**Nature (NEW - target style):**
- Soft greens (#4CAF50, #66BB6A)
- Sky blue (#87CEEB), cloud white
- Yellow sun/flower centers (#FFD93D)
- Gentle, approachable colors

**Love & Hearts (NEW - target style):**
- Hot pink/magenta (#FF1493, #FF69B4)
- Gold sparkles (#FFD700)
- Red accents (#FF0066)
- Modern, playful - not traditional Valentine's only

### Complexity Guidelines

**Simple (13-20 lines):** Basic shapes, minimal details
- Example: `big-heart.svg` (13 lines)
- Use case: Iconic shapes, bold statements

**Medium (20-28 lines):** Standard complexity for most stickers
- Example: `star-eyes.svg` (22 lines), `cursed-pleading.svg` (28 lines)
- Use case: Character faces, objects with personality

**Complex (28-34 lines):** Maximum recommended complexity
- Example: `flork-pompoms.svg` (34 lines)
- Use case: Characters with accessories, detailed scenes

**Avoid exceeding 35 lines** - performance and maintainability concerns.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| PNG/JPG stickers | SVG stickers | 2015+ | Perfect scaling, smaller files |
| Dynamic asset scanning | Explicit TypeScript registry | Modern TypeScript era | Type safety, better DX |
| Category management in DB | Union types in TypeScript | Modern frontend patterns | No runtime overhead, compile-time safety |
| Manual SVG optimization | SVGO/SVGOMG tools | 2018+ | Consistent optimization, faster workflow |

**Deprecated/outdated:**
- Raster formats for simple graphics - SVG is standard
- Automatic asset discovery - Explicit is better than implicit for metadata
- XML namespace prefixes in SVG - Modern browsers don't need xmlns prefixes

## Open Questions

None - sticker system is well-established, patterns are clear, visual style is documented in existing stickers.

## Sources

### Primary (HIGH confidence)
- Codebase analysis - `src/lib/sticker-assets.ts`, `src/components/editor/sticker-picker.tsx`, existing SVG files
- [MDN: SVG Element Reference](https://developer.mozilla.org/en-US/docs/Web/SVG/Element) - SVG standards
- Phase 8 research - Export system already handles stickers correctly (no artifacts)

### Secondary (MEDIUM confidence)
- [A Practical Guide to SVGs on the web](https://svgontheweb.com/) - SVG best practices
- [SVGOMG](https://jakearchibald.github.io/svgomg/) - Optimization tool
- [Cloudinary: SVG Optimization Guide](https://cloudinary.com/guides/image-formats/a-developers-guide-to-svg-optimization) - File size guidelines
- [SiteLint: SVG Optimization Best Practices](https://www.sitelint.com/blog/best-practices-for-optimizing-svg-code) - Code structure

### Tertiary (for context)
- User decisions in CONTEXT.md - Category names, visual styles, organization
- Konva.js documentation - Canvas rendering behavior (already integrated)

## Metadata

**Confidence breakdown:**
- File organization: HIGH - Clear from codebase inspection
- Type system: HIGH - TypeScript patterns well-established
- Visual style: HIGH - 39 existing stickers provide strong reference
- SVG best practices: MEDIUM - Industry standards verified with web search

**Research date:** 2026-01-23
**Valid until:** 90 days (stable patterns, unlikely to change)

**Notes:**
- This is primarily a content creation phase, not technical implementation
- Success depends on matching existing visual style
- Export system already works correctly (Phase 8 dependency satisfied)
- No new code patterns needed - just follow existing conventions
