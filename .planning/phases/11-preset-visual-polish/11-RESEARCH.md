# Phase 11: Preset Enhancement & Visual Polish - Research

**Researched:** 2026-01-23
**Domain:** CSS animations for star background, Instagram-style filter presets, accessibility
**Confidence:** HIGH

## Summary

This phase enhances the Quick Presets to use the full range of available image controls (contrast, saturation, exposure, shadows, highlights, black point) for bold, Instagram-filter-style effects, adds animated star background to the landing page with accessibility considerations, and renames the "Cursed" sticker category to "Moods".

The project already has all the technical infrastructure: CSS filter system with basic and advanced tone controls from Phases 9-10, star background component using box-shadow technique from earlier phases, and sticker category system. Phase 11 is purely about:

1. **Preset enhancement**: Modify `LIGHT_PRESETS` in `filter-utils.ts` to return comprehensive preset objects that include image control values alongside light settings
2. **Star animation**: Add CSS keyframe animations to `StarBackground` component with opacity-based twinkling
3. **Category rename**: Change "Cursed" → "Moods" in two places: `sticker-assets.ts` type definition and `sticker-picker.tsx` display label

**Primary recommendation:** Use CSS keyframe animations with `opacity` and randomized `animation-delay` for performant star twinkling. Respect `prefers-reduced-motion` by disabling animations when users have reduced motion preferences enabled. Enhance presets with dramatic value combinations that use the full ±50 range of available controls.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| CSS @keyframes | Built-in | Star twinkle animation | Baseline since 2016, GPU-accelerated, no dependencies |
| CSS opacity property | Built-in | Twinkle effect via fade in/out | Most performant animatable property with transform |
| prefers-reduced-motion media query | Built-in | Accessibility - disable animations | WCAG AAA compliance, Baseline since 2020 |
| Existing filter system | Project code | Preset value application | Already proven in Phases 3, 9, 10 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| CSS animation-delay | Built-in | Stagger star animations | Create natural, non-synchronized twinkling |
| CSS will-change | Built-in | Performance hint for animations | If animation performance issues arise |
| matchMedia() | Built-in | JavaScript motion preference detection | If conditional rendering needed |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS keyframes | JavaScript setInterval | 10x more complex, worse performance, unnecessary |
| Opacity animation | Transform scale animation | Scale triggers motion sickness, opacity safer |
| Inline animation styles | Animation library (Framer Motion, etc.) | Adds 50KB+ bundle size for simple twinkle effect |
| Box-shadow stars | Canvas animation | 100x more complex, breaks existing implementation |

**Installation:**
```bash
# No new dependencies required
# Extend existing CSS and TypeScript code
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── filter-utils.ts              # Extend LightPreset interface to include image/tone controls
├── components/ui/
│   └── star-background.tsx          # Add keyframe animation with prefers-reduced-motion
├── components/editor/
│   └── sticker-picker.tsx           # Update "Cursed" → "Moods" label
└── lib/
    └── sticker-assets.ts            # Update type union to include 'moods'
```

### Pattern 1: Comprehensive Preset Objects
**What:** Extend `LightPreset` interface to include all image control values, not just light settings
**When to use:** Phase 11 preset enhancement
**Example:**
```typescript
// In filter-utils.ts
export interface LightPreset {
  name: string;
  // Light settings (existing)
  brightness: number;
  warmth: number;
  tintColor: string | null;
  tintIntensity: number;
  // Image controls (NEW - Phase 11)
  contrast?: number;      // 50-150 (100 = default)
  saturation?: number;    // 0-200 (100 = default)
  exposure?: number;      // 50-150 (100 = default)
  // Advanced tone controls (NEW - Phase 11)
  shadows?: number;       // -50 to +50 (0 = default)
  highlights?: number;    // -50 to +50 (0 = default)
  blackPoint?: number;    // -50 to +50 (0 = default)
}

// Example dramatic preset using full range
export const LIGHT_PRESETS: LightPreset[] = [
  {
    name: 'Natural',
    brightness: 1,
    warmth: 0,
    tintColor: null,
    tintIntensity: 0,
    // No image/tone controls = all defaults
  },
  {
    name: 'Vivid',
    brightness: 1.1,
    warmth: 0.1,
    tintColor: null,
    tintIntensity: 0,
    contrast: 115,      // +15% contrast
    saturation: 140,    // +40% saturation
    exposure: 105,      // +5% exposure
    shadows: -10,       // Deepen shadows slightly
  },
  {
    name: 'Moody',
    brightness: 0.85,
    warmth: 0.2,
    tintColor: null,
    tintIntensity: 0,
    contrast: 125,      // +25% contrast
    saturation: 90,     // -10% saturation
    exposure: 95,       // -5% exposure
    shadows: -25,       // Crush shadows
    blackPoint: -15,    // Deeper blacks
  },
  // ... more dramatic presets
];
```

