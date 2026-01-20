# Phase 6: Export System - Research

**Researched:** 2026-01-20
**Domain:** Canvas rendering, DOM-to-image conversion, file downloads
**Confidence:** HIGH

## Summary

This phase implements PNG and JPG download functionality for the photostrip editor. The user can select a format from a dropdown, preview the final render in a modal, and download with a descriptive auto-generated filename. The project already has the foundation for canvas-based rendering with `context-filter-polyfill` for Safari support.

Two approaches were researched: (1) DOM-to-image libraries like `html-to-image`, and (2) manual canvas rendering. Manual canvas rendering is recommended because the project's strip structure is simple (4 photos + background + text), CSS filters are already handled via `ctx.filter` with the polyfill, and fonts are self-hosted via `next/font/google` (avoiding CORS issues). This approach provides full control over output resolution, avoids library quirks with CSS filters, and reuses the existing `captureFrameWithFilter` pattern.

**Primary recommendation:** Use manual canvas rendering with `ctx.filter` for photos, `ctx.fillText` for captions, and `canvas.toBlob()` for efficient file downloads. Wait for `document.fonts.ready` before rendering text.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Canvas API (native) | Native | Render photos, text, backgrounds to canvas | Full control, no dependencies, already used in project |
| context-filter-polyfill | 0.3.23 | Safari `ctx.filter` support | Already in project; required for Safari users |
| toBlob/createObjectURL | Native | Efficient file download | More memory-efficient than toDataURL for large images |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| document.fonts API | Native | Ensure custom fonts are loaded | Before drawing text to canvas |
| URL.createObjectURL | Native | Generate download link from Blob | For triggering file download |
| localStorage | Native | Persist daily download counter | For filename suffixes |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Manual canvas | html-to-image | Simpler API but CSS filter issues in some browsers; font embedding complexity |
| Manual canvas | html2canvas | Most popular but author advises against production use; slow, CSS filter unsupported |
| toBlob | toDataURL | toDataURL is synchronous and blocks UI; memory issues with large images |

**Installation:**
```bash
# No new dependencies required - all native APIs
# context-filter-polyfill already installed
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── lib/
│   └── export-utils.ts          # Canvas rendering and download functions
├── components/
│   └── editor/
│       ├── export-modal.tsx     # Download preview modal with format selector
│       └── format-selector.tsx  # PNG/JPG dropdown component
└── app/
    └── editor/
        └── page.tsx             # Updated with export modal integration
```

### Pattern 1: Manual Canvas Rendering for Photostrip
**What:** Draw the entire photostrip (background, photos with filters, caption) onto a canvas
**When to use:** When exporting the strip as PNG/JPG
**Example:**
```typescript
// Source: MDN Canvas API + project patterns
import 'context-filter-polyfill';

interface RenderStripOptions {
  photos: string[];
  cssFilter: string;
  backgroundColor: string;
  caption?: string;
  captionFontFamily: string;
  captionStyle: CaptionStyle;
  layout: StripLayoutId;
  width: number;
  height: number;
}

async function renderStripToCanvas(options: RenderStripOptions): Promise<HTMLCanvasElement> {
  // Wait for fonts to be ready
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = options.width;
  canvas.height = options.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not get canvas context');

  // Draw background
  ctx.fillStyle = options.backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw each photo with filter
  for (const [index, photoSrc] of options.photos.entries()) {
    const img = await loadImage(photoSrc);
    const position = calculatePhotoPosition(index, options.layout, canvas.width, canvas.height);

    ctx.filter = options.cssFilter;
    ctx.drawImage(img, position.x, position.y, position.width, position.height);
    ctx.filter = 'none'; // Reset filter
  }

  // Draw caption if present
  if (options.caption) {
    drawCaption(ctx, options.caption, options.captionFontFamily, options.captionStyle, canvas);
  }

  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
```

### Pattern 2: Efficient File Download with toBlob
**What:** Convert canvas to Blob and trigger download via object URL
**When to use:** For downloading the rendered image
**Example:**
```typescript
// Source: MDN toBlob documentation
// https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob

function downloadCanvasAsImage(
  canvas: HTMLCanvasElement,
  filename: string,
  format: 'png' | 'jpg'
): Promise<void> {
  return new Promise((resolve, reject) => {
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    const quality = format === 'jpg' ? 0.9 : undefined; // JPG quality: 0.85-0.90 per user decision

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to create blob'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.download = filename;
        anchor.href = url;
        anchor.click();

        // Clean up after small delay to ensure download starts
        setTimeout(() => URL.revokeObjectURL(url), 100);
        resolve();
      },
      mimeType,
      quality
    );
  });
}
```

