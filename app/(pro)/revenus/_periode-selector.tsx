'use client';

import { useRouter, useSearchParams } from 'next/navigation';

import { cn } from '@/lib/utils';

const OPTIONS = [
  { value: 'mois', label: 'Mois en cours' },
  { value: 'trimestre', label: 'Trimestre' },
  { value: 'annee', label: 'Année' },
] as const;

export type Periode = (typeof OPTIONS)[number]['value'];

export function PeriodeSelector({ current }: { current: Periode }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const onSelect = (next: Periode) => {
    const params = new URLSearchParams(searchParams?.toString());
    params.set('periode', next);
    router.replace(`/revenus?${params.toString()}`);
  };

  return (
    <div
      role="tablist"
      aria-label="Période d'analyse"
      className="border-border/40 bg-card inline-flex w-full rounded-xl border p-1 md:w-auto"
    >
      {OPTIONS.map((opt) => {
        const active = opt.value === current;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(opt.value)}
            className={cn(
              'flex-1 rounded-lg px-4 py-2 text-[13px] font-medium whitespace-nowrap transition-all md:flex-initial',
              active
                ? 'bg-accent-gold text-background shadow-sm'
                : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
