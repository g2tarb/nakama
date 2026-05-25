'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, CalendarCheck, ShieldCheck, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

import { formatPrice } from '@/lib/formatters';

import { BackgroundVideo, type VideoPhase } from './background-video';

const TITLE = 'Rejoins l’espace pro';
const TITLE_LETTERS = Array.from(TITLE);

const BENEFITS: Array<{ icon: LucideIcon; title: string; description: string }> = [
  {
    icon: Sparkles,
    title: 'Visibilité ciblée',
    description:
      'Profil mis en avant auprès des sportifs qui matchent vraiment ta méthode — pas de leads froids.',
  },
  {
    icon: CalendarCheck,
    title: 'Outils inclus',
    description:
      'Agenda, fiche athlète, suivi des progressions, messagerie — tout est intégré, zéro stack à monter.',
  },
  {
    icon: ShieldCheck,
    title: 'Revenus sécurisés',
    description:
      'Paiement en ligne avant la séance, encaissement automatique, annulation 24 h pour protéger ton chiffre.',
  },
];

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
        <p className="text-text-secondary mx-auto mb-10 max-w-[640px] text-base leading-relaxed">
          Une plateforme pensée pour les coachs qui veulent se concentrer sur leurs
          athlètes, pas sur leur tech. À partir de {formatPrice(29)} par mois.
        </p>

        <ul className="mx-auto mb-10 grid max-w-[1080px] gap-4 text-left md:grid-cols-3">
          {BENEFITS.map(({ icon: Icon, title, description }, i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{
                duration: 0.5,
                ease: [0.22, 1, 0.36, 1],
                delay: i * 0.1,
              }}
              className="bg-card/70 border-border/40 rounded-xl border p-5 backdrop-blur-sm"
            >
              <span
                aria-hidden="true"
                className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-[10px]"
                style={{ background: 'var(--color-accent-gold-wash)' }}
              >
                <Icon size={18} className="text-accent-gold" />
              </span>
              <h3 className="text-text-primary mb-1.5 text-[15px] font-semibold">
                {title}
              </h3>
              <p className="text-text-secondary text-[13.5px] leading-relaxed">
                {description}
              </p>
            </motion.li>
          ))}
        </ul>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/inscription/pro"
            className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-[10px] border border-transparent px-6 py-3 text-[15px] font-semibold transition-all hover:-translate-y-px active:translate-y-px"
          >
            Devenir coach Nakama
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
