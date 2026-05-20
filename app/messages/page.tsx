import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';

import { getCurrentUser } from '@/lib/auth/session';
import { listConversationsForUser } from '@/lib/queries/conversations';
import { db } from '@/lib/db/client';
import { proProfiles, sportifProfiles, messages as messagesTable } from '@/lib/db/schema';
import { formatRelative } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/components/common/empty-state';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export default async function MessagesListPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');

  const convs = await listConversationsForUser(user.id);
  if (convs.length === 0) {
    return (
      <Shell role={user.role}>
        <EmptyState
          icon={MessageCircle}
          title="Aucune conversation"
          description={
            user.role === 'pro'
              ? 'Tes échanges avec tes athlètes apparaîtront ici dès leur première réservation.'
              : 'Réserve avec un coach et la conversation s’ouvrira automatiquement.'
          }
          cta={
            user.role === 'sportif'
              ? { label: 'Trouver un coach', href: '/recherche' }
              : undefined
          }
        />
      </Shell>
    );
  }

  const proIds = Array.from(new Set(convs.map((c) => c.proId)));
  const sportifIds = Array.from(new Set(convs.map((c) => c.sportifId)));

  const [pros, sportifs, lastMsgs] = await Promise.all([
    proIds.length
      ? db
          .select({
            id: proProfiles.id,
            prenom: proProfiles.prenom,
            nom: proProfiles.nom,
            photoUrl: proProfiles.photoUrl,
          })
          .from(proProfiles)
          .where(inArray(proProfiles.id, proIds))
      : Promise.resolve(
          [] as {
            id: string;
            prenom: string;
            nom: string;
            photoUrl: string | null;
          }[],
        ),
    sportifIds.length
      ? db
          .select({
            id: sportifProfiles.id,
            prenom: sportifProfiles.prenom,
            nom: sportifProfiles.nom,
            photoUrl: sportifProfiles.photoUrl,
          })
          .from(sportifProfiles)
          .where(inArray(sportifProfiles.id, sportifIds))
      : Promise.resolve(
          [] as {
            id: string;
            prenom: string;
            nom: string;
            photoUrl: string | null;
          }[],
        ),
    // Récupère le dernier message de chaque conversation (sous-requête simple : 1 req par conv).
    Promise.all(
      convs.map((c) =>
        db
          .select({
            id: messagesTable.id,
            contenu: messagesTable.contenu,
            createdAt: messagesTable.createdAt,
            authorId: messagesTable.authorId,
          })
          .from(messagesTable)
          .where(eq(messagesTable.conversationId, c.id))
          .orderBy(desc(messagesTable.createdAt))
          .limit(1)
          .then((rows) => ({ convId: c.id, msg: rows[0] ?? null })),
      ),
    ),
  ]);

  const proMap = new Map(pros.map((p) => [p.id, p]));
  const sportifMap = new Map(sportifs.map((s) => [s.id, s]));
  const lastMsgMap = new Map(lastMsgs.map((x) => [x.convId, x.msg]));

  return (
    <Shell role={user.role}>
      <ul className="flex flex-col">
        {convs.map((conv, index) => {
          // L'interlocuteur dépend du rôle du user courant
          const isPro = user.role === 'pro';
          const partnerId = isPro ? conv.sportifId : conv.proId;
          const partner = isPro ? sportifMap.get(partnerId) : proMap.get(partnerId);
          const lastMsg = lastMsgMap.get(conv.id);

          return (
            <li
              key={conv.id}
              className={cn('border-border/40', index !== convs.length - 1 && 'border-b')}
            >
              <Link
                href={`/messages/${conv.id}`}
                className="hover:bg-card group flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                  <Image
                    src={partner?.photoUrl ?? FALLBACK_PHOTO}
                    alt={partner?.prenom ?? '?'}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-text-primary truncate text-[14.5px] font-medium">
                      {partner ? `${partner.prenom} ${partner.nom}` : 'Inconnu'}
                    </p>
                    {lastMsg && (
                      <span className="text-text-tertiary shrink-0 text-[11px]">
                        {formatRelative(lastMsg.createdAt.toISOString())}
                      </span>
                    )}
                  </div>
                  <p className="text-text-tertiary mt-0.5 truncate text-[13px]">
                    {lastMsg
                      ? lastMsg.contenu.slice(0, 60) +
                        (lastMsg.contenu.length > 60 ? '…' : '')
                      : 'Démarre la conversation…'}
                  </p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </Shell>
  );
}

function Shell({
  role,
  children,
}: {
  role: 'sportif' | 'pro' | null;
  children: React.ReactNode;
}) {
  const backHref = role === 'pro' ? '/dashboard' : '/accueil';
  return (
    <div className="mx-auto max-w-[480px] px-4 pt-4 pb-8 md:max-w-[640px]">
      <div className="mb-4 flex items-center gap-3">
        <Link
          href={backHref}
          aria-label="Retour"
          className="text-text-secondary hover:text-text-primary hover:bg-card -ml-1 flex h-9 w-9 items-center justify-center rounded-full transition-colors active:translate-y-px"
        >
          <ArrowLeft size={18} />
        </Link>
        <h1 className="nk-h1 text-text-primary tracking-[-0.02em]">Messages</h1>
      </div>
      {children}
    </div>
  );
}
