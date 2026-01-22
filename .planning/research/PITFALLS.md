# Domain Pitfalls

**Domain:** Web-based photobooth with webcam capture, real-time effects, and photostrip generation
**Researched:** 2026-01-19 (v1.0), 2026-01-22 (v1.1 additions)
**Confidence:** HIGH (multiple authoritative sources cross-referenced)

---

## Critical Pitfalls

Mistakes that cause rewrites, major user experience failures, or architectural dead-ends.

---

### Pitfall 1: Camera Permission Handling Gaps

**What goes wrong:** The app fails silently or crashes when users deny camera permissions, when the camera is in use by another app, or when no camera exists. Developers often only test the "happy path" where permissions are granted.

**Why it happens:** The `getUserMedia()` API throws different errors across browsers for the same root cause. For example, if no camera is plugged in, Chrome and Firefox throw `NotFoundError`, but Safari throws `OverconstrainedError`.

**Consequences:**
- Black screen with no feedback to user
- App appears broken on first use
- Users abandon the app before getting started
- Mobile users (especially iOS) see repeated permission prompts

**Warning signs:**
- Only testing on your development machine with camera always available
- No error UI states designed
- catch blocks that just `console.log(error)`

**Prevention:**
1. Handle ALL `getUserMedia` error types explicitly:
   - `NotAllowedError`: User denied permission
   - `NotFoundError`: No camera device
   - `NotReadableError`: Camera in use by another app (common on Windows)
   - `OverconstrainedError`: Requested resolution/framerate not supported
   - `TypeError`: Empty or invalid constraints object
2. Design explicit UI states for each error scenario
3. Test on multiple browsers and with camera disabled/in-use
4. On iOS Safari, use `playsinline`, `autoplay`, and `muted` attributes on video element

**Phase to address:** Phase 1 (Camera Capture) - Must be foundational

