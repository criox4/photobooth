'use client';

import { KawaiiCharacter } from './kawaii-character';
import { NeonButton } from './neon-button';

interface EmptyStateProps {
  title: string;
  message?: string;
  expression?: 'happy' | 'curious' | 'excited' | 'sleepy';
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'pink' | 'cyan';
  };
  className?: string;
}

export function EmptyState({
  title,
  message,
  expression = 'curious',
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`
        flex flex-col items-center justify-center gap-6
        text-center
        ${className}
      `}
    >
      {/* Kawaii character */}
      <KawaiiCharacter expression={expression} size="lg" />

      {/* Title */}
      <h2
        className="text-2xl font-bold"
        style={{ color: 'oklch(0.98 0 0)' }}
      >
        {title}
      </h2>

      {/* Message */}
      {message && (
        <p
          className="text-base max-w-xs"
          style={{ color: 'oklch(0.98 0 0 / 0.6)' }}
        >
          {message}
        </p>
      )}

      {/* Action button */}
      {action && (
        <NeonButton
          onClick={action.onClick}
          variant={action.variant ?? 'pink'}
          size="md"
        >
          {action.label}
        </NeonButton>
      )}
    </div>
  );
}
