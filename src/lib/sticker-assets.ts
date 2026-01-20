export interface Sticker {
  id: string;
  name: string;
  src: string; // Path to SVG in public/
  category: 'kawaii' | 'space' | 'fun';
  defaultWidth: number; // Default width when placed (in pixels)
}

export const STICKERS: Sticker[] = [
  // Kawaii stickers
  {
    id: 'star-eyes',
    name: 'Star Eyes',
    src: '/stickers/star-eyes.svg',
    category: 'kawaii',
    defaultWidth: 60,
  },
  {
    id: 'heart-cheeks',
    name: 'Heart Cheeks',
    src: '/stickers/heart-cheeks.svg',
    category: 'kawaii',
    defaultWidth: 60,
  },
  {
    id: 'sparkle-wink',
    name: 'Sparkle Wink',
    src: '/stickers/sparkle-wink.svg',
    category: 'kawaii',
    defaultWidth: 60,
  },
  {
    id: 'peace-sign',
    name: 'Peace Sign',
    src: '/stickers/peace-sign.svg',
    category: 'kawaii',
    defaultWidth: 50,
  },
  {
    id: 'happy-wave',
    name: 'Happy Wave',
    src: '/stickers/happy-wave.svg',
    category: 'kawaii',
    defaultWidth: 70,
  },
  {
    id: 'camera-love',
    name: 'Camera Love',
    src: '/stickers/camera-love.svg',
    category: 'kawaii',
    defaultWidth: 65,
  },
  {
    id: 'cloud-happy',
    name: 'Happy Cloud',
    src: '/stickers/cloud-happy.svg',
    category: 'kawaii',
    defaultWidth: 70,
  },

  // Fun stickers
  {
    id: 'rainbow',
    name: 'Rainbow',
    src: '/stickers/rainbow.svg',
    category: 'fun',
    defaultWidth: 90,
  },
  {
    id: 'big-heart',
    name: 'Big Heart',
    src: '/stickers/big-heart.svg',
    category: 'fun',
    defaultWidth: 60,
  },
  {
    id: 'cool-sunglasses',
    name: 'Cool Face',
    src: '/stickers/cool-sunglasses.svg',
    category: 'fun',
    defaultWidth: 60,
  },
  {
    id: 'party-popper',
    name: 'Party Popper',
    src: '/stickers/party-popper.svg',
    category: 'fun',
    defaultWidth: 65,
  },
  {
    id: 'gold-star',
    name: 'Gold Star',
    src: '/stickers/gold-star.svg',
    category: 'fun',
    defaultWidth: 55,
  },
  {
    id: 'laughing-tears',
    name: 'Laughing',
    src: '/stickers/laughing-tears.svg',
    category: 'fun',
    defaultWidth: 60,
  },
  {
    id: 'sparkle-burst',
    name: 'Sparkles',
    src: '/stickers/sparkle-burst.svg',
    category: 'fun',
    defaultWidth: 70,
  },

  // Space stickers
  {
    id: 'planet-pink',
    name: 'Pink Planet',
    src: '/illustrations/planet-pink.svg',
    category: 'space',
    defaultWidth: 80,
  },
  {
    id: 'planet-cyan',
    name: 'Cyan Planet',
    src: '/illustrations/planet-cyan.svg',
    category: 'space',
    defaultWidth: 80,
  },
  {
    id: 'rocket',
    name: 'Rocket',
    src: '/illustrations/rocket.svg',
    category: 'space',
    defaultWidth: 70,
  },
  {
    id: 'comet',
    name: 'Comet',
    src: '/illustrations/comet.svg',
    category: 'space',
    defaultWidth: 90,
  },
];

export function getStickerById(id: string): Sticker | undefined {
  return STICKERS.find((s) => s.id === id);
}

export function getStickersByCategory(category: Sticker['category']): Sticker[] {
  return STICKERS.filter((s) => s.category === category);
}
