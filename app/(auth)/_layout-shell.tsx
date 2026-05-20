'use client';

import { BackgroundVideo } from '@/components/public/background-video';

export function AuthLayoutShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="bg-background relative isolate flex min-h-screen flex-col items-center justify-center overflow-hidden">
      {/* Vidéo de fond avec voile sombre épais pour faire ressortir le formulaire */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <BackgroundVideo
          src="/videos/nakama-fond.mp4"
          overlay="linear-gradient(180deg, rgba(10,10,10,0.85) 0%, rgba(10,10,10,0.92) 50%, rgba(10,10,10,0.97) 100%)"
        />
      </div>
      {/* Renfort overlay statique (au cas où la vidéo ne charge pas) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            'linear-gradient(180deg, rgba(10,10,10,0.55) 0%, rgba(10,10,10,0.75) 100%)',
        }}
      />
      {children}
    </main>
  );
}
