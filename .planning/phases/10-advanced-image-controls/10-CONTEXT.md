# Phase 10: Advanced Image Controls - Context

**Gathered:** 2026-01-22
**Status:** Ready for planning

<domain>
## Phase Boundary

Professional-level tonal adjustments: Shadows, Highlights, and Black Point sliders that work alongside basic controls (Exposure, Contrast, Saturation). Users can fine-tune specific tonal ranges for better photo customization.

</domain>

<decisions>
## Implementation Decisions

### Slider Behavior
- Center neutral position (0 in middle), matching basic controls
- Narrower range: ±50 (vs ±100 for basic) — prevents over-correction
- Independent operation — no auto-compensation between controls
- Individual reset buttons appear when modified, same pattern as basic controls

### UI Organization
- Same panel as basic controls, with separate section
- Section headers: "Adjustments" (basic) and "Tone" (advanced)
- Tone section collapsed by default — less overwhelming for casual users
- Collapsed section header shows count of modified controls: "Tone (2)"

### Control Relationships
- Quick Preset selection resets ALL image controls (basic + advanced)
- Single "Reset All" button resets everything (both sections)
- Section headers track modification counts separately (not combined in panel header)
- Filter application order: Claude's discretion based on CSS filter behavior

### Visual Feedback
- Dot indicator next to label when slider is modified (matches basic pattern)
- Value display: offset from neutral (+20, -15, 0) — same format as basic
- Hover tooltips explaining each control: "Shadows: Adjust brightness of dark areas"
- Slider visual treatment: Claude's discretion

### Claude's Discretion
- Filter application order (basic first vs advanced first)
- Slider track visual treatment (gradient backgrounds or plain)
- Exact tooltip wording
- Hover state styling

</decisions>

<specifics>
## Specific Ideas

- "Tone" section name chosen to describe function rather than skill level
- Narrower ±50 range emphasizes these are subtle, professional adjustments
- Collapsed by default positions these as "power user" features

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 10-advanced-image-controls*
*Context gathered: 2026-01-22*
