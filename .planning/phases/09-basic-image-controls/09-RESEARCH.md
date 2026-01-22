# Phase 9: Basic Image Controls - Research

**Researched:** 2026-01-22
**Domain:** CSS filters for real-time image adjustment on video preview and canvas capture
**Confidence:** HIGH

## Summary

This phase implements real-time image adjustments (Contrast, Saturation, Exposure) on webcam video preview using CSS filters, with the same filters applied during photo capture via canvas context. The project already uses this architecture successfully for the virtual ring light feature (Phase 3), providing a proven pattern to follow.

CSS filters provide hardware-accelerated, performant real-time adjustments. The filters are applied to the video element for preview, then captured via `CanvasRenderingContext2D.filter` during photo capture to permanently apply the adjustments. This is identical to the existing light settings implementation.

**Primary recommendation:** Extend the existing `filter-utils.ts` and `use-light-settings.ts` pattern with new image control properties (contrast, saturation, exposure). Keep light settings and image controls as separate concerns that both contribute to the final filter string.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| CSS filter property | Built-in | Real-time video preview adjustments | Native browser API, GPU-accelerated, widely supported since 2016 |
| CanvasRenderingContext2D.filter | Built-in | Apply filters during capture | Matches CSS filter syntax, captures adjusted image permanently |
| context-filter-polyfill | ^0.3.23 | Safari canvas filter support | Already in project, ensures cross-browser compatibility |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| React useState/useMemo | Built-in | State management and computed filter strings | Standard React patterns for reactive state |
| localStorage | Built-in | Persist user preferences | For session persistence if desired |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS filters | WebGL shaders | 100x more complex, overkill for basic adjustments, already using CSS filters successfully |
| CSS filters | SVG filters | More flexible but less performant, unnecessary complexity |
| Native range inputs | Third-party slider library | Would add bundle size for features already achievable with styled native inputs (existing LightSlider component) |

**Installation:**
```bash
# No new dependencies required
# context-filter-polyfill already installed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── filter-utils.ts          # Extend with image control types and builder
├── hooks/
│   └── use-image-controls.ts    # New hook (or extend use-light-settings.ts)
├── components/camera/
│   ├── image-controls-panel.tsx # New collapsible panel component
│   └── image-slider.tsx         # Reusable slider with reset button
```

### Pattern 1: Separate Image Controls from Light Settings
**What:** Keep light settings (brightness/warmth from virtual ring light) separate from image controls (contrast/saturation/exposure)
**When to use:** Always - they serve different purposes and should be independently adjustable
**Example:**
```typescript
// In filter-utils.ts
export interface ImageControls {
  contrast: number;    // 0-200% (100 = no change)
  saturation: number;  // 0-200% (100 = no change)
  exposure: number;    // 50-150% (100 = no change, maps to brightness)
}

export const DEFAULT_IMAGE_CONTROLS: ImageControls = {
  contrast: 100,
  saturation: 100,
  exposure: 100,
};

// Build combined filter string
export function buildCombinedFilterString(
  lightSettings: LightSettings,
  imageControls: ImageControls
): string {
  const filters: string[] = [];

  // Apply image controls first (more fundamental adjustments)
  if (imageControls.exposure !== 100) {
    filters.push(`brightness(${imageControls.exposure}%)`);
  }
  if (imageControls.contrast !== 100) {
    filters.push(`contrast(${imageControls.contrast}%)`);
  }
  if (imageControls.saturation !== 100) {
    filters.push(`saturate(${imageControls.saturation}%)`);
  }

  // Then apply light settings (existing logic)
  const lightFilters = buildFilterString(lightSettings);
  if (lightFilters !== 'none') {
    filters.push(lightFilters);
  }

  return filters.length > 0 ? filters.join(' ') : 'none';
}
```

### Pattern 2: Slider with Individual Reset Button
**What:** Each slider has its own reset icon that returns only that value to default, plus a global "Reset All" button
**When to use:** For image adjustment UI where users frequently experiment and need granular control
**Example:**
```typescript
// Extend existing LightSlider component or create ImageSlider
interface ImageSliderProps {
  label: string;
  value: number;
  defaultValue: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  onReset: () => void;
  showModifiedIndicator?: boolean; // Dot next to label when value !== default
}
```

