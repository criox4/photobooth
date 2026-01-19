'use client';

interface CameraViewfinderProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  className?: string;
}

export function CameraViewfinder({ videoRef, className = '' }: CameraViewfinderProps) {
  return (
    <div className={`overflow-hidden rounded-card shadow-card ${className}`}>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="h-full w-full object-cover"
        style={{ transform: 'scaleX(-1)' }}
      />
    </div>
  );
}
