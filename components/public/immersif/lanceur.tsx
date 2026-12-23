'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import type { CoachAccueil } from './donnees';
import { demarreAccueil } from './moteur';

interface LanceurProps {
  coachs: CoachAccueil[];
  className?: string;
  children: ReactNode;
}

export function Lanceur({ coachs, className, children }: LanceurProps) {
  const racine = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!racine.current) return;
    return demarreAccueil(racine.current, coachs);
  }, [coachs]);

  return (
    <div ref={racine} className={cn('immersif attente', className)}>
      {children}
    </div>
  );
}
