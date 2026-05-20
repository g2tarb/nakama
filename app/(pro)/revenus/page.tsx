import { redirect } from 'next/navigation';
import { TrendingUp } from 'lucide-react';
import { and, eq, sql } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import { seances } from '@/lib/db/schema';
import { formatPrice } from '@/lib/formatters';
import { EmptyState } from '@/components/common/empty-state';

export default async function RevenusPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'pro') redirect('/accueil');

  // Agrégat des revenus depuis les séances terminées du pro
  const stats = await db
    .select({
      total: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
      count: sql<number>`count(*)::int`,
    })
    .from(seances)
    .where(and(eq(seances.proId, user.id), eq(seances.statut, 'terminee')));

  const totalRevenu = Number(stats[0]?.total ?? 0);
  const totalSeances = Number(stats[0]?.count ?? 0);

  return (
    <div className="mx-auto w-full max-w-[960px] px-4 py-6 lg:px-10 lg:py-8">
      <header className="mb-6">
        <span className="nk-eyebrow">Activité</span>
        <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">Revenus</h1>
      </header>

      {totalSeances === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="Pas encore de revenus"
          description="Tes premières séances terminées feront apparaître ici ton chiffre d'affaires détaillé."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="bg-card border-border/40 rounded-xl border p-5">
            <span className="nk-label text-accent-muted">
              Chiffre d&apos;affaires total
            </span>
            <div className="text-accent-gold mt-2 text-[28px] font-bold tabular-nums">
              {formatPrice(totalRevenu)}
            </div>
            <p className="text-text-tertiary mt-1 text-xs">
              Sur {totalSeances} séance{totalSeances > 1 ? 's' : ''} terminée
              {totalSeances > 1 ? 's' : ''}
            </p>
          </div>
          <div className="bg-card border-border/40 rounded-xl border p-5">
            <span className="nk-label text-accent-muted">Panier moyen</span>
            <div className="text-text-primary mt-2 text-[28px] font-bold tabular-nums">
              {formatPrice(Math.round(totalRevenu / totalSeances))}
            </div>
            <p className="text-text-tertiary mt-1 text-xs">par séance</p>
          </div>
        </div>
      )}
    </div>
  );
}
