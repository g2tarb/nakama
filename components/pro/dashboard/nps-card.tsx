'use client';

import { Star } from 'lucide-react';

import { useCountUp } from '@/hooks/use-count-up';

/**
 * Card NPS/Satisfaction : note moyenne en grand + visual étoiles
 * proportionnelles + nb avis.
 */
export function NpsCard({ note, nbAvis }: { note: number; nbAvis: number }) {
  const animatedNote = useCountUp(Math.round(note * 10), 900) / 10;

  return (
    <div className="bg-card border-border/40 flex h-full flex-col gap-3 rounded-xl border p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="nk-label text-accent-muted">Satisfaction clients</span>
        <Star size={14} className="text-accent-gold/70" />
      </div>

      <div className="flex items-baseline gap-3">
        <span className="text-accent-gold text-glow-or text-[32px] font-bold tracking-[-0.02em] tabular-nums">
          {animatedNote.toFixed(1)}
        </span>
        <span className="text-text-tertiary text-[12px]">/ 5</span>
      </div>

      <Stars value={note} />

      <p className="text-text-tertiary mt-auto text-[12px]">
        {nbAvis > 0
          ? `sur ${nbAvis} avis client${nbAvis > 1 ? 's' : ''}`
          : 'Aucun avis pour le moment'}
      </p>
    </div>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${value} sur 5 étoiles`}>
      {Array.from({ length: 5 }, (_, i) => {
        const fill = Math.max(0, Math.min(1, value - i));
        return (
          <span
            key={i}
            className="relative inline-flex"
            style={{ width: 16, height: 16 }}
          >
            <Star size={16} className="text-border" strokeWidth={1.5} />
            {fill > 0 && (
              <span
                className="absolute inset-y-0 left-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star
                  size={16}
                  className="text-accent-gold fill-accent-gold"
                  strokeWidth={1.5}
                />
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
