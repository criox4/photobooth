# Phase 4: Capture Review - Context

**Gathered:** 2026-01-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can review their 4 captured photos and retake any before proceeding to editing. Includes smooth transitions between capture and review screens, and flash effect when photos are captured.

</domain>

<decisions>
## Implementation Decisions

### Photo grid layout
- All three layout options available: 2x2 grid, vertical strip, horizontal row
- User can switch between layouts via icon toggle buttons
- No sequence numbers on photos — position alone indicates order

### Retake interaction
- Hover/tap on photo reveals retake button (not immediate camera on tap)
- After retaking, show side-by-side comparison (old vs new)
- "Keep Original" and "Use New" buttons below comparison to choose

### Screen transitions
- Photos fly in from viewfinder position to their grid slots
- Smooth and elegant timing (~400-600ms)
- When going back to retake, use simple fade (not reverse animation)

### Flash effect
- Edge glow flash: white glow pulses from edges of viewfinder inward
- Noticeable duration (~250-350ms) for clear visual feedback
- Camera shutter sound plays on capture, with mute option
- Brief preview (~500ms) of captured photo shown after flash before returning to viewfinder

### Claude's Discretion
- Default layout choice (likely based on screen size/orientation)
- Staggered vs simultaneous timing for photo fly-in animation
- Unlimited vs limited retakes (likely unlimited for better UX)

</decisions>

<specifics>
## Specific Ideas

- Layout switcher should use simple icons representing each layout pattern (grid, vertical lines, horizontal lines)
- The edge glow flash should feel premium and polished, matching the Pinterest aesthetic
- Compare screen for retakes should make it easy to see the difference between old and new photos

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 04-capture-review*
*Context gathered: 2026-01-19*
