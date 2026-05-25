'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  Dumbbell,
  Flower,
  Footprints,
  HandMetal,
  Medal,
  Search,
  SlidersHorizontal,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { BottomSheet } from '@/components/common/bottom-sheet';
import { ProCard } from '@/components/sportif/pro-card';
import { ProArticleCard } from '@/components/sportif/pro-article-card';
import { HeroSearchBar } from '@/components/sportif/hero-search-bar';
import { useMatchedPros } from '@/hooks/use-matching';
import { pros } from '@/lib/mock-data';
import { SPORTS_DISPONIBLES, SPECIALITES } from '@/lib/constants';
import { containerVariants, itemVariants } from '@/lib/animations';
import { formatPricePerHour } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { useAccueilStore, type AccueilTab } from '@/stores/accueil-store';
import type { Pro, Sport, Specialite, Format } from '@/types';

const SPORT_ICONS: Partial<Record<Sport, LucideIcon>> = {
  fitness: Dumbbell,
  running: Footprints,
  yoga: Flower,
  musculation: Dumbbell,
  boxe: Swords,
  crossfit: Zap,
  natation: HandMetal,
  football: CircleDot,
  tennis: Medal,
};

const pseudoDistance = (id: string) => {
  const n = parseInt(id.replace(/\D/g, '').slice(-3) || '0', 10);
  return Math.round(((n % 80) / 10 + 0.5) * 10) / 10;
};

const pseudoScore = (id: string) => {
  const n = parseInt(id.replace(/\D/g, '').slice(-2) || '0', 10);
  return 75 + (n % 20);
};

const STEPS: Array<{ icon: LucideIcon; label: string; description: string }> = [
  { icon: Search, label: 'Trouve', description: 'Le coach qui matche tes envies' },
  { icon: Calendar, label: 'Réserve', description: 'Une séance en quelques clics' },
  {
    icon: CheckCircle2,
    label: 'Progresse',
    description: 'Suivi & feedback à chaque RDV',
  },
];

export type AccueilNextSeance = {
  proId: string;
  proPrenom: string;
  proNom: string;
  proSpecialite: string;
  dateISO: string;
  dureeMinutes: number;
  statut: 'en_attente' | 'confirmee' | 'annulee' | 'terminee';
};

interface AccueilSportifPageProps {
  prenom: string;
  initialPros: Pro[];
  featuredPros: Pro[];
  nextSeance: AccueilNextSeance | null;
  scoreMap: Record<string, number>;
  initialSport: string;
  initialVille: string;
}

export default function AccueilSportifPage({
  prenom,
  initialPros,
  featuredPros,
  nextSeance,
  scoreMap,
  initialSport,
  initialVille,
}: AccueilSportifPageProps) {
  const searchParams = useSearchParams();
  const urlSport = (searchParams?.get('sport') ?? initialSport) as Sport | '';
  const urlVille = searchParams?.get('ville') ?? initialVille;
  const hasActiveFilters = Boolean(urlSport || urlVille);

  return (
    <div className="pb-8">
      <HeroSearchBar prenom={prenom} />

      {hasActiveFilters ? (
        <ResultsSection
          initialPros={initialPros}
          scoreMap={scoreMap}
          initialSport={(urlSport as Sport | '') || ''}
          initialVille={urlVille}
        />
      ) : (
        <CurationSection featuredPros={featuredPros} nextSeance={nextSeance} />
      )}
    </div>
  );
}

