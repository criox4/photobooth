# Phase 8: Bug Fixes - Research

**Researched:** 2026-01-22
**Domain:** CSS layout debugging, Konva.js export optimization, React component UI fixes
**Confidence:** HIGH

## Summary

Phase 8 addresses three specific UI/export bugs identified during v1.0 usage: tooltip z-index layering (FIX-01), Konva Transformer appearing in exports (FIX-02), and flexbox label text cutoff (FIX-03). These are well-documented problems with established solutions.

The bugs fall into three distinct categories:
1. **CSS stacking context issue** - Tooltips trapped behind elements due to stacking contexts created by `backdrop-filter` and `transform` properties
2. **Canvas export artifact** - Interactive UI elements (Konva Transformer) being captured in exported images
3. **Flexbox layout bug** - Text overflow not working due to flexbox's default `min-width: auto` behavior

All three bugs have HIGH confidence solutions documented in official sources and community best practices. No custom solutions needed - apply established patterns.

**Primary recommendation:** Apply standard fixes in isolation (one bug per task), verify each fix before proceeding, test across browsers.

## Standard Stack

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| N/A | - | Pure CSS fixes | Built-in browser capabilities, no dependencies needed |
| Konva | 9.x | Canvas manipulation | Already in use for sticker system |
| React | 18.x | Component updates | Existing framework |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| Browser DevTools | Latest | Z-index debugging | Inspect stacking contexts |
| React DevTools | Latest | Component state debugging | Verify Transformer visibility state |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| CSS isolation | React Portals | Portals add complexity for simple z-index fix |
| Transformer.visible() | Layer filtering | Visibility toggle is simpler and more maintainable |
| min-width: 0 | Fixed width | Fixed width breaks responsive design |

**Installation:**
```bash
# No new dependencies needed
# All fixes use existing libraries and CSS
```

## Architecture Patterns

### Bug Fix Pattern: Minimal Change Principle
```
1. Identify root cause (use DevTools)
2. Apply smallest possible fix
3. Verify fix doesn't break related functionality
4. Document the fix in code comments
5. Add regression test criteria to success checklist
```

### Z-Index Fix Pattern: Stacking Context Isolation
**Current problematic structure:**
```tsx
// editor/page.tsx - Creates stacking context
<div className="backdrop-blur-md"> {/* Creates stacking context */}
  <FilterCarousel> {/* Tooltips trapped inside */}
    <FilterButton> {/* Tooltip appears here */}
```

**Solution pattern:**
```tsx
// Option A: Use CSS isolation property
.preview-container {
  isolation: isolate; /* Creates stacking context without side effects */
}

// Option B: Use z-index scale
:root {
  --z-base: 0;
  --z-content: 10;
  --z-dropdown: 100;
  --z-tooltip: 500;
  --z-modal: 1000;
}
```

