'use client';

import { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { StudioLayout } from '@/components/layout/studio-layout';
import { useCamera } from '@/hooks/use-camera';
import { useCaptureSequence } from '@/hooks/use-capture-sequence';
import { useKeyboardTrigger } from '@/hooks/use-keyboard-trigger';
import { useLightSettings } from '@/hooks/use-light-settings';
import { useImageControls } from '@/hooks/use-image-controls';
import { useAdvancedToneControls } from '@/hooks/use-advanced-tone-controls';
import { useCaptureSound } from '@/hooks/use-capture-sound';
import { captureFrameWithFilter } from '@/lib/capture-utils';
import {
  buildCombinedFilterString,
  DEFAULT_IMAGE_CONTROLS,
  DEFAULT_ADVANCED_TONE_CONTROLS,
  type LightPreset
} from '@/lib/filter-utils';
import { CameraPermission } from '@/components/camera/camera-permission';
import { CameraViewfinder } from '@/components/camera/camera-viewfinder';
import { CountdownOverlay } from '@/components/camera/countdown-overlay';
import { CaptureButton } from '@/components/camera/capture-button';
import { PhotoThumbnails } from '@/components/camera/photo-thumbnails';
import { FlashOverlay } from '@/components/camera/flash-overlay';
import { LightPanel } from '@/components/camera/light-panel';
import { PhotoGrid } from '@/components/review/photo-grid';
import { RetakeComparison } from '@/components/review/retake-comparison';
import { NeonButton } from '@/components/ui/neon-button';

export default function CapturePage() {
  const router = useRouter();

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

  // Image controls management
  const imageControls = useImageControls();

  // Advanced tone controls management
  const advancedToneControls = useAdvancedToneControls();

  // Combined filter string for preview (image controls + advanced tone + light settings)
  const combinedFilterString = useMemo(
    () => buildCombinedFilterString(lightSettings, imageControls.controls, advancedToneControls.controls),
    [lightSettings, imageControls.controls, advancedToneControls.controls]
  );

  // Sound management
  const { playShutter, isMuted, toggleMute } = useCaptureSound();

  // Flash state for capture feedback
  const [showFlash, setShowFlash] = useState(false);
  const [flashKey, setFlashKey] = useState(0);

  // Handle preset selection - also applies preset's image/tone controls
  const handlePresetSelect = useCallback(
    (preset: LightPreset) => {
      // Apply light settings
      applyPreset(preset);

      // Apply image controls from preset (or reset to defaults)
      imageControls.setContrast(preset.contrast ?? DEFAULT_IMAGE_CONTROLS.contrast);
      imageControls.setSaturation(preset.saturation ?? DEFAULT_IMAGE_CONTROLS.saturation);
      imageControls.setExposure(preset.exposure ?? DEFAULT_IMAGE_CONTROLS.exposure);

      // Apply advanced tone controls from preset (or reset to defaults)
      advancedToneControls.setShadows(preset.shadows ?? DEFAULT_ADVANCED_TONE_CONTROLS.shadows);
      advancedToneControls.setHighlights(preset.highlights ?? DEFAULT_ADVANCED_TONE_CONTROLS.highlights);
      advancedToneControls.setBlackPoint(preset.blackPoint ?? DEFAULT_ADVANCED_TONE_CONTROLS.blackPoint);
    },
    [applyPreset, imageControls, advancedToneControls]
  );

  // Combined reset handler for both basic and advanced tone controls
  const handleResetAllImageControls = useCallback(() => {
    imageControls.resetAll();
  }, [imageControls]);

  const handleResetAllAdvancedTone = useCallback(() => {
    advancedToneControls.resetAll();
  }, [advancedToneControls]);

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
    // Store photos in sessionStorage for the editor page
    sessionStorage.setItem('photobooth-photos', JSON.stringify(photos));
    // Navigate to editor
    router.push('/editor');
  };

  // Mute toggle button component
  const MuteButton = () => (
    <button
      onClick={toggleMute}
      className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50 transition-colors"
      aria-label={isMuted ? 'Unmute shutter sound' : 'Mute shutter sound'}
    >
      {isMuted ? (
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
    <div className="flex flex-col items-center gap-6">
      {/* Viewfinder with rounded corners - LARGER */}
      <div className="relative w-full max-w-3xl aspect-video rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/10">
        <CameraViewfinder
          videoRef={videoRef}
          stream={stream}
          filterStyle={isComparing ? 'none' : combinedFilterString}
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
        <div className="flex flex-col items-center gap-5">
          {isRetakeMode ? (
            // Retake mode - show retake indicator
            <p className="text-lg font-semibold text-pink-400">
              Retaking photo {(getCurrentPhotoIndex() ?? 0) + 1}
            </p>
          ) : (
            // Normal capture mode
            <>
              {/* Capture button - only show when idle */}
              {sequenceState.status === 'idle' && (
                <div className="flex flex-col items-center gap-3">
                  <CaptureButton onClick={startSequence} disabled={!canStartCapture} />
                  {/* Keyboard hint */}
                  <div className="flex items-center gap-2 text-white/40 text-sm">
                    <span>or press</span>
                    <kbd className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/20 font-mono text-white/70 text-xs">
                      Space
                    </kbd>
                    <span>to start</span>
                  </div>
                </div>
              )}

              {/* Status text during capture sequence */}
              {sequenceState.status === 'interval' && (
                <p className="text-xl font-bold text-pink-400 animate-pulse">Get Ready!</p>
              )}

              {/* Photo indicator */}
              {isCapturing && (
                <p className="text-sm text-white/60">Photo {(getCurrentPhotoIndex() ?? 0) + 1} of 4</p>
              )}
            </>
          )}
        </div>
      )}

      {/* Photo thumbnails - only during initial capture */}
      {!isRetakeMode && (
        <div className="pt-2">
          <PhotoThumbnails photos={photos} currentIndex={getCurrentPhotoIndex()} dark />
        </div>
      )}
    </div>
  );

  return (
    <StudioLayout
      warmth={lightSettings.warmth}
      tintColor={lightSettings.tintColor}
      intensity={lightSettings.tintIntensity}
      glowEnabled={cameraState === 'active' && lightSettings.tintColor !== null && lightSettings.tintIntensity > 0}
    >
      <div className="w-full max-w-6xl mx-auto">
        {/* Show camera permission flow if camera not active */}
        {cameraState !== 'active' && (
          <div className="max-w-md mx-auto">
            <CameraPermission state={cameraState} onRequestPermission={startCamera} dark />
          </div>
        )}

        {/* Camera active - render based on sequence state */}
        {cameraState === 'active' && (
          <>
            {/* IDLE or CAPTURING states - show full capture UI */}
            {(sequenceState.status === 'idle' || isCapturing) && (
              <div className="flex flex-col lg:flex-row gap-8 items-center">
                {/* Light panel on left - fixed width, self-start so it doesn't stretch */}
                <div className="hidden lg:block w-[420px] shrink-0 self-start">
                  <LightPanel
                    settings={lightSettings}
                    presets={presets}
                    onBrightnessChange={setBrightness}
                    onWarmthChange={setWarmth}
                    onTintColorChange={setTintColor}
                    onTintIntensityChange={setTintIntensity}
                    onPresetSelect={handlePresetSelect}
                    onReset={resetLight}
                    isComparing={isComparing}
                    onCompareToggle={setIsComparing}
                    imageControls={imageControls.controls}
                    onContrastChange={imageControls.setContrast}
                    onSaturationChange={imageControls.setSaturation}
                    onExposureChange={imageControls.setExposure}
                    onResetImageControl={imageControls.resetControl}
                    onResetAllImageControls={handleResetAllImageControls}
                    imageControlsModifiedCount={imageControls.modifiedCount}
                    advancedToneControls={advancedToneControls.controls}
                    onShadowsChange={advancedToneControls.setShadows}
                    onHighlightsChange={advancedToneControls.setHighlights}
                    onBlackPointChange={advancedToneControls.setBlackPoint}
                    onResetAdvancedToneControl={advancedToneControls.resetControl}
                    advancedToneModifiedCount={advancedToneControls.modifiedCount}
                    onResetAllAdvancedTone={handleResetAllAdvancedTone}
                  />
                </div>

                {/* Viewfinder area - centered in flex container */}
                <div className="flex-1 flex justify-center pt-0">{renderViewfinder(true)}</div>
              </div>
            )}

            {/* REVIEWING state - show PhotoGrid */}
            {sequenceState.status === 'reviewing' && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2
                    className="text-3xl font-bold text-white mb-2"
                    style={{ fontFamily: 'var(--font-dynapuff)' }}
                  >
                    Review Your Photos
                  </h2>
                  <p className="text-white/50">Hover over a photo to retake it</p>
                </div>

                <PhotoGrid photos={sequenceState.photos} onRetake={startRetake} dark />

                {/* Action buttons */}
                <div className="flex justify-center gap-4">
                  <button
                    onClick={reset}
                    className="px-6 py-3 rounded-2xl bg-white/10 text-white/80 font-medium shadow-lg hover:bg-white/20 transition-all duration-200 border border-white/20"
                  >
                    Start Over
                  </button>
                  <NeonButton onClick={handleContinueToEditor} variant="rainbow" size="lg">
                    Continue to Editor
                  </NeonButton>
                </div>
              </div>
            )}

            {/* RETAKING state - show viewfinder for single photo capture */}
            {isRetaking && <div className="max-w-2xl mx-auto">{renderViewfinder(true, true)}</div>}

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
                  <h2
                    className="text-3xl font-bold text-white mb-2"
                    style={{ fontFamily: 'var(--font-dynapuff)' }}
                  >
                    Photos Ready!
                  </h2>
                  <p className="text-white/50">Your photos are ready for the editor</p>
                </div>

                <div className="flex justify-center gap-4">
                  <button
                    onClick={reset}
                    className="px-6 py-3 rounded-2xl bg-white/10 text-white/80 font-medium shadow-lg hover:bg-white/20 transition-all duration-200 border border-white/20"
                  >
                    Start Over
                  </button>
                  <NeonButton onClick={handleContinueToEditor} variant="rainbow" size="lg">
                    Continue to Editor
                  </NeonButton>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </StudioLayout>
  );
}
