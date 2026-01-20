# Phase 6: Export System - Context

**Gathered:** 2026-01-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Users can download their completed photostrip as PNG or JPG files. The export renders the full strip as shown in the editor (photos + caption + background) and saves it with a descriptive filename.

</domain>

<decisions>
## Implementation Decisions

### Download trigger
- Dropdown format selector + single "Download" button (not two separate buttons)
- Controls in fixed bottom action bar on editor page
- Quick modal preview before download shows final rendered image
- Modal has "Download", "Back to Edit" buttons

### File naming
- Auto-generated filename only (no user customization)
- Format: `photobooth-YYYY-MM-DD.png` or `.jpg`
- Multiple downloads same day: add counter suffix (photobooth-2026-01-20-2.png)
- Counter persists in localStorage across browser sessions

### Quality options
- Fixed high quality — no user quality selector
- JPG compression: 0.85-0.90 (good balance of quality and file size)
- Export includes full strip as shown: photos + caption + background

### Export feedback
- Modal stays open after successful download
- Success state: checkmark + "Downloaded!" message
- Success actions: "Back to Edit" and "Download Again" buttons
- Errors shown in modal (replace preview with error message + retry button)

### Claude's Discretion
- Export resolution/scaling approach
- Whether to show spinner during render (based on render time)
- Exact modal layout and styling
- Error message wording

</decisions>

<specifics>
## Specific Ideas

No specific requirements — open to standard approaches

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 06-export-system*
*Context gathered: 2026-01-20*
