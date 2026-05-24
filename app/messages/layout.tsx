import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { countUnreadMessagesForUser } from '@/lib/queries/conversations';
import { MobileBottomNav } from '@/components/common/mobile-bottom-nav';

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

  if (isAuthConfigured()) {
    const user = await getCurrentUser();
    if (!user) redirect('/connexion');
    role = user.role;
    unreadCount = await countUnreadMessagesForUser(user.id).catch(() => 0);
  }

  return (
    <div className="bg-background flex min-h-screen flex-col">
      <main className="flex flex-1 flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </main>
      <MobileBottomNav role={role} unreadCount={unreadCount} />
    </div>
  );
}
