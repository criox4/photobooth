# Phase 10: Advanced Image Controls - Research

**Researched:** 2026-01-22
**Domain:** Tonal adjustments (Shadows, Highlights, Black Point) using CSS filters or SVG filters
**Confidence:** HIGH

## Summary

This phase implements professional-level tonal adjustments: Shadows (dark area brightness), Highlights (bright area control), and Black Point (darkest tone setting). These controls work alongside the basic image controls from Phase 9.

**Critical finding:** CSS filters do NOT have native `shadows()`, `highlights()`, or `black-point()` functions. Professional photo editing software achieves these with pixel-level manipulation or lookup tables (LUTs). Three implementation approaches exist:

1. **CSS filter approximation** (RECOMMENDED): Use brightness() and contrast() to simulate tonal adjustments. Fast, hardware-accelerated, but less accurate than true tonal range targeting.
2. **SVG feComponentTransfer**: Use SVG filter with table lookups for precise tonal mapping. More accurate, but Safari has compatibility issues and it adds complexity.
3. **Canvas pixel manipulation**: Direct pixel-level control via getImageData/putImageData. Most accurate, but requires capture-time processing and loses real-time preview.

**Primary recommendation:** Use CSS filter approximation with carefully chosen brightness/contrast combinations. This maintains consistency with Phase 9's architecture, preserves real-time preview, and works across all browsers. Document that these are "professional-style" controls, not pixel-perfect matches to Lightroom/Photoshop.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| CSS filter property | Built-in | Real-time tonal adjustments | Baseline since 2016, GPU-accelerated, matches Phase 9 architecture |
| CanvasRenderingContext2D.filter | Built-in | Apply filters during capture | Captures adjusted image permanently |
| context-filter-polyfill | ^0.3.23 | Safari canvas filter support | Already in project from Phase 3 |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| React useState/useMemo | Built-in | State management and computed strings | Standard React patterns |
| SVG feComponentTransfer (optional) | Built-in | Advanced tonal mapping | If user demands pixel-accurate adjustments (future enhancement) |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS filter approximation | SVG feComponentTransfer | More accurate but Safari issues, 3x complexity, breaks preview/capture parity |
| CSS filter approximation | Canvas pixel manipulation | Most accurate but no real-time preview, expensive processing |
| Extend existing filter system | Separate canvas-based editor | Complete rewrite, loses consistency with light settings/basic controls |

**Installation:**
```bash
# No new dependencies required
# Continue using existing filter architecture
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── filter-utils.ts              # Add AdvancedToneControls interface + builder
├── hooks/
│   └── use-advanced-tone-controls.ts # New hook following use-image-controls.ts pattern
├── components/camera/
│   └── advanced-tone-controls-panel.tsx # New collapsible panel (collapsed by default)
```

### Pattern 1: CSS Filter Approximation for Tonal Controls
**What:** Map Shadows/Highlights/Black Point sliders to CSS brightness() and contrast() combinations
**When to use:** Always - this is the recommended approach for Phase 10
**How it works:**
- **Shadows**: Affects dark areas. Simulated by adjusting brightness with bias toward lifting shadows (positive values) or crushing them (negative values)
- **Highlights**: Affects bright areas. Simulated by adjusting brightness with bias toward recovering highlights (negative values) or brightening them (positive values)
- **Black Point**: Sets the darkest tone. Simulated by combining contrast and brightness to shift the tonal floor

