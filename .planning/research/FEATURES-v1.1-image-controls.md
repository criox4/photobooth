# Features Research: v1.1 Image Controls

**Domain:** Web-based photobooth image adjustment controls
**Researched:** 2026-01-22
**Overall Confidence:** HIGH (based on CSS filter standards and industry app patterns)

## Summary

Web photo editing controls follow well-established patterns from Lightroom, Snapseed, and VSCO. The CSS filter API provides native support for brightness, contrast, and saturation with percentage-based values (100% = no change). For a web photobooth, contrast and saturation are essential additions to the existing brightness/temperature controls. Shadows, highlights, and black point require more complex implementations (color matrix or curve manipulations) and should be considered differentiators rather than table stakes.

---

## Image Control Standards

### Contrast

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | `contrast()` |
| **Range** | 0% to 200% (Industry: -100 to +100 normalized) |
| **Default** | 100% (no change) |
| **Implementation** | Native CSS filter, fully supported |

**User Expectation:** Increases difference between darks and lights. Higher values make darks darker and lights lighter. Lower values make image appear "flat" or washed out.

**Recommended UI Range:** 50% to 150% (displayed as -50 to +50)
- Below 50% makes images unusably flat
- Above 150% causes harsh clipping

**CSS Example:**
```css
filter: contrast(120%);  /* +20 in normalized terms */
```

---

### Saturation

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | `saturate()` |
| **Range** | 0% to 200%+ (Industry: -100 to +100 normalized) |
| **Default** | 100% (no change) |
| **Implementation** | Native CSS filter, fully supported |

**User Expectation:** Controls color intensity. 0% = grayscale. Values above 100% make colors more vibrant/punchy.

**Recommended UI Range:** 0% to 200% (displayed as -100 to +100)
- 0% = completely desaturated (B&W alternative)
- 200% = maximum vibrance (use sparingly to avoid unnatural look)

**CSS Example:**
```css
filter: saturate(130%);  /* +30 in normalized terms */
```

**Note:** The existing B&W filter uses `grayscale(100%)` which is equivalent to `saturate(0%)`.

---

### Exposure

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | `brightness()` (approximation) |
| **Range** | 0% to 200%+ (Industry: -5 to +5 stops) |
| **Default** | 100% (no change) |
| **Implementation** | Native brightness is close but not identical to exposure |

**User Expectation:** Simulates camera exposure. Affects overall luminance, especially midtones. +1 stop = 2x light.

**Recommended UI Range:** Already implemented as brightness 50%-150%

**Reality Check:** True exposure simulation requires gamma-aware adjustments. CSS `brightness()` is a linear multiplier which is acceptable for a photobooth app. Professional apps use more sophisticated algorithms.

**Recommendation:** Keep existing brightness control. Do NOT add a separate "Exposure" slider as it would confuse users with very similar functionality.

---

### Shadows

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | None (requires custom implementation) |
| **Range** | -100 to +100 (Industry standard) |
| **Default** | 0 |
| **Implementation** | COMPLEX - requires pixel manipulation or SVG filters |

**User Expectation:** Brightens or darkens only the dark areas of the image. Positive values recover shadow detail. Negative values crush blacks.

**How Lightroom Does It:**
- Shadows slider affects roughly the left half of the histogram
- +50/-50 works well for most images
- Extreme values (-100/+100) needed for high dynamic range scenes

**Web Implementation Options:**
1. **Canvas pixel manipulation** - Iterate pixels, identify shadows by luminance, adjust
2. **SVG feComponentTransfer** - Create custom transfer curves
3. **WebGL shader** - Most performant but complex

**Recommendation:** DEFER to v1.2 or later. Implementation complexity is high for web, and most photobooth users don't need shadow recovery.

---

### Highlights

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | None (requires custom implementation) |
| **Range** | -100 to +100 (Industry standard) |
| **Default** | 0 |
| **Implementation** | COMPLEX - requires pixel manipulation or SVG filters |

**User Expectation:** Brightens or darkens only the bright areas of the image. Negative values recover blown-out highlights. Positive values boost bright areas.

