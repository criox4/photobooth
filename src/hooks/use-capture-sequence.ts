'use client';

import { useState, useRef, useCallback, useEffect } from 'react';

/**
 * State machine for the 4-photo capture sequence
 * Flow: idle -> countdown -> capturing -> interval (repeat 3x) -> complete
 */
export type SequenceState =
  | { status: 'idle' }
  | { status: 'countdown'; photoIndex: number; secondsRemaining: number }
  | { status: 'capturing'; photoIndex: number }
  | { status: 'interval'; photoIndex: number }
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
}

/**
 * Manages the 4-photo capture sequence with hybrid flow:
 * - First photo requires manual trigger (user controls when to start)
 * - Remaining 3 photos fire automatically with interval
 * - Each capture preceded by countdown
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
      setState({ status: 'capturing', photoIndex });

      // Small delay to show capturing state, then take photo
      captureTimeoutRef.current = setTimeout(() => {
        const imageData = onCapture();

        if (imageData) {
          setPhotos((prev) => {
            const newPhotos = [...prev, imageData];

            // Check if sequence is complete
            if (newPhotos.length >= totalPhotos) {
              setState({ status: 'complete', photos: newPhotos });
            } else {
              // Transition to interval before next countdown
              setState({ status: 'interval', photoIndex });
            }

            return newPhotos;
          });
        } else {
          // Capture failed, but continue sequence
          if (photoIndex + 1 >= totalPhotos) {
            setPhotos((prev) => {
              setState({ status: 'complete', photos: prev });
              return prev;
            });
          } else {
            setState({ status: 'interval', photoIndex });
          }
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
    startCountdown(0);
  }, [state.status, startCountdown]);

  // Reset to idle state
  const reset = useCallback(() => {
    clearAllTimers();
    setState({ status: 'idle' });
    setPhotos([]);
  }, [clearAllTimers]);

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
  };
}
