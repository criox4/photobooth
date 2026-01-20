'use client';

import { useState, useCallback } from 'react';
import { getStickerById } from '@/lib/sticker-assets';

export interface PlacedSticker {
  id: string; // Unique instance ID
  stickerId: string; // Reference to sticker-assets.ts ID
  src: string; // Image source path
  x: number; // Position X
  y: number; // Position Y
  width: number; // Current width
  rotation: number; // Rotation in degrees
}

export interface UseStickersReturn {
  stickers: PlacedSticker[];
  selectedId: string | null;
  addSticker: (stickerId: string, x?: number, y?: number) => void;
  updateSticker: (
    id: string,
    updates: Partial<Omit<PlacedSticker, 'id' | 'stickerId' | 'src'>>
  ) => void;
  removeSticker: (id: string) => void;
  selectSticker: (id: string | null) => void;
  clearStickers: () => void;
}

function generateUniqueId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export function useStickers(): UseStickersReturn {
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const addSticker = useCallback(
    (stickerId: string, x: number = 150, y: number = 200) => {
      const stickerDef = getStickerById(stickerId);
      if (!stickerDef) {
        console.warn(`Sticker not found: ${stickerId}`);
        return;
      }

      const newSticker: PlacedSticker = {
        id: generateUniqueId(),
        stickerId,
        src: stickerDef.src,
        x,
        y,
        width: stickerDef.defaultWidth,
        rotation: 0,
      };

      setStickers((prev) => [...prev, newSticker]);
      setSelectedId(newSticker.id);
    },
    []
  );

  const updateSticker = useCallback(
    (
      id: string,
      updates: Partial<Omit<PlacedSticker, 'id' | 'stickerId' | 'src'>>
    ) => {
      setStickers((prev) =>
        prev.map((sticker) =>
          sticker.id === id ? { ...sticker, ...updates } : sticker
        )
      );
    },
    []
  );

  const removeSticker = useCallback((id: string) => {
    setStickers((prev) => prev.filter((sticker) => sticker.id !== id));
    setSelectedId((prev) => (prev === id ? null : prev));
  }, []);

  const selectSticker = useCallback((id: string | null) => {
    setSelectedId(id);
  }, []);

  const clearStickers = useCallback(() => {
    setStickers([]);
    setSelectedId(null);
  }, []);

  return {
    stickers,
    selectedId,
    addSticker,
    updateSticker,
    removeSticker,
    selectSticker,
    clearStickers,
  };
}
