'use server';

import { revalidatePath } from 'next/cache';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { db } from '@/lib/db/client';
import {
  coachNotes as coachNotesTable,
  healthNotes as healthNotesTable,
  seances,
} from '@/lib/db/schema';

const niveauSchema = z.enum(['rouge', 'jaune', 'vert']);

const addInfoSanteSchema = z.object({
  sportifId: z.string().uuid(),
  niveau: niveauSchema,
  titre: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(800),
});

const addNoteCoachSchema = z.object({
  sportifId: z.string().uuid(),
  contenu: z.string().trim().min(2).max(2000),
});

type ActionResult = { ok: true } | { ok: false; error: string };

/**
 * Ajoute une info santé visible par tous les pros liés à ce sportif.
 * Sécurité : pro doit avoir une séance avec le sportif.
 */
export async function addInfoSanteAction(input: unknown): Promise<ActionResult> {
  const parsed = addInfoSanteSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Données invalides' };
  }

  const user = await getCurrentUser();
  if (!user || user.role !== 'pro') {
    return { ok: false, error: 'Non autorisé' };
  }

  if (!isAuthConfigured()) {
    return {
      ok: false,
      error:
        "Mode démo — la base de données n'est pas connectée. Les modifications ne sont pas persistées.",
    };
  }

  const hasClient = await proHasClient(user.id, parsed.data.sportifId);
  if (!hasClient) {
    return { ok: false, error: 'Sportif non rattaché à votre liste de clients' };
  }

  await db.insert(healthNotesTable).values({
    sportifId: parsed.data.sportifId,
    niveau: parsed.data.niveau,
    titre: parsed.data.titre,
    description: parsed.data.description,
  });

  revalidatePath('/clients/[id]', 'page');
  return { ok: true };
}

/**
 * Supprime une info santé. Sécurité : pro doit avoir une séance avec le sportif
 * propriétaire de la note (recoupement via la table healthNotes.sportifId).
 */
export async function deleteInfoSanteAction(infoId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'pro') {
    return { ok: false, error: 'Non autorisé' };
  }
  if (!isAuthConfigured()) {
    return { ok: false, error: 'Mode démo — suppression non persistée.' };
  }

  const [info] = await db
    .select({ sportifId: healthNotesTable.sportifId })
    .from(healthNotesTable)
    .where(eq(healthNotesTable.id, infoId))
    .limit(1);
  if (!info) return { ok: false, error: 'Info santé introuvable' };

  const hasClient = await proHasClient(user.id, info.sportifId);
  if (!hasClient) return { ok: false, error: 'Non autorisé pour ce sportif' };

  await db.delete(healthNotesTable).where(eq(healthNotesTable.id, infoId));
  revalidatePath('/clients/[id]', 'page');
  return { ok: true };
}

/**
 * Ajoute une note coach privée. Toujours `prive: true` (visible uniquement par le pro).
 */
export async function addNoteCoachAction(input: unknown): Promise<ActionResult> {
  const parsed = addNoteCoachSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: 'Données invalides' };
  }

  const user = await getCurrentUser();
  if (!user || user.role !== 'pro') {
    return { ok: false, error: 'Non autorisé' };
  }

  if (!isAuthConfigured()) {
    return { ok: false, error: "Mode démo — la note n'est pas persistée." };
  }

  const hasClient = await proHasClient(user.id, parsed.data.sportifId);
  if (!hasClient) {
    return { ok: false, error: 'Sportif non rattaché à votre liste de clients' };
  }

  await db.insert(coachNotesTable).values({
    proId: user.id,
    sportifId: parsed.data.sportifId,
    contenu: parsed.data.contenu,
    prive: true,
  });

  revalidatePath('/clients/[id]', 'page');
  return { ok: true };
}

/**
 * Supprime une note coach. Sécurité : pro doit être l'auteur de la note.
 */
export async function deleteNoteCoachAction(noteId: string): Promise<ActionResult> {
  const user = await getCurrentUser();
  if (!user || user.role !== 'pro') {
    return { ok: false, error: 'Non autorisé' };
  }
  if (!isAuthConfigured()) {
    return { ok: false, error: 'Mode démo — suppression non persistée.' };
  }

  await db
    .delete(coachNotesTable)
    .where(and(eq(coachNotesTable.id, noteId), eq(coachNotesTable.proId, user.id)));

  revalidatePath('/clients/[id]', 'page');
  return { ok: true };
}

async function proHasClient(proId: string, sportifId: string): Promise<boolean> {
  const [row] = await db
    .select({ id: seances.id })
    .from(seances)
    .where(and(eq(seances.proId, proId), eq(seances.sportifId, sportifId)))
    .limit(1);
  return Boolean(row);
}
