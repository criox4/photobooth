# Technology Stack

**Project:** Web-based Photobooth
**Researched:** 2026-01-19
**Overall Confidence:** HIGH

---

## Recommended Stack

### Core Framework

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Next.js | 15.5.x | React framework | User requirement. App Router provides excellent DX with React 19 features. Client components work well for canvas-heavy apps. | HIGH |
| React | 19.x | UI library | Required by Next.js 15.5+. Concurrent rendering improves canvas performance. | HIGH |
| TypeScript | 5.x | Type safety | Essential for complex state management in photo editing. Fabric.js v6 has full TypeScript support. | HIGH |

**Rationale:** Next.js 15.5 is production-ready with stable Node.js middleware and full Turbopack support. The App Router's client component model (`"use client"`) works perfectly for canvas-heavy applications that require browser APIs like `navigator.mediaDevices.getUserMedia()`.

### Styling

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Tailwind CSS | 4.x | Utility-first CSS | Zero-config with Next.js. CSS-first configuration perfect for Pinterest aesthetic (soft pastels, custom colors via oklch). 5x faster builds with Oxide engine. | HIGH |

**Rationale:** Tailwind v4 (released January 2025) is the clear choice for modern React projects. Native cascade layers, color-mix() for opacity adjustments, and P3 color support make it ideal for the Pinterest aesthetic. CSS-first configuration means custom pastel palettes can be defined directly in CSS without JavaScript config files.

### Canvas & Image Manipulation

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Fabric.js | 6.9.x | Canvas manipulation | Best-in-class for interactive canvas editing. Built-in filters, text editing, object manipulation. Full ES6/TypeScript rewrite. | HIGH |
| glfx.js | 2.x | WebGL effects | GPU-accelerated real-time filters (brightness, contrast, saturation) for virtual ring light effect on video feed. | MEDIUM |

**Rationale:**

**Fabric.js over Konva.js because:**
1. Built-in image filters (blur, brightness, contrast, saturation, sepia) - Konva lacks this
2. Native text editing (click to edit) - Konva requires custom implementation
3. SVG export support - useful for high-quality outputs
4. Object-oriented API perfect for sticker/element manipulation
5. Larger community (237K weekly downloads, 31K GitHub stars)

**Trade-off:** Konva has better raw performance for animations, but Fabric's filter system and text handling are critical for a photo editor.

**glfx.js for real-time video effects** because it provides GPU-accelerated brightness/contrast/saturation adjustments that can run at 60fps on webcam feeds. The API is simple:
```javascript
canvas.brightnessContrast(brightness, contrast); // -1 to 1
canvas.hueSaturation(hue, saturation); // -1 to 1
canvas.vibrance(amount); // intelligent saturation
```

### Webcam Access

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| react-webcam | 7.2.x | Webcam component | De facto standard (307K weekly downloads). Simple API, supports constraints, screenshot capture. | HIGH |
| Native getUserMedia | - | Fallback/custom | For advanced control if react-webcam is insufficient | HIGH |

**Rationale:** react-webcam wraps `navigator.mediaDevices.getUserMedia()` with a clean React component API. It handles permissions, constraints, and provides `getScreenshot()` for capturing frames. For the virtual ring light effect, you'll need to pipe the video element through glfx.js for real-time WebGL processing.

### Export & File Generation

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| html-to-image | 1.11.x | DOM to PNG/JPG | Cleaner output than html2canvas for styled elements. Fork of dom-to-image with better maintenance. | HIGH |
| jsPDF | 4.0.x | PDF generation | Industry standard (4.9M weekly downloads). Client-side PDF creation. Works with html-to-image output. | HIGH |

**Rationale:**

**html-to-image over html2canvas because:**
1. Uses SVG serialization for sharper edges (especially text)
2. Better performance on complex DOM structures
3. Modern, maintained fork (543 dependent projects)
4. Multiple output formats: `toPng`, `toJpeg`, `toBlob`, `toSvg`

