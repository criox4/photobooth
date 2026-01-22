# Architecture Patterns

**Domain:** Web-based photobooth with photostrip creation
**Researched:** 2026-01-19 (updated 2026-01-22 for v1.1 integration)
**Confidence:** HIGH (verified with multiple sources + direct codebase analysis)

## Recommended Architecture

```
+------------------------------------------------------------------+
|                        NEXT.JS APP (Client-Only)                 |
+------------------------------------------------------------------+
|                                                                  |
|  +--------------------+     +------------------------------+     |
|  |   CAPTURE STAGE    |     |      EDITOR STAGE            |     |
|  |                    |     |                              |     |
|  |  +-------------+   |     |  +------------------------+  |     |
|  |  | Webcam      |   |     |  | Composition Canvas     |  |     |
|  |  | Component   |   |     |  | (react-konva)          |  |     |
|  |  +------+------+   |     |  |  +------------------+  |  |     |
|  |         |          |     |  |  | Background Layer |  |  |     |
|  |         v          |     |  |  +------------------+  |  |     |
|  |  +-------------+   |     |  |  | Photo Slots      |  |  |     |
|  |  | Filter      |   |     |  |  +------------------+  |  |     |
|  |  | Pipeline    |   |     |  |  | Sticker Layer    |  |  |     |
|  |  | (CSS/Canvas)|   |     |  |  +------------------+  |  |     |
|  |  +------+------+   |     |  +------------------------+  |     |
|  |         |          |     |                              |     |
|  |         v          |     |  +------------------------+  |     |
|  |  +-------------+   |     |  | Toolbox Panel          |  |     |
|  |  | Countdown & |   |     |  | - Backgrounds          |  |     |
|  |  | Capture     |   |     |  | - Stickers             |  |     |
|  |  | Controller  |   |     |  | - Filters              |  |     |
|  |  +-------------+   |     |  | - Layouts              |  |     |
|  +--------------------+     |  +------------------------+  |     |
|            |                |                              |     |
|            |  Photos[]      +------------------------------+     |
|            |                              |                      |
|            v                              v                      |
|  +----------------------------------------------------------+   |
|  |                    STATE MANAGER                          |   |
|  |  - Session (photos[], currentStep)                        |   |
|  |  - Editor (selectedLayout, stickers[], background)        |   |
|  |  - History (undo/redo stack)                              |   |
|  +----------------------------------------------------------+   |
|                              |                                   |
|                              v                                   |
|  +----------------------------------------------------------+   |
|  |                    EXPORT SERVICE                         |   |
|  |  - Canvas composition -> PNG/JPG (toDataURL)              |   |
|  |  - Canvas -> PDF (jsPDF + canvas)                         |   |
|  |  - Size presets (2x6, 4x6, 4x4)                          |   |
|  +----------------------------------------------------------+   |
+------------------------------------------------------------------+
```

### Component Boundaries

| Component | Responsibility | Communicates With | Build Order |
|-----------|---------------|-------------------|-------------|
| **WebcamCapture** | Access camera, apply real-time filters, capture screenshots | FilterPipeline, StateManager | Phase 1 |
| **FilterPipeline** | Apply CSS/Canvas filters to live video (virtual ring light) | WebcamCapture | Phase 1 |
| **CountdownController** | Manage capture timing, UI feedback | WebcamCapture, StateManager | Phase 1 |
| **CompositionCanvas** | Layer management, render photostrip | StateManager, AssetManager | Phase 2 |
| **ToolboxPanel** | UI for backgrounds, stickers, layouts | StateManager, AssetManager | Phase 2 |
| **AssetManager** | Load/cache backgrounds, stickers, fonts | ToolboxPanel, CompositionCanvas | Phase 2 |
| **HistoryManager** | Track changes, enable undo/redo | StateManager | Phase 2 |
| **ExportService** | Render final output, handle format conversion | CompositionCanvas | Phase 3 |

### Data Flow

