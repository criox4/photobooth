# Phase 1: Foundation - Research

**Researched:** 2026-01-19
**Domain:** Next.js 15, React 19, Tailwind CSS v4, Design Systems
**Confidence:** HIGH

## Summary

This research covers the foundation setup for a Next.js 15 photobooth application with Pinterest aesthetic styling. The technology stack is well-documented and mature, with Next.js 15 using Turbopack by default, React 19 bringing server components as default, and Tailwind CSS v4 introducing a CSS-first configuration paradigm via the `@theme` directive.

The Pinterest aesthetic centers on soft pastels, minimalist frames, clean typography, and subtle layered shadows. Implementing this requires custom design tokens defined in Tailwind's new CSS-based configuration system rather than JavaScript config files.

**Primary recommendation:** Use `create-next-app@latest --yes` for project scaffolding, which sets up Next.js 15 with TypeScript, Tailwind CSS, ESLint, App Router, and Turbopack. Then customize the Tailwind CSS theme using `@theme` directive for Pinterest aesthetic design tokens.

## Standard Stack

The established libraries/tools for this domain:

### Core
| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 15.x | React framework | Official React meta-framework, Turbopack default, App Router |
| React | 19.x | UI library | Server Components default, Actions, new hooks |
| Tailwind CSS | 4.x | Utility CSS | CSS-first config, automatic content detection, 5x faster builds |
| TypeScript | 5.1+ | Type safety | Required by Next.js 15, better DX |

### Supporting
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@tailwindcss/postcss` | 4.x | PostCSS integration | Required for Tailwind v4 in Next.js |
| `geist` | latest | Typography | Default Next.js font, optimized for UI |
| `postcss` | 8.x | CSS processing | Required dependency for Tailwind |

### Alternatives Considered
| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| Tailwind v4 | Tailwind v3 | v3 uses JS config, more docs available but slower builds |
| Geist font | Inter/custom | Geist is pre-configured in Next.js, less setup |
| App Router | Pages Router | Pages Router is legacy, misses Server Components |

**Installation:**
```bash
npx create-next-app@latest photobooth --yes
cd photobooth
```

This automatically installs:
- `next@latest`
- `react@latest`
- `react-dom@latest`
- `tailwindcss`
- `@tailwindcss/postcss`
- `postcss`
- TypeScript and ESLint

## Architecture Patterns

### Recommended Project Structure
```
src/
├── app/                    # App Router routes
│   ├── layout.tsx          # Root layout (required)
│   ├── page.tsx            # Home page
│   ├── globals.css         # Global styles + Tailwind theme
│   └── (routes)/           # Route groups
├── components/             # Shared UI components
│   ├── ui/                 # Base UI components (buttons, cards, etc.)
│   └── layout/             # Layout components (header, footer, nav)
├── lib/                    # Utilities and helpers
│   └── utils.ts            # Utility functions
└── styles/                 # Additional style files (if needed)
    └── design-tokens.css   # Optional: separate design tokens
public/
├── images/                 # Static images
└── fonts/                  # Local fonts (if not using Google Fonts)
```

### Pattern 1: CSS-First Theme Configuration
**What:** Define all design tokens in CSS using Tailwind's `@theme` directive
**When to use:** Always in Tailwind v4 projects
**Example:**
```css
/* Source: Tailwind CSS v4 official docs */
@import "tailwindcss";

@theme {
  /* Colors - Pinterest Aesthetic Palette */
  --color-blush-50: oklch(0.98 0.01 350);
  --color-blush-100: oklch(0.95 0.02 350);
  --color-blush-200: oklch(0.90 0.04 350);
  --color-blush-300: oklch(0.85 0.06 350);
  --color-blush-400: oklch(0.75 0.08 350);
  --color-blush-500: oklch(0.65 0.10 350);

  /* Shadows - Soft, layered for depth */
  --shadow-soft: 0 1px 2px oklch(0.2 0 0 / 0.05),
                 0 2px 4px oklch(0.2 0 0 / 0.05);
  --shadow-card: 0 2px 4px oklch(0.2 0 0 / 0.04),
                 0 4px 8px oklch(0.2 0 0 / 0.04),
                 0 8px 16px oklch(0.2 0 0 / 0.02);
}
```

### Pattern 2: Server Components by Default
**What:** Components are Server Components unless marked with `'use client'`
**When to use:** Always - only add `'use client'` when needed for interactivity
**Example:**
```tsx
// Source: Next.js 15 / React 19 official docs
// Server Component (default) - no directive needed
export default function PhotoCard({ photo }) {
  return (
    <div className="rounded-xl shadow-card bg-white p-4">
      <img src={photo.url} alt={photo.alt} />
    </div>
  );
}

