'use client';

import { useImperativeHandle, forwardRef, useCallback, useEffect } from 'react';
import { Stage, Layer } from 'react-konva';
import type Konva from 'konva';
import { DraggableSticker } from './draggable-sticker';
import type { PlacedSticker } from '@/hooks/use-stickers';

export interface StickerCanvasRef {
  getStage: () => Konva.Stage | null;
  toDataURL: (options?: { pixelRatio?: number }) => string | null;
}

interface StickerCanvasProps {
  width: number;
  height: number;
  stickers: PlacedSticker[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onStickerChange: (
    id: string,
    updates: { x: number; y: number; width: number; rotation: number }
  ) => void;
  onDeleteSticker: (id: string) => void;
  className?: string;
}

/**
 * Canvas overlay for sticker placement on photostrips
 *
 * Uses react-konva Stage/Layer for interactive sticker positioning.
 * Click on stage background deselects all stickers.
 * Exposes ref methods for export integration (toDataURL).
 */
export const StickerCanvas = forwardRef<StickerCanvasRef, StickerCanvasProps>(
  function StickerCanvas(
    { width, height, stickers, selectedId, onSelect, onStickerChange, onDeleteSticker, className },
    ref
  ) {
    const stageRef = useCallback((node: Konva.Stage | null) => {
      if (node) {
        (stageRef as { current: Konva.Stage | null }).current = node;
      }
    }, []) as { current: Konva.Stage | null } & ((node: Konva.Stage | null) => void);
    stageRef.current = null;

    // Expose stage methods via ref
    useImperativeHandle(
      ref,
      () => ({
        getStage: () => stageRef.current,
        toDataURL: (options?: { pixelRatio?: number }) => {
          const stage = stageRef.current;
          if (!stage) return null;

          // Find and hide all Transformers before export
          const transformers = stage.find('Transformer');
          transformers.forEach((t) => t.visible(false));

          // Export the stage without UI elements
          const dataUrl = stage.toDataURL(options);

          // Restore Transformer visibility
          transformers.forEach((t) => t.visible(true));

          return dataUrl;
        },
      }),
      []
    );

    // Handle click/tap on stage background (deselect)
    const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
      // Only deselect if clicking on the stage itself (not a sticker)
      if (e.target === e.target.getStage()) {
        onSelect(null);
      }
    };

    // Keyboard delete handler
    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
          // Prevent browser back navigation on Backspace
          e.preventDefault();
          onDeleteSticker(selectedId);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [selectedId, onDeleteSticker]);

    return (
      <div
        className={className}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          touchAction: 'none', // Mobile drag support
        }}
      >
        <Stage
          ref={stageRef}
          width={width}
          height={height}
          onClick={handleStageClick}
          onTap={handleStageClick}
        >
          <Layer>
            {stickers.map((sticker) => (
              <DraggableSticker
                key={sticker.id}
                src={sticker.src}
                x={sticker.x}
                y={sticker.y}
                width={sticker.width}
                rotation={sticker.rotation}
                isSelected={selectedId === sticker.id}
                onSelect={() => onSelect(sticker.id)}
                onChange={(attrs) => onStickerChange(sticker.id, attrs)}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    );
  }
);
