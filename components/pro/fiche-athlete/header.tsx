import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, CalendarPlus, History, MessageCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

const FALLBACK_PHOTO =
  'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=400&fit=crop&q=80';

export type FicheAthleteHeaderProps = {
  sportifId: string;
  prenom: string;
  nom: string;
  photoUrl: string | null;
  age: number | null;
  ville: string | null;
  sportPrincipal: string | null;
  clientDepuisISO: string | null;
  nbSeances: number;
};

export function FicheAthleteHeader({
  sportifId,
  prenom,
  nom,
  photoUrl,
  age,
  ville,
  sportPrincipal,
  clientDepuisISO,
  nbSeances,
}: FicheAthleteHeaderProps) {
  const clientDepuis = clientDepuisISO
    ? format(parseISO(clientDepuisISO), 'MMMM yyyy', { locale: fr })
    : null;

  return (
    <div className="mb-6">
      <Link
        href="/clients"
        className="text-text-secondary hover:text-text-primary mb-5 inline-flex items-center gap-2 text-sm"
      >
        <ArrowLeft size={16} />
        Retour aux clients
      </Link>

      <header className="bg-card border-border/40 flex flex-col gap-5 rounded-xl border p-5 lg:flex-row lg:items-center lg:gap-6">
        <div className="flex items-center gap-4">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full lg:h-20 lg:w-20">
            <Image
              src={photoUrl ?? FALLBACK_PHOTO}
              alt={prenom}
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-text-primary text-[20px] font-semibold tracking-[-0.01em] lg:text-2xl">
              {prenom} {nom}
            </h1>
            <p className="text-text-tertiary mt-1 text-xs lg:text-sm">
              {age ? `${age} ans` : ''}
              {age && (ville || sportPrincipal) ? ' · ' : ''}
              {sportPrincipal ?? ''}
              {sportPrincipal && ville ? ' · ' : ''}
              {ville ?? ''}
            </p>
            <p className="text-text-tertiary mt-0.5 text-xs">
              {clientDepuis ? `Client depuis ${clientDepuis} · ` : ''}
              {nbSeances} séance{nbSeances > 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 lg:ml-auto lg:flex-nowrap">
          <Link
            href={`/messages?sportifId=${sportifId}`}
            className="border-border/60 hover:border-accent-muted hover:bg-card text-text-secondary hover:text-text-primary inline-flex items-center gap-2 rounded-lg border bg-transparent px-3 py-2 text-sm font-medium transition-colors"
          >
            <MessageCircle size={14} />
            Contacter
          </Link>
          <Link
            href={`/agenda?sportifId=${sportifId}`}
            className="border-border/60 hover:border-accent-muted hover:bg-card text-text-secondary hover:text-text-primary inline-flex items-center gap-2 rounded-lg border bg-transparent px-3 py-2 text-sm font-medium transition-colors"
          >
            <CalendarPlus size={14} />
            Planifier
          </Link>
          <Link
            href={`/agenda?sportifId=${sportifId}&view=historique`}
            className="border-border/60 hover:border-accent-muted hover:bg-card text-text-secondary hover:text-text-primary inline-flex items-center gap-2 rounded-lg border bg-transparent px-3 py-2 text-sm font-medium transition-colors"
          >
            <History size={14} />
            Historique complet
          </Link>
        </div>
      </header>
    </div>
  );
}