// Client Component - needs directive
'use client';
import { useState } from 'react';

export function LikeButton() {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>Like</button>;
}
```

### Pattern 3: Font Integration with CSS Variables
**What:** Use Next.js `next/font` with CSS variables, reference in Tailwind `@theme inline`
**When to use:** For all font configurations
**Example:**
```tsx
// Source: Next.js 15 official docs
// app/layout.tsx
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

```css
/* globals.css */
@import "tailwindcss";

@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}
```

### Anti-Patterns to Avoid
- **Using `tailwind.config.js` in v4:** Configuration is now CSS-first via `@theme`
- **Adding `'use client'` everywhere:** Keep components as Server Components unless they need state/effects
- **Calling Route Handlers from Server Components:** Call data functions directly instead
- **Fetching data client-side when server works:** Use Server Components for data fetching
- **Mixing Pages Router and App Router:** Stick to App Router only

## Don't Hand-Roll

Problems that look simple but have existing solutions:

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Font loading/optimization | Custom font loading | `next/font` | Auto-optimizes, prevents layout shift, self-hosts |
| CSS shadow system | Individual shadow values | Tailwind `@theme` tokens | Consistency, reusability, design system |
| Color palette | Hardcoded hex values | Tailwind `@theme` with oklch | Wider gamut, better for pastels |
| Responsive design | Custom media queries | Tailwind responsive prefixes | Standard breakpoints, consistency |
| Dark mode | Custom theme toggling | Tailwind `@custom-variant dark` | Built-in support |
| Image optimization | Custom lazy loading | Next.js `<Image>` component | Auto-optimization, lazy loading |
| Layout persistence | Manual layout wrappers | Next.js `layout.tsx` files | Framework convention, SSR-friendly |

**Key insight:** Tailwind v4 and Next.js 15 provide robust design token systems. Define tokens once in `@theme`, use utilities everywhere. Custom CSS should be rare.

## Common Pitfalls

### Pitfall 1: Tailwind v4 Configuration File Confusion
**What goes wrong:** Developers create `tailwind.config.js` expecting v3 behavior
**Why it happens:** Documentation muscle memory, tutorials showing v3 patterns
**How to avoid:** All configuration goes in CSS via `@theme` directive in `globals.css`
**Warning signs:** "Config option not working" errors, utilities not generating

### Pitfall 2: Server/Client Component Boundary Mistakes
**What goes wrong:** Using hooks in Server Components, or marking everything as Client
**Why it happens:** React 18 habits, confusion about rendering model
**How to avoid:** Default to Server Components, only add `'use client'` for state/effects
**Warning signs:** "useState is not a function" errors, large client bundles

### Pitfall 3: Font CSS Variable Not Available in Tailwind
**What goes wrong:** `font-sans` class doesn't apply the custom font
**Why it happens:** Next.js injects font variables differently than Tailwind expects
**How to avoid:** Use `@theme inline` (not just `@theme`) to reference CSS variables
**Warning signs:** Fonts falling back to system fonts

### Pitfall 4: PostCSS Configuration Missing or Wrong
**What goes wrong:** Tailwind classes not being processed
**Why it happens:** Missing `@tailwindcss/postcss` plugin or wrong file format
**How to avoid:** Use `postcss.config.mjs` with `@tailwindcss/postcss` plugin
**Warning signs:** Raw Tailwind classes appearing in output, no utility styles

