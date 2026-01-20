'use client';

import { useEffect, useCallback } from 'react';
import { PhotostripPreview } from './photostrip-preview';
import { type StripLayoutId } from '@/lib/strip-layouts';
import { type CaptionStyle, DEFAULT_CAPTION_STYLE } from '@/lib/caption-styles';

interface PreviewModalProps {
  /** Whether the modal is open */
  isOpen: boolean;
  /** Callback to close the modal */
  onClose: () => void;
  /** Array of photo data URLs */
  photos: string[];
  /** CSS filter string to apply to photos */
  cssFilter: string;
  /** Background color of the strip */
  backgroundColor: string;
  /** Optional caption text */
  caption?: string;
  /** Layout ID for photo arrangement */
  layout?: StripLayoutId;
  /** Font family for caption */
  captionFontFamily?: string;
  /** Caption style options */
  captionStyle?: CaptionStyle;
}

/**
 * Full-screen modal for viewing photostrip at full size
 *
 * Features:
 * - Dark backdrop with blur
 * - Scrollable if strip exceeds viewport
 * - Close via X button, Escape key, or backdrop click
 */
export function PreviewModal({
  isOpen,
  onClose,
  photos,
  cssFilter,
  backgroundColor,
  caption,
  layout = 'classic',
  captionFontFamily,
  captionStyle = DEFAULT_CAPTION_STYLE,
}: PreviewModalProps) {
  // Handle escape key to close
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    },
    [onClose]
  );

  // Add/remove escape key listener
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="Full size preview"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        aria-label="Close preview"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-6 h-6"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Modal content - scrollable container */}
      <div className="relative z-10 max-h-[90vh] max-w-[90vw] overflow-auto p-4">
        <div className="w-[400px]">
          <PhotostripPreview
            photos={photos}
            cssFilter={cssFilter}
            backgroundColor={backgroundColor}
            caption={caption}
            layout={layout}
            captionFontFamily={captionFontFamily}
            captionStyle={captionStyle}
          />
        </div>
      </div>

      {/* Hint text */}
      <p className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/50 text-sm">
        Press Escape or click outside to close
      </p>
    </div>
  );
}
