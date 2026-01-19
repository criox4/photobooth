# Phase 2: Camera Capture Core - Context

**Gathered:** 2026-01-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Webcam access with a hybrid capture sequence — user manually triggers first photo, then remaining three fire automatically with countdown. Includes permission handling for all camera states. Virtual ring light and photo review/retake are separate phases.

</domain>

<decisions>
## Implementation Decisions

### Camera Interface
- Centered card layout for viewfinder (not full-bleed)
- Rule of thirds grid overlay for composition guidance
- Thumbnail preview slots visible alongside viewfinder showing captured photos
- Claude's discretion: thumbnail placement (horizontal below vs vertical side panel)

### Countdown Design
- Animated digits that scale/fade with motion between 3-2-1
- White numbers with shadow for readability on any background
- Prominent size (~30-40% of viewfinder height) — large but not overwhelming
- Sound: silent by default for core capture (sound customization is a future settings feature)

### Capture Flow Feel
- Multiple trigger options: spacebar OR tap capture button for first photo
- Frame freeze effect when photo captured (viewfinder freezes momentarily)
- Auto-advance to review screen after 4th photo captured (brief delay)
- Claude's discretion: interval timing between automatic shots (conventional photobooth pacing)

### Permission States
- Loading: Animated camera icon while waiting for permission
- Denied: Friendly explanation of why camera is needed + instructions to enable in browser settings
- No camera: Clear message "No camera detected" with suggestion to connect one
- Claude's discretion: when to show retry button (where it makes sense vs edge cases)

### Claude's Discretion
- Thumbnail slot placement around viewfinder
- Exact interval between automatic shots (3-5 seconds typical)
- Retry button logic for different error states
- Animation easing and timing details

</decisions>

<specifics>
## Specific Ideas

- Grid overlay like professional camera composition guides
- Frame freeze gives users visual confirmation of what was captured
- Multiple trigger options (spacebar + button) for flexibility — especially useful for self-timers

</specifics>

<deferred>
## Deferred Ideas

- Sound settings (beeps, shutter sounds) — mentioned as future settings/preferences feature
- Photo upload as alternative when no camera found — out of scope for core capture

</deferred>

---

*Phase: 02-camera-capture-core*
*Context gathered: 2026-01-19*
