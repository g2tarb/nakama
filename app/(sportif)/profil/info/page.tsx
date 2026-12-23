import { redirect } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, User } from 'lucide-react';

import { getCurrentUser } from '@/lib/auth/session';
import { getSportifProfile } from '@/lib/queries/sportif';
import { SPORTS_DISPONIBLES } from '@/lib/constants';
import { PhotoUpload } from '@/components/common/photo-upload';
import { EmptyState } from '@/components/common/empty-state';

const NIVEAU_LABEL: Record<string, string> = {
  debutant: 'Débutant',
  intermediaire: 'Intermédiaire',
  avance: 'Avancé',
};

const FREQUENCE_LABEL: Record<string, string> = {
  '1x': '1 fois/sem',
  '2-3x': '2 à 3 fois/sem',
  '4+': '4+ fois/sem',
};

export default async function ProfilInfoPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/connexion');
  if (user.role !== 'sportif') redirect('/dashboard');

  const profile = await getSportifProfile(user.id);
  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px] lg:max-w-[960px]">
        <EmptyState
          icon={<User />}
          title="Profil incomplet"
          description="Termine ton onboarding pour personnaliser ton profil."
          cta={{ label: 'Compléter mon profil', href: '/inscription/sportif' }}
        />
      </div>
    );
  }

  const sportLabel = (value: string) =>
    SPORTS_DISPONIBLES.find((s) => s.value === value)?.label ?? value;

  return (
    <div className="mx-auto w-full max-w-[480px] px-4 py-6 md:max-w-[640px] lg:max-w-[960px]">
      <Link
        href="/profil"
        className="text-text-secondary hover:text-text-primary mb-5 inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={16} />
        Retour
      </Link>

      <header className="bg-card border-border/40 mb-6 flex items-center gap-4 rounded-xl border p-4">
        <PhotoUpload currentPhotoUrl={profile.photoUrl ?? null} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="text-text-primary text-[18px] font-semibold">
            {profile.prenom} {profile.nom}
          </h1>
          <p className="text-text-tertiary text-xs">
            {profile.age ? `${profile.age} ans · ` : ''}
            {profile.ville ?? ''}
          </p>
        </div>
      </header>

      <Section title="Sports pratiqués">
        {profile.sports && profile.sports.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {profile.sports.map((s) => (
              <span
                key={s}
                className="border-border/60 text-text-secondary inline-flex rounded-full border px-2.5 py-1 text-[12px]"
              >
                {sportLabel(s)}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-text-tertiary text-sm">Aucun sport renseigné</p>
        )}
      </Section>

      <Section title="Niveau & fréquence">
        <div className="grid grid-cols-2 gap-3">
          <Info label="Niveau" value={NIVEAU_LABEL[profile.niveau ?? ''] ?? '—'} />
          <Info
            label="Fréquence"
            value={
              profile.frequence
                ? (FREQUENCE_LABEL[profile.frequence] ?? profile.frequence)
                : '—'
            }
          />
        </div>
      </Section>

      <Section title="Objectifs">
        {profile.objectifs && profile.objectifs.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {profile.objectifs.map((o) => (
              <span
                key={o}
                className="bg-accent-gold-wash text-accent-gold inline-flex rounded-full px-2.5 py-1 text-[12px] capitalize"
              >
                {o.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-text-tertiary text-sm">Aucun objectif renseigné</p>
        )}
      </Section>

      <Section title="Vibe">
        <div className="grid grid-cols-3 gap-3 text-center">
          <Info label="Pédagogie" value={`${profile.vibePedagogie ?? '—'}/10`} />
          <Info label="Suivi" value={`${profile.vibeSuivi ?? '—'}/10`} />
          <Info label="Data" value={`${profile.vibeData ?? '—'}/10`} />
        </div>
      </Section>

      {profile.budgetMin && profile.budgetMax && (
        <Section title="Budget">
          <p className="text-text-primary text-sm">
            {profile.budgetMin}€ – {profile.budgetMax}€ / heure
          </p>
        </Section>
      )}

      <p className="text-text-tertiary mt-8 text-center text-xs">
        L&apos;édition des champs sera disponible prochainement.
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="text-accent-muted mb-2.5 text-[11px] font-semibold tracking-[0.08em] uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-card border-border/40 rounded-lg border p-3">
      <div className="text-text-tertiary text-[11px] tracking-wider uppercase">
        {label}
      </div>
      <div className="text-text-primary mt-1 text-sm font-medium">{value}</div>
    </div>
  );
}