**How Lightroom Does It:**
- Highlights slider affects roughly the right third of the histogram
- -80 to -100 commonly used to recover sky detail
- Must have actual data to recover (truly blown highlights cannot be fixed)

**Web Implementation Options:** Same as Shadows (pixel manipulation, SVG, or WebGL)

**Recommendation:** DEFER to v1.2 or later. Same reasoning as shadows - complex implementation for limited photobooth use case.

---

### Black Point

| Attribute | Value |
|-----------|-------|
| **CSS Filter** | None (partial approximation possible) |
| **Range** | -100 to +100 (Industry standard) |
| **Default** | 0 |
| **Implementation** | MEDIUM complexity |

**User Expectation:** Sets the darkest point in the image. Positive values crush more tones to pure black (adds punch). Negative values lift the blacks (creates faded/film look).

**Approximation Technique:**
- Positive black point: Increase contrast slightly + darken shadows
- Negative black point (lifted blacks): Can be simulated with curves or by adding a semi-transparent overlay

**CSS Approximation for Lifted Blacks (faded look):**
```css
/* Not perfect but achieves similar effect */
filter: contrast(95%) brightness(103%);
```

**Recommendation:** Consider for v1.1 as a simpler "Fade" toggle or slider rather than full black point control. Achieves the popular film/vintage look without complex implementation.

---

## Table Stakes vs Differentiators

### Table Stakes (Must Have for v1.1)

These are controls users expect in any photo editing interface:

| Feature | Why Expected | Complexity | Status |
|---------|--------------|------------|--------|
| Brightness | Basic exposure control | Low | DONE |
| Temperature (Warmth) | Color cast adjustment | Low | DONE |
| Contrast | Punch/flat control | Low | TO ADD |
| Saturation | Color intensity | Low | TO ADD |

### Differentiators (Competitive Advantage)

| Feature | Value Proposition | Complexity | Recommendation |
|---------|-------------------|------------|----------------|
| Shadows/Highlights | Pro-level tonal control | High | DEFER - complex implementation |
| Fade/Lifted Blacks | Trendy film aesthetic | Medium | CONSIDER - achievable with CSS |
| Vignette | Draws focus to center | Medium | CONSIDER - CSS radial gradient |
| Sharpness | Detail enhancement | High | DEFER - requires convolution |
| Grain/Noise | Film texture | Medium | CONSIDER - SVG filter or overlay |

### Already Strong Differentiators in Current App

| Feature | Unique Value |
|---------|--------------|
| Ring Light Simulation | Not found in other web photobooths |
| Tint Colors (12 options) | Creative lighting options |
| Photostrip Format | Classic booth experience |

---

## Anti-Features (Do NOT Build)

### 1. Individual Color Channels (HSL)
**Why Avoid:** Overwhelming for photobooth users. HSL sliders require understanding color theory.
**What to Do Instead:** Curated presets that adjust HSL internally.

### 2. Curves Tool
**Why Avoid:** Pro-level complexity, inappropriate for quick photobooth edits.
**What to Do Instead:** Presets with baked-in curve adjustments.

### 3. Sharpening/Noise Reduction
**Why Avoid:** Computationally expensive, minimal benefit for webcam photos which are already soft.
**What to Do Instead:** Focus on flattering lighting and color adjustments.

### 4. Clone/Healing Tools
**Why Avoid:** Wrong product category - this is a photobooth, not Photoshop.
**What to Do Instead:** Retake photos if needed.

### 5. Separate Exposure and Brightness
**Why Avoid:** Confusing UX - both controls feel nearly identical to casual users.
**What to Do Instead:** Single brightness slider (already implemented).

---

## Preset Recommendations

The current 10 presets are described as "visually too similar." Here are specific, differentiated preset combinations:

### Current Presets Analysis (from codebase)

The existing `LIGHT_PRESETS` in `filter-utils.ts` only vary brightness and warmth:

