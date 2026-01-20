# Roadmap: Photobooth

## Overview

This roadmap transforms a web-based photobooth concept into a fully functional application. The journey progresses from project foundation through camera capture, virtual ring light (the key differentiator), capture review, photostrip editing, export functionality, and finally visual design overhaul. Each phase delivers a verifiable, coherent capability that builds toward the core value: bringing the playful photobooth experience to anyone with a webcam.

## Phases

**Phase Numbering:**
- Integer phases (1, 2, 3): Planned milestone work
- Decimal phases (2.1, 2.2): Urgent insertions (marked with INSERTED)

Decimal phases appear between their surrounding integers in numeric order.

- [x] **Phase 1: Foundation** - Project setup with Next.js, Tailwind, and Pinterest aesthetic base
- [x] **Phase 2: Camera Capture Core** - Webcam access, countdown, and hybrid 4-photo capture sequence
- [x] **Phase 3: Virtual Ring Light** - Real-time lighting enhancement on webcam feed
- [x] **Phase 4: Capture Review** - Preview captured photos, retake any shot, smooth transitions
- [x] **Phase 5: Photostrip Editor** - Photo filters and classic 2x6" strip layout assembly
- [x] **Phase 6: Export System** - Download photostrip as PNG or JPG
- [x] **Phase 7: Visual Design Overhaul** - Space theme, neon accents, kawaii characters, and sticker overlays

## Phase Details

### Phase 1: Foundation
**Goal**: Establish project infrastructure with Next.js 15.5, React 19, Tailwind CSS v4, and the Pinterest aesthetic design system
**Depends on**: Nothing (first phase)
**Requirements**: UIUX-02
**Success Criteria** (what must be TRUE):
  1. Next.js project runs locally with hot reload working
  2. Tailwind CSS configured with custom pastel color palette (blush pink, sage green, lavender, cream)
  3. Base layout component exists with Pinterest aesthetic (soft shadows, minimalist frames, clean typography)
  4. Design tokens documented for consistent use across components
**Plans**: 2 plans

Plans:
- [x] 01-01-PLAN.md — Scaffold Next.js 15 project with TypeScript, Tailwind v4, and verify dev server
- [x] 01-02-PLAN.md — Implement Pinterest design tokens and base layout/UI components

### Phase 2: Camera Capture Core
**Goal**: Users can access their webcam and capture 4 photos with countdown timing
**Depends on**: Phase 1
**Requirements**: CAPT-01, CAPT-02, CAPT-03
**Success Criteria** (what must be TRUE):
  1. User can grant camera permission with clear UI feedback for all states (granted, denied, not found)
  2. User sees 3-second countdown with visual indicator before each photo
  3. User triggers first photo manually, remaining 3 fire automatically
  4. Camera LED turns off when leaving capture screen (no memory leaks)
  5. Works on Chrome, Firefox, Safari, Edge (modern browsers)
**Plans**: 3 plans

Plans:
- [x] 02-01-PLAN.md — Camera hook with permission handling, viewfinder, and capture utility
- [x] 02-02-PLAN.md — Capture sequence hook, countdown overlay, and keyboard trigger
- [x] 02-03-PLAN.md — Capture page assembly with full 4-photo flow integration

### Phase 3: Virtual Ring Light
**Goal**: Users can enhance their photos with real-time lighting adjustments before capture
**Depends on**: Phase 2
**Requirements**: CAPT-05
**Success Criteria** (what must be TRUE):
  1. User sees brightness slider that visually changes webcam feed in real-time
  2. User sees warmth slider (cool to warm) that adjusts color temperature
  3. User sees color tint options that apply subtle lighting tones
  4. Lighting adjustments apply to captured photos (not just preview)
**Plans**: 2 plans

Plans:
- [x] 03-01-PLAN.md — Filter utilities, light settings hook, and enhanced capture with filter support
- [x] 03-02-PLAN.md — Light panel UI components, viewfinder glow, and capture page integration

### Phase 4: Capture Review
**Goal**: Users can review their 4 photos and retake any before proceeding to editing
**Depends on**: Phase 3
**Requirements**: CAPT-04, UIUX-03
**Success Criteria** (what must be TRUE):
  1. User sees all 4 captured photos displayed after capture sequence completes
  2. User can tap/click any photo to retake just that one
  3. User sees smooth animation when transitioning between capture and review screens
  4. Flash effect animation plays when photo is captured
  5. User can proceed to editor only when satisfied with all 4 photos
**Plans**: 3 plans

