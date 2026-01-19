# Photobooth

## What This Is

A web-based photobooth application that lets anyone recreate the fun, nostalgic photobooth experience at home. Users capture four consecutive photos, customize their photostrip with Pinterest-aesthetic templates and decorations, and export in multiple sizes for social sharing or printing.

## Core Value

Bring the playful, memorable photobooth experience to anyone with a webcam — no physical booth required.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] Webcam capture with 4-photo sequence (hybrid trigger: user starts, auto-countdown for remaining 3)
- [ ] Virtual ring light with visible UI ring + real-time lighting correction (warm, cool, natural, vibrant colors)
- [ ] Customizable photostrips with backgrounds (solid colors, gradients, patterns)
- [ ] Multiple frame layouts (vertical strip, grid, overlapping arrangements)
- [ ] Decorative elements (stickers, borders, text overlays, date stamps)
- [ ] Photo filters (B&W, vintage, etc.)
- [ ] Export in multiple formats (PNG, JPG, PDF)
- [ ] Multiple strip sizes (2x6 inch classic, 4x6 inch print, 4x4 square)
- [ ] Pinterest-aesthetic design throughout (soft pastels, minimalist frames, trendy typography, organic textures)
- [ ] Smooth transitions between captures
- [ ] Instant preview capabilities
- [ ] Deployed and shareable via URL

### Out of Scope

- Mobile native apps — web-first, responsive design only
- User accounts/authentication — no login required
- Cloud storage of photos — all processing client-side, user exports locally
- Video recording — photos only
- Social media direct posting — export files, user shares manually

## Context

**Project type:** Portfolio/learning project — needs polished code and impressive visual execution.

**Target users:** Anyone who wants the photobooth vibe at home. Works for casual personal use (friends hanging out) and events (parties, weddings with a shared laptop setup).

**Design language — Pinterest aesthetic:**
- Soft pastel colors (blush pink, sage green, lavender, cream)
- Minimalist frames (thin borders, generous white space, clean lines)
- Trendy typography (handwritten fonts, aesthetic quotes, date stamps)
- Organic textures (paper textures, subtle grain, soft shadows)

**The experience should feel:** Playful yet polished. Smooth and responsive. Intuitive enough that anyone can create a photostrip without instructions.

## Constraints

- **Tech stack**: React/Next.js — modern, well-documented, strong portfolio signal
- **Browser APIs**: WebRTC for camera access, Canvas for image manipulation
- **Client-side**: All photo processing happens in browser — no server-side image handling
- **Browser support**: Modern browsers (Chrome, Firefox, Safari, Edge)

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| React/Next.js stack | Portfolio relevance, modern ecosystem, SSR capabilities | — Pending |
| Client-side only processing | Simpler architecture, no server costs, privacy-friendly | — Pending |
| Hybrid capture trigger | Gives user control to start, maintains momentum for remaining shots | — Pending |
| Ring light as UI + real filter | Premium feel, actually improves photo quality | — Pending |
| Three preset sizes (2x6, 4x6, 4x4) | Covers classic strip, standard print, and social formats | — Pending |

---
*Last updated: 2025-01-19 after initialization*