| Preset | Brightness | Warmth | Problem |
|--------|------------|--------|---------|
| Natural | 1.0 | 0 | Baseline |
| Warm | 1.05 | 0.4 | Similar to Golden Hour |
| Cool | 1.0 | -0.4 | Similar to Arctic |
| Golden Hour | 1.1 | 0.6 | Good |
| Studio | 1.15 | 0.1 | Similar to Bright |
| Soft | 0.95 | 0.15 | Subtle |
| Bright | 1.25 | 0.1 | Similar to Studio |
| Moody | 0.85 | 0.2 | Good |
| Sunset | 1.05 | 0.8 | Good |
| Arctic | 1.1 | -0.6 | Good |

**Issue:** Presets only differ by 0.1-0.2 in brightness and 0.2-0.4 in warmth. Users cannot visually distinguish many of these at a glance.

### Recommended Preset Set (10 presets with Contrast + Saturation)

Adding contrast and saturation creates much more visual distinction:

| Preset Name | Brightness | Warmth | Contrast | Saturation | Character |
|-------------|------------|--------|----------|------------|-----------|
| **Natural** | 1.0 | 0 | 1.0 | 1.0 | Neutral baseline |
| **Golden Hour** | 1.1 | 0.6 | 1.05 | 1.05 | Warm, glowing sunset |
| **Cool Breeze** | 1.0 | -0.5 | 1.02 | 0.95 | Blue-tinted, calm |
| **Vivid** | 1.05 | 0.1 | 1.15 | 1.3 | Punchy, colorful |
| **Soft Glow** | 1.08 | 0.2 | 0.9 | 0.95 | Dreamy, low contrast |
| **Moody** | 0.88 | 0.15 | 1.1 | 0.85 | Dark, desaturated |
| **High Key** | 1.2 | 0.05 | 0.95 | 1.0 | Bright, airy |
| **Film Fade** | 1.02 | 0.1 | 0.92 | 0.9 | Lifted blacks feel |
| **Bold** | 1.0 | 0 | 1.25 | 1.15 | High contrast pop |
| **Arctic** | 1.05 | -0.7 | 1.05 | 0.9 | Cold, icy |

### Preset Value Guidelines

**Contrast:**
- 0.9-0.95 (90-95%): Soft, dreamy, low contrast
- 1.0 (100%): Neutral
- 1.05-1.15: Punchy, defined
- 1.2+ (120%+): Bold, dramatic (use sparingly)

**Saturation:**
- 0.85-0.95: Muted, desaturated, moody
- 1.0: Neutral
- 1.05-1.15: Vibrant, lively
- 1.3+: Very colorful (can look unnatural)

**Warmth (unchanged from existing):**
- -0.7: Very cool (arctic/icy)
- -0.4 to -0.5: Cool (blue cast)
- 0: Neutral
- +0.4: Warm
- +0.6: Golden hour
- +0.8: Sunset (very warm)

### Why These Presets Work

1. **Visual Distinction:** Each preset has at least 2-3 parameters that differ significantly
2. **Named for Effect:** Names describe the mood/look, not technical settings
3. **Covers the Spectrum:** Cold to warm, bright to dark, saturated to muted
4. **Appropriate Ranges:** No values are extreme enough to produce ugly results

---

## Implementation Notes

### CSS Filter Order

Per the existing codebase comment, filter order matters:

```javascript
// Recommended order (per MDN)
`brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) sepia(${sepia}%) hue-rotate(${hue}deg)`
```

### Updated LightSettings Interface

```typescript
interface LightSettings {
  brightness: number;    // 0.5 - 1.5 (existing)
  warmth: number;        // -1 to 1 (existing)
  contrast: number;      // 0.5 - 1.5 (NEW)
  saturation: number;    // 0 - 2 (NEW)
  tintColor: string | null;  // (existing)
  tintIntensity: number;     // (existing)
}
```

### Updated LightPreset Interface

```typescript
interface LightPreset {
  name: string;
  brightness: number;
  warmth: number;
  contrast: number;      // NEW
  saturation: number;    // NEW
  tintColor: string | null;
  tintIntensity: number;
}
```

### Updated buildFilterString Function

