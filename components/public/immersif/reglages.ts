/** Options proposées dans la phrase de l'accueil. Les tags d'objectif sont ceux de lib/matching.ts. */
export const OBJECTIFS: Record<string, [string, string[]]> = {
  prise_masse: ['prendre de la masse', ['prise_masse', 'musculation', 'nutrition']],
  perte_poids: ['perdre du poids', ['perte_poids', 'cardio', 'nutrition']],
  preparation_competition: [
    'préparer une compétition',
    ['competition', 'performance', 'intensif'],
  ],
  bien_etre: ['me sentir mieux', ['bien_etre', 'souplesse', 'relaxation']],
  post_blessure: [
    'reprendre après une blessure',
    ['reeducation', 'mobilite', 'renforcement'],
  ],
};

export const SPORTS: Record<string, string> = {
  musculation: 'musculation',
  crossfit: 'CrossFit',
  fitness: 'fitness',
  running: 'running',
  boxe: 'boxe',
  yoga: 'yoga',
  natation: 'natation',
  football: 'football',
  tennis: 'tennis',
  autre: 'triathlon',
};

export type Position = [latitude: number, longitude: number];

export const LIEUX: Record<string, Position> = {
  'Paris 11e': [48.859, 2.379],
  'Paris 16e': [48.86, 2.262],
  Boulogne: [48.835, 2.241],
  Montreuil: [48.864, 2.443],
  'Saint-Denis': [48.936, 2.357],
  Versailles: [48.804, 2.13],
};

export const BUDGETS: Record<number, string> = {
  40: '40 €/h',
  55: '55 €/h',
  70: '70 €/h',
  90: '90 €/h',
};

export const DEPART = {
  obj: 'prise_masse',
  spo: 'musculation',
  lieu: 'Paris 11e',
  bud: 70,
} as const;
