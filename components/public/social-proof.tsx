'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Calendar, Sparkles, Star, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

// TODO: brancher sur stats réelles quand disponibles
const STATS: Array<{ value: number; suffix: string; label: string; icon: LucideIcon }> = [
  { value: 200, suffix: '+', label: 'coachs vérifiés', icon: Users },
  { value: 10000, suffix: '+', label: 'séances réservées', icon: Calendar },
  { value: 92, suffix: '%', label: 'de matching réussi', icon: Sparkles },
  { value: 48, suffix: '/5', label: 'note moyenne', icon: Star },
];

export function SocialProof() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <section
      ref={ref}
      className="border-border/40 border-y px-4 py-14 md:py-20"
      aria-labelledby="proof-title"
    >
      <div className="mx-auto max-w-[1080px]">
        <h2
          id="proof-title"
          className="text-text-primary text-center text-2xl font-bold tracking-[-0.01em] md:text-3xl"
        >
          Ils font déjà confiance à <span className="text-accent-gold">Nakama</span>
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-8">
          {STATS.map((stat, i) => (
            <motion.li
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center"
            >
              <stat.icon size={20} className="text-accent-gold/80" />
              <div className="text-accent-gold mt-3 text-[34px] font-bold tracking-[-0.02em] tabular-nums md:text-[42px]">
                <CountUp target={stat.value} active={inView} />
                <span className="text-text-primary">
                  {stat.suffix === '/5' ? ' /5' : stat.suffix}
                </span>
              </div>
              <p className="text-text-secondary mt-1 text-[13px] md:text-sm">
                {stat.label}
              </p>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function CountUp({ target, active }: { target: number; active: boolean }) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active) return;
    const duration = 1200;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, target]);

  if (target === 48) {
    return <span>{(value / 10).toFixed(1)}</span>;
  }
  if (target >= 1000) {
    return <span>{value.toLocaleString('fr-FR')}</span>;
  }
  return <span>{value}</span>;
}
