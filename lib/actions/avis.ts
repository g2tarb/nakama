'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { and, eq, sql } from 'drizzle-orm';

import { requireRole } from '@/lib/auth/session';
import { createAvis } from '@/lib/queries/avis';
import { db } from '@/lib/db/client';
import { seances, proProfiles, avis as avisTable } from '@/lib/db/schema';
import type { ActionResult } from '@/lib/auth/actions';

const createSchema = z.object({
  seanceId: z.string().uuid(),
  note: z.number().int().min(1).max(5),
  commentaire: z.string().max(1000).optional(),
});

export async function createAvisAction(
  input: z.infer<typeof createSchema>,
): Promise<ActionResult<{ avisId: string }>> {
  const parsed = createSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Données invalides' };
  }
  const user = await requireRole('sportif').catch(() => null);
  if (!user) return { ok: false, error: 'Action réservée au sportif' };

  // Vérifie que la séance appartient bien au sportif et est terminée
  const [seance] = await db
    .select()
    .from(seances)
    .where(and(eq(seances.id, parsed.data.seanceId), eq(seances.sportifId, user.id)))
    .limit(1);
  if (!seance) return { ok: false, error: 'Séance introuvable' };
  if (seance.statut !== 'terminee') {
    return { ok: false, error: 'Tu pourras laisser un avis une fois la séance terminée' };
  }

  // Vérifie l'absence d'avis existant
  const [existing] = await db
    .select({ id: avisTable.id })
    .from(avisTable)
    .where(eq(avisTable.seanceId, parsed.data.seanceId))
    .limit(1);
  if (existing) return { ok: false, error: 'Avis déjà laissé pour cette séance' };

  let row;
  try {
    row = await createAvis({
      proId: seance.proId,
      sportifId: user.id,
      seanceId: parsed.data.seanceId,
      note: parsed.data.note,
      commentaire: parsed.data.commentaire,
    });
  } catch {
    return { ok: false, error: 'Impossible d’enregistrer l’avis' };
  }
  if (!row) return { ok: false, error: 'Insertion échouée' };

  // Recalcule la note moyenne du pro (simple agrégat)
  const stats = await db
    .select({
      moyenne: sql<number>`avg(${avisTable.note})::float`,
      total: sql<number>`count(*)::int`,
    })
    .from(avisTable)
    .where(eq(avisTable.proId, seance.proId));

  const stat = stats[0];
  if (stat) {
    await db
      .update(proProfiles)
      .set({
        note: Number(stat.moyenne ?? 0),
        nbAvis: Number(stat.total ?? 0),
      })
      .where(eq(proProfiles.id, seance.proId));
  }

  revalidatePath('/historique');
  revalidatePath(`/pros/${seance.proId}`);
  return { ok: true, data: { avisId: row.id } };
}
