import { Fragment, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Archivo } from 'next/font/google';

import { pros } from '@/lib/mock-data';

import { coachsPourAccueil } from './donnees';
import { Kanji } from './kanji';
import { Lanceur } from './lanceur';
import { BUDGETS, DEPART, LIEUX, OBJECTIFS, SPORTS } from './reglages';

import './immersif.css';

const archivo = Archivo({
  variable: '--font-archivo',
  subsets: ['latin'],
  axes: ['wdth'],
  display: 'swap',
});

const VIDEO = '/videos/nakama-fond-or.mp4';
const AFFICHE = '/videos/nakama-fond-or.webp';

const OPTIONS: Record<keyof typeof DEPART, Array<[valeur: string, libelle: string]>> = {
  obj: Object.entries(OBJECTIFS).map(([cle, [libelle]]) => [cle, libelle]),
  spo: Object.entries(SPORTS),
  lieu: Object.keys(LIEUX).map((ville) => [ville, ville]),
  bud: Object.entries(BUDGETS),
};

/** Les trois axes de lib/matching.ts, dits avec les mots de tous les jours. */
const AXES = [
  { nom: 'Son style', gauche: 'À l’écoute', droite: 'Exigeant', depart: 6 },
  {
    nom: 'Son suivi',
    gauche: 'Tous les jours',
    droite: 'Une fois par semaine',
    depart: 6,
  },
  { nom: 'Sa méthode', gauche: 'Avec des chiffres', droite: 'Au ressenti', depart: 4 },
];

const PILIERS = [
  { cle: 'log', titre: 'Côté pratique' },
  { cle: 'perf', titre: 'Ton objectif' },
  { cle: 'psy', titre: 'Vos caractères' },
];

const ETAPES = [
  {
    photo: 'dis',
    titre: 'Dis-nous comment tu fonctionnes',
    texte: 'Trois curseurs à glisser. Pas de questionnaire interminable.',
  },
  {
    photo: 'decouvre',
    titre: 'Découvre tes Nakamas',
    texte: 'On te montre les coachs qui te ressemblent, avec leur prix et leur distance.',
  },
  {
    photo: 'reserve',
    titre: 'Réserve ta première séance',
    texte: 'Tu choisis un créneau. Tu peux annuler sans frais jusqu’à 24\u00a0h avant.',
  },
];

const AVANTAGES_PRO = [
  {
    titre: 'Des sportifs qui te cherchent',
    texte: 'Ton profil est montré à ceux qui veulent ta façon de coacher.',
  },
  {
    titre: 'Tes outils au même endroit',
    texte: 'Agenda, fiches athlètes, suivi des progrès et messagerie.',
  },
  {
    titre: 'Tes séances payées d’avance',
    texte: 'Le sportif paie en ligne avant de venir. Tu gardes 96,5 % du prix.',
  },
];

const ENTRAIDE = [
  {
    photo: 'releve',
    alt: 'Un coach tend la main à une sportive assise au sol et la relève',
    titre: 'Il te relève',
    texte: 'Un jour sans, ça arrive. Il adapte la séance et tu repars.',
  },
  {
    photo: 'compte',
    alt: 'Une coach allongée face à son sportif en gainage compte avec lui',
    titre: 'Il compte avec toi',
    texte: 'Il voit chaque progrès, même ceux que tu ne vois pas.',
  },
  {
    photo: 'court',
    alt: 'Une femme aux cheveux blancs et son coach courent côte à côte au lever du jour',
    titre: 'Il court à ton rythme',
    texte: 'À 20 ans ou à 62 ans, c’est lui qui règle son pas sur le tien.',
  },
];

/** Deux rangées de visages, coachs et sportifs mélangés. */
const visages = pros.map((pro) => pro.photo);
const RANGEES = [
  [...visages.slice(0, 9), '/images/sportifs/chloe.webp', ...visages.slice(9, 18)],
  [
    ...visages.slice(18, 24),
    '/images/sportifs/sophie.webp',
    ...visages.slice(24, 32),
    '/images/sportifs/mehdi.webp',
    ...visages.slice(32, 36),
  ],
];

