'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';

import { requireUser } from '@/lib/auth/session';
import { getOrCreateConversation, sendMessage } from '@/lib/queries/conversations';
import type { ActionResult } from '@/lib/auth/actions';
import { db } from '@/lib/db/client';
import { conversations } from '@/lib/db/schema';
import { and, eq, or } from 'drizzle-orm';

const sendSchema = z.object({
  conversationId: z.string().uuid(),
  contenu: z.string().min(1).max(2000),
});

export async function sendMessageAction(
  input: z.infer<typeof sendSchema>,
): Promise<ActionResult<{ messageId: string }>> {
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'Message invalide' };

  const user = await requireUser().catch(() => null);
  if (!user) return { ok: false, error: 'Non connecté' };

  // Vérifie que l'utilisateur appartient à la conversation
  const [conv] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, parsed.data.conversationId),
        or(eq(conversations.proId, user.id), eq(conversations.sportifId, user.id)),
      ),
    )
    .limit(1);
  if (!conv) return { ok: false, error: 'Conversation introuvable' };

  const msg = await sendMessage({
    conversationId: parsed.data.conversationId,
    authorId: user.id,
    contenu: parsed.data.contenu,
  });

  revalidatePath(`/messages/${parsed.data.conversationId}`);
  revalidatePath('/messages');
  return { ok: true, data: { messageId: msg.id } };
}

const ensureSchema = z.object({ proId: z.string().uuid() });

/**
 * Ouvre (ou crée) la conversation entre le sportif courant et un pro donné.
 * Sert à démarrer un échange depuis la fiche pro.
 */
export async function ensureConversationWithProAction(
  input: z.infer<typeof ensureSchema>,
): Promise<ActionResult<{ conversationId: string }>> {
  const parsed = ensureSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'ID invalide' };

  const user = await requireUser().catch(() => null);
  if (!user) return { ok: false, error: 'Non connecté' };

  try {
    const conv = await getOrCreateConversation(parsed.data.proId, user.id);
    return { ok: true, data: { conversationId: conv.id } };
  } catch {
    return { ok: false, error: 'Impossible d’ouvrir la conversation' };
  }
}
