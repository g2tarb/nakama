import Image from 'next/image';

import { cn } from '@/lib/utils';

type LogoVariant = 'auto' | 'blanc' | 'noir' | 'primaire' | 'secondaire';
type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

interface LogoProps {
  /**
   * - `auto` (défaut) : blanc sur fond sombre, noir sur fond clair via prefers-color-scheme
   * - `blanc` : version blanche (fond sombre)
   * - `noir` : version noire (fond clair, ex. emails)
   */
  variant?: LogoVariant;
  size?: LogoSize;
  className?: string;
  priority?: boolean;
}

const SIZE_MAP: Record<LogoSize, number> = {
  sm: 24,
  md: 32,
  lg: 48,
  xl: 64,
};

export function Logo({
  variant = 'auto',
  size = 'md',
  className,
  priority = false,
}: LogoProps) {
  const px = SIZE_MAP[size];

  if (variant === 'auto') {
    // 2 SVG superposés, un caché selon prefers-color-scheme.
    // L'app étant en dark mode forcé, le blanc est visible par défaut.
    return (
      <span
        aria-label="Nakama"
        className={cn('relative inline-block', className)}
        style={{ width: px, height: px }}
      >
        <Image
          src="/logos/nakama-blanc.svg"
          alt=""
          width={px}
          height={px}
          priority={priority}
          className="logo-on-dark object-contain"
        />
        <Image
          src="/logos/nakama-noir.svg"
          alt=""
          width={px}
          height={px}
          priority={priority}
          className="logo-on-light absolute inset-0 object-contain"
        />
      </span>
    );
  }

  return (
    <Image
      src={`/logos/nakama-${variant}.svg`}
      alt="Nakama"
      width={px}
      height={px}
      priority={priority}
      className={cn('object-contain', className)}
    />
  );
}
