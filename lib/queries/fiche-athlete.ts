import 'server-only';

import { and, desc, eq } from 'drizzle-orm';

import { db } from '@/lib/db/client';
import {
  coachNotes as coachNotesTable,
  healthNotes as healthNotesTable,
  seances,
} from '@/lib/db/schema';
import { isAuthConfigured } from '@/lib/auth/session';
import {
  healthNotes as mockHealthNotes,
  coachNotes as mockCoachNotes,
  progressionData as mockProgressionData,
} from '@/lib/mock-data/health';
import type { HealthNote, NoteCoach, ProgressionPoint } from '@/types';

/**
 * Récupère les infos santé d'un sportif vues par un pro.
 * Sécurité : on vérifie d'abord que le pro a une séance avec ce sportif (proId).
 * Si pas de séance → throw. Sinon → DB + fallback mocks si vide.
 */
export async function getInfosSanteForSportif(
  sportifId: string,
  proId: string,
): Promise<HealthNote[]> {
  if (!isAuthConfigured()) {
    return mockHealthNotes[sportifId] ?? [];
  }

  await assertProHasClient(proId, sportifId);

  const rows = await db
    .select()
    .from(healthNotesTable)
    .where(eq(healthNotesTable.sportifId, sportifId))
    .orderBy(desc(healthNotesTable.createdAt));

  if (rows.length === 0) {
    return mockHealthNotes[sportifId] ?? [];
  }

  return rows.map((r) => ({
    id: r.id,
    niveau: r.niveau,
    titre: r.titre,
    description: r.description ?? '',
    dateAjout: r.createdAt.toISOString().slice(0, 10),
  }));
}

/**
 * Notes du coach pour un sportif. Sécurité : pro ne voit que ses propres notes
 * (la table coachNotes inclut proId, donc filtre direct).
 */
export async function getNotesCoachForSportif(
  sportifId: string,
  proId: string,
): Promise<NoteCoach[]> {
  if (!isAuthConfigured()) {
    return mockCoachNotes[sportifId] ?? [];
  }

  await assertProHasClient(proId, sportifId);

  const rows = await db
    .select()
    .from(coachNotesTable)
    .where(
      and(eq(coachNotesTable.sportifId, sportifId), eq(coachNotesTable.proId, proId)),
    )
    .orderBy(desc(coachNotesTable.createdAt));

  if (rows.length === 0) {
    return mockCoachNotes[sportifId] ?? [];
  }

  return rows.map((r) => ({
    id: r.id,
    date: r.createdAt.toISOString(),
    contenu: r.contenu,
    prive: r.prive,
  }));
}

/**
 * Points de progression d'un sportif (poids, charge_max, perf_km).
 * Aucune table DB dédiée pour l'instant — uniquement mock.
 * Voir docs/nuit-blockers.md pour la roadmap d'ajout de la table progressions_client.
 */
export async function getProgressionsForSportif(
  sportifId: string,
  proId: string,
  metricKey?: ProgressionPoint['metrique'],
): Promise<ProgressionPoint[]> {
  if (isAuthConfigured()) {
    await assertProHasClient(proId, sportifId);
  }

  const all = mockProgressionData[sportifId] ?? [];
  if (!metricKey) return all;
  return all.filter((p) => p.metrique === metricKey);
}

/**
 * Historique des séances passées avec ressenti + charge + compte-rendu.
 * Filtre statut = 'terminee' uniquement. Tri date desc.
 */
export async function getHistoriqueSeancesForSportif(
  sportifId: string,
  proId: string,
): Promise<
  Array<{
    id: string;
    dateISO: string;
    dureeMinutes: number;
    tarif: number;
    lieu: string | null;
    statut: 'terminee' | 'annulee' | 'confirmee' | 'en_attente';
    ressentiClient: number | null;
    chargePercue: number | null;
    compteRenduCoach: string | null;
  }>
> {
  if (!isAuthConfigured()) {
    // Pas de mocks dédiés pour l'historique — on s'appuie sur les séances mock
    // déjà enrichies (lib/mock-data/seances.ts contient ressenti/charge/cr).
    const { seances: mockSeances } = await import('@/lib/mock-data/seances');
    return mockSeances
      .filter(
        (s) => s.proId === proId && s.sportifId === sportifId && s.statut === 'terminee',
      )
      .sort((a, b) => b.date.localeCompare(a.date))
      .map((s) => ({
        id: s.id,
        dateISO: s.date,
        dureeMinutes: s.dureeMinutes,
        tarif: s.tarif,
        lieu: s.lieu,
        statut: s.statut,
        ressentiClient: s.ressentiClient ?? null,
        chargePercue: s.chargePercue ?? null,
        compteRenduCoach: s.compteRenduCoach ?? null,
      }));
  }

  const rows = await db
    .select()
    .from(seances)
    .where(
      and(
        eq(seances.proId, proId),
        eq(seances.sportifId, sportifId),
        eq(seances.statut, 'terminee'),
      ),
    )
    .orderBy(desc(seances.dateDebut));

  return rows.map((s) => ({
    id: s.id,
    dateISO: s.dateDebut.toISOString(),
    dureeMinutes: s.dureeMinutes,
    tarif: s.tarif,
    lieu: s.lieu,
    statut: s.statut,
    ressentiClient: s.ressentiClient,
    chargePercue: s.chargePercue,
    compteRenduCoach: s.compteRenduCoach,
  }));
}

/**
 * Helper sécurité : vérifie qu'un pro a au moins une séance avec un sportif
 * avant de lui donner accès aux données privées de ce sportif (santé, notes...).
 * Throw si pas de séance partagée.
 */
async function assertProHasClient(proId: string, sportifId: string): Promise<void> {
  const [row] = await db
    .select({ id: seances.id })
    .from(seances)
    .where(and(eq(seances.proId, proId), eq(seances.sportifId, sportifId)))
    .limit(1);

  if (!row) {
    throw new Error('FORBIDDEN: pro has no session with this sportif');
  }
}
