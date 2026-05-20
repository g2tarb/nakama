import { redirect } from 'next/navigation';
import type { Metadata } from 'next';

import { getCurrentUser } from '@/lib/auth/session';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function MessagesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const user = await getCurrentUser();
    if (!user) redirect('/connexion');
  }
  return <div className="bg-background min-h-screen">{children}</div>;
}