```
1. CAPTURE FLOW (Phase 1)
   User clicks "Start"
   -> CountdownController starts timer
   -> WebcamCapture streams video with FilterPipeline applied
   -> On capture: webcamRef.getScreenshot() -> base64 image
   -> StateManager.addPhoto(base64)
   -> Repeat 4x

2. EDIT FLOW (Phase 2)
   StateManager.photos[] loaded into CompositionCanvas
   -> User selects background from ToolboxPanel
   -> StateManager.setBackground(asset)
   -> CompositionCanvas re-renders with new background layer
   -> User adds sticker from ToolboxPanel
   -> StateManager.addSticker({asset, position, scale})
   -> HistoryManager.push(currentState)
   -> CompositionCanvas re-renders

3. EXPORT FLOW (Phase 3)
   User clicks "Download"
   -> ExportService.export(format, size)
   -> CompositionCanvas.stage.toDataURL() for PNG/JPG
   -> For PDF: jsPDF.addImage(canvasDataURL)
   -> Browser download triggered
```

---

## v1.1 Integration Analysis

**Context:** Adding polish features to existing v1.0 photobooth application.
**Features:** Image controls, star animation, sticker export bug fix, tooltip z-index

### Current Architecture (v1.0)

The implemented architecture matches the recommended pattern with these specifics:

```
src/
  app/
    page.tsx              # Landing page with StarBackground
    capture/page.tsx      # Webcam + filter pipeline
    editor/page.tsx       # Composition canvas + toolbox
  components/
    camera/               # WebcamCapture, FilterPipeline, Countdown
    editor/               # StickerCanvas, PhotostripPreview, Pickers
    ui/                   # StarBackground, NeonButton, etc.
    layout/               # BaseLayout (contains StarBackground)
  hooks/
    use-camera.ts         # Webcam access
    use-light-settings.ts # Filter state management
    use-stickers.ts       # Sticker placement state
  lib/
    filter-utils.ts       # CSS filter string composition
    export-utils.ts       # Canvas-based export
    photo-filter-presets.ts # Preset filter definitions
```

---

## Image Controls Integration

### Current Implementation

CSS filters are managed at two levels:

1. **Capture-time lighting** (`/src/lib/filter-utils.ts`):
   - `buildFilterString()` constructs CSS filter chain from `LightSettings`
   - Supports: `brightness()`, `sepia()`, `saturate()`, `hue-rotate()`
   - Applied to video element via `style.filter`
   - Order follows MDN recommendation: brightness -> sepia -> saturate -> hue-rotate

2. **Editor-time filters** (`/src/lib/photo-filter-presets.ts`):
   - Static presets with pre-composed `cssFilter` strings
   - Applied to `<img>` elements in `PhotostripPreview`
   - Same filter applied during canvas export via `ctx.filter`

### Extension Approach

**Recommended: Extend `LightSettings` interface**

The existing `LightSettings` interface in `filter-utils.ts` can be extended for new image controls:

```typescript
export interface LightSettings {
  brightness: number;      // existing: 0.5-1.5
  warmth: number;          // existing: -1 to 1
  tintColor: string | null; // existing
  tintIntensity: number;   // existing
  // NEW CONTROLS:
  contrast: number;        // 0.5-1.5, default 1
  saturation: number;      // 0-2, default 1
  exposure: number;        // -1 to 1, default 0 (maps to brightness boost)
}
```

The `buildFilterString()` function already handles composing multiple filters in the correct order. Extend it to include:
- `contrast()` after brightness
- `saturate()` - already implemented for warmth, generalize it

### State Management

State lives in `use-light-settings.ts` hook. The pattern is already established:
- Discriminated union not needed here (simple value updates)
- `DEFAULT_LIGHT_SETTINGS` provides reset target
- Presets (`LIGHT_PRESETS[]`) bundle related values

**No new state management patterns needed** - extend existing hook.

### Components to Modify

| File | Change |
|------|--------|
| `/src/lib/filter-utils.ts` | Add new properties to `LightSettings`, extend `buildFilterString()` |
| `/src/hooks/use-light-settings.ts` | Add state and handlers for new controls |
| `/src/components/camera/light-panel.tsx` | Add new sliders to "Image" tab |

---

## Star Animation Integration

### Landing Page Component

The star background already exists at `/src/components/ui/star-background.tsx`:
- Uses CSS box-shadow technique (350 stars across 3 size layers)
- Position: `fixed inset-0` with `pointer-events-none`
- Stars generated deterministically via seeded random (consistent across renders)
- Used in: `BaseLayout`, `EditorContent`, `EditorLoadingFallback`

