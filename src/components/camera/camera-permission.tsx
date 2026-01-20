'use client';

import type { CameraState } from '@/hooks/use-camera';
import { KawaiiCharacter } from '@/components/ui/kawaii-character';
import { NeonButton } from '@/components/ui/neon-button';

interface CameraPermissionProps {
  state: CameraState;
  onRequestPermission: () => void;
  /** Use dark theme styling */
  dark?: boolean;
}

export function CameraPermission({ state, onRequestPermission, dark = false }: CameraPermissionProps) {
  // Glass card styling for dark mode
  const containerStyle = dark
    ? {
        backgroundColor: 'rgba(255, 255, 255, 0.08)',
        backdropFilter: 'blur(20px)',
      }
    : undefined;

  const containerClass = dark
    ? 'flex min-h-80 flex-col items-center justify-center rounded-3xl p-10 shadow-2xl'
    : 'flex min-h-64 flex-col items-center justify-center rounded-card bg-cream-50 p-8 shadow-card';

  const textClass = dark ? 'mt-2 text-sm text-white/60' : 'mt-1 text-sm text-gray-600';

  return (
    <div className={containerClass} style={containerStyle}>
      {state === 'idle' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Kawaii character - curious expression */}
          <KawaiiCharacter expression="curious" size="lg" />
          <div>
            <h3
              className={dark ? 'text-2xl font-bold text-white' : 'text-lg font-semibold text-gray-800'}
              style={{ fontFamily: dark ? 'var(--font-dynapuff)' : undefined }}
            >
              Ready to capture some memories?
            </h3>
            <p className={textClass}>Allow camera access to start your photobooth session</p>
          </div>
          <NeonButton onClick={onRequestPermission} variant="pink" size="lg">
            Enable Camera
          </NeonButton>
        </div>
      )}

      {state === 'requesting' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Kawaii character - excited expression */}
          <KawaiiCharacter expression="excited" size="lg" />
          <div>
            <h3
              className={dark ? 'text-2xl font-bold text-white animate-pulse' : 'text-lg font-semibold text-gray-800 animate-pulse'}
              style={{ fontFamily: dark ? 'var(--font-dynapuff)' : undefined }}
            >
              Waiting for permission...
            </h3>
            <p className={textClass}>Please allow camera access in your browser</p>
          </div>
        </div>
      )}

      {state === 'denied' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Kawaii character - sleepy expression (sad alternative) */}
          <KawaiiCharacter expression="sleepy" size="lg" />
          <div>
            <h3
              className={dark ? 'text-2xl font-bold text-white' : 'text-lg font-semibold text-gray-800'}
              style={{ fontFamily: dark ? 'var(--font-dynapuff)' : undefined }}
            >
              Camera access denied
            </h3>
            <p className={textClass}>Please enable camera in your browser settings and try again</p>
          </div>
          <NeonButton onClick={onRequestPermission} variant="cyan" size="md">
            Try Again
          </NeonButton>
        </div>
      )}

      {state === 'not-found' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Kawaii character - curious expression */}
          <KawaiiCharacter expression="curious" size="lg" />
          <div>
            <h3
              className={dark ? 'text-2xl font-bold text-white' : 'text-lg font-semibold text-gray-800'}
              style={{ fontFamily: dark ? 'var(--font-dynapuff)' : undefined }}
            >
              No camera found
            </h3>
            <p className={textClass}>Please connect a camera and refresh the page</p>
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Kawaii character - sleepy expression (error/sad state) */}
          <KawaiiCharacter expression="sleepy" size="lg" />
          <div>
            <h3
              className={dark ? 'text-2xl font-bold text-white' : 'text-lg font-semibold text-gray-800'}
              style={{ fontFamily: dark ? 'var(--font-dynapuff)' : undefined }}
            >
              Something went wrong
            </h3>
            <p className={textClass}>An error occurred accessing the camera. Please try again.</p>
          </div>
          <NeonButton onClick={onRequestPermission} variant="orange" size="md">
            Retry
          </NeonButton>
        </div>
      )}
    </div>
  );
}
