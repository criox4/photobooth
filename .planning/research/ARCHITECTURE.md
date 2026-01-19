# Architecture Patterns

**Domain:** Web-based photobooth with photostrip creation
**Researched:** 2026-01-19
**Confidence:** HIGH (verified with multiple sources)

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

## Build Order Implications

Based on component dependencies, recommended build order:

### Phase 1: Capture Foundation
Build order within phase:
1. **Basic webcam display** - Must work first
2. **CSS filter pipeline** - Adds virtual ring light
3. **Countdown + capture** - Completes capture flow
4. **Photo storage** - State management basics

Dependencies: None (foundation layer)

### Phase 2: Editor Core
Build order within phase:
1. **Composition canvas** - Needs photos from Phase 1
2. **Layout system** - Photo slot positioning
3. **Background selection** - First customization
4. **Sticker system** - Drag/drop decorations
5. **History (undo/redo)** - Needs editor actions to track

Dependencies: Phase 1 (needs captured photos)

### Phase 3: Export & Polish
Build order within phase:
1. **PNG/JPG export** - Core deliverable
2. **Size presets** - Multiple output dimensions
3. **PDF export** - Additional format
4. **Download UX** - Progress indicators

Dependencies: Phase 2 (needs completed composition)

## File Structure Recommendation

```
src/
  components/
    capture/
      WebcamCapture.tsx
      FilterPipeline.tsx
      CountdownOverlay.tsx
      CaptureButton.tsx
    editor/
      CompositionCanvas.tsx
      ToolboxPanel.tsx
      BackgroundPicker.tsx
      StickerPicker.tsx
      LayoutPicker.tsx
    export/
      ExportDialog.tsx
      FormatSelector.tsx
      SizeSelector.tsx
  hooks/
    useWebcam.ts
    usePhotoSession.ts
    useEditorHistory.ts
    useExport.ts
  lib/
    filters.ts          # CSS filter string builders
    layouts.ts          # Photostrip layout definitions
    export.ts           # Export utilities
  stores/
    sessionStore.ts     # Photo session state
    editorStore.ts      # Editor state
  assets/
    backgrounds/
    stickers/
    frames/
```

## Sources

**Primary sources (HIGH confidence):**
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
