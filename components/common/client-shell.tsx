'use client';

import dynamic from 'next/dynamic';

const ModeSwitcher = dynamic(
  () => import('./mode-switcher').then((m) => m.ModeSwitcher),
  { ssr: false },
);

const SplashScreen = dynamic(
  () => import('./splash-screen').then((m) => m.SplashScreen),
  { ssr: false },
);

export function ClientShell() {
  return (
    <>
      <SplashScreen />
      <ModeSwitcher />
    </>
  );
}
