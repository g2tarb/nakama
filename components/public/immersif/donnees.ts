import type { Pro, Specialite } from '@/types';

import type { Position } from './reglages';

/** Centre de chaque commune des profils de démonstration, pour calculer une vraie distance. */
const COMMUNES: Record<string, Position> = {
  'Paris 1er': [48.862, 2.336],
  'Paris 2e': [48.868, 2.344],
  'Paris 3e': [48.863, 2.36],
  'Paris 4e': [48.855, 2.357],
  'Paris 5e': [48.844, 2.35],
  'Paris 6e': [48.849, 2.333],
  'Paris 7e': [48.856, 2.312],
  'Paris 8e': [48.873, 2.312],
  'Paris 9e': [48.877, 2.337],
  'Paris 10e': [48.876, 2.36],
  'Paris 11e': [48.859, 2.379],
  'Paris 12e': [48.84, 2.396],
  'Paris 13e': [48.829, 2.362],
  'Paris 14e': [48.83, 2.326],
  'Paris 15e': [48.84, 2.293],
  'Paris 16e': [48.86, 2.262],
  'Paris 18e': [48.892, 2.348],
  'Paris 19e': [48.887, 2.385],
  'Paris 20e': [48.863, 2.401],
  'Saint-Denis': [48.936, 2.357],
  Montreuil: [48.864, 2.443],
  Vincennes: [48.847, 2.439],
  Créteil: [48.791, 2.463],
  'Issy-les-Moulineaux': [48.824, 2.273],
  Versailles: [48.804, 2.13],
  Aubervilliers: [48.914, 2.383],
  Meudon: [48.812, 2.235],
  Pantin: [48.894, 2.409],
  Argenteuil: [48.947, 2.247],
  'Ivry-sur-Seine': [48.813, 2.385],
  Sartrouville: [48.938, 2.164],
  'Asnières-sur-Seine': [48.914, 2.286],
  Montrouge: [48.818, 2.32],
  'Fontenay-sous-Bois': [48.852, 2.477],
  'Saint-Germain-en-Laye': [48.898, 2.094],
  Bobigny: [48.909, 2.44],
  'Maisons-Laffitte': [48.947, 2.145],
  Colombes: [48.923, 2.252],
  'Boulogne-Billancourt': [48.835, 2.241],
  'Levallois-Perret': [48.893, 2.288],
  Nanterre: [48.892, 2.207],
  'Rueil-Malmaison': [48.876, 2.181],
  Clamart: [48.801, 2.263],
  'Vitry-sur-Seine': [48.787, 2.403],
  Suresnes: [48.871, 2.229],
  'Neuilly-sur-Seine': [48.885, 2.269],
  'Saint-Cloud': [48.846, 2.22],
  'Le Chesnay': [48.822, 2.122],
  'Nogent-sur-Marne': [48.838, 2.483],
};

const METIERS: Record<Specialite, string> = {
  coach_sportif: 'Coach sportif',
  educateur_sportif: 'Éducateur sportif',
  preparateur_physique: 'Préparation physique',
  preparateur_mental: 'Préparation mentale',
  nutritionniste: 'Nutrition',
};

export interface CoachAccueil {
  id: number;
  nom: string;
  prenom: string;
  initiales: string;
  photo: string;
  metier: string;
  sports: string[];
  ville: string;
  position: Position;
  annees: number;
  vibe: [number, number, number];
  niveaux: string[];
  formations: string[];
  prix: number;
  tags: string[];
  cartes: Array<{ nom: string; description: string; tarif: number; duree: number }>;
}

const enCasseDeTitre = (texte: string) =>
  texte
    .toLowerCase()
    .replace(
      /(^|[\s-])(\p{L})/gu,
      (_, avant: string, lettre: string) => avant + lettre.toUpperCase(),
    );

/** Ne garde que ce que l'accueil affiche. Un coach dont la commune est inconnue est écarté. */
export function coachsPourAccueil(pros: Pro[]): CoachAccueil[] {
  return pros.flatMap((pro, id) => {
    const position = COMMUNES[pro.ville];
    if (!position || pro.cartesServices.length === 0) return [];
    const nom = enCasseDeTitre(pro.nom);
    return [
      {
        id,
        nom: `${pro.prenom} ${nom}`,
        prenom: pro.prenom,
        initiales: `${pro.prenom.charAt(0)}${nom.charAt(0)}`,
        photo: pro.photo,
        metier: METIERS[pro.specialite],
        sports: pro.sports,
        ville: pro.ville,
        position,
        annees: pro.anneesExperience,
        vibe: [
          pro.vibe.pedagogieDiscipline,
          pro.vibe.suiviAutonomie,
          pro.vibe.dataRessenti,
        ],
        niveaux: pro.niveauEnseigne,
        formations: pro.formations,
        prix: Math.min(...pro.cartesServices.map((carte) => carte.tarifHeure)),
        tags: pro.cartesServices.flatMap((carte) => carte.tags),
        cartes: pro.cartesServices.map((carte) => ({
          nom: carte.nom.replace(/ & /g, ' et '),
          description: carte.description,
          tarif: carte.tarifHeure,
          duree: carte.dureeMinutes,
        })),
      },
    ];
  });
}
