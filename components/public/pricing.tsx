'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Check } from 'lucide-react';

import { cn } from '@/lib/utils';

type Plan = {
  name: string;
  price: number;
  highlight?: boolean;
  badge?: string;
  features: string[];
};

const PLANS: Plan[] = [
  {
    name: 'Standard',
    price: 29,
    features: [
      '1 carte de service',
      'Visibilité standard',
      'Agenda, clients et revenus inclus',
      'Support par email',
    ],
  },
  {
    name: 'Premium',
    price: 59,
    highlight: true,
    badge: 'Le plus populaire',
    features: [
      '3 cartes de service',
      'Visibilité boostée dans les résultats',
      'Outils premium (analytics avancées)',
      'Support prioritaire',
    ],
  },
  {
    name: 'Élite',
    price: 99,
    features: [
      'Cartes de service illimitées',
      'Visibilité maximum',
      'Outils élite + reporting personnalisé',
      'Support dédié 7j/7',
    ],
  },
];

export function Pricing() {
  return (
    <section className="px-4 py-16 md:py-24" aria-labelledby="pricing-title">
      <div className="mx-auto max-w-[1080px]">
        <h2
          id="pricing-title"
          className="text-text-primary text-center text-2xl font-bold tracking-[-0.01em] md:text-3xl"
        >
          Une <span className="text-accent-gold">formule simple</span>, sans surprise
        </h2>
        <p className="text-text-secondary mx-auto mt-3 max-w-[640px] text-center text-[15px]">
          Pas d&apos;engagement, pas de frais cachés. Tu choisis le pack qui colle à ton
          activité, tu peux changer quand tu veux.
        </p>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.4, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                'border-border/40 bg-card relative flex flex-col rounded-2xl border p-6 md:p-7',
                plan.highlight &&
                  'border-accent-gold/60 shadow-[0_8px_32px_rgba(229,181,71,0.12)] lg:scale-[1.02]',
              )}
            >
              {plan.badge && (
                <span className="bg-accent-gold text-background absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-[11px] font-semibold tracking-[0.04em]">
                  {plan.badge}
                </span>
              )}
              <h3 className="text-text-primary text-lg font-semibold">{plan.name}</h3>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-accent-gold text-[40px] font-bold tracking-[-0.02em] tabular-nums">
                  {plan.price}€
                </span>
                <span className="text-text-tertiary text-sm">/mois</span>
              </div>
              <ul className="mt-6 space-y-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <Check
                      size={14}
                      className={cn(
                        'mt-0.5 shrink-0',
                        plan.highlight ? 'text-accent-gold' : 'text-success',
                      )}
                    />
                    <span className="text-text-secondary text-[13.5px] leading-relaxed">
                      {f}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex-1" />
              <Link
                href="/connexion?role=pro"
                className={cn(
                  'mt-8 inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition-colors',
                  plan.highlight
                    ? 'bg-accent-gold text-background hover:bg-accent-gold-hover'
                    : 'border-border/60 hover:border-accent-gold hover:text-accent-gold text-text-primary border bg-transparent',
                )}
              >
                Choisir {plan.name}
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="text-text-tertiary mt-8 text-center text-xs">
          + 3,5% sur chaque séance réservée · paiement sécurisé Stripe
        </p>
      </div>
    </section>
  );
}
