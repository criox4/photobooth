'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export type CameraState = 'idle' | 'requesting' | 'active' | 'denied' | 'not-found' | 'error';

export interface UseCameraReturn {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  state: CameraState;
  error: Error | null;
  startCamera: () => Promise<void>;
  stopCamera: () => void;
}

export function useCamera(): UseCameraReturn {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [state, setState] = useState<CameraState>('idle');
  const [error, setError] = useState<Error | null>(null);

  const startCamera = useCallback(async () => {
    setState('requesting');
    setError(null);

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false,
      });

      setStream(mediaStream);
      setState('active');
    } catch (err) {
      const caughtError = err as Error;
      setError(caughtError);

      if (caughtError.name === 'NotAllowedError') {
        setState('denied');
      } else if (caughtError.name === 'NotFoundError') {
        setState('not-found');
      } else {
        setState('error');
      }
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState('idle');
  }, [stream]);

  // Cleanup on unmount - CRITICAL for preventing memory leaks
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  return { videoRef, stream, state, error, startCamera, stopCamera };
}