### Konva Export Pattern: Hide UI During Export
**Source:** [Konva Transformer API](https://konvajs.org/api/Konva.Transformer.html)

```typescript
// Recommended: Modify toDataURL method in StickerCanvasRef
toDataURL: (options?: { pixelRatio?: number }) => {
  const stage = stageRef.current;
  if (!stage) return null;

  // Find and hide all Transformers before export
  const transformers = stage.find('Transformer');
  transformers.forEach(t => t.visible(false));

  // Export with UI hidden
  const dataUrl = stage.toDataURL(options);

  // Restore Transformer visibility
  transformers.forEach(t => t.visible(true));

  return dataUrl;
}
```

### Flexbox Text Overflow Pattern
**Source:** [CSS-Tricks: Flexbox and Truncated Text](https://css-tricks.com/flexbox-truncated-text/)

```css
/* The Problem: Flexbox children have min-width: auto by default */
.flex-container {
  display: flex;
  gap: 1rem;
}

.text-label {
  /* Without min-width: 0, text won't truncate */
  min-width: 0; /* CRITICAL: Overrides flex min-width: auto */
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Z-index management | Custom z-index calculation system | CSS custom properties scale | Industry standard, maintainable |
| Canvas export cleanup | Manual element hiding/showing | Konva's find() + visible() API | Built-in, tested, performant |
| Text overflow | JavaScript text trimming | CSS min-width: 0 + text-overflow | GPU accelerated, responsive |
| Tooltip positioning | Custom tooltip library | Native title or CSS-only tooltip | These bugs just need z-index fix, not new tooltip system |

**Key insight:** All three bugs have well-established CSS/API solutions. Custom solutions would add complexity without benefit.

## Common Pitfalls

### Pitfall 1: Z-Index Escalation Without Understanding Stacking Contexts
**What goes wrong:** Developer keeps increasing z-index values (z-9999, z-99999) but tooltip still appears behind elements.

**Why it happens:** Properties like `transform`, `opacity < 1`, `filter`, and `backdrop-filter` create new stacking contexts. Elements inside a stacking context cannot escape above elements in a sibling stacking context, regardless of z-index value.

**How to avoid:**
1. Use browser DevTools to identify which elements create stacking contexts
2. Search codebase for: `transform`, `filter`, `opacity`, `backdrop-filter`, `will-change`
3. Apply `isolation: isolate` to containers that need their own context
4. Establish z-index scale in design system (documented in globals.css)

**Warning signs:**
- Z-index values keep escalating
- "It works in this component but not that one"
- Tooltip appears/disappears randomly based on sibling elements

**Current codebase context:**
The editor page uses `backdrop-blur-md` which creates a stacking context. Tooltips rendered inside this context are trapped.

**Sources:**
- [Josh W. Comeau: What The Heck, z-index??](https://www.joshwcomeau.com/css/stacking-contexts/)
- [Philip Walton: What No One Told You About Z-Index](https://philipwalton.com/articles/what-no-one-told-you-about-z-index/)

---

### Pitfall 2: Forgetting to Restore Transformer Visibility After Export
**What goes wrong:** After implementing the export fix, Transformer never reappears when selecting stickers. Stickers can't be resized/rotated anymore.

**Why it happens:** Setting `transformer.visible(false)` but forgetting to set it back to `true`, or an error occurring between hide and restore.

**How to avoid:**
1. Use try/finally pattern to guarantee visibility restoration
2. Store initial visibility state before modifying
3. Test error scenarios (what if toDataURL() throws?)

```typescript
toDataURL: (options) => {
  const stage = stageRef.current;
  if (!stage) return null;

  const transformers = stage.find('Transformer');

  // Store original visibility states
  const visibilityStates = transformers.map(t => t.visible());

  try {
    // Hide transformers
    transformers.forEach(t => t.visible(false));

    // Export
    return stage.toDataURL(options);
  } finally {
    // ALWAYS restore, even if export fails
    transformers.forEach((t, i) => t.visible(visibilityStates[i]));
  }
}
```

**Warning signs:**
- Transformers don't appear after export fails
- Clicking stickers after export doesn't show handles
- Console errors during export leave stickers in broken state

---

### Pitfall 3: Applying Text Overflow Without min-width: 0
**What goes wrong:** Adding `text-overflow: ellipsis` to a label inside a flexbox container has no effect. Text still overflows and breaks layout.

**Why it happens:** Flexbox children have `min-width: auto` by default, which prevents them from shrinking below their content width. The required width to clip text is never achieved.

**How to avoid:**
1. Always add `min-width: 0` to flex children that need text truncation
2. This is by spec, not a hack - flex elements have implicit min-width of content width
3. Verify the element has `overflow: hidden` in addition to `text-overflow: ellipsis`

```css
/* Won't work */
.flex-child {
  overflow: hidden;
  text-overflow: ellipsis;
  /* Missing min-width: 0 */
}

/* Will work */
.flex-child {
  min-width: 0; /* Critical for flexbox */
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
```

**Warning signs:**
- Text overflow works outside flexbox but not inside
- Element width is exact content width, never shrinks
- Adding `max-width` doesn't help

**Current codebase context:**
The Caption Style panel uses flexbox with `flex gap-4` for the "Alignment and Slant" row. The Slant label is inside a flex child that likely needs `min-width: 0`.

**Sources:**
- [CSS-Tricks: Flexbox and Truncated Text](https://css-tricks.com/flexbox-truncated-text/)
- [CSS-Tricks: Using Flexbox and text ellipsis together](https://css-tricks.com/using-flexbox-and-text-ellipsis-together/)

---

### Pitfall 4: Not Testing Export with Multiple Stickers Selected
**What goes wrong:** Export fix works when one sticker is selected, but fails when multiple stickers are selected or when rapidly selecting/deselecting.

**Why it happens:** The current implementation only tracks one `selectedId` string. If the app is extended to support multi-select, or if selection state changes during export, Transformers might not all be hidden.

**How to avoid:**
1. Use `stage.find('Transformer')` to find ALL transformers, not just the selected one
2. Test edge cases: no selection, multi-selection, rapid clicking
3. Don't depend on component state - query the stage directly

**Warning signs:**
- Export works sometimes but not always
- Transformers appear in export only when multiple stickers exist
- Timing-dependent bugs (works if you wait, fails if you export immediately)

---

### Pitfall 5: Breaking Other UI Elements When Fixing Z-Index
**What goes wrong:** Fixing tooltip z-index causes modals, dropdowns, or other overlays to break or layer incorrectly.

**Why it happens:** Adding `isolation: isolate` or changing z-index values affects ALL descendants and siblings, not just tooltips.

**How to avoid:**
1. Audit all overlay elements before making changes (modals, export modal, dropdown menus)
2. Test all overlay combinations (tooltip + modal, tooltip + dropdown)
3. Document z-index scale comprehensively
4. Use browser DevTools 3D view to visualize stacking

**Warning signs:**
- Fixing one layering issue breaks another
- Modals appear behind backdrop
- Dropdowns clip at container boundaries

## Code Examples

Verified patterns from current codebase and official sources:

### Fixing Tooltip Z-Index (FIX-01)
```tsx
// In caption-style-picker.tsx or filter-button.tsx
// Option A: Add to container that has backdrop-filter
<div
  className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10"
  style={{ isolation: 'isolate' }} // Prevents child stacking context issues
>

// Option B: Define z-index scale in globals.css
@theme {
  /* Z-Index Scale */
  --z-base: 0;
  --z-content: 10;
  --z-filter-preview: 20;
  --z-dropdown: 100;
  --z-tooltip: 500;
  --z-modal-backdrop: 900;
  --z-modal: 1000;
}

// Then use in tooltip
.filter-tooltip {
  position: absolute;
  z-index: var(--z-tooltip);
}
```
**Source:** [Josh W. Comeau: What The Heck, z-index??](https://www.joshwcomeau.com/css/stacking-contexts/)

---

### Hiding Konva Transformer During Export (FIX-02)
```typescript
// In sticker-canvas.tsx, modify StickerCanvasRef interface
export interface StickerCanvasRef {
  getStage: () => Konva.Stage | null;
  toDataURL: (options?: { pixelRatio?: number }) => string | null;
}

// Modify the useImperativeHandle implementation
useImperativeHandle(
  ref,
  () => ({
    getStage: () => stageRef.current,
    toDataURL: (options?: { pixelRatio?: number }) => {
      const stage = stageRef.current;
      if (!stage) return null;

      // Find all Transformer nodes in the stage
      const transformers = stage.find('Transformer');

      // Hide transformers before export
      transformers.forEach(t => t.visible(false));

      // Export the stage
      const dataUrl = stage.toDataURL(options);

      // Restore transformer visibility
      transformers.forEach(t => t.visible(true));

      return dataUrl;
    },
  }),
  []
);
```
**Source:** [Konva Transformer API](https://konvajs.org/api/Konva.Transformer.html)

**Why this approach:**
- Encapsulates fix in the `toDataURL` method
- No UI state changes required in parent components
- Automatic - callers don't need to know about the fix
- Works regardless of selection state

---

### Fixing Slant Label Cutoff (FIX-03)
```tsx
// In caption-style-picker.tsx, line 168-181
// Current code (line 168):
<div className="flex-1 flex flex-col gap-2">

// Add min-width: 0 to fix text overflow
<div className="flex-1 flex flex-col gap-2" style={{ minWidth: 0 }}>
  <div className="flex items-center justify-between">
    <label
      className={`text-sm font-medium ${dark ? 'text-white/70' : 'text-cream-300'}`}
      style={{
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap'
      }}
    >
      Slant
    </label>
    {/* ... rest of component */}
  </div>
</div>
```

**Alternative approach using Tailwind v4:**
```tsx
// Add min-w-0 class to flex-1 container
<div className="flex-1 flex flex-col gap-2 min-w-0">
  <div className="flex items-center justify-between">
    <label
      className={`text-sm font-medium overflow-hidden text-ellipsis whitespace-nowrap ${dark ? 'text-white/70' : 'text-cream-300'}`}
    >
      Slant
    </label>
  </div>
</div>
```

**Source:** [CSS-Tricks: Flexbox and Truncated Text](https://css-tricks.com/flexbox-truncated-text/)

**Why min-width: 0 is needed:**
Flexbox children have `min-width: auto` by default (per CSS spec), which prevents shrinking below content width. Setting `min-width: 0` overrides this and allows text truncation to work.

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| z-index: 9999 everywhere | Stacking context management with isolation | 2020+ (CSS isolation) | More maintainable, predictable layering |
| Manual DOM manipulation for export | Konva's find() API | Konva 2.x+ | Cleaner, less brittle code |
| JavaScript text trimming | CSS text-overflow | CSS3 (stable since 2012) | GPU accelerated, responsive |
| React Portals for all overlays | CSS isolation for simple cases | 2023+ (better browser support) | Simpler code for non-modal overlays |

**Deprecated/outdated:**
- Using z-index without understanding stacking contexts - Modern approach uses `isolation: isolate`
- Clearing canvas and redrawing for export - Use Konva's visibility API instead
- Fixed width containers to prevent overflow - Use `min-width: 0` for responsive flexbox

## Open Questions

None - all three bugs have established, well-documented solutions.

## Sources

### Primary (HIGH confidence)
- [Konva Transformer API Documentation](https://konvajs.org/api/Konva.Transformer.html) - Official API for Transformer.visible()
- [Konva Stage Data URL](https://konvajs.org/docs/data_and_serialization/Stage_Data_URL.html) - Official export documentation
- [MDN: CSS Isolation](https://developer.mozilla.org/en-US/docs/Web/CSS/isolation) - Official CSS spec
- [CSS-Tricks: Flexbox and Truncated Text](https://css-tricks.com/flexbox-truncated-text/) - Chris Coyier's authoritative guide

### Secondary (MEDIUM confidence)
- [Josh W. Comeau: What The Heck, z-index??](https://www.joshwcomeau.com/css/stacking-contexts/) - Comprehensive stacking context tutorial
- [Philip Walton: What No One Told You About Z-Index](https://philipwalton.com/articles/what-no-one-told-you-about-z-index/) - Deep dive into z-index behavior
- [CSS-Tricks: Using Flexbox and text ellipsis together](https://css-tricks.com/using-flexbox-and-text-ellipsis-together/) - Practical flexbox overflow guide

### Tertiary (for context)
- Current codebase inspection - `.planning/research/PITFALLS.md` documents these bugs (Pitfall 18, 20)
- Browser DevTools - Used to identify stacking contexts and flexbox behavior

## Metadata

**Confidence breakdown:**
- Z-index fix: HIGH - Well-documented CSS behavior, official MDN specs
- Konva Transformer fix: HIGH - Official Konva API, documented in changelog
- Flexbox text overflow: HIGH - CSS spec behavior, multiple authoritative sources

**Research date:** 2026-01-22
**Valid until:** 60 days (stable web standards, unlikely to change)

**Notes:**
- All three bugs were already documented in `.planning/research/PITFALLS.md` from v1.0 research
- Solutions are standard patterns, not framework-specific
- No new dependencies required
- Fixes are isolated and testable individually