**Why this approach:**
- Maintains backward compatibility (optional properties)
- Presets control ALL aspects of the image (light + image + tone)
- Users get bold, recognizable effects like Instagram filters
- Context decision: "preset sets all values, any manual slider change switches display to 'Custom'"

### Pattern 2: Preset Application Resets All Controls
**What:** When preset selected, reset ALL controls to preset values (or defaults if not specified)
**When to use:** Capture page preset handler
**Example:**
```typescript
// In capture page component
const handlePresetSelect = useCallback(
  (preset: LightPreset) => {
    // Apply light settings
    applyPreset(preset);

    // Apply or reset image controls
    imageControls.setContrast(preset.contrast ?? DEFAULT_IMAGE_CONTROLS.contrast);
    imageControls.setSaturation(preset.saturation ?? DEFAULT_IMAGE_CONTROLS.saturation);
    imageControls.setExposure(preset.exposure ?? DEFAULT_IMAGE_CONTROLS.exposure);

    // Apply or reset advanced tone controls
    advancedToneControls.setShadows(preset.shadows ?? 0);
    advancedToneControls.setHighlights(preset.highlights ?? 0);
    advancedToneControls.setBlackPoint(preset.blackPoint ?? 0);
  },
  [applyPreset, imageControls, advancedToneControls]
);
```

**Behavior from CONTEXT.md:**
- Preset sets all values (light + image + tone)
- Any manual slider change switches display to "Custom" (already implemented in Phase 9/10)
- Selecting a new preset overrides all manual changes

### Pattern 3: Opacity-Based Twinkle Animation
**What:** Use CSS keyframes to animate star opacity for twinkle effect
**When to use:** StarBackground component enhancement
**Example:**
```css
/* Twinkle animation - fade in/out at random intervals */
@keyframes twinkle {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

/* Apply with randomized delays for natural effect */
.star-layer-small {
  animation: twinkle 3s ease-in-out infinite;
  animation-delay: calc(var(--star-index) * 0.1s);
}

.star-layer-medium {
  animation: twinkle 4s ease-in-out infinite;
  animation-delay: calc(var(--star-index) * 0.15s);
}

.star-layer-large {
  animation: twinkle 5s ease-in-out infinite;
  animation-delay: calc(var(--star-index) * 0.2s);
}
```

