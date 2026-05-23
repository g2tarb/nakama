import Image from 'next/image';

import { cn } from '@/lib/utils';

type LogoVariant = 'primaire' | 'secondaire' | 'blanc' | 'noir';
type LogoSize = 'sm' | 'md' | 'lg' | 'xl';

interface LogoProps {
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
  variant = 'primaire',
  size = 'md',
  className,
  priority = false,
}: LogoProps) {
  const px = SIZE_MAP[size];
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
