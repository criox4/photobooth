'use client';

import { useState, useCallback } from 'react';
import { BaseLayout } from '@/components/layout/base-layout';
import { useCamera } from '@/hooks/use-camera';
import { useCaptureSequence } from '@/hooks/use-capture-sequence';
import { useKeyboardTrigger } from '@/hooks/use-keyboard-trigger';
import { useLightSettings } from '@/hooks/use-light-settings';
import { captureFrameWithFilter } from '@/lib/capture-utils';
import { CameraPermission } from '@/components/camera/camera-permission';
import { CameraViewfinder } from '@/components/camera/camera-viewfinder';
import { CountdownOverlay } from '@/components/camera/countdown-overlay';
import { CaptureButton } from '@/components/camera/capture-button';
import { PhotoThumbnails } from '@/components/camera/photo-thumbnails';
import { FlashOverlay } from '@/components/camera/flash-overlay';
import { LightPanel } from '@/components/camera/light-panel';
import { ViewfinderGlow } from '@/components/camera/viewfinder-glow';

export default function CapturePage() {
  // Camera stream management
  const { videoRef, stream, state: cameraState, startCamera } = useCamera();

  // Light settings management
  const {
    settings: lightSettings,
    filterString,
    setBrightness,
    setWarmth,
    setTintColor,
    setTintIntensity,
    applyPreset,
    reset: resetLight,
    presets,
    isComparing,
    setIsComparing,
  } = useLightSettings();

  // Flash state for capture feedback
  const [showFlash, setShowFlash] = useState(false);

  // Capture callback - wraps captureFrameWithFilter and triggers flash
  const handleCapture = useCallback(() => {
    if (!videoRef.current) return null;

    // Trigger flash effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 300);

    return captureFrameWithFilter(videoRef.current);
  }, [videoRef]);

  // Capture sequence state machine
  const { state: sequenceState, photos, startSequence, reset } = useCaptureSequence({
    onCapture: handleCapture,
  });

  // Keyboard trigger (spacebar) - only enabled when camera is active and sequence is idle
  const canStartCapture = cameraState === 'active' && sequenceState.status === 'idle';
  useKeyboardTrigger(' ', startSequence, canStartCapture);

  // Get current photo index from sequence state
  const getCurrentPhotoIndex = () => {
    if (sequenceState.status === 'countdown' || sequenceState.status === 'capturing' || sequenceState.status === 'interval') {
      return sequenceState.photoIndex;
    }
    return undefined;
  };

  // Get countdown seconds from sequence state
  const getCountdownSeconds = () => {
    if (sequenceState.status === 'countdown') {
      return sequenceState.secondsRemaining;
    }
    return 0;
  };

  // Determine if capture button should be disabled
  const isCapturing = sequenceState.status !== 'idle' && sequenceState.status !== 'complete';

  return (
    <BaseLayout>
      <div className="max-w-5xl mx-auto">
        {/* Show camera permission flow if camera not active */}
        {cameraState !== 'active' && (
          <div className="max-w-2xl mx-auto">
            <CameraPermission
              state={cameraState}
              onRequestPermission={startCamera}
            />
          </div>
        )}

        {/* Show camera UI when active */}
        {cameraState === 'active' && (
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Light panel on left (top on mobile) */}
            <div className="lg:order-1 order-2 shrink-0">
              <LightPanel
                settings={lightSettings}
                presets={presets}
                onBrightnessChange={setBrightness}
                onWarmthChange={setWarmth}
                onTintColorChange={setTintColor}
                onTintIntensityChange={setTintIntensity}
                onPresetSelect={applyPreset}
                onReset={resetLight}
                isComparing={isComparing}
                onCompareToggle={setIsComparing}
              />
            </div>

            {/* Viewfinder area with glow */}
            <div className="flex-1 lg:order-2 order-1">
              <ViewfinderGlow
                warmth={lightSettings.warmth}
                tintColor={lightSettings.tintColor}
                intensity={lightSettings.tintIntensity || 0.8}
              >
                <div className="relative aspect-video">
                  <CameraViewfinder
                    videoRef={videoRef}
                    stream={stream}
                    filterStyle={isComparing ? 'none' : filterString}
                    className="w-full h-full"
                  />

                  {/* Countdown overlay */}
                  <CountdownOverlay seconds={getCountdownSeconds()} />

                  {/* Flash overlay */}
                  <FlashOverlay show={showFlash} />
                </div>
              </ViewfinderGlow>

              {/* Controls below viewfinder */}
              <div className="flex flex-col items-center gap-4 mt-4">
                {sequenceState.status === 'complete' ? (
                  // Complete state - show message and restart option
                  <div className="flex flex-col items-center gap-4">
                    <p className="text-lg font-semibold text-sage-500">
                      All photos captured!
                    </p>
                    <button
                      onClick={reset}
                      className="px-6 py-3 rounded-pill bg-blush-400 text-white font-medium shadow-soft hover:bg-blush-500 hover:shadow-card transition-all"
                    >
                      Start Over
                    </button>
                  </div>
                ) : (
                  // Idle or capturing states
                  <>
                    {/* Capture button - only show when idle */}
                    {sequenceState.status === 'idle' && (
                      <CaptureButton
                        onClick={startSequence}
                        disabled={!canStartCapture}
                      />
                    )}

                    {/* Status text during capture sequence */}
                    {sequenceState.status === 'interval' && (
                      <p className="text-lg font-semibold text-blush-500 animate-pulse">
                        Get Ready!
                      </p>
                    )}

                    {/* Photo indicator */}
                    {isCapturing && (
                      <p className="text-sm text-gray-600">
                        Photo {(getCurrentPhotoIndex() ?? 0) + 1} of 4
                      </p>
                    )}

                    {/* Hint text when idle */}
                    {sequenceState.status === 'idle' && (
                      <p className="text-sm text-gray-500">
                        Press the button or spacebar to start
                      </p>
                    )}
                  </>
                )}
              </div>

              {/* Photo thumbnails */}
              <div className="py-4">
                <PhotoThumbnails
                  photos={photos}
                  currentIndex={getCurrentPhotoIndex()}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </BaseLayout>
  );
}
