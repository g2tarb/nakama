'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ENDINGS = [
  'te fera progresser',
  'te comprend vraiment',
  'te pousse à fond',
  't’écoute sans juger',
  'te respecte',
  'te suit dans la durée',
  'te motive chaque séance',
  'te remet en mouvement',
  'te ressemble',
];

// Spacer invisible : réserve la hauteur du plus long ending (même quand il wrappe)
const LONGEST_ENDING = ENDINGS.reduce(
  (longest, current) => (current.length > longest.length ? current : longest),
  '',
);

const ROTATION_INTERVAL_MS = 2800;
const NAKAMA_LETTERS = ['N', 'a', 'k', 'a', 'm', 'a'];

interface Props {
  /** Quand true, le mot Nakama brille lettre par lettre (déclenché pendant la pause vidéo) */
  shine?: boolean;
  /** Clé qui change à chaque cycle pour relancer l'animation shine */
  shineKey?: number;
}

export function RotatingHeadline({ shine = false, shineKey = 0 }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % ENDINGS.length);
    }, ROTATION_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  return (
    <motion.h1
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.08 }}
      className="nk-display text-text-primary mt-6 text-center"
    >
      <span className="block">
        Trouve le <NakamaWord shineKey={shineKey} shine={shine} /> qui
      </span>
      {/* Ending sur sa propre ligne, centré sous "qui". Spacer invisible avec
          le ending le plus long pour figer la hauteur, ending visible en absolute :
          aucun reflow quand l'ending change même s'il wrappe sur 2 lignes en mobile. */}
      <span className="relative mt-1 block leading-[1.1]">
        <span aria-hidden="true" className="invisible block px-2 break-words">
          {LONGEST_ENDING}
        </span>
        <span className="absolute inset-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={ENDINGS[index]}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="block px-2 break-words"
            >
              {ENDINGS[index]}
            </motion.span>
          </AnimatePresence>
        </span>
      </span>
    </motion.h1>
  );
}

/**
 * Mot "Nakama" stable au repos, animé lettre par lettre quand shine=true.
 * Chaque lettre dans un span inline-block avec transform-origin center bottom :
 * le scale ne pousse pas les voisines (transform = paint-only).
 */
export function NakamaWord({ shine, shineKey }: { shine: boolean; shineKey: number }) {
  return (
    <span
      key={`nakama-${shineKey}`}
      className="relative inline-flex align-baseline"
      aria-label="Nakama"
    >
      {NAKAMA_LETTERS.map((letter, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          initial={shine ? { scale: 0.6, opacity: 0.3 } : false}
          animate={
            shine
              ? {
                  scale: [0.6, 1.18, 1],
                  opacity: [0.3, 1, 1],
                }
              : {}
          }
          transition={{
            duration: 0.7,
            delay: shine ? i * 0.13 : 0,
            ease: [0.22, 1, 0.36, 1],
            times: [0, 0.5, 1],
          }}
          style={{
            fontSize: 'inherit',
            fontWeight: 'inherit',
            lineHeight: 'inherit',
            letterSpacing: 'inherit',
            transformOrigin: 'center bottom',
          }}
          className={
            shine ? 'nk-shine-letter inline-block' : 'text-accent-gold inline-block'
          }
        >
          {letter}
        </motion.span>
      ))}
    </span>
  );
}
