'use client';

import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';

import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/formatters';

const RESSENTI_EMOJI: Record<number, string> = {
  1: '😫',
  2: '😐',
  3: '😊',
  4: '🔥',
};

const RESSENTI_LABEL: Record<number, string> = {
  1: 'Difficile',
  2: 'Moyen',
  3: 'Bien',
  4: 'Excellent',
};

export type HistoriqueSeance = {
  id: string;
  dateISO: string;
  dureeMinutes: number;
  tarif: number;
  lieu: string | null;
  statut: 'terminee' | 'annulee' | 'confirmee' | 'en_attente';
  ressentiClient: number | null;
  chargePercue: number | null;
  compteRenduCoach: string | null;
};

export function HistoriqueSection({ seances }: { seances: HistoriqueSeance[] }) {
  if (seances.length === 0) {
    return (
      <section className="space-y-4">
        <div>
          <h2 className="nk-h2 text-text-primary">Historique</h2>
          <p className="text-text-tertiary mt-1 text-xs">
            Aucune séance terminée pour l&apos;instant.
          </p>
        </div>
        <div className="bg-card border-border/40 rounded-xl border p-6 text-center">
          <p className="text-text-tertiary text-sm">
            Les séances terminées apparaîtront ici avec leur ressenti et compte-rendu.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="nk-h2 text-text-primary">Historique</h2>
        <p className="text-text-tertiary mt-1 text-xs">
          {seances.length} séance{seances.length > 1 ? 's' : ''} terminée
          {seances.length > 1 ? 's' : ''} avec ressenti et compte-rendu.
        </p>
      </div>

      <motion.ol
        className="border-border/40 relative space-y-4 border-l pl-6"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
      >
        {seances.map((s) => {
          const start = parseISO(s.dateISO);
          const dateLabel = format(start, "EEEE d MMMM yyyy 'à' HH'h'mm", { locale: fr });
          const ressentiEmoji = s.ressentiClient
            ? RESSENTI_EMOJI[s.ressentiClient]
            : null;
          const ressentiLbl = s.ressentiClient ? RESSENTI_LABEL[s.ressentiClient] : null;
          return (
            <motion.li
              key={s.id}
              variants={{
                hidden: { opacity: 0, x: -12 },
                visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
              }}
              className="relative"
            >
              <span className="bg-accent-gold ring-background absolute top-2 -left-[1.85rem] h-3 w-3 rounded-full ring-4" />
              <div className="bg-card border-border/40 rounded-xl border p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-text-primary text-sm font-semibold capitalize">
                      {dateLabel}
                    </p>
                    <p className="text-text-tertiary mt-0.5 text-xs">
                      {s.dureeMinutes} min · {formatPrice(s.tarif)}
                      {s.lieu && (
                        <>
                          {' · '}
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={10} />
                            {s.lieu}
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  {ressentiEmoji && (
                    <div className="text-right">
                      <span className="text-2xl" title={ressentiLbl ?? ''}>
                        {ressentiEmoji}
                      </span>
                      <p className="text-text-tertiary text-[10px] tracking-[0.06em] uppercase">
                        {ressentiLbl}
                      </p>
                    </div>
                  )}
                </div>

                {s.chargePercue !== null && (
                  <div className="mt-3">
                    <div className="text-text-tertiary mb-1 flex items-center justify-between text-[10px] tracking-[0.06em] uppercase">
                      <span>Charge perçue</span>
                      <span className="tabular-nums">{s.chargePercue}/10</span>
                    </div>
                    <div className="bg-surface relative h-1.5 overflow-hidden rounded-full">
                      <div
                        className={cn(
                          'absolute inset-y-0 left-0 rounded-full',
                          (s.chargePercue ?? 0) >= 8
                            ? 'bg-danger'
                            : (s.chargePercue ?? 0) >= 5
                              ? 'bg-warning'
                              : 'bg-success',
                        )}
                        style={{ width: `${(s.chargePercue / 10) * 100}%` }}
                      />
                    </div>
                  </div>
                )}

                {s.compteRenduCoach && (
                  <div className="border-border/40 mt-3 border-t pt-3">
                    <p className="nk-label text-accent-muted mb-1">Compte-rendu</p>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {s.compteRenduCoach}
                    </p>
                  </div>
                )}
              </div>
            </motion.li>
          );
        })}
      </motion.ol>
    </section>
  );
}
