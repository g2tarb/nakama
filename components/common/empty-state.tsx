'use client';

import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/**
 * EmptyState — état vide illustré pour les listes.
 * Icône large dans un anneau gradient or qui tourne, halo doré, animations spring.
 * `icon` est un élément (`<Bell />`) : une page serveur ne peut pas passer un composant.
 */
export function EmptyState({
  icon,
  title,
  description,
  cta,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  cta?: { label: string; onClick?: () => void; href?: string };
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center px-6 py-16 text-center',
        className,
      )}
    >
      {icon && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="relative mb-5"
        >
          <span
            aria-hidden="true"
            className="bg-accent-gold/15 absolute inset-0 -z-10 rounded-full blur-xl"
          />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
            className="flex h-20 w-20 items-center justify-center rounded-full"
            style={{
              background:
                'conic-gradient(from 0deg, rgba(229,181,71,0.45), rgba(229,181,71,0.05), rgba(229,181,71,0.45))',
              padding: 2,
            }}
          >
            <div className="bg-card text-accent-gold flex h-full w-full items-center justify-center rounded-full [&>svg]:size-[26px] [&>svg]:stroke-[1.7]">
              {icon}
            </div>
          </motion.div>
        </motion.div>
      )}

      <motion.h3
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="text-text-primary text-[15.5px] font-semibold"
      >
        {title}
      </motion.h3>
      {description && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="text-text-tertiary mt-1.5 max-w-[280px] text-[13px] leading-relaxed"
        >
          {description}
        </motion.p>
      )}
      {cta && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-5"
        >
          {cta.href ? (
            <a
              href={cta.href}
              className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all hover:-translate-y-px active:translate-y-px"
            >
              {cta.label}
            </a>
          ) : (
            <button
              type="button"
              onClick={cta.onClick}
              className="bg-primary text-primary-foreground hover:bg-accent-gold-hover inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold transition-all hover:-translate-y-px active:translate-y-px"
            >
              {cta.label}
            </button>
          )}
        </motion.div>
      )}
    </div>
  );
}