**Why opacity (not transform scale):**
- Opacity is GPU-accelerated, one of the two cheapest properties to animate (opacity + transform)
- Scale/zoom animations can trigger vestibular motion disorders
- Fade effect is classic "twinkle" that users expect from star backgrounds
- Source: [web.dev - How to create high-performance CSS animations](https://web.dev/articles/animations-guide)

### Pattern 4: Accessibility with prefers-reduced-motion
**What:** Disable animations when user has reduced motion preference enabled
**When to use:** Always for all non-essential animations
**Example:**
```tsx
// In star-background.tsx
export function StarBackground({ className = '' }: StarBackgroundProps) {
  // ... existing star generation logic ...

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Small stars with animation */}
      <div
        className="absolute w-[1px] h-[1px] animate-twinkle-slow"
        style={{
          boxShadow: starLayers.small,
          backgroundColor: 'transparent',
        }}
      />
      {/* Medium stars with animation */}
      <div
        className="absolute w-[2px] h-[2px] rounded-full animate-twinkle-medium"
        style={{
          boxShadow: starLayers.medium,
          backgroundColor: 'transparent',
        }}
      />
      {/* Large stars with animation */}
      <div
        className="absolute w-[3px] h-[3px] rounded-full animate-twinkle-fast"
        style={{
          boxShadow: starLayers.large,
          backgroundColor: 'transparent',
        }}
      />
    </div>
  );
}
```

```css
/* In globals.css or component styles */
@keyframes twinkle {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.animate-twinkle-slow {
  animation: twinkle 4s ease-in-out infinite;
}

.animate-twinkle-medium {
  animation: twinkle 5s ease-in-out infinite;
  animation-delay: 1s;
}

.animate-twinkle-fast {
  animation: twinkle 3s ease-in-out infinite;
  animation-delay: 0.5s;
}

/* Respect user's motion preferences */
@media (prefers-reduced-motion: reduce) {
  .animate-twinkle-slow,
  .animate-twinkle-medium,
  .animate-twinkle-fast {
    animation: none;
  }
}
```

**WCAG Compliance:**
- Supports WCAG 2.3.3 (AAA): Animation from Interactions
- Disabling non-essential animations prevents vestibular motion disorders
- Users enable this in OS: Windows (Settings → Accessibility → Visual effects → Animation effects Off), Mac (System Settings → Accessibility → Display → Reduce motion On)
- Source: [W3C WCAG 2.1 - Understanding Success Criterion 2.3.3](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html)

### Pattern 5: Sticker Category Rename
**What:** Update type definition and display label from "cursed" to "moods"
**When to use:** Phase 11 VIS-02 requirement
**Example:**
```typescript
// In sticker-assets.ts
export interface Sticker {
  id: string;
  name: string;
  src: string;
  category: 'kawaii' | 'space' | 'fun' | 'moods' | 'flork'; // Changed from 'cursed'
  defaultWidth: number;
}

// Update all sticker definitions
export const STICKERS: Sticker[] = [
  // ...
  {
    id: 'cursed-pleading',
    name: 'Pleading',
    src: '/stickers/cursed-pleading.svg',
    category: 'moods', // Changed from 'cursed'
    defaultWidth: 60,
  },
  // ... all other cursed stickers
];
```

```typescript
// In sticker-picker.tsx
const CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'moods', label: 'Moods' },      // Changed from 'cursed'
  { id: 'flork', label: 'Flork' },
  { id: 'fun', label: 'Fun' },
  { id: 'space', label: 'Space' },
];
```

**Note:** Sticker IDs (e.g., "cursed-pleading") can remain unchanged - they're internal identifiers and don't need to match the category name.

### Anti-Patterns to Avoid
- **Don't animate transform/scale on stars:** Triggers motion sickness, worse performance than opacity
- **Don't use JavaScript setInterval for twinkle:** CSS keyframes are hardware-accelerated and much more performant
- **Don't ignore prefers-reduced-motion:** Violates accessibility guidelines, causes discomfort for users with vestibular disorders
- **Don't make presets too subtle:** Context decision specifies "dramatic effects" and "bold, Instagram-filter-style transformations"
- **Don't forget to update type union:** Changing category string literal requires updating the type in two places (interface + CATEGORIES array)

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Star animation system | Custom JavaScript animation loop | CSS @keyframes | GPU-accelerated, 10x simpler, no dependencies |
| Reduced motion detection | Manual localStorage flag | CSS @media (prefers-reduced-motion) | OS-level setting, WCAG compliant, standard approach |
| Random animation delays | JavaScript random() with inline styles | CSS animation-delay with :nth-child or calc() | Deterministic, no JS needed, better performance |
| Instagram filter values | Trial and error testing | Reference CSSgram library presets | 100+ community-tested filter combinations available |
| Preset application logic | New state management | Extend existing handlePresetSelect pattern | Already handles image controls reset from Phase 9/10 |

**Key insight:** The existing codebase has all the infrastructure. Phase 11 is configuration changes (preset values, animation CSS, label strings), not architectural changes.

## Common Pitfalls

### Pitfall 1: Animation Performance on Mobile
**What goes wrong:** Star animations cause janky, dropped frames on mobile devices
**Why it happens:** Too many elements animating, or animating expensive properties
**How to avoid:**
- Only animate `opacity` (not transform, not scale, not color)
- Use `will-change: opacity` sparingly if needed (don't overuse)
- Limit to 3 star layers (already implemented: small, medium, large)
- Test on actual mobile devices, not just desktop simulators
**Warning signs:** Choppy animation, reduced frame rate, battery drain
**Source:** [Smashing Magazine - GPU Animation: Doing It Right](https://www.smashingmagazine.com/2016/12/gpu-animation-doing-it-right/)

### Pitfall 2: Forgetting prefers-reduced-motion
**What goes wrong:** Users with motion sensitivity experience nausea/dizziness from star animation
**Why it happens:** Developer doesn't add `@media (prefers-reduced-motion: reduce)` rule
**How to avoid:**
- Add media query that sets `animation: none` on all animated elements
- Test by enabling reduced motion in OS settings
- Consider this a MUST-HAVE, not optional enhancement
**Warning signs:** Accessibility audit failures, user complaints about motion sickness
**Source:** [W3C CSS Technique C39 - Using the CSS prefers-reduced-motion query](https://www.w3.org/WAI/WCAG21/Techniques/css/C39)

### Pitfall 3: Presets Don't Feel Dramatic Enough
**What goes wrong:** Enhanced presets still look too subtle, users can't tell difference between presets
**Why it happens:** Using conservative value ranges (e.g., contrast 95-105 instead of 70-150)
**How to avoid:**
- Context decision: "Dramatic effects — presets should be bold, Instagram-filter-style transformations"
- Use FULL range: contrast 70-150, saturation 50-200, shadows/highlights ±30-50
- Reference Instagram filters: Clarendon (+contrast +saturation), Valencia (+warmth +exposure), Gingham (-saturation +contrast)
- Test presets visually - if you can't immediately see the difference, increase the values
**Warning signs:** User testing shows people can't distinguish presets
**Source:** [CSSgram - Instagram filter CSS library](https://github.com/una/CSSgram) shows typical Instagram filter ranges

### Pitfall 4: Preset Selection Doesn't Reset Manual Changes
**What goes wrong:** User adjusts contrast to +30, selects "Vivid" preset, but contrast stays at +30 instead of preset's +15
**Why it happens:** handlePresetSelect only applies light settings, doesn't touch image/tone controls
**How to avoid:**
- Context decision: "preset sets all values, any manual slider change switches display to 'Custom' but keeps adjustments"
- When preset selected, set ALL controls to preset values (or defaults if not specified)
- See Pattern 2 above for implementation
**Warning signs:** Presets don't look as expected because manual adjustments persist

### Pitfall 5: Animation Starts Mid-Cycle
**What goes wrong:** Page loads and stars are already mid-fade instead of starting from full opacity
**Why it happens:** Animation starts immediately on render without considering initial state
**How to avoid:**
- Set `animation-fill-mode: backwards` to apply first keyframe before animation starts
- Or use negative animation-delay to start partway through cycle
- For random start points: use varied animation-delays (some stars start at 0s, others at 1s, 2s, etc.)
**Warning signs:** Stars "pop" in at unexpected opacity levels on page load

### Pitfall 6: TypeScript Errors After Category Rename
**What goes wrong:** Renaming "cursed" to "moods" breaks type checking in multiple files
**Why it happens:** String literal union type 'kawaii' | 'cursed' | ... is used in interface, but string values in STICKERS array and CATEGORIES array must match exactly
**How to avoid:**
- Update in ORDER:
  1. Sticker interface type union: `'moods'` instead of `'cursed'`
  2. All STICKERS array entries: `category: 'moods'`
  3. CATEGORIES display array: `{ id: 'moods', label: 'Moods' }`
  4. Verify TypeScript compilation: `npm run build` or `tsc --noEmit`
**Warning signs:** TypeScript errors about type mismatch, "Type '"cursed"' is not assignable to type..."

## Code Examples

Verified patterns from official sources and existing codebase:

### Twinkle Animation Keyframes
```css
/* Source: Derived from CSS-Tricks twinkle patterns + MDN animation documentation */
@keyframes twinkle {
  0% {
    opacity: 1;
  }
  50% {
    opacity: 0.3; /* Fade to 30% - noticeable but not fully gone */
  }
  100% {
    opacity: 1;
  }
}

/* Different durations for each layer create natural randomness */
.star-small {
  animation: twinkle 4s ease-in-out infinite;
}

.star-medium {
  animation: twinkle 5s ease-in-out infinite;
  animation-delay: 1s; /* Offset from small stars */
}

.star-large {
  animation: twinkle 3s ease-in-out infinite;
  animation-delay: 0.5s; /* Different offset */
}

/* Accessibility: disable animations for users with motion sensitivity */
@media (prefers-reduced-motion: reduce) {
  .star-small,
  .star-medium,
  .star-large {
    animation: none;
  }
}
```

### Comprehensive Preset with Full Control Range
```typescript
// Source: Existing project code + Instagram filter reference
{
  name: 'Clarendon',
  // Light settings
  brightness: 1.05,
  warmth: 0.1,
  tintColor: null,
  tintIntensity: 0,
  // Image controls - DRAMATIC values
  contrast: 125,      // +25% contrast (Instagram Clarendon signature)
  saturation: 140,    // +40% saturation (vibrant colors)
  exposure: 105,      // +5% exposure (slight lift)
  // Advanced tone controls
  shadows: -20,       // Crush shadows for depth
  highlights: 10,     // Boost highlights slightly
  blackPoint: -10,    // Deeper blacks
}
```

### Instagram Filter Examples to Reference
```typescript
// Source: CSSgram library (https://una.github.io/CSSgram/)
// These show typical ranges for dramatic filters

// Valencia (warm vintage)
{
  name: 'Valencia',
  brightness: 1.08,
  warmth: 0.6,       // Strong warm cast
  tintColor: null,
  tintIntensity: 0,
  contrast: 108,
  saturation: 110,
  exposure: 108,
  shadows: 10,       // Lift shadows
}

// Gingham (low saturation, high contrast)
{
  name: 'Gingham',
  brightness: 1.05,
  warmth: 0,
  tintColor: null,
  tintIntensity: 0,
  contrast: 115,
  saturation: 70,    // Reduce saturation (-30%)
  exposure: 100,
  highlights: 15,    // Bright, airy feel
}

// X-Pro II (strong contrast, shadows)
{
  name: 'X-Pro II',
  brightness: 1,
  warmth: -0.2,      // Cool cast
  tintColor: null,
  tintIntensity: 0,
  contrast: 130,     // High contrast
  saturation: 110,
  exposure: 100,
  shadows: -30,      // Heavy shadow crush
  blackPoint: -20,   // Deep blacks
}
```

### StarBackground Component with Animation
```tsx
// Source: Existing project code + CSS animation patterns
'use client';

import { useMemo } from 'react';

// ... existing seededRandom and generateStarShadow functions ...

export function StarBackground({ className = '' }: StarBackgroundProps) {
  const starLayers = useMemo(
    () => ({
      small: generateStarShadow(200, 2000, 2000, 12345),
      medium: generateStarShadow(100, 2000, 2000, 67890),
      large: generateStarShadow(50, 2000, 2000, 11111, 'oklch(0.95 0.05 200 / 0.8)'),
    }),
    []
  );

  return (
    <div
      className={`fixed inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    >
      {/* Small stars - 1px with slow twinkle */}
      <div
        className="absolute w-[1px] h-[1px] animate-twinkle-slow"
        style={{
          boxShadow: starLayers.small,
          backgroundColor: 'transparent',
        }}
      />
      {/* Medium stars - 2px with medium twinkle */}
      <div
        className="absolute w-[2px] h-[2px] rounded-full animate-twinkle-medium"
        style={{
          boxShadow: starLayers.medium,
          backgroundColor: 'transparent',
        }}
      />
      {/* Large stars - 3px with fast twinkle */}
      <div
        className="absolute w-[3px] h-[3px] rounded-full animate-twinkle-fast"
        style={{
          boxShadow: starLayers.large,
          backgroundColor: 'transparent',
        }}
      />
    </div>
  );
}
```

### Tailwind CSS Animation Configuration
```javascript
// In tailwind.config.js (if using Tailwind v3+)
module.exports = {
  theme: {
    extend: {
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.3' },
        },
      },
      animation: {
        'twinkle-slow': 'twinkle 4s ease-in-out infinite',
        'twinkle-medium': 'twinkle 5s ease-in-out infinite 1s',
        'twinkle-fast': 'twinkle 3s ease-in-out infinite 0.5s',
      },
    },
  },
}
```

### Sticker Category Update
```typescript
// In sticker-assets.ts
export interface Sticker {
  id: string;
  name: string;
  src: string;
  category: 'kawaii' | 'space' | 'fun' | 'moods' | 'flork'; // CHANGED
  defaultWidth: number;
}

// Update all cursed stickers
{
  id: 'cursed-pleading',
  name: 'Pleading',
  src: '/stickers/cursed-pleading.svg',
  category: 'moods', // CHANGED
  defaultWidth: 60,
},
```

```typescript
// In sticker-picker.tsx
const CATEGORIES: { id: StickerCategory; label: string }[] = [
  { id: 'kawaii', label: 'Kawaii' },
  { id: 'moods', label: 'Moods' },      // CHANGED
  { id: 'flork', label: 'Flork' },
  { id: 'fun', label: 'Fun' },
  { id: 'space', label: 'Space' },
];
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| JavaScript animation loops | CSS @keyframes | Baseline 2016 | GPU-accelerated, declarative, much simpler |
| No motion preferences | prefers-reduced-motion media query | Baseline 2020 | WCAG AAA compliance, user comfort |
| Subtle filter adjustments | Instagram-style dramatic presets | Industry trend 2015+ | Recognizable, shareable aesthetic |
| Static backgrounds | Animated backgrounds with accessibility | Modern UI trend 2020+ | Adds atmosphere without sacrificing usability |
| Generic category names | Mood-based category labels | Content moderation trend 2023+ | More inclusive, less edgy terminology |

**Deprecated/outdated:**
- jQuery animation methods for CSS effects - CSS animations are now standard
- Vendor prefixes for @keyframes (@-webkit-keyframes) - no longer needed as of 2016
- Ignoring prefers-reduced-motion - now a WCAG AAA requirement and best practice
- Transform-based twinkle effects - opacity animations are more performant and accessible

## Open Questions

Things that couldn't be fully resolved:

1. **Which pages get star animation beyond landing page?**
   - What we know: Context marks this as "Claude's discretion" - landing page definitely gets animation
   - What's unclear: Should capture page, editor page, review page also get animated stars?
   - Recommendation: **Landing page only** for Phase 11. Rationale: Landing page uses BaseLayout which already has StarBackground. Capture/Editor use StudioLayout which has different background treatment. Keep star animation special to landing page for now. If user feedback requests it elsewhere, add in future phase.

2. **Should presets also affect ring light settings?**
   - What we know: Context marks "Whether each preset should also affect light settings (ring light color/intensity)" as Claude's discretion
   - What's unclear: Would colored ring light enhance or distract from preset aesthetic?
   - Recommendation: **No, keep ring light separate** for Phase 11. Rationale: Current presets set tintColor: null, tintIntensity: 0, meaning ring light is independent user control. Users can combine any preset with any ring light color. This provides more flexibility. If user testing shows people want preset-specific ring light colors, add in future enhancement.

3. **Exact preset values to use**
   - What we know: Context says "dramatic effects" and "full range" but doesn't specify exact numbers
   - What's unclear: Which combinations look best for photobooth use case?
   - Recommendation: Start with Instagram filter references (Valencia, Clarendon, Gingham) and adjust based on testing. Add "Test Presets" task to PLAN for validating preset look/feel with real photos.

4. **Preset naming**
   - What we know: Current names are Natural, Warm, Cool, Golden Hour, Studio, Soft, Bright, Moody, Sunset, Arctic
   - What's unclear: Should these be renamed to match Instagram aesthetic (Clarendon, Valencia, etc.) or keep current names?
   - Recommendation: **Keep current names** and enhance with dramatic values. Users recognize "Warm" and "Moody" better than "Valencia" and "X-Pro II". Names are friendly and approachable for photobooth context.

5. **Animation intensity/opacity range**
   - What we know: Context says "Noticeable but calm intensity"
   - What's unclear: Should stars fade to 0.3 opacity, 0.5 opacity, or something else?
   - Recommendation: Start with 50% keyframe at opacity: 0.3 (70% fade). This is noticeable but not jarring. Adjust in testing if too subtle or too intense.

## Sources

### Primary (HIGH confidence)
- [MDN: CSS @keyframes](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@keyframes) - Animation syntax, browser support
- [MDN: CSS animation property](https://developer.mozilla.org/en-US/docs/Web/CSS/animation) - Animation timing, delay, iteration
- [MDN: prefers-reduced-motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion) - Accessibility media query
- [W3C WCAG 2.1 - Animation from Interactions](https://www.w3.org/WAI/WCAG21/Understanding/animation-from-interactions.html) - Success Criterion 2.3.3
- [W3C CSS Technique C39](https://www.w3.org/WAI/WCAG21/Techniques/css/C39) - Using prefers-reduced-motion
- Existing project codebase - Phases 9-10 filter system, StarBackground component, preset handling

### Secondary (MEDIUM confidence)
- [web.dev: How to create high-performance CSS animations](https://web.dev/articles/animations-guide) - Performance best practices, opacity/transform optimization
- [Smashing Magazine: GPU Animation - Doing It Right](https://www.smashingmagazine.com/2016/12/gpu-animation-doing-it-right/) - will-change usage, compositing layers
- [CSSgram - Instagram filter CSS library](https://github.com/una/CSSgram) - Instagram filter value references (contrast, saturation ranges)
- [CSS-Tricks: Different Approaches for Creating a Staggered Animation](https://css-tricks.com/different-approaches-for-creating-a-staggered-animation/) - animation-delay patterns
- [Josh Collinsworth: Ten tips for better CSS transitions and animations](https://joshcollinsworth.com/blog/great-transitions) - Animation timing, easing functions

### Tertiary (LOW confidence)
- [CodePen: Pure CSS twinkling stars background](https://codepen.io/agoodwin/pen/NMJoER) - Community implementation example (not authoritative)
- [Instagram.css - Pure CSS Instagram filters](https://picturepan2.github.io/instagram.css/) - Filter library (useful reference but not official Instagram specs)
- WebSearch results on Instagram filter trends 2026 - Marketing articles about popular filters (directional guidance only)

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - CSS animations are baseline, existing project infrastructure proven
- Architecture patterns: HIGH - Following existing Phases 9-10 patterns, minimal new code
- Star animation approach: HIGH - CSS keyframes + opacity is well-established best practice
- Accessibility implementation: HIGH - prefers-reduced-motion is standard WCAG technique
- Preset value ranges: MEDIUM - Instagram filter references provide guidance, but exact values need testing
- Which pages get animation: MEDIUM - Landing page confirmed, others are judgment call
- Ring light in presets: MEDIUM - Keeping separate is safer default, can enhance later if needed

**Research date:** 2026-01-23
**Valid until:** 2026-02-23 (30 days - stable CSS standards, established project patterns)