### Pattern 3: Daily Download Counter with localStorage
**What:** Track download count per day for filename suffixes
**When to use:** Generating unique filenames (photobooth-2026-01-20-2.png)
**Example:**
```typescript
// Source: MDN localStorage documentation
// https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage

const COUNTER_KEY = 'photobooth-download-counter';

interface DownloadCounterData {
  date: string;
  count: number;
}

function getAndIncrementDownloadCounter(): number {
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

  try {
    const stored = localStorage.getItem(COUNTER_KEY);
    const data: DownloadCounterData = stored ? JSON.parse(stored) : { date: '', count: 0 };

    if (data.date !== today) {
      // New day, reset counter
      data.date = today;
      data.count = 0;
    }

    data.count++;
    localStorage.setItem(COUNTER_KEY, JSON.stringify(data));

    return data.count;
  } catch {
    // localStorage unavailable or error, return 1
    return 1;
  }
}

function generateFilename(format: 'png' | 'jpg'): string {
  const today = new Date().toISOString().split('T')[0];
  const count = getAndIncrementDownloadCounter();
  const suffix = count > 1 ? `-${count}` : '';

  return `photobooth-${today}${suffix}.${format}`;
}
```

### Pattern 4: Canvas Font Rendering
**What:** Draw text with custom fonts on canvas
**When to use:** Rendering caption text
**Example:**
```typescript
// Source: MDN CanvasRenderingContext2D.font
// https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/font

function drawCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  fontFamily: string,
  style: CaptionStyle,
  canvas: HTMLCanvasElement
) {
  const fontSize = getCaptionFontSize(style.size);
  const scaledFontSize = Math.round(fontSize * (canvas.width / 400)); // Scale for export resolution

  // Resolve CSS variable to actual font name for canvas
  const resolvedFont = resolveFontFamily(fontFamily);

  ctx.font = `${scaledFontSize}px ${resolvedFont}`;
  ctx.fillStyle = 'oklch(0.25 0.02 280)'; // studio-700 color
  ctx.textAlign = style.alignment;
  ctx.textBaseline = 'top';

  // Calculate position
  const padding = 12 * (canvas.width / 400);
  let x: number;
  switch (style.alignment) {
    case 'left':
      x = padding;
      break;
    case 'right':
      x = canvas.width - padding;
      break;
    default:
      x = canvas.width / 2;
  }

  const y = style.position === 'top'
    ? padding
    : canvas.height - padding - scaledFontSize;

  // Apply rotation if needed
  if (style.rotation !== 0) {
    ctx.save();
    ctx.translate(x, y + scaledFontSize / 2);
    ctx.rotate((style.rotation * Math.PI) / 180);
    ctx.fillText(text, 0, -scaledFontSize / 2);
    ctx.restore();
  } else {
    ctx.fillText(text, x, y);
  }
}

// Map CSS variable to actual font family for canvas
function resolveFontFamily(cssVar: string): string {
  // Extract font name from CSS variable pattern var(--font-xxx)
  // The actual computed font will be resolved by the browser
  const computed = getComputedStyle(document.body).getPropertyValue(
    cssVar.replace('var(', '').replace(')', '')
  );
  return computed || 'system-ui, sans-serif';
}
```

### Anti-Patterns to Avoid
- **Using toDataURL for large images:** Blocks UI, causes memory issues; use toBlob instead
- **Not waiting for fonts:** Canvas renders fallback font if custom font isn't loaded
- **Forgetting to reset ctx.filter:** Filter persists across draw calls; reset to 'none' after each photo
- **Not revoking object URLs:** Memory leak if URLs aren't cleaned up
- **Hard-coded export dimensions:** Use layout aspect ratio to calculate proper dimensions

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Safari canvas filters | Manual pixel manipulation | context-filter-polyfill | Already in project; handles all Safari quirks |
| Font loading detection | setTimeout guessing | document.fonts.ready | Native API, reliable cross-browser |
| Blob to download link | Manual XMLHttpRequest | URL.createObjectURL | Modern API, cleaner code |
| Date formatting for filenames | Manual string concat | toISOString().split('T')[0] | Consistent YYYY-MM-DD format |

**Key insight:** The project already handles the hard parts (CSS filters via polyfill, fonts via next/font). Export is straightforward canvas work.

