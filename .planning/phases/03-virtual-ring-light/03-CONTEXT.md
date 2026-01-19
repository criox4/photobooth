# Phase 3: Virtual Ring Light - Context

**Gathered:** 2026-01-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Real-time lighting enhancement on webcam feed. Users can adjust brightness, warmth, and color tint through controls that affect both the live preview and captured photos. This phase does not include filters (Phase 5) or post-capture editing.

</domain>

<decisions>
## Implementation Decisions

### Control Layout
- Floating panel beside the viewfinder, can be collapsed/expanded
- Panel starts expanded by default — user sees controls immediately
- Sliders labeled with icons + text (e.g., sun icon with "Brightness")
- Reference: macOS Edge Light feature — that subtle ambient glow aesthetic

### Claude's Discretion (Control Layout)
- Panel placement (left vs right of viewfinder)

### Light Presets
- Presets + manual sliders — presets as starting points, sliders to fine-tune
- 5-6 presets for variety (e.g., Natural, Warm, Cool, Golden Hour, Studio, Soft)
- Displayed as thumbnail swatches showing color temperature of each preset

### Claude's Discretion (Light Presets)
- Default/starting preset selection
- Exact preset names and values

### Visual Feedback
- Ambient glow around viewfinder (like macOS Edge Light)
- Glow color is dynamic — shifts based on warmth/tint settings
- Toggle switch for before/after comparison (enhanced vs original)

### Claude's Discretion (Visual Feedback)
- Toggle switch placement (in panel vs on viewfinder)

### Tint Options
- Warmth slider (cool to warm spectrum) plus accent tint colors
- Accent tints layer on top of warmth setting
- Tint intensity is adjustable via slider — user controls how strong

### Claude's Discretion (Tint Options)
- Number and selection of accent tint colors (guided by design system palette)
- Tint swatch display format (color circles vs mini previews)

</decisions>

<specifics>
## Specific Ideas

- "I want the feature like Edge Light function in macOS" — that subtle ambient glow around the camera/display area
- Floating panel aesthetic should feel modern and unobtrusive
- The glow should feel like actual light emanating, not just a border effect

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 03-virtual-ring-light*
*Context gathered: 2026-01-19*
