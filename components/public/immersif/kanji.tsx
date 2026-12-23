import { TRAITS } from './traits';

/** Le mot en deux signes, de gauche à droite ou de haut en bas comme au Japon. */
export function Kanji({
  className,
  vertical,
}: {
  className?: string;
  vertical?: boolean;
}) {
  return (
    <svg
      className={className}
      viewBox={vertical ? '-20 100 1000 1590' : '-20 100 2000 800'}
      fill="currentColor"
      aria-hidden="true"
    >
      <path d={TRAITS.naka} />
      <path d={TRAITS.ma} transform={vertical ? 'translate(0 800)' : 'translate(1000)'} />
    </svg>
  );
}