### Performance Considerations

**Current state: Static (no animation)**

The box-shadow technique is GPU-friendly but animating 350 individual shadows would be expensive.

**Recommended approach: CSS transform animation on container**

Animate the entire star layer with a slow translate/scale cycle rather than individual stars:

```css
@keyframes star-drift {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  50% {
    transform: translate(-20px, 10px) scale(1.02);
  }
}
```

This creates subtle parallax motion without repainting shadows.

**Alternative: Add twinkle via opacity**

Create a second small set of "twinkle" stars with opacity animation:

```css
@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
```

Apply different animation-delay values to create staggered effect.

### Components to Modify

| File | Change |
|------|--------|
| `/src/app/globals.css` | Add `star-drift` and/or `twinkle` keyframes |
| `/src/components/ui/star-background.tsx` | Apply animation class to star layers |

**Optional enhancement:** Make animation prop-controlled (`animate?: boolean`) so editor pages can disable for performance.

---

## Export Bug Analysis

### Root Cause

The bug occurs when a sticker is selected at export time.

**Code path:**
1. `ExportModal` calls `stickerCanvasRef.current.toDataURL({ pixelRatio: 3 })`
2. `StickerCanvas.toDataURL()` calls `stage.toDataURL(options)`
3. Konva's `Stage.toDataURL()` renders ALL visible elements, including `Transformer`

**Location of issue:** `/src/components/editor/draggable-sticker.tsx` lines 100-116:

```tsx
{isSelected && (
  <Transformer
    ref={transformerRef}
    // ... Transformer is rendered and therefore exported
  />
)}
```

The `Transformer` component renders visible resize handles and rotation controls. When `isSelected === true` at export time, these handles appear in the exported image.

### Fix Approach

**Option A: Deselect before export (simplest)**

In `ExportModal.handleDownload()`, deselect stickers before capturing:

```typescript
// Before calling toDataURL
selectSticker(null); // or pass a deselector callback to ExportModal
await new Promise(r => setTimeout(r, 50)); // Allow React to re-render
const stickerDataUrl = stickerCanvasRef.current.toDataURL({ pixelRatio: 3 });
```

This requires passing `selectSticker` to `ExportModal` or exposing a `deselectAll()` method.

**Option B: Exclude Transformer from export (Konva-native)**

Konva nodes can be excluded from export by setting `listening: false` and using a custom export function. However, the cleaner approach is to use Konva's export filtering:

```typescript
// In StickerCanvas, create export-specific method:
toDataURL: (options?: { pixelRatio?: number }) => {
  const stage = stageRef.current;
  if (!stage) return null;

  // Temporarily hide all Transformers
  stage.find('Transformer').forEach(t => t.visible(false));
  const dataUrl = stage.toDataURL(options);
  stage.find('Transformer').forEach(t => t.visible(true));

  return dataUrl;
}
```

**Recommended: Option A** - deselect before export. It's simpler, requires fewer changes, and matches user expectation (export should reflect "final" state without editing UI).

### Components to Modify

| File | Change |
|------|--------|
| `/src/app/editor/page.tsx` | Pass `selectSticker` to `ExportModal` |
| `/src/components/editor/export-modal.tsx` | Call `selectSticker(null)` before `toDataURL()` |

**Alternative location (Option B):**

| File | Change |
|------|--------|
| `/src/components/editor/sticker-canvas.tsx` | Modify `toDataURL()` to hide Transformers |

---

## Tooltip Z-Index Fix

### Issue

Current tooltips use native HTML `title` attribute (found in):
- `/src/app/editor/page.tsx` line 224: `title="Expand preview"`
- `/src/components/camera/light-panel.tsx` lines 158, 302: preset/tint buttons
- `/src/components/editor/layout-picker.tsx` line 36
- `/src/components/editor/sticker-picker.tsx` line 71
- `/src/components/editor/background-picker.tsx` line 78

**Native `title` attributes cannot be styled with CSS.** The browser controls their rendering, z-index, and timing. If tooltips are appearing behind other elements, this is browser behavior that cannot be fixed with CSS z-index.

