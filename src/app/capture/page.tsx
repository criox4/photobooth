'use client';

import { useState, useCallback } from 'react';
import { BaseLayout } from '@/components/layout/base-layout';
import { useCamera } from '@/hooks/use-camera';
import { useCaptureSequence } from '@/hooks/use-capture-sequence';
import { useKeyboardTrigger } from '@/hooks/use-keyboard-trigger';
import { captureFrame } from '@/lib/capture-utils';
import { CameraPermission } from '@/components/camera/camera-permission';
import { CameraViewfinder } from '@/components/camera/camera-viewfinder';
import { CountdownOverlay } from '@/components/camera/countdown-overlay';
import { CaptureButton } from '@/components/camera/capture-button';
import { PhotoThumbnails } from '@/components/camera/photo-thumbnails';
import { FlashOverlay } from '@/components/camera/flash-overlay';

export default function CapturePage() {
  // Camera stream management
  const { videoRef, stream, state: cameraState, startCamera } = useCamera();

  // Flash state for capture feedback
  const [showFlash, setShowFlash] = useState(false);

  // Capture callback - wraps captureFrame and triggers flash
  const handleCapture = useCallback(() => {
    if (!videoRef.current) return null;

    // Trigger flash effect
    setShowFlash(true);
    setTimeout(() => setShowFlash(false), 300);

    return captureFrame(videoRef.current);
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
      <div className="max-w-2xl mx-auto">
        {/* Show camera permission flow if camera not active */}
        {cameraState !== 'active' && (
          <CameraPermission
            state={cameraState}
            onRequestPermission={startCamera}
          />
        )}

        {/* Show camera UI when active */}
        {cameraState === 'active' && (
          <div className="flex flex-col gap-6">
            {/* Camera viewfinder area */}
            <div className="relative aspect-video">
              <CameraViewfinder
                videoRef={videoRef}
                stream={stream}
                className="w-full h-full"
              />

              {/* Countdown overlay */}
              <CountdownOverlay seconds={getCountdownSeconds()} />

              {/* Flash overlay */}
              <FlashOverlay show={showFlash} />
            </div>

            {/* Controls area */}
            <div className="flex flex-col items-center gap-4">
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
        )}
      </div>
    </BaseLayout>
  );
}
