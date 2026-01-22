# v1.1 Research Summary

**Project:** Web-based Photobooth - v1.1 Polish & Enhancement Milestone
**Domain:** Web-based image capture, editing, and photostrip generation
**Researched:** 2026-01-22
**Confidence:** HIGH

## Executive Summary

The v1.1 milestone focuses on polish features for an already-functioning web photobooth application. Research confirms that **no new libraries are needed** - all expanded image controls (contrast, saturation) can be implemented using native CSS filter functions already supported by the existing `context-filter-polyfill`. The starfield animation should use pure CSS with `transform`-based animation (not `box-shadow` animation) to remain GPU-friendly. Bug fixes for export handles and tooltip z-index have clear, well-documented solutions.

The recommended approach is to tackle features in order of isolation and risk: star animation first (CSS-only, easy rollback), then image controls (extends proven filter pattern), then bug fixes (clear root causes identified). The key risks are CSS filter order matters (can break existing warmth adjustment), animated box-shadows cause severe performance degradation, and Konva Transformer handles appearing in exports. All three have documented prevention strategies.

This is a low-risk enhancement milestone with HIGH confidence across all research areas. The existing architecture already handles the hard problems (canvas export with CSS filters, Konva sticker management). The v1.1 features are additive extensions to proven patterns.

## Key Findings

### Recommended Stack

**No new dependencies needed.** The existing stack handles all v1.1 requirements.

| Purpose | Existing Solution | v1.1 Usage |
|---------|------------------|------------|
| CSS filters on preview | Native CSS `filter` property | Add `contrast()`, `saturate()` |
| CSS filters on export | `context-filter-polyfill` v0.3.23 | Already compatible |
| Star animation | CSS `@keyframes` in globals.css | Add `drift`, `twinkle` animations |
| Sticker canvas | `react-konva` | Hide Transformer during export |
| Z-index management | Tailwind + CSS custom properties | Add z-index scale to theme |

**What NOT to add:**
- glfx.js - Current CSS filter approach works; WebGL adds complexity
- GSAP - Overkill for simple CSS animations
- Framer Motion for starfield - Pure CSS is more performant
- react-tooltip library - Native implementation with portal is simpler

### Expected Features

**Table Stakes for v1.1:**

| Feature | Why Expected | Complexity |
|---------|--------------|------------|
| Contrast slider | Standard photo editing control | LOW |
| Saturation slider | Standard photo editing control | LOW |
| Export without selection handles | Basic quality expectation | LOW |
| Tooltips visible above all UI | Standard UX requirement | LOW |

**Differentiators:**

| Feature | Value Add | Complexity |
|---------|-----------|------------|
| Animated starfield | Delightful visual polish | LOW |
| Improved presets (using contrast/saturation) | Better visual distinction | LOW |
| More stickers | Extended creative options | LOW |
| Renamed sticker category | Better UX organization | LOW |

**Defer to v1.2+:**

- Shadows/highlights controls (requires pixel manipulation, HIGH complexity)
- Fade/lifted blacks slider (MEDIUM complexity approximation)
- Vignette (CSS radial gradient, MEDIUM)
- Grain/noise texture (SVG filter or overlay, MEDIUM)

### Architecture Approach

The v1.1 features integrate into the existing architecture without structural changes. CSS filters flow through `buildFilterString()` to both preview (CSS on video element) and export (canvas `ctx.filter`). The star animation lives in an isolated component with CSS-only implementation. Export fixes are contained within `StickerCanvas.toDataURL()`.

**Components to Modify:**

| Component | Feature | Change Type |
|-----------|---------|-------------|
| `/src/lib/filter-utils.ts` | Image Controls | Extend interface + function |
| `/src/hooks/use-light-settings.ts` | Image Controls | Add state for contrast, saturation |
| `/src/components/camera/light-panel.tsx` | Image Controls | Add slider UI |
| `/src/app/globals.css` | Star Animation | Add @keyframes |
| `/src/components/ui/star-background.tsx` | Star Animation | Apply animation class |
| `/src/components/editor/sticker-canvas.tsx` | Export Bug | Hide Transformer in toDataURL |

