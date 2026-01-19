'use client';

import { useState, useCallback } from 'react';
import { StudioLayout } from '@/components/layout/studio-layout';
import { useCamera } from '@/hooks/use-camera';
import { useCaptureSequence } from '@/hooks/use-capture-sequence';
import { useKeyboardTrigger } from '@/hooks/use-keyboard-trigger';
import { useLightSettings } from '@/hooks/use-light-settings';
import { useCaptureSound } from '@/hooks/use-capture-sound';
import { captureFrameWithFilter } from '@/lib/capture-utils';
import { CameraPermission } from '@/components/camera/camera-permission';
import { CameraViewfinder } from '@/components/camera/camera-viewfinder';
import { CountdownOverlay } from '@/components/camera/countdown-overlay';
import { CaptureButton } from '@/components/camera/capture-button';
import { PhotoThumbnails } from '@/components/camera/photo-thumbnails';
import { FlashOverlay } from '@/components/camera/flash-overlay';
import { LightPanel } from '@/components/camera/light-panel';
import { PhotoGrid } from '@/components/review/photo-grid';
import { RetakeComparison } from '@/components/review/retake-comparison';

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

  // Sound management
  const { playShutter, isMuted, toggleMute } = useCaptureSound();

  // Flash state for capture feedback
  const [showFlash, setShowFlash] = useState(false);
  const [flashKey, setFlashKey] = useState(0);

  // Capture callback - wraps captureFrameWithFilter and triggers flash + sound
  const handleCapture = useCallback(() => {
    if (!videoRef.current) return null;

    // Play shutter sound
    playShutter();

    // Trigger flash effect with new key for animation restart
    setShowFlash(true);
    setFlashKey((prev) => prev + 1);
    setTimeout(() => setShowFlash(false), 300);

    return captureFrameWithFilter(videoRef.current);
  }, [videoRef, playShutter]);

  // Capture sequence state machine
  const {
    state: sequenceState,
    photos,
    startSequence,
    reset,
    startRetake,
    confirmRetake,
    finishReview,
  } = useCaptureSequence({
    onCapture: handleCapture,
  });

  // Keyboard trigger (spacebar) - only enabled when camera is active and sequence is idle
  const canStartCapture = cameraState === 'active' && sequenceState.status === 'idle';
  useKeyboardTrigger(' ', startSequence, canStartCapture);

  // Get current photo index from sequence state
  const getCurrentPhotoIndex = () => {
    if (
      sequenceState.status === 'countdown' ||
      sequenceState.status === 'capturing' ||
      sequenceState.status === 'interval'
    ) {
      return sequenceState.photoIndex;
    }
    if (sequenceState.status === 'retaking') {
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

  // Determine if capture is in progress (for initial sequence)
  const isCapturing =
    sequenceState.status === 'countdown' ||
    sequenceState.status === 'capturing' ||
    sequenceState.status === 'interval';

  // Is in retake capture flow
  const isRetaking = sequenceState.status === 'retaking';

  // Handle continue to editor
  const handleContinueToEditor = () => {
    finishReview();
    // For now, log to console (editor page doesn't exist yet)
    console.log('Continuing to editor with photos:', photos);
  };

  // Mute toggle button component
  const MuteButton = () => (
    <button
      onClick={toggleMute}
      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/30 hover:bg-black/50 transition-colors"
      aria-label={isMuted ? 'Unmute shutter sound' : 'Mute shutter sound'}
    >
      {isMuted ? (
        // Muted icon (speaker with X)
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <line x1="23" y1="9" x2="17" y2="15" />
          <line x1="17" y1="9" x2="23" y2="15" />
        </svg>
      ) : (
        // Speaker icon
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-5 h-5"
        >
          <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
        </svg>
      )}
    </button>
  );

  // Render capture viewfinder UI (used during capture and retake)
  const renderViewfinder = (showControls: boolean, isRetakeMode: boolean = false) => (
    <div className="flex-1">
      {/* Viewfinder with rounded corners and subtle border */}
      <div className="relative aspect-video rounded-2xl overflow-hidden border border-studio-800/50 shadow-elevated">
        <CameraViewfinder
          videoRef={videoRef}
          stream={stream}
          filterStyle={isComparing ? 'none' : filterString}
          className="w-full h-full"
        />

        {/* Mute toggle button */}
        <MuteButton />

        {/* Countdown overlay */}
        <CountdownOverlay seconds={getCountdownSeconds()} />

        {/* Flash overlay with key for animation restart */}
        <FlashOverlay show={showFlash} flashKey={flashKey} />
      </div>

      {/* Controls below viewfinder */}
      {showControls && (
        <div className="flex flex-col items-center gap-4 mt-6">
          {isRetakeMode ? (
            // Retake mode - show retake indicator
            <p className="text-lg font-semibold text-hot-pink">
              Retaking photo {(getCurrentPhotoIndex() ?? 0) + 1}
            </p>
          ) : (
            // Normal capture mode
            <>
              {/* Capture button - only show when idle */}
              {sequenceState.status === 'idle' && (
                <CaptureButton onClick={startSequence} disabled={!canStartCapture} />
              )}

              {/* Status text during capture sequence */}
              {sequenceState.status === 'interval' && (
                <p className="text-lg font-semibold text-hot-pink animate-pulse">Get Ready!</p>
              )}

              {/* Photo indicator */}
              {isCapturing && (
                <p className="text-sm text-cream-200">
                  Photo {(getCurrentPhotoIndex() ?? 0) + 1} of 4
                </p>
              )}

              {/* Hint text when idle */}
              {sequenceState.status === 'idle' && (
                <p className="text-sm text-studio-600">Press the button or spacebar to start</p>
              )}
            </>
          )}
        </div>
      )}

      {/* Photo thumbnails - only during initial capture */}
      {!isRetakeMode && (
        <div className="py-4">
          <PhotoThumbnails photos={photos} currentIndex={getCurrentPhotoIndex()} dark />
        </div>
      )}
    </div>
  );

  return (
    <StudioLayout
      warmth={lightSettings.warmth}
      tintColor={lightSettings.tintColor}
      intensity={lightSettings.tintIntensity || 0.8}
      glowEnabled={cameraState === 'active'}
    >
      <div className="max-w-5xl mx-auto">
        {/* Show camera permission flow if camera not active */}
        {cameraState !== 'active' && (
          <div className="max-w-2xl mx-auto">
            <CameraPermission state={cameraState} onRequestPermission={startCamera} dark />
          </div>
        )}

        {/* Camera active - render based on sequence state */}
        {cameraState === 'active' && (
          <>
            {/* IDLE or CAPTURING states - show full capture UI */}
            {(sequenceState.status === 'idle' || isCapturing) && (
              <div className="flex flex-col lg:flex-row gap-6">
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

                {/* Viewfinder area */}
                <div className="lg:order-2 order-1 flex-1">{renderViewfinder(true)}</div>
              </div>
            )}

            {/* REVIEWING state - show PhotoGrid */}
            {sequenceState.status === 'reviewing' && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-2xl font-semibold text-cream-100 mb-2">Review Your Photos</h2>
                  <p className="text-studio-600">Hover over a photo to retake it</p>
                </div>

                <PhotoGrid photos={sequenceState.photos} onRetake={startRetake} dark />

                {/* Action buttons */}
                <div className="flex justify-center gap-4">
                  <button
                    onClick={reset}
                    className="px-6 py-3 rounded-pill bg-studio-800 text-cream-200 font-medium shadow-soft hover:bg-studio-700 transition-colors border border-studio-700"
                  >
                    Start Over
                  </button>
                  <button
                    onClick={handleContinueToEditor}
                    className="px-8 py-4 rounded-pill bg-hot-pink text-white text-lg font-semibold shadow-card hover:bg-blush-500 transition-colors"
                  >
                    Continue to Editor
                  </button>
                </div>
              </div>
            )}

            {/* RETAKING state - show viewfinder for single photo capture */}
            {isRetaking && (
              <div className="max-w-2xl mx-auto">{renderViewfinder(true, true)}</div>
            )}

            {/* COMPARING state - show side-by-side comparison */}
            {sequenceState.status === 'comparing' && (
              <RetakeComparison
                originalPhoto={sequenceState.originalPhoto}
                newPhoto={sequenceState.newPhoto}
                onKeepOriginal={() => confirmRetake(false)}
                onUseNew={() => confirmRetake(true)}
                dark
              />
            )}

            {/* COMPLETE state - show completion message */}
            {sequenceState.status === 'complete' && (
              <div className="text-center space-y-6">
                <div>
                  <h2 className="text-2xl font-semibold text-cream-100 mb-2">
                    Photos Ready!
                  </h2>
                  <p className="text-studio-600">Your photos are ready for the editor</p>
                </div>

                <div className="flex justify-center gap-4">
                  <button
                    onClick={reset}
                    className="px-6 py-3 rounded-pill bg-studio-800 text-cream-200 font-medium shadow-soft hover:bg-studio-700 transition-colors border border-studio-700"
                  >
                    Start Over
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </StudioLayout>
  );
}
