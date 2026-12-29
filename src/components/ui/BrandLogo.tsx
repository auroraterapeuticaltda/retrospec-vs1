import { useState } from 'react';

interface BrandLogoProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-12',
  md: 'h-16 sm:h-20',
  lg: 'h-24 sm:h-28',
};

/**
 * Componente pronto para receber a logo oficial da Aurora Terapêutica.
 * Basta informar o caminho da imagem (ex.: "/logo-aurora.png") em OPENING_DATA.logoSrc.
 */
export function BrandLogo({
  src,
  alt = 'Logo Aurora Terapêutica',
  size = 'md',
  tone = 'dark',
  className = '',
}: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`mx-auto w-auto max-w-[200px] object-contain ${SIZE_CLASSES[size]} ${className}`}
      />
    );
  }

  const strokeColor = tone === 'light' ? 'rgba(255,255,255,0.75)' : '#D9644A';
  const labelColor = tone === 'light' ? 'rgba(255,255,255,0.7)' : '#695C54';
  const dimension = size === 'lg' ? 52 : size === 'sm' ? 34 : 42;

  return (
    <div
      className={`mx-auto flex flex-col items-center justify-center gap-1 ${className}`}
      aria-label="Espaço reservado para a logo"
    >
      <svg
        width={dimension}
        height={dimension}
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
      >
        <circle
          cx="24"
          cy="24"
          r="21"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.55"
        />
        <path
          d="M12 30 H36"
          stroke={strokeColor}
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M16 30 A8 8 0 0 1 32 30"
          stroke={strokeColor}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M24 14 V17 M16 17 L18 19 M32 17 L30 19"
          stroke={strokeColor}
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
      <span
        className="text-[9px] font-medium tracking-[0.2em] uppercase"
        style={{ color: labelColor }}
      >
        Sua logo
      </span>
    </div>
  );
}
