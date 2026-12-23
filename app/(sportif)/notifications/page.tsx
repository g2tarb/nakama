import { Bell } from 'lucide-react';

import { EmptyState } from '@/components/common/empty-state';

export const dynamic = 'force-dynamic';

export default function NotificationsPage() {
  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px] lg:max-w-[960px]">
      <header className="mb-6">
        <span className="nk-eyebrow">Centre de notifications</span>
        <h1 className="nk-h1 text-text-primary mt-1.5 tracking-[-0.02em]">
          Notifications
        </h1>
      </header>
      <EmptyState
        icon={<Bell />}
        title="Tout est calme"
        description="Tu seras notifié ici à chaque confirmation, rappel ou message important."
      />
    </div>
  );
}
