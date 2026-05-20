import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { getProById } from '@/lib/queries/pros';
import { countUnreadMessagesForUser } from '@/lib/queries/conversations';

import { ProLayoutShell, type LayoutProInfo } from './_layout-shell';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function ProLayout({ children }: { children: React.ReactNode }) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return (
      <ProLayoutShell pro={null} unreadCount={0}>
        {children}
      </ProLayoutShell>
    );
  }

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role && user.role !== 'pro') redirect('/accueil');

  const [dbPro, unreadCount] = await Promise.all([
    getProById(user.id),
    countUnreadMessagesForUser(user.id).catch(() => 0),
  ]);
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
