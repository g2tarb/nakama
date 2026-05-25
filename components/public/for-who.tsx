import Link from 'next/link';
import { Check } from 'lucide-react';

export function ForWho() {
  return (
    <section className="px-4 py-16 md:py-24" aria-labelledby="for-who-title">
      <div className="mx-auto max-w-[1080px]">
        <h2
          id="for-who-title"
          className="text-text-primary text-center text-2xl font-bold tracking-[-0.01em] md:text-3xl"
        >
          Une plateforme, <span className="text-accent-gold">deux promesses</span>
        </h2>
        <p className="text-text-secondary mx-auto mt-3 max-w-[640px] text-center text-[15px]">
          Que tu cherches le coach qui te ressemble, ou que tu sois pro et que tu veuilles
          piloter ton activité, Nakama est conçu pour toi.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2 md:gap-8">
          <Column
            title="Pour les sportifs"
            subtitle="Trouve enfin le coach qui te ressemble"
            bullets={[
              'Matching personnalisé selon ta personnalité et tes objectifs',
              'Coachs vérifiés, diplômés et notés par la communauté',
              'Réservation et paiement sécurisés en quelques clics',
              'Suivi de ta progression à chaque séance',
            ]}
            ctaLabel="Trouver mon coach"
            ctaHref="/connexion?role=sportif"
          />
          <Column
            title="Pour les coachs"
            subtitle="Développe ton activité, garde le contrôle"
            bullets={[
              'Visibilité auprès de sportifs vraiment motivés',
              'Outils de gestion inclus (agenda, clients, revenus)',
              'Tu fixes tes tarifs, tu gardes 96.5% du prix de chaque séance',
              'Aucun engagement, résilie quand tu veux',
            ]}
            ctaLabel="Devenir coach Nakama"
            ctaHref="/connexion?role=pro"
          />
        </div>
      </div>
    </section>
  );
}

function Column({
  title,
  subtitle,
  bullets,
  ctaLabel,
  ctaHref,
}: {
  title: string;
  subtitle: string;
  bullets: string[];
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="bg-card border-border/40 flex flex-col rounded-2xl border p-6 md:p-8">
      <span className="nk-eyebrow text-accent-muted">{title}</span>
      <h3 className="text-text-primary mt-2 text-xl font-semibold tracking-[-0.01em] md:text-2xl">
        {subtitle}
      </h3>
      <ul className="mt-6 space-y-3">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-3">
            <span className="bg-accent-gold/15 mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full">
              <Check size={12} className="text-accent-gold" />
            </span>
            <span className="text-text-secondary text-sm leading-relaxed">{b}</span>
          </li>
        ))}
      </ul>
      <div className="flex-1" />
      <Link
        href={ctaHref}
        className="bg-accent-gold text-background hover:bg-accent-gold-hover mt-8 inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
