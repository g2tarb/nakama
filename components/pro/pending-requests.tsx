'use client';

import { useState, useTransition } from 'react';
import { Check, Inbox, X } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import { formatPrice } from '@/lib/formatters';
import { acceptSeanceAction, cancelSeanceAction } from '@/lib/actions/seances';
import { useHaptic } from '@/hooks/use-haptic';
import { useToast } from '@/components/common/toast';
import { EmptyState } from '@/components/common/empty-state';

export type PendingRequest = {
  seanceId: string;
  sportif: {
    id: string;
    prenom: string;
    nom: string;
  } | null;
  carteNom: string | null;
  dateISO: string;
  dureeMinutes: number;
  tarif: number;
};

export function PendingRequests({ initial }: { initial: PendingRequest[] }) {
  const [requests, setRequests] = useState(initial);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const haptic = useHaptic();
  const toast = useToast();

  const handleAccept = (id: string) => {
    haptic('medium');
    setPendingId(id);
    setError(null);
    startTransition(async () => {
      const r = await acceptSeanceAction({ seanceId: id });
      setPendingId(null);
      if (!r.ok) {
        haptic('error');
        setError(r.error);
        toast(r.error, 'error');
        return;
      }
      haptic('success');
      toast('Demande acceptée. Le sportif est notifié.', 'success');
      setRequests((rs) => rs.filter((x) => x.seanceId !== id));
    });
  };

  const handleRefuse = (id: string) => {
    haptic('light');
    setPendingId(id);
    setError(null);
    startTransition(async () => {
      const r = await cancelSeanceAction({ seanceId: id, reason: 'Refusé par le pro' });
      setPendingId(null);
      if (!r.ok) {
        haptic('error');
        setError(r.error);
        toast(r.error, 'error');
        return;
      }
      toast('Demande refusée.', 'info');
      setRequests((rs) => rs.filter((x) => x.seanceId !== id));
    });
  };

  if (requests.length === 0) {
    return (
      <div>
        <h3 className="text-text-primary text-[15px] font-semibold">
          Nouvelles demandes
        </h3>
        <EmptyState
          icon={<Inbox />}
          title="Boîte vide"
          description="Tes nouveaux clients apparaîtront ici dès leur première demande."
          className="py-10"
        />
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-text-primary text-[15px] font-semibold">Nouvelles demandes</h3>
      <span className="text-text-tertiary text-[12px]">
        {requests.length} en attente de validation
      </span>

      {error && (
        <p
          role="alert"
          className="bg-danger/10 border-danger/30 text-danger mt-3 rounded-md border px-3 py-2 text-xs"
        >
          {error}
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3.5">
        {requests.map((req, i) => {
          const start = parseISO(req.dateISO);
          const busy = isPending && pendingId === req.seanceId;
          return (
            <div
              key={req.seanceId}
              className={cn(
                'pb-3.5',
                i !== requests.length - 1 && 'border-border/40 border-b',
              )}
            >
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-text-primary truncate text-[14px] font-medium">
                  {req.sportif
                    ? `${req.sportif.prenom} ${req.sportif.nom.charAt(0)}.`
                    : 'Athlète'}
                </span>
                <span className="text-accent-gold text-[12px] font-semibold tabular-nums">
                  {formatPrice(req.tarif)}
                </span>
              </div>
              <p className="text-text-secondary text-[12.5px] leading-snug">
                {req.carteNom ?? 'Séance'} ·{' '}
                {format(start, 'EEE d MMM · HH:mm', { locale: fr })} · {req.dureeMinutes}{' '}
                min
              </p>
              <div className="mt-2.5 flex gap-1.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleAccept(req.seanceId)}
                  className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-semibold transition-all active:translate-y-px disabled:opacity-50"
                >
                  <Check size={13} />
                  {busy ? '…' : 'Accepter'}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleRefuse(req.seanceId)}
                  className="border-border/60 text-text-secondary hover:border-destructive/40 hover:text-destructive inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] transition-all active:translate-y-px disabled:opacity-50"
                >
                  <X size={13} />
                  Refuser
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
