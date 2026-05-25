'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { eq } from 'drizzle-orm';

import { requireUser } from '@/lib/auth/session';
import { createSignedUpload, buildPhotoKey } from '@/lib/r2/upload';
import { db } from '@/lib/db/client';
import { proProfiles, sportifProfiles } from '@/lib/db/schema';
import type { ActionResult } from '@/lib/auth/actions';

const reqSchema = z.object({
  contentType: z.string().min(1),
  contentLength: z.number().int().positive(),
});

/**
 * Étape 1 : génère une URL signée pour upload direct R2 depuis le client.
 */
export async function requestPhotoUploadUrlAction(
  input: z.infer<typeof reqSchema>,
): Promise<ActionResult<{ uploadUrl: string; publicUrl: string; key: string }>> {
  const parsed = reqSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Paramètres invalides' };

  const user = await requireUser().catch(() => null);
  if (!user) return { ok: false, error: 'Non connecté' };

  const key = buildPhotoKey(user.id, user.role === 'pro' ? 'pro' : 'sportif');
  const result = await createSignedUpload({
    key,
    contentType: parsed.data.contentType,
    contentLength: parsed.data.contentLength,
  });
  if (!result.ok) return { ok: false, error: result.error };
  return { ok: true, data: result.data };
}

const finalizeSchema = z.object({ publicUrl: z.string().url() });

/**
 * Étape 2 : appelée après que le PUT R2 a réussi côté client.
 * Met à jour photo_url dans le profil sportif ou pro selon le rôle.
 */
export async function setProfilePhotoAction(
  input: z.infer<typeof finalizeSchema>,
): Promise<ActionResult> {
  const parsed = finalizeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'URL invalide' };

  const user = await requireUser().catch(() => null);
  if (!user) return { ok: false, error: 'Non connecté' };

  if (user.role === 'pro') {
    await db
      .update(proProfiles)
      .set({ photoUrl: parsed.data.publicUrl })
      .where(eq(proProfiles.id, user.id));
  } else {
    await db
      .update(sportifProfiles)
      .set({ photoUrl: parsed.data.publicUrl })
      .where(eq(sportifProfiles.id, user.id));
  }

  revalidatePath('/profil');
  revalidatePath('/parametres');
  revalidatePath('/dashboard');
  return { ok: true };
}
