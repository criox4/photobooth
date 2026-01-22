export interface Sticker {
  id: string;
  name: string;
  src: string; // Path to SVG in public/
  category: 'kawaii' | 'space' | 'fun' | 'moods' | 'flork' | 'food' | 'nature' | 'love';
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

  // Cursed emoji stickers
  {
    id: 'cursed-pleading',
    name: 'Pleading',
    src: '/stickers/cursed-pleading.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-smug',
    name: 'Smug',
    src: '/stickers/cursed-smug.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-flushed',
    name: 'Flushed',
    src: '/stickers/cursed-flushed.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-heart-eyes',
    name: 'Heart Eyes',
    src: '/stickers/cursed-heart-eyes.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-crying',
    name: 'Crying',
    src: '/stickers/cursed-crying.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-sunglasses',
    name: 'Sunglasses',
    src: '/stickers/cursed-sunglasses.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-uwu',
    name: 'UwU',
    src: '/stickers/cursed-uwu.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-angry',
    name: 'Angry',
    src: '/stickers/cursed-angry.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-think',
    name: 'Think',
    src: '/stickers/cursed-think.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-sleepy',
    name: 'Sleepy',
    src: '/stickers/cursed-sleepy.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-shocked',
    name: 'Shocked',
    src: '/stickers/cursed-shocked.svg',
    category: 'moods',
    defaultWidth: 60,
  },
  {
    id: 'cursed-party',
    name: 'Party',
    src: '/stickers/cursed-party.svg',
    category: 'moods',
    defaultWidth: 60,
  },

  // Flork stickers
  {
    id: 'flork-balloon',
    name: 'Balloon',
    src: '/stickers/flork-balloon.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-heart-hands',
    name: 'Heart Hands',
    src: '/stickers/flork-heart-hands.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-rose',
    name: 'Rose',
    src: '/stickers/flork-rose.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-cake',
    name: 'Birthday',
    src: '/stickers/flork-cake.svg',
    category: 'flork',
    defaultWidth: 90,
  },
  {
    id: 'flork-cheers',
    name: 'Cheers',
    src: '/stickers/flork-cheers.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-celebrate',
    name: 'Celebrate',
    src: '/stickers/flork-celebrate.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-gift',
    name: 'Gift',
    src: '/stickers/flork-gift.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-pompoms',
    name: 'Pompoms',
    src: '/stickers/flork-pompoms.svg',
    category: 'flork',
    defaultWidth: 70,
  },
  {
    id: 'flork-love',
    name: 'Love',
    src: '/stickers/flork-love.svg',
    category: 'flork',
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
  {
    id: 'astronaut',
    name: 'Astronaut',
    src: '/illustrations/astronaut.svg',
    category: 'space',
    defaultWidth: 75,
  },
  {
    id: 'ufo',
    name: 'UFO',
    src: '/illustrations/ufo.svg',
    category: 'space',
    defaultWidth: 80,
  },
  {
    id: 'planet-saturn',
    name: 'Saturn',
    src: '/illustrations/planet-saturn.svg',
    category: 'space',
    defaultWidth: 85,
  },
  {
    id: 'planet-purple',
    name: 'Purple Planet',
    src: '/illustrations/planet-purple.svg',
    category: 'space',
    defaultWidth: 80,
  },
  {
    id: 'shooting-star',
    name: 'Shooting Star',
    src: '/illustrations/shooting-star.svg',
    category: 'space',
    defaultWidth: 70,
  },
  {
    id: 'moon-happy',
    name: 'Happy Moon',
    src: '/illustrations/moon-happy.svg',
    category: 'space',
    defaultWidth: 70,
  },

  // Food & Drinks stickers
  {
    id: 'coffee-happy',
    name: 'Happy Coffee',
    src: '/stickers/coffee-happy.svg',
    category: 'food',
    defaultWidth: 60,
  },
  {
    id: 'donut-smile',
    name: 'Smiling Donut',
    src: '/stickers/donut-smile.svg',
    category: 'food',
    defaultWidth: 65,
  },
  {
    id: 'cupcake-cute',
    name: 'Cute Cupcake',
    src: '/stickers/cupcake-cute.svg',
    category: 'food',
    defaultWidth: 60,
  },
  {
    id: 'ice-cream-cone',
    name: 'Ice Cream',
    src: '/stickers/ice-cream-cone.svg',
    category: 'food',
    defaultWidth: 55,
  },
  {
    id: 'bubble-tea',
    name: 'Bubble Tea',
    src: '/stickers/bubble-tea.svg',
    category: 'food',
    defaultWidth: 55,
  },

  // Nature stickers
  {
    id: 'cloud-cute',
    name: 'Cute Cloud',
    src: '/stickers/cloud-cute.svg',
    category: 'nature',
    defaultWidth: 70,
  },
  {
    id: 'flower-happy',
    name: 'Happy Flower',
    src: '/stickers/flower-happy.svg',
    category: 'nature',
    defaultWidth: 60,
  },
  {
    id: 'sun-smile',
    name: 'Smiling Sun',
    src: '/stickers/sun-smile.svg',
    category: 'nature',
    defaultWidth: 70,
  },
  {
    id: 'rainbow-cute',
    name: 'Cute Rainbow',
    src: '/stickers/rainbow-cute.svg',
    category: 'nature',
    defaultWidth: 90,
  },
  {
    id: 'leaf-wink',
    name: 'Winking Leaf',
    src: '/stickers/leaf-wink.svg',
    category: 'nature',
    defaultWidth: 55,
  },

  // Love & Hearts stickers
  {
    id: 'heart-sparkle',
    name: 'Sparkle Heart',
    src: '/stickers/heart-sparkle.svg',
    category: 'love',
    defaultWidth: 60,
  },
  {
    id: 'kiss-mark',
    name: 'Kiss Mark',
    src: '/stickers/kiss-mark.svg',
    category: 'love',
    defaultWidth: 55,
  },
  {
    id: 'heart-wings',
    name: 'Heart Wings',
    src: '/stickers/heart-wings.svg',
    category: 'love',
    defaultWidth: 65,
  },
  {
    id: 'hug-hearts',
    name: 'Hugging Hearts',
    src: '/stickers/hug-hearts.svg',
    category: 'love',
    defaultWidth: 70,
  },
  {
    id: 'love-letter',
    name: 'Love Letter',
    src: '/stickers/love-letter.svg',
    category: 'love',
    defaultWidth: 60,
  },
];

export function getStickerById(id: string): Sticker | undefined {
  return STICKERS.find((s) => s.id === id);
}

export function getStickersByCategory(category: Sticker['category']): Sticker[] {
  return STICKERS.filter((s) => s.category === category);
}
