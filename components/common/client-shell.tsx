'use client';

import dynamic from 'next/dynamic';

const SplashScreen = dynamic(
  () => import('./splash-screen').then((m) => m.SplashScreen),
  { ssr: false },
);

export function ClientShell() {
  return (
    <>
      <SplashScreen />
    </>
  );
}
