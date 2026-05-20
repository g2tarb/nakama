'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireRole, requireUser } from '@/lib/auth/session';
import {
  bookSeance,
  acceptSeance,
  cancelSeance,
  completeSeance,
  getSeanceById,
} from '@/lib/queries/seances';
import { getOrCreateConversation } from '@/lib/queries/conversations';
import type { ActionResult } from '@/lib/auth/actions';

const bookSchema = z.object({
  proId: z.string().uuid(),
  carteServiceId: z.string().uuid(),
  dateDebutISO: z.string().min(1),
  lieu: z.string().optional(),
});

export async function bookSeanceAction(
  input: z.infer<typeof bookSchema>,
): Promise<ActionResult<{ seanceId: string }>> {
  const parsed = bookSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? 'Données invalides' };
  }
  const user = await requireRole('sportif').catch(() => null);
  if (!user)
    return { ok: false, error: 'Connecte-toi en tant que sportif pour réserver' };

  const dateDebut = new Date(parsed.data.dateDebutISO);
  if (Number.isNaN(dateDebut.getTime())) {
    return { ok: false, error: 'Date invalide' };
  }
  if (dateDebut.getTime() < Date.now()) {
    return { ok: false, error: 'Tu ne peux pas réserver dans le passé' };
  }

  const result = await bookSeance({
    proId: parsed.data.proId,
    sportifId: user.id,
    carteServiceId: parsed.data.carteServiceId,
    dateDebut,
    lieu: parsed.data.lieu,
  });
  if (!result.ok) return { ok: false, error: result.error };

  // Crée (ou récupère) la conversation entre sportif et pro pour faciliter l'échange
  await getOrCreateConversation(parsed.data.proId, user.id).catch(() => null);

  revalidatePath('/rdv');
  revalidatePath('/dashboard');
  revalidatePath('/agenda');
  return { ok: true, data: { seanceId: result.seance.id } };
}

const idSchema = z.object({ seanceId: z.string().uuid() });

export async function acceptSeanceAction(
  input: z.infer<typeof idSchema>,
): Promise<ActionResult> {
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'ID invalide' };

  const user = await requireRole('pro').catch(() => null);
  if (!user) return { ok: false, error: 'Action réservée au pro' };

  const seance = await getSeanceById(parsed.data.seanceId);
  if (!seance) return { ok: false, error: 'Séance introuvable' };
  if (seance.proId !== user.id)
    return { ok: false, error: 'Cette demande ne te concerne pas' };

  const updated = await acceptSeance(parsed.data.seanceId);
  if (!updated) return { ok: false, error: 'Impossible de confirmer (déjà traitée ?)' };

  revalidatePath('/dashboard');
  revalidatePath('/agenda');
  revalidatePath('/rdv');
  return { ok: true };
}

const cancelSchema = z.object({
  seanceId: z.string().uuid(),
  reason: z.string().optional(),
});

export async function cancelSeanceAction(
  input: z.infer<typeof cancelSchema>,
): Promise<ActionResult> {
  const parsed = cancelSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'ID invalide' };

  const user = await requireUser().catch(() => null);
  if (!user) return { ok: false, error: 'Non connecté' };

  const seance = await getSeanceById(parsed.data.seanceId);
  if (!seance) return { ok: false, error: 'Séance introuvable' };
  if (seance.proId !== user.id && seance.sportifId !== user.id) {
    return { ok: false, error: 'Tu n’es pas autorisé à annuler cette séance' };
  }

  const updated = await cancelSeance(parsed.data.seanceId, parsed.data.reason);
  if (!updated) return { ok: false, error: 'Annulation échouée' };

  revalidatePath('/dashboard');
  revalidatePath('/agenda');
  revalidatePath('/rdv');
  return { ok: true };
}

const completeSchema = z.object({
  seanceId: z.string().uuid(),
  ressentiClient: z.number().min(1).max(10).optional(),
  chargePercue: z.number().min(1).max(10).optional(),
  compteRenduCoach: z.string().optional(),
});

export async function completeSeanceAction(
  input: z.infer<typeof completeSchema>,
): Promise<ActionResult> {
  const parsed = completeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Données invalides' };

  const user = await requireRole('pro').catch(() => null);
  if (!user) return { ok: false, error: 'Action réservée au pro' };

  const seance = await getSeanceById(parsed.data.seanceId);
  if (!seance || seance.proId !== user.id) {
    return { ok: false, error: 'Séance introuvable' };
  }

  const updated = await completeSeance(parsed.data.seanceId, {
    ressentiClient: parsed.data.ressentiClient,
    chargePercue: parsed.data.chargePercue,
    compteRenduCoach: parsed.data.compteRenduCoach,
  });
  if (!updated) return { ok: false, error: 'Mise à jour échouée' };

  revalidatePath('/dashboard');
  revalidatePath('/agenda');
  revalidatePath('/historique');
  return { ok: true };
}