function CurationSection({
  featuredPros,
  nextSeance,
}: {
  featuredPros: Pro[];
  nextSeance: AccueilNextSeance | null;
}) {
  const router = useRouter();
  const tab = useAccueilStore((s) => s.tab);
  const setTab = useAccueilStore((s) => s.setTab);

  // Fallback sur les mocks uniquement si la DB ne renvoie rien (démo offline)
  const sourcePros = featuredPros.length > 0 ? featuredPros : pros;

  const prosProximite = useMemo(
    () => [...sourcePros].sort((a, b) => a.rayonKm - b.rayonKm).slice(0, 8),
    [sourcePros],
  );

  const suggestionsList = useMemo(
    () =>
      sourcePros.slice(0, 8).map((pro) => ({
        pro,
        score: pseudoScore(pro.id),
      })),
    [sourcePros],
  );

  return (
    <div className="mx-auto max-w-[480px] md:max-w-[640px] lg:max-w-[960px]">
      {nextSeance && (
        <NextSessionCard
          date={parseISO(nextSeance.dateISO)}
          duration={nextSeance.dureeMinutes}
          status={nextSeance.statut}
          proName={`${nextSeance.proPrenom} ${nextSeance.proNom}`}
          proInitials={`${nextSeance.proPrenom[0] ?? ''}${nextSeance.proNom[0] ?? ''}`}
          proSpec={nextSeance.proSpecialite}
          onClick={() => router.push('/rdv')}
        />
      )}

      <section className="mt-10 md:hidden">
        <div className="mb-4 px-4">
          <ToggleTabs tab={tab} onChange={setTab} />
        </div>
        <div className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
          {tab === 'suggestions'
            ? suggestionsList.map(({ pro, score }) => (
                <div key={pro.id} className="snap-start">
                  <ProCard
                    pro={pro}
                    compatibilityScore={score}
                    onClick={() => router.push(`/pros/${pro.id}`)}
                  />
                </div>
              ))
            : prosProximite.map((pro) => (
                <div key={pro.id} className="snap-start">
                  <ProCard
                    pro={pro}
                    distance={pseudoDistance(pro.id)}
                    onClick={() => router.push(`/pros/${pro.id}`)}
                  />
                </div>
              ))}
        </div>
      </section>

      <motion.section
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-40px' }}
        className="mt-10 hidden md:block"
      >
        <SectionHeading>Matchés pour toi</SectionHeading>
        <div className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
          {suggestionsList.map(({ pro, score }) => (
            <motion.div key={pro.id} variants={itemVariants} className="snap-start">
              <ProCard
                pro={pro}
                compatibilityScore={score}
                onClick={() => router.push(`/pros/${pro.id}`)}
              />
            </motion.div>
          ))}
        </div>
      </motion.section>

      <section className="mt-16 hidden md:block">
        <SectionHeading>À proximité</SectionHeading>
        <div className="scrollbar-hide flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2">
          {prosProximite.map((pro) => (
            <div key={pro.id} className="snap-start">
              <ProCard
                pro={pro}
                distance={pseudoDistance(pro.id)}
                onClick={() => router.push(`/pros/${pro.id}`)}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 px-4">
        <h2 className="nk-h3 text-text-primary mb-4">Comment ça marche</h2>
        <ol className="grid grid-cols-3 gap-3">
          {STEPS.map(({ icon: Icon, label, description }, i) => (
            <li
              key={label}
              className="border-border/40 bg-card flex flex-col items-center gap-2 rounded-xl border px-3 py-4 text-center"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-full"
                style={{ background: 'var(--color-accent-gold-wash)' }}
              >
                <Icon size={16} className="text-accent-gold" />
              </span>
              <div className="text-text-primary text-sm font-semibold">
                {i + 1}. {label}
              </div>
              <div className="text-text-tertiary text-[11px] leading-snug">
                {description}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-10 px-4">
        <h2 className="nk-h3 text-text-primary mb-4">Découvre par sport</h2>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-4">
          {SPORTS_DISPONIBLES.filter((s) => s.value !== 'autre').map(
            ({ value, label }) => {
              const Icon = SPORT_ICONS[value] ?? Sparkles;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => router.push(`/accueil?sport=${value}`)}
                  className={cn(
                    'border-border/40 bg-card flex h-24 flex-col items-center justify-center gap-2 rounded-xl border text-[13px] font-medium transition-all',
                    'hover:border-accent-muted hover:bg-surface-elevated active:translate-y-px',
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors"
                    style={{ background: 'var(--color-accent-gold-wash)' }}
                  >
                    <Icon size={18} className="text-accent-gold" />
                  </span>
                  <span className="text-text-secondary">{label}</span>
                </button>
              );
            },
          )}
        </div>
      </section>
    </div>
  );
}

interface ResultsSectionProps {
  initialPros: Pro[];
  scoreMap: Record<string, number>;
  initialSport: Sport | '';
  initialVille: string;
}

function ResultsSection({
  initialPros,
  scoreMap,
  initialSport,
  initialVille,
}: ResultsSectionProps) {
  const router = useRouter();
  const matchedProsMock = useMatchedPros();
  const useDbScores = Object.keys(scoreMap).length > 0;

  const [showFilters, setShowFilters] = useState(false);
  const [selectedSports, setSelectedSports] = useState<Sport[]>(
    initialSport ? [initialSport] : [],
  );
  const [selectedSpecialites, setSelectedSpecialites] = useState<Specialite[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<Format[]>([]);
  const [tarifMax, setTarifMax] = useState(150);

  // Sync l'état local quand l'URL change (pill cliquée dans Hero, lien
  // populaire, etc.) : useState ne reprend pas le initialSport au remount.
  useEffect(() => {
    setSelectedSports(initialSport ? [initialSport] : []);
  }, [initialSport]);

  function toggle<T>(arr: T[], item: T): T[] {
    return arr.includes(item) ? arr.filter((i) => i !== item) : [...arr, item];
  }

  const filteredPros = useMemo(() => {
    let result = [...initialPros];

    if (selectedSports.length > 0) {
      result = result.filter((p) => p.sports.some((s) => selectedSports.includes(s)));
    }
    if (selectedSpecialites.length > 0) {
      result = result.filter((p) => selectedSpecialites.includes(p.specialite));
    }
    if (selectedFormats.length > 0) {
      result = result.filter((p) => p.formats.some((f) => selectedFormats.includes(f)));
    }
    result = result.filter((p) => p.tarifMin <= tarifMax);

    const effectiveScores = useDbScores
      ? scoreMap
      : Object.fromEntries(matchedProsMock.map((m) => [m.proId, m.scoreTotal]));
    if (Object.keys(effectiveScores).length > 0) {
      result.sort((a, b) => (effectiveScores[b.id] ?? 0) - (effectiveScores[a.id] ?? 0));
    }
    return result;
  }, [
    initialPros,
    selectedSports,
    selectedSpecialites,
    selectedFormats,
    tarifMax,
    matchedProsMock,
    scoreMap,
    useDbScores,
  ]);

  const matchScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    if (useDbScores) {
      for (const [id, score] of Object.entries(scoreMap)) map.set(id, score);
    } else {
      for (const m of matchedProsMock) map.set(m.proId, m.scoreTotal);
    }
    return map;
  }, [useDbScores, scoreMap, matchedProsMock]);

  function resetAll() {
    setSelectedSports([]);
    setSelectedSpecialites([]);
    setSelectedFormats([]);
    setTarifMax(150);
    router.push('/accueil');
  }

  return (
    <div className="mx-auto max-w-[1080px] px-4 pt-6 md:pt-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-accent-gold text-lg font-bold md:text-xl">
            {initialVille ? `Pros à ${initialVille}` : 'Résultats'}
          </h2>
          <p className="text-text-secondary mt-0.5 text-sm">
            {filteredPros.length} professionnel{filteredPros.length > 1 ? 's' : ''} trouvé
            {filteredPros.length > 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilters(true)}
            className="gap-2"
          >
            <SlidersHorizontal size={16} />
            Filtres
          </Button>
          <Button variant="ghost" size="sm" onClick={resetAll} className="text-xs">
            Effacer
          </Button>
        </div>
      </div>

      <BottomSheet
        open={showFilters}
        onClose={() => setShowFilters(false)}
        title="Filtres"
      >
        <div className="flex flex-col gap-6">
          <div>
            <p className="nk-label text-accent-muted mb-3">Spécialité</p>
            <div className="flex flex-wrap gap-2">
              {SPECIALITES.map(({ value, label }) => (
                <PillToggle
                  key={value}
                  label={label}
                  selected={selectedSpecialites.includes(value)}
                  onClick={() =>
                    setSelectedSpecialites(toggle(selectedSpecialites, value))
                  }
                />
              ))}
            </div>
          </div>

          <div>
            <p className="nk-label text-accent-muted mb-3">Sport</p>
            <div className="flex flex-wrap gap-2">
              {SPORTS_DISPONIBLES.map(({ value, label }) => (
                <PillToggle
                  key={value}
                  label={label}
                  selected={selectedSports.includes(value)}
                  onClick={() => setSelectedSports(toggle(selectedSports, value))}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="nk-label text-accent-muted mb-3">Format</p>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { value: 'presentiel', label: 'Présentiel' },
                  { value: 'distanciel', label: 'Distanciel' },
                  { value: 'hybride', label: 'Hybride' },
                ] as const
              ).map(({ value, label }) => (
                <PillToggle
                  key={value}
                  label={label}
                  selected={selectedFormats.includes(value)}
                  onClick={() => setSelectedFormats(toggle(selectedFormats, value))}
                />
              ))}
            </div>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between">
              <p className="nk-label text-accent-muted">Tarif maximum</p>
              <span className="text-accent-gold text-[14px] font-bold tabular-nums">
                {formatPricePerHour(tarifMax)}
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={150}
              value={tarifMax}
              onChange={(e) => setTarifMax(Number(e.target.value))}
              className="vibe-slider w-full"
            />
          </div>

          <div className="border-border/40 -mx-5 mt-2 -mb-1 flex gap-3 border-t px-5 pt-4">
            <button
              type="button"
              onClick={() => {
                setSelectedSports([]);
                setSelectedSpecialites([]);
                setSelectedFormats([]);
                setTarifMax(150);
              }}
              className="border-border/60 text-text-secondary hover:text-text-primary nk-tap flex-1 rounded-xl border py-3 text-[13.5px] font-medium"
            >
              Réinitialiser
            </button>
            <Button
              size="lg"
              onClick={() => setShowFilters(false)}
              className="h-12 flex-1"
            >
              Voir {filteredPros.length} pro{filteredPros.length > 1 ? 's' : ''}
            </Button>
          </div>
        </div>
      </BottomSheet>

      {filteredPros.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <p className="text-text-secondary text-lg font-semibold">Aucun résultat</p>
          <p className="text-text-tertiary mt-1 text-sm">
            Essaie d&apos;élargir tes filtres
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          <ResultsCarousel label="Top compatibles">
            {filteredPros.slice(0, 12).map((pro) => {
              const score = matchScoreMap.get(pro.id);
              return (
                <ProArticleCard
                  key={pro.id}
                  pro={pro}
                  {...(score != null ? { compatibilityScore: score } : {})}
                  onClick={() => router.push(`/pros/${pro.id}`)}
                />
              );
            })}
          </ResultsCarousel>

          {filteredPros.length > 12 && (
            <ResultsCarousel label="À découvrir aussi">
              {filteredPros.slice(12).map((pro) => {
                const score = matchScoreMap.get(pro.id);
                return (
                  <ProArticleCard
                    key={pro.id}
                    pro={pro}
                    {...(score != null ? { compatibilityScore: score } : {})}
                    onClick={() => router.push(`/pros/${pro.id}`)}
                  />
                );
              })}
            </ResultsCarousel>
          )}
        </div>
      )}
    </div>
  );
}

function ResultsCarousel({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-3 flex items-baseline justify-between px-1">
        <h3 className="nk-h3 text-text-primary">{label}</h3>
        <span className="text-text-tertiary hidden text-[11px] sm:inline">
          ← glisse →
        </span>
      </div>
      <div className="scrollbar-hide -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3">
        {children}
      </div>
    </section>
  );
}

function PillToggle({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-xs font-medium transition-all',
        selected
          ? 'border-accent-gold bg-accent-gold text-background'
          : 'border-border text-text-secondary hover:border-text-tertiary',
      )}
    >
      {label}
    </button>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <motion.h2 variants={itemVariants} className="nk-h3 text-text-primary mb-4 px-4">
      {children}
    </motion.h2>
  );
}

const TABS: Array<{ value: AccueilTab; label: string }> = [
  { value: 'suggestions', label: 'Suggestions' },
  { value: 'proximite', label: 'À proximité' },
];

function ToggleTabs({
  tab,
  onChange,
}: {
  tab: AccueilTab;
  onChange: (next: AccueilTab) => void;
}) {
  return (
    <div className="border-border/40 flex items-center gap-6 border-b">
      {TABS.map(({ value, label }) => {
        const active = tab === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            aria-pressed={active}
            className={cn(
              'relative pt-1 pb-2.5 text-sm font-semibold transition-colors',
              active ? 'text-accent-gold' : 'text-text-secondary hover:text-text-primary',
            )}
          >
            {label}
            {active && (
              <motion.span
                layoutId="accueil-toggle-indicator"
                aria-hidden="true"
                className="bg-accent-gold absolute right-0 -bottom-px left-0 h-[2px] rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

type NextSessionCardProps = {
  date: Date;
  duration: number;
  status: 'confirmee' | 'en_attente' | 'annulee' | 'terminee';
  proName: string;
  proInitials: string;
  proSpec: string;
  onClick: () => void;
};

function NextSessionCard({
  date,
  duration,
  status,
  proName,
  proInitials,
  proSpec,
  onClick,
}: NextSessionCardProps) {
  const eyebrow = format(date, 'EEE d MMM', { locale: fr }).toUpperCase();
  const time = format(date, 'HH:mm', { locale: fr });
  const endTime = format(new Date(date.getTime() + duration * 60_000), 'HH:mm', {
    locale: fr,
  });

  const statusPill =
    status === 'confirmee'
      ? { label: 'Confirmé', cls: 'bg-accent-gold/15 text-accent-gold' }
      : { label: 'En attente', cls: 'bg-warning/15 text-warning' };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="mt-6 px-4"
    >
      <div className="text-text-tertiary mb-2 px-1 text-[11px] font-semibold tracking-[0.08em] uppercase">
        Prochaine séance
      </div>
      <button
        type="button"
        onClick={onClick}
        className="bg-card border-border/40 hover:bg-surface-elevated group flex w-full flex-col gap-3 rounded-xl border p-5 text-left transition-all active:translate-y-px"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-accent-gold text-xs font-semibold tracking-[0.04em] uppercase">
              {eyebrow}
            </div>
            <div className="text-text-primary mt-1 text-[20px] font-semibold tabular-nums">
              {time} – {endTime}
            </div>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium',
              statusPill.cls,
            )}
          >
            {statusPill.label}
          </span>
        </div>
        <div className="border-border/40 flex items-center gap-3 border-t pt-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold"
            style={{
              background: 'linear-gradient(135deg,#262626,#131313)',
              color: 'rgba(229,181,71,0.6)',
            }}
          >
            {proInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-text-primary truncate text-sm font-medium">
              {proName}
            </div>
            <div className="text-text-tertiary text-xs">{proSpec}</div>
          </div>
          <ChevronRight
            size={18}
            className="text-text-tertiary group-hover:text-accent-gold transition-colors"
          />
        </div>
      </button>
    </motion.section>
  );
}
