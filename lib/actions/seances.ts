'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { requireRole, requireUser } from '@/lib/auth/session';
import {
  bookSeance,
  acceptSeance,
  cancelSeance,
  completeSeance,
  getSeanceById,
} from '@/lib/queries/seances';
import { getOrCreateConversation } from '@/lib/queries/conversations';
import { db } from '@/lib/db/client';
import { proProfiles, sportifProfiles } from '@/lib/db/schema';
import { sendBookingConfirmed, sendBookingCancelled } from '@/lib/email/send';
import { createSupabaseAdminClient } from '@/lib/supabase/admin';
import { clientConfig } from '@/lib/env';
import type { ActionResult } from '@/lib/auth/actions';

// Envoi d'email non-bloquant : on log et on swallow l'erreur pour ne pas casser le flow UX
async function fireEmail(promise: Promise<unknown>) {
  try {
    await promise;
  } catch (e) {
    console.error('[email] send failed (non-blocking)', e);
  }
}

async function getPartiesForSeance(seanceId: string) {
  const seance = await getSeanceById(seanceId);
  if (!seance) return null;
  const [pro] = await db
    .select({
      id: proProfiles.id,
      prenom: proProfiles.prenom,
      nom: proProfiles.nom,
      ville: proProfiles.ville,
    })
    .from(proProfiles)
    .where(eq(proProfiles.id, seance.proId))
    .limit(1);
  const [sportif] = await db
    .select({
      id: sportifProfiles.id,
      prenom: sportifProfiles.prenom,
      nom: sportifProfiles.nom,
    })
    .from(sportifProfiles)
    .where(eq(sportifProfiles.id, seance.sportifId))
    .limit(1);

  // Emails depuis auth.users via admin client
  const admin = createSupabaseAdminClient();
  const [proAuth, sportifAuth] = await Promise.all([
    pro ? admin.auth.admin.getUserById(pro.id) : Promise.resolve({ data: null }),
    sportif ? admin.auth.admin.getUserById(sportif.id) : Promise.resolve({ data: null }),
  ]);

  return {
    seance,
    pro: pro ? { ...pro, email: proAuth.data?.user?.email ?? null } : null,
    sportif: sportif
      ? { ...sportif, email: sportifAuth.data?.user?.email ?? null }
      : null,
  };
}

function formatSeanceDate(d: Date) {
  return {
    date: format(d, 'EEE d MMM', { locale: fr }),
    heure: format(d, 'HH:mm', { locale: fr }),
  };
}

function safeAppUrl() {
  try {
    return clientConfig().NEXT_PUBLIC_APP_URL;
  } catch {
    return 'https://nakama-brown.vercel.app';
  }
}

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

  // Email de notification au pro : nouvelle demande à valider (non-bloquant)
  void fireEmail(
    (async () => {
      const parties = await getPartiesForSeance(result.seance.id);
      if (!parties?.pro?.email) return;
      const { date, heure } = formatSeanceDate(result.seance.dateDebut);
      const url = `${safeAppUrl()}/dashboard`;
      await sendBookingConfirmed(parties.pro.email, {
        destinataireRole: 'pro',
        prenom: parties.pro.prenom,
        partenaireNom:
          `${parties.sportif?.prenom ?? ''} ${parties.sportif?.nom ?? ''}`.trim(),
        date,
        heure,
        lieu: result.seance.lieu ?? parties.pro.ville ?? undefined,
        detailUrl: url,
      });
    })(),
  );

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

  // Email au sportif : séance confirmée
  void fireEmail(
    (async () => {
      const parties = await getPartiesForSeance(parsed.data.seanceId);
      if (!parties?.sportif?.email) return;
      const { date, heure } = formatSeanceDate(updated.dateDebut);
      const url = `${safeAppUrl()}/rdv`;
      await sendBookingConfirmed(parties.sportif.email, {
        destinataireRole: 'sportif',
        prenom: parties.sportif.prenom,
        partenaireNom: `${parties.pro?.prenom ?? ''} ${parties.pro?.nom ?? ''}`.trim(),
        date,
        heure,
        lieu: updated.lieu ?? parties.pro?.ville ?? undefined,
        detailUrl: url,
      });
    })(),
  );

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

  // Email aux deux parties (sauf à l'initiateur)
  void fireEmail(
    (async () => {
      const parties = await getPartiesForSeance(parsed.data.seanceId);
      if (!parties) return;
      const { date, heure } = formatSeanceDate(updated.dateDebut);
      const url = `${safeAppUrl()}/rdv`;
      const isInitProRequest = user.id === parties.pro?.id;
      const recipients: Array<{
        email: string;
        prenom: string;
        partenaireNom: string;
        role: 'sportif' | 'pro';
      }> = [];
      if (!isInitProRequest && parties.pro?.email) {
        recipients.push({
          email: parties.pro.email,
          prenom: parties.pro.prenom,
          partenaireNom:
            `${parties.sportif?.prenom ?? ''} ${parties.sportif?.nom ?? ''}`.trim(),
          role: 'pro',
        });
      }
      if (isInitProRequest && parties.sportif?.email) {
        recipients.push({
          email: parties.sportif.email,
          prenom: parties.sportif.prenom,
          partenaireNom: `${parties.pro?.prenom ?? ''} ${parties.pro?.nom ?? ''}`.trim(),
          role: 'sportif',
        });
      }
      await Promise.all(
        recipients.map((r) =>
          sendBookingCancelled(r.email, {
            destinataireRole: r.role,
            prenom: r.prenom,
            partenaireNom: r.partenaireNom,
            date,
            heure,
            raison: parsed.data.reason,
            searchUrl: url,
          }),
        ),
      );
    })(),
  );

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
