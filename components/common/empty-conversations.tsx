'use client';

import { MessageCircle } from 'lucide-react';

import { EmptyState } from './empty-state';

/** Wrapper Client autour de EmptyState pour /messages (icône résolue côté client). */
export function EmptyConversations({ role }: { role: 'sportif' | 'pro' | null }) {
  return (
    <EmptyState
      icon={<MessageCircle />}
      title="Aucune conversation"
      description={
        role === 'pro'
          ? 'Tes échanges avec tes athlètes apparaîtront ici dès leur première réservation.'
          : 'Réserve avec un coach et la conversation s’ouvrira automatiquement.'
      }
      cta={
        role === 'sportif' ? { label: 'Trouver un coach', href: '/accueil' } : undefined
      }
    />
  );
}
