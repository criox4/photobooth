# Roadmap: Photobooth

## Milestones

- **v1.0 MVP** - Phases 1-7 (shipped 2026-01-21)
- **v1.1 Polish & Enhancement** - Phases 8-12 (in progress)

## Phases

<details>
<summary>v1.0 MVP (Phases 1-7) - SHIPPED 2026-01-21</summary>

See milestones/v1.0-ROADMAP.md for detailed phase history.

**Summary:**
- Phase 1: Project Setup
- Phase 2: Webcam Capture
- Phase 3: Virtual Ring Light
- Phase 4: Photo Review
- Phase 5: Photostrip Editor
- Phase 6: Export System
- Phase 7: Visual Polish

25 plans completed across 7 phases.

</details>

### v1.1 Polish & Enhancement (In Progress)

**Milestone Goal:** Fix known bugs, expand image controls for better photo customization, add visual polish and new stickers.

#### Phase 8: Bug Fixes

**Goal**: Clear known issues that affect user experience and export quality
**Depends on**: Phase 7 (v1.0 complete)
**Requirements**: FIX-01, FIX-02, FIX-03
**Success Criteria** (what must be TRUE):
  1. Preset tooltips appear above all other UI elements when hovering
  2. Exported images do not show sticker selection handles or transform controls
  3. Caption Style panel shows full "Slant" label without cutoff
**Plans**: 1 plan

Plans:
- [x] 08-01-PLAN.md - Fix tooltip z-index, sticker export handles, Slant label cutoff ✓

---

#### Phase 9: Basic Image Controls

**Goal**: Users can fine-tune photo appearance with standard editing controls
**Depends on**: Phase 8
**Requirements**: IMG-01, IMG-02, IMG-03
**Success Criteria** (what must be TRUE):
  1. User can adjust Contrast slider and see real-time preview on photos
  2. User can adjust Saturation slider and see real-time preview on photos
  3. User can adjust Exposure slider and see real-time preview on photos
  4. Adjusted settings are preserved in exported image
**Plans**: 2 plans

Plans:
- [x] 09-01-PLAN.md — Core utilities (ImageControls type, buildCombinedFilterString, useImageControls hook) ✓
- [x] 09-02-PLAN.md — UI panel and capture page integration ✓

---

#### Phase 10: Advanced Image Controls

**Goal**: Users can access professional-level tonal adjustments
**Depends on**: Phase 9
**Requirements**: IMG-04, IMG-05, IMG-06
**Success Criteria** (what must be TRUE):
  1. User can adjust Shadows slider to lighten or darken dark areas
  2. User can adjust Highlights slider to control bright areas
  3. User can adjust Black Point slider to set the darkest tone
  4. All advanced controls work in combination with basic controls
**Plans**: 1 plan

Plans:
- [x] 10-01-PLAN.md — Advanced tone controls (Shadows, Highlights, Black Point) with UI and integration ✓

---

#### Phase 11: Preset Enhancement & Visual Polish

**Goal**: Presets use full control range and landing page has animated background
**Depends on**: Phase 10
**Requirements**: IMG-07, VIS-01, VIS-02
**Success Criteria** (what must be TRUE):
  1. Quick Presets produce visually distinct results using contrast/saturation/exposure
  2. Landing page star background animates with subtle twinkle or drift effect
  3. Sticker category formerly called "Cursed" now displays as "Moods"
**Plans**: 1 plan

Plans:
- [x] 11-01-PLAN.md — Enhanced presets with image controls, star twinkle animation, Moods category rename ✓

---

#### Phase 12: Sticker Expansion

**Goal**: Users have more creative options with expanded sticker library
**Depends on**: Phase 8 (export fix must be complete)
**Requirements**: STK-01, STK-02
**Success Criteria** (what must be TRUE):
  1. Space sticker category contains additional stickers beyond v1.0 set
  2. At least one new sticker category is available in the sticker picker
  3. New stickers export correctly without visual artifacts
**Plans**: 1 plan

Plans:
- [ ] 12-01-PLAN.md — Create 21 new stickers (6 Space, 5 Food, 5 Nature, 5 Love) + register metadata

---

## Progress

**Execution Order:** Phases 8-12 execute sequentially.

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1-7 | v1.0 | 25/25 | Complete | 2026-01-21 |
| 8. Bug Fixes | v1.1 | 1/1 | Complete | 2026-01-22 |
| 9. Basic Image Controls | v1.1 | 2/2 | Complete | 2026-01-22 |
| 10. Advanced Image Controls | v1.1 | 1/1 | Complete | 2026-01-22 |
| 11. Preset & Visual Polish | v1.1 | 1/1 | Complete | 2026-01-23 |
| 12. Sticker Expansion | v1.1 | 0/1 | Not started | - |

---
*v1.1 roadmap created: 2026-01-22*
