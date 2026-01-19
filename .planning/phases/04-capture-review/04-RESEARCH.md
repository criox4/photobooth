# Phase 4: Capture Review - Research

**Researched:** 2026-01-19
**Domain:** React animations, photo review UI, audio feedback
**Confidence:** HIGH

## Summary

This phase implements the photo review screen where users see their 4 captured photos, can retake any of them, and proceed to editing. The key technical challenges are:

1. **Animated transitions** - Photos flying from viewfinder to grid positions (FLIP animation)
2. **Layout variations** - Three display modes (2x2 grid, vertical strip, horizontal row)
3. **Retake workflow** - Side-by-side comparison with keep/use-new choice
4. **Edge glow flash** - Premium inward-pulse flash effect replacing current full-screen flash
5. **Audio feedback** - Optional shutter sound on capture

The project already uses a discriminated union state machine pattern (see `useCaptureSequence`). Extending this pattern for the review workflow is natural. For animations, the project currently uses pure CSS animations (`animate-flash`, `animate-countdown`). The choice is between continuing with CSS animations (simpler, no new dependencies) or adopting Framer Motion (more powerful for FLIP and layout animations).

**Primary recommendation:** Use CSS transitions with `transform` for simple state-based animations (flash, photo slots). Consider Framer Motion only if CSS proves insufficient for the photo fly-in animation. Prioritize matching existing patterns.

## Standard Stack

The established libraries/tools for this domain:

### Core (Already in Project)
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| React 19 | 19.2.3 | Component framework | Already in project |
| Tailwind v4 | ^4 | Styling with @theme | Already in project |
| CSS Animations | native | Keyframe-based effects | Zero dependency, performant |

### Supporting (May Add)
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| use-sound | ^4.0.3 | Audio playback hook | If shutter sound needed, wraps howler.js |
| framer-motion | ^11.x | Layout animations | Only if CSS FLIP proves insufficient |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| use-sound | Raw Web Audio API | More control, but more complex for simple sound effects |
| CSS animations | Framer Motion | More powerful, but adds ~40KB to bundle |
| Custom FLIP | react-flip-toolkit | Battle-tested, but another dependency |

**Installation (if needed):**
```bash
npm install use-sound
# Or for more complex animations:
npm install framer-motion
```

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/
│   └── capture/
│       └── page.tsx           # Extended with review state
├── components/
│   └── review/
│       ├── photo-grid.tsx     # Layout-switching grid
│       ├── layout-switcher.tsx # Toggle buttons for layouts
│       ├── photo-slot.tsx     # Individual photo with retake hover
│       ├── retake-comparison.tsx # Side-by-side old vs new
│       └── edge-flash.tsx     # Inward glow flash effect
├── hooks/
│   ├── use-capture-sequence.ts # Extended with review states
│   └── use-sound-effect.ts    # Optional: wrapper for use-sound
└── lib/
    └── capture-utils.ts       # Existing capture utilities
```

### Pattern 1: Extended State Machine for Review Flow

**What:** Extend the existing `SequenceState` discriminated union to include review states

**When to use:** When adding retake functionality that needs explicit state tracking

**Example:**
```typescript
// Extend existing SequenceState pattern from use-capture-sequence.ts
export type ReviewState =
  | { status: 'reviewing'; photos: string[] }
  | { status: 'retaking'; photoIndex: number; originalPhoto: string }
  | { status: 'comparing'; photoIndex: number; originalPhoto: string; newPhoto: string }
  | { status: 'confirmed'; photos: string[] };

// Or combine with capture sequence:
export type CaptureReviewState =
  | { status: 'idle' }
  | { status: 'countdown'; photoIndex: number; secondsRemaining: number }
  | { status: 'capturing'; photoIndex: number }
  | { status: 'interval'; photoIndex: number }
  | { status: 'complete'; photos: string[] }
  | { status: 'reviewing'; photos: string[] }
  | { status: 'retaking'; photoIndex: number; photos: string[] }
  | { status: 'comparing'; photoIndex: number; originalPhoto: string; newPhoto: string; photos: string[] };
```

### Pattern 2: CSS-Only Layout Switching

**What:** Use Tailwind classes with conditional rendering for layout modes

**When to use:** Switching between grid, vertical strip, horizontal row layouts

**Example:**
```typescript
type LayoutMode = 'grid' | 'vertical' | 'horizontal';

