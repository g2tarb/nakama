'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

import { formatPrice } from '@/lib/formatters';

import { BackgroundVideo, type VideoPhase } from './background-video';

const TITLE = 'Rejoins l’espace pro';
const TITLE_LETTERS = Array.from(TITLE);

export function CrossCtaPro() {
  const [riseKey, setRiseKey] = useState(0);

  const handlePhaseChange = useCallback((phase: VideoPhase, cycleKey: number) => {
    if (phase === 'pausing') setRiseKey(cycleKey);
  }, []);

  return (
    <section
      id="pros"
      className="relative isolate overflow-hidden px-4 py-20"
      style={{ background: 'var(--color-bg-overlay)' }}
    >
      <BackgroundVideo src="/videos/nakama-fond.mp4" onPhaseChange={handlePhaseChange} />

      <div className="relative mx-auto max-w-[880px] text-center">
        <span className="nk-eyebrow">Tu accompagnes des sportifs ?</span>
        {/* H2 dont chaque lettre se lève à chaque cycle vidéo (re-key force replay) */}
        <h2
          key={riseKey}
          aria-label={TITLE}
          className="nk-h1 text-accent-gold mt-3 mb-4 flex flex-wrap justify-center"
        >
          {TITLE_LETTERS.map((letter, i) => (
            <motion.span
              key={i}
              aria-hidden="true"
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: i * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                fontSize: 'inherit',
                fontWeight: 'inherit',
                lineHeight: 'inherit',
                letterSpacing: 'inherit',
                display: letter === ' ' ? 'inline' : 'inline-block',
                whiteSpace: 'pre',
                transformOrigin: 'center bottom',
              }}
            >
              {letter}
            </motion.span>
          ))}
        </h2>
        <p className="text-text-secondary mx-auto mb-8 max-w-[640px] text-base leading-relaxed">
          Profil mis en avant, agenda intégré, paiement sécurisé, fiche athlète unifiée. À
          partir de {formatPrice(29)} par mois.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/inscription/pro"
            className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-[10px] border border-transparent px-6 py-3 text-[15px] font-semibold transition-all hover:-translate-y-px active:translate-y-px"
          >
            Créer mon profil pro
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/pro/abonnement"
            className="text-text-primary hover:bg-accent-gold-wash inline-flex items-center gap-2 rounded-[10px] border px-6 py-3 text-[15px] font-medium transition-colors"
            style={{ borderColor: 'var(--color-accent-muted)' }}
          >
            Voir les formules
          </Link>
        </div>
      </div>
    </section>
  );
}
