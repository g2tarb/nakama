'use client';

import { BackgroundVideo } from '@/components/public/background-video';

export function AuthLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-background relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Vidéo de fond avec voile standard (même que les autres sections) */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <BackgroundVideo src="/videos/nakama-fond.mp4" />
      </div>
      {children}
    </main>
  );
}