### Pattern 3: Filter Order Matters
**What:** CSS filters apply in the order specified, affecting the final result
**When to use:** Always - maintain consistent order for predictable results
**Best practice order:**
1. Exposure (brightness) - fundamental light adjustment
2. Contrast - tonal range adjustment
3. Saturation - color intensity adjustment
4. Light settings (warmth/tint) - stylistic color shifts

Source: [MDN CSS filter documentation](https://developer.mozilla.org/en-US/docs/Web/CSS/filter)

### Pattern 4: Value Display on Slider
**What:** Show current numeric value near slider for precision feedback
**When to use:** Always for image editing controls - users need to know exact values
**Recommended approach:**
- Display value inline next to label (e.g., "Contrast: +15")
- OR use an `<output>` element positioned near thumb
- Avoid tooltip-on-hover only (not accessible, poor UX)

Source: [Smashing Magazine - Designing Perfect Slider UX](https://www.smashingmagazine.com/2017/07/designing-perfect-slider/)

### Anti-Patterns to Avoid
- **Don't apply filters to canvas element for capture:** CSS filters on the canvas element are non-destructive and won't be captured. Must use `ctx.filter` instead.
- **Don't recalculate filter string on every render:** Use `useMemo` to compute filter string only when values change (existing pattern in `use-light-settings.ts`)
- **Don't use arbitrary slider ranges:** Use standard photo editing ranges (contrast/saturation 0-200%, exposure ±2 stops) for familiar UX
- **Don't hide the Reset All button:** Make it always visible so users can quickly return to defaults after experimentation

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| CSS filter string generation | Manual string concatenation | Extend existing `buildFilterString()` in `filter-utils.ts` | Already tested, handles edge cases, proven in production |
| Slider component | Custom range input styling | Extend existing `LightSlider` component | Already styled, accessible, matches design system |
| State management hook | Raw useState with filters | Pattern from `use-light-settings.ts` | Handles memoization, callbacks, preset application correctly |
| Canvas filter capture | Custom implementation | Use existing `captureFrameWithFilter()` | Already handles polyfill, mirroring, filter reading |
| localStorage persistence | Manual localStorage calls | Create custom hook with lazy initialization | Prevents SSR issues, handles JSON serialization, syncs with useEffect |

**Key insight:** The project already has a complete, working implementation of CSS filter adjustment for the virtual ring light. Image controls are just additional filter properties following the exact same pattern.

## Common Pitfalls

### Pitfall 1: Filter Application Timing on Canvas
**What goes wrong:** Applying filters to canvas element instead of context, resulting in filters not being captured in exported image
**Why it happens:** CSS `filter` property can be applied to both canvas element and canvas context, but only context filters are captured
**How to avoid:** Always use `ctx.filter = filterString` before `ctx.drawImage()`, never style.filter on the canvas element for capture
**Warning signs:** Preview shows filters but exported image doesn't
**Source:** [MDN CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter)

### Pitfall 2: Exposure Range Mapping
**What goes wrong:** Using slider range (-50 to +50) directly as brightness percentage values
**Why it happens:** Requirements specify "Exposure slider" but CSS has no `exposure()` filter, only `brightness()`
**How to avoid:**
- Map slider range to brightness percentage correctly
- Typical photo editing: -2 to +2 stops (EV)
- CSS brightness: 0% = black, 100% = normal, 200% = 2x bright
- Map slider -50→50% brightness, 0→100%, +50→150% (or similar sensible range)
**Warning signs:** Slider at 0 makes image black instead of unchanged
**Source:** [Expert Photography - Exposure Editing](https://expertphotography.com/exposure-x7-review/)

### Pitfall 3: Filter Order Produces Unexpected Results
**What goes wrong:** Filters applied in wrong order create unexpected color shifts or tonal issues
**Why it happens:** Filter order matters - `contrast() saturate()` produces different results than `saturate() contrast()`
**How to avoid:** Establish consistent order and document it: exposure → contrast → saturation → warmth
**Warning signs:** Adjusting contrast also seems to change saturation, or colors look wrong
**Source:** [MDN filter documentation](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - "filters are applied in the order declared"

### Pitfall 4: Performance on Mobile
**What goes wrong:** Sluggish preview updates or dropped frames when adjusting sliders on mobile devices
**Why it happens:** CSS filters are GPU-intensive, especially on lower-end mobile devices
**How to avoid:**
- Use `useMemo` to avoid recalculating filter strings unnecessarily
- Consider throttling/debouncing slider onChange for very slow devices (though likely unnecessary given existing light settings work fine)
- Test on actual mobile devices, not just simulators
**Warning signs:** Choppy video preview when dragging sliders
**Source:** [A Faster Web - CSS Filters and Mobile Performance](https://www.afasterweb.com/2016/01/31/css-filters-and-mobile-performance/)

### Pitfall 5: localStorage and SSR with Next.js
**What goes wrong:** "localStorage is not defined" errors during server-side rendering
**Why it happens:** Next.js pre-renders pages on server where localStorage doesn't exist
**How to avoid:**
- Use lazy initialization pattern with useState: `useState(() => getFromLocalStorage())`
- Check `typeof window !== 'undefined'` before accessing localStorage
- Only read/write localStorage in useEffect (client-side only)
**Warning signs:** Build fails or hydration errors in Next.js
**Source:** [Josh W. Comeau - Persisting React State in localStorage](https://www.joshwcomeau.com/react/persisting-react-state-in-localstorage/)

### Pitfall 6: Quick Presets Don't Reset Image Controls
**What goes wrong:** User adjusts contrast to +30, then selects "Warm" preset - contrast stays at +30 instead of resetting
**Why it happens:** Context requirement says "Quick Presets override manual slider values — selecting a preset resets sliders to that preset's values"
**How to avoid:** When a light preset is applied, reset image controls to defaults
**Warning signs:** Presets don't look as expected because manual adjustments persist
**Source:** Phase 9 CONTEXT.md decision

## Code Examples

Verified patterns from official sources and existing codebase:

### CSS Filter Application to Video Element
```typescript
// Source: Existing project code - camera-viewfinder.tsx
<video
  ref={videoRef}
  autoPlay
  playsInline
  muted
  className="h-full w-full object-cover"
  style={{
    transform: 'scaleX(-1)',
    filter: filterStyle || 'none',  // CSS filter applies to preview
  }}
/>
```

### Canvas Filter Application During Capture
```typescript
// Source: Existing project code - capture-utils.ts
export function captureFrameWithFilter(
  video: HTMLVideoElement,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): string | null {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  // Get computed filter from video element's style
  const videoStyles = window.getComputedStyle(video);
  const filterValue = videoStyles.getPropertyValue('filter');

  // Apply filter to canvas context (polyfill handles Safari)
  ctx.filter = filterValue !== 'none' ? filterValue : 'none';

  // Apply mirroring and draw
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL(format, quality);
}
```

### Memoized Filter String Generation
```typescript
// Source: Existing project code - use-light-settings.ts
const filterString = useMemo(() => buildFilterString(settings), [settings]);
```

### localStorage Persistence Hook Pattern
```typescript
// Source: Josh W. Comeau - Persisting React State
function usePersistedState<T>(key: string, defaultValue: T) {
  const [state, setState] = useState<T>(() => {
    // Lazy initialization - only runs on first render
    if (typeof window === 'undefined') return defaultValue;

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.warn(`Error reading localStorage key "${key}":`, error);
      return defaultValue;
    }
  });

  useEffect(() => {
    // Sync to localStorage on state changes (client-side only)
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch (error) {
      console.warn(`Error writing localStorage key "${key}":`, error);
    }
  }, [key, state]);

  return [state, setState] as const;
}
```

### Range Input with Value Display
```html
<!-- Source: W3Schools HTML5 Range Guide -->
<div className="flex items-center justify-between">
  <label htmlFor="contrast">Contrast</label>
  <output htmlFor="contrast">{contrastValue > 0 ? '+' : ''}{contrastValue}</output>
</div>
<input
  id="contrast"
  type="range"
  min="-50"
  max="50"
  value={contrastValue}
  onChange={(e) => setContrastValue(parseInt(e.target.value))}
/>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual pixel manipulation | CSS filter property | Baseline 2016 | GPU-accelerated, declarative, much simpler |
| WebGL shaders for all effects | CSS filters for basic adjustments | Ongoing | Complexity reserved for advanced effects only |
| Global filter state | Separate light/image control concerns | This phase | Better separation of concerns, independent control |
| Uncontrolled range inputs | Controlled components with reset | Modern React | Better UX, easier to implement preset behavior |

**Deprecated/outdated:**
- Vendor prefixes for filter property (was `-webkit-filter`) - no longer needed as of 2016, baseline browser support achieved
- Applying filters via background-image with SVG data URIs - CSS filter property is now standard and better supported

## Open Questions

Things that couldn't be fully resolved:

1. **Exposure slider range mapping**
   - What we know: Requirements say "IMG-03: User can adjust Exposure via slider" but don't specify range
   - What's unclear: Should it match Contrast (-50 to +50) or use different range?
   - Recommendation: Use -50 to +50 for consistency, map to brightness 50%-150% (±0.5 EV equivalent)

2. **Session persistence decision**
   - What we know: Context marks "Whether settings persist between sessions" as Claude's discretion
   - What's unclear: Does user want persistence or fresh start each session?
   - Recommendation: **Don't persist** - fresh start is safer default for photo booth use case where multiple users share device. Easy to add later if needed.

3. **Modified count in collapsed header**
   - What we know: Context marks "Whether collapsed header shows modified count" as Claude's discretion
   - What's unclear: Is this worth the complexity?
   - Recommendation: **Yes, show count** - "Basic (2)" when 2 sliders are adjusted. Helps users know state without expanding panel.

4. **Reset All button position**
   - What we know: Context marks "Reset All button position (header vs below sliders)" as Claude's discretion
   - What's unclear: Which provides better UX?
   - Recommendation: **Below sliders** - keeps header clean, puts reset near the controls it affects, matches common photo editing UI patterns

## Sources

### Primary (HIGH confidence)
- [MDN: CSS filter property](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Baseline browser support, filter functions, value ranges
- [MDN: CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) - Canvas filter application, best practices
- Existing project codebase - Proven pattern in use-light-settings.ts, filter-utils.ts, capture-utils.ts

### Secondary (MEDIUM confidence)
- [Smashing Magazine: Designing Perfect Slider UX](https://www.smashingmagazine.com/2017/07/designing-perfect-slider/) - Slider UX patterns verified against industry practices
- [Josh W. Comeau: Persisting React State in localStorage](https://www.joshwcomeau.com/react/persisting-react-state-in-localstorage/) - localStorage patterns from established React educator
- [A Faster Web: CSS Filters and Mobile Performance](https://www.afasterweb.com/2016/01/31/css-filters-and-mobile-performance/) - Performance considerations

### Tertiary (LOW confidence)
- WebSearch results on photo editing exposure ranges - Indicates professional software uses -5 to +5 stops, but most common corrections are ±2 stops. No single authoritative source for "correct" range.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - CSS filters are baseline browser features, already proven in this project
- Architecture: HIGH - Following existing pattern from light settings feature
- Pitfalls: HIGH - Based on MDN documentation, existing code review, and established React patterns
- Exposure range mapping: MEDIUM - Requirements don't specify exact range, using reasonable defaults based on photo editing conventions
- UX decisions (persistence, count display): MEDIUM - Claude's discretion items with recommendations based on use case analysis

**Research date:** 2026-01-22
**Valid until:** 2026-02-22 (30 days - stable web standards, mature project stack)
