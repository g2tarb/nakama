import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { getProById } from '@/lib/queries/pros';

import { ProLayoutShell, type LayoutProInfo } from './_layout-shell';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function ProLayout({ children }: { children: React.ReactNode }) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return <ProLayoutShell pro={null}>{children}</ProLayoutShell>;
  }

  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role && user.role !== 'pro') redirect('/accueil');

  const dbPro = await getProById(user.id);
  const pro: LayoutProInfo | null = dbPro
    ? {
        prenom: dbPro.prenom,
        nom: dbPro.nom,
        specialite: dbPro.specialite,
        photoUrl: dbPro.photoUrl,
      }
    : null;

  return <ProLayoutShell pro={pro}>{children}</ProLayoutShell>;
}
