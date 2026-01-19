# Phase 2: Camera Capture Core - Research

**Researched:** 2026-01-19
**Domain:** WebRTC/getUserMedia, React Hooks, Canvas API, CSS Animations
**Confidence:** HIGH

## Summary

This research covers webcam capture implementation for a photobooth application with hybrid capture flow (manual first trigger, automatic subsequent shots). The core technology is the MediaDevices/getUserMedia API, which is well-supported across modern browsers (Chrome, Firefox, Safari, Edge) since September 2017. The standard approach uses native browser APIs rather than third-party libraries for maximum control and minimal dependencies.

The implementation requires careful handling of permission states (granted, denied, prompt), proper cleanup of MediaStream tracks to prevent memory leaks (camera LED staying on), and responsive dimension handling to maintain aspect ratios. For the 4-photo capture sequence, a 3-4 second interval between automatic shots is conventional for photobooth experiences.

**Primary recommendation:** Build a custom `useCamera` hook using native `navigator.mediaDevices.getUserMedia()` API with proper cleanup, canvas-based screenshot capture, and state machine for permission/capture flow management. Use Tailwind CSS `@theme` for custom countdown animations.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Native getUserMedia API | Web Standard | Camera access | Built into all modern browsers, no dependencies |
| Canvas API | Web Standard | Frame capture | Native browser API for drawing/exporting images |
| React 19 hooks | 19.x | State/effect management | Already in project, handles lifecycle |
| Tailwind CSS | 4.x | Animations, styling | Already in project, CSS-first animations |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| None required | - | - | Native APIs sufficient for this use case |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Native getUserMedia | react-webcam | react-webcam adds abstraction but less control over permissions UI, adds ~3KB |
| Custom useCamera hook | react-use useMediaDevices | Our hook can handle photobooth-specific state machine better |
| Canvas toDataURL | MediaRecorder | Canvas simpler for still photos, MediaRecorder better for video |

**Installation:**
```bash
# No additional packages needed - using native browser APIs
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   ├── capture/
│   │   └── page.tsx           # Capture page (client component)
│   └── ...
├── components/
│   ├── camera/
│   │   ├── camera-viewfinder.tsx      # Video element wrapper
│   │   ├── camera-permission.tsx      # Permission state UI
│   │   ├── capture-button.tsx         # Trigger button
│   │   ├── countdown-overlay.tsx      # 3-2-1 animation
│   │   ├── grid-overlay.tsx           # Rule of thirds
│   │   └── photo-thumbnails.tsx       # Captured photo slots
│   └── ui/
│       └── ...
├── hooks/
│   ├── use-camera.ts          # Camera stream management
│   ├── use-capture-sequence.ts # 4-photo sequence logic
│   └── use-keyboard-trigger.ts # Spacebar handling
└── lib/
    └── capture-utils.ts       # Canvas screenshot helpers
```

### Pattern 1: Custom useCamera Hook
**What:** Encapsulates getUserMedia, permission handling, and cleanup
**When to use:** Any component needing camera access
**Example:**
```typescript
// Source: Pattern based on MDN getUserMedia + React best practices
'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

type CameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'not-found' | 'error';

interface UseCameraOptions {
  width?: number;
  height?: number;
  facingMode?: 'user' | 'environment';
}

interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  state: CameraState;
  error: Error | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
}

export function useCamera(options: UseCameraOptions = {}): UseCameraReturn {
  const { width = 1280, height = 720, facingMode = 'user' } = options;

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>('idle');
  const [error, setError] = useState<Error | null>(null);

  const startCamera = useCallback(async () => {
    setState('requesting');
    setError(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: width },
          height: { ideal: height },
          facingMode,
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setState('active');
    } catch (err) {
      const error = err as Error;
      setError(error);

      if (error.name === 'NotAllowedError') {
        setState('denied');
      } else if (error.name === 'NotFoundError') {
        setState('not-found');
      } else {
        setState('error');
      }
    }
  }, [width, height, facingMode]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState('idle');
  }, []);

  // Cleanup on unmount - CRITICAL for preventing memory leaks
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  return { videoRef, state, error, startCamera, stopCamera };
}
```

### Pattern 2: Canvas Screenshot Capture
**What:** Captures current video frame as base64 image
**When to use:** When user triggers photo capture
**Example:**
```typescript
// Source: MDN Taking still photos with getUserMedia
export function captureFrame(
  video: HTMLVideoElement,
  format: 'image/png' | 'image/jpeg' | 'image/webp' = 'image/jpeg',
  quality: number = 0.92
): string | null {
  if (!video.videoWidth || !video.videoHeight) {
    return null;
  }

  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Draw current video frame
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  // Return as data URL
  return canvas.toDataURL(format, quality);
}
```

