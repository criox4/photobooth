# Phase 11: Preset Enhancement & Visual Polish - Context

**Gathered:** 2026-01-23
**Status:** Ready for planning

<domain>
## Phase Boundary

Enhance Quick Presets to use the full image control range (basic + advanced), add animated star background to landing page, and rename "Cursed" sticker category to "Moods". No new controls or stickers — those are other phases.

</domain>

<decisions>
## Implementation Decisions

### Preset look & feel
- Dramatic effects — presets should be bold, Instagram-filter-style transformations
- Full range — presets adjust all controls including shadows/highlights/black point for richer effects
- Starting point + Custom behavior: preset sets all values, any manual slider change switches display to "Custom" but keeps adjustments

### Preset scope
- Claude's discretion: determine whether each preset should also affect light settings (ring light color/intensity) or just image controls — pick what makes sense per preset

### Star animation style
- Twinkle effect — stars fade in/out at random intervals, classic night sky feel
- Noticeable but calm intensity — users notice it, adds atmosphere, but doesn't compete with UI

### Star animation scope
- Claude's discretion: determine which pages with star backgrounds get the animation (landing page definitely, others as appropriate)

### Claude's Discretion
- Whether presets affect light settings (per-preset decision)
- Which pages get star animation beyond landing page
- Accessibility handling for reduced motion preferences
- Preset naming/presentation (keep or update current names)

</decisions>

<specifics>
## Specific Ideas

- Presets should feel like Instagram filters — distinct and recognizable
- Star animation should add atmosphere without being distracting
- "Cursed" category renamed to "Moods" (per requirements)

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 11-preset-visual-polish*
*Context gathered: 2026-01-23*