### Solution

**Observation needed:** The milestone mentions "tooltip z-index" but native titles don't have z-index issues - they render in browser chrome layer above all page content.

If the issue is something else (e.g., custom hover labels like the `<span>` elements in `light-panel.tsx` lines 160-162), those use:
```tsx
<span className="absolute -bottom-7 ... opacity-0 group-hover:opacity-100 pointer-events-none">
```

These ARE styled elements and could have z-index issues if:
1. They overflow a container with `overflow: hidden`
2. A parent has a lower stacking context

**Fix for styled hover labels:**
```css
.group:hover .tooltip-label {
  z-index: 50; /* Above other UI but below modals */
}
```

### Components to Investigate

| File | Check |
|------|-------|
| `/src/components/camera/light-panel.tsx` | Hover labels on preset/tint buttons (lines 160-162, 316-318) |
| Parent containers | Look for `overflow: hidden` or stacking context issues |

---

## v1.1 Build Order

Based on dependencies and isolation:

1. **Star Animation** (isolated)
   - No dependencies on other features
   - Only touches CSS and star-background component
   - Can be developed and tested independently

2. **Image Controls** (independent)
   - Extends existing filter system
   - Self-contained in light-settings hooks
   - No interaction with sticker system

3. **Tooltip Z-Index** (investigation first)
   - Needs verification of actual issue (native vs styled)
   - Quick CSS fix once identified

4. **Sticker Export Bug** (last)
   - Requires understanding export flow
   - Simple fix once approach chosen
   - Test thoroughly with different sticker states

**Rationale for order:**
- Star and Image controls are independent, can parallelize
- Tooltip needs investigation to understand scope
- Export bug is clearly scoped, save for last as it touches export flow

---

## v1.1 Components to Modify

### Full Change Summary

| Component | Feature | Change Type |
|-----------|---------|-------------|
| `/src/app/globals.css` | Star Animation | Add keyframes |
| `/src/components/ui/star-background.tsx` | Star Animation | Apply animation class |
| `/src/lib/filter-utils.ts` | Image Controls | Extend interface + function |
| `/src/hooks/use-light-settings.ts` | Image Controls | Add state for new controls |
| `/src/components/camera/light-panel.tsx` | Image Controls | Add slider UI |
| `/src/app/editor/page.tsx` | Export Bug | Pass selectSticker prop |
| `/src/components/editor/export-modal.tsx` | Export Bug | Deselect before export |
| TBD | Tooltip | Depends on investigation |

### No New Components Needed

All features integrate into existing components. No new files required.

### Architecture Patterns Preserved

