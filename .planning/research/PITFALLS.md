# Domain Pitfalls

**Domain:** Web-based photobooth with webcam capture, real-time effects, and photostrip generation
**Researched:** 2026-01-19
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
