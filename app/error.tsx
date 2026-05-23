'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[error-boundary]', {
      message: error.message,
      stack: error.stack,
      digest: error.digest,
      route: typeof window !== 'undefined' ? window.location.pathname : 'unknown',
    });
  }, [error]);

  return (
    <div className="bg-background flex min-h-[calc(100vh-3.5rem)] flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-accent-gold mb-2 text-xs font-semibold tracking-[0.18em] uppercase">
        Erreur
      </p>
      <h1 className="text-text-primary mb-3 text-3xl font-bold tracking-[-0.02em]">
        Quelque chose s&apos;est mal passé
      </h1>
      <p className="text-text-secondary mb-8 max-w-md text-sm">
        Une erreur inattendue est survenue sur cette page. Tu peux réessayer ou revenir à
        l&apos;accueil.
      </p>
      <div className="flex gap-3">
        <button
          onClick={reset}
          className="bg-accent-gold text-background hover:bg-accent-gold-hover rounded-full px-6 py-3 text-sm font-medium transition-colors"
        >
          Réessayer
        </button>
        <Link
          href="/"
          className="border-border text-text-primary hover:bg-surface rounded-full border px-6 py-3 text-sm font-medium transition-colors"
        >
          Accueil
        </Link>
      </div>
    </div>
  );
}
