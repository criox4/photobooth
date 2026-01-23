'use client';

import { Suspense, useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PhotostripPreview } from '@/components/editor/photostrip-preview';
import { FilterCarousel } from '@/components/editor/filter-carousel';
import { BackgroundPicker } from '@/components/editor/background-picker';
import { STRIP_BACKGROUNDS } from '@/lib/strip-backgrounds';
import { CaptionInput } from '@/components/editor/caption-input';
import { LayoutPicker } from '@/components/editor/layout-picker';
import { FontPicker } from '@/components/editor/font-picker';
import { CaptionStylePicker } from '@/components/editor/caption-style-picker';
import { PHOTO_FILTER_PRESETS } from '@/lib/photo-filter-presets';
import { type StripLayoutId, getLayoutById } from '@/lib/strip-layouts';
import { getCaptionFontById, type CaptionFontId } from '@/lib/caption-fonts';
import { type CaptionStyle, DEFAULT_CAPTION_STYLE } from '@/lib/caption-styles';
import { PreviewModal } from '@/components/editor/preview-modal';
import { ExportModal } from '@/components/editor/export-modal';
import { StarBackground } from '@/components/ui/star-background';
import { useStickers } from '@/hooks/use-stickers';
import { StickerPicker } from '@/components/editor/sticker-picker';
import { StickerCanvas, type StickerCanvasRef } from '@/components/editor/sticker-canvas';

/**
 * Loading fallback for the editor page
 */
function EditorLoadingFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ backgroundColor: 'oklch(0.08 0.02 280)' }}
    >
      <StarBackground />
      <p className="text-xl text-white/60 relative z-10">Loading photos...</p>
    </div>
  );
}

/**
 * Main editor content component that uses useSearchParams
 */
