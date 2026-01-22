# Photobooth

## What This Is

A web-based photobooth application that lets anyone recreate the fun, nostalgic photobooth experience at home. Users capture four consecutive photos with real-time lighting adjustments, customize their photostrip with filters, backgrounds, and stickers, and export in high-quality PNG/JPG formats.

## Core Value

Bring the playful, memorable photobooth experience to anyone with a webcam — no physical booth required.

## Current State

**Shipped:** v1.0 MVP (2026-01-21)

The application is fully functional with:
- Webcam capture with 3-second countdown and hybrid 4-photo sequence
- Virtual ring light with brightness, warmth, and color tint controls
- Photo review with retake workflow
- Photostrip editor with 4 filters, 4 layouts, 12 backgrounds
- Drag-and-drop sticker system with 10 kawaii/space stickers
- High-quality PNG/JPG export at 1200px width
- Space-inspired visual design with star background and neon accents

**Tech stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, react-konva
**LOC:** ~7,491 TypeScript

## Requirements

### Validated

- Webcam capture with 4-photo hybrid trigger — v1.0
- Virtual ring light with brightness/warmth/tint controls — v1.0
- 3-second countdown with visual feedback — v1.0
- Photo preview and retake capability — v1.0
- Photo filters (B&W, sepia, vintage, original) — v1.0
- Classic 2x6" vertical strip layout — v1.0
- PNG export — v1.0
- JPG export — v1.0
- Responsive mobile design — v1.0
- Pinterest aesthetic design system (evolved to space theme) — v1.0
- Smooth animations (countdown, flash, transitions) — v1.0
- Customizable backgrounds (12 options) — v1.0 (bonus)
- Drag-and-drop stickers — v1.0 (bonus)

### Active

**Milestone v1.1: Polish & Enhancement**

Bug fixes:
- Fix preset tooltip z-index (names appearing behind elements)
- Fix sticker selection handles appearing in exported image
- Fix Caption Style panel overflow (Slant label cut off)

Enhancements:
- Expanded image controls (Contrast, Saturation, Exposure, Shadows, Highlights, Black Point)
- Improved presets using new image controls
- Animated star background on landing page
- Rename "Cursed" sticker category to "Moods"
- Expand sticker library (space theme, new categories)

### Out of Scope

- Mobile native apps — web-first, responsive design only
- User accounts/authentication — no login required
- Cloud storage of photos — all processing client-side, user exports locally
- Video recording — photos only
- Social media direct posting — export files, user shares manually
- Background removal — requires ML, high complexity
- Beauty/skin smoothing — requires ML
- Offline/PWA — added complexity

## Context

**Project type:** Portfolio/learning project — polished code and impressive visual execution.

**Target users:** Anyone who wants the photobooth vibe at home. Works for casual personal use (friends hanging out) and events (parties, weddings with a shared laptop setup).

**Design evolution:** Started with Pinterest aesthetic (soft pastels, minimalist frames), evolved to space-inspired theme with dark background, neon accents, kawaii characters, and stickers.

## Constraints

- **Tech stack**: Next.js 16 / React 19 — modern, well-documented, strong portfolio signal
- **Browser APIs**: WebRTC for camera access, Canvas for image manipulation
- **Client-side**: All photo processing happens in browser — no server-side image handling
- **Browser support**: Modern browsers (Chrome, Firefox, Safari, Edge)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React/Next.js stack | Portfolio relevance, modern ecosystem, SSR capabilities | Good |
| Client-side only processing | Simpler architecture, no server costs, privacy-friendly | Good |
| Hybrid capture trigger | Gives user control to start, maintains momentum for remaining shots | Good |
| Ring light as UI + real filter | Premium feel, actually improves photo quality | Good |
| Konva for stickers | React-friendly canvas library for drag/resize/rotate | Good |
| Space theme pivot | More distinctive than Pinterest aesthetic, better for portfolio | Good |

---

*Last updated: 2026-01-22 after v1.1 milestone started*
