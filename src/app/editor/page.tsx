'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { PhotostripPreview } from '@/components/editor/photostrip-preview';
import { FilterCarousel } from '@/components/editor/filter-carousel';
import { BackgroundPicker, STRIP_BACKGROUNDS } from '@/components/editor/background-picker';
import { CaptionInput } from '@/components/editor/caption-input';
import { LayoutPicker } from '@/components/editor/layout-picker';
import { FontPicker } from '@/components/editor/font-picker';
import { CaptionStylePicker } from '@/components/editor/caption-style-picker';
import { PHOTO_FILTER_PRESETS } from '@/lib/photo-filter-presets';
import { type StripLayoutId } from '@/lib/strip-layouts';
import { getCaptionFontById, type CaptionFontId } from '@/lib/caption-fonts';
import { type CaptionStyle, DEFAULT_CAPTION_STYLE } from '@/lib/caption-styles';

/**
 * Loading fallback for the editor page
 */
function EditorLoadingFallback() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-8"
      style={{ backgroundColor: 'oklch(0.12 0.02 280)' }}
    >
      <p className="text-lg text-white/60">Loading photos...</p>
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

  // Handle continue to download (placeholder for Phase 6)
  const handleContinueToDownload = () => {
    console.log('Continuing to download with:', {
      photos,
      filter: PHOTO_FILTER_PRESETS[selectedFilterIndex],
      backgroundColor,
      caption,
      layout: selectedLayout,
      font: selectedFont,
      captionStyle,
    });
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
        className="min-h-screen flex flex-col items-center justify-center gap-6 p-8"
        style={{ backgroundColor: 'oklch(0.12 0.02 280)' }}
      >
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-white">No Photos Found</h1>
          <p className="text-white/60">
            Take some photos first to create your photostrip.
          </p>
        </div>
        <Link
          href="/capture"
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold shadow-lg hover:shadow-pink-500/25 hover:scale-105 transition-all duration-200"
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
      style={{ backgroundColor: 'oklch(0.12 0.02 280)' }}
    >
      {/* Exit button - top left corner */}
      <Link
        href="/capture"
        className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80 hover:text-white hover:bg-white/20 transition-all duration-200 shadow-lg"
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
        <span className="text-sm font-medium">Back</span>
      </Link>

      {/* Full-width main layout */}
      <main className="relative z-10 h-screen flex">
        {/* Left side: Photostrip Preview - takes appropriate space */}
        <div className="w-[320px] xl:w-[380px] shrink-0 h-full flex items-center justify-center p-6 pl-8">
          <div className="w-full">
            <PhotostripPreview
              photos={photos}
              cssFilter={currentFilter}
              backgroundColor={backgroundColor}
              caption={caption}
              layout={selectedLayout}
              captionFontFamily={captionFontFamily}
              captionStyle={captionStyle}
            />
          </div>
        </div>

        {/* Right side: Controls Panel - uses remaining space */}
        <div className="flex-1 h-full overflow-y-auto p-6 pr-8 flex flex-col justify-center">
          {/* Controls in a 3-column grid on large screens */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 max-w-5xl">
            {/* Column 1: Layout & Filter */}
            <div className="flex flex-col gap-4">
              {/* Layout Picker */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <LayoutPicker
                  selectedLayout={selectedLayout}
                  onLayoutChange={setSelectedLayout}
                  dark
                />
              </div>

              {/* Filter Carousel */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <h2 className="text-sm font-semibold text-white mb-3">
                  Filter
                </h2>
                <FilterCarousel
                  selectedIndex={selectedFilterIndex}
                  onSelect={setSelectedFilterIndex}
                  samplePhoto={photos[0]}
                  dark
                />
              </div>
            </div>

            {/* Column 2: Caption & Font */}
            <div className="flex flex-col gap-4">
              {/* Caption Input */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <CaptionInput
                  value={caption}
                  onChange={setCaption}
                  dark
                />
              </div>

              {/* Font Picker */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <FontPicker
                  selectedFont={selectedFont}
                  onFontChange={setSelectedFont}
                  dark
                />
              </div>
            </div>

            {/* Column 3: Style & Background */}
            <div className="flex flex-col gap-4 md:col-span-2 xl:col-span-1">
              {/* Caption Style Picker */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <CaptionStylePicker
                  style={captionStyle}
                  onStyleChange={setCaptionStyle}
                  dark
                />
              </div>

              {/* Background Picker */}
              <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <BackgroundPicker
                  selectedColor={backgroundColor}
                  onColorChange={setBackgroundColor}
                  dark
                />
              </div>
            </div>
          </div>

          {/* Continue Button - below controls grid */}
          <div className="mt-6 max-w-5xl">
            <button
              onClick={handleContinueToDownload}
              className="w-full md:w-auto px-8 py-3 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-base font-semibold shadow-lg hover:shadow-pink-500/25 hover:scale-105 transition-all duration-200"
            >
              Continue to Download
            </button>
          </div>
        </div>
      </main>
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