function EditorContent() {
  // Page state
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedFilterIndex, setSelectedFilterIndex] = useState(0);
  const [backgroundColor, setBackgroundColor] = useState<string>(STRIP_BACKGROUNDS[0].value);
  const [caption, setCaption] = useState('');
  const [selectedLayout, setSelectedLayout] = useState<StripLayoutId>('classic');
  const [selectedFont, setSelectedFont] = useState<CaptionFontId>('geist');
  const [captionStyle, setCaptionStyle] = useState<CaptionStyle>(DEFAULT_CAPTION_STYLE);
  const [isLoading, setIsLoading] = useState(true);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);

  // Sticker state
  const {
    stickers,
    selectedId,
    addSticker,
    updateSticker,
    removeSticker,
    selectSticker,
  } = useStickers();
  const stickerCanvasRef = useRef<StickerCanvasRef>(null);

  const searchParams = useSearchParams();

  // Read photos on mount from URL or sessionStorage
  useEffect(() => {
    // Check URL params first
    const urlPhotos = searchParams.get('photos');
    if (urlPhotos) {
      try {
        const parsed = JSON.parse(urlPhotos);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPhotos(parsed);
          setIsLoading(false);
          return;
        }
      } catch {
        // Invalid JSON, fallback to sessionStorage
      }
    }

    // Fallback: check sessionStorage
    const storedPhotos = sessionStorage.getItem('photobooth-photos');
    if (storedPhotos) {
      try {
        const parsed = JSON.parse(storedPhotos);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPhotos(parsed);
        }
      } catch {
        // Invalid JSON, photos will remain empty
      }
    }

    setIsLoading(false);
  }, [searchParams]);

  // Handle continue to download - opens export modal
  const handleContinueToDownload = () => {
    setShowExportModal(true);
  };

  // Get the font family for the selected font
  const captionFontFamily = getCaptionFontById(selectedFont)?.fontFamily || 'var(--font-geist-sans)';

  // Loading state
  if (isLoading) {
    return <EditorLoadingFallback />;
  }

  // No photos state
  if (photos.length === 0) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-8 p-8 relative"
        style={{ backgroundColor: 'oklch(0.08 0.02 280)' }}
      >
        <StarBackground />
        <div className="text-center space-y-3 relative z-10">
          <h1 className="text-3xl font-bold text-white">No Photos Found</h1>
          <p className="text-lg text-white/60">
            Take some photos first to create your photostrip.
          </p>
        </div>
        <Link
          href="/capture"
          className="px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-lg font-semibold shadow-lg hover:shadow-pink-500/25 hover:scale-105 transition-all duration-200 relative z-10"
        >
          Go to Capture
        </Link>
      </div>
    );
  }

  // Get current filter CSS
  const currentFilter = PHOTO_FILTER_PRESETS[selectedFilterIndex].cssFilter;

  return (
    <div
      className="min-h-screen relative"
      style={{ backgroundColor: 'oklch(0.08 0.02 280)' }}
    >
      <StarBackground />
      {/* Full-height flex layout */}
      <main className="relative z-10 h-screen flex flex-col px-8 py-6">
        {/* Header - fixed height */}
        <header className="w-full max-w-7xl mx-auto flex items-center justify-between mb-6 shrink-0">
          <Link
            href="/capture"
            className="flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 shadow-lg"
            aria-label="Exit editor"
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
              <polyline points="15 18 9 12 15 6" />
            </svg>
            <span className="text-base font-medium">Back</span>
          </Link>

          <h1 className="text-3xl font-bold text-white">Edit Your Photostrip</h1>

          {/* Spacer for centering */}
          <div className="w-[100px]" />
        </header>

        {/* Main content: Strip + Controls side by side - fills remaining space */}
        <div className="w-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-10 flex-1 min-h-0">
          {/* Left: Photostrip Preview with sticker overlay */}
          <div className="lg:w-[420px] xl:w-[480px] shrink-0 flex items-center justify-center">
            <div className="relative flex items-center justify-center bg-black/20 rounded-xl p-4">
              {/* Fixed-dimension preview container for sticker alignment */}
              {(() => {
                const PREVIEW_WIDTH = 350;
                const layoutConfig = getLayoutById(selectedLayout);
                const aspectRatioParts = layoutConfig?.aspectRatio.split('/').map((s) => parseFloat(s.trim())) || [1, 3];
                const previewHeight = Math.round(PREVIEW_WIDTH / (aspectRatioParts[0] / aspectRatioParts[1]));

                return (
                  <div className="relative" style={{ width: PREVIEW_WIDTH, height: previewHeight }}>
                    <PhotostripPreview
                      photos={photos}
                      cssFilter={currentFilter}
                      backgroundColor={backgroundColor}
                      caption={caption}
                      layout={selectedLayout}
                      captionFontFamily={captionFontFamily}
                      captionStyle={captionStyle}
                      fixedWidth={PREVIEW_WIDTH}
                    />
                    <div className="absolute inset-0">
                      <StickerCanvas
                        ref={stickerCanvasRef}
                        width={PREVIEW_WIDTH}
                        height={previewHeight}
                        stickers={stickers}
                        selectedId={selectedId}
                        onSelect={selectSticker}
                        onStickerChange={(id, updates) => updateSticker(id, updates)}
                        onDeleteSticker={removeSticker}
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Expand button */}
              <button
                type="button"
                onClick={() => setShowFullPreview(true)}
                className="absolute top-3 right-3 p-2 rounded-lg bg-black/50 hover:bg-black/70 text-white/80 hover:text-white transition-colors z-20"
                aria-label="View full size preview"
                title="Expand preview"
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
                  <polyline points="15 3 21 3 21 9" />
                  <polyline points="9 21 3 21 3 15" />
                  <line x1="21" y1="3" x2="14" y2="10" />
                  <line x1="3" y1="21" x2="10" y2="14" />
                </svg>
              </button>
            </div>
          </div>

          {/* Right: Controls in 2-column grid - scrollable if needed */}
          <div className="flex-1 flex flex-col gap-6 min-h-0 overflow-y-auto pr-2">
            {/* 2-column controls grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Layout Picker */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <LayoutPicker
                  selectedLayout={selectedLayout}
                  onLayoutChange={setSelectedLayout}
                  dark
                />
              </div>

              {/* Filter Carousel */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <h2 className="text-base font-semibold text-white mb-4">
                  Filter
                </h2>
                <FilterCarousel
                  selectedIndex={selectedFilterIndex}
                  onSelect={setSelectedFilterIndex}
                  samplePhoto={photos[0]}
                  dark
                />
              </div>

              {/* Caption Input */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <CaptionInput
                  value={caption}
                  onChange={setCaption}
                  dark
                />
              </div>

              {/* Font Picker */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <FontPicker
                  selectedFont={selectedFont}
                  onFontChange={setSelectedFont}
                  dark
                />
              </div>

              {/* Caption Style Picker */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <CaptionStylePicker
                  style={captionStyle}
                  onStyleChange={setCaptionStyle}
                  dark
                />
              </div>

              {/* Background Picker */}
              <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <BackgroundPicker
                  selectedColor={backgroundColor}
                  onColorChange={setBackgroundColor}
                  dark
                />
              </div>

              {/* Stickers Panel - spans full width for more room */}
              <div className="md:col-span-2 bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10">
                <StickerPicker
                  onStickerSelect={(stickerId) => addSticker(stickerId)}
                  dark
                />
                {selectedId && (
                  <button
                    onClick={() => removeSticker(selectedId)}
                    className="mt-4 w-full px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
                  >
                    Remove Selected
                  </button>
                )}
              </div>
            </div>

            {/* Continue Button - full width, sticky at bottom of controls */}
            <button
              onClick={handleContinueToDownload}
              className="w-full px-10 py-5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-xl font-semibold shadow-lg hover:shadow-pink-500/25 hover:scale-[1.02] transition-all duration-200 shrink-0 mt-auto"
            >
              Continue to Download
            </button>
          </div>
        </div>
      </main>

      {/* Full-size preview modal */}
      <PreviewModal
        isOpen={showFullPreview}
        onClose={() => setShowFullPreview(false)}
        photos={photos}
        cssFilter={currentFilter}
        backgroundColor={backgroundColor}
        caption={caption}
        layout={selectedLayout}
        captionFontFamily={captionFontFamily}
        captionStyle={captionStyle}
      />

      {/* Export modal */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        photos={photos}
        cssFilter={currentFilter}
        backgroundColor={backgroundColor}
        caption={caption}
        layout={selectedLayout}
        captionFontFamily={captionFontFamily}
        captionStyle={captionStyle}
        stickerCanvasRef={stickerCanvasRef}
        stickers={stickers}
        previewWidth={350}
      />
    </div>
  );
}

/**
 * Editor page with Suspense boundary for useSearchParams
 */
export default function EditorPage() {
  return (
    <Suspense fallback={<EditorLoadingFallback />}>
      <EditorContent />
    </Suspense>
  );
}