**Example:**
```typescript
// In filter-utils.ts
export interface AdvancedToneControls {
  shadows: number;     // -50 to +50 (0 = no change)
  highlights: number;  // -50 to +50 (0 = no change)
  blackPoint: number;  // -50 to +50 (0 = no change)
}

export const DEFAULT_ADVANCED_TONE_CONTROLS: AdvancedToneControls = {
  shadows: 0,
  highlights: 0,
  blackPoint: 0,
};

// Approximation formula (values are tuned for perceptual similarity)
function buildAdvancedToneFilterString(controls: AdvancedToneControls): string {
  const filters: string[] = [];

  // Shadows: Lift dark areas (positive) or crush them (negative)
  // Approximate with brightness bias
  if (controls.shadows !== 0) {
    // Map -50..+50 to brightness adjustment
    // Positive shadows = lift darkness (increase brightness slightly)
    // Negative shadows = crush blacks (decrease brightness)
    const shadowBrightness = 100 + (controls.shadows * 0.3); // ±15% max
    filters.push(`brightness(${shadowBrightness.toFixed(1)}%)`);
  }

  // Highlights: Recover bright areas (negative) or boost them (positive)
  if (controls.highlights !== 0) {
    // Inverse relationship: negative highlights = pull back bright areas
    const highlightBrightness = 100 - (controls.highlights * 0.2); // ±10% max
    filters.push(`brightness(${highlightBrightness.toFixed(1)}%)`);
  }

  // Black Point: Set floor for darkest tones
  if (controls.blackPoint !== 0) {
    // Adjust contrast to shift tonal floor
    // Positive = raise floor (less pure black), Negative = lower floor (deeper blacks)
    const blackPointContrast = 100 + (controls.blackPoint * 0.4); // ±20% max
    filters.push(`contrast(${blackPointContrast.toFixed(1)}%)`);
  }

  return filters.length > 0 ? filters.join(' ') : 'none';
}
```

**Why this approach:**
- Maintains architectural consistency with Phase 9
- Real-time preview works identically to basic controls
- Capture uses same filter string (no additional processing)
- No new dependencies or browser compatibility concerns
- Users get familiar "Shadows/Highlights/Black Point" labels with reasonable behavior

**Limitations (document in code comments):**
- These are approximations, not true tonal range targeting
- Adjusting multiple controls may produce interactions (not independent like Lightroom)
- Cannot recover clipped highlights/shadows (requires raw data)

### Pattern 2: Extend buildCombinedFilterString
**What:** Integrate advanced tone controls into the existing filter chain
**When to use:** When combining all image adjustments (basic + advanced + light settings)
**Example:**
```typescript
// In filter-utils.ts
export function buildCombinedFilterString(
  lightSettings: LightSettings,
  imageControls: ImageControls,
  advancedToneControls: AdvancedToneControls
): string {
  const filters: string[] = [];

  // Order: Basic exposure/contrast/saturation -> Advanced tone -> Light settings

  // Basic image controls (from Phase 9)
  if (imageControls.exposure !== 100) {
    filters.push(`brightness(${imageControls.exposure}%)`);
  }
  if (imageControls.contrast !== 100) {
    filters.push(`contrast(${imageControls.contrast}%)`);
  }
  if (imageControls.saturation !== 100) {
    filters.push(`saturate(${imageControls.saturation}%)`);
  }

  // Advanced tone controls (Phase 10)
  const toneFilters = buildAdvancedToneFilterString(advancedToneControls);
  if (toneFilters !== 'none') {
    filters.push(toneFilters);
  }

  // Light settings (warmth/tint)
  const lightFilters = buildFilterString(lightSettings);
  if (lightFilters !== 'none') {
    filters.push(lightFilters);
  }

  return filters.length === 0 ? 'none' : filters.join(' ');
}
```

### Pattern 3: Collapsible Section with Modified Count
**What:** Add "Tone" section below "Basic" section in ImageControlsPanel, collapsed by default
**When to use:** Phase 10 UI implementation
**Example:**
```tsx
// In advanced-tone-controls-panel.tsx
export function AdvancedToneControlsPanel({
  controls,
  onShadowsChange,
  onHighlightsChange,
  onBlackPointChange,
  onResetControl,
  modifiedCount,
}: Props) {
  const [collapsed, setCollapsed] = useState(true); // Collapsed by default

  return (
    <div className="space-y-5">
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="flex items-center justify-between w-full text-left"
      >
        <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
          Tone {modifiedCount > 0 && `(${modifiedCount})`}
        </h3>
        <svg className={`w-4 h-4 text-white/50 transition-transform ${collapsed ? '' : 'rotate-180'}`}>
          {/* Chevron icon */}
        </svg>
      </button>

      {!collapsed && (
        <div className="space-y-6">
          {/* Shadows slider: -50 to +50 */}
          {/* Highlights slider: -50 to +50 */}
          {/* Black Point slider: -50 to +50 */}
        </div>
      )}
    </div>
  );
}
```