interface PhotoGridProps {
  photos: string[];
  layout: LayoutMode;
}

const layoutClasses: Record<LayoutMode, string> = {
  grid: 'grid grid-cols-2 gap-4',
  vertical: 'flex flex-col gap-3',
  horizontal: 'flex flex-row gap-3',
};

const slotClasses: Record<LayoutMode, string> = {
  grid: 'aspect-[3/4] w-full',
  vertical: 'aspect-[3/4] w-24',
  horizontal: 'aspect-[3/4] h-32',
};
```

### Pattern 3: Hover-Reveal Retake Button

**What:** Use CSS group hover to show retake button overlay

**When to use:** Photo slot interaction pattern

**Example:**
```typescript
// Photo slot with hover-reveal retake button
<div className="group relative">
  <img src={photo} className="w-full h-full object-cover" />
  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
    <button className="px-4 py-2 bg-white rounded-pill shadow-card">
      Retake
    </button>
  </div>
</div>
```

### Pattern 4: Side-by-Side Comparison

**What:** Two-column layout for old vs new photo comparison

**When to use:** After retaking a photo, before confirming choice

**Example:**
```typescript
// No slider library needed - simple side-by-side layout
<div className="flex gap-4">
  <div className="flex-1">
    <img src={originalPhoto} />
    <button onClick={keepOriginal}>Keep Original</button>
  </div>
  <div className="flex-1">
    <img src={newPhoto} />
    <button onClick={useNew}>Use New</button>
  </div>
</div>
```

### Pattern 5: Edge Glow Flash Animation (CSS Keyframes)

**What:** Inset box-shadow animation for premium flash effect

**When to use:** Replacing full-screen white flash with edge-glow effect

**Example:**
```css
/* In globals.css */
@keyframes edge-glow {
  0% {
    box-shadow: inset 0 0 0 0 oklch(1 0 0 / 0);
  }
  15% {
    box-shadow: inset 0 0 60px 30px oklch(1 0 0 / 0.9);
  }
  100% {
    box-shadow: inset 0 0 0 0 oklch(1 0 0 / 0);
  }
}

@theme {
  --animate-edge-glow: edge-glow 300ms ease-out forwards;
}
```

```typescript
// Component using edge glow
<div className={showFlash ? 'animate-edge-glow' : ''} />
```

### Anti-Patterns to Avoid

- **Animating layout-triggering properties:** Don't animate `width`, `height`, `top`, `left` directly. Use `transform` instead for 60fps performance.
- **Using display: inline on animated elements:** Browsers don't apply transform to inline elements.
- **Forgetting key prop for animation restart:** Without unique key, CSS animations won't restart (already established pattern in project).
- **Using repeat() in grid-template for animations:** Can produce buggy transitions. Use explicit values like `1fr 1fr 1fr` instead.

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Sound playback | Raw Web Audio API code | `use-sound` hook | Handles browser autoplay restrictions, lazy loading |
| Complex FLIP animation | Manual getBoundingClientRect | `framer-motion` layoutId | Browser-specific edge cases, spring physics |
| Image comparison slider | Custom drag slider | Keep it simple with side-by-side | Context shows user wants buttons, not slider |
| Layout transitions | Custom grid animation | CSS transitions on transform | Hardware accelerated, simpler |

**Key insight:** The context explicitly describes side-by-side comparison with "Keep Original" / "Use New" buttons, not a slider component. Don't over-engineer.

## Common Pitfalls

### Pitfall 1: Flash Animation Not Restarting

**What goes wrong:** CSS animation plays once but doesn't replay on subsequent captures
**Why it happens:** React doesn't remount elements when props change
**How to avoid:** Use key prop pattern (already established in CountdownOverlay)
```typescript
<div key={flashTrigger} className="animate-edge-glow" />
```
**Warning signs:** Animation works first time but not on retakes

### Pitfall 2: Photo Array Mutation During Retake

**What goes wrong:** Replacing a photo at index mutates array, confuses React reconciliation
**Why it happens:** Direct array mutation instead of creating new array
**How to avoid:** Always create new array when updating photos
```typescript
// Wrong
photos[index] = newPhoto;
setPhotos(photos);

