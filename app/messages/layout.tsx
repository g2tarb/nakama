import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { countUnreadMessagesForUser } from '@/lib/queries/conversations';
import { getProById } from '@/lib/queries/pros';
import { cn } from '@/lib/utils';
import { MobileBottomNav } from '@/components/common/mobile-bottom-nav';
import { SportifDesktopHeader } from '@/components/sportif/sportif-desktop-header';
import { ProDesktopNav, type LayoutProInfo } from '@/components/pro/pro-desktop-nav';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let role: 'sportif' | 'pro' | null = null;
  let unreadCount = 0;
  let pro: LayoutProInfo | null = null;

  if (isAuthConfigured()) {
    const user = await getCurrentUser();
    if (!user) redirect('/connexion');
    role = user.role;
    unreadCount = await countUnreadMessagesForUser(user.id).catch(() => 0);

    if (user.role === 'pro') {
      const dbPro = await getProById(user.id);
      pro = dbPro
        ? {
            prenom: dbPro.prenom,
            nom: dbPro.nom,
            specialite: dbPro.specialite,
            photoUrl: dbPro.photoUrl,
          }
        : null;
    }
  }

  return (
    <div
      className={cn(
        'bg-background flex min-h-screen flex-col',
        role === 'pro' && 'lg:pl-60',
      )}
    >
      {role === 'sportif' && <SportifDesktopHeader unreadCount={unreadCount} />}
      {role === 'pro' && <ProDesktopNav pro={pro} unreadCount={unreadCount} />}
      <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </main>
      <MobileBottomNav role={role} unreadCount={unreadCount} />
    </div>
  );
}