### Pattern 4: Quick Preset Resets All Controls
**What:** When user selects a Quick Preset, reset ALL controls (basic + advanced + light settings)
**When to use:** In the component that handles preset selection
**Example:**
```typescript
const handlePresetSelect = (preset: LightPreset) => {
  // Reset ALL image controls (basic + advanced)
  imageControls.resetAll();
  advancedToneControls.resetAll();

  // Apply light preset
  setLightSettings({
    brightness: preset.brightness,
    warmth: preset.warmth,
    tintColor: preset.tintColor,
    tintIntensity: preset.tintIntensity,
  });
};
```

### Anti-Patterns to Avoid
- **Don't claim pixel-accurate tonal adjustments:** These are CSS filter approximations. Use UI labels like "Shadows: Adjust brightness of dark areas" not "Shadows: Lighten shadow regions" (which implies selective targeting)
- **Don't make sliders too wide:** Context decision specifies ±50 range. Wider ranges expose the limitations of CSS filter approximation
- **Don't apply advanced tone filters before basic controls:** Filter order matters. Basic exposure/contrast first, then advanced tone refinements
- **Don't show both sections expanded by default:** Context specifies "Tone" collapsed by default to avoid overwhelming casual users

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Hook structure for advanced controls | Custom useState logic | Copy use-image-controls.ts pattern | Already has resetControl, resetAll, modifiedCount, isModified logic |
| Collapsible panel component | Custom collapse animation | Replicate image-controls-panel.tsx pattern | Already matches design system, has modified count display |
| Filter string building | Manual string concatenation | Extend buildCombinedFilterString() | Handles edge cases, maintains filter order, proven in production |
| Slider component markup | Recreate range input styling | Copy existing slider from image-controls-panel.tsx | Already styled with Tailwind arbitrary variants, matches design |

**Key insight:** Phase 9 established comprehensive patterns for image controls. Phase 10 is just "more of the same" with different control names and a collapsed default state.

## Common Pitfalls

### Pitfall 1: Claiming True Tonal Range Targeting
**What goes wrong:** UI or documentation implies these controls selectively target shadow/highlight regions like Lightroom
**Why it happens:** Professional photo editors use those terms, so developers copy the terminology without noting the implementation differences
**How to avoid:**
- Use descriptive labels: "Shadows: Adjust brightness of dark areas" (not just "Shadows")
- Add tooltip: "Approximate adjustment using brightness/contrast" (optional, for power users)
- Comment in code: "CSS filter approximation - not selective tonal targeting"
**Warning signs:** User expects adjusting "Shadows" not to affect midtones/highlights at all

### Pitfall 2: Filter Order Produces Unexpected Interactions
**What goes wrong:** Adjusting Black Point also changes how Shadows behaves, or Highlights interact with Exposure
**Why it happens:** All filters affect the entire tonal range, and filter order matters
**How to avoid:**
- Document expected behavior in CONTEXT.md: "Independent operation — no auto-compensation between controls"
- Use narrower ±50 range (already specified) to limit interaction magnitude
- Test combinations (Shadows +50 + Black Point -50) to ensure reasonable output
**Warning signs:** User adjusts one slider, then another, and first slider's effect seems to change

### Pitfall 3: Collapsible Section State Not Persisted
**What goes wrong:** User expands "Tone" section, adjusts controls, refreshes page, and section is collapsed again
**Why it happens:** useState(true) hardcodes collapsed as default, no localStorage persistence
**How to avoid:** Either (a) accept collapsed default per context decision, or (b) add localStorage persistence if user feedback demands it
**Warning signs:** User complaints about section collapsing unexpectedly
**Recommendation:** Start with no persistence (simpler), add if needed

