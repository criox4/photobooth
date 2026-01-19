# Phase 5: Photostrip Editor - Context

**Gathered:** 2026-01-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Apply filters to captured photos and display them in the classic 2x6" vertical strip layout. Users can select from preset filters (B&W, Sepia, Vintage, Original), customize the strip background color, and add a custom caption. Filters apply to all 4 photos simultaneously.

</domain>

<decisions>
## Implementation Decisions

### Filter controls
- Swipeable carousel for filter selection
- Positioned below the strip preview
- Filter preview applies to all 4 photos simultaneously as user swipes
- Fixed presets only (no intensity slider) — Original, B&W, Sepia, Vintage

### Strip layout
- Photo arrangement: Claude's discretion (classic vertical stack expected)
- White polaroid-style borders around each photo (larger at bottom)
- Cream/off-white background for the strip overall
- Sharp corners everywhere (no rounded corners)

### Photo transitions
- Slide and stack animation when entering editor from review (photos slide in one by one)
- Hover effects on photos (lift or scale slightly on hover/focus)
- Soft shadow underneath strip to feel like a physical print
- Filter transition animation: Claude's discretion

### Strip customization
- Background color picker from palette (cream, blush pink, sage green, lavender)
- Fixed spacing between photos (no user control)
- Custom text field for caption at bottom of strip

### Claude's Discretion
- Exact photo arrangement (vertical stack vs grid)
- Filter transition animation (crossfade vs instant)
- Specific micro-interaction timing and easing
- Font and styling for custom caption text
- Exact shadow values (use established design tokens)

</decisions>

<specifics>
## Specific Ideas

- Polaroid-style white frames around each photo — larger border at bottom like instant film
- Strip should feel like a physical print with soft shadow underneath
- Swipe through filters like Instagram/VSCO — familiar mobile pattern
- Photos animate in one by one when assembling the strip — playful and satisfying

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 05-photostrip-editor*
*Context gathered: 2026-01-20*
