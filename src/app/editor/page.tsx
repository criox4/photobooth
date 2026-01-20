'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BaseLayout } from '@/components/layout/base-layout';
import { PhotostripPreview } from '@/components/editor/photostrip-preview';
import { FilterCarousel } from '@/components/editor/filter-carousel';
import { BackgroundPicker, STRIP_BACKGROUNDS } from '@/components/editor/background-picker';
import { CaptionInput } from '@/components/editor/caption-input';
import { LayoutPicker } from '@/components/editor/layout-picker';
import { PHOTO_FILTER_PRESETS } from '@/lib/photo-filter-presets';
import { type StripLayoutId } from '@/lib/strip-layouts';

export default function EditorPage() {
  // Page state
  const [photos, setPhotos] = useState<string[]>([]);
  const [selectedFilterIndex, setSelectedFilterIndex] = useState(0);
  const [backgroundColor, setBackgroundColor] = useState<string>(STRIP_BACKGROUNDS[0].value);
  const [caption, setCaption] = useState('');
  const [selectedLayout, setSelectedLayout] = useState<StripLayoutId>('classic');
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
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <BaseLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <p className="text-lg text-studio-600">Loading photos...</p>
        </div>
      </BaseLayout>
    );
  }

  // No photos state
  if (photos.length === 0) {
    return (
      <BaseLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
          <div className="text-center space-y-2">
            <h1 className="text-2xl font-bold text-studio-800">No Photos Found</h1>
            <p className="text-studio-600">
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
      </BaseLayout>
    );
  }

  // Get current filter CSS
  const currentFilter = PHOTO_FILTER_PRESETS[selectedFilterIndex].cssFilter;

  return (
    <BaseLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-studio-800">
            Edit Your Photostrip
          </h1>
          <p className="text-studio-600 mt-1">
            Apply filters, change layout, and add a caption
          </p>
        </div>

        {/* Main content - two columns on desktop */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Left: Photostrip Preview */}
          <div className="flex-1 flex justify-center lg:justify-end w-full">
            <div className="w-full max-w-xs">
              <PhotostripPreview
                photos={photos}
                cssFilter={currentFilter}
                backgroundColor={backgroundColor}
                caption={caption}
                layout={selectedLayout}
              />
            </div>
          </div>

          {/* Right: Controls Panel */}
          <div className="flex-1 w-full space-y-6">
            {/* Layout Picker */}
            <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl shadow-soft">
              <LayoutPicker
                selectedLayout={selectedLayout}
                onLayoutChange={setSelectedLayout}
              />
            </div>

            {/* Filter Carousel */}
            <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl shadow-soft">
              <h2 className="text-lg font-semibold text-studio-800 mb-3">
                Filter
              </h2>
              <FilterCarousel
                selectedIndex={selectedFilterIndex}
                onSelect={setSelectedFilterIndex}
                samplePhoto={photos[0]}
              />
            </div>

            {/* Background Picker */}
            <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl shadow-soft">
              <BackgroundPicker
                selectedColor={backgroundColor}
                onColorChange={setBackgroundColor}
              />
            </div>

            {/* Caption Input */}
            <div className="bg-white/50 backdrop-blur-sm p-4 rounded-2xl shadow-soft">
              <CaptionInput
                value={caption}
                onChange={setCaption}
              />
            </div>

            {/* Continue Button */}
            <button
              onClick={handleContinueToDownload}
              className="w-full px-8 py-4 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 text-white text-lg font-semibold shadow-lg hover:shadow-pink-500/25 hover:scale-105 transition-all duration-200"
            >
              Continue to Download
            </button>
          </div>
        </div>
      </div>
    </BaseLayout>
  );
}