**No new components needed.** All features integrate into existing files.

### Critical Pitfalls

**1. CSS Filter Order Matters**
When adding `contrast()` and `saturate()`, they must be inserted at the correct position in the filter chain. Wrong order breaks existing warmth adjustment.

**Prevention:** Document canonical filter order: `brightness -> contrast -> saturate -> sepia -> hue-rotate`. Insert new filters at documented positions, not appended.

**2. Star Animation Performance**
The existing star background uses 350 CSS box-shadows. Animating box-shadow directly triggers paint on every frame, causing severe performance issues and battery drain.

**Prevention:** Do NOT animate box-shadow. Use `transform: translate()` on the entire star layer container. This runs on the compositor and is GPU-friendly.

**3. Konva Transformer in Export**
The current export captures Transformer selection handles because they are visible when `toDataURL()` is called.

**Prevention:** In `StickerCanvas.toDataURL()`, find all Transformers via `stage.find('Transformer')`, set `visible(false)`, capture, then restore visibility.

**4. Z-Index Stacking Context Traps**
Tooltips and dropdowns can get trapped behind elements that create stacking contexts (via `transform`, `backdrop-filter`, etc.).

**Prevention:** Use portal pattern for tooltips that must escape containers. Establish centralized z-index scale in CSS custom properties.

**5. Sticker Asset Bundle Bloat**
Adding 20+ new SVG stickers could increase bundle size significantly if imported as React components.

**Prevention:** Keep SVGs in `/public/` folder, load as `<img src>`. Run SVGO on all new stickers. Set budget: max 10KB per sticker, max 500KB total folder.

## Implications for Roadmap

Based on research, suggested phase structure for v1.1:

### Phase 1: Star Animation
**Rationale:** Completely isolated, CSS-only, easy rollback. No risk to other features.
**Delivers:** Animated starfield background with twinkle and drift effects
**Addresses:** Visual polish, "delighter" feature
**Avoids:** Animation pitfalls by using transform-only approach

**Files touched:**
- `/src/app/globals.css` - Add @keyframes
- `/src/components/ui/star-background.tsx` - Apply animation classes

**Considerations:**
- Use `transform: translate()` only, NOT box-shadow animation
- Add `prefers-reduced-motion` respect
- Consider optional prop to disable animation

### Phase 2: Image Controls
**Rationale:** Extends proven CSS filter pattern. Independent of bug fixes.
**Delivers:** Contrast and saturation sliders, improved presets
**Addresses:** Expanded image controls, better presets
**Avoids:** Filter order pitfall by documenting canonical order

**Files touched:**
- `/src/lib/filter-utils.ts` - Extend `LightSettings`, `buildFilterString()`
- `/src/hooks/use-light-settings.ts` - Add state for new controls
- `/src/components/camera/light-panel.tsx` - Add slider UI

**Preset Update:**
Current presets only vary brightness/warmth (visually too similar). Adding contrast/saturation enables distinct presets:

| Preset | Character | Key Settings |
|--------|-----------|--------------|
| Natural | Neutral baseline | All at 1.0 |
| Golden Hour | Warm, glowing | warmth +0.6, brightness 1.1 |
| Vivid | Punchy, colorful | contrast 1.15, saturation 1.3 |
| Moody | Dark, desaturated | brightness 0.88, saturation 0.85 |
| Film Fade | Lifted blacks | contrast 0.92, saturation 0.9 |

### Phase 3: Bug Fixes
**Rationale:** Clear root causes identified. Dependent on understanding export flow.
**Delivers:** Clean exports without selection handles, properly layered tooltips
**Addresses:** Export handles bug, tooltip z-index bug
**Avoids:** Konva export pitfall by hiding Transformer in toDataURL

