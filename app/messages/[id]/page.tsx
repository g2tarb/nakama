import { redirect } from 'next/navigation';
import { and, eq, or } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { listMessages, markMessagesAsRead } from '@/lib/queries/conversations';
import { db } from '@/lib/db/client';
import { conversations, proProfiles, sportifProfiles } from '@/lib/db/schema';

import { ConversationClient, type ConversationPartner } from './_conversation-client';

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');

  // Vérifie l'accès et récupère la conversation
  const [conv] = await db
    .select()
    .from(conversations)
    .where(
      and(
        eq(conversations.id, id),
        or(eq(conversations.proId, user.id), eq(conversations.sportifId, user.id)),
      ),
    )
    .limit(1);

  if (!conv) {
    return (
      <div className="flex flex-col items-center py-20">
        <p className="text-text-secondary">Conversation introuvable</p>
      </div>
    );
  }

  const isPro = user.id === conv.proId;
  const partnerId = isPro ? conv.sportifId : conv.proId;

  const [partnerRow] = isPro
    ? await db
        .select({
          id: sportifProfiles.id,
          prenom: sportifProfiles.prenom,
          nom: sportifProfiles.nom,
          photoUrl: sportifProfiles.photoUrl,
        })
        .from(sportifProfiles)
        .where(eq(sportifProfiles.id, partnerId))
        .limit(1)
    : await db
        .select({
          id: proProfiles.id,
          prenom: proProfiles.prenom,
          nom: proProfiles.nom,
          photoUrl: proProfiles.photoUrl,
        })
        .from(proProfiles)
        .where(eq(proProfiles.id, partnerId))
        .limit(1);

  const partner: ConversationPartner | null = partnerRow ?? null;

  const dbMessages = await listMessages(id);

  // Marque comme lus les messages reçus dans cette conversation.
  // Note : on n'appelle plus `revalidatePath('/', 'layout')` ici car Next 15.5
  // interdit son usage en dehors d'un Server Action ou Route Handler et le
  // throw dans le render faisait crasher la page (error boundary). Le badge
  // unread se mettra à jour à la prochaine navigation naturelle vers /accueil
  // ou /dashboard (TTL Router Cache + revalidation `force-dynamic` du layout).
  await markMessagesAsRead(id, user.id).catch(() => null);
  const initialMessages = dbMessages.map((m) => ({
    id: m.id,
    contenu: m.contenu,
    authorId: m.authorId,
    createdAtISO: m.createdAt.toISOString(),
  }));

  return (
    <ConversationClient
      conversationId={id}
      currentUserId={user.id}
      role={user.role}
      partner={partner}
      initialMessages={initialMessages}
    />
  );
}