// Correct
const newPhotos = [...photos];
newPhotos[index] = newPhoto;
setPhotos(newPhotos);
```
**Warning signs:** UI doesn't update after retake, stale photos displayed

### Pitfall 3: Camera Stream Reconnection on Retake

**What goes wrong:** Going back to capture for retake requires restarting camera
**Why it happens:** Camera stream was stopped when entering review
**How to avoid:** Keep camera stream active during review phase. Only stop when leaving capture flow entirely.
**Warning signs:** Permission prompt appears again during retake

### Pitfall 4: Fly-in Animation Jank

**What goes wrong:** Photos animate jerkily instead of smoothly
**Why it happens:** Animating non-compositor-friendly properties, or too many repaints
**How to avoid:** Only animate `transform` and `opacity`. Use `will-change: transform` sparingly.
**Warning signs:** Animation stutters, FPS drops below 60

### Pitfall 5: Audio Autoplay Blocked

**What goes wrong:** Shutter sound doesn't play
**Why it happens:** Browser autoplay policy requires user interaction first
**How to avoid:** Only play sounds in response to user gestures. The capture button click satisfies this.
**Warning signs:** Sound works in development but not in production

### Pitfall 6: Layout Mode Lost on Page Refresh

**What goes wrong:** User's preferred layout resets to default
**Why it happens:** Layout preference stored only in React state
**How to avoid:** Store preference in localStorage, read on mount
```typescript
const [layout, setLayout] = useState<LayoutMode>(() => {
  if (typeof window !== 'undefined') {
    return (localStorage.getItem('reviewLayout') as LayoutMode) || 'grid';
  }
  return 'grid';
});
```
**Warning signs:** User repeatedly switches layout after each session

## Code Examples

Verified patterns from official sources and project conventions:

### Edge Glow Flash Effect (CSS)
```css
/* In globals.css - following existing animation pattern */
@keyframes edge-glow {
  0% {
    box-shadow: inset 0 0 0 0 oklch(1 0 0 / 0);
  }
  15% {
    box-shadow: inset 0 0 60px 30px oklch(1 0 0 / 0.9);
  }
  100% {
    box-shadow: inset 0 0 0 0 oklch(1 0 0 / 0);
  }
}

@theme {
  /* Following existing pattern with --animate-countdown, --animate-flash */
  --animate-edge-glow: edge-glow 300ms ease-out forwards;
}
```

### Sound Effect Hook (use-sound)
```typescript
// Source: https://github.com/joshwcomeau/use-sound
import useSound from 'use-sound';

export function useCaptureSound(enabled: boolean = true) {
  const [playShutter] = useSound('/sounds/shutter.mp3', {
    volume: 0.5,
    // Don't interrupt if triggered rapidly
    interrupt: false,
  });

  return enabled ? playShutter : () => {};
}
```

### Layout Switcher Component
```typescript
// Following project's inline SVG icon pattern
interface LayoutSwitcherProps {
  layout: LayoutMode;
  onLayoutChange: (layout: LayoutMode) => void;
}

const layouts: { mode: LayoutMode; icon: JSX.Element; label: string }[] = [
  {
    mode: 'grid',
    label: '2x2 Grid',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <rect x="3" y="3" width="8" height="8" rx="1" />
        <rect x="13" y="3" width="8" height="8" rx="1" />
        <rect x="3" y="13" width="8" height="8" rx="1" />
        <rect x="13" y="13" width="8" height="8" rx="1" />
      </svg>
    ),
  },
  {
    mode: 'vertical',
    label: 'Vertical Strip',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <rect x="8" y="2" width="8" height="4.5" rx="1" />
        <rect x="8" y="7.5" width="8" height="4.5" rx="1" />
        <rect x="8" y="13" width="8" height="4.5" rx="1" />
        <rect x="8" y="18.5" width="8" height="4.5" rx="1" />
      </svg>
    ),
  },
  {
    mode: 'horizontal',
    label: 'Horizontal Row',
    icon: (
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
        <rect x="2" y="8" width="4.5" height="8" rx="1" />
        <rect x="7.5" y="8" width="4.5" height="8" rx="1" />
        <rect x="13" y="8" width="4.5" height="8" rx="1" />
        <rect x="18.5" y="8" width="4.5" height="8" rx="1" />
      </svg>
    ),
  },
];
```

### Photo Slot with Hover Overlay
```typescript
// Following project's Tailwind + component patterns
interface PhotoSlotProps {
  photo: string;
  index: number;
  onRetake: (index: number) => void;
}