**Sources:**
- [Common getUserMedia() Errors](https://blog.addpipe.com/common-getusermedia-errors/)
- [MDN getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

---

### Pitfall 2: iOS Safari Video Element Quirks

**What goes wrong:** Camera feed doesn't display on iOS Safari despite permissions being granted. Video appears to load but shows nothing, or user gets repeated permission prompts when navigating between pages.

**Why it happens:** iOS Safari requires specific HTML attributes that other browsers don't need. The video element MUST have `playsinline` attribute, and often needs `autoplay` and `muted`. Without `playsinline`, iOS tries to play video in fullscreen mode.

**Consequences:**
- Complete failure on iPhone/iPad (a significant user segment)
- Users think the app is broken
- Loss of mobile users entirely

**Warning signs:**
- Testing only on desktop browsers
- Testing iOS only in Chrome (which doesn't support getUserMedia on iOS)
- Video element missing `playsinline` attribute

**Prevention:**
```jsx
<video
  ref={videoRef}
  autoPlay={true}
  playsInline={true}  // CRITICAL for iOS
  muted={true}
/>
```

1. Always include `playsInline` (React) or `playsinline` (HTML) attribute
2. Test on actual iOS devices (Safari only - other browsers use Safari's engine anyway)
3. Note: getUserMedia only works in Safari on iOS, not Chrome/Firefox iOS
4. Ensure HTTPS - getUserMedia requires secure context

**Phase to address:** Phase 1 (Camera Capture) - Test early on real devices

**Sources:**
- [iOS 11 Safari Needs Additional Properties](https://github.com/webrtc/samples/issues/929)
- [Apple Developer Forums - getUserMedia on iOS](https://developer.apple.com/forums/thread/92713)

---

### Pitfall 3: Mirror/Flip Confusion

**What goes wrong:** Preview shows mirrored image (like a mirror), but captured photo is un-mirrored (like a camera). Users see themselves "wrong" in preview, or captured photos show text backwards.

**Why it happens:** Users expect a "mirror" experience when seeing themselves (like bathroom mirror), but camera capture is naturally un-mirrored. Developers mirror the preview with CSS but forget to un-mirror during capture, or vice versa.

**Consequences:**
- Users look "off" to themselves during preview
- Text in photos appears backwards
- Confusion about which way to move when framing shot
- Different behavior with front vs back camera (mobile)

**Warning signs:**
- Only using CSS transform to mirror without considering capture
- Not testing with text visible in frame
- Not handling front/back camera differently on mobile

**Prevention:**
1. Mirror the PREVIEW with CSS: `transform: scaleX(-1)`
2. Capture the ORIGINAL un-mirrored frame to canvas
3. OR if you want mirrored capture, also transform canvas context:
   ```javascript
   ctx.translate(width, 0);
   ctx.scale(-1, 1);
   ctx.drawImage(video, 0, 0);
   ```
4. Be consistent: decide on mirrored vs un-mirrored output and document it
5. Consider user preference toggle for this

**Phase to address:** Phase 1 (Camera Capture) - Decide upfront and implement consistently

**Sources:**
- [webrtcHacks - Mirror and Frame Rates](https://webrtchacks.com/mirror-framerate/)
- [Flipping image with getUserMedia](https://christianheilmann.com/2013/07/19/flipping-the-image-when-accessing-the-laptop-camera-with-getusermedia/)

---

### Pitfall 4: Canvas Tainted by Cross-Origin Images

**What goes wrong:** When adding stickers, backgrounds, or overlays from external sources, the canvas becomes "tainted" and `toDataURL()` / `toBlob()` throw security errors. Users complete their photostrip but can't download it.

**Why it happens:** Browser security prevents reading pixel data from canvas if ANY cross-origin image was drawn to it without proper CORS headers. Even one sticker from a CDN without CORS breaks everything.

**Consequences:**
- Complete export failure after user has done all the work
- "Tainted canvases may not be exported" error
- No way to recover - must reload and start over

**Warning signs:**
- Loading images from external domains/CDNs
- Not setting `crossOrigin` attribute on images
- Works in development (same origin) but fails in production

**Prevention:**
1. Host all assets (stickers, backgrounds, overlays) on same origin OR
2. Ensure CDN serves proper CORS headers: `Access-Control-Allow-Origin: *`
3. Set `crossOrigin="anonymous"` on all `<img>` elements BEFORE setting `src`:
   ```javascript
   const img = new Image();
   img.crossOrigin = 'anonymous';  // MUST be before src
   img.src = 'https://cdn.example.com/sticker.png';
   ```
4. Important: attribute order matters! `crossOrigin` must come before `src`
5. For Chrome caching issues, add cache-busting query param if CORS was added later

**Phase to address:** Phase 3 (Customization) - When adding external assets

**Sources:**
- [MDN - CORS enabled image](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image)
- [Konva - Tainted Canvas](https://konvajs.org/docs/posts/Tainted_Canvas.html)
- [Dealing with image CORS error in Chrome](https://www.hacksoft.io/blog/handle-images-cors-error-in-chrome)

---

### Pitfall 5: Next.js SSR Hydration Errors with Browser APIs

**What goes wrong:** Using `navigator.mediaDevices`, `window`, or `document` in components causes hydration mismatch errors. The server renders one thing, client renders another, React throws cryptic errors.

**Why it happens:** Next.js pre-renders pages on server where browser APIs don't exist. If component behavior differs based on `typeof window !== 'undefined'` checks, server and client HTML won't match.

**Consequences:**
- Hydration error crashes or warnings in console
- Component renders twice (flicker)
- Development confusion about what's happening

**Warning signs:**
- Using camera-related code in regular components
- Checking `typeof window` to conditionally render
- Console errors about hydration mismatch

**Prevention:**
1. Use `dynamic` import with `ssr: false` for camera components:
   ```javascript
   import dynamic from 'next/dynamic'

   const CameraComponent = dynamic(
     () => import('../components/Camera'),
     { ssr: false }
   )
   ```
2. Keep ALL camera/canvas/browser-API code in client-only components
3. Use `useEffect` for any browser API access
4. Consider wrapping entire photobooth experience in a client-only boundary

**Phase to address:** Phase 1 (Project Setup + Camera) - Architectural decision

**Sources:**
- [Next.js - Hydration Error](https://nextjs.org/docs/messages/react-hydration-error)
- [How to Solve Hydration Errors in Next.js](https://dev.to/georgemeka/hydration-error-4n0k)

---

### Pitfall 6: Memory Leaks from Camera Streams

**What goes wrong:** Camera stream not properly stopped when component unmounts or user navigates away. Memory accumulates, browser slows, eventually crashes (especially on mobile).

**Why it happens:** MediaStream tracks stay active even when video element is removed from DOM. React components that acquire camera don't clean up in useEffect return.

**Consequences:**
- Memory usage grows over time
- Camera LED stays on after leaving page
- Browser becomes unresponsive
- Safari on iOS can crash after extended use

**Warning signs:**
- Camera indicator light stays on after navigating away
- Memory usage in DevTools keeps climbing
- No cleanup function in useEffect that acquires camera

**Prevention:**
```javascript
useEffect(() => {
  let stream;

  async function startCamera() {
    stream = await navigator.mediaDevices.getUserMedia({ video: true });
    videoRef.current.srcObject = stream;
  }

  startCamera();

  return () => {
    // CRITICAL: Stop all tracks
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
  };
}, []);
```

1. Always stop MediaStream tracks in cleanup
2. Test by navigating away and checking camera light turns off
3. Monitor memory in DevTools during extended sessions
4. Consider using `isActive` pattern to pause without unmounting

**Phase to address:** Phase 1 (Camera Capture) - Core implementation pattern

**Sources:**
- [Memory leak when switching cameras](https://github.com/pmndrs/react-postprocessing/issues/270)
- [Understanding Memory Leaks in React](https://medium.com/@90mandalchandan/understanding-and-managing-memory-leaks-in-react-applications-bcfcc353e7a5)

---

## Moderate Pitfalls

Mistakes that cause delays, technical debt, or degraded user experience.

---

### Pitfall 7: Canvas Performance with `willReadFrequently`

**What goes wrong:** Real-time filters become laggy. Chrome suggests adding `willReadFrequently: true`, but this makes drawing operations 35ms+ slower.

**Why it happens:** Canvas operations can be GPU or CPU accelerated. Frequent `getImageData()` calls (needed for pixel manipulation) trigger Chrome to suggest CPU mode, but CPU mode is much slower for drawing.

**Consequences:**
- Choppy real-time video effects
- High CPU usage
- Laggy frame rates on lower-end devices

**Warning signs:**
- Console warning about `willReadFrequently`
- Frame drops during live preview with filters
- Filters work but feel sluggish

**Prevention:**
1. For real-time video effects, use WebGL/shaders instead of pixel manipulation
2. If using CSS filters, apply to video element directly (GPU accelerated)
3. Only use canvas pixel manipulation for final export, not preview
4. Consider OffscreenCanvas or Web Workers for heavy processing
5. Test on lower-end devices early

**Phase to address:** Phase 2 (Virtual Ring Light / Filters) - Architecture decision

**Sources:**
- [Canvas willReadFrequently Attribute](https://www.schiener.io/2024-08-02/canvas-willreadfrequently)
- [MDN - Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

---

### Pitfall 8: PDF/Image Export Quality Loss

**What goes wrong:** Exported images or PDFs look blurry, pixelated, or lower quality than expected. Users screenshot instead of using download feature.

**Why it happens:**
- Default html2canvas produces 96 DPI images
- jsPDF defaults to 72 DPI
- `toDataURL()` can lose quality with JPEG compression
- Browser zoom level affects canvas rendering

**Consequences:**
- Photostrips look unprofessional when printed
- Users complain about quality
- Brand perception suffers

**Warning signs:**
- Not setting explicit scale/DPI options
- Using `toDataURL('image/jpeg')` without quality parameter
- Testing only at 100% browser zoom

**Prevention:**
1. Use `scale: 3` option in html2canvas for higher DPI
2. Use `toBlob()` instead of `toDataURL()` for better memory handling
3. For JPEG, always specify quality: `canvas.toDataURL('image/jpeg', 0.95)`
4. For PNG (lossless), no quality parameter needed
5. Test at different browser zoom levels
6. For print-quality photostrips, work at 2x or 3x resolution and scale down

```javascript
html2canvas(element, {
  scale: 3,  // 3x resolution
  useCORS: true
}).then(canvas => {
  canvas.toBlob(blob => {
    // Use blob for download
  }, 'image/png');
});
```

**Phase to address:** Phase 4 (Export) - Test with actual printing

**Sources:**
- [jsPDF - Low resolution issues](https://github.com/parallax/jsPDF/issues/674)
- [html2canvas - Scale options](https://github.com/niklasvh/html2canvas/pull/1087)

---

### Pitfall 9: Touch Events vs Mouse Events on Mobile

**What goes wrong:** Drag-and-drop stickers work on desktop but fail on mobile. Touch events don't register, or they conflict with scrolling.

**Why it happens:** HTML Drag and Drop API doesn't work reliably on touch devices. Mouse events (`mousedown`, `mousemove`) don't fire from touch. Different handling needed for pointer events.

**Consequences:**
- Sticker placement broken on mobile
- Frustrating UX on tablets (key photobooth use case)
- Users can't customize on mobile

**Warning signs:**
- Only testing drag features with mouse
- Using HTML5 drag and drop API
- Not handling `touchstart`/`touchmove`/`touchend`

**Prevention:**
1. Use Pointer Events API for unified mouse/touch handling
2. Or use a library like Konva.js, dnd-kit, or interact.js that handles both
3. Test on actual touch devices (not just Chrome DevTools simulation)
4. Prevent default on touch events to avoid scroll interference:
   ```javascript
   element.addEventListener('touchmove', (e) => {
     e.preventDefault();
     // handle drag
   }, { passive: false });
   ```

**Phase to address:** Phase 3 (Stickers/Customization) - Core feature

**Sources:**
- [React-Konva Stickers Tutorial](https://blog.theodo.com/2020/11/react-konva-stickers/)
- [Konva - Mobile Touch Events](https://konvajs.org/docs/events/Mobile_Events.html)
- [Touch-friendly Drag and Drop](https://mobiforge.com/design-development/touch-friendly-drag-and-drop)

---

### Pitfall 10: Countdown Timer Drift

**What goes wrong:** Countdown timer (3...2...1...) drifts, especially when browser tab is in background. Timer says "1" but photo is taken late. Animation and capture desync.

**Why it happens:** `setInterval` and `setTimeout` are minimum guarantees, not exact. They're throttled in background tabs. JavaScript's single-threaded nature means delays accumulate.

**Consequences:**
- Photo capture timing feels "off"
- Countdown animation doesn't match actual capture
- Users aren't ready when photo is taken

**Warning signs:**
- Using raw `setInterval(fn, 1000)` for countdown
- Timer feels inconsistent
- Background tab causes issues

**Prevention:**
1. Use self-correcting timer pattern:
   ```javascript
   function accurateTimer(callback, interval) {
     let expected = Date.now() + interval;

     function step() {
       const drift = Date.now() - expected;
       callback();
       expected += interval;
       setTimeout(step, Math.max(0, interval - drift));
     }

     setTimeout(step, interval);
   }
   ```
2. Use `performance.now()` for measuring actual elapsed time
3. Sync capture to actual time, not timer ticks
4. Consider visual countdown separate from capture timing

**Phase to address:** Phase 1 (Photo Capture Sequence)

**Sources:**
- [Creating Accurate Timers in JavaScript](https://www.sitepoint.com/creating-accurate-timers-in-javascript/)
- [Why JavaScript Timer is Unreliable](https://abhi9bakshi.medium.com/why-javascript-timer-is-unreliable-and-how-can-you-fix-it-9ff5e6d34ee0)

---

## Minor Pitfalls

Mistakes that cause annoyance but are relatively easy to fix.

---

### Pitfall 11: EXIF Orientation Ignored

**What goes wrong:** Photos uploaded from mobile devices appear rotated 90 degrees. Image looks correct in file browser but wrong when rendered.

**Why it happens:** Mobile cameras store rotation in EXIF metadata rather than rotating actual pixels. Some contexts respect EXIF, others don't.

**Consequences:**
- Sideways photos in photostrip
- User confusion
- Need to manually rotate

**Prevention:**
1. For webcam capture (your primary use case): Not an issue - captured frames don't have EXIF
2. If allowing photo UPLOADS (future feature):
   - Use library like exif-js to read orientation
   - Rotate on canvas before use
   - Or use CSS: `image-orientation: from-image`

**Phase to address:** Future (if adding photo upload feature)

**Sources:**
- [EXIF Data and Image Orientation](https://support.higherlogic.com/hc/en-us/articles/360032696052-EXIF-Data-and-Image-Orientation)
- [Handle image rotation on mobile](https://medium.com/wassa/handle-image-rotation-on-mobile-266b7bd5a1e6)

---

### Pitfall 12: Over-Using CSS Filters on Video

**What goes wrong:** Stacking multiple CSS filters causes janky video playback. Smooth preview becomes choppy.

**Why it happens:** While CSS filters are GPU-accelerated for static images, applying many to live video can overwhelm rendering pipeline on lower-end devices.

**Consequences:**
- Choppy live preview
- High GPU/CPU usage
- Battery drain on mobile

**Prevention:**
1. Limit to 2-3 combined CSS filters for live preview
2. For complex effects, use WebGL shaders
3. Apply full filter stack only to captured stills, not live video
4. Test on older/lower-end devices
5. Consider "light mode" with reduced effects

**Phase to address:** Phase 2 (Filters/Effects)

**Sources:**
- [Web Image Effects Performance Showdown](https://www.smashingmagazine.com/2016/05/web-image-effects-performance-showdown/)

---

### Pitfall 13: Large Base64 Strings from toDataURL

**What goes wrong:** Using `toDataURL()` for high-resolution images creates massive strings that slow down or crash the browser. Memory spikes.

**Why it happens:** Base64 encoding is ~33% larger than binary. A 4K image as base64 can be 15MB+ as a string. Multiple captured photos compound the problem.

**Consequences:**
- Browser memory spikes
- Slow performance when handling multiple photos
- Potential crashes on mobile

**Prevention:**
1. Use `toBlob()` instead of `toDataURL()` for storing/downloading
2. Create Object URLs: `URL.createObjectURL(blob)`
3. Revoke Object URLs when done: `URL.revokeObjectURL(url)`
4. Don't store base64 strings in React state if avoidable
5. Capture at reasonable resolution (1280x720 is usually sufficient)

**Phase to address:** Phase 1 (Photo Capture) + Phase 4 (Export)

**Sources:**
- [MDN - toBlob()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)

---

## v1.1 Feature Pitfalls

Specific pitfalls for v1.1 polish features: CSS filters, star animation, Konva export, z-index, and sticker assets.

**Added:** 2026-01-22

---

### Pitfall 14: CSS Filter Order Matters (v1.1)

**What goes wrong:** Adding a new filter to an existing chain produces unexpected color results. For example, adding `grayscale()` after `sepia()` results in completely gray output instead of a toned monochrome effect.

**Why it happens:** CSS filters are applied sequentially from left to right. Each filter operates on the output of the previous one, not the original image.

**Current code example from `filter-utils.ts`:**
```typescript
// Filter order matters (per MDN): brightness -> sepia -> saturate -> hue-rotate
filters.push(`brightness(${brightnessPercent}%)`);
if (settings.warmth > 0) {
  filters.push(`sepia(${sepiaPercent}%)`);
  filters.push(`saturate(${saturatePercent}%)`);
  filters.push(`hue-rotate(${hueShift}deg)`);
}
```

**Warning signs:**
- New filter produces gray/washed-out output unexpectedly
- Color tones look different between preview and export
- Warmth/coolness adjustments stop working after adding filters

**Prevention:**
1. Document the canonical filter order for this app: `brightness -> contrast -> sepia -> saturate -> hue-rotate -> grayscale -> blur`
2. When adding new filters, insert them at the correct position in the chain, not just appended
3. Create a test matrix with before/after screenshots for each filter combination
4. Test both CSS preview and canvas export paths (they can behave differently in edge cases)

**Phase recommendation:** Address in Filter Enhancement phase. Create a filter ordering utility function.

**Sources:**
- [MDN: CSS filter](https://developer.mozilla.org/en-US/docs/Web/CSS/filter)
- [CSS-Tricks: Filter](https://css-tricks.com/almanac/properties/f/filter/)

---

### Pitfall 15: CSS Filter Performance with Many Filters (v1.1)

**What goes wrong:** Stacking 5+ filters causes visible lag during filter preview transitions, especially on mobile devices. Blur filters are the worst offenders.

**Why it happens:** Most filters run on GPU, but blur and drop-shadow require multiple rendering passes. Complex filter chains force the browser to recalculate and repaint on every frame.

**Warning signs:**
- Preview transitions feel choppy (below 60fps)
- Mobile devices get warm during filter browsing
- Scrolling becomes janky when filter preview is visible

**Prevention:**
1. Limit filter chain to 4-5 operations maximum
2. Avoid `blur()` in the main filter chain; use it sparingly for effects
3. Apply `will-change: filter` only during active transitions, remove after
4. For filter carousel, use static pre-rendered thumbnails instead of live CSS filters
5. Consider `contain: strict` on the preview container to limit repaint scope

**Detection code:**
```typescript
// Monitor filter performance
const start = performance.now();
element.style.filter = newFilterString;
requestAnimationFrame(() => {
  const duration = performance.now() - start;
  if (duration > 16) console.warn('Filter application took', duration, 'ms');
});
```

**Phase recommendation:** Monitor during Filter Enhancement phase. Add performance budget tests.

**Sources:**
- [web.dev: Understanding CSS filter effects](https://web.dev/articles/understanding-css)

---

### Pitfall 16: Star Animation Performance Issues (v1.1)

**What goes wrong:** Converting the static star background to an animated starfield causes dropped frames and high CPU usage.

**Why it happens:** The current implementation uses CSS `box-shadow` with 350 stars. Animating box-shadow is expensive because it triggers paint on every frame rather than running on the compositor.

**Current implementation in `star-background.tsx`:**
```typescript
// 350 total stars across 3 layers using box-shadow
const starLayers = useMemo(() => ({
  small: generateStarShadow(200, 2000, 2000, 12345),
  medium: generateStarShadow(100, 2000, 2000, 67890),
  large: generateStarShadow(50, 2000, 2000, 11111, 'oklch(0.95 0.05 200 / 0.8)'),
}), []);
```

**Warning signs:**
- CPU usage spikes to 30%+ when animation starts
- Fans spin up on laptops
- Other UI interactions become sluggish
- Animation stutters on page scroll

**Prevention:**
1. **Do not animate box-shadow directly.** Instead:
   - Use `transform: translate()` to move the entire star layer (compositor-friendly)
   - Or use Canvas API for particle-based animation
2. For CSS approach, create a pseudo-element with the stars and animate its `transform` property only
3. Use `will-change: transform` on animated layers
4. Limit animation to 30fps instead of 60fps for subtle effects
5. Consider using CSS `@keyframes` with `transform` only:

```css
@keyframes drift {
  from { transform: translate(0, 0); }
  to { transform: translate(-50px, -20px); }
}
.star-layer {
  animation: drift 60s linear infinite;
}
```

**Phase recommendation:** If adding animation, use transform-only approach. Test on low-end mobile before shipping.

**Sources:**
- [Tobias Ahlin: How to animate box-shadow with silky smooth performance](https://tobiasahlin.com/blog/how-to-animate-box-shadow/)
- [CSS-Tricks: Animate box-shadow with silky smooth performance](https://css-tricks.com/animate-box-shadow-silky-smooth-performance/)

---

### Pitfall 17: Star Animation Battery Drain on Mobile (v1.1)

**What goes wrong:** Animated starfield drains mobile battery quickly, even when the user isn't actively looking at the screen.

**Why it happens:** `requestAnimationFrame` and CSS animations continue running even when the tab is in foreground but the device screen is off, or when the animation is scrolled out of view.

**Warning signs:**
- Users report battery drain
- Mobile devices get warm in pocket after using app
- Background tabs still consuming CPU

**Prevention:**
1. Use `requestAnimationFrame` which auto-pauses when tab is backgrounded
2. Add Intersection Observer to pause when starfield is not visible:

```typescript
useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => setIsVisible(entry.isIntersecting),
    { threshold: 0 }
  );
  if (containerRef.current) observer.observe(containerRef.current);
  return () => observer.disconnect();
}, []);

// Only animate when visible
useEffect(() => {
  if (!isVisible) return;
  const animate = () => { /* ... */ };
  const id = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(id);
}, [isVisible]);
```

3. Add Page Visibility API check:
```typescript
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseAnimation();
  else resumeAnimation();
});
```

4. Respect `prefers-reduced-motion` media query:
```typescript
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersReducedMotion) return; // Skip animation entirely
```

**Phase recommendation:** If adding canvas animation, implement visibility-based pausing from the start.

**Sources:**
- [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [MDN: Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

---

### Pitfall 18: Konva Selection Handles in Export (v1.1 - KNOWN BUG)

**What goes wrong:** When exporting the photostrip with stickers, the blue selection handles and rotation anchor from Konva's Transformer appear in the final image.

**Root cause:** The current `export-modal.tsx` calls `stickerCanvasRef.current.toDataURL()` directly, which captures the entire stage including the visible Transformer component.

**Current problematic code:**
```typescript
// In export-modal.tsx, line 127-128
if (stickerCanvasRef?.current) {
  const stickerDataUrl = stickerCanvasRef.current.toDataURL({ pixelRatio: 3 });
  // ...
}
```

The `StickerCanvas` component renders the Transformer when a sticker is selected:
```typescript
// In draggable-sticker.tsx, line 100-115
{isSelected && (
  <Transformer
    ref={transformerRef}
    enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
    rotateEnabled={true}
    keepRatio={true}
  />
)}
```

**Prevention strategies (choose one):**

**Option A: Deselect before export**
```typescript
// In export-modal.tsx handleDownload()
const handleDownload = async () => {
  // Clear selection before export
  onDeselectAll?.(); // Need to pass this callback from parent

  // Wait for React to re-render without Transformer
  await new Promise(resolve => setTimeout(resolve, 50));

  const stickerDataUrl = stickerCanvasRef.current?.toDataURL({ pixelRatio: 3 });
  // ... rest of export
};
```

**Option B: Hide Transformer programmatically (RECOMMENDED)**
```typescript
// In sticker-canvas.tsx, modify toDataURL method
toDataURL: (options?: { pixelRatio?: number }) => {
  const stage = stageRef.current;
  if (!stage) return null;

  // Find and hide all Transformers
  const transformers = stage.find('Transformer');
  transformers.forEach(t => t.visible(false));

  const dataUrl = stage.toDataURL(options);

  // Restore Transformer visibility
  transformers.forEach(t => t.visible(true));

  return dataUrl;
},
```

**Option C: Use Layer filtering**
```typescript
// Export only the sticker layer, not the transformer layer
// Requires restructuring to put Transformer on separate layer
```

**Recommended approach:** Option B - hide Transformer in the `toDataURL` method. This encapsulates the fix in one place and doesn't require UI state changes.

**Phase recommendation:** Fix this in the Export Bug Fix phase before any new features.

**Sources:**
- [Konva: Basic Transformer Demo](https://konvajs.org/docs/select_and_transform/Basic_demo.html)
- [Konva: Canvas Export](https://konvajs.org/docs/react/Canvas_Export.html)

---

### Pitfall 19: Konva Export Image Quality Loss (v1.1)

**What goes wrong:** Exported images look blurry or pixelated compared to the preview, especially stickers.

**Why it happens:**
1. `pixelRatio` too low for high-DPI displays
2. Sticker canvas size doesn't match export canvas size
3. SVG stickers rasterized at preview resolution, then upscaled

**Current implementation:**
```typescript
// Export at 3x preview size (350px -> 1050px, but export canvas is 1200px)
const stickerDataUrl = stickerCanvasRef.current.toDataURL({ pixelRatio: 3 });

// Then drawn to fit 1200px export canvas
ctx.drawImage(stickerImg, 0, 0, canvas.width, canvas.height);
```

**Warning signs:**
- Stickers look soft/blurry in exported image
- Fine details in stickers are lost
- Different quality between desktop and mobile exports

**Prevention:**
1. Calculate pixelRatio based on actual export dimensions:
```typescript
const EXPORT_WIDTH = 1200;
const PREVIEW_WIDTH = 350;
const pixelRatio = EXPORT_WIDTH / PREVIEW_WIDTH; // ~3.43
```

2. Use `toDataURL({ pixelRatio })` with calculated ratio
3. For SVG stickers, consider re-rendering at export time rather than scaling raster
4. Test exports on high-DPI mobile devices (3x, 4x screens)

**Phase recommendation:** Address alongside Transformer fix in Export Bug Fix phase.

---

### Pitfall 20: Z-Index Stacking Context Issues (v1.1)

**What goes wrong:** New UI elements (modals, tooltips, dropdown menus) appear behind the photostrip preview or sticker canvas instead of on top.

**Why it happens:** CSS properties like `transform`, `opacity < 1`, `filter`, and `backdrop-filter` create new stacking contexts. Elements inside a stacking context cannot escape above elements in a sibling stacking context, regardless of z-index value.

**Current code creating stacking contexts:**
```tsx
// In editor/page.tsx - backdrop-filter creates stacking context
<div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">

// Modals use z-50 but may still layer incorrectly
<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
```

**Warning signs:**
- Modal backdrop appears but content is hidden
- Dropdown menus clip at container boundaries
- Tooltips render behind other elements
- z-index values keep escalating (z-9999)

**Prevention:**
1. **Use `isolation: isolate`** on containers that need their own stacking context without side effects:
```css
.preview-container {
  isolation: isolate;
}
```

2. Keep modals and overlays at the root level, not nested inside transformed containers:
```tsx
// Good: Modal portal renders at body level
createPortal(<Modal />, document.body)

// Bad: Modal nested inside transformed container
<div style={{ transform: 'scale(1)' }}>
  <Modal /> {/* Will be trapped in stacking context */}
</div>
```

3. Establish z-index scale in design system:
```css
:root {
  --z-base: 0;
  --z-dropdown: 100;
  --z-sticky: 200;
  --z-modal-backdrop: 300;
  --z-modal: 400;
  --z-toast: 500;
}
```

4. Document which components create stacking contexts (search for: transform, filter, opacity, backdrop-filter, will-change)

**Phase recommendation:** Audit z-index usage before adding any new overlay components.

**Sources:**
- [Josh W. Comeau: What The Heck, z-index??](https://www.joshwcomeau.com/css/stacking-contexts/)
- [Philip Walton: What No One Told You About Z-Index](https://philipwalton.com/articles/what-no-one-told-you-about-z-index/)
- [web.dev: Z-index and stacking contexts](https://web.dev/learn/css/z-index)

---

### Pitfall 21: Sticker Asset Bundle Size Bloat (v1.1)

**What goes wrong:** Adding 20+ new sticker SVGs significantly increases initial page load time and JavaScript bundle size.

**Why it happens:** If SVGs are imported as React components (via SVGR or similar), each SVG is inlined into the JavaScript bundle. 40 stickers at 5KB each = 200KB added to bundle.

**Current implementation:**
```typescript
// In sticker-assets.ts - SVGs loaded from public/ folder
export const STICKERS: Sticker[] = [
  { id: 'star-eyes', src: '/stickers/star-eyes.svg', /* ... */ },
  // 40+ stickers
];
```

The current approach using `/public/stickers/` paths is good - SVGs are loaded on-demand as images, not bundled. But risks emerge if:
- Someone refactors to use `import StarEyes from './stickers/star-eyes.svg'`
- SVG optimization is skipped
- Large/complex SVGs are added

**Warning signs:**
- Bundle analyzer shows stickers in main chunk
- Initial page load > 3 seconds on 3G
- Sticker picker feels slow to open

**Prevention:**
1. Keep SVGs in `/public/` folder, load as `<img src>` or Konva Image
2. Run SVGO on all new stickers before adding:
```bash
npx svgo --multipass stickers/*.svg
```

3. Set size budget: max 10KB per sticker, max 500KB total sticker folder
4. Add build-time check:
```javascript
// In CI or build script
const stickerSize = getDirectorySize('./public/stickers');
if (stickerSize > 500 * 1024) throw new Error('Sticker folder exceeds 500KB');
```

5. Consider sprite sheets for related sticker sets to reduce HTTP requests

**Phase recommendation:** Establish asset budget before adding new stickers in Sticker Enhancement phase.

**Sources:**
- [LogRocket: How to import SVGs into your Next.js apps](https://blog.logrocket.com/import-svgs-next-js-apps/)
- [FrontendTools: 7 Ways to Optimize SVGs](https://www.frontendtools.tech/blog/optimizing-svgs-web-performance-scalability)

---

### Pitfall 22: Sticker Loading Performance (v1.1)

**What goes wrong:** Sticker picker shows blank squares while images load, or stickers appear slowly one-by-one when picker opens.

**Why it happens:** Each sticker is a separate HTTP request. Browser limits concurrent requests per domain (typically 6). 40 stickers = queueing.

**Warning signs:**
- Visible loading jank when opening sticker picker
- Network waterfall shows sequential sticker loads
- CLS (Cumulative Layout Shift) from images popping in

**Prevention:**
1. Preload visible stickers on page load:
```tsx
// In _app.tsx or layout
STICKERS.slice(0, 12).forEach(s => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = s.src;
  document.head.appendChild(link);
});
```

2. Add explicit dimensions to prevent CLS:
```tsx
<img
  src={sticker.src}
  width={sticker.defaultWidth}
  height={sticker.defaultWidth} // or calculate from aspect
  loading="lazy"
/>
```

3. Implement virtualized list for 40+ stickers (only render visible)
4. Use `loading="lazy"` for below-fold stickers
5. Add skeleton/placeholder while loading:
```tsx
const [loaded, setLoaded] = useState(false);
<div className="relative">
  {!loaded && <div className="skeleton w-12 h-12" />}
  <img
    onLoad={() => setLoaded(true)}
    className={loaded ? '' : 'invisible'}
  />
</div>
```

**Phase recommendation:** Implement preloading and skeleton states in Sticker Enhancement phase.

---

## Phase-Specific Warnings

| Phase | Topic | Likely Pitfall | Mitigation |
|-------|-------|----------------|------------|
| 1 | Camera Setup | Permission handling gaps | Handle all error types, test denial flow |
| 1 | Camera Setup | iOS Safari quirks | Use playsinline, test on real devices |
| 1 | Camera Setup | Memory leaks | Stop tracks in cleanup |
| 1 | Next.js Integration | Hydration errors | Use dynamic import with ssr: false |
| 2 | Real-time Effects | Performance on mobile | Use CSS/WebGL, not canvas pixel ops |
| 2 | Ring Light Effect | willReadFrequently trap | Use overlay/blend modes, not getImageData |
| 3 | Sticker Drag/Drop | Touch events broken | Use Pointer Events or Konva.js |
| 3 | External Assets | CORS/tainted canvas | Host assets or use proper CORS headers |
| 4 | Export Quality | Blurry output | Use scale:3, toBlob, test DPI |
| 4 | PDF Generation | Quality loss | html2canvas scale option |

### v1.1 Phase-Specific Warnings

| Phase Topic | Likely Pitfall | Mitigation |
|-------------|---------------|------------|
| Export bug fix | Transformer still visible in edge cases | Test: select sticker, click export immediately |
| New CSS filters | Filter order breaks warmth adjustment | Insert new filters at documented position |
| Star animation | Battery drain complaints | Default to static, opt-in to animated |
| Z-index layers | New tooltip/dropdown trapped behind preview | Use portal pattern, audit stacking contexts |
| New stickers | Slow picker, bundle bloat | Asset budget + lazy loading + preload first row |

---

## v1.1 Prevention Summary

Quick checklist before implementing v1.1 features:

### Before Adding New CSS Filters
- [ ] Document canonical filter order
- [ ] Test filter order combinations (screenshot matrix)
- [ ] Verify both CSS preview and canvas export produce same result
- [ ] Test performance on mobile (watch for jank)
- [ ] Limit chain to 4-5 filters max

### Before Adding Star Animation
- [ ] Use `transform` only, not box-shadow animation
- [ ] Add Intersection Observer to pause when off-screen
- [ ] Respect `prefers-reduced-motion`
- [ ] Test battery usage on mobile (run for 5 minutes, measure drain)
- [ ] Consider keeping static version as option

### Before Fixing Konva Export Bug
- [ ] Implement Transformer hiding in `toDataURL` method
- [ ] Test with multiple stickers selected
- [ ] Test with no stickers (should not break)
- [ ] Verify pixelRatio calculation matches export dimensions
- [ ] Test on high-DPI devices

### Before Adding Z-Index Layers
- [ ] Audit existing stacking contexts (`transform`, `filter`, `opacity`, `backdrop-filter`)
- [ ] Establish z-index scale in CSS variables
- [ ] Keep modals/overlays at DOM root level
- [ ] Test with all modal combinations open

### Before Adding New Stickers
- [ ] Run SVGO on all new SVGs
- [ ] Verify each SVG < 10KB
- [ ] Verify total stickers folder < 500KB
- [ ] Add skeleton loading states
- [ ] Test sticker picker open time (< 200ms to first paint)

---

## Testing Checklist

Before each phase is complete, verify:

**Phase 1 - Camera:**
- [ ] Camera permission denied shows helpful UI
- [ ] No camera available shows helpful UI
- [ ] Camera in use by another app handled
- [ ] Works on iOS Safari with playsinline
- [ ] Camera stops when navigating away
- [ ] No hydration errors in console

**Phase 2 - Effects:**
- [ ] Filters smooth on 3-year-old phone
- [ ] No dropped frames in preview
- [ ] CPU usage reasonable during effects

**Phase 3 - Customization:**
- [ ] Stickers draggable on touch devices
- [ ] No CORS errors with sticker images
- [ ] Canvas export works after adding stickers

**Phase 4 - Export:**
- [ ] PNG export is crisp at intended print size
- [ ] JPEG has quality setting applied
- [ ] PDF is not blurry
- [ ] Memory doesn't spike during export

---

## Sources

### Camera/Permissions
- [MDN - getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)
- [Common getUserMedia() Errors - AddPipe](https://blog.addpipe.com/common-getusermedia-errors/)
- [Getting Started with getUserMedia in 2025](https://blog.addpipe.com/getusermedia-getting-started/)

### Canvas/Performance
- [MDN - Optimizing Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- [Canvas willReadFrequently](https://www.schiener.io/2024-08-02/canvas-willreadfrequently)
- [Non-blocking image rendering on canvas (2025)](https://calendar.perfplanet.com/2025/non-blocking-image-canvas/)

### CORS/Security
- [MDN - CORS enabled images](https://developer.mozilla.org/en-US/docs/Web/HTML/How_to/CORS_enabled_image)
- [Konva - Tainted Canvas](https://konvajs.org/docs/posts/Tainted_Canvas.html)

### Export/Quality
- [jsPDF - Resolution Issues](https://github.com/parallax/jsPDF/issues/674)
- [html2canvas - Scale Options](https://github.com/niklasvh/html2canvas/pull/1087)
- [MDN - toBlob()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob)

### Touch/Mobile
- [Konva - Mobile Events](https://konvajs.org/docs/events/Mobile_Events.html)
- [React-Konva Stickers](https://blog.theodo.com/2020/11/react-konva-stickers/)

### Next.js/React
- [Next.js - Hydration Error](https://nextjs.org/docs/messages/react-hydration-error)
- [Memory Leaks in React](https://medium.com/@90mandalchandan/understanding-and-managing-memory-leaks-in-react-applications-bcfcc353e7a5)

### v1.1 Feature Sources

#### Konva/React-Konva
- [Konva: Canvas Export](https://konvajs.org/docs/react/Canvas_Export.html)
- [Konva: Transformer Basic Demo](https://konvajs.org/docs/select_and_transform/Basic_demo.html)
- [Konva: High Quality Export](https://konvajs.org/docs/data_and_serialization/High-Quality-Export.html)

#### CSS Performance
- [MDN: CSS filter](https://developer.mozilla.org/en-US/docs/Web/CSS/filter)
- [web.dev: Understanding CSS filter effects](https://web.dev/articles/understanding-css)
- [Tobias Ahlin: How to animate box-shadow](https://tobiasahlin.com/blog/how-to-animate-box-shadow/)

#### Animation & Battery
- [MDN: requestAnimationFrame](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)
- [MDN: Optimizing canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)

#### Z-Index
- [Josh W. Comeau: What The Heck, z-index??](https://www.joshwcomeau.com/css/stacking-contexts/)
- [Philip Walton: What No One Told You About Z-Index](https://philipwalton.com/articles/what-no-one-told-you-about-z-index/)

#### SVG Optimization
- [LogRocket: How to import SVGs into your Next.js apps](https://blog.logrocket.com/import-svgs-next-js-apps/)
- [FrontendTools: 7 Ways to Optimize SVGs](https://www.frontendtools.tech/blog/optimizing-svgs-web-performance-scalability)