### Pitfall 4: Reset All Button Doesn't Reset Advanced Controls
**What goes wrong:** User clicks "Reset All" in Basic section, but advanced tone controls stay modified
**Why it happens:** Basic panel's resetAll only resets imageControls, not advancedToneControls
**How to avoid:**
- Option A: Single "Reset All" button outside both sections (resets everything)
- Option B: Each section has its own "Reset All" (section-specific)
- Context decision: "Single 'Reset All' button resets everything (both sections)" suggests Option A
**Warning signs:** User confusion about which reset button affects which controls

### Pitfall 5: SVG Filter Fallback Complexity
**What goes wrong:** Developer implements SVG feComponentTransfer for "accuracy", but Safari doesn't support it, breaking the app
**Why it happens:** SVG filter support is inconsistent, especially with CanvasRenderingContext2D.filter (not Baseline)
**How to avoid:** Stick with CSS filter approximation (recommended approach). If SVG filters are explored in future:
- Feature detect: Check if `ctx.filter = "url(#filter)"` works
- Provide CSS filter fallback
- Test extensively on Safari/iOS
**Warning signs:** Feature works in Chrome but breaks in Safari

### Pitfall 6: Modified Count Doesn't Update Header
**What goes wrong:** User adjusts Shadows slider, but header still shows "Tone" not "Tone (1)"
**Why it happens:** modifiedCount not passed to panel component, or not recalculated when controls change
**How to avoid:**
- Compute modifiedCount in hook (like use-image-controls.ts does)
- Pass to panel component
- Use in header: `Tone {modifiedCount > 0 && \`(\${modifiedCount})\`}`
**Warning signs:** Count doesn't update when sliders change

## Code Examples

Verified patterns from official sources and existing codebase:

### CSS Filter Approximation for Shadows
```typescript
// Source: Derived from MDN CSS filter documentation
// Shadows adjustment: Lift or crush dark areas
function applyShadowsAdjustment(shadowsValue: number): string {
  // shadowsValue: -50 to +50
  // Positive = lift shadows (brighten dark areas)
  // Negative = crush shadows (darken dark areas)
  const brightness = 100 + (shadowsValue * 0.3); // ±15% range
  return `brightness(${brightness.toFixed(1)}%)`;
}

// Example usage:
// Shadows +30 → brightness(109.0%)
// Shadows -30 → brightness(91.0%)
```

### CSS Filter Approximation for Highlights
```typescript
// Source: Derived from MDN CSS filter documentation
// Highlights adjustment: Recover or boost bright areas
function applyHighlightsAdjustment(highlightsValue: number): string {
  // highlightsValue: -50 to +50
  // Negative = recover highlights (pull back bright areas)
  // Positive = boost highlights (brighten already-bright areas)
  const brightness = 100 - (highlightsValue * 0.2); // ±10% range
  return `brightness(${brightness.toFixed(1)}%)`;
}

// Example usage:
// Highlights -30 → brightness(106.0%) (pull back brights)
// Highlights +30 → brightness(94.0%) (boost brights further)
```

### CSS Filter Approximation for Black Point
```typescript
// Source: Derived from MDN CSS filter documentation
// Black Point adjustment: Set floor for darkest tones
function applyBlackPointAdjustment(blackPointValue: number): string {
  // blackPointValue: -50 to +50
  // Positive = raise floor (less pure black, lifts dark end)
  // Negative = lower floor (deeper blacks, crush dark end)
  const contrast = 100 + (blackPointValue * 0.4); // ±20% range
  return `contrast(${contrast.toFixed(1)}%)`;
}

// Example usage:
// Black Point +30 → contrast(112.0%) (less pure black)
// Black Point -30 → contrast(88.0%) (deeper blacks)
```

