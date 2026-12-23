import { Heart } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';

export default function FavorisPage() {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px] lg:max-w-[960px]">
      <header className="mb-6">
        <span className="nk-eyebrow">Tes coups de cœur</span>
        <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">Mes favoris</h1>
      </header>
      <EmptyState
        icon={<Heart />}
        title="Aucun favori"
        description="Ajoute des coachs à tes favoris depuis leur fiche pour les retrouver facilement."
        cta={{ label: 'Découvrir les coachs', href: '/accueil' }}
      />
    </div>
  );
}
