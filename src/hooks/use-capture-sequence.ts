'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * State machine for the 4-photo capture sequence with review flow
 * Flow: idle -> countdown -> capturing -> interval (repeat 3x) -> reviewing
 * Review flow: reviewing <-> retaking -> comparing -> reviewing -> complete
 */
export type SequenceState =
  | { status: 'idle' }
  | { status: 'countdown'; photoIndex: number; secondsRemaining: number }
  | { status: 'capturing'; photoIndex: number }
  | { status: 'interval'; photoIndex: number }
  | { status: 'reviewing'; photos: string[] }
  | { status: 'retaking'; photoIndex: number; photos: string[] }
  | { status: 'comparing'; photoIndex: number; originalPhoto: string; newPhoto: string; photos: string[] }
  | { status: 'complete'; photos: string[] };

export interface UseCaptureSequenceOptions {
  /** Countdown duration before each capture (default: 3 seconds) */
  countdownSeconds?: number;
  /** Pause between automatic shots (default: 1.5 seconds) */
  intervalSeconds?: number;
  /** Total photos in sequence (default: 4) */
  totalPhotos?: number;
  /** Callback to capture image, returns data URL or null on failure */
  onCapture: () => string | null;
}

export interface UseCaptureSequenceReturn {
  /** Current state of the capture sequence */
  state: SequenceState;
  /** Array of captured photo data URLs */
  photos: string[];
  /** Start the capture sequence (first photo requires manual trigger) */
  startSequence: () => void;
  /** Reset to idle state and clear all photos */
  reset: () => void;
  /** Start retaking a specific photo (initiates single-photo capture) */
  startRetake: (photoIndex: number) => void;
  /** Confirm or reject the retaken photo */
  confirmRetake: (useNew: boolean) => void;
  /** Finish review and mark sequence as complete */
  finishReview: () => void;
}

/**
 * Manages the 4-photo capture sequence with hybrid flow:
 * - First photo requires manual trigger (user controls when to start)
 * - Remaining 3 photos fire automatically with interval
 * - Each capture preceded by countdown
 * - After all photos, transitions to review state for user inspection
 * - User can retake any photo and compare before confirming
 */
