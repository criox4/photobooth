'use client';

import { type ReactNode, type ButtonHTMLAttributes } from 'react';

interface NeonButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'pink' | 'cyan' | 'orange' | 'rainbow';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
}

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-sm rounded-xl',
  md: 'px-6 py-3 text-base rounded-2xl',
  lg: 'px-8 py-4 text-lg rounded-2xl',
} as const;

const GLOW_STYLES = {
  pink: {
    background: 'linear-gradient(135deg, oklch(0.75 0.25 350), oklch(0.65 0.22 0))',
    boxShadow: '0 0 20px oklch(0.6 0.25 350 / 0.5), 0 0 40px oklch(0.5 0.2 350 / 0.3)',
  },
  cyan: {
    background: 'linear-gradient(135deg, oklch(0.8 0.2 195), oklch(0.7 0.18 175))',
    boxShadow: '0 0 20px oklch(0.65 0.2 195 / 0.5), 0 0 40px oklch(0.55 0.15 195 / 0.3)',
  },
  orange: {
    background: 'linear-gradient(135deg, oklch(0.8 0.2 50), oklch(0.85 0.18 75))',
    boxShadow: '0 0 20px oklch(0.65 0.2 50 / 0.5), 0 0 40px oklch(0.55 0.15 50 / 0.3)',
  },
  rainbow: {
    background: 'linear-gradient(90deg, oklch(0.75 0.25 350), oklch(0.8 0.2 50), oklch(0.9 0.18 90), oklch(0.8 0.2 195))',
    backgroundSize: '300% 100%',
    animation: 'rainbow-shift 3s ease infinite',
  },
} as const;

const HOVER_GLOW_STYLES = {
  pink: {
    boxShadow: '0 0 30px oklch(0.6 0.25 350 / 0.7), 0 0 60px oklch(0.5 0.2 350 / 0.5)',
  },
  cyan: {
    boxShadow: '0 0 30px oklch(0.65 0.2 195 / 0.7), 0 0 60px oklch(0.55 0.15 195 / 0.5)',
  },
  orange: {
    boxShadow: '0 0 30px oklch(0.65 0.2 50 / 0.7), 0 0 60px oklch(0.55 0.15 50 / 0.5)',
  },
  rainbow: {
    boxShadow: '0 0 30px oklch(0.7 0.22 350 / 0.6), 0 0 60px oklch(0.65 0.2 195 / 0.4)',
  },
} as const;

export function NeonButton({
  children,
  onClick,
  variant = 'pink',
  size = 'md',
  disabled = false,
  className = '',
  type = 'button',
  ...rest
}: NeonButtonProps) {
  const sizeClasses = SIZE_CLASSES[size];
  const glowStyle = GLOW_STYLES[variant];
  const hoverGlowStyle = HOVER_GLOW_STYLES[variant];

  const baseStyle: React.CSSProperties = disabled
    ? {
        background: 'oklch(0.4 0.05 280)',
        boxShadow: 'none',
        opacity: 0.5,
      }
    : {
        ...glowStyle,
      };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        font-semibold text-white
        transition-all duration-200
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer hover:scale-105 active:scale-95'}
        ${sizeClasses}
        ${className}
      `}
      style={baseStyle}
      onMouseEnter={(e) => {
        if (!disabled) {
          const target = e.currentTarget;
          Object.assign(target.style, {
            ...glowStyle,
            ...hoverGlowStyle,
            transform: 'scale(1.05)',
          });
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled) {
          const target = e.currentTarget;
          Object.assign(target.style, {
            ...glowStyle,
            transform: 'scale(1)',
          });
        }
      }}
      {...rest}
    >
      {children}
    </button>
  );
}