### Pattern 3: Capture Sequence State Machine
**What:** Manages the 4-photo hybrid capture flow
**When to use:** For photobooth capture sequence
**Example:**
```typescript
// Source: Custom pattern for photobooth hybrid capture
type SequenceState =
  | { status: 'idle' }
  | { status: 'countdown'; photoIndex: number; secondsRemaining: number }
  | { status: 'capturing'; photoIndex: number }
  | { status: 'complete'; photos: string[] };

interface UseCaptureSequenceOptions {
  countdownSeconds?: number;     // Default: 3
  intervalSeconds?: number;      // Between auto shots, default: 4
  totalPhotos?: number;          // Default: 4
  onCapture: () => string | null; // Returns captured image
}

export function useCaptureSequence(options: UseCaptureSequenceOptions) {
  const {
    countdownSeconds = 3,
    intervalSeconds = 4,
    totalPhotos = 4,
    onCapture,
  } = options;

  const [state, setState] = useState<SequenceState>({ status: 'idle' });
  const [photos, setPhotos] = useState<string[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const startSequence = useCallback(() => {
    setPhotos([]);
    startCountdown(0);
  }, []);

  const startCountdown = useCallback((photoIndex: number) => {
    setState({ status: 'countdown', photoIndex, secondsRemaining: countdownSeconds });

    // Countdown timer
    let remaining = countdownSeconds;
    timerRef.current = setInterval(() => {
      remaining--;
      if (remaining > 0) {
        setState({ status: 'countdown', photoIndex, secondsRemaining: remaining });
      } else {
        clearInterval(timerRef.current!);
        capturePhoto(photoIndex);
      }
    }, 1000);
  }, [countdownSeconds]);

  const capturePhoto = useCallback((photoIndex: number) => {
    setState({ status: 'capturing', photoIndex });

    const image = onCapture();
    if (image) {
      setPhotos(prev => [...prev, image]);
    }

    // Check if sequence complete
    if (photoIndex + 1 >= totalPhotos) {
      setState({ status: 'complete', photos: [...photos, image!] });
    } else {
      // Start next countdown after interval
      setTimeout(() => {
        startCountdown(photoIndex + 1);
      }, intervalSeconds * 1000);
    }
  }, [totalPhotos, intervalSeconds, onCapture, photos]);

  // Cleanup
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, []);

  return { state, photos, startSequence };
}
```

### Pattern 4: Keyboard Trigger with Accessibility
**What:** Spacebar trigger for capture with proper accessibility
**When to use:** For hands-free capture triggering
**Example:**
```typescript
// Source: React accessibility best practices + useHooks patterns
import { useEffect, useCallback } from 'react';

export function useKeyboardTrigger(
  key: string,
  callback: () => void,
  enabled: boolean = true
) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    // Ignore if typing in input/textarea
    if (
      event.target instanceof HTMLInputElement ||
      event.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    if (event.key === key || event.code === key) {
      event.preventDefault();
      callback();
    }
  }, [key, callback]);

  useEffect(() => {
    if (!enabled) return;

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown, enabled]);
}
```

### Anti-Patterns to Avoid
- **Not cleaning up MediaStream:** Always stop all tracks on unmount to turn off camera LED
- **Using deprecated `navigator.getUserMedia()`:** Use `navigator.mediaDevices.getUserMedia()` instead
- **Forgetting HTTPS requirement:** getUserMedia requires secure context (HTTPS or localhost)
- **Setting video dimensions before stream:** Wait for `canplay` event to get actual dimensions
- **Blocking UI during permission request:** Show loading state while awaiting user response

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Camera access | Raw XMLHttpRequest to camera | getUserMedia API | Browser handles device enumeration, permissions |
| Image encoding | Manual pixel manipulation | Canvas toDataURL() | Handles all formats, compression |
| Permission prompt | Custom permission dialog | Browser native prompt | Required by spec, consistent UX |
| Keyboard a11y | Custom keyboard handler | Native button + onKeyDown | Button gives free Enter/Space handling |

**Key insight:** The MediaDevices API is comprehensive and well-supported. The complexity is in state management and UX, not the capture itself.

## Common Pitfalls

### Pitfall 1: Camera LED Stays On After Leaving Page
**What goes wrong:** User navigates away but camera indicator light remains on
**Why it happens:** MediaStream tracks not stopped in cleanup
**How to avoid:** Always call `track.stop()` on all tracks in useEffect cleanup
**Warning signs:** Camera LED on, browser showing recording indicator

