'use client';

import { useEffect, useRef } from 'react';

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  stream: MediaStream | null;
  filterStyle?: string;  // CSS filter string
  className?: string;
}

export function CameraViewfinder({ videoRef, stream, filterStyle, className = '' }: CameraViewfinderProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);

  // Use the passed ref or fall back to local ref
  const effectiveRef = videoRef.current !== undefined ? videoRef : localVideoRef;

  // Assign stream to video element when both are available
  useEffect(() => {
    const video = videoRef.current ?? localVideoRef.current;
    if (video && stream) {
      video.srcObject = stream;
      video.play().catch(() => {
        // Autoplay may be blocked - that's ok, user interaction will start it
      });
    }
  }, [stream, videoRef]);

  return (
    <div className={`overflow-hidden rounded-card shadow-card ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-cover"
        style={{
          transform: 'scaleX(-1)',
          filter: filterStyle || 'none',
        }}
      />
    </div>
  );
}