## Common Pitfalls

### Pitfall 1: Fonts Not Rendering on Canvas
**What goes wrong:** Caption appears in fallback font (Arial/sans-serif) instead of selected font
**Why it happens:** Canvas draws before font is loaded; CSS variables don't resolve automatically
**How to avoid:** Wait for `document.fonts.ready`; resolve CSS variable to computed value
**Warning signs:** Caption looks different in export vs preview

### Pitfall 2: Blurry Export Images
**What goes wrong:** Downloaded image looks pixelated or blurry
**Why it happens:** Canvas drawn at preview size, not export size
**How to avoid:** Render at higher resolution (e.g., 2x or 3x preview size, up to 1200-1800px width)
**Warning signs:** Fine text details are lost, photo edges are soft

### Pitfall 3: Memory Issues with Large Images
**What goes wrong:** Browser tab crashes or becomes unresponsive
**Why it happens:** Using toDataURL creates large base64 strings in memory
**How to avoid:** Use toBlob instead; revoke object URLs after download
**Warning signs:** Page freezes during export, high memory usage in dev tools

### Pitfall 4: Filter Not Applied to All Photos
**What goes wrong:** Some photos have filter, others don't
**Why it happens:** ctx.filter persists or gets reset unexpectedly
**How to avoid:** Set ctx.filter immediately before each drawImage call
**Warning signs:** Inconsistent filter application in exported image

### Pitfall 5: Download Counter Resets Unexpectedly
**What goes wrong:** Filenames restart from 1 when they shouldn't
**Why it happens:** localStorage key collision, or date comparison bug
**How to avoid:** Use ISO date string (YYYY-MM-DD) for consistent comparison
**Warning signs:** Multiple downloads same day get same filename

### Pitfall 6: Export Modal Blocks Interaction
**What goes wrong:** User can't close modal or click buttons during export
**Why it happens:** Long-running canvas operations on main thread
**How to avoid:** Show spinner immediately; canvas ops are fast enough to not need web workers
**Warning signs:** UI freezes for more than 100ms

## Code Examples

Verified patterns from official sources:

### Complete Export Utility
```typescript
// Source: MDN Canvas API, toBlob documentation
// /src/lib/export-utils.ts

import 'context-filter-polyfill';
import { getLayoutById, type StripLayoutId } from './strip-layouts';
import { getCaptionFontSize, type CaptionStyle } from './caption-styles';

export interface ExportOptions {
  photos: string[];
  cssFilter: string;
  backgroundColor: string;
  caption?: string;
  captionFontFamily: string;
  captionStyle: CaptionStyle;
  layout: StripLayoutId;
}

export type ExportFormat = 'png' | 'jpg';

// Export dimensions - 3x preview size for high quality
const EXPORT_WIDTH = 1200;

export async function exportPhotostrip(
  options: ExportOptions,
  format: ExportFormat
): Promise<{ success: true; filename: string } | { success: false; error: string }> {
  try {
    // Wait for fonts
    await document.fonts.ready;

    // Calculate dimensions based on layout aspect ratio
    const layoutConfig = getLayoutById(options.layout);
    const aspectParts = layoutConfig?.aspectRatio.split('/').map(s => parseFloat(s.trim())) || [1, 3];
    const aspectRatio = aspectParts[0] / aspectParts[1];
    const height = Math.round(EXPORT_WIDTH / aspectRatio);

    // Render to canvas
    const canvas = await renderStripToCanvas({
      ...options,
      width: EXPORT_WIDTH,
      height,
    });

    // Generate filename and download
    const filename = generateFilename(format);
    await downloadCanvasAsImage(canvas, filename, format);

    return { success: true, filename };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Export failed',
    };
  }
}
```

