'use client';

import { useRef, useEffect } from 'react';
import { Image as KonvaImage, Transformer } from 'react-konva';
import useImage from 'use-image';
import type Konva from 'konva';

interface DraggableStickerProps {
  src: string;
  x: number;
  y: number;
  width: number;
  rotation: number;
  isSelected: boolean;
  onSelect: () => void;
  onChange: (attrs: { x: number; y: number; width: number; rotation: number }) => void;
}

/**
 * Individual draggable sticker component for Konva canvas
 *
 * Supports drag-to-move, resize via corner anchors, and rotation.
 * Shows Transformer handles when selected.
 * Minimum size constrained to 20px.
 */
export function DraggableSticker({
  src,
  x,
  y,
  width,
  rotation,
  isSelected,
  onSelect,
  onChange,
}: DraggableStickerProps) {
  const imageRef = useRef<Konva.Image>(null);
  const transformerRef = useRef<Konva.Transformer>(null);
  const [image] = useImage(src, 'anonymous');

  // Calculate height maintaining aspect ratio
  const aspectRatio = image ? image.width / image.height : 1;
  const height = width / aspectRatio;

  // Attach transformer to image when selected
  useEffect(() => {
    if (isSelected && transformerRef.current && imageRef.current) {
      transformerRef.current.nodes([imageRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const handleDragEnd = (e: Konva.KonvaEventObject<DragEvent>) => {
    onChange({
      x: e.target.x(),
      y: e.target.y(),
      width,
      rotation,
    });
  };

  const handleTransformEnd = () => {
    const node = imageRef.current;
    if (!node) return;

    // Get scale and apply to width, then reset scale
    const scaleX = node.scaleX();
    const newWidth = Math.max(20, node.width() * scaleX);

    // Reset scale after applying to dimensions
    node.scaleX(1);
    node.scaleY(1);

    onChange({
      x: node.x(),
      y: node.y(),
      width: newWidth,
      rotation: node.rotation(),
    });
  };

  return (
    <>
      <KonvaImage
        ref={imageRef}
        image={image}
        x={x}
        y={y}
        width={width}
        height={height}
        rotation={rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDragEnd={handleDragEnd}
        onTransformEnd={handleTransformEnd}
        // Center the offset for better rotation behavior
        offsetX={width / 2}
        offsetY={height / 2}
      />
      {isSelected && (
        <Transformer
          ref={transformerRef}
          boundBoxFunc={(oldBox, newBox) => {
            // Minimum size constraint
            if (newBox.width < 20 || newBox.height < 20) {
              return oldBox;
            }
            return newBox;
          }}
          // Only corner anchors for resize
          enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
          rotateEnabled={true}
          // Keep aspect ratio when resizing
          keepRatio={true}
        />
      )}
    </>
  );
}
