import 'server-only';

import { and, eq, gte, lte, sql } from 'drizzle-orm';
import { format, startOfMonth, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';

import { db } from '@/lib/db/client';
import { seances, sportifProfiles } from '@/lib/db/schema';

export type RevenuMensuel = { month: string; value: number };

/**
 * Revenus mensuels d'un pro sur les N derniers mois (mois courant inclus).
 * Inclut uniquement les séances terminées (statut = 'terminee').
 * Renvoie toujours nbMois entrées, avec valeur 0 pour les mois sans revenu.
 */
export async function getRevenusMensuelsParPro(
  proId: string,
  nbMois = 6,
): Promise<RevenuMensuel[]> {
  const now = new Date();
  const months: Array<{ start: Date; end: Date; label: string }> = [];
  for (let i = nbMois - 1; i >= 0; i--) {
    const start = startOfMonth(subMonths(now, i));
    const end = startOfMonth(subMonths(now, i - 1));
    months.push({
      start,
      end,
      label: format(start, 'MMM', { locale: fr }).replace('.', ''),
    });
  }

  const oldest = months[0]!.start;
  const newest = months[months.length - 1]!.end;

  const rows = await db
    .select({
      mois: sql<string>`to_char(${seances.dateDebut}, 'YYYY-MM')`,
      total: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
    })
    .from(seances)
    .where(
      and(
        eq(seances.proId, proId),
        eq(seances.statut, 'terminee'),
        gte(seances.dateDebut, oldest),
        lte(seances.dateDebut, newest),
      ),
    )
    .groupBy(sql`to_char(${seances.dateDebut}, 'YYYY-MM')`);

  const byMonth = new Map<string, number>();
  for (const r of rows) {
    byMonth.set(r.mois, Number(r.total));
  }

  return months.map((m) => {
    const key = format(m.start, 'yyyy-MM');
    return { month: capitalize(m.label), value: byMonth.get(key) ?? 0 };
  });
}

/**
 * Sportifs ayant fait leur première séance avec ce pro depuis lundi dernier.
 * Renvoie max 6 entrées (photoUrl + prenom) + count total.
 */
export async function getNouveauxClientsCetteSemaineForPro(proId: string): Promise<{
  count: number;
  sportifs: Array<{ id: string; prenom: string; nom: string; photoUrl: string | null }>;
}> {
  const now = new Date();
  // Lundi de la semaine courante
  const day = now.getDay(); // 0=dim, 1=lun
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - diff);

  const rows = await db
    .select({
      id: sportifProfiles.id,
      prenom: sportifProfiles.prenom,
      nom: sportifProfiles.nom,
      photoUrl: sportifProfiles.photoUrl,
      premiereSeance: sql<Date>`min(${seances.dateDebut})`,
    })
    .from(seances)
    .innerJoin(sportifProfiles, eq(seances.sportifId, sportifProfiles.id))
    .where(eq(seances.proId, proId))
    .groupBy(
      sportifProfiles.id,
      sportifProfiles.prenom,
      sportifProfiles.nom,
      sportifProfiles.photoUrl,
    )
    .having(sql`min(${seances.dateDebut}) >= ${monday.toISOString()}`)
    .limit(20);

  return {
    count: rows.length,
    sportifs: rows.slice(0, 6).map((r) => ({
      id: r.id,
      prenom: r.prenom,
      nom: r.nom,
      photoUrl: r.photoUrl,
    })),
  };
}

/**
 * Taux de remplissage de l'agenda cette semaine.
 * Calcul simple : nombre séances confirmées/terminées cette semaine / 30 créneaux théoriques
 * (5 séances/jour × 6 jours). Renvoie un pourcentage 0-100.
 *
 * Note : la notion de "créneaux disponibles" n'est pas modélisée en DB, donc on
 * utilise une base mock raisonnable. À refiner quand la dispo pro sera modélisée.
 */
export async function getTauxRemplissageCetteSemaineForPro(
  proId: string,
): Promise<number> {
  const now = new Date();
  const day = now.getDay();
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - diff);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 7);

  const [row] = await db
    .select({
      count: sql<number>`count(*)::int`,
    })
    .from(seances)
    .where(
      and(
        eq(seances.proId, proId),
        gte(seances.dateDebut, monday),
        lte(seances.dateDebut, sunday),
        sql`${seances.statut} in ('confirmee', 'terminee')`,
      ),
    );

  const count = Number(row?.count ?? 0);
  const cible = 30;
  return Math.min(100, Math.round((count / cible) * 100));
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Top N sportifs ayant généré le plus de CA pour ce pro
 * (séances terminées uniquement). Renvoie photo + nom + nbSeances + ca.
 */
export async function getTopClientsParCAForPro(
  proId: string,
  limit = 5,
): Promise<
  Array<{
    id: string;
    prenom: string;
    nom: string;
    photoUrl: string | null;
    nbSeances: number;
    ca: number;
  }>
> {
  const rows = await db
    .select({
      id: sportifProfiles.id,
      prenom: sportifProfiles.prenom,
      nom: sportifProfiles.nom,
      photoUrl: sportifProfiles.photoUrl,
      nbSeances: sql<number>`count(${seances.id})::int`,
      ca: sql<number>`coalesce(sum(${seances.tarif}), 0)::int`,
    })
    .from(seances)
    .innerJoin(sportifProfiles, eq(seances.sportifId, sportifProfiles.id))
    .where(and(eq(seances.proId, proId), eq(seances.statut, 'terminee')))
    .groupBy(
      sportifProfiles.id,
      sportifProfiles.prenom,
      sportifProfiles.nom,
      sportifProfiles.photoUrl,
    )
    .orderBy(sql`coalesce(sum(${seances.tarif}), 0) desc`)
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    prenom: r.prenom,
    nom: r.nom,
    photoUrl: r.photoUrl,
    nbSeances: Number(r.nbSeances),
    ca: Number(r.ca),
  }));
}
