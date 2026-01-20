# Phase 7: Visual Design Overhaul - Context

**Gathered:** 2026-01-20
**Status:** Ready for planning

<domain>
## Phase Boundary

Transform the app from Pinterest pastels to a vibrant space-inspired aesthetic. This includes a new color system, decorative illustrations, themed UI components, playful character graphics, and a sticker overlay feature for photostrips. Desktop-first — mobile companion device feature is deferred.

</domain>

<decisions>
## Implementation Decisions

### Background & Atmosphere
- Dark space background with subtle star particles (near-black base)
- Not animated — static cosmic backdrop
- Creates immersive, focused environment for photobooth

### Color Palette
- Multi-color neon accents: pink, cyan, orange, yellow
- Full rainbow energy for interactive elements
- High contrast against dark background

### Decorative Elements
- Rich illustrations throughout: planets, rockets, nebulas, comets
- Playful and detailed like the space landing page references
- Balance decoration with photobooth being the focal point

### Character Graphics (Kawaii Style)
- Simple line-art characters with expressive poses
- Pink blush accents, minimal but charming
- Use in:
  - Empty/loading states (waiting for camera, no photos)
  - Decorative accents scattered around UI
  - Sticker overlays for photostrips

### Typography
- Playful display font for headings
- Fun, slightly quirky character
- Body text can remain clean/readable

### Photostrip Editor Themes
- Add both simple AND playful theme options
- User chooses between minimal backgrounds and space-themed backgrounds
- Variety for different moods

### Sticker Overlays (New Feature)
- Users can add character graphics to their photostrips
- Placement/interaction approach: Claude's discretion (likely tap-to-place with drag positioning)
- Stickers export with the final image

### Touch Interactions (Desktop-focused)
- Claude's discretion on:
  - Swipe gesture behavior in filter carousel
  - Tap target sizing (44-48px range)
  - Tap feedback style
  - Shutter button interaction

### Claude's Discretion
- Button/control styling (gradients vs pills vs glass morphism)
- Ring light UI integration with space theme
- Sticker placement UX details
- Animation and transition timing
- Specific font selection for playful display

</decisions>

<specifics>
## Specific Ideas

- Reference: Space/rocket landing pages with deep purple, neon pink/cyan, illustrated planets and rockets
- Reference: Kawaii character expressions — simple line art, expressive poses, pink blush marks
- "Rich illustrations" — not minimal, embrace the playful detailed cosmic aesthetic
- Photostrip backgrounds should offer choice: simple OR playful themed options

</specifics>

<deferred>
## Deferred Ideas

- **Phone as companion/remote device** — Use phone to trigger captures on desktop Mac. Requires device pairing, QR codes, real-time connection. Separate phase.
- **Mobile-optimized standalone experience** — Full photobooth on mobile. Current focus is desktop-first.
- **iOS Safari specific handling** — Deferred with mobile scope

</deferred>

---

*Phase: 07-visual-design-overhaul*
*Context gathered: 2026-01-20*