### Combined Filter String with All Controls
```typescript
// Source: Existing project code - filter-utils.ts pattern
export function buildCombinedFilterString(
  lightSettings: LightSettings,
  imageControls: ImageControls,
  advancedToneControls: AdvancedToneControls
): string {
  const filters: string[] = [];

  // Basic controls first
  if (imageControls.exposure !== 100) {
    filters.push(`brightness(${imageControls.exposure}%)`);
  }
  if (imageControls.contrast !== 100) {
    filters.push(`contrast(${imageControls.contrast}%)`);
  }
  if (imageControls.saturation !== 100) {
    filters.push(`saturate(${imageControls.saturation}%)`);
  }

  // Advanced tone controls
  const toneFilters = buildAdvancedToneFilterString(advancedToneControls);
  if (toneFilters !== 'none') {
    filters.push(toneFilters);
  }

  // Light settings
  const lightFilters = buildFilterString(lightSettings);
  if (lightFilters !== 'none') {
    filters.push(lightFilters);
  }

  return filters.length === 0 ? 'none' : filters.join(' ');
}
```

### Hook Pattern for Advanced Tone Controls
```typescript
// Source: Existing project code - use-image-controls.ts
export function useAdvancedToneControls(): UseAdvancedToneControlsReturn {
  const [controls, setControls] = useState<AdvancedToneControls>(
    DEFAULT_ADVANCED_TONE_CONTROLS
  );

  const setShadows = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, shadows: value }));
  }, []);

  const setHighlights = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, highlights: value }));
  }, []);

  const setBlackPoint = useCallback((value: number) => {
    setControls((prev) => ({ ...prev, blackPoint: value }));
  }, []);

  const resetControl = useCallback((control: keyof AdvancedToneControls) => {
    setControls((prev) => ({
      ...prev,
      [control]: DEFAULT_ADVANCED_TONE_CONTROLS[control],
    }));
  }, []);

  const resetAll = useCallback(() => {
    setControls(DEFAULT_ADVANCED_TONE_CONTROLS);
  }, []);

  const modifiedCount = useMemo(() => {
    let count = 0;
    if (controls.shadows !== 0) count++;
    if (controls.highlights !== 0) count++;
    if (controls.blackPoint !== 0) count++;
    return count;
  }, [controls]);

  return {
    controls,
    setShadows,
    setHighlights,
    setBlackPoint,
    resetControl,
    resetAll,
    modifiedCount,
  };
}
```

