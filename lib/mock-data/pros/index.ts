import type { Pro } from '@/types';
import { prosCoachs } from './coachs';
import { prosPrepPhysique } from './prep-physique';
import { prosPrepMental } from './prep-mental';
import { prosNutritionnistes } from './nutritionnistes';
import { prosEducateurs } from './educateurs';

// Concatène toutes les spécialités puis trie par id pour restituer l'ordre d'origine (pro-001 → pro-050).
// Portraits de démonstration : un par professionnel, numérotés dans ce même ordre.
export const pros: Pro[] = [
  ...prosCoachs,
  ...prosPrepPhysique,
  ...prosPrepMental,
  ...prosNutritionnistes,
  ...prosEducateurs,
]
  .sort((a, b) => a.id.localeCompare(b.id))
  .map((pro, i) => ({
    ...pro,
    photo: `/images/coachs/${String(i).padStart(2, '0')}.webp`,
  }));

export {
  prosCoachs,
  prosPrepPhysique,
  prosPrepMental,
  prosNutritionnistes,
  prosEducateurs,
};
