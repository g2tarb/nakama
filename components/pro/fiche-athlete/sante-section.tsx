'use client';

import { useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Plus } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import { AddInfoSanteDialog } from './add-info-sante-dialog';
import type { HealthNote } from '@/types';

const NIVEAU_CONFIG: Record<
  HealthNote['niveau'],
  {
    icon: typeof AlertCircle;
    ring: string;
    bg: string;
    text: string;
    iconColor: string;
    label: string;
  }
> = {
  rouge: {
    icon: AlertCircle,
    ring: 'ring-danger/40',
    bg: 'bg-danger/5',
    text: 'text-danger',
    iconColor: 'text-danger',
    label: 'Contre-indication',
  },
  jaune: {
    icon: AlertTriangle,
    ring: 'ring-warning/40',
    bg: 'bg-warning/5',
    text: 'text-warning',
    iconColor: 'text-warning',
    label: 'Surveillance',
  },
  vert: {
    icon: CheckCircle2,
    ring: 'ring-success/40',
    bg: 'bg-success/5',
    text: 'text-success',
    iconColor: 'text-success',
    label: 'Info neutre',
  },
};

export function SanteSection({
  sportifId,
  notes,
}: {
  sportifId: string;
  notes: HealthNote[];
}) {
  const [open, setOpen] = useState(false);

  const sorted = [...notes].sort((a, b) => {
    const order = { rouge: 0, jaune: 1, vert: 2 } as const;
    return order[a.niveau] - order[b.niveau];
  });

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="nk-h2 text-text-primary">Santé</h2>
          <p className="text-text-tertiary mt-1 text-xs">
            {notes.length} info{notes.length > 1 ? 's' : ''} santé — alertes triées par
            priorité
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="border-border/60 hover:border-accent-gold hover:text-accent-gold text-text-secondary inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors"
        >
          <Plus size={14} />
          Ajouter une info
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-card border-border/40 rounded-xl border p-6 text-center">
          <p className="text-text-tertiary text-sm">
            Aucune info santé pour l&apos;instant.
          </p>
        </div>
      ) : (
        <motion.ul
          className="grid gap-3 md:grid-cols-2"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.06 } },
          }}
        >
          {sorted.map((note) => {
            const cfg = NIVEAU_CONFIG[note.niveau];
            const Icon = cfg.icon;
            const dateLabel = (() => {
              try {
                return format(parseISO(note.dateAjout), 'd MMM yyyy', { locale: fr });
              } catch {
                return note.dateAjout;
              }
            })();
            return (
              <motion.li
                key={note.id}
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
                }}
                className={cn(
                  'flex gap-3 rounded-xl border p-4 ring-1',
                  cfg.bg,
                  cfg.ring,
                  'border-transparent',
                )}
              >
                <Icon size={20} className={cn('mt-0.5 shrink-0', cfg.iconColor)} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={cn(
                        'text-[10px] font-semibold tracking-[0.08em] uppercase',
                        cfg.text,
                      )}
                    >
                      {cfg.label}
                    </span>
                    <span className="text-text-tertiary text-[10px]">{dateLabel}</span>
                  </div>
                  <h3 className="text-text-primary mt-1 text-sm leading-snug font-medium">
                    {note.titre}
                  </h3>
                  {note.description && (
                    <p className="text-text-secondary mt-1 text-xs leading-relaxed">
                      {note.description}
                    </p>
                  )}
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      )}

      <AddInfoSanteDialog open={open} onOpenChange={setOpen} sportifId={sportifId} />
    </section>
  );
}
