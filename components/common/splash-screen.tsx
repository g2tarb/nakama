'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

const LETTERS = ['N', 'A', 'K', 'A', 'M', 'A'];
const TOTAL_DURATION_MS = 3000;
const STORAGE_KEY = 'nakama_splash_seen';

export function SplashScreen() {
  // L'accueil a sa propre entrée en scène : pas de splash par-dessus.
  const surAccueil = usePathname() === '/';
  // SSR-safe : on suppose visible jusqu'à ce que le client confirme le contraire
  const [visible, setVisible] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Affiche uniquement à la 1ère entrée par session (pas au refresh ni navigation interne)
    const alreadySeen =
      typeof window !== 'undefined' && sessionStorage.getItem(STORAGE_KEY) === '1';
    if (surAccueil) sessionStorage.setItem(STORAGE_KEY, '1');
    if (alreadySeen || surAccueil) {
      setVisible(false);
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, '1');
    const t = setTimeout(() => setVisible(false), TOTAL_DURATION_MS);
    return () => clearTimeout(t);
  }, [surAccueil]);

  // Évite le flash hydratation : on rend le splash en SSR mais transparent jusqu'au mount
  return (
    <AnimatePresence>
      {visible && !surAccueil && (
        <motion.div
          key="splash"
          initial={{ opacity: mounted ? 1 : 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center"
          style={{
            background:
              'radial-gradient(ellipse at center, #1a1a1a 0%, #0a0a0a 70%, #000 100%)',
          }}
          aria-hidden="true"
        >
          {/* Mot NAKAMA avec lettres qui sautent une par une */}
          <div className="flex items-baseline">
            {LETTERS.map((letter, i) => (
              <motion.span
                key={i}
                initial={{ y: 80, opacity: 0, scale: 0.6 }}
                animate={{
                  y: [80, 0, -28, 0, -14, 0],
                  opacity: [0, 1, 1, 1, 1, 1],
                  scale: [0.6, 1, 1.08, 1, 1.04, 1],
                }}
                transition={{
                  duration: 1.4,
                  delay: 0.15 + i * 0.09,
                  times: [0, 0.25, 0.45, 0.65, 0.85, 1],
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="nk-shine-letter text-5xl font-bold tracking-[0.04em] md:text-6xl"
                style={{
                  display: 'inline-block',
                  animationDelay: `${i * 0.15}s`,
                  transformOrigin: 'center bottom',
                }}
              >
                {letter}
              </motion.span>
            ))}
          </div>

          {/* Tagline + spinner */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="mt-8 flex flex-col items-center gap-4"
          >
            <p className="text-text-tertiary text-[11px] tracking-[0.32em] uppercase">
              Trouve ton coach
            </p>
            <div className="flex gap-1.5">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="bg-accent-gold/70 h-1.5 w-1.5 rounded-full"
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{
                    duration: 1.1,
                    repeat: Infinity,
                    delay: i * 0.18,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
