# Photobooth

## What This Is

A web-based photobooth application that lets anyone recreate the fun, nostalgic photobooth experience at home. Users capture four consecutive photos with real-time lighting adjustments, customize their photostrip with filters, backgrounds, and stickers, and export in high-quality PNG/JPG formats.

## Core Value

Bring the playful, memorable photobooth experience to anyone with a webcam — no physical booth required.

## Current State

**Shipped:** v1.1 Polish & Enhancement (2026-01-23)

The application includes everything from v1.0 plus:
- Bug fixes (tooltip z-index, sticker export handles, caption overflow)
- Image controls (Contrast, Saturation, Exposure) with real-time preview
- Advanced tone controls (Shadows, Highlights, Black Point)
- Enhanced presets with dramatic Instagram-style effects
- Animated star background with accessibility support
- Expanded sticker library: 8 categories, 31 total stickers

**Tech stack:** Next.js 16, React 19, TypeScript, Tailwind CSS v4, react-konva
**LOC:** ~8,227 TypeScript

## Requirements

### Validated

**v1.0:**
- Webcam capture with 4-photo hybrid trigger
- Virtual ring light with brightness/warmth/tint controls
- 3-second countdown with visual feedback
- Photo preview and retake capability
- Photo filters (B&W, sepia, vintage, original)
- Classic 2x6" vertical strip layout
- PNG/JPG export
- Responsive mobile design
- Space theme design system
- Smooth animations (countdown, flash, transitions)
- Customizable backgrounds (12 options)
- Drag-and-drop stickers

**v1.1:**
- Bug fixes (tooltip, export handles, caption overflow)
- Image controls (Contrast, Saturation, Exposure)
- Advanced tone controls (Shadows, Highlights, Black Point)
- Enhanced presets with full control range
- Animated star background
- Moods category rename
- Expanded sticker library (21 new stickers, 3 new categories)

### Active

None — ready for next milestone planning.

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
| CSS custom properties for z-index | Centralized scale, easy to maintain | Good |
| Percentage-based image controls | 1:1 CSS filter mapping, intuitive values | Good |
| Opacity-only star animation | GPU accelerated, respects reduced-motion | Good |

---

*Last updated: 2026-01-23 after v1.1 milestone shipped*
