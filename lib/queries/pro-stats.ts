import 'server-only';

import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { startOfMonth, subMonths } from 'date-fns';

import { db } from '@/lib/db/client';
import { avis, proProfiles, seances } from '@/lib/db/schema';

export type NpsStats = { note: number; nbAvis: number };

/**
 * NPS / satisfaction d'un pro.
 *
 * Source principale : moyenne des notes dans `avis`. Fallback : champs
 * dénormalisés `proProfiles.note` + `proProfiles.nbAvis` (mis à jour
 * périodiquement par un cron côté Supabase si déployé, sinon valeur seed).
 */
export async function getNpsForPro(proId: string): Promise<NpsStats> {
  const [row] = await db
    .select({
      avg: sql<number | null>`avg(${avis.note})`,
      count: sql<number>`count(*)::int`,
    })
    .from(avis)
    .where(eq(avis.proId, proId));

  const count = Number(row?.count ?? 0);
  if (count > 0) {
    return {
      note: Math.round((Number(row?.avg ?? 0) ?? 0) * 10) / 10,
      nbAvis: count,
    };
  }

  // Fallback : valeurs dénormalisées sur proProfiles (peuvent venir d'un seed
  // ou d'un calcul antérieur).
  const [pro] = await db
    .select({ note: proProfiles.note, nbAvis: proProfiles.nbAvis })
    .from(proProfiles)
    .where(eq(proProfiles.id, proId))
    .limit(1);

  return {
    note: pro ? Math.round((pro.note ?? 0) * 10) / 10 : 0,
    nbAvis: pro?.nbAvis ?? 0,
  };
}

export type FideliteStats = {
  taux: number;
  nbClientsTotal: number;
  sparkline: Array<{ month: string; value: number }>;
};

/**
 * Taux de fidélité = (clients avec ≥3 séances confirmées/terminées) /
 * (clients total ayant pris au moins une séance) × 100.
 *
 * Renvoie aussi une sparkline 6 mois pour montrer l'évolution : pour chaque
 * mois, on calcule le ratio cumulatif jusqu'à la fin de ce mois.
 */
export async function getTauxFideliteForPro(proId: string): Promise<FideliteStats> {
  const now = new Date();

  // Tous les sportifs ayant pris ≥1 séance avec ce pro, avec leur 1re séance et leur compte
  const rows = await db
    .select({
      sportifId: seances.sportifId,
      premiereSeance: sql<Date>`min(${seances.dateDebut})`,
      nbSeances: sql<number>`count(*) filter (where ${seances.statut} in ('confirmee', 'terminee'))::int`,
    })
    .from(seances)
    .where(eq(seances.proId, proId))
    .groupBy(seances.sportifId);

  const nbClientsTotal = rows.length;
  const nbFideles = rows.filter((r) => Number(r.nbSeances) >= 3).length;
  const taux = nbClientsTotal > 0 ? Math.round((nbFideles / nbClientsTotal) * 100) : 0;

  // Sparkline 6 mois : pour chaque mois, ratio cumulatif (1re séance ≤ fin du mois)
  const months: Array<{ start: Date; end: Date; label: string }> = [];
  for (let i = 5; i >= 0; i--) {
    const start = startOfMonth(subMonths(now, i));
    const end = startOfMonth(subMonths(now, i - 1));
    months.push({
      start,
      end,
      label: start.toLocaleString('fr-FR', { month: 'short' }).replace('.', ''),
    });
  }

  const sparkline = months.map((m) => {
    const clientsToMonth = rows.filter(
      (r) => new Date(r.premiereSeance).getTime() <= m.end.getTime(),
    );
    const fidelesToMonth = clientsToMonth.filter((r) => Number(r.nbSeances) >= 3).length;
    const ratio =
      clientsToMonth.length > 0
        ? Math.round((fidelesToMonth / clientsToMonth.length) * 100)
        : 0;
    return { month: capitalize(m.label), value: ratio };
  });

  return { taux, nbClientsTotal, sparkline };
}

/**
 * Historique du taux de remplissage sur 6 semaines (sparkline).
 * Même formule simplifiée que `getTauxRemplissageCetteSemaineForPro` :
 * séances confirmées+terminées / 30 créneaux théoriques par semaine.
 */
export async function getTauxRemplissageHistoriqueForPro(
  proId: string,
  nbSemaines = 6,
): Promise<Array<{ week: string; value: number }>> {
  const now = new Date();
  const weeks: Array<{ start: Date; end: Date; label: string }> = [];

  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const thisMonday = new Date(now);
  thisMonday.setHours(0, 0, 0, 0);
  thisMonday.setDate(now.getDate() - diff);

  for (let i = nbSemaines - 1; i >= 0; i--) {
    const start = new Date(thisMonday);
    start.setDate(thisMonday.getDate() - i * 7);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);
    weeks.push({ start, end, label: `S${nbSemaines - i}` });
  }

  const oldestStart = weeks[0]!.start;
  const newestEnd = weeks[weeks.length - 1]!.end;

  const rows = await db
    .select({
      semaine: sql<string>`to_char(${seances.dateDebut}, 'IYYY-IW')`,
      count: sql<number>`count(*)::int`,
    })
    .from(seances)
    .where(
      and(
        eq(seances.proId, proId),
        gte(seances.dateDebut, oldestStart),
        lte(seances.dateDebut, newestEnd),
        sql`${seances.statut} in ('confirmee', 'terminee')`,
      ),
    )
    .groupBy(sql`to_char(${seances.dateDebut}, 'IYYY-IW')`);

  const byWeek = new Map<string, number>();
  for (const r of rows) {
    byWeek.set(r.semaine, Number(r.count));
  }

  const cible = 30;
  return weeks.map((w) => {
    const key = isoWeekKey(w.start);
    const c = byWeek.get(key) ?? 0;
    return { week: w.label, value: Math.min(100, Math.round((c / cible) * 100)) };
  });
}

function isoWeekKey(d: Date): string {
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const weekNum = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${tmp.getUTCFullYear()}-${String(weekNum).padStart(2, '0')}`;
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
