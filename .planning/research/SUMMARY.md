# Project Research Summary

**Project:** Web-based Photobooth
**Domain:** Client-side media capture and image editing application
**Researched:** 2026-01-19
**Confidence:** HIGH

## Executive Summary

This is a client-side web photobooth application that follows well-established patterns from the photostrip/event photography industry. The recommended approach uses Next.js 15.5 with React 19 for the framework, Fabric.js for canvas manipulation (chosen over Konva.js for its built-in filters and text editing), and a layered architecture separating capture, editing, and export stages. The entire application runs client-side only, meaning photos never leave the user's device—a key privacy advantage and cost savings over server-based solutions.

The core differentiator is the virtual ring light feature—a real-time lighting enhancement applied via CSS filters or WebGL (glfx.js) on the webcam feed. This feature does not exist in surveyed web photobooths and creates genuine differentiation. Combined with the Pinterest-aesthetic design (soft pastels, minimalist layout), this positions the product between simple webcam toys and expensive professional software.

The primary risks center on browser API handling: camera permissions across browsers, iOS Safari quirks (requires `playsinline`), memory leaks from MediaStream tracks, and canvas tainting from cross-origin images. These are well-documented pitfalls with clear prevention strategies. The mitigation approach is to implement robust error handling in Phase 1 and test on real devices (especially iOS) early and often.

## Key Findings

### Recommended Stack

The stack is production-ready and well-integrated. Next.js 15.5 with App Router provides the React 19 features needed for concurrent rendering on canvas-heavy operations. Tailwind CSS v4 (Oxide engine) enables the Pinterest aesthetic with native CSS configuration for custom pastel palettes. All libraries are actively maintained with high download counts.

**Core technologies:**
- **Next.js 15.5 + React 19:** Framework — user requirement, App Router with `"use client"` works perfectly for canvas/browser APIs
- **Fabric.js 6.9:** Canvas manipulation — built-in filters, native text editing, SVG export; 237K weekly npm downloads
- **Tailwind CSS 4:** Styling — CSS-first config for Pinterest pastels, oklch color support, 5x faster builds
- **react-webcam 7.2:** Camera access — de facto standard, 307K weekly downloads, handles permissions cleanly
- **glfx.js 2.x:** Real-time WebGL effects — GPU-accelerated brightness/contrast for virtual ring light at 60fps
- **html-to-image + jsPDF:** Export — sharper output than html2canvas, client-side PDF at 300 DPI
- **Zustand 5:** State management — 1KB size, single store model matches editor paradigm, DevTools support
- **Motion 12:** Animation — spring physics for countdown, flash, drag feedback (12M+ monthly downloads)

### Expected Features

**Must have (table stakes):**
- Camera access with countdown timer (3-second default)
- 4-photo multi-capture sequence
- Classic 2x6" vertical photostrip layout
- Basic filters (B&W, sepia, vintage, original)
- PNG/JPG download
- Mobile responsive (50%+ users on phones)
- Preview before final (retake capability)
- No login required

**Should have (competitive):**
- Virtual ring light (key differentiator)
- Pinterest-aesthetic UI (visual differentiation)
- Custom text overlays for event personalization
- Multiple strip layouts (4x6", 4x4")
- Drag-and-drop stickers

**Defer (v2+):**
- Background removal/replacement (requires ML)
- Beauty/skin smoothing (requires ML)
- Offline capability (PWA complexity)
- Event templates/branding system
- Animated GIF export

**Anti-features (do not build):**
- Mandatory account creation (conversion killer)
- Social media direct posting (API maintenance burden, privacy concerns)
- Video/360 capture (different product entirely)
- Backend/gallery hosting (cost, privacy implications)

### Architecture Approach

The architecture follows a three-stage pipeline: Capture Stage, Editor Stage, and Export Service. Each stage is decoupled and communicates through a central state manager (Zustand). The canvas uses a layered composition model (background layer, photo slots layer, decorations layer) enabling independent manipulation. All processing is client-side only, which enables static export deployment and zero server costs.

**Major components:**
1. **WebcamCapture + FilterPipeline** — access camera, apply CSS/WebGL filters for virtual ring light
2. **CountdownController** — manage capture timing with self-correcting timer pattern
3. **CompositionCanvas (Fabric.js)** — layered canvas for photostrip assembly
4. **ToolboxPanel** — UI for backgrounds, stickers, layouts, filters
5. **HistoryManager** — undo/redo via immutable state snapshots (not canvas data)
6. **ExportService** — render to PNG/JPG/PDF with proper DPI scaling

### Critical Pitfalls

1. **Camera permission handling gaps** — Handle ALL `getUserMedia` error types (NotAllowedError, NotFoundError, NotReadableError, OverconstrainedError); design UI states for each scenario; test denial flow explicitly
2. **iOS Safari video element quirks** — MUST use `playsinline`, `autoplay`, and `muted` attributes; test on real iOS devices in Safari (not Chrome iOS)
3. **Memory leaks from camera streams** — Always stop MediaStream tracks in useEffect cleanup; verify camera LED turns off when navigating away
4. **Canvas tainted by cross-origin images** — Host assets on same origin OR use CORS headers; set `crossOrigin="anonymous"` BEFORE setting `src`
5. **Next.js SSR hydration errors** — Use `dynamic()` import with `{ ssr: false }` for all camera/canvas components

## Implications for Roadmap

Based on research, suggested phase structure:

### Phase 1: Capture Foundation
**Rationale:** Camera access is the foundation—everything else is blocked without it. Must handle permissions, iOS quirks, and cleanup patterns from day one.
**Delivers:** Working camera with countdown, 4-photo capture sequence, basic state management
**Addresses:** Camera capture with countdown, multi-photo capture, preview/retake (table stakes)
**Avoids:** Permission handling gaps, iOS Safari quirks, memory leaks, hydration errors

### Phase 2: Virtual Ring Light
**Rationale:** Key differentiator that affects both capture AND editing stages. Better to implement early so all downstream features work with enhanced photos.
**Delivers:** Real-time brightness/contrast/warmth adjustment on webcam feed
**Uses:** CSS filters for preview, glfx.js for more control if needed
**Avoids:** willReadFrequently trap (use CSS/WebGL, not pixel manipulation), over-stacking CSS filters

### Phase 3: Photostrip Editor
**Rationale:** Depends on captured photos from Phase 1. Fabric.js canvas with layered composition, layout system, backgrounds, stickers, text.
**Delivers:** Complete photostrip customization experience with drag-drop stickers, text overlays, background selection, undo/redo
**Implements:** CompositionCanvas, ToolboxPanel, HistoryManager
**Avoids:** Canvas tainted by CORS (host assets properly), touch events broken (use Fabric.js touch handling), storing canvas data in history (store state objects)

### Phase 4: Export and Polish
**Rationale:** Export is always the final step—needs completed composition. Also includes UI polish and Pinterest aesthetic refinement.
**Delivers:** PNG/JPG download, PDF export at print quality, size presets (2x6", 4x6", 4x4")
**Uses:** html-to-image with scale:3 for high DPI, jsPDF for PDF, toBlob() not toDataURL()
**Avoids:** Blurry export (use scale option), memory spikes (use Blob not base64), blocking export (show progress)

### Phase 5: Mobile and Refinement
**Rationale:** Mobile-specific polish after core features work. Touch drag-drop testing, responsive layouts, performance on lower-end devices.
**Delivers:** Fully responsive mobile experience, touch-optimized interactions, performance optimization
**Addresses:** Mobile responsive (table stakes), touch events for stickers

### Phase Ordering Rationale

- **Capture before everything:** Camera access is literally required before any photo features work
- **Virtual ring light early:** It affects captured photo quality, so editor features should work with enhanced photos
- **Editor before export:** You need a composed photostrip before you can export it
- **Export before mobile polish:** Core functionality should work before optimizing for edge cases
- **Layered architecture enables parallel work:** Once Phase 1 is done, state management patterns are established

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (Virtual Ring Light):** May need API research on glfx.js vs CSS filter limits; test performance on target devices
- **Phase 3 (Stickers/Drag-drop):** Fabric.js touch event handling needs testing on actual mobile devices

Phases with standard patterns (skip research-phase):
- **Phase 1 (Camera Capture):** Well-documented with react-webcam; pitfalls are known and documented
- **Phase 4 (Export):** jsPDF and html-to-image have extensive documentation and examples

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | All libraries have official docs, high npm downloads, active maintenance |
| Features | HIGH | Cross-referenced 5+ photobooth products; clear industry patterns |
| Architecture | HIGH | Layered canvas pattern well-documented; Next.js client-only is standard |
| Pitfalls | HIGH | MDN docs, library issue trackers, and multiple blog posts confirm pitfalls |

**Overall confidence:** HIGH

### Gaps to Address

- **glfx.js vs CSS filters:** Need to test on target devices to determine if CSS filters are sufficient for virtual ring light or if WebGL is required
- **Fabric.js vs Konva.js conflict:** STACK.md recommends Fabric.js; ARCHITECTURE.md mentions react-konva. Recommendation: Use Fabric.js per STACK.md rationale (built-in filters, text editing) but this needs validation during Phase 3 planning
- **Asset hosting strategy:** Need to decide on sticker/background asset hosting before Phase 3 to avoid CORS issues

## Sources

### Primary (HIGH confidence)
- [Next.js 15.5 Release Notes](https://nextjs.org/blog/next-15-5)
- [Tailwind CSS v4.0 Announcement](https://tailwindcss.com/blog/tailwindcss-v4)
- [Fabric.js v6 Documentation](https://fabricjs.com/docs/old-docs/upgrade-guide/)
- [MDN getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [MDN CORS enabled images](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image)
- [react-webcam npm](https://www.npmjs.com/package/react-webcam) — 307K weekly downloads
- [jsPDF GitHub](https://github.com/parallax/jsPDF) — 4.9M weekly downloads

### Secondary (MEDIUM confidence)
- [Simple Booth - Photo Booth Trends 2025](https://www.simplebooth.com/blog/photo-booth-trends-2025/)
- [Fabric.js vs Konva.js Comparison](https://dev.to/lico/react-comparison-of-js-canvas-libraries-konvajs-vs-fabricjs-1dan)
- [Common getUserMedia() Errors](https://blog.addpipe.com/common-getusermedia-errors/)
- [Canvas willReadFrequently](https://www.schiener.io/2024-08-02/canvas-willreadfrequently)

### Tertiary (LOW confidence)
- [Eleken Photobooth Design Case Study](https://www.eleken.co/cases/photobooth-supply) — UX insights, single source

---
*Research completed: 2026-01-19*
*Ready for roadmap: yes*
