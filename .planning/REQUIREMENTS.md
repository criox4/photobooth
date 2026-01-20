# Requirements: Photobooth

**Defined:** 2025-01-19
**Core Value:** Bring the playful, memorable photobooth experience to anyone with a webcam — no physical booth required.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Capture

- [x] **CAPT-01**: User can access webcam with proper permission handling across browsers
- [x] **CAPT-02**: User sees 3-second countdown before each photo with visual feedback
- [x] **CAPT-03**: User triggers first photo, remaining 3 fire automatically (hybrid capture)
- [x] **CAPT-04**: User can preview captured photos and retake any shot before proceeding
- [x] **CAPT-05**: User can adjust virtual ring light with brightness, warmth, and color tint controls

### Editor

- [x] **EDIT-01**: User can apply filters to photos (B&W, sepia, vintage, original)
- [x] **EDIT-02**: Photos automatically arranged in 2x6" classic vertical strip layout

### Export

- [x] **EXPO-01**: User can download completed photostrip as PNG
- [x] **EXPO-02**: User can download completed photostrip as JPG

### UI/UX

- [x] **UIUX-01**: App works on mobile devices with responsive design
- [x] **UIUX-02**: UI follows Pinterest aesthetic (soft pastels, minimalist frames, clean typography)
- [x] **UIUX-03**: Smooth animations for countdown, flash effect, and screen transitions

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Layouts

- **LAYT-01**: Multiple strip sizes (4x6" print, 4x4" square for social)

### Customization

- **CUST-01**: Custom backgrounds (solid colors, gradients, patterns)
- **CUST-02**: Drag-and-drop stickers library
- **CUST-03**: Text overlays with trendy fonts and date stamps
- **CUST-04**: Undo/redo for all edits

### Export

- **EXPO-03**: PDF export at print quality (300 DPI)

## Out of Scope

Explicitly excluded. Documented to prevent scope creep.

| Feature | Reason |
|---------|--------|
| User accounts/login | No login required — keeps experience frictionless |
| Social media direct posting | API maintenance burden, privacy concerns |
| Video capture | Different product entirely |
| Backend/gallery hosting | Cost, privacy — all processing stays client-side |
| Background removal | Requires ML, high complexity for v1 |
| Beauty/skin smoothing | Requires ML, defer to v2+ |
| Offline/PWA | Added complexity, defer to v2+ |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| CAPT-01 | Phase 2 | Complete |
| CAPT-02 | Phase 2 | Complete |
| CAPT-03 | Phase 2 | Complete |
| CAPT-04 | Phase 4 | Complete |
| CAPT-05 | Phase 3 | Complete |
| EDIT-01 | Phase 5 | Complete |
| EDIT-02 | Phase 5 | Complete |
| EXPO-01 | Phase 6 | Complete |
| EXPO-02 | Phase 6 | Complete |
| UIUX-01 | Phase 7 | Complete |
| UIUX-02 | Phase 1 | Complete |
| UIUX-03 | Phase 4 | Complete |

**Coverage:**
- v1 requirements: 12 total
- Mapped to phases: 12
- Unmapped: 0

---
*Requirements defined: 2025-01-19*
*Last updated: 2025-01-19 after roadmap creation*
