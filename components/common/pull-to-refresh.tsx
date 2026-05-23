'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Loader2 } from 'lucide-react';

import { useHaptic } from '@/hooks/use-haptic';

/**
 * PullToRefresh — geste natif iOS/Android sur les listes.
 * Tire vers le bas en haut de la page → spinner doré → router.refresh().
 *
 * Usage :
 *   <PullToRefresh>
 *     <ListeQuelconque />
 *   </PullToRefresh>
 */

const PULL_THRESHOLD = 80; // px à tirer pour déclencher
const MAX_PULL = 140;

export function PullToRefresh({
  children,
  onRefresh,
}: {
  children: React.ReactNode;
  onRefresh?: () => Promise<void> | void;
}) {
  const router = useRouter();
  const haptic = useHaptic();
  const startY = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const hapticArmed = useRef(false);

  useEffect(() => {
    function isAtTop() {
      return (document.scrollingElement?.scrollTop ?? 0) <= 0;
    }

    function onTouchStart(e: TouchEvent) {
      if (!isAtTop() || refreshing) return;
      startY.current = e.touches[0]?.clientY ?? null;
      hapticArmed.current = true;
    }

    function onTouchMove(e: TouchEvent) {
      if (startY.current === null || refreshing) return;
      const y = e.touches[0]?.clientY ?? startY.current;
      const delta = y - startY.current;
      if (delta <= 0) {
        setPull(0);
        return;
      }
      // Résistance progressive
      const next = Math.min(MAX_PULL, delta * 0.5);
      setPull(next);
      if (next >= PULL_THRESHOLD && hapticArmed.current) {
        haptic('light');
        hapticArmed.current = false;
      }
    }

    async function onTouchEnd() {
      if (startY.current === null) return;
      const triggered = pull >= PULL_THRESHOLD;
      startY.current = null;
      if (triggered && !refreshing) {
        setRefreshing(true);
        setPull(60);
        try {
          if (onRefresh) await onRefresh();
          else router.refresh();
        } finally {
          setTimeout(() => {
            setRefreshing(false);
            setPull(0);
          }, 600);
        }
      } else {
        setPull(0);
      }
    }

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [pull, refreshing, router, onRefresh, haptic]);

  const progress = Math.min(1, pull / PULL_THRESHOLD);

  return (
    <div className="relative">
      {/* Indicateur de tirage en haut */}
      <motion.div
        style={{ height: pull }}
        animate={{ height: pull }}
        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
        className="pointer-events-none flex items-center justify-center overflow-hidden"
      >
        {(pull > 0 || refreshing) && (
          <motion.span
            animate={{
              rotate: refreshing ? 360 : progress * 270,
              scale: 0.6 + progress * 0.6,
              opacity: progress,
            }}
            transition={
              refreshing
                ? { repeat: Infinity, duration: 0.9, ease: 'linear' }
                : { type: 'spring', stiffness: 300, damping: 20 }
            }
            className="text-accent-gold flex h-9 w-9 items-center justify-center"
          >
            <Loader2 size={20} strokeWidth={2.5} />
          </motion.span>
        )}
      </motion.div>
      {children}
    </div>
  );
}
