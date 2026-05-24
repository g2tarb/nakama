import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { countUnreadMessagesForUser } from '@/lib/queries/conversations';
import { getProById } from '@/lib/queries/pros';

import { SportifLayoutShell } from '@/app/(sportif)/_layout-shell';
import { ProLayoutShell, type LayoutProInfo } from '@/app/(pro)/_layout-shell';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!isAuthConfigured()) {
    return <SportifLayoutShell unreadCount={0}>{children}</SportifLayoutShell>;
  }

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');

  const unreadCount = await countUnreadMessagesForUser(user.id).catch(() => 0);

  if (user.role === 'pro') {
    const dbPro = await getProById(user.id);
    const pro: LayoutProInfo | null = dbPro
      ? {
          prenom: dbPro.prenom,
          nom: dbPro.nom,
          specialite: dbPro.specialite,
          photoUrl: dbPro.photoUrl,
        }
      : null;
    return (
      <ProLayoutShell pro={pro} unreadCount={unreadCount}>
        {children}
      </ProLayoutShell>
    );
  }

  return <SportifLayoutShell unreadCount={unreadCount}>{children}</SportifLayoutShell>;
}
