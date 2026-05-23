'use client';

import { usePathname } from 'next/navigation';

import { BackgroundVideo } from '@/components/public/background-video';

export function AuthLayoutShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // /connexion gère son propre background (bulles flottantes) — pas de vidéo derrière
  const showVideo = pathname !== '/connexion';

  return (
    <main className="bg-background relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {showVideo && (
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <BackgroundVideo src="/videos/nakama-fond.mp4" />
        </div>
      )}
      {children}
    </main>
  );
}