### Export Modal Component
```typescript
// Source: Project pattern (PreviewModal)
// /src/components/editor/export-modal.tsx

'use client';

import { useState } from 'react';
import { PhotostripPreview } from './photostrip-preview';
import { exportPhotostrip, type ExportFormat, type ExportOptions } from '@/lib/export-utils';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  exportOptions: ExportOptions;
}

type ExportState =
  | { status: 'idle' }
  | { status: 'exporting' }
  | { status: 'success'; filename: string }
  | { status: 'error'; message: string };

export function ExportModal({ isOpen, onClose, exportOptions }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [state, setState] = useState<ExportState>({ status: 'idle' });

  const handleDownload = async () => {
    setState({ status: 'exporting' });

    const result = await exportPhotostrip(exportOptions, format);

    if (result.success) {
      setState({ status: 'success', filename: result.filename });
    } else {
      setState({ status: 'error', message: result.error });
    }
  };

  const handleDownloadAgain = () => {
    // Reset to idle and trigger new download
    setState({ status: 'idle' });
    handleDownload();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

      {/* Modal content */}
      <div className="relative z-10 bg-white/10 backdrop-blur-md rounded-2xl p-6 max-w-lg w-full mx-4">
        {state.status === 'error' ? (
          // Error state
          <div className="text-center py-8">
            <p className="text-red-400 mb-4">{state.message}</p>
            <button onClick={() => setState({ status: 'idle' })} className="...">
              Try Again
            </button>
          </div>
        ) : state.status === 'success' ? (
          // Success state
          <div className="text-center py-8">
            <div className="text-green-400 text-4xl mb-2">✓</div>
            <p className="text-white text-xl mb-2">Downloaded!</p>
            <p className="text-white/60 text-sm mb-6">{state.filename}</p>
            <div className="flex gap-3 justify-center">
              <button onClick={onClose}>Back to Edit</button>
              <button onClick={handleDownloadAgain}>Download Again</button>
            </div>
          </div>
        ) : (
          // Preview + download state
          <>
            <div className="mb-6">
              <PhotostripPreview {...exportOptions} fixedWidth={300} />
            </div>

            <div className="flex items-center gap-4 mb-6">
              <label className="text-white">Format:</label>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as ExportFormat)}
                disabled={state.status === 'exporting'}
              >
                <option value="png">PNG</option>
                <option value="jpg">JPG</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button onClick={onClose} disabled={state.status === 'exporting'}>
                Back to Edit
              </button>
              <button
                onClick={handleDownload}
                disabled={state.status === 'exporting'}
              >
                {state.status === 'exporting' ? 'Exporting...' : 'Download'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| toDataURL for downloads | toBlob + createObjectURL | 2018+ | Better memory management, async |
| html2canvas for DOM capture | html-to-image or manual canvas | 2020+ | Better performance, maintained |
| Polling for font load | document.fonts.ready | 2020+ | Native API, reliable |
| Separate filter logic | ctx.filter property | 2019+ | CSS-compatible, GPU-accelerated |

**Deprecated/outdated:**
- **html2canvas for production:** Author recommends against production use
- **toDataURL for large images:** Memory-inefficient, prefer toBlob
- **Manual font polling:** document.fonts API is well-supported now

## Open Questions

Things that couldn't be fully resolved:

1. **Exact export resolution**
   - What we know: Higher is better for print; 1200px width is good for social sharing
   - What's unclear: Whether users want print-quality (300 DPI = ~1800px for 6" print)
   - Recommendation: Use 1200px for now; can increase if users request print quality

2. **Render time for spinner**
   - What we know: Canvas operations are typically fast (<100ms)
   - What's unclear: Whether a spinner is needed or adds unnecessary complexity
   - Recommendation: Show spinner immediately (status: 'exporting') but expect fast completion

3. **Font family resolution**
   - What we know: CSS variables work in DOM but not directly in canvas ctx.font
   - What's unclear: Exact computed value format from getComputedStyle
   - Recommendation: Test with actual project fonts during implementation

## Sources

### Primary (HIGH confidence)
- [MDN Canvas toBlob](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) - Download pattern
- [MDN CanvasRenderingContext2D.filter](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/filter) - Filter syntax
- [MDN CanvasRenderingContext2D.font](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/font) - Text rendering
- [MDN document.fonts](https://developer.mozilla.org/en-US/docs/Web/API/Document/fonts) - Font loading API
- [context-filter-polyfill GitHub](https://github.com/davidenke/context-filter-polyfill) - Safari support

### Secondary (MEDIUM confidence)
- [html-to-image GitHub](https://github.com/bubkoo/html-to-image) - Alternative approach considered
- [npm-compare DOM-to-image libraries](https://npm-compare.com/dom-to-image,html-to-image,html2canvas) - Library comparison

### Tertiary (LOW confidence)
- Various DEV.to and Medium articles on canvas rendering - General patterns

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Native APIs, well-documented, polyfill already in project
- Architecture: HIGH - Follows existing project patterns (PreviewModal, capture-utils)
- Pitfalls: HIGH - Based on MDN documentation and common issues
- Code examples: HIGH - Verified against MDN and project patterns

**Research date:** 2026-01-20
**Valid until:** 90 days (stable native APIs)
