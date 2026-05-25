'use client';

import { Star } from 'lucide-react';
import { motion } from 'framer-motion';

const NAKAMA_LETTERS = ['N', 'a', 'k', 'a', 'm', 'a'];

const ITEMS = [
  {
    name: 'Sofia M.',
    age: 28,
    activity: 'Course à pied · Lyon',
    rating: 5,
    quote:
      'J’avais essayé 3 coachs en salle, jamais le bon feeling. Là, en 6 questions sur ma façon de m’entraîner, on m’a proposé Camille — 94 % de compatibilité. Trois mois après, j’ai couru mon premier semi sans blessure.',
  },
  {
    name: 'Antoine L.',
    age: 35,
    activity: 'Musculation · Paris 11',
    rating: 5,
    quote:
      'Ce qui m’a convaincu : le matching évalue vraiment comment je fonctionne. J’ai besoin d’un cadre strict, pas d’un copain. Le coach proposé l’avait clairement dans son profil. Gain de temps énorme vs Instagram.',
  },
  {
    name: 'Léa C.',
    age: 41,
    activity: 'Yoga · Bordeaux',
    rating: 5,
    quote:
      'Reprendre le sport après mon accouchement, j’avais peur du jugement. Sur Nakama, la coach a vu mes contraintes santé dès la première séance — sans que j’aie à tout réexpliquer. Le suivi personnalisé fait la différence.',
  },
];

export function Testimonials() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-[1080px]">
        <div className="mb-14 text-center">
          <span className="nk-eyebrow">Témoignages</span>
          <h2 className="nk-h1 text-text-primary mt-3">
            Ils ont trouvé leur{' '}
            <span aria-label="Nakama" className="inline-flex align-baseline">
              {NAKAMA_LETTERS.map((l, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="nk-shine-letter inline-block"
                  style={{
                    fontSize: 'inherit',
                    fontWeight: 'inherit',
                    lineHeight: 'inherit',
                    letterSpacing: 'inherit',
                    animationDelay: `${i * 0.18}s`,
                  }}
                >
                  {l}
                </span>
              ))}
            </span>
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {ITEMS.map((t, i) => (
            <motion.article
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
                delay: i * 0.12,
              }}
              whileHover={{ y: -4 }}
              className="bg-card border-border/40 flex flex-col rounded-xl border p-6"
            >
              <div
                className="mb-4 flex items-center gap-0.5"
                aria-label={`${t.rating} sur 5 étoiles`}
              >
                {Array.from({ length: 5 }, (_, idx) => (
                  <Star
                    key={idx}
                    size={14}
                    className={
                      idx < t.rating ? 'fill-accent-gold text-accent-gold' : 'text-border'
                    }
                    strokeWidth={1.5}
                  />
                ))}
              </div>
              <p className="text-text-primary mb-5 flex-1 text-[15px] leading-relaxed">
                « {t.quote} »
              </p>
              <div className="border-border/30 flex items-center gap-2.5 border-t pt-4">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold"
                  style={{
                    background: 'linear-gradient(135deg,#262626,#131313)',
                    color: 'rgba(229,181,71,0.6)',
                  }}
                >
                  {t.name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')}
                </div>
                <div>
                  <div className="text-text-primary text-[13.5px] font-semibold">
                    {t.name}
                    <span className="text-text-tertiary ml-1 font-normal">
                      · {t.age} ans
                    </span>
                  </div>
                  <div className="text-text-tertiary text-xs">{t.activity}</div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
