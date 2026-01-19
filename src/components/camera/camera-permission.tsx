'use client';

import type { CameraState } from '@/hooks/use-camera';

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

  const titleClass = dark ? 'text-xl font-semibold text-white' : 'text-lg font-semibold text-gray-800';
  const textClass = dark ? 'mt-2 text-sm text-white/60' : 'mt-1 text-sm text-gray-600';
  const spinnerColor = dark ? 'text-pink-400' : 'text-blush-400';
  const loadingTextClass = dark ? 'text-white/60' : 'text-gray-600';

  return (
    <div className={containerClass} style={containerStyle}>
      {state === 'idle' && (
        <div className="flex flex-col items-center gap-6 text-center">
          {/* Camera icon with gradient background */}
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl shadow-lg"
            style={{
              background: dark
                ? 'linear-gradient(135deg, rgba(236, 72, 153, 0.3), rgba(168, 85, 247, 0.3))'
                : undefined,
              backgroundColor: dark ? undefined : '#FDE7F3',
            }}
          >
            <CameraIcon className={dark ? 'h-10 w-10 text-pink-400' : 'h-8 w-8 text-blush-500'} />
          </div>
          <div>
            <h3 className={titleClass}>Enable Camera</h3>
            <p className={textClass}>Allow camera access to start capturing photos</p>
          </div>
          <button
            onClick={onRequestPermission}
            className={
              dark
                ? 'rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-8 py-4 font-semibold text-white shadow-lg transition-all hover:shadow-pink-500/25 hover:scale-105'
                : 'rounded-pill bg-blush-400 px-6 py-3 font-medium text-white shadow-soft transition-all hover:bg-blush-500 hover:shadow-card'
            }
          >
            Enable Camera
          </button>
        </div>
      )}

      {state === 'requesting' && (
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center">
            <LoadingSpinner className={`h-12 w-12 ${spinnerColor}`} />
          </div>
          <p className={loadingTextClass}>Requesting camera access...</p>
        </div>
      )}

      {state === 'denied' && (
        <div className="flex flex-col items-center gap-6 text-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl"
            style={{ backgroundColor: dark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2' }}
          >
            <XCircleIcon className="h-10 w-10 text-red-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-red-500">Camera Access Denied</h3>
            <p className={textClass}>Please enable camera in your browser settings and refresh the page.</p>
          </div>
        </div>
      )}

      {state === 'not-found' && (
        <div className="flex flex-col items-center gap-6 text-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl"
            style={{ backgroundColor: dark ? 'rgba(245, 158, 11, 0.2)' : '#FEF3C7' }}
          >
            <AlertTriangleIcon className="h-10 w-10 text-amber-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-amber-500">No Camera Found</h3>
            <p className={textClass}>Please connect a camera and refresh the page.</p>
          </div>
        </div>
      )}

      {state === 'error' && (
        <div className="flex flex-col items-center gap-6 text-center">
          <div
            className="flex h-20 w-20 items-center justify-center rounded-2xl"
            style={{ backgroundColor: dark ? 'rgba(239, 68, 68, 0.2)' : '#FEE2E2' }}
          >
            <XCircleIcon className="h-10 w-10 text-red-500" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-red-500">Something Went Wrong</h3>
            <p className={textClass}>An error occurred accessing the camera. Please try again.</p>
          </div>
          <button
            onClick={onRequestPermission}
            className={
              dark
                ? 'rounded-2xl bg-white/10 border border-white/20 px-6 py-3 font-medium text-white/80 shadow-lg transition-all hover:bg-white/20'
                : 'rounded-pill bg-gray-200 px-6 py-3 font-medium text-gray-700 shadow-soft transition-all hover:bg-gray-300 hover:shadow-card'
            }
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}

// Simple inline SVG icons to avoid external dependencies
function CameraIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z"
      />
    </svg>
  );
}

function LoadingSpinner({ className }: { className?: string }) {
  return (
    <svg
      className={`animate-spin ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

function XCircleIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
      />
    </svg>
  );
}

function AlertTriangleIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z"
      />
    </svg>
  );
}
