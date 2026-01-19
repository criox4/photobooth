'use client';

import useSound from 'use-sound';
import { useState, useCallback } from 'react';

export interface UseCaptureSound {
  /** Play the shutter sound (respects mute state) */
  playShutter: () => void;
  /** Current mute state */
  isMuted: boolean;
  /** Toggle mute on/off */
  toggleMute: () => void;
}

/**
 * Hook for shutter sound playback with mute control
 * Uses use-sound for browser-friendly audio playback
 */
export function useCaptureSound(): UseCaptureSound {
  const [isMuted, setIsMuted] = useState(false);

  const [play] = useSound('/sounds/shutter.mp3', {
    volume: 0.5,
    interrupt: false, // Don't interrupt if triggered rapidly
  });

  const playShutter = useCallback(() => {
    if (!isMuted) {
      play();
    }
  }, [isMuted, play]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  return { playShutter, isMuted, toggleMute };
}