```typescript
function buildFilterString(settings: LightSettings): string {
  const filters: string[] = [];

  // Brightness
  const brightnessPercent = Math.round(settings.brightness * 100);
  filters.push(`brightness(${brightnessPercent}%)`);

  // Contrast (NEW)
  const contrastPercent = Math.round(settings.contrast * 100);
  if (contrastPercent !== 100) {
    filters.push(`contrast(${contrastPercent}%)`);
  }

  // Saturation (NEW)
  const saturatePercent = Math.round(settings.saturation * 100);
  if (saturatePercent !== 100) {
    filters.push(`saturate(${saturatePercent}%)`);
  }

  // Warmth (existing logic)
  // ... existing warmth code ...

  return filters.join(' ') || 'none';
}
```

### UI Slider Ranges

| Control | Internal Range | Display Range | Default |
|---------|---------------|---------------|---------|
| Brightness | 0.5 - 1.5 | 50% - 150% | 100% |
| Contrast | 0.5 - 1.5 | -50 to +50 | 0 |
| Saturation | 0 - 2.0 | -100 to +100 | 0 |
| Temperature | -1 to 1 | Cool / Neutral / Warm | Neutral |

---

## Feature Dependencies

```
Brightness (existing)
    |
    v
Contrast (add in v1.1) --> Better presets possible
    |
    v
Saturation (add in v1.1) --> Vivid/Muted presets
    |
    v
[Future: Shadows/Highlights] --> Pro-level control
```

---

## MVP Recommendation for v1.1

### Add in v1.1

1. **Contrast slider** (50%-150%, displayed as -50 to +50)
2. **Saturation slider** (0%-200%, displayed as -100 to +100)
3. **Update LightSettings interface** with new properties
4. **Update LIGHT_PRESETS** to use all 4 parameters
5. **Update buildFilterString** to include contrast and saturation
6. **Add sliders to LightPanel UI** in Image tab

### Defer to v1.2+

- Shadows/Highlights (requires pixel manipulation)
- Black Point / Fade slider
- Vignette
- Grain/texture

---

## Sources

### High Confidence (Official Documentation)

- [MDN: CSS filter property](https://developer.mozilla.org/en-US/docs/Web/CSS/filter) - Authoritative CSS filter reference
- [MDN: brightness() function](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/brightness) - Brightness range and behavior
- [MDN: saturate() function](https://developer.mozilla.org/en-US/docs/Web/CSS/filter-function/saturate) - Saturation range and behavior
- [Adobe Lightroom Classic Tone Controls](https://helpx.adobe.com/lightroom-classic/help/tone-control-adjustment.html) - Industry standard slider behavior
- [Google Snapseed Tune Image Help](https://support.google.com/snapseed/answer/3111600?hl=en) - Mobile editing control patterns
- [VSCO Preset Guide](https://support.vsco.co/hc/en-us/articles/360043269391-Preset-Guide) - Film preset concepts

### Medium Confidence (Verified Tutorials)

- [Lightroom Tone Sliders Workflow](https://www.pictureline.com/blogs/tutorials/workflow-friday-tone-sliders-lightroom) - Slider range guidelines (+50/-50 typical)
- [Golden Hour Photography Editing](https://www.bwillcreative.com/how-to-edit-golden-hour-photos-in-lightroom/) - Preset value examples
- [Snapseed Complete Guide](https://iphonephotographyschool.com/snapseed/) - Control interaction patterns
- [Konva.js HSL Filters](https://konvajs.org/docs/filters/HSL.html) - Canvas implementation reference
- [Apple Photos Adjustment Guide](https://support.apple.com/guide/photos/adjust-light-exposure-and-color-pht806aea6a6/mac) - Consumer app patterns

### Low Confidence (Community Sources)

- [CSS-Tricks Filter Property](https://css-tricks.com/almanac/properties/f/filter/) - Additional CSS examples
- [Lightroom Queen Forums](https://www.lightroomqueen.com/community/threads/order-of-highlights-shadows-and-whites-blacks.26235/) - Community best practices
- [DPReview Forums - Exposure Range](https://www.dpreview.com/forums/thread/4676896) - Technical discussion on stops
