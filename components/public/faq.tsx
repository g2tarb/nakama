'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils';

const ITEMS: Array<{ q: string; a: string }> = [
  {
    q: 'Combien ça coûte pour un sportif ?',
    a: "Nakama est gratuit pour les sportifs. Tu paies uniquement les séances avec ton coach, au tarif qu'il fixe.",
  },
  {
    q: 'Comment fonctionne le matching ?',
    a: 'On croise tes objectifs, ton niveau, ta zone géographique et surtout ta personnalité avec les profils des coachs. Tu obtiens un score de compatibilité pour chacun, basé sur 3 piliers : logistique, performance, psychologie.',
  },
  {
    q: 'Les coachs sont-ils vérifiés ?',
    a: "Oui. Chaque coach valide son identité, ses diplômes et ses certifications avant d'apparaître sur Nakama. Tu peux consulter ses qualifications directement sur sa fiche.",
  },
  {
    q: 'Que se passe-t-il si une séance se passe mal ?',
    a: "Tu peux annuler jusqu'à 24h avant sans frais. Si la séance n'a pas répondu à tes attentes, contacte-nous, on intervient.",
  },
  {
    q: 'Combien gagne un coach sur chaque séance ?',
    a: 'Le coach garde 96,5% du tarif de la séance. Les frais Nakama sont 3,5% + 0,50€ par transaction, prélevés automatiquement.',
  },
  {
    q: 'Puis-je résilier à tout moment ?',
    a: "Oui, sans engagement ni frais. Tu gardes l'accès jusqu'à la fin du mois en cours.",
  },
  {
    q: 'Les paiements sont-ils sécurisés ?',
    a: 'Les paiements sont traités par Stripe, leader mondial du paiement en ligne. Nakama ne stocke aucune donnée bancaire.',
  },
  {
    q: 'Disponible partout en France ?',
    a: "Oui, Nakama couvre toute la France métropolitaine. Les coachs sont géolocalisés selon leur zone d'intervention.",
  },
];

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      className="border-border/40 border-t px-4 py-16 md:py-24"
      aria-labelledby="faq-title"
    >
      <div className="mx-auto max-w-[760px]">
        <h2
          id="faq-title"
          className="text-text-primary text-center text-2xl font-bold tracking-[-0.01em] md:text-3xl"
        >
          Questions <span className="text-accent-gold">fréquentes</span>
        </h2>
        <p className="text-text-secondary mt-3 text-center text-[15px]">
          Tout ce qu&apos;on nous demande le plus souvent, regroupé ici.
        </p>

        <ul className="mt-10 space-y-2">
          {ITEMS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <li
                key={item.q}
                className={cn(
                  'border-border/40 bg-card overflow-hidden rounded-xl border transition-colors',
                  isOpen && 'border-accent-gold/40',
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="hover:text-accent-gold flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors"
                >
                  <span className="text-text-primary text-[15px] font-medium">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={18}
                    className={cn(
                      'text-text-tertiary shrink-0 transition-transform',
                      isOpen && 'text-accent-gold rotate-180',
                    )}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="text-text-secondary px-5 pb-5 text-sm leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
