---
phase: 04-capture-review
plan: 02
subsystem: capture-review
tags: [state-machine, photo-grid, layout, localStorage]

dependency-graph:
  requires: [02-02, 04-01]
  provides: [review-states, photo-grid, layout-switcher]
  affects: [04-03, 05-xx]

tech-stack:
  added: []
  patterns:
    - retake-context-ref: Track retake state through async capture flow
    - layout-persistence: localStorage for user preference across sessions
    - hydration-safe-state: Initialize state on mount to avoid SSR mismatch

key-files:
  created:
    - src/components/review/photo-grid.tsx
    - src/components/review/layout-switcher.tsx
  modified:
    - src/hooks/use-capture-sequence.ts
    - src/app/globals.css

decisions:
  - id: retake-context-ref
    choice: Use ref to track retake context through capture
    rationale: Capture flow is async with timeouts; state would be stale in closure
  - id: hydration-layout
    choice: Load layout from localStorage in useEffect, not initializer
    rationale: Avoid hydration mismatch between server and client

metrics:
  duration: 2 min
  completed: 2026-01-19
---

# Phase 04 Plan 02: Review States & Photo Grid Summary

Extended capture state machine for review flow and created photo display components with layout switching.

## One-liner

Review states (reviewing/retaking/comparing) in useCaptureSequence with PhotoGrid supporting grid/vertical/horizontal layouts via localStorage persistence.

## What Was Built

### Task 1: Extended useCaptureSequence Hook

**Commit:** `a8e5657`

Added three new states to the SequenceState discriminated union:
- `reviewing`: Shows all 4 photos for user inspection
- `retaking`: Single-photo capture in progress for replacement
- `comparing`: Side-by-side view of original vs new photo

New methods:
- `startRetake(photoIndex)`: Initiates single-photo capture flow
- `confirmRetake(useNew)`: Accepts or rejects the retaken photo
- `finishReview()`: Transitions to complete state

Key implementation detail: Used `retakeContextRef` to track retake context through the async capture flow, since closures in setTimeout would have stale state.

### Task 2: PhotoGrid and LayoutSwitcher Components

**Commit:** `0d707fa`

**LayoutSwitcher** (`src/components/review/layout-switcher.tsx`):
- Three layout modes: grid (2x2), vertical strip, horizontal row
- Inline SVG icons following project pattern
- Active state with blush color, inactive with cream/sage

**PhotoGrid** (`src/components/review/photo-grid.tsx`):
- Renders photos in selected layout mode
- localStorage persistence for layout preference
- Staggered fly-in animation (100ms delay per photo)
- Hydration-safe state initialization

**globals.css**:
- Added `fly-in` keyframes animation
- Added `--animate-fly-in` theme token

## How It Works

```
Capture Flow:
idle -> countdown -> capturing -> interval (3x) -> reviewing
                                                       |
                                                       v
Review Flow:                             startRetake() -> retaking -> countdown -> capturing -> comparing
                                                                                                  |
                                                          confirmRetake(true) -> reviewing (updated photo)
                                                          confirmRetake(false) -> reviewing (keep original)
                                                                                        |
                                                                           finishReview() -> complete
```

## Decisions Made

| Decision | Rationale |
|----------|-----------|
| retakeContextRef for tracking | Capture flow uses setTimeout; regular state would be stale in closures |
| useEffect for localStorage read | Avoid Next.js hydration mismatch (server doesn't have localStorage) |
| 100ms stagger on fly-in | Creates pleasant cascading entrance effect per CONTEXT.md |

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

1. Dev server starts: PASS
2. TypeScript compiles: PASS (`npm run build` succeeds)
3. useCaptureSequence has new states: PASS (reviewing, retaking, comparing)
4. useCaptureSequence has new methods: PASS (startRetake, confirmRetake, finishReview)
5. PhotoGrid exports correctly: PASS
6. LayoutSwitcher exports correctly: PASS
7. Fly-in animation defined: PASS

## Next Phase Readiness

**Ready for 04-03:** Retake Flow & Compare Screen

The review states and PhotoGrid are in place. Next plan will:
- Add retake overlay on photo hover
- Implement compare screen UI
- Connect startRetake/confirmRetake to UI interactions

**Dependencies satisfied:**
- SequenceState has reviewing/retaking/comparing statuses
- startRetake, confirmRetake, finishReview methods available
- PhotoGrid accepts onRetake prop (unused until 04-03)
