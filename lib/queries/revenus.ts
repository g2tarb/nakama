import 'server-only';

import { and, between, eq, sql } from 'drizzle-orm';

import { db } from '@/lib/db/client';
import { cartesServices, seances, sportifProfiles } from '@/lib/db/schema';

export type Periode = 'mois' | 'trimestre' | 'annee';

export function rangeForPeriode(periode: Periode): { from: Date; to: Date } {
  const now = new Date();
  const to = new Date(now);
  to.setHours(23, 59, 59, 999);
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);

  if (periode === 'mois') {
    from.setMonth(now.getMonth(), 1);
  } else if (periode === 'trimestre') {
    const q = Math.floor(now.getMonth() / 3) * 3;
    from.setMonth(q, 1);
  } else {
    from.setMonth(0, 1);
  }
  return { from, to };
}

/**
 * Répartition du CA par carte de service sur une période donnée.
 * Renvoie nom de la carte + CA + nb séances + pourcentage.
 */
export async function getRevenusParCarteServicePourPro(
  proId: string,
  from: Date,
  to: Date,
): Promise<
  Array<{
    carteServiceId: string | null;
    nom: string;
    ca: number;
    nbSeances: number;
    pct: number;
  }>
> {
  const rows = await db
    .select({
      carteServiceId: seances.carteServiceId,
      nom: cartesServices.nom,
      ca: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
      nbSeances: sql<number>`count(*)::int`,
    })
    .from(seances)
    .leftJoin(cartesServices, eq(cartesServices.id, seances.carteServiceId))
    .where(
      and(
        eq(seances.proId, proId),
        eq(seances.statut, 'terminee'),
        between(seances.dateDebut, from, to),
      ),
    )
    .groupBy(seances.carteServiceId, cartesServices.nom);

  const total = rows.reduce((acc, r) => acc + Number(r.ca), 0);
  return rows
    .map((r) => ({
      carteServiceId: r.carteServiceId,
      nom: r.nom ?? 'Séance libre',
      ca: Number(r.ca),
      nbSeances: Number(r.nbSeances),
      pct: total > 0 ? Math.round((Number(r.ca) / total) * 100) : 0,
    }))
    .sort((a, b) => b.ca - a.ca);
}

/**
 * Nombre de clients distincts actifs (≥1 séance) par mois sur les N derniers mois.
 */
export async function getClientsActifsParMoisForPro(
  proId: string,
  nbMois = 6,
): Promise<Array<{ month: string; count: number }>> {
  const now = new Date();
  const months: Array<{ start: Date; end: Date; label: string; key: string }> = [];
  for (let i = nbMois - 1; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    months.push({
      start,
      end,
      label: capitalize(
        start.toLocaleString('fr-FR', { month: 'short' }).replace('.', ''),
      ),
      key: `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}`,
    });
  }

  const oldest = months[0]!.start;
  const newest = months[months.length - 1]!.end;

  const rows = await db
    .select({
      mois: sql<string>`to_char(${seances.dateDebut}, 'YYYY-MM')`,
      count: sql<number>`count(distinct ${sportifProfiles.id})::int`,
    })
    .from(seances)
    .innerJoin(sportifProfiles, eq(seances.sportifId, sportifProfiles.id))
    .where(
      and(
        eq(seances.proId, proId),
        between(seances.dateDebut, oldest, newest),
        sql`${seances.statut} in ('confirmee', 'terminee')`,
      ),
    )
    .groupBy(sql`to_char(${seances.dateDebut}, 'YYYY-MM')`);

  const byMonth = new Map<string, number>();
  for (const r of rows) byMonth.set(r.mois, Number(r.count));

  return months.map((m) => ({
    month: m.label,
    count: byMonth.get(m.key) ?? 0,
  }));
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
