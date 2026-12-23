'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { ChevronRight, Star, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { containerVariants, itemVariants } from '@/lib/animations';
import { cn } from '@/lib/utils';
import { RESSENTI_EMOJIS } from '@/lib/constants';
import { createAvisAction } from '@/lib/actions/avis';
import { useHaptic } from '@/hooks/use-haptic';
import { useToast } from '@/components/common/toast';
import { EmptyState } from '@/components/common/empty-state';
import { PullToRefresh } from '@/components/common/pull-to-refresh';
import { History } from 'lucide-react';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export type HistoriqueItem = {
  id: string;
  proId: string;
  proPrenom: string;
  proNom: string;
  proPhotoUrl: string | null;
  dateISO: string;
  dureeMinutes: number;
  lieu: string | null;
  ressentiClient: 1 | 2 | 3 | 4 | null;
  compteRenduCoach: string | null;
  hasAvis: boolean;
};

export default function HistoriquePage({
  prenom,
  items,
}: {
  prenom: string;
  items: HistoriqueItem[];
}) {
  const [selected, setSelected] = useState<HistoriqueItem | null>(null);
  const [list, setList] = useState(items);

  const handleAvisCreated = (seanceId: string) => {
    setList((prev) =>
      prev.map((it) => (it.id === seanceId ? { ...it, hasAvis: true } : it)),
    );
    setSelected(null);
  };

  return (
    <PullToRefresh>
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px]"
      >
        <motion.header variants={itemVariants} className="mb-5">
          <span className="nk-eyebrow">{prenom}</span>
          <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">
            Historique
          </h1>
          <p className="text-text-secondary mt-1 text-sm">
            {list.length} séance{list.length > 1 ? 's' : ''} terminée
            {list.length > 1 ? 's' : ''}
          </p>
        </motion.header>

        {list.length === 0 ? (
          <EmptyState
            icon={<History />}
            title="Aucune séance terminée"
            description="Ton historique apparaîtra ici une fois tes premières séances effectuées."
            cta={{ label: 'Réserver maintenant', href: '/accueil' }}
          />
        ) : (
          <ul className="flex flex-col gap-2.5">
            {list.map((seance) => {
              const start = parseISO(seance.dateISO);
              const ressenti = seance.ressentiClient
                ? RESSENTI_EMOJIS[seance.ressentiClient]
                : null;
              return (
                <motion.li
                  key={seance.id}
                  variants={itemVariants}
                  className="bg-card border-border/40 hover:bg-surface-elevated rounded-xl border p-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={seance.proPhotoUrl ?? FALLBACK_PHOTO}
                        alt={seance.proPrenom}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-accent-gold text-[11px] font-semibold tracking-[0.06em] uppercase">
                        {format(start, 'EEE d MMM', { locale: fr })}
                      </div>
                      <div className="text-text-primary text-sm font-medium">
                        {seance.proPrenom} {seance.proNom}
                      </div>
                      <div className="text-text-tertiary text-xs">
                        {seance.dureeMinutes} min · {seance.lieu ?? '—'}
                      </div>
                    </div>
                    {ressenti && (
                      <span
                        className="text-[24px]"
                        title={`Ressenti : ${ressenti}`}
                        aria-label="ressenti"
                      >
                        {ressenti}
                      </span>
                    )}
                    <ChevronRight size={16} className="text-text-tertiary" />
                  </div>

                  {seance.compteRenduCoach && (
                    <p
                      className={cn(
                        'border-border/40 text-text-secondary mt-3 border-t pt-3 text-[13px] leading-relaxed italic',
                      )}
                    >
                      « {seance.compteRenduCoach} »
                    </p>
                  )}

                  {!seance.hasAvis && (
                    <button
                      type="button"
                      onClick={() => setSelected(seance)}
                      className="border-accent-muted text-accent-gold hover:bg-accent-gold-wash mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors active:translate-y-px"
                    >
                      <Star size={12} />
                      Donner un avis
                    </button>
                  )}
                </motion.li>
              );
            })}
          </ul>
        )}
      </motion.div>

      {selected && (
        <AvisModal
          seance={selected}
          onClose={() => setSelected(null)}
          onSuccess={() => handleAvisCreated(selected.id)}
        />
      )}
    </PullToRefresh>
  );
}

function AvisModal({
  seance,
  onClose,
  onSuccess,
}: {
  seance: HistoriqueItem;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [note, setNote] = useState<number>(5);
  const [commentaire, setCommentaire] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const haptic = useHaptic();
  const toast = useToast();

  const submit = () => {
    haptic('medium');
    setError(null);
    startTransition(async () => {
      const r = await createAvisAction({
        seanceId: seance.id,
        note,
        commentaire: commentaire.trim() || undefined,
      });
      if (!r.ok) {
        haptic('error');
        setError(r.error);
        toast(r.error, 'error');
        return;
      }
      haptic('success');
      toast('Merci pour ton avis !', 'success');
      onSuccess();
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-card border-border w-full max-w-md rounded-t-2xl border p-6 sm:rounded-2xl"
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-text-primary text-lg font-bold">Donner un avis</h2>
            <p className="text-text-secondary mt-0.5 text-xs">
              Séance avec {seance.proPrenom} {seance.proNom}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-tertiary hover:text-text-primary rounded-full p-1"
            aria-label="Fermer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mb-4">
          <label className="text-text-secondary mb-2 block text-xs font-medium">
            Note
          </label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setNote(n)}
                aria-label={`${n} étoile${n > 1 ? 's' : ''}`}
                className="transition-transform active:scale-95"
              >
                <Star
                  size={32}
                  className={cn(
                    n <= note ? 'fill-accent-gold text-accent-gold' : 'text-border',
                  )}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="text-text-secondary mb-2 block text-xs font-medium">
            Commentaire (optionnel)
          </label>
          <textarea
            value={commentaire}
            onChange={(e) => setCommentaire(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder="Partage ton expérience…"
            className="border-border bg-background text-text-primary placeholder:text-text-tertiary focus:border-accent-gold focus:ring-accent-gold/30 w-full rounded-[10px] border px-4 py-3 text-sm focus:ring-2 focus:outline-none"
          />
        </div>

        {error && (
          <p
            role="alert"
            className="bg-danger/10 border-danger/30 text-danger mb-3 rounded-md border px-3 py-2 text-xs"
          >
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="border-border/60 text-text-secondary hover:text-text-primary flex-1 rounded-[10px] border py-2.5 text-sm font-medium transition-colors disabled:opacity-50"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={isPending}
            className="bg-primary text-primary-foreground hover:bg-accent-gold-hover flex-1 rounded-[10px] py-2.5 text-sm font-semibold transition-all active:translate-y-px disabled:opacity-50"
          >
            {isPending ? 'Envoi…' : 'Publier'}
          </button>
        </div>
      </div>
    </div>
  );
}
