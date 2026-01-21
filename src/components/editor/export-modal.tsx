'use client';

import { useState, useEffect, useCallback, type RefObject } from 'react';
import { PhotostripPreview } from './photostrip-preview';
import { type StripLayoutId, getLayoutById } from '@/lib/strip-layouts';
import { type CaptionStyle, DEFAULT_CAPTION_STYLE } from '@/lib/caption-styles';
import {
  exportPhotostrip,
  exportPhotostripWithStickers,
  type ExportFormat,
} from '@/lib/export-utils';
import { type StickerCanvasRef } from './sticker-canvas';
import type { PlacedSticker } from '@/hooks/use-stickers';

/**
 * Export state discriminated union
 */
type ExportState =
  | { status: 'idle' }
  | { status: 'exporting' }
  | { status: 'success'; filename: string }
  | { status: 'error'; message: string };

interface ExportModalProps {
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
  layout: StripLayoutId;
  /** Font family for caption */
  captionFontFamily: string;
  /** Caption style options */
  captionStyle: CaptionStyle;
  /** Optional ref to sticker canvas for export */
  stickerCanvasRef?: RefObject<StickerCanvasRef | null>;
  /** Stickers placed on the photostrip */
  stickers?: PlacedSticker[];
  /** Original preview width for scaling stickers */
  previewWidth?: number;
}

/**
 * Export modal for downloading photostrip as PNG or JPG
 *
 * Features:
 * - Preview of photostrip before download
 * - PNG/JPG format selector
 * - Download button with loading state
 * - Success/error feedback
 * - "Download Again" option after success
 */