function Choix({ id, cle, nom }: { id: string; cle: keyof typeof DEPART; nom: string }) {
  return (
    <select id={id} data-k={cle} aria-label={nom} defaultValue={DEPART[cle]}>
      {OPTIONS[cle].map(([valeur, libelle]) => (
        <option key={valeur} value={valeur}>
          {libelle}
        </option>
      ))}
    </select>
  );
}

/** Un texte découpé en lettres, pour les faire bouger une par une sans couper les mots. */
function Lettres({ mot }: { mot: string }) {
  let rang = 0;
  return mot.split(' ').map((bloc, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span className="bloc">
        {[...bloc].map((lettre) => {
          const n = rang++;
          return (
            <span key={n} className="l" style={{ '--i': n } as CSSProperties}>
              {lettre}
            </span>
          );
        })}
      </span>
    </Fragment>
  ));
}

/**
 * Accueil immersif. Le HTML est rendu par le serveur ; `Lanceur` y branche ensuite
 * le moteur (réglages, classement) et le terrain 3D, chargé à part.
 */
export function AccueilImmersif() {
  return (
    <Lanceur coachs={coachsPourAccueil(pros)} className={archivo.variable}>
      <a className="saut" href="#matchs">
        Aller à la liste des coachs
      </a>
      <div className="entree" id="entree" aria-hidden="true">
        <Kanji className="sceau" />
        <p>
          <Lettres mot="NAKAMA" />
        </p>
      </div>

      <header className="tete">
        <a href="#reglages" className="logo" aria-label="Nakama, retour en haut">
          <Image
            src="/logos/nakama-blanc.svg"
            alt=""
            width={78}
            height={78}
            className="l1"
            priority
          />
          <Image
            src="/logos/nakama-noir.svg"
            alt=""
            width={78}
            height={78}
            className="l2"
          />
        </a>
        <nav aria-label="Navigation principale">
          <a href="#esprit" className="large tard">
            L’esprit
          </a>
          <a href="#etapes" className="large">
            Comment ça marche
          </a>
          <a href="#matchs" className="large">
            Les coachs
          </a>
          <a href="#tarif" className="large">
            Prix
          </a>
          <div className="monde" role="group" aria-label="Qui es-tu ?">
            <button type="button" id="m-sport" aria-pressed="true">
              <span className="long">Je cherche un coach</span>
              <span className="court">Sportif</span>
            </button>
            <button type="button" id="m-coach" aria-pressed="false">
              <span className="long">Je suis coach</span>
              <span className="court">Coach</span>
            </button>
            <i aria-hidden="true"></i>
          </div>
          <Link href="/connexion" className="cx">
            Connexion
          </Link>
        </nav>
      </header>

      <canvas id="terrain" aria-hidden="true"></canvas>
      <div className="etiquettes" aria-hidden="true">
        <span className="etq toi" id="etq-toi">
          Toi
        </span>
        <span className="etq lui" id="etq-lui" data-top="prenom"></span>
      </div>

      <main>
        <section id="reglages" className="accueil">
          <div className="fixe">
            <div className="titre">
              <h1>
                <span className="vh">Trouve le Nakama qui te fera progresser</span>
                <span aria-hidden="true">
                  Trouve le{' '}
                  <span className="nk" id="nk">
                    <Lettres mot="Nakama" />
                    <Kanji />
                  </span>{' '}
                  qui
                </span>
                <span className="fin" aria-hidden="true">
                  <span className="vue" id="vue">
                    te fera progresser
                  </span>
                </span>
              </h1>
              <p>
                Nakama veut dire «&nbsp;compagnon&nbsp;» en japonais. Glisse les trois
                points blancs, on trouve le tien.
              </p>
            </div>

            <div className="meilleur">
              <span className="visage" data-visage="" aria-hidden="true"></span>
              <p className="lab">Ton meilleur coach</p>
              <strong data-top="nom"></strong>
              <p className="pct">
                <span className="od grand" data-od="tot" data-suf={'\u00a0%'}></span>
                <span>
                  compatible
                  <br />
                  avec toi
                </span>
              </p>
              <span className="quoi" data-top="quoi"></span>
              <button type="button" className="bt or" data-resa="0">
                Voir ses créneaux
              </button>
            </div>

            <div className="zone" id="zone">
              {AXES.map((axe, i) => (
                <div key={axe.nom} className="voie" data-i={i}>
                  <span className="g">
                    <small>{axe.nom}</small>
                    <b>{axe.gauche}</b>
                  </span>
                  <span className="d">
                    <b>{axe.droite}</b>
                  </span>
                  <input
                    type="range"
                    id={`v${i}`}
                    min={1}
                    max={10}
                    defaultValue={axe.depart}
                    data-v={i}
                    aria-label={`${axe.nom} : de « ${axe.gauche} » à « ${axe.droite} »`}
                  />
                </div>
              ))}
            </div>

            <div className="phrase">
              <span>Je veux</span>
              <Choix id="obj" cle="obj" nom="Objectif" />
              <span>en</span>
              <Choix id="spo" cle="spo" nom="Sport" />
              <span>vers</span>
              <Choix id="lieu" cle="lieu" nom="Ville" />
              <span>jusqu’à</span>
              <Choix id="bud" cle="bud" nom="Budget par heure" />
            </div>
            <a className="suite" href="#traversee">
              Descends pour rencontrer tes trois coachs
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4v16M5 13l7 7 7-7" />
              </svg>
            </a>
          </div>
        </section>

        <section id="traversee" aria-label="Tes trois meilleurs coachs">
          {[2, 1, 0].map((rang) => (
            <article key={rang} className="coach" data-rang={rang}>
              <div className="txt"></div>
            </article>
          ))}
        </section>

        <section id="score">
          <div className="fixe">
            <h2>
              Pourquoi <span data-top="pct"></span>&nbsp;?
            </h2>
            <p className="intro">
              On compare <span data-top="prenom"></span> à toi sur 100 points. Un bloc
              doré, un point commun. Un bloc gris, une différence.
            </p>
            <div className="piliers">
              {PILIERS.map(({ cle, titre }) => (
                <div key={cle} className="pilier">
                  <h3>{titre}</h3>
                  <p className="pts" data-p={cle}></p>
                  <p data-px={cle}></p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="film" aria-label="Le bon coach, pas juste un coach">
          <div className="fixe">
            <div className="bague" aria-hidden="true"></div>
            <div className="ecran">
              <video data-film muted loop playsInline preload="none" poster={AFFICHE}>
                <source src={VIDEO} type="video/mp4" />
              </video>
              <div className="dit">
                <h2>Le bon coach, pas juste un coach.</h2>
                <p>Quelqu’un qui te parle comme tu en as besoin.</p>
                <p>Qui connaît ton objectif avant la première séance.</p>
                <p>Et dont tu connais le prix avant de réserver.</p>
              </div>
            </div>
          </div>
        </section>

        <section id="esprit" aria-label="L’esprit nakama">
          <div className="fixe">
            <canvas
              id="mot"
              data-large="/images/nakama/cercle.webp"
              data-haut="/images/nakama/cercle-haut.webp"
              role="img"
              aria-label="仲間, le mot nakama en japonais. À travers ses traits, un cercle d’amis qui se tiennent par les épaules."
            ></canvas>
            <div className="sens" aria-hidden="true">
              <p>
                <b>naka</b> le lien
              </p>
              <p>
                <b>ma</b> entre nous
              </p>
            </div>
            <div className="def">
              <h2>Nakama veut dire compagnon</h2>
              <p>
                C’est du japonais. Un nakama est dans ton équipe : il t’aide, il t’attend,
                et il fête tes progrès avec toi.
              </p>
            </div>
            <div className="ensemble">
              <h2>Ici, on avance ensemble</h2>
              <p>Ton coach est dans l’équipe. Toi aussi.</p>
            </div>
          </div>
        </section>

        <section id="entraide" className="plein">
          <div className="large2">
            <h2>Un nakama, ça fait quoi&nbsp;?</h2>
          </div>
          <ul className="trio" id="trio">
            {ENTRAIDE.map((geste) => (
              <li key={geste.photo}>
                <div className="photo">
                  <Image
                    src={`/images/nakama/${geste.photo}.webp`}
                    alt={geste.alt}
                    fill
                    sizes="(max-width: 820px) 100vw, 42vw"
                  />
                </div>
                <h3>{geste.titre}</h3>
                <p>{geste.texte}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="etapes" className="plein">
          <div className="large2">
            <h2>Trois étapes, pas une de plus</h2>
            <ol className="etapes">
              {ETAPES.map((etape, i) => (
                <li key={etape.titre} className={i === 0 ? 'actif' : undefined}>
                  <div className="photo">
                    <Image
                      src={`/images/etapes/${etape.photo}.webp`}
                      alt=""
                      fill
                      sizes="(max-width: 820px) 100vw, 50vw"
                    />
                  </div>
                  <div className="legende">
                    <span className="num" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <h3>{etape.titre}</h3>
                      <p>{etape.texte}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="matchs" className="plein">
          <div className="large2">
            <div className="regie">
              <h2>Compare les coachs</h2>
              <p className="gros">
                Change un réglage, le classement bouge tout de suite.
              </p>
              <div className="mini-voies">
                {AXES.map((axe, i) => (
                  <div key={axe.nom}>
                    <label htmlFor={`w${i}`}>
                      <span>{axe.gauche}</span>
                      <span>{axe.droite}</span>
                    </label>
                    <input
                      type="range"
                      className={`rg r${i}`}
                      id={`w${i}`}
                      min={1}
                      max={10}
                      defaultValue={axe.depart}
                      data-v={i}
                    />
                  </div>
                ))}
              </div>
              <div className="filtres">
                <Choix id="obj2" cle="obj" nom="Objectif" />
                <Choix id="spo2" cle="spo" nom="Sport" />
                <Choix id="lieu2" cle="lieu" nom="Ville" />
                <Choix id="bud2" cle="bud" nom="Budget par heure" />
              </div>
              <p className="note">
                Coachs d’exemple, tirés des données de démonstration de Nakama. Portraits
                d’illustration.
              </p>
            </div>
            <ol
              className="liste"
              id="liste"
              aria-label="Coachs, du plus au moins compatible"
            ></ol>
          </div>
        </section>

        <section id="verifie" className="plein">
          <div className="large2 deux">
            <div>
              <h2>Des coachs vérifiés</h2>
              <p className="gros">
                Avant d’apparaître sur Nakama, chaque coach prouve son identité, ses
                diplômes et ses certifications. Tout est écrit sur sa fiche.
              </p>
              <button type="button" className="bt" id="retourne">
                Voir ce qui est contrôlé
              </button>
            </div>
            <div className="scene3d">
              <div className="carte" id="carte">
                <div className="face av">
                  <span className="visage" data-visage="" aria-hidden="true"></span>
                  <Image src="/logos/nakama-noir.svg" alt="" width={78} height={78} />
                  <div>
                    <strong data-top="nom"></strong>
                    <span data-top="metier"></span>
                  </div>
                </div>
                <div className="face ar">
                  <h3>Contrôlé par Nakama</h3>
                  <ul id="diplomes"></ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="equipe" className="plein">
          <div className="large2">
            <h2>Coachs et sportifs, même équipe</h2>
          </div>
          <div className="mur" id="mur" aria-hidden="true">
            {RANGEES.map((rangee, i) => (
              <div key={i}>
                {rangee.map((photo) => (
                  <Image key={photo} src={photo} alt="" width={190} height={190} />
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="tarif" className="plein">
          <div className="large2">
            <h2>Gratuit pour les sportifs</h2>
            <p className="gros">
              Pas d’abonnement. Tu paies seulement tes séances, au prix fixé par ton
              coach.
            </p>
            <div className="partage">
              <div className="somme">
                <label htmlFor="prix">Pour une séance à</label>
                <div className="od geant" data-od="prix" data-suf={'\u00a0€'}></div>
              </div>
              <input
                type="range"
                className="rg"
                id="prix"
                min={25}
                max={85}
                step={5}
                defaultValue={55}
              />
              <div className="barre" aria-hidden="true">
                <i></i>
                <i></i>
              </div>
              <div className="parts">
                <p>
                  <strong id="p-coach"></strong> pour ton coach
                </p>
                <p>
                  <strong id="p-nak"></strong> pour Nakama
                </p>
              </div>
            </div>
            <Link href="/inscription/sportif" className="bt or cta">
              Créer mon compte, c’est gratuit
            </Link>
          </div>
        </section>

        <section id="questions" className="plein">
          <div className="large2 deux haut">
            <h2>Questions fréquentes</h2>
            <div className="faq">
              <details open>
                <summary>Et si une séance se passe mal ?</summary>
                <p>
                  Contacte-nous, on intervient. Et tu peux annuler sans frais jusqu’à
                  24&nbsp;h avant une séance.
                </p>
              </details>
              <details>
                <summary>Comment est calculé le pourcentage ?</summary>
                <p>
                  Sur 100 points. 45 pour le côté pratique : ton sport, ton budget, la
                  distance. 20 pour ton objectif et ton niveau. 35 pour vos caractères,
                  avec tes trois curseurs.
                </p>
              </details>
              <details>
                <summary>Mon coach peut-il refuser un créneau ?</summary>
                <p>
                  Oui. Ta demande reste en attente jusqu’à sa réponse, et tu reçois un
                  email dès qu’il a répondu.
                </p>
              </details>
              <details>
                <summary>Mes paiements sont-ils sécurisés ?</summary>
                <p>
                  Oui, ils passent par Stripe. Nakama ne garde aucune donnée de ta carte
                  bancaire.
                </p>
              </details>
            </div>
          </div>
        </section>

        <section id="bascule">
          <div className="fixe">
            <p className="q" aria-hidden="true">
              Et toi,
              <br />
              tu es coach&nbsp;?
            </p>
            <div className="dore">
              <p className="q">
                Et toi,
                <br />
                tu es coach&nbsp;?
              </p>
            </div>
          </div>
        </section>

        <div id="coachs" className="monde-or">
          <section className="c-tete">
            <div className="large2 deux">
              <div>
                <h2 className="h1">Développe ton activité, garde le contrôle.</h2>
                <p className="gros">
                  Nakama te présente à des sportifs qui veulent ta façon de coacher, et te
                  donne les outils pour gérer la suite.
                </p>
                <a href="#formules" className="bt noir">
                  Voir les formules
                </a>
              </div>
              <div className="calc">
                <h3>Ce que tu gagnes en quatre semaines</h3>
                <div className="od geant" data-od="net" data-suf={'\u00a0€'}></div>
                <label htmlFor="nb">
                  <span>Séances par semaine</span>
                  <b id="nb-t"></b>
                </label>
                <input
                  type="range"
                  className="rg"
                  id="nb"
                  min={1}
                  max={20}
                  defaultValue={10}
                />
                <label htmlFor="ta">
                  <span>Prix d’une séance</span>
                  <b id="ta-t"></b>
                </label>
                <input
                  type="range"
                  className="rg"
                  id="ta"
                  min={25}
                  max={85}
                  step={5}
                  defaultValue={55}
                />
                <div className="mois" id="mois" aria-hidden="true"></div>
                <p className="note" id="calc-n"></p>
              </div>
            </div>
          </section>

          <section className="c-fiche">
            <div className="large2">
              <h2>Tout sur ton athlète, au même endroit</h2>
              <p className="gros">
                Sa santé, ses progrès, tes notes, vos séances. Clique sur les onglets pour
                essayer.
              </p>
              <div className="fiche">
                <div className="f-tete">
                  <span className="visage">
                    <Image
                      src="/images/sportifs/thomas.webp"
                      alt=""
                      width={96}
                      height={96}
                    />
                  </span>
                  <div>
                    <strong>Thomas Leroy</strong>
                    <span>28 ans, fitness et running, exemple de fiche</span>
                  </div>
                </div>
                <div
                  className="onglets"
                  role="tablist"
                  aria-label="Fiche de Thomas"
                ></div>
                <div id="panneau" role="tabpanel" tabIndex={0}></div>
              </div>
            </div>
          </section>

          <section id="formules">
            <div className="large2">
              <h2>Choisis ta formule</h2>
              <p className="gros">
                Une carte de service, c’est une prestation que tu vends : un sport, une
                durée, un prix. Plus tu en proposes, plus tu charges la barre.
              </p>
              <div className="barre-f" aria-hidden="true">
                <div className="tige"></div>
                <div className="manchon"></div>
                <div className="poids" id="poids"></div>
              </div>
              <div className="formules" role="radiogroup" aria-label="Formule"></div>
              <div className="f-detail">
                <div className="f-prix">
                  <div className="od geant" data-od="formule" data-suf={'\u00a0€'}></div>
                  <span>par mois</span>
                </div>
                <div>
                  <p className="gros" id="f-quota"></p>
                  <p id="f-plus"></p>
                </div>
                <p className="note2">
                  Sans engagement. En plus, Nakama prend 3,5&nbsp;% sur chaque séance
                  réservée.
                </p>
              </div>
            </div>
          </section>

          <section id="pro" className="final">
            <video data-film="lettres" muted playsInline preload="none" poster={AFFICHE}>
              <source src={VIDEO} type="video/mp4" />
            </video>
            <div className="large2">
              <h2 id="leve" aria-label="Rejoins l’espace pro">
                <span aria-hidden="true">
                  <Lettres mot="Rejoins l’espace pro" />
                </span>
              </h2>
              <p className="devise">Sois le nakama de quelqu’un.</p>
              <ul>
                {AVANTAGES_PRO.map((avantage) => (
                  <li key={avantage.titre}>
                    <h3>{avantage.titre}</h3>
                    <p>{avantage.texte}</p>
                  </li>
                ))}
              </ul>
              <Link href="/inscription/pro" className="bt or">
                Devenir coach Nakama
              </Link>
            </div>
          </section>

          <footer>
            <div className="large2">
              <Image src="/logos/nakama-noir.svg" alt="Nakama" width={78} height={78} />
              <p className="racine">
                <Kanji />
                Nakama, «&nbsp;compagnon&nbsp;» en japonais
              </p>
              <nav aria-label="Pied de page">
                <a href="#reglages">Trouver un coach</a>
                <a href="#tarif">Prix</a>
                <a href="#questions">Questions</a>
                <Link href="/cgu">CGU</Link>
                <Link href="/confidentialite">Confidentialité</Link>
                <Link href="/mentions-legales">Mentions légales</Link>
                <a href="mailto:contact@nakama.tech">contact@nakama.tech</a>
              </nav>
            </div>
          </footer>
        </div>
      </main>

      <div className="quai" id="quai" inert>
        <span className="visage" data-visage="" aria-hidden="true"></span>
        <div className="qui">
          <strong data-top="prenom"></strong>
          <span data-top="tot2"></span>
        </div>
        <button type="button" className="bt or" data-resa="0">
          Voir ses créneaux
        </button>
      </div>
      <div className="vague" id="vague" aria-hidden="true"></div>
      <dialog id="resa" aria-labelledby="r-nom"></dialog>
    </Lanceur>
  );
}