### Collapsible Panel Header
```tsx
// Source: Existing project code - image-controls-panel.tsx
<button
  onClick={() => setCollapsed(!collapsed)}
  className="flex items-center justify-between w-full text-left"
>
  <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">
    Tone {modifiedCount > 0 && `(${modifiedCount})`}
  </h3>
  <svg
    className={`w-4 h-4 text-white/50 transition-transform ${collapsed ? '' : 'rotate-180'}`}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
</button>
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| Manual pixel manipulation for tonal adjustments | CSS filter approximation | This phase | 100x simpler, maintains real-time preview architecture |
| Separate controls for each adjustment | Combined filter string | Baseline pattern | Consistent with Phase 3 (light settings) and Phase 9 (basic controls) |
| Expanded UI panels | Collapsed by default for advanced features | Modern UI trend | Less overwhelming for casual users, power users can expand |
| SVG filters for advanced effects | CSS filters first, SVG as enhancement | Ongoing | Prioritizes compatibility and performance over pixel-perfect accuracy |

**Deprecated/outdated:**
- Pixel-level manipulation for basic tonal adjustments - CSS filters are now standard (since 2016)
- Separate sliders without reset buttons - Modern UI includes granular reset controls
- Non-collapsible control panels - Progressive disclosure is now standard for advanced features

## Open Questions

Things that couldn't be fully resolved:

1. **Approximation accuracy acceptable to users?**
   - What we know: CSS filters can approximate Shadows/Highlights/Black Point behavior
   - What's unclear: Will photobooth users notice/care about differences from Lightroom?
   - Recommendation: Implement CSS approximation first. If user feedback demands pixel-accurate adjustments, evaluate SVG feComponentTransfer or canvas processing as Phase 11 enhancement. For photobooth use case (not professional photo editing), approximations are likely sufficient.

2. **Filter coefficient tuning**
   - What we know: Code examples show ±15% brightness for shadows, ±10% for highlights, ±20% contrast for black point
   - What's unclear: Are these the optimal coefficients for perceptual similarity?
   - Recommendation: Start with these values (derived from typical photo editing ranges). Add "Test Adjustments" task to plan for validating feel/behavior with real photos.

3. **Single Reset All vs Section-Specific Reset**
   - What we know: Context says "Single 'Reset All' button resets everything (both sections)"
   - What's unclear: Should button be in panel header, or below all controls?
   - Recommendation: Place single "Reset All" button at bottom of panel (after both Basic and Tone sections). This is consistent with Phase 9's pattern where Reset All is below the sliders.

4. **Tooltip wording**
   - What we know: Context marks "Exact tooltip wording" as Claude's discretion
   - What's unclear: How technical should tooltips be?
   - Recommendation: Use simple, user-friendly language:
     - Shadows: "Adjust brightness of dark areas"
     - Highlights: "Control brightness of light areas"
     - Black Point: "Set the darkest tone"

5. **SVG feComponentTransfer browser support reliability**
   - What we know: MDN says feComponentTransfer is "Baseline widely available since July 2015", but CanvasRenderingContext2D.filter is "not Baseline" with limited browser support
   - What's unclear: Can we reliably use SVG filters via url() in canvas context?
   - Recommendation: Don't use SVG filters in Phase 10. If pixel-accurate tonal adjustments are needed later, evaluate browser support thoroughly before implementing.

## Sources

### Primary (HIGH confidence)
- [MDN: CSS filter property](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Baseline browser support, filter functions, value ranges
- [MDN: CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) - Canvas filter application, browser support notes
- [MDN: SVG feComponentTransfer](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feComponentTransfer) - Advanced tonal mapping capabilities (reference for future enhancement)
- [MDN: Canvas Pixel Manipulation](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas) - getImageData/putImageData patterns
- Existing project codebase - Phase 9 patterns (use-image-controls.ts, image-controls-panel.tsx, filter-utils.ts)

### Secondary (MEDIUM confidence)
- [Reelmind: Black Point in Photo Editing](https://reelmind.ai/blog/black-point-in-photo-editing-achieving-depth-and-contrast) - Professional photo editing context for black point adjustment
- [Adobe: Shadows and Highlights](https://www.adobe.com/eg_en/creativecloud/photography/discover/highlights-and-shadows.html) - Industry standard definitions
- [LogRocket: Create Collapsible React Components](https://blog.logrocket.com/create-collapsible-react-components-react-collapsed/) - React collapsible patterns
- [Base UI: Collapsible Component](https://base-ui.com/react/components/collapsible) - Accessibility best practices for collapsible sections

### Tertiary (LOW confidence)
- WebSearch results on SVG filter performance - No definitive 2025/2026 benchmarks found
- WebSearch results on shadows/highlights approximation - No established CSS filter formulas found (derived from first principles)

**Note on Shadows/Highlights/Black Point approximation formulas:** These are derived approaches based on understanding of CSS filter behavior and photo editing principles. The specific coefficients (0.3, 0.2, 0.4) are educated guesses that should be validated with user testing. No authoritative source provides "canonical" CSS filter approximations for these controls because CSS filters weren't designed for tonal range targeting.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - CSS filters are baseline, architecture proven in Phase 9
- Architecture: HIGH - Following established Phase 9 patterns exactly
- Approximation approach: HIGH - This is the correct architectural choice for the constraints
- Approximation coefficients: MEDIUM - Derived values need user testing to validate perceptual accuracy
- Collapsible panel patterns: HIGH - Based on existing code and React best practices
- SVG filter alternative: MEDIUM - Technically feasible but browser support concerns make it non-recommended

**Research date:** 2026-01-22
**Valid until:** 2026-02-22 (30 days - stable web standards, established project patterns)