- CSS filter composition pattern (extend, don't replace)
- Hook-based state management (extend existing hooks)
- Component props for configuration (animation toggle)
- Canvas export via refs (maintain existing pattern)

---

## Patterns to Follow

### Pattern 1: Layered Canvas Composition

**What:** Structure the photostrip as discrete layers that composite together
**When:** Always - this is fundamental to photostrip editing
**Why:** Enables independent manipulation of background, photos, stickers

```typescript
// Layer structure for react-konva
interface PhotostripLayers {
  background: {
    type: 'solid' | 'gradient' | 'image';
    value: string; // color or image URL
  };
  photoSlots: Array<{
    id: string;
    imageData: string; // base64
    position: { x: number; y: number };
    dimensions: { width: number; height: number };
    filter?: string; // CSS filter string
  }>;
  decorations: Array<{
    id: string;
    type: 'sticker' | 'text' | 'frame';
    asset: string;
    transform: { x: number; y: number; scale: number; rotation: number };
  }>;
}
```

**Source:** [Canvas Collage Maker pattern](https://codepen.io/heaversm/pen/dVRjXr)

### Pattern 2: History Stack for Undo/Redo

**What:** Store immutable state snapshots for undo/redo
**When:** Any user action that modifies the photostrip
**Why:** Essential UX for any editor

```typescript
interface HistoryState {
  past: EditorState[];
  present: EditorState;
  future: EditorState[];
}

// Push on change
function applyChange(state: HistoryState, newPresent: EditorState): HistoryState {
  return {
    past: [...state.past, state.present],
    present: newPresent,
    future: [] // Clear redo stack on new action
  };
}

// Undo
function undo(state: HistoryState): HistoryState {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future]
  };
}
```

**Source:** [useHistoryState pattern](https://usehooks.com/usehistorystate), [Konva undo/redo docs](https://konvajs.org/docs/react/Undo-Redo.html)

### Pattern 3: CSS Filter Pipeline for Real-time Effects

**What:** Apply CSS filters to video element for virtual ring light effect
**When:** During live webcam preview (not capture)
**Why:** GPU-accelerated, no frame-by-frame processing needed

```typescript
interface VirtualLightSettings {
  brightness: number;  // 0.5 - 2.0, default 1.0
  contrast: number;    // 0.5 - 2.0, default 1.0
  warmth: number;      // -50 to 50 (hue-rotate degrees)
  softness: number;    // blur in pixels, 0 - 2
}

function buildFilterString(settings: VirtualLightSettings): string {
  return `
    brightness(${settings.brightness})
    contrast(${settings.contrast})
    hue-rotate(${settings.warmth}deg)
    blur(${settings.softness}px)
  `.trim();
}

// Apply to video element
videoRef.current.style.filter = buildFilterString(settings);
```

**Source:** [CSS filter brightness](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/brightness), [CSS3 Filter Effects on video](https://codepen.io/ygjack/pen/xrqQjR)

### Pattern 4: Client-Side Only Architecture

**What:** All processing happens in browser, no server calls
**When:** This entire application
**Why:** Privacy (photos never leave device), zero hosting costs, offline capable

```typescript
// next.config.js - static export for client-only
module.exports = {
  output: 'export',
  images: {
    unoptimized: true // No server-side image optimization
  }
};

// Dynamic import for heavy libraries
const CompositionCanvas = dynamic(
  () => import('@/components/CompositionCanvas'),
  { ssr: false, loading: () => <EditorSkeleton /> }
);
```

**Source:** [Next.js client-side image processing](https://dev.to/sam_lee_880a38a45a170858b/building-a-production-ready-square-image-editor-with-nextjs-lessons-from-squareimage-2cjc)

## Anti-Patterns to Avoid

### Anti-Pattern 1: Per-Frame Canvas Processing for Live Preview

**What:** Using `requestAnimationFrame` to copy video frames to canvas and apply filters
**Why bad:** CPU-intensive, battery drain, laggy on mobile devices
**Instead:** Use CSS filters on the video element directly for live preview. Only use canvas processing for capture moment.

```typescript
// BAD - CPU intensive
function processFrame() {
  ctx.drawImage(video, 0, 0);
  const imageData = ctx.getImageData(0, 0, w, h);
  // Manual pixel manipulation
  ctx.putImageData(processedData, 0, 0);
  requestAnimationFrame(processFrame);
}

// GOOD - GPU accelerated
video.style.filter = 'brightness(1.2) contrast(1.1)';
```

### Anti-Pattern 2: Storing Full Canvas Data in History

**What:** Saving canvas.toDataURL() for every undo state
**Why bad:** Memory explosion - each snapshot is megabytes
**Instead:** Store minimal state objects, re-render canvas from state

```typescript
// BAD - memory explosion
history.push(canvas.toDataURL()); // 2-5MB per state

// GOOD - store minimal state
history.push({
  background: 'preset-1',
  stickers: [{id: 's1', x: 100, y: 200}],
  photoFilters: ['none', 'grayscale', 'none', 'none']
});
```

### Anti-Pattern 3: Uncontrolled Canvas References

**What:** Directly manipulating canvas without React's knowledge
**Why bad:** State desync, re-render issues, debugging nightmares
**Instead:** Use react-konva or similar React-canvas binding

```typescript
// BAD - React doesn't know about canvas state
useEffect(() => {
  const canvas = canvasRef.current;
  const ctx = canvas.getContext('2d');
  ctx.fillRect(0, 0, 100, 100); // Direct mutation
}, []);

// GOOD - Declarative canvas with react-konva
<Stage width={800} height={600}>
  <Layer>
    <Rect x={0} y={0} width={100} height={100} fill="red" />
  </Layer>
</Stage>
```

**Source:** [react-konva documentation](https://konvajs.org/docs/react/index.html)

### Anti-Pattern 4: Blocking Export Operations

**What:** Running export synchronously on main thread
**Why bad:** UI freezes during PDF generation or large image export
**Instead:** Use Web Workers or chunked processing with progress feedback

```typescript
// BAD - UI freeze
function exportPDF() {
  const pdf = new jsPDF();
  const imgData = canvas.toDataURL('image/jpeg', 1.0);
  pdf.addImage(imgData, 'JPEG', 0, 0);
  pdf.save('photostrip.pdf');
}

// GOOD - Show progress, don't block
async function exportPDF() {
  setExporting(true);
  setProgress(0);

  // Yield to UI
  await new Promise(r => setTimeout(r, 0));
  setProgress(25);

  const imgData = await generateImageData();
  setProgress(50);

  await new Promise(r => setTimeout(r, 0));
  const pdf = new jsPDF();
  pdf.addImage(imgData, 'JPEG', 0, 0);
  setProgress(75);

  pdf.save('photostrip.pdf');
  setProgress(100);
  setExporting(false);
}
```

## Technology Choices

### Canvas Library: react-konva (Recommended)

**Why react-konva over Fabric.js:**
- Declarative React bindings (vs imperative Fabric.js)
- Better React state integration
- Simpler mental model for React developers
- Built-in layer management
- Active maintenance

**Source:** [React comparison of Konva vs Fabric](https://dev.to/lico/react-comparison-of-js-canvas-libraries-konvajs-vs-fabricjs-1dan)

```bash
npm install konva react-konva
```

### Webcam: react-webcam

**Why:** De facto standard, 113k weekly downloads, simple API, handles permissions

```bash
npm install react-webcam
```

**Source:** [react-webcam npm](https://www.npmjs.com/package/react-webcam)

### PDF Export: jsPDF

**Why:** Client-side, no server needed, mature library

```bash
npm install jspdf
```

**Source:** [jsPDF GitHub](https://github.com/parallax/jsPDF)

## Scalability Considerations

| Concern | For Portfolio Project | If Scaling Up |
|---------|----------------------|---------------|
| **Asset Loading** | Bundle stickers/backgrounds in app | CDN + lazy loading |
| **Performance** | CSS filters sufficient | Consider WebGL for complex effects |
| **State** | React Context + useReducer | Consider Zustand if state grows |
| **Export Size** | Single photostrip | Web Workers for batch exports |

## v1.1 Risk Assessment

| Feature | Risk | Mitigation |
|---------|------|------------|
| Image Controls | LOW | Extends proven pattern |
| Star Animation | LOW | CSS-only, easy rollback |
| Export Bug | LOW | Clear root cause identified |
| Tooltip | MEDIUM | Needs investigation to scope |

## Sources

**Primary sources (HIGH confidence):**
- Direct codebase analysis (v1.1 integration)
- [react-konva documentation](https://konvajs.org/docs/react/index.html)
- [Konva undo/redo](https://konvajs.org/docs/react/Undo-Redo.html)
- [react-webcam npm](https://www.npmjs.com/package/react-webcam)
- [MDN CSS filter brightness](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Values/filter-function/brightness)
- [MDN Canvas pixel manipulation](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Pixel_manipulation_with_canvas)
- [jsPDF GitHub](https://github.com/parallax/jsPDF)

**Secondary sources (MEDIUM confidence):**
- [Building Photobooth with Next.js](https://medium.com/@chhavidhankhar07/building-a-photobooth-web-app-with-next-js-and-supabase-5a1c580bb26f)
- [Canvas Collage Maker](https://codepen.io/heaversm/pen/dVRjXr)
- [LogRocket react-webcam tutorial](https://blog.logrocket.com/using-react-webcam-capture-display-images/)
- [Next.js Square Image Editor](https://dev.to/sam_lee_880a38a45a170858b/building-a-production-ready-square-image-editor-with-nextjs-lessons-from-squareimage-2cjc)
- [Konva vs Fabric comparison](https://dev.to/lico/react-comparison-of-js-canvas-libraries-konvajs-vs-fabricjs-1dan)
- [useHistoryState hook](https://usehooks.com/usehistorystate)