### Pitfall 5: Forgetting Root Layout Requirements
**What goes wrong:** Blank pages or hydration errors
**Why it happens:** Missing `<html>` and `<body>` tags in root layout
**How to avoid:** Root `layout.tsx` must export a component with `<html>` and `<body>`
**Warning signs:** Hydration mismatch errors, content not rendering

### Pitfall 6: Caching Assumptions from Next.js 14
**What goes wrong:** Data not updating, stale content
**Why it happens:** Next.js 15 changed default caching behavior
**How to avoid:** Test data fetching behavior, use `revalidatePath` after mutations
**Warning signs:** Old data persisting after updates

## Code Examples

Verified patterns from official sources:

### Project Initialization
```bash
# Source: Next.js official docs
npx create-next-app@latest photobooth --yes
cd photobooth
npm run dev
```

### Root Layout with Fonts
```tsx
// Source: Next.js 15 official docs
// app/layout.tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Photobooth",
  description: "Pinterest-style photobooth application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

### Tailwind v4 Theme with Pinterest Aesthetic
```css
/* Source: Tailwind CSS v4 official docs + Pinterest aesthetic research */
/* app/globals.css */
@import "tailwindcss";

@theme inline {
  /* Font Integration */
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@theme {
  /* Pinterest Aesthetic Color Palette */
  /* Blush Pink */
  --color-blush-50: oklch(0.98 0.01 350);
  --color-blush-100: oklch(0.95 0.02 350);
  --color-blush-200: oklch(0.90 0.04 350);
  --color-blush-300: oklch(0.85 0.06 350);
  --color-blush-400: oklch(0.75 0.08 350);
  --color-blush-500: oklch(0.65 0.10 350);

  /* Sage Green */
  --color-sage-50: oklch(0.98 0.01 140);
  --color-sage-100: oklch(0.95 0.02 140);
  --color-sage-200: oklch(0.90 0.04 140);
  --color-sage-300: oklch(0.85 0.06 140);
  --color-sage-400: oklch(0.75 0.08 140);
  --color-sage-500: oklch(0.65 0.10 140);

  /* Lavender */
  --color-lavender-50: oklch(0.98 0.01 290);
  --color-lavender-100: oklch(0.95 0.02 290);
  --color-lavender-200: oklch(0.90 0.04 290);
  --color-lavender-300: oklch(0.85 0.06 290);
  --color-lavender-400: oklch(0.75 0.08 290);
  --color-lavender-500: oklch(0.65 0.10 290);

  /* Cream */
  --color-cream-50: oklch(0.99 0.005 85);
  --color-cream-100: oklch(0.97 0.01 85);
  --color-cream-200: oklch(0.95 0.015 85);
  --color-cream-300: oklch(0.93 0.02 85);

  /* Soft Shadows - Layered for realistic depth */
  --shadow-soft: 0 1px 2px oklch(0.2 0 0 / 0.05),
                 0 2px 4px oklch(0.2 0 0 / 0.05);
  --shadow-card: 0 2px 4px oklch(0.2 0 0 / 0.04),
                 0 4px 8px oklch(0.2 0 0 / 0.04),
                 0 8px 16px oklch(0.2 0 0 / 0.02);
  --shadow-elevated: 0 4px 6px oklch(0.2 0 0 / 0.05),
                     0 10px 15px oklch(0.2 0 0 / 0.04),
                     0 20px 25px oklch(0.2 0 0 / 0.03);

  /* Border Radius - Soft, rounded aesthetic */
  --radius-soft: 0.75rem;
  --radius-card: 1rem;
  --radius-pill: 9999px;
}
```

### PostCSS Configuration
```javascript
// Source: Tailwind CSS v4 official docs
// postcss.config.mjs
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

### Base Layout Component Example
```tsx
// Source: Pattern based on Next.js + Pinterest aesthetic requirements
// components/layout/base-layout.tsx
export function BaseLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cream-50">
      <header className="border-b border-cream-200 bg-white/80 backdrop-blur-sm">
        <nav className="mx-auto max-w-7xl px-4 py-4">
          {/* Navigation content */}
        </nav>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        {children}
      </main>
    </div>
  );
}
```

### Pinterest-Style Card Component
```tsx
// Source: Pattern based on Pinterest aesthetic research
// components/ui/photo-card.tsx
interface PhotoCardProps {
  src: string;
  alt: string;
  title?: string;
}

export function PhotoCard({ src, alt, title }: PhotoCardProps) {
  return (
    <div className="group overflow-hidden rounded-card bg-white shadow-card transition-shadow hover:shadow-elevated">
      <div className="aspect-[3/4] overflow-hidden">
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover transition-transform group-hover:scale-105"
        />
      </div>
      {title && (
        <div className="p-4">
          <h3 className="font-sans text-sm font-medium text-gray-800">
            {title}
          </h3>
        </div>
      )}
    </div>
  );
}
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `tailwind.config.js` | `@theme` in CSS | Tailwind v4 (Jan 2025) | All config in CSS |
| `@tailwind base/components/utilities` | `@import "tailwindcss"` | Tailwind v4 (Jan 2025) | Single import |
| `content: []` array | Automatic detection | Tailwind v4 (Jan 2025) | No manual config |
| Pages Router | App Router | Next.js 13+ (stable 14+) | Server Components default |
| Webpack bundler | Turbopack bundler | Next.js 15 | Default in dev |
| `rgb()` colors | `oklch()` colors | Tailwind v4 (Jan 2025) | Wider color gamut |
| Manual font loading | `next/font` | Next.js 13+ | Auto-optimization |

**Deprecated/outdated:**
- `tailwind.config.js`: Use `@theme` directive in CSS instead
- `@tailwind` directives: Use `@import "tailwindcss"` instead
- `content` array: Automatic detection in v4
- PostCSS `tailwindcss` plugin: Use `@tailwindcss/postcss` instead
- `bg-gradient-*`: Renamed to `bg-linear-*` in v4

## Open Questions

Things that couldn't be fully resolved:

1. **oklch color exact values for Pinterest palette**
   - What we know: oklch format is correct, approximate values provided
   - What's unclear: Exact oklch values that best match Pinterest's soft pastels
   - Recommendation: Start with provided values, fine-tune visually during implementation

2. **React Compiler integration**
   - What we know: React 19 includes React Compiler, optional in create-next-app
   - What's unclear: Whether to enable for this project
   - Recommendation: Skip for now (answer "No" to prompt), can enable later if needed

3. **Geist vs custom Pinterest-style font**
   - What we know: Geist is modern, clean, pre-configured
   - What's unclear: Whether Geist matches Pinterest aesthetic or if custom font needed
   - Recommendation: Start with Geist (less setup), evaluate aesthetically later

## Sources

### Primary (HIGH confidence)
- [Next.js Installation Guide](https://nextjs.org/docs/app/getting-started/installation) - Project setup, CLI options
- [Tailwind CSS v4 Guide for Next.js](https://tailwindcss.com/docs/guides/nextjs) - Installation steps
- [Tailwind CSS v4 Release Blog](https://tailwindcss.com/blog/tailwindcss-v4) - New features, breaking changes
- [Next.js Project Structure](https://nextjs.org/docs/app/getting-started/project-structure) - Folder conventions
- [Next.js Fonts Documentation](https://nextjs.org/docs/app/getting-started/fonts) - Font optimization

### Secondary (MEDIUM confidence)
- [Vercel Blog - Common App Router Mistakes](https://vercel.com/blog/common-mistakes-with-the-next-js-app-router-and-how-to-fix-them) - Pitfalls and fixes
- [Josh W. Comeau - Designing Shadows](https://www.joshwcomeau.com/css/designing-shadows/) - Shadow design principles
- [React 19 Blog Post](https://react.dev/blog/2024/12/05/react-19) - React 19 features

### Tertiary (LOW confidence)
- WebSearch results for Pinterest aesthetic patterns - Design inspiration
- Community discussions on Tailwind v4 font integration - Edge cases

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH - Official documentation verified
- Architecture: HIGH - Based on official Next.js/Tailwind docs
- Pitfalls: HIGH - From Vercel blog and official sources
- Design tokens (colors/shadows): MEDIUM - Based on research, needs visual validation

**Research date:** 2026-01-19
**Valid until:** 2026-02-19 (30 days - stack is stable)