export function useCaptureSequence(
  options: UseCaptureSequenceOptions
): UseCaptureSequenceReturn {
  const {
    countdownSeconds = 3,
    intervalSeconds = 1.5,
    totalPhotos = 4,
    onCapture,
  } = options;

  const [state, setState] = useState<SequenceState>({ status: 'idle' });
  const [photos, setPhotos] = useState<string[]>([]);

  // Refs for timers to enable proper cleanup
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);
  const intervalTimerRef = useRef<NodeJS.Timeout | null>(null);
  const captureTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Ref to track if we're in retake mode (single photo capture)
  const retakeContextRef = useRef<{
    photoIndex: number;
    originalPhoto: string;
    photos: string[];
  } | null>(null);

  // Clear all timers
  const clearAllTimers = useCallback(() => {
    if (countdownTimerRef.current) {
      clearInterval(countdownTimerRef.current);
      countdownTimerRef.current = null;
    }
    if (intervalTimerRef.current) {
      clearTimeout(intervalTimerRef.current);
      intervalTimerRef.current = null;
    }
    if (captureTimeoutRef.current) {
      clearTimeout(captureTimeoutRef.current);
      captureTimeoutRef.current = null;
    }
  }, []);

  // Handle capture completion and transition to next state
  const handleCapture = useCallback(
    (photoIndex: number) => {
      setState((currentState) => {
        // If we're in retaking mode, stay in that context
        if (currentState.status === 'retaking') {
          return { status: 'capturing', photoIndex };
        }
        return { status: 'capturing', photoIndex };
      });

      // Small delay to show capturing state, then take photo
      captureTimeoutRef.current = setTimeout(() => {
        const imageData = onCapture();

        // Check if this is a retake capture
        if (retakeContextRef.current !== null) {
          const context = retakeContextRef.current;
          if (imageData) {
            // Transition to comparing state
            setState({
              status: 'comparing',
              photoIndex: context.photoIndex,
              originalPhoto: context.originalPhoto,
              newPhoto: imageData,
              photos: context.photos,
            });
          } else {
            // Capture failed, return to reviewing
            setState({ status: 'reviewing', photos: context.photos });
          }
          retakeContextRef.current = null;
          return;
        }

        // Normal capture flow
        if (imageData) {
          setPhotos((prev) => {
            const newPhotos = [...prev, imageData];

            // Check if sequence is complete - transition to reviewing
            if (newPhotos.length >= totalPhotos) {
              setState({ status: 'reviewing', photos: newPhotos });
            } else {
              // Transition to interval before next countdown
              setState({ status: 'interval', photoIndex });
            }

            return newPhotos;
          });
        } else {
          // Capture failed, but continue sequence
          setPhotos((prev) => {
            if (photoIndex + 1 >= totalPhotos) {
              setState({ status: 'reviewing', photos: prev });
            } else {
              setState({ status: 'interval', photoIndex });
            }
            return prev;
          });
        }
      }, 100);
    },
    [onCapture, totalPhotos]
  );

  // Start countdown for a specific photo
  const startCountdown = useCallback(
    (photoIndex: number) => {
      let remaining = countdownSeconds;
      setState({ status: 'countdown', photoIndex, secondsRemaining: remaining });

      countdownTimerRef.current = setInterval(() => {
        remaining -= 1;

        if (remaining <= 0) {
          clearInterval(countdownTimerRef.current!);
          countdownTimerRef.current = null;
          handleCapture(photoIndex);
        } else {
          setState({
            status: 'countdown',
            photoIndex,
            secondsRemaining: remaining,
          });
        }
      }, 1000);
    },
    [countdownSeconds, handleCapture]
  );

  // Handle interval state -> auto-start next countdown
  useEffect(() => {
    if (state.status === 'interval') {
      const nextPhotoIndex = state.photoIndex + 1;

      intervalTimerRef.current = setTimeout(() => {
        startCountdown(nextPhotoIndex);
      }, intervalSeconds * 1000);
    }
  }, [state, intervalSeconds, startCountdown]);

  // Start the sequence (first photo)
  const startSequence = useCallback(() => {
    if (state.status !== 'idle') return;
    setPhotos([]);
    retakeContextRef.current = null;
    startCountdown(0);
  }, [state.status, startCountdown]);

  // Reset to idle state
  const reset = useCallback(() => {
    clearAllTimers();
    setState({ status: 'idle' });
    setPhotos([]);
    retakeContextRef.current = null;
  }, [clearAllTimers]);

  // Start retaking a specific photo
  const startRetake = useCallback(
    (photoIndex: number) => {
      if (state.status !== 'reviewing') return;

      const currentPhotos = state.photos;
      const originalPhoto = currentPhotos[photoIndex];

      // Store context for when capture completes
      retakeContextRef.current = {
        photoIndex,
        originalPhoto,
        photos: currentPhotos,
      };

      // Transition to retaking state
      setState({ status: 'retaking', photoIndex, photos: currentPhotos });

      // Start countdown for single photo capture
      startCountdown(photoIndex);
    },
    [state, startCountdown]
  );

  // Confirm or reject the retaken photo
  const confirmRetake = useCallback(
    (useNew: boolean) => {
      if (state.status !== 'comparing') return;

      const { photoIndex, newPhoto, photos: currentPhotos } = state;

      if (useNew) {
        // Replace the photo at the index with the new one
        const updatedPhotos = [...currentPhotos];
        updatedPhotos[photoIndex] = newPhoto;
        setPhotos(updatedPhotos);
        setState({ status: 'reviewing', photos: updatedPhotos });
      } else {
        // Keep original, return to reviewing
        setState({ status: 'reviewing', photos: currentPhotos });
      }
    },
    [state]
  );

  // Finish review and mark sequence as complete
  const finishReview = useCallback(() => {
    if (state.status !== 'reviewing') return;
    setState({ status: 'complete', photos: state.photos });
    setPhotos(state.photos);
  }, [state]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, [clearAllTimers]);

  return {
    state,
    photos,
    startSequence,
    reset,
    startRetake,
    confirmRetake,
    finishReview,
  };
}
