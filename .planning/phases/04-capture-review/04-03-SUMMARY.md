---
phase: 04-capture-review
plan: 03
status: complete
commits:
  - 4639e57: "feat(04-03): add PhotoSlot with hover retake overlay"
  - 45914e0: "feat(04-03): add RetakeComparison side-by-side component"
  - aebb479: "feat(04-03): integrate full capture-to-review flow"
  - f860be2: "feat(04-03): enhance edge glow and improve light panel UX"
  - 7f6b126: "feat(04-03): implement dark studio mode with full-viewport ring light"
  - 2132047: "feat(04-03): enhance studio mode UX with split panels and more presets"
  - 598bd5a: "fix(04-03): only show edge glow after camera access granted"
  - d77031e: "feat(04-03): comprehensive studio UI redesign"
  - c107676: "feat(04-03): ring light effect like macOS + larger UI elements"
  - ac6510a: "fix(04-03): correct ring light positioning to fill viewport"
  - fc1bbb3: "feat(04-03): increase ring light and camera viewfinder size"
  - e8d5118: "fix(04-03): set ring light inset to 36px"
  - 606c6b5: "fix(04-03): presets only change brightness/warmth, preserve ring light"
---

# Plan 04-03 Summary: Capture Review Integration + Studio Mode

## What Was Built

### Core Review Components
1. **PhotoSlot** (`src/components/review/photo-slot.tsx`)
   - Photo with hover overlay showing "Retake" button
   - Dark mode support via `dark` prop
   - Smooth opacity transitions

2. **RetakeComparison** (`src/components/review/retake-comparison.tsx`)
   - Side-by-side comparison of original vs new photo
   - "Keep Original" and "Use New" buttons
   - Dark mode styling

3. **Capture Page Integration** (`src/app/capture/page.tsx`)
   - Full state machine integration (idle → capturing → reviewing → retaking → comparing)
   - Shutter sound with mute toggle
   - Flash overlay on each capture
   - Keyboard shortcut (Space) to start capture
   - Photo thumbnails with progress indicators

### Dark Studio Mode (Major Enhancement)
4. **StudioLayout** (`src/components/layout/studio-layout.tsx`)
   - Dark immersive background (oklch purple-black)
   - macOS-style ring light effect with visible border + glow
   - Ring light only shows when color selected AND intensity > 0
   - 36px inset from viewport edges
   - Prominent "Exit" button (top-left)

5. **LightPanel** (`src/components/camera/light-panel.tsx`)
   - Tabbed interface: Image | Ring Light | Tips
   - Glass morphism styling with backdrop blur
   - 10 image presets (Natural, Warm, Cool, Golden Hour, Studio, Soft, Bright, Moody, Sunset, Arctic)
   - 13 ring light colors
   - Intensity slider (disabled until color selected)
   - Compare toggle for original preview
   - Photo tips section

6. **UI Component Updates**
   - CameraPermission: Glass card styling for dark mode
   - PhotoThumbnails: Larger numbers, checkmarks on completed, pulsing on active
   - CaptureButton: Hot pink styling for dark theme
   - All components support `dark` prop

### Key Behaviors
- Ring light is OFF by default (requires selecting color + setting intensity)
- Image presets only change brightness/warmth, preserving ring light settings
- Glow only activates after camera access granted
- Keyboard hint shows styled "Space" badge
- Larger UI elements throughout (w-96 panel, 56px buttons, 24px slider thumbs)

## Files Modified
- `src/app/capture/page.tsx` - Main capture page with full flow
- `src/components/layout/studio-layout.tsx` - Dark studio layout with ring light
- `src/components/camera/light-panel.tsx` - Tabbed control panel
- `src/components/camera/camera-permission.tsx` - Permission UI dark mode
- `src/components/camera/photo-thumbnails.tsx` - Enhanced thumbnails
- `src/components/camera/capture-button.tsx` - Dark theme styling
- `src/components/review/photo-slot.tsx` - NEW: Hover retake overlay
- `src/components/review/retake-comparison.tsx` - NEW: Side-by-side comparison
- `src/components/review/photo-grid.tsx` - Updated with PhotoSlot
- `src/lib/filter-utils.ts` - Added more presets
- `src/hooks/use-light-settings.ts` - Presets preserve ring light settings
- `src/app/globals.css` - Studio dark theme colors

## Verification
- [x] Full capture → review → retake → compare → continue flow works
- [x] Ring light effect like macOS with visible border
- [x] Ring light off by default
- [x] Presets don't affect ring light settings
- [x] Shutter sound plays on capture (mutable)
- [x] Flash effect on each capture
- [x] Dark studio mode immersive experience
- [x] Larger, more accessible UI elements

## Requirements Satisfied
- CAPT-04: Retake individual photos with comparison
- UIUX-03: Visual feedback (flash, sound, ring light)
