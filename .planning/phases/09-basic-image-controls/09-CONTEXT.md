# Phase 9: Basic Image Controls - Context

**Gathered:** 2026-01-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can fine-tune photo appearance during capture with Contrast, Saturation, and Exposure sliders. These controls affect the webcam preview in real-time and are applied to captured photos. Advanced controls (Shadows, Highlights, Black Point) are Phase 10.

</domain>

<decisions>
## Implementation Decisions

### Slider UI Design
- Individual reset icon per slider plus a "Reset All" button
- Sliders grouped under "Basic" heading (anticipating "Advanced" section in Phase 10)
- Small dot indicator appears next to label when slider has been adjusted from default

### Claude's Discretion (Slider UI)
- How to display current values (inline, on thumb, etc.)

### Preview Behavior
- Controls apply during photo capture (not in editor)
- Real-time preview updates immediately while dragging sliders
- Quick Presets override manual slider values — selecting a preset resets sliders to that preset's values

### Claude's Discretion (Preview)
- Whether settings persist between sessions

### Panel Placement
- Image controls section placed below Quick Presets
- Section is collapsible with toggle, starts expanded
- Labeled as "Basic" to distinguish from future "Advanced" section

### Claude's Discretion (Placement)
- Whether collapsed header shows modified count
- Reset All button position (header vs below sliders)

</decisions>

<specifics>
## Specific Ideas

- User clarified these are capture-time controls (affecting webcam preview), not post-capture editing
- "Basic" label sets up for Phase 10's "Advanced" section

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 09-basic-image-controls*
*Context gathered: 2026-01-22*