**jsPDF v4.0** released 2 weeks ago with critical security fixes. Combined with html-to-image, you can create photostrips at exact pixel dimensions (2x6", 4x6", 4x4" at 300 DPI).

### State Management

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Zustand | 5.x | Global state | Minimal boilerplate, 1KB size. Perfect for editor state (selected photo, current filter, stickers). | HIGH |

**Rationale:**

**Zustand over Jotai because:**
1. Single store model matches the editor paradigm (one photostrip, multiple states)
2. Simpler mental model for team collaboration
3. DevTools support for debugging complex state
4. Computed/derived state via selectors

**When to add Jotai:** If individual sticker positions need independent reactivity, Jotai atoms could supplement Zustand for per-element state.

### Animation

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| Motion (Framer Motion) | 12.x | UI animations | Declarative animations, AnimatePresence for enter/exit, spring physics for natural feel. | HIGH |

**Rationale:** Motion (formerly Framer Motion) is the industry standard with 12M+ monthly downloads. Essential for:
- Camera countdown animations
- Photo capture flash effect
- Sticker drag feedback
- Panel transitions
- Loading states

The spring-based physics create the polished, Pinterest-aesthetic feel you're targeting.

### File Handling

| Technology | Version | Purpose | Why | Confidence |
|------------|---------|---------|-----|------------|
| react-dropzone | 14.3.x | Drag & drop upload | Standard for file uploads (4.4K dependent projects). Custom sticker/background uploads. | HIGH |

**Rationale:** react-dropzone handles drag-and-drop file uploads with file type validation, preview generation, and accessibility. Use for custom sticker uploads and background image imports.

---

## Supporting Libraries

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| clsx | 2.x | Conditional classes | Combining Tailwind classes conditionally |
| tailwind-merge | 2.x | Class merging | Resolving Tailwind class conflicts |
| @tanstack/react-query | 5.x | Server state | Only if adding backend features later |
| lucide-react | latest | Icons | Consistent icon set for UI controls |
| file-saver | 2.x | File downloads | Triggering browser downloads for exports |

---

## Alternatives Considered

| Category | Recommended | Alternative | Why Not Alternative |
|----------|-------------|-------------|---------------------|
| Canvas library | Fabric.js | Konva.js | No built-in filters, requires custom text editing implementation |
| Canvas library | Fabric.js | Paper.js | Less suited for image manipulation, more for vector graphics |
| DOM to image | html-to-image | html2canvas | html2canvas has rendering inconsistencies, especially with fonts |
| PDF generation | jsPDF | pdf-lib | jsPDF has simpler API for image-to-PDF use case |
| State management | Zustand | Redux Toolkit | Overkill for this project size, more boilerplate |
| State management | Zustand | React Context | Not optimized for frequent updates (filters, drag positions) |
| Video effects | glfx.js | Seriously.js | glfx.js is smaller, simpler API for adjustment filters |
| Video effects | glfx.js | CSS filters | CSS filters don't work on video elements in real-time with same performance |
| Webcam | react-webcam | react-camera-pro | react-webcam has larger community, more examples |
| Animation | Motion | React Spring | Motion has better DX, AnimatePresence is essential for this UI |

---

## What NOT to Use

| Technology | Why Avoid |
|------------|-----------|
| **jQuery-based libraries** (jquery.photobooth, webcamjs with Flash fallback) | Legacy, unnecessary in modern React |
| **html2canvas** | Rendering inconsistencies, especially with custom fonts and shadows |
| **dom-to-image** (original) | Unmaintained, use html-to-image fork instead |
| **Pixi.js** | Overkill for this use case, designed for games/complex graphics |
| **Three.js** | 3D library, unnecessary complexity for 2D photo editing |
| **Redux** | Too much boilerplate for a client-side-only photo editor |
| **Recoil** | Facebook deprecated, use Jotai or Zustand instead |
| **CSS filters on video** | Performance issues, not real-time enough for smooth preview |
| **Server-side image processing** | User requirement specifies client-side only |

---

## Installation

```bash
# Create Next.js project
npx create-next-app@latest photobooth --typescript --tailwind --app --src-dir

# Core dependencies
npm install fabric@^6.9.0 react-webcam@^7.2.0 html-to-image@^1.11.0 jspdf@^4.0.0

# State & animation
npm install zustand@^5.0.0 motion@^12.0.0

# Utilities
npm install react-dropzone@^14.3.0 clsx tailwind-merge lucide-react file-saver

# Types (dev)
npm install -D @types/file-saver
```

---

## Next.js Configuration Notes

### Client Components for Canvas

All canvas-related code must use `"use client"` directive:

```typescript
// app/components/PhotoEditor.tsx
"use client";

import { useEffect, useRef } from 'react';
import * as fabric from 'fabric'; // v6 ES module import
```

### Webpack Configuration

For Fabric.js with Next.js, add to `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    config.externals = [...(config.externals || []), { canvas: 'canvas' }];
    return config;
  },
};

module.exports = nextConfig;
```

### Strict Mode Consideration

Fabric.js canvas disposal can conflict with React Strict Mode (double-mount in development). Either:
1. Properly implement cleanup in useEffect
2. Or disable `reactStrictMode` in `next.config.js` (not recommended)

---

## Architecture Implications

This stack supports:

1. **Client-side only processing** - All libraries work in browser, no server needed for image manipulation
2. **Real-time video effects** - glfx.js WebGL processing at 60fps for virtual ring light
3. **Interactive canvas editing** - Fabric.js for stickers, text, filters on captured photos
4. **High-quality export** - html-to-image + jsPDF for print-ready outputs at various DPI
5. **Polished UX** - Motion animations + Tailwind v4 for Pinterest aesthetic

---

## Sources

### Official Documentation (HIGH confidence)
- [Next.js 15.5 Release Notes](https://nextjs.org/blog/next-15-5)
- [Tailwind CSS v4.0 Announcement](https://tailwindcss.com/blog/tailwindcss-v4)
- [Fabric.js v6 Migration Guide](https://fabricjs.com/docs/old-docs/upgrade-guide/)
- [glfx.js Documentation](https://evanw.github.io/glfx.js/docs/)
- [Motion (Framer Motion) Documentation](https://motion.dev/)

### NPM Package Pages (HIGH confidence)
- [react-webcam](https://www.npmjs.com/package/react-webcam) - v7.2.0, 307K weekly downloads
- [fabric](https://www.npmjs.com/package/fabric) - v6.9.0, 237K weekly downloads
- [html-to-image](https://www.npmjs.com/package/html-to-image) - v1.11.13, 1.6M monthly downloads
- [jspdf](https://www.npmjs.com/package/jspdf) - v4.0.0, 4.9M weekly downloads
- [zustand](https://zustand.docs.pmnd.rs/getting-started/comparison) - Official comparison docs
- [react-dropzone](https://www.npmjs.com/package/react-dropzone) - v14.3.8

### Community Research (MEDIUM confidence)
- [Fabric.js vs Konva.js Comparison](https://dev.to/lico/react-comparison-of-js-canvas-libraries-konvajs-vs-fabricjs-1dan)
- [State Management in 2025](https://dev.to/hijazi313/state-management-in-2025-when-to-use-context-redux-zustand-or-jotai-2d2k)
- [HTML-to-Image Solutions 2025](https://portalzine.de/best-html-to-canvas-solutions-in-2025/)
- [WebGL Real-Time Effects](https://web.dev/articles/manipulating-live-effects)
