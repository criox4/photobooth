# Photobooth

A web-based photobooth application that recreates the classic photostrip experience — right from your browser.

Capture four photos with a countdown timer, enhance them with a virtual ring light, customize your photostrip with filters, backgrounds, and stickers, then export as high-quality PNG or JPG.

## Features

- **4-Photo Capture** — Hybrid trigger system: you start the first shot, momentum carries the rest with 3-second countdowns
- **Virtual Ring Light** — Real-time brightness, warmth, and color tint controls that actually improve your photos
- **Photo Review** — Preview all four shots and retake any you don't like
- **Filters** — Original, B&W, Sepia, and Vintage presets
- **Layouts** — Classic vertical strip, horizontal, grid, and polaroid styles
- **Backgrounds** — 12 customizable backgrounds from solid colors to gradients and patterns
- **Stickers** — 10 drag-and-drop stickers with resize and rotate support
- **Export** — High-quality PNG/JPG at 1200px width

## Tech Stack

- **Framework:** Next.js 16 + React 19
- **Styling:** Tailwind CSS v4
- **Canvas:** react-konva for sticker manipulation
- **Audio:** use-sound for shutter effects

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

**Note:** Camera access requires HTTPS in production. Development on localhost works without HTTPS.

## How It Works

1. **Allow camera access** when prompted
2. **Adjust the ring light** to get good lighting (brightness, warmth, tint)
3. **Click capture** to start the 4-photo sequence
4. **Review your photos** — retake any that didn't turn out
5. **Customize your strip** — pick a layout, filter, background, and add stickers
6. **Export** — download your photostrip as PNG or JPG

## Browser Support

Works in modern browsers with WebRTC support:
- Chrome (recommended)
- Firefox
- Safari
- Edge

## Project Structure

```
src/
├── app/              # Next.js App Router pages
├── components/       # React components
│   ├── capture/      # Camera and countdown UI
│   ├── editor/       # Photostrip customization
│   └── shared/       # Reusable components
├── hooks/            # Custom React hooks
└── types/            # TypeScript type definitions

public/
├── stickers/         # Sticker assets
├── illustrations/    # UI illustrations
└── sounds/           # Audio files
```

## License

MIT
