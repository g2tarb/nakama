import { TrendingUp } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';

export default function SuiviPage() {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px] lg:max-w-[960px]">
      <header className="mb-6">
        <span className="nk-eyebrow">Progression</span>
        <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">Mon suivi</h1>
      </header>
      <EmptyState
        icon={<TrendingUp />}
        title="Pas encore de données"
        description="Ton suivi (poids, charge, ressentis) apparaîtra ici après quelques séances avec ton coach."
        cta={{ label: 'Trouver mon coach', href: '/accueil' }}
      />
    </div>
  );
}