**Export Bug Fix:**
```typescript
// In sticker-canvas.tsx toDataURL method
const transformers = stage.find('Transformer');
transformers.forEach(t => t.visible(false));
const dataUrl = stage.toDataURL(options);
transformers.forEach(t => t.visible(true));
return dataUrl;
```

**Tooltip Fix:**
1. Audit existing z-index usage
2. Add z-index scale to globals.css @theme
3. Use portal pattern if tooltips are trapped in stacking contexts

### Phase 4: Sticker Enhancements
**Rationale:** Dependent on export fix being complete. Asset-focused.
**Delivers:** More stickers, renamed category
**Addresses:** More stickers, rename sticker category
**Avoids:** Bundle bloat by using /public/ folder and SVGO

**Tasks:**
- Add new SVG stickers to `/public/stickers/`
- Run SVGO: `npx svgo --multipass stickers/*.svg`
- Update sticker manifest with new assets
- Rename category in sticker picker UI

### Phase Ordering Rationale

1. **Star Animation first:** Completely isolated, zero risk to existing functionality. Quick win that improves visual polish.

2. **Image Controls second:** Extends existing filter system. The `buildFilterString()` pattern is proven - just adding new filter types to the chain.

3. **Bug Fixes third:** Both bugs have identified root causes. Export fix should be done before adding new stickers to ensure they export correctly.

4. **Sticker Enhancements last:** Depends on export fix being complete. Asset-focused work that can be parallelized with QA of earlier phases.

### Research Flags

**Standard patterns (skip research-phase):**
- **Phase 1 (Star Animation):** CSS @keyframes and transform animation are well-documented. No additional research needed.
- **Phase 2 (Image Controls):** CSS filters are a web standard. MDN documentation is comprehensive.
- **Phase 3 (Bug Fixes):** Root causes already identified in ARCHITECTURE.md and PITFALLS.md.
- **Phase 4 (Stickers):** Asset optimization patterns are standard.

**All v1.1 phases use standard patterns.** No deep research needed during planning - proceed directly to implementation.

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | No new dependencies, verified existing stack handles all requirements |
| Features | HIGH | All features map to native CSS/Konva capabilities |
| Architecture | HIGH | Direct codebase analysis confirms extension points |
| Pitfalls | HIGH | Root causes identified with specific file/line references |

**Overall confidence:** HIGH

### Gaps to Address

**Minor gaps (LOW risk):**

1. **Tooltip z-index root cause unclear:** Need to verify if issue is native `title` attributes (cannot be fixed with CSS) or styled hover labels (can be fixed). Investigation needed at start of Phase 3.

2. **Sticker asset requirements:** No specific sticker designs documented. Design decision needed before Phase 4.

3. **Animation preferences:** No user preference toggle documented. Consider adding option to disable animations for accessibility.

## Sources

### Primary (HIGH confidence)
- [MDN CSS filter](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Filter function reference, order documentation
- [MDN brightness()](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/brightness) - Brightness range behavior
- [Konva Canvas Export](https://konvajs.org/docs/react/Canvas_Export.html) - Export API, pixelRatio
- [Konva Transformer](https://konvajs.org/docs/select_and_transform/Basic_demo.html) - Transformer visibility control
- Direct codebase analysis (`/src/lib/filter-utils.ts`, `/src/components/ui/star-background.tsx`)

### Secondary (MEDIUM confidence)
- [Josh W. Comeau: Z-Index Stacking Contexts](https://www.joshwcomeau.com/css/stacking-contexts/) - Z-index best practices
- [Tobias Ahlin: Box-shadow Performance](https://tobiasahlin.com/blog/how-to-animate-box-shadow/) - Animation performance patterns
- [CSS-Tricks Filter](https://css-tricks.com/almanac/properties/f/filter/) - Practical examples
- [Adobe Lightroom Tone Controls](https://helpx.adobe.com/lightroom-classic/help/tone-control-adjustment.html) - Industry slider patterns

### Tertiary (LOW confidence)
- Community forums for specific edge cases (already validated against primary sources)

---
*Research completed: 2026-01-22*
*Ready for roadmap: yes*