export function PhotoSlot({ photo, index, onRetake }: PhotoSlotProps) {
  return (
    <div className="group relative rounded-card overflow-hidden shadow-card">
      <img
        src={photo}
        alt={`Photo ${index + 1}`}
        className="w-full h-full object-cover"
        // Mirroring already applied during capture
      />
      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
        <button
          onClick={() => onRetake(index)}
          className="px-4 py-2 bg-white rounded-pill shadow-soft font-medium text-sage-500 hover:bg-cream-100 transition-colors"
        >
          Retake
        </button>
      </div>
    </div>
  );
}
```

### Simple Fly-In Animation (CSS Transform)
```css
/* Photo appearing in grid slot - simple transform animation */
@keyframes fly-in {
  0% {
    opacity: 0;
    transform: scale(0.8) translateY(20px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@theme {
  --animate-fly-in: fly-in 400ms ease-out forwards;
}
```

```typescript
// Staggered animation with animation-delay
{photos.map((photo, i) => (
  <div
    key={i}
    className="animate-fly-in"
    style={{ animationDelay: `${i * 100}ms` }}
  >
    <img src={photo} />
  </div>
))}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| react-transition-group | Framer Motion / CSS | 2022+ | Better DX, layout animations |
| howler.js direct | use-sound hook | 2020+ | React-friendly API |
| AnimateSharedLayout | LayoutGroup + layoutId | Framer Motion v5 | Simpler API |
| Full-screen flash | Edge glow inset shadow | 2024+ | More premium feel |

**Deprecated/outdated:**
- `AnimateSharedLayout` in Framer Motion - replaced with `LayoutGroup`
- `ReactTransitionGroup` for layout animations - use Framer Motion instead

## Open Questions

Things that couldn't be fully resolved:

1. **Simple vs Complex FLIP Animation**
   - What we know: CSS transforms with staggered delays work well for simple fly-in
   - What's unclear: Whether the "photos fly in from viewfinder position to their grid slots" requires true FLIP (measuring actual positions) or if simple CSS animation is acceptable
   - Recommendation: Start with CSS-only approach. If it doesn't feel right, consider adding Framer Motion with layoutId

2. **Audio File Format**
   - What we know: MP3 is widely supported, use-sound handles loading
   - What's unclear: Best source for shutter sound effect (royalty-free source)
   - Recommendation: Use a simple, short MP3 file (~50-100KB). Freesound.org has CC0 options.

3. **Default Layout by Screen Size**
   - What we know: User prefers adaptive default based on screen
   - What's unclear: Exact breakpoints for horizontal vs grid vs vertical
   - Recommendation: Grid for desktop (wide screens), vertical for mobile portrait, horizontal for mobile landscape

## Sources

### Primary (HIGH confidence)
- Project codebase: `use-capture-sequence.ts`, `flash-overlay.tsx`, `globals.css` - established patterns
- [MDN Web Audio API Best Practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) - audio handling
- [Motion.dev Layout Animations](https://motion.dev/docs/react-layout-animations) - FLIP patterns

### Secondary (MEDIUM confidence)
- [Josh Comeau use-sound announcement](https://www.joshwcomeau.com/react/announcing-use-sound-react-hook/) - verified library docs
- [CSS-Tricks Animating CSS Grid](https://css-tricks.com/animating-css-grid-how-to-examples/) - grid animation techniques
- [Maxime Heckel Framer Motion Layout](https://blog.maximeheckel.com/posts/framer-motion-layout-animations/) - layoutId patterns
- [Tobias Ahlin Box-Shadow Animation](https://tobiasahlin.com/blog/how-to-animate-box-shadow/) - performance tips

### Tertiary (LOW confidence)
- General web searches for CSS glow effects - patterns validated against codebase

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Using existing project patterns, minimal new dependencies
- Architecture: HIGH - Extending established state machine pattern, CSS animations
- Pitfalls: HIGH - Based on project patterns and documented React/CSS gotchas

**Research date:** 2026-01-19
**Valid until:** 2026-02-19 (stable domain, patterns unlikely to change)