### Pitfall 2: Permission Query Not Supported in Firefox
**What goes wrong:** `navigator.permissions.query({ name: 'camera' })` throws error in Firefox
**Why it happens:** Firefox supports Permissions API but not 'camera' query name
**How to avoid:** Wrap in try/catch, fall back to trying getUserMedia directly
**Warning signs:** TypeError in Firefox console

### Pitfall 3: Canvas Dimensions Mismatch
**What goes wrong:** Captured image stretched, squished, or cropped incorrectly
**Why it happens:** Canvas dimensions don't match video aspect ratio
**How to avoid:** Use `video.videoWidth` and `video.videoHeight` for canvas dimensions
**Warning signs:** Distorted screenshots, black bars

### Pitfall 4: Safari Autoplay Restrictions
**What goes wrong:** Video element doesn't play automatically in Safari
**Why it happens:** Safari blocks autoplay without user interaction
**How to avoid:** Call `video.play()` after getUserMedia resolves, add `playsInline` attribute
**Warning signs:** Video frozen on first frame in Safari

### Pitfall 5: Permission State Race Condition
**What goes wrong:** UI shows wrong permission state briefly
**Why it happens:** Checking permissions.query and getUserMedia in parallel
**How to avoid:** Use sequential flow: request permission, then update UI
**Warning signs:** Flashing UI states, permission UI showing when already granted

### Pitfall 6: Memory Leak with Multiple Start/Stop Cycles
**What goes wrong:** Memory usage grows each time camera is started/stopped
**Why it happens:** Creating new streams without stopping previous ones
**How to avoid:** Stop existing stream before creating new one, use ref for stream
**Warning signs:** Increasing memory in DevTools, sluggish performance

## Code Examples

Verified patterns from official sources:

### Camera Permission Error Handling
```typescript
// Source: MDN getUserMedia documentation
async function handleCameraAccess() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    return { success: true, stream };
  } catch (error) {
    const err = error as Error;

    switch (err.name) {
      case 'NotAllowedError':
        // User denied permission or browser blocked
        return { success: false, reason: 'denied' };

      case 'NotFoundError':
        // No camera device found
        return { success: false, reason: 'not-found' };

      case 'NotReadableError':
        // Camera in use by another application
        return { success: false, reason: 'in-use' };

      case 'OverconstrainedError':
        // Requested constraints cannot be satisfied
        return { success: false, reason: 'overconstrained' };

      default:
        return { success: false, reason: 'unknown' };
    }
  }
}
```

### Rule of Thirds Grid Overlay
```tsx
// Source: Custom pattern based on photography composition guides
export function GridOverlay() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {/* Vertical lines at 1/3 and 2/3 */}
      <div className="absolute left-1/3 top-0 h-full w-px bg-white/30" />
      <div className="absolute left-2/3 top-0 h-full w-px bg-white/30" />

      {/* Horizontal lines at 1/3 and 2/3 */}
      <div className="absolute left-0 top-1/3 h-px w-full bg-white/30" />
      <div className="absolute left-0 top-2/3 h-px w-full bg-white/30" />
    </div>
  );
}
```

### Countdown Animation with Tailwind v4
```css
/* Source: Tailwind CSS v4 @theme directive documentation */
/* app/globals.css additions */

@theme {
  /* Countdown animation - scale up and fade out */
  --animate-countdown: countdown 1s ease-out forwards;

  @keyframes countdown {
    0% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.8;
      transform: scale(1.2);
    }
    100% {
      opacity: 0;
      transform: scale(1.5);
    }
  }

  /* Flash effect for capture moment */
  --animate-flash: flash 0.3s ease-out forwards;

  @keyframes flash {
    0% {
      opacity: 0.8;
    }
    100% {
      opacity: 0;
    }
  }
}
```

### Countdown Overlay Component
```tsx
// Source: Custom pattern based on photobooth UX research
'use client';

import { useEffect, useState } from 'react';

interface CountdownOverlayProps {
  seconds: number;
  onComplete: () => void;
}

export function CountdownOverlay({ seconds, onComplete }: CountdownOverlayProps) {
  const [current, setCurrent] = useState(seconds);

  useEffect(() => {
    if (current <= 0) {
      onComplete();
      return;
    }

    const timer = setTimeout(() => {
      setCurrent(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [current, onComplete]);

  if (current <= 0) return null;

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <span
        key={current} // Re-mount to restart animation
        className="animate-countdown text-8xl font-bold text-white drop-shadow-lg"
        style={{ textShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
      >
        {current}
      </span>
    </div>
  );
}
```

