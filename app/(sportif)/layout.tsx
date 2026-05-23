import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getCurrentUser, isAuthConfigured } from '@/lib/auth/session';
import { countUnreadMessagesForUser } from '@/lib/queries/conversations';
import { SportifLayoutShell } from './_layout-shell';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function SportifLayout({ children }: { children: React.ReactNode }) {
  // Si Supabase non complètement configuré (un seul env var public manquant
  // suffisait à faire crasher clientConfig()), on bypass le guard pour que la
  // démo mock continue de tourner.
  if (!isAuthConfigured()) {
    return <SportifLayoutShell unreadCount={0}>{children}</SportifLayoutShell>;
  }

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role && user.role !== 'sportif') redirect('/dashboard');

  const unreadCount = await countUnreadMessagesForUser(user.id).catch(() => 0);

  return <SportifLayoutShell unreadCount={unreadCount}>{children}</SportifLayoutShell>;
}
