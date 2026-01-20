'use client';

interface KawaiiCharacterProps {
  expression: 'happy' | 'curious' | 'excited' | 'sleepy';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 48,
  md: 80,
  lg: 120,
} as const;

export function KawaiiCharacter({
  expression,
  size = 'md',
  className = '',
}: KawaiiCharacterProps) {
  const pixelSize = SIZE_MAP[size];

  return (
    <svg
      width={pixelSize}
      height={pixelSize}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-label={`Kawaii character with ${expression} expression`}
    >
      {expression === 'happy' && <HappyExpression />}
      {expression === 'curious' && <CuriousExpression />}
      {expression === 'excited' && <ExcitedExpression />}
      {expression === 'sleepy' && <SleepyExpression />}
    </svg>
  );
}

function HappyExpression() {
  return (
    <>
      {/* Round face */}
      <circle cx="50" cy="50" r="40" stroke="#333" strokeWidth="2" fill="none" />

      {/* Left open eye */}
      <circle cx="35" cy="45" r="5" stroke="#333" strokeWidth="2" fill="#333" />

      {/* Right open eye */}
      <circle cx="65" cy="45" r="5" stroke="#333" strokeWidth="2" fill="#333" />

      {/* Big smile */}
      <path
        d="M35 60 Q50 75 65 60"
        stroke="#333"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Left blush */}
      <ellipse cx="22" cy="55" rx="6" ry="4" fill="#FFB5C5" />

      {/* Right blush */}
      <ellipse cx="78" cy="55" rx="6" ry="4" fill="#FFB5C5" />
    </>
  );
}

function CuriousExpression() {
  return (
    <>
      {/* Round face - slight tilt effect via transform */}
      <g transform="rotate(-5 50 50)">
        <circle cx="50" cy="50" r="40" stroke="#333" strokeWidth="2" fill="none" />

        {/* Left eye - normal */}
        <circle cx="35" cy="45" r="5" stroke="#333" strokeWidth="2" fill="#333" />

        {/* Right eye - raised eyebrow effect (eye higher) */}
        <circle cx="65" cy="42" r="5" stroke="#333" strokeWidth="2" fill="#333" />

        {/* Raised eyebrow */}
        <path
          d="M58 32 Q65 28 72 32"
          stroke="#333"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Open mouth "o" */}
        <ellipse cx="50" cy="65" rx="8" ry="10" stroke="#333" strokeWidth="2" fill="none" />

        {/* Left blush */}
        <ellipse cx="22" cy="55" rx="5" ry="3" fill="#FFB5C5" />

        {/* Right blush */}
        <ellipse cx="78" cy="52" rx="5" ry="3" fill="#FFB5C5" />
      </g>
    </>
  );
}

function ExcitedExpression() {
  return (
    <>
      {/* Round face */}
      <circle cx="50" cy="50" r="40" stroke="#333" strokeWidth="2" fill="none" />

      {/* Left star eye */}
      <path
        d="M32 45 L35 38 L38 45 L45 45 L40 50 L42 57 L35 53 L28 57 L30 50 L25 45 Z"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />

      {/* Right star eye */}
      <path
        d="M62 45 L65 38 L68 45 L75 45 L70 50 L72 57 L65 53 L58 57 L60 50 L55 45 Z"
        stroke="#333"
        strokeWidth="1.5"
        fill="none"
      />

      {/* Wide open smile */}
      <path
        d="M32 58 Q50 78 68 58"
        stroke="#333"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Left blush - extra rosy */}
      <ellipse cx="20" cy="55" rx="7" ry="5" fill="#FFB5C5" />

      {/* Right blush - extra rosy */}
      <ellipse cx="80" cy="55" rx="7" ry="5" fill="#FFB5C5" />

      {/* Sparkle top left */}
      <path
        d="M12 25 L14 20 L16 25 L21 27 L16 29 L14 34 L12 29 L7 27 Z"
        stroke="#333"
        strokeWidth="1"
        fill="none"
      />

      {/* Sparkle top right */}
      <path
        d="M84 22 L86 17 L88 22 L93 24 L88 26 L86 31 L84 26 L79 24 Z"
        stroke="#333"
        strokeWidth="1"
        fill="none"
      />
    </>
  );
}

function SleepyExpression() {
  return (
    <>
      {/* Round face */}
      <circle cx="50" cy="50" r="40" stroke="#333" strokeWidth="2" fill="none" />

      {/* Left closed eye (curved line) */}
      <path
        d="M28 48 Q35 42 42 48"
        stroke="#333"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Right closed eye (curved line) */}
      <path
        d="M58 48 Q65 42 72 48"
        stroke="#333"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Small peaceful smile */}
      <path
        d="M42 62 Q50 68 58 62"
        stroke="#333"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Left blush */}
      <ellipse cx="24" cy="55" rx="5" ry="3" fill="#FFB5C5" />

      {/* Right blush */}
      <ellipse cx="76" cy="55" rx="5" ry="3" fill="#FFB5C5" />

      {/* Zzz floating nearby */}
      <text x="78" y="28" fontSize="12" fontFamily="sans-serif" fill="#333">
        z
      </text>
      <text x="85" y="22" fontSize="10" fontFamily="sans-serif" fill="#333">
        z
      </text>
      <text x="90" y="17" fontSize="8" fontFamily="sans-serif" fill="#333">
        z
      </text>
    </>
  );
}