### Freeze Frame Effect
```typescript
// Source: Custom pattern based on WebcamJS freeze concept
export function useFreezeFrame(videoRef: React.RefObject<HTMLVideoElement>) {
  const [frozenFrame, setFrozenFrame] = useState<string | null>(null);

  const freeze = useCallback(() => {
    if (!videoRef.current) return;

    const frame = captureFrame(videoRef.current);
    setFrozenFrame(frame);

    // Auto-unfreeze after delay
    setTimeout(() => {
      setFrozenFrame(null);
    }, 500); // Brief freeze duration
  }, [videoRef]);

  return { frozenFrame, freeze };
}
```

### Photo Thumbnail Slots
```tsx
// Source: Custom pattern for photobooth UI
interface PhotoThumbnailsProps {
  photos: string[];
  totalSlots?: number;
  layout?: 'horizontal' | 'vertical';
}

export function PhotoThumbnails({
  photos,
  totalSlots = 4,
  layout = 'horizontal'
}: PhotoThumbnailsProps) {
  const slots = Array.from({ length: totalSlots }, (_, i) => photos[i] || null);

  return (
    <div className={`flex gap-2 ${layout === 'vertical' ? 'flex-col' : 'flex-row'}`}>
      {slots.map((photo, index) => (
        <div
          key={index}
          className="aspect-[3/4] w-16 overflow-hidden rounded-lg bg-gray-800 shadow-card"
        >
          {photo ? (
            <img
              src={photo}
              alt={`Photo ${index + 1}`}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-gray-500">
              {index + 1}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `navigator.getUserMedia()` | `navigator.mediaDevices.getUserMedia()` | ~2017 | Promise-based, modern API |
| Flash fallback (webcam.js) | Native browser only | ~2020 | Flash deprecated, no fallback needed |
| Callback-based capture | async/await | ES2017+ | Cleaner error handling |
| Manual permission UI | Browser native prompt | Always | Required by spec |
| useEffect without cleanup | Cleanup function required | React 18+ | Prevents memory leaks |

**Deprecated/outdated:**
- `navigator.getUserMedia()`: Use `navigator.mediaDevices.getUserMedia()` instead
- Flash-based fallbacks: Flash is deprecated, all modern browsers support getUserMedia
- `URL.createObjectURL(stream)`: Use `video.srcObject = stream` instead
- Callback-style API: Use Promise/async-await pattern

## Open Questions

Things that couldn't be fully resolved:

1. **Optimal interval between automatic shots**
   - What we know: 2-5 seconds is common, Apple Photo Booth uses 3 seconds for countdown
   - What's unclear: Best UX for this specific photobooth context
   - Recommendation: Start with 4 seconds (3s countdown + 1s capture buffer), allow tuning later

2. **Freeze frame duration**
   - What we know: Need visual feedback that photo was captured
   - What's unclear: How long the freeze should last before resuming live view
   - Recommendation: 300-500ms is noticeable but not disruptive

3. **Thumbnail placement (horizontal vs vertical)**
   - What we know: Context says Claude's discretion
   - What's unclear: Best placement depends on viewport aspect ratio
   - Recommendation: Horizontal below viewfinder for landscape, adjust for portrait

## Sources

### Primary (HIGH confidence)
- [MDN getUserMedia()](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) - Complete API reference, error types, constraints
- [MDN Taking still photos](https://developer.mozilla.org/en-US/docs/Web/API/Media_Capture_and_Streams_API/Taking_still_photos) - Canvas capture pattern
- [MDN Permissions.query()](https://developer.mozilla.org/en-US/docs/Web/API/Permissions/query) - Permission state checking
- [Tailwind CSS Animation docs](https://tailwindcss.com/docs/animation) - Custom animations with @theme
- [react-webcam GitHub](https://github.com/mozmorris/react-webcam) - Reference implementation patterns

### Secondary (MEDIUM confidence)
- [LogRocket: Responsive camera component](https://blog.logrocket.com/responsive-camera-component-react-hooks/) - useUserMedia hook pattern
- [AddPipe: getUserMedia in 2025](https://blog.addpipe.com/getusermedia-getting-started/) - Browser compatibility notes
- [useHooks: useKeyPress](https://usehooks.com/usekeypress) - Keyboard event handling pattern
- [Can I Use: getUserMedia](https://caniuse.com/stream) - Browser support data

### Tertiary (LOW confidence)
- WebSearch results for photobooth timing conventions
- Community discussions on permission handling edge cases

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Native browser APIs, well-documented
- Architecture patterns: HIGH - Based on MDN examples and established React patterns
- Pitfalls: HIGH - Documented in MDN and community sources
- Countdown/animation: MEDIUM - Custom implementation, needs visual testing
- Timing intervals: MEDIUM - Based on industry conventions, may need user testing

**Research date:** 2026-01-19
**Valid until:** 2026-02-19 (30 days - Web APIs are stable)
