import { notFound, redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarDays } from 'lucide-react';
import { and, asc, eq } from 'drizzle-orm';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances, sportifProfiles } from '@/lib/db/schema';
import { formatPrice } from '@/lib/formatters';
import { getStatutBadgeProps } from '@/lib/constants';
import { cn } from '@/lib/utils';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export default async function ClientFichePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  const [client] = await db
    .select()
    .from(sportifProfiles)
    .where(eq(sportifProfiles.id, id))
    .limit(1);
  if (!client) notFound();

  // Vérif accès : ce client doit avoir une séance avec ce pro
  const proSeances = await db
    .select()
    .from(seances)
    .where(and(eq(seances.proId, user.id), eq(seances.sportifId, id)))
    .orderBy(asc(seances.dateDebut));
  if (proSeances.length === 0) {
    return (
      <div className="mx-auto w-full max-w-[640px] px-4 py-12 text-center">
        <p className="text-text-secondary">
          Aucune séance partagée avec ce sportif pour le moment.
        </p>
        <Link
          href="/clients"
          className="text-accent-gold mt-4 inline-block text-sm hover:underline"
        >
          ← Retour aux clients
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[720px] px-4 py-6 lg:px-10 lg:py-8">
      <Link
        href="/clients"
        className="text-text-secondary hover:text-text-primary mb-5 inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={16} />
        Retour
      </Link>

      <header className="bg-card border-border/40 mb-5 flex items-center gap-4 rounded-xl border p-5">
        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full">
          <Image
            src={client.photoUrl ?? FALLBACK_PHOTO}
            alt={client.prenom}
            fill
            sizes="56px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-text-primary text-[17px] font-semibold">
            {client.prenom} {client.nom}
          </h1>
          <p className="text-text-tertiary mt-0.5 text-xs">
            {client.age ? `${client.age} ans · ` : ''}
            {client.ville ?? ''} · {proSeances.length} séance
            {proSeances.length > 1 ? 's' : ''}
          </p>
        </div>
      </header>

      <section>
        <h2 className="nk-eyebrow mb-3 flex items-center gap-2">
          <CalendarDays size={12} />
          Séances
        </h2>
        <ul className="flex flex-col gap-2">
          {proSeances.map((s) => {
            const badge = getStatutBadgeProps(s.statut);
            const start = parseISO(s.dateDebut.toISOString());
            return (
              <li
                key={s.id}
                className="bg-card border-border/40 flex items-center gap-3 rounded-xl border p-3.5"
              >
                <div className="text-accent-gold w-12 shrink-0 text-center text-[11px] font-semibold tracking-[0.06em] uppercase">
                  {format(start, 'd MMM', { locale: fr })}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-text-primary text-sm font-medium">
                    {format(start, 'HH:mm')} · {s.dureeMinutes} min
                  </div>
                  <div className="text-text-tertiary text-xs">
                    {s.lieu ?? 'Lieu non précisé'}
                  </div>
                </div>
                <span className="text-accent-gold shrink-0 text-sm font-bold tabular-nums">
                  {formatPrice(s.tarif)}
                </span>
                {badge && (
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium',
                      badge.className,
                    )}
                  >
                    {badge.label}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