Plans:
- [x] 04-01-PLAN.md — Edge glow flash effect and shutter sound hook
- [x] 04-02-PLAN.md — Extended capture sequence with review states and photo grid layouts
- [x] 04-03-PLAN.md — Retake workflow, comparison UI, and capture page integration (includes dark studio mode with ring light)

### Phase 5: Photostrip Editor
**Goal**: Users can apply filters and see their photos arranged in the classic photostrip layout
**Depends on**: Phase 4
**Requirements**: EDIT-01, EDIT-02
**Success Criteria** (what must be TRUE):
  1. User can apply B&W filter to all photos
  2. User can apply sepia filter to all photos
  3. User can apply vintage filter to all photos
  4. User can reset to original (no filter)
  5. Photos display in 2x6" vertical strip layout with proper spacing and borders
**Plans**: 3 plans

Plans:
- [x] 05-01-PLAN.md — Filter presets, background picker, and caption input components
- [x] 05-02-PLAN.md — Photostrip preview and swipeable filter carousel
- [x] 05-03-PLAN.md — Editor page assembly and capture-to-editor navigation

### Phase 6: Export System
**Goal**: Users can download their completed photostrip in standard image formats
**Depends on**: Phase 5
**Requirements**: EXPO-01, EXPO-02
**Success Criteria** (what must be TRUE):
  1. User can click "Download PNG" and receive a PNG file of their photostrip
  2. User can click "Download JPG" and receive a JPG file of their photostrip
  3. Downloaded images are high quality (not blurry or pixelated)
  4. File names are descriptive (e.g., photostrip-2025-01-19.png)
**Plans**: 2 plans

Plans:
- [x] 06-01-PLAN.md — Canvas rendering utilities and download logic for all layouts
- [x] 06-02-PLAN.md — Export modal component and editor page integration

### Phase 7: Visual Design Overhaul
**Goal**: Transform the app from Pinterest pastels to a vibrant space-inspired aesthetic with sticker overlays
**Depends on**: Phase 6
**Requirements**: UIUX-01
**Success Criteria** (what must be TRUE):
  1. Dark space background with static stars visible on all pages
  2. Neon accent colors (pink, cyan, orange, yellow) used throughout UI
  3. Playful display font (DynaPuff) used for headings
  4. Kawaii characters appear in empty/loading states
  5. Space-themed photostrip backgrounds available alongside simple options
  6. Users can add stickers to their photostrips via drag-and-drop
  7. Stickers export correctly with the final image
**Plans**: 10 plans

Plans:
- [x] 07-01-PLAN.md — Theme foundation: neon colors, DynaPuff font, star background component
- [x] 07-02-PLAN.md — Kawaii character component and SVG sticker/illustration assets
- [x] 07-03-PLAN.md — Extended strip backgrounds with space themes and category picker
- [x] 07-04-PLAN.md — Neon button and empty state components
- [x] 07-05-PLAN.md — Sticker system: react-konva setup, useStickers hook, DraggableSticker
- [x] 07-06-PLAN.md — StickerCanvas overlay and StickerPicker panel
- [x] 07-07-PLAN.md — Export integration with sticker layer compositing
- [x] 07-08-PLAN.md — Home page redesign with space theme
- [x] 07-09-PLAN.md — Editor page sticker integration and star background
- [x] 07-10-PLAN.md — Capture page space theme and neon styling

## Progress

**Execution Order:**
Phases execute in numeric order: 1 -> 2 -> 3 -> 4 -> 5 -> 6 -> 7

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 2/2 | Complete | 2025-01-19 |
| 2. Camera Capture Core | 3/3 | Complete | 2025-01-19 |
| 3. Virtual Ring Light | 2/2 | Complete | 2026-01-19 |
| 4. Capture Review | 3/3 | Complete | 2026-01-20 |
| 5. Photostrip Editor | 3/3 | Complete | 2026-01-20 |
| 6. Export System | 2/2 | Complete | 2026-01-20 |
| 7. Visual Design Overhaul | 10/10 | Complete | 2026-01-21 |

---
*Roadmap created: 2025-01-19*
*Phase 1 planned: 2025-01-19*
*Phase 2 planned: 2025-01-19*
*Phase 3 planned: 2025-01-19*
*Phase 4 planned: 2026-01-20*
*Phase 5 planned: 2026-01-20*
*Phase 6 planned: 2026-01-20*
*Phase 7 planned: 2026-01-21*
*Coverage: 12/12 v1 requirements mapped*