export function ExportModal({
  isOpen,
  onClose,
  photos,
  cssFilter,
  backgroundColor,
  caption,
  layout,
  captionFontFamily,
  captionStyle = DEFAULT_CAPTION_STYLE,
  stickerCanvasRef,
  stickers = [],
  previewWidth = 350,
}: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [exportState, setExportState] = useState<ExportState>({ status: 'idle' });

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      setExportState({ status: 'idle' });
      setFormat('png');
    }
  }, [isOpen]);

  // Handle escape key to close (when not exporting)
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === 'Escape' && exportState.status !== 'exporting') {
        onClose();
      }
    },
    [onClose, exportState.status]
  );

  // Add/remove escape key listener
  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, handleKeyDown]);

  // Handle download
  const handleDownload = async () => {
    setExportState({ status: 'exporting' });

    // Base export options
    const baseOptions = {
      photos,
      cssFilter,
      backgroundColor,
      caption,
      captionFontFamily,
      captionStyle,
      layout,
    };

    // Check if we have stickers to include
    let result: { success: true; filename: string } | { success: false; error: string };

    if (stickerCanvasRef?.current) {
      // Get sticker layer at high resolution (3x for 1200px export from ~400px preview)
      const stickerDataUrl = stickerCanvasRef.current.toDataURL({ pixelRatio: 3 });

      if (stickerDataUrl) {
        result = await exportPhotostripWithStickers(
          {
            ...baseOptions,
            stickerLayerDataUrl: stickerDataUrl,
          },
          format
        );
      } else {
        // Sticker canvas exists but toDataURL failed, use regular export
        result = await exportPhotostrip(baseOptions, format);
      }
    } else {
      // No sticker canvas, use regular export
      result = await exportPhotostrip(baseOptions, format);
    }

    if (result.success) {
      setExportState({ status: 'success', filename: result.filename });
    } else {
      setExportState({ status: 'error', message: result.error });
    }
  };

  // Handle download again (reset to idle then trigger download)
  const handleDownloadAgain = () => {
    setExportState({ status: 'idle' });
    // Small delay to ensure state reset before new download
    setTimeout(() => {
      handleDownload();
    }, 50);
  };

  // Handle try again after error
  const handleTryAgain = () => {
    setExportState({ status: 'idle' });
  };

  // Handle close (only when not exporting)
  const handleClose = () => {
    if (exportState.status !== 'exporting') {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Export photostrip"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Modal container */}
      <div
        className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 p-6"
        style={{ backgroundColor: 'oklch(0.18 0.02 280)' }}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={handleClose}
          disabled={exportState.status === 'exporting'}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Close export modal"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="w-5 h-5"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* Title */}
        <h2 className="text-xl font-semibold text-white mb-6">Export Photostrip</h2>

        {/* Content based on state */}
        {exportState.status === 'success' ? (
          // Success state
          <div className="flex flex-col items-center gap-6">
            {/* Checkmark icon */}
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'oklch(0.65 0.2 145 / 0.2)' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10"
                style={{ color: 'oklch(0.65 0.2 145)' }}
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>

            {/* Success text */}
            <div className="text-center">
              <p className="text-2xl font-bold text-white mb-2">Downloaded!</p>
              <p className="text-white/60 text-sm">{exportState.filename}</p>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleDownloadAgain}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-medium hover:shadow-pink-500/25 hover:shadow-lg transition-all"
              >
                Download Again
              </button>
            </div>
          </div>
        ) : exportState.status === 'error' ? (
          // Error state
          <div className="flex flex-col items-center gap-6">
            {/* Error icon */}
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ backgroundColor: 'oklch(0.6 0.2 25 / 0.2)' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="w-10 h-10"
                style={{ color: 'oklch(0.6 0.2 25)' }}
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>

            {/* Error text */}
            <div className="text-center">
              <p className="text-xl font-bold text-white mb-2">Export Failed</p>
              <p className="text-white/60 text-sm">{exportState.message}</p>
            </div>

            {/* Try again button */}
            <button
              type="button"
              onClick={handleTryAgain}
              className="w-full px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-medium hover:shadow-pink-500/25 hover:shadow-lg transition-all"
            >
              Try Again
            </button>
          </div>
        ) : (
          // Idle/Exporting state - show preview and controls
          <div className="flex flex-col gap-6">
            {/* Preview with stickers overlay */}
            <div className="flex justify-center">
              {(() => {
                const MODAL_PREVIEW_WIDTH = 280;
                const layoutConfig = getLayoutById(layout);
                const aspectRatioParts = layoutConfig?.aspectRatio.split('/').map((s) => parseFloat(s.trim())) || [1, 3];
                const previewHeight = Math.round(MODAL_PREVIEW_WIDTH / (aspectRatioParts[0] / aspectRatioParts[1]));
                const scale = MODAL_PREVIEW_WIDTH / previewWidth;

                return (
                  <div className="relative" style={{ width: MODAL_PREVIEW_WIDTH, height: previewHeight }}>
                    <PhotostripPreview
                      photos={photos}
                      cssFilter={cssFilter}
                      backgroundColor={backgroundColor}
                      caption={caption}
                      layout={layout}
                      captionFontFamily={captionFontFamily}
                      captionStyle={captionStyle}
                      fixedWidth={MODAL_PREVIEW_WIDTH}
                    />
                    {/* Stickers overlay (scaled from original preview size) */}
                    {stickers.length > 0 && (
                      <div className="absolute inset-0 pointer-events-none">
                        {stickers.map((sticker) => (
                          <img
                            key={sticker.id}
                            src={sticker.src}
                            alt=""
                            className="absolute"
                            style={{
                              left: sticker.x * scale,
                              top: sticker.y * scale,
                              width: sticker.width * scale,
                              height: 'auto',
                              transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg)`,
                              transformOrigin: 'center center',
                            }}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Format selector */}
            <div className="flex flex-col gap-2">
              <label htmlFor="format-select" className="text-white/80 text-sm font-medium">
                Format
              </label>
              <select
                id="format-select"
                value={format}
                onChange={(e) => setFormat(e.target.value as ExportFormat)}
                disabled={exportState.status === 'exporting'}
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-pink-500/50"
                style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='rgba(255,255,255,0.6)'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '20px' }}
                aria-label="Select export format"
              >
                <option value="png" style={{ backgroundColor: '#1a1a2e', color: 'white' }}>PNG (High Quality, Larger File)</option>
                <option value="jpg" style={{ backgroundColor: '#1a1a2e', color: 'white' }}>JPG (Good Quality, Smaller File)</option>
              </select>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleClose}
                disabled={exportState.status === 'exporting'}
                className="flex-1 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Back to Edit
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={exportState.status === 'exporting'}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-medium hover:shadow-pink-500/25 hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exportState.status === 'exporting' ? 'Exporting...' : 'Download'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
