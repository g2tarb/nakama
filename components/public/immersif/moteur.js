import {
  BUDGETS as BUD,
  LIEUX as LIEU,
  OBJECTIFS as OBJ,
  SPORTS as SPO,
} from './reglages';
import { TRAITS as SIGNES } from './traits';

/**
 * Moteur de l'accueil : réglages, barème, classement, réservation, bascule vers l'espace coach.
 * Tout vit sous `racine`. Renvoie une fonction qui arrête tout proprement.
 */
export function demarreAccueil(racine, COACHS) {
  const fin = new AbortController(),
    signal = fin.signal;
  const ecoute = (cible, type, f, o) => cible.addEventListener(type, f, { signal, ...o });
  const $ = (s, r = racine) => r.querySelector(s),
    $$ = (s, r = racine) => [...r.querySelectorAll(s)];
  const html = racine,
    style = getComputedStyle(racine),
    doux = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    ss = (a, b, x) => {
      x = clamp((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
  const ressort = style.getPropertyValue('--ressort').trim() || 'ease-out';
  const anime = (e, k, o) => (doux ? null : e.animate(k, { fill: 'both', ...o }));
  // Les textes des coachs viendront un jour de la base : jamais de HTML brut.
  const h = (t) => String(t).replace(/[&<>"']/g, (x) => '&#' + x.charCodeAt(0) + ';');
  const euro = (n, d = 0) =>
    n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }) +
    '\u00a0€';

  /* ---------- Réglages et barème (celui de lib/matching.ts, sur 100) ---------- */
  const S = {
    v: [6, 6, 4],
    obj: 'prise_masse',
    spo: 'musculation',
    lieu: 'Paris 11e',
    bud: 70,
    formule: 1,
    prix: 55,
    nb: 10,
    ta: 55,
  };
  const coachs = COACHS;
  const km = ([a, b], [c, d]) => {
    const r = Math.PI / 180,
      x = (d - b) * r * Math.cos(((a + c) / 2) * r),
      y = (c - a) * r;
    return Math.sqrt(x * x + y * y) * 6371;
  };
  function note(c) {
    const k = km(LIEU[S.lieu], c.position),
      sport = c.sports.includes(S.spo),
      budget =
        c.prix <= S.bud
          ? 15
          : Math.max(0, 15 - Math.round(((c.prix - S.bud) / S.bud) * 15));
    const log = (sport ? 20 : 0) + budget + (k < 5 ? 10 : k < 10 ? 7 : k < 20 ? 4 : 0),
      com = OBJ[S.obj][1].filter((t) => c.tags.includes(t)).length;
    const perf = Math.min(15, com * 3) + (c.niveaux.includes('intermediaire') ? 5 : 3),
      psy = [15, 10, 10].reduce(
        (a, m, i) => a + Math.max(0, m - Math.abs(S.v[i] - c.vibe[i])),
        0,
      );
    return {
      log,
      perf,
      psy,
      tot: Math.min(100, log + perf + psy),
      km: k,
      sport,
      com,
      ecart: c.vibe.reduce((a, x, i) => a + Math.abs(x - S.v[i]), 0),
    };
  }
  // Par axe : le coach est plus bas, pareil, ou plus haut que ce que le sportif demande.
  const MOTS = [
    [
      'Plus doux que ce que tu demandes',
      'Le style que tu veux',
      'Plus exigeant que ce que tu demandes',
    ],
    ['Te suit de plus près', 'Le suivi que tu veux', 'Te laisse plus d’autonomie'],
    [
      'S’appuie plus sur les chiffres',
      'La méthode que tu veux',
      'S’appuie plus sur tes sensations',
    ],
  ];
  const mots = (c) =>
    c.vibe.map((x, i) => {
      const pareil = Math.abs(x - S.v[i]) <= 1;
      return [pareil, MOTS[i][pareil ? 1 : x < S.v[i] ? 0 : 2]];
    });
  const TRAITS = [
    ['Style à l’écoute', 'Style équilibré', 'Style exigeant'],
    ['suivi quotidien', 'suivi régulier', 'suivi hebdo'],
    ['méthode chiffrée', 'méthode mixte', 'méthode au ressenti'],
  ];
  const traits = (c) =>
    c.vibe.map((x, i) => TRAITS[i][x <= 4 ? 0 : x >= 7 ? 2 : 1]).join(', ');
  const photo = (c, cote) =>
      '<img src="' + h(c.photo) + '" alt="" width="' + cote + '" height="' + cote + '">',
    sports = (c) =>
      c.sports
        .filter((x) => x !== 'autre')
        .map((x) => SPO[x])
        .join(', ')
        .replace(/, ([^,]*)$/, ' et $1')
        .replace(/^./, (x) => x.toUpperCase());
  const loin = (k) => (k < 1 ? 'à moins d’1\u00a0km' : 'à ' + Math.round(k) + '\u00a0km');

  /* ---------- Compteur à rouleaux ---------- */
  function od(e, n) {
    const t = n.toLocaleString('fr-FR') + (e.dataset.suf || ''),
      forme = t.replace(/\d/g, '0');
    if (e.dataset.f !== forme) {
      e.dataset.f = forme;
      e.innerHTML =
        '<span class="vh"></span>' +
        [...t]
          .map((c) =>
            /\d/.test(c)
              ? '<span class="c" aria-hidden="true"><span><i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i></span></span>'
              : '<span aria-hidden="true">' + c + '</span>',
          )
          .join('');
      void e.offsetWidth;
    }
    e.firstChild.textContent = t;
    const ch = t.match(/\d/g);
    $$('.c>span', e).forEach((x, i) => {
      x.style.transform = 'translateY(-' + ch[i] + 'em)';
      x.style.transitionDelay = i * 45 + 'ms';
    });
  }
  const ods = (k, n) => $$('[data-od="' + k + '"]').forEach((e) => od(e, n));

  /* ---------- Lien avec le terrain ---------- */
  const N = {
    signal,
    police: style.getPropertyValue('--font-archivo').split(',')[0].trim() || 'Archivo',
    v: S.v,
    top: [],
    change: false,
    zone: () => {
      const z = $('#zone').getBoundingClientRect(),
        f = $('.accueil .fixe').getBoundingClientRect(),
        p = innerWidth < 821;
      return {
        top: z.top - f.top,
        height: z.height,
        piste: p ? innerWidth - 84 : Math.min(innerWidth, 1400) - 540,
      };
    },
    placeVoies(P, th) {
      const f = $('.accueil .fixe').getBoundingClientRect(),
        p = innerWidth < 821,
        marge = parseFloat(getComputedStyle($('.accueil .fixe')).paddingLeft);
      $$('.voie').forEach((e, i) => {
        const { x, w, y } = P[i],
          X = x - f.left,
          h = Math.max(30, th);
        e.style.setProperty('--th', h + 'px');
        const n = $('input', e);
        n.style.left = X - h / 2 + 'px';
        n.style.width = w + h + 'px';
        n.style.top = y + 'px';
        const g = $('.g', e),
          d = $('.d', e),
          haut = y - (p ? h * 0.75 + 4 : 12);
        g.style.cssText = 'left:' + marge + 'px;top:' + haut + 'px';
        d.style.cssText = 'right:' + marge + 'px;top:' + haut + 'px;text-align:right';
        if (i === 0)
          libre = [
            g.getBoundingClientRect().right + 8,
            d.getBoundingClientRect().left - 8,
          ];
      });
    },
    placePiliers(P, q) {
      const p = innerWidth < 821;
      $$('.pilier').forEach((e, i) => {
        const [x, y] = P[i],
          l = p
            ? innerWidth - 40
            : Math.max(210, (i < 2 ? P[i + 1][0] : innerWidth - 60) - x - 24);
        const c = Math.round(x) + '|' + Math.round(y) + '|' + q.toFixed(2);
        if (e.dataset.c === c) return;
        e.dataset.c = c;
        e.style.cssText =
          '--q:' +
          q +
          ';--w:' +
          l +
          'px;left:' +
          (p ? 20 : x) +
          'px;top:' +
          (p ? y - 8 : y) +
          'px';
      });
    },
    /** « Toi » et le prénom du coach, écartés l'un de l'autre et des légendes de la ligne. */
    placeEtiquettes(toi, lui) {
      const a = $('#etq-toi'),
        b = $('#etq-lui'),
        nom =
          lui && !N.touche ? (innerWidth < 380 ? 'Glisse' : 'Toi, glisse-moi') : 'Toi';
      if (a.textContent !== nom) a.textContent = nom;
      // Mêmes réglages que le coach : les deux étiquettes n'en font plus qu'une.
      const pareil = lui && N.touche && S.v[0] === liste[0]?.vibe[0],
        prenom = (pareil ? 'Toi et ' : '') + (liste[0]?.prenom ?? '');
      if (b.textContent !== prenom) b.textContent = prenom;
      const met = (e, p, x) => {
        e.style.opacity = p ? p.o : 0;
        if (!p || p.o < 0.01) return;
        const bord = e.offsetWidth / 2 - 13;
        e.style.setProperty('--fl', clamp(p.x - x, -bord, bord).toFixed(1) + 'px');
        e.style.transform = 'translate(' + x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px)';
      };
      if (!lui) {
        met(a, toi, toi.x);
        met(b, null);
        return;
      }
      if (pareil) {
        met(a, null);
        met(b, lui, lui.x);
        return;
      }
      const inverse = lui.x < toi.x,
        [g, d] = inverse ? [lui, toi] : [toi, lui],
        [eg, ed] = inverse ? [b, a] : [a, b],
        ecart = (eg.offsetWidth + ed.offsetWidth) / 2 + 8,
        pousse = Math.max(0, ecart - (d.x - g.x)) / 2,
        xg = Math.max(g.x - pousse, libre[0] + eg.offsetWidth / 2),
        xd = Math.min(Math.max(d.x + pousse, xg + ecart), libre[1] - ed.offsetWidth / 2);
      met(eg, g, Math.min(xg, xd - ecart));
      met(ed, d, xd);
    },
    perdu() {
      html.classList.remove('gl');
    },
    progres,
  };
  let L = {},
    libre = [0, innerWidth];
  const haut = (e) => e.getBoundingClientRect().top + scrollY;
  function mesure() {
    const v = $('#terrain').clientHeight || innerHeight;
    L = {
      v,
      t: haut($('#traversee')),
      s: haut($('#score')),
      f: haut($('#film')),
      n: haut($('#esprit')),
      e: haut($('#etapes')),
      m: haut($('#matchs')),
      p: haut($('#tarif')),
      b: haut($('#bascule')),
      c: haut($('#coachs')),
      a: $$('.coach').map(haut),
    };
  }
  const pose = (e, k, x) => {
    x = x.toFixed(3);
    if (e['_' + k] !== x) {
      e['_' + k] = x;
      e.style.setProperty('--' + k, x);
    }
  };
  const fixe = $('.accueil .fixe'),
    titreS = $('#score'),
    film = $('#film'),
    dit = $('.dit'),
    dits = $$('.dit > *');
  function progres(y) {
    const { v } = L,
      h = clamp(y / (v * 1.2)),
      o = 1 - ss(0.12, 0.4, y / v);
    pose(fixe, 'o', o);
    pose(fixe, 'k', 1 - o);
    fixe.classList.toggle('mort', o < 0.02);
    $$('.coach').forEach((e, i) => {
      const u = (y - L.a[i]) / v;
      pose(
        e,
        'o',
        ss(-0.42, -0.1, u) *
          (1 -
            (innerWidth < 821
              ? ss(0.66, 0.82, i < 2 ? u : u - 0.4)
              : ss(0.92, 1.14, i < 2 ? u : u - 0.38))),
      );
      pose(e, 'k', 1 - ss(-0.5, 0, u));
    });
    const s = clamp((y - L.s + v * 0.45) / (v * 2.5));
    pose(titreS, 'o', ss(0.14, 0.3, s));
    // Le film s'ouvre à travers le disque du coach
    const p = clamp((y - L.f) / (v * 2)),
      o2 = ss(0, 0.42, p);
    pose(film, 'r', o2 * 74);
    pose(film, 'b', p > 0.002 ? o2 * 86 + 1.2 : 0);
    pose(film, 'z', 1.3 - 0.3 * o2);
    pose(dit, 'o', ss(0.34, 0.44, p));
    dits.forEach((e, i) => pose(e, 'o', ss(0.42 + i * 0.1, 0.5 + i * 0.1, p)));
    return { h, t: clamp((y - L.t + v * 0.5) / (v * 5.5)), s, cache: p > 0.46 };
  }

  /* ---------- Rendu ---------- */
  let liste = [],
    cle = '';
  function rendTop() {
    const c = liste[0],
      x = c.score,
      T = {
        nom: c.nom,
        prenom: c.prenom,

        pct: x.tot + '\u00a0%',
        tot2: x.tot + '\u00a0% compatible',
        quoi: sports(c) + '. Dès ' + c.prix + '\u00a0€, ' + loin(x.km) + '.',
        metier: c.metier + ', ' + c.annees + ' ans d’expérience',
      };
    $$('[data-top]').forEach((e) => {
      e.textContent = T[e.dataset.top];
    });
    $$('[data-visage]').forEach((e) => {
      if (e.dataset.visage === c.photo) return;
      const premier = !e.dataset.visage;
      e.dataset.visage = c.photo;
      e.insertAdjacentHTML('beforeend', photo(c, 96));
      const nouveau = e.lastElementChild,
        fini = () => [...e.children].slice(0, -1).forEach((o) => o.remove()),
        a =
          !premier &&
          anime(
            nouveau,
            [
              { clipPath: 'circle(0% at 50% 50%)', transform: 'scale(1.25)' },
              { clipPath: 'circle(72% at 50% 50%)', transform: 'none' },
            ],
            { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' },
          );
      if (a) a.onfinish = fini;
      else fini();
    });
    ods('tot', x.tot);
    $$('[data-p]').forEach((e, i) => {
      e.textContent = x[e.dataset.p] + ' sur ' + [45, 20, 35][i];
    });
    const P = {
      log:
        (x.sport ? 'Ton sport' : 'Pas son sport principal') +
        ', ' +
        (c.prix <= S.bud ? 'ton budget' : 'un peu au-dessus de ton budget') +
        ', ' +
        loin(x.km) +
        ' de toi.',
      perf:
        x.com +
        (x.com > 1 ? ' spécialités' : ' spécialité') +
        ' en commun avec ton objectif, sur 5 possibles' +
        (c.niveaux.includes('intermediaire') ? '. Et il coache ton niveau.' : '.'),
      psy:
        x.ecart === 0
          ? 'Exactement les mêmes réglages que toi.'
          : x.ecart <= 4
            ? 'Presque les mêmes réglages que toi.'
            : x.ecart <= 8
              ? 'Quelques différences entre vos réglages.'
              : 'Des réglages assez éloignés des tiens.',
    };
    $$('[data-px]').forEach((e) => {
      e.textContent = P[e.dataset.px];
    });
    $('#diplomes').innerHTML =
      c.formations
        .slice(0, 4)
        .map((f) => '<li>' + h(f) + '</li>')
        .join('') + '<li>Identité</li>';
    $$('.coach').forEach((e) => {
      const r = +e.dataset.rang,
        k = liste[r];
      $('.txt', e).innerHTML =
        '<p class="rang">' +
        ['Ton meilleur coach', 'Ton deuxième coach', 'Ton troisième coach'][r] +
        '</p><h2>' +
        h(k.nom) +
        '</h2><p class="tot"><b>' +
        k.score.tot +
        '\u00a0%</b> <span>compatible<br>avec toi</span></p><p class="ce">' +
        sports(k) +
        '. ' +
        k.annees +
        ' ans d’expérience. Dès ' +
        k.prix +
        '\u00a0€, ' +
        loin(k.score.km) +
        ' de toi.</p><ul>' +
        mots(k)
          .map(([ok, m]) => '<li class="' + (ok ? 'ok' : '') + '">' + m + '</li>')
          .join('') +
        '</ul><button type="button" class="bt' +
        (r ? '' : ' or') +
        '" data-resa="' +
        r +
        '">Voir ses créneaux</button>';
    });
  }
  function rendListe() {
    const ol = $('#liste'),
      avant = new Map([...ol.children].map((e) => [e.dataset.id, e])),
      y0 = new Map([...avant].map(([k, e]) => [k, e.offsetTop])),
      sept = liste.slice(0, 7);
    sept.forEach((c) => {
      let e = avant.get(String(c.id));
      if (!e) {
        e = document.createElement('li');
        e.dataset.id = c.id;
        e.innerHTML =
          '<button type="button" class="ligne"><span class="visage" aria-hidden="true">' +
          photo(c, 58) +
          '</span><span><strong>' +
          h(c.nom) +
          '</strong><span class="m"></span></span><span class="tr"></span><span class="pc"></span></button>';
      }
      avant.delete(String(c.id));
      $('.m', e).textContent = sports(c) + '. ' + c.ville + ', dès ' + c.prix + '\u00a0€';
      $('.pc', e).textContent = c.score.tot + '\u00a0%';
      $('.tr', e).textContent = traits(c);
      ol.append(e);
    });
    avant.forEach((e) => e.remove());
    if (y0.size)
      sept.forEach((c, i) => {
        const e = ol.children[i],
          a = y0.get(String(c.id));
        if (a == null)
          anime(
            e,
            [
              { transform: 'translateX(60px)', opacity: 0 },
              { transform: 'none', opacity: 1 },
            ],
            { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' },
          );
        else if (a !== e.offsetTop) {
          const d = a - e.offsetTop;
          e.style.position = 'relative';
          e.style.zIndex = d > 0 ? 2 : 1;
          anime(e, [{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], {
            duration: 620,
            easing: ressort,
          });
        }
      });
  }
  function calcule() {
    liste = coachs
      .map((c) => ({ ...c, score: note(c) }))
      .sort((a, b) => b.score.tot - a.score.tot || a.score.km - b.score.km);
    N.top = liste.slice(0, 3);
    const k = N.top.map((c) => c.id + ':' + c.score.tot).join();
    if (k !== cle) {
      if (cle && +cle.split(':')[0] !== N.top[0].id) brille();
      cle = k;
      N.change = true;
    }
    $$('[data-v]').forEach((e) => {
      if (+e.value !== S.v[e.dataset.v]) e.value = S.v[e.dataset.v];
    });
    $$('[data-k]').forEach((e) => {
      e.value = S[e.dataset.k];
    });
    rendTop();
    rendListe();
    reveille?.();
  }

  /* ---------- Tarif, calcul du coach, formules ---------- */
  function tarif() {
    ods('prix', S.prix);
    $('.barre').style.setProperty('--lg', (S.prix / 85) * 100);
    const n = Math.round(S.prix * 3.5) / 100;
    $('#p-coach').textContent = euro(S.prix - n, 2);
    $('#p-nak').textContent = euro(n, 2);
  }
  function calc() {
    const n = S.nb * 4,
      brut = n * S.ta,
      frais = Math.round(brut * 0.035);
    ods('net', brut - frais - 29);
    $('#nb-t').textContent = S.nb;
    $('#ta-t').textContent = euro(S.ta);
    const M = $('#mois');
    if (!M.children.length) M.innerHTML = '<div></div>'.repeat(4);
    [...M.children].forEach((d, j) => {
      while (d.children.length > S.nb) d.lastChild.remove();
      while (d.children.length < S.nb) {
        const i = document.createElement('i');
        i.style.animationDelay = Math.min(d.children.length, 12) * 18 + j * 40 + 'ms';
        d.append(i);
      }
    });
    $('#calc-n').textContent =
      n +
      ' séances rapportent ' +
      euro(brut) +
      '. Moins ' +
      euro(frais) +
      ' pour Nakama et 29\u00a0€ de formule Standard. Avant cotisations et impôts.';
  }
  const FO = [
    [
      'Standard',
      29,
      '1 carte de service',
      'Profil visible, messagerie avec tes clients et agenda.',
      [88],
    ],
    [
      'Premium',
      59,
      '3 cartes de service',
      'Profil mis en avant, agenda avancé, Fiche Athlète et statistiques de revenus.',
      [88, 88, 88],
    ],
    [
      'Élite',
      99,
      'Cartes de service illimitées',
      'Tout Premium, plus un profil prioritaire, le badge Élite, les analytics complets et un support prioritaire.',
      [88, 88, 88, 88, 74, 74, 56, 42],
    ],
  ];
  function formule(d) {
    const f = FO[S.formule],
      P = $('#poids'),
      n = f[4].length;
    ods('formule', f[1]);
    $('#f-quota').textContent = f[2];
    $('#f-plus').textContent = f[3];
    $$('.formules button').forEach((b, i) => {
      b.setAttribute('aria-checked', i === S.formule);
      b.tabIndex = i === S.formule ? 0 : -1;
    });
    const la = $$('i:not(.part)', P);
    la.slice(n)
      .reverse()
      .forEach((e, i) => {
        e.classList.add('part');
        const a = anime(e, [{ transform: 'none' }, { transform: 'translateX(70vw)' }], {
          duration: 420,
          delay: i * 45,
          easing: 'cubic-bezier(.5,0,.9,.4)',
        });
        if (a) a.onfinish = () => e.remove();
        else e.remove();
      });
    $$('i.part', P).forEach((e) => P.append(e));
    f[4].slice(la.length).forEach((h, i) => {
      const e = document.createElement('i');
      e.style.setProperty('--h', h + '%');
      P.insertBefore(e, $('i.part', P));
      if (d !== 0)
        anime(e, [{ transform: 'translateX(70vw)' }, { transform: 'none' }], {
          duration: 760,
          delay: i * 80,
          easing: ressort,
        });
    });
  }

  /* ---------- Fiche athlète ---------- */
  const DATES = [
      '15 sept.',
      '28 sept.',
      '10 oct.',
      '22 oct.',
      '5 nov.',
      '15 nov.',
      '30 nov.',
      '15 déc.',
    ],
    MES = [
      ['Squat', [60, 65, 70, 72.5, 75, 80, 82.5, 85]],
      ['Poids', [83, 82.2, 81.5, 80.8, 80.1, 79.4, 78.8, 78.3]],
    ];
  const journal = (l) =>
    '<ul class="journal">' +
    l
      .map(
        ([d, t], i) =>
          '<li style="--n:' + i + '"><time>' + d + '</time><span>' + t + '</span></li>',
      )
      .join('') +
    '</ul>';
  const ONG = [
    [
      'Santé',
      () =>
        '<div class="alertes">' +
        [
          [
            'Contre-indications',
            '#F87171',
            [
              [
                'Ancienne entorse du genou gauche',
                'Éviter les sauts et les réceptions lourdes sur une jambe.',
              ],
              [
                'Lombaires sensibles',
                'Pas de soulevé de terre au-dessus de 100 kg sans bandes.',
              ],
            ],
          ],
          [
            'À surveiller',
            '#E5B547',
            [
              [
                'Tendinite légère, épaule droite',
                'Échauffer la coiffe des rotateurs avant chaque poussée.',
              ],
              [
                'Sommeil parfois court',
                'Baisser l’intensité après une nuit de moins de 6 h.',
              ],
            ],
          ],
          [
            'Rien à signaler',
            '#4ADE80',
            [
              ['Aucune allergie connue', 'Ni allergie, ni traitement en cours.'],
              ['Sportif depuis 8 ans', 'Bonne base cardio et musculaire.'],
            ],
          ],
        ]
          .map(
            ([n, c, l], i) =>
              '<div style="--co:' +
              c +
              ';--n:' +
              i +
              '"><h3>' +
              n +
              '</h3>' +
              l.map(([a, b]) => '<p><b>' + a + '</b>' + b + '</p>').join('') +
              '</div>',
          )
          .join('') +
        '</div>',
    ],
    ['Progression', () => '<div class="courbe"></div>'],
    [
      'Notes',
      () =>
        journal([
          [
            '15 déc.',
            'Thomas a battu son record au squat, 85 kg. Posture irréprochable. On passe à 87,5 kg en travail.',
          ],
          ['30 nov.', 'Séance solide. 4 séries de 8 à 75 kg. Lombaires OK avec bande.'],
          [
            '15 nov.',
            'Motivation revenue après les vacances. Attention au genou gauche sur les descentes profondes.',
          ],
          [
            '8 nov.',
            'Séance difficile, nuits courtes. Adapter l’intensité la semaine prochaine.',
          ],
        ]),
    ],
    [
      'Historique',
      () =>
        journal([
          [
            '15 nov.',
            'Musculation et force, 75 min. Ressenti : au top. L’intensité a tenu malgré des enchaînements complexes.',
          ],
          [
            '5 nov.',
            'Programme perte de poids, 60 min. Ressenti : bien. Circuit training bien supporté.',
          ],
          [
            '29 oct.',
            'Programme perte de poids, 60 min. Ressenti : moyen. Reprendre doucement après les vacances.',
          ],
          [
            '22 oct.',
            'Programme perte de poids, 60 min. Ressenti : bien. Nette amélioration de l’épaule.',
          ],
        ]),
    ],
  ];
  function courbe() {
    const e = $('.courbe'),
      [, s] = MES[0],
      a = Math.min(...s),
      b = Math.max(...s),
      W = e.clientWidth || 600,
      H = W < 600 ? 190 : 270,
      pas = (W - 40) / 7,
      P = s.map((v, i) => [20 + i * pas, H - 30 - ((v - a) / (b - a)) * (H - 60)]),
      f = (n) => String(n).replace('.', ',');
    e.innerHTML =
      '<p>Charge au squat, passe le doigt sur la courbe</p><output></output><svg viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Charge au squat : de 60 kg en septembre à 85 kg en décembre"><path class="t" pathLength="1" d="M' +
      P.map((p) => p.join(' ')).join('L') +
      '" fill="none" stroke="#E5B547" stroke-width="6" stroke-linejoin="round"/><line y1="10" y2="' +
      H +
      '" stroke="#6B6B6B" stroke-width="2" stroke-dasharray="6 8"/><circle r="13" fill="#F5F5F5" stroke="#0A0A0A" stroke-width="7"/></svg>';
    const o = $('output', e),
      l = $('line', e),
      c = $('circle', e),
      sv = $('svg', e);
    const va = (i) => {
      o.textContent = f(s[i]) + ' kg, le ' + DATES[i];
      l.setAttribute('x1', P[i][0]);
      l.setAttribute('x2', P[i][0]);
      c.setAttribute('cx', P[i][0]);
      c.setAttribute('cy', P[i][1]);
    };
    va(7);
    sv.onpointermove = (ev) => {
      const r = sv.getBoundingClientRect();
      va(clamp(Math.round((ev.clientX - r.left - 20) / pas), 0, 7));
    };
    sv.onpointerleave = () => va(7);
  }
  function onglet(i, foc) {
    const B = $$('.onglets button');
    B.forEach((b, k) => {
      b.setAttribute('aria-selected', k === i);
      b.tabIndex = k === i ? 0 : -1;
    });
    const t = $('.onglets');
    t.style.setProperty('--tx', B[i].offsetLeft + 'px');
    t.style.setProperty('--tw', B[i].offsetWidth + 'px');
    $('#panneau').innerHTML = ONG[i][1]();
    $('#panneau').setAttribute('aria-label', ONG[i][0]);
    if (i === 1) courbe();
    if (foc) B[i].focus();
  }

  /* ---------- Réservation ---------- */
  const dlg = $('#resa'),
    HEURES = [
      ['07:30', '12:15'],
      ['07:30', '10:00', '12:15'],
      ['09:00', '10:30', '14:00', '15:30'],
      ['12:15', '18:30', '19:45'],
      ['07:30', '18:30'],
    ];
  const JOURS = [];
  for (let i = 1; JOURS.length < 5; i++) {
    const n = new Date(),
      d = new Date(n.getFullYear(), n.getMonth(), n.getDate() + i);
    if (d.getDay()) JOURS.push(d);
  }
  const X =
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  function reserve(c) {
    let o = 0,
      j = 0,
      heure = 0;
    const ch = (g, i, t, on) =>
      '<label><input type="radio" name="' +
      g +
      '" value="' +
      i +
      '"' +
      (on ? ' checked' : '') +
      '>' +
      t +
      '</label>';
    dlg.innerHTML =
      '<form class="r"><div class="r-tete"><span class="visage" aria-hidden="true">' +
      photo(c, 76) +
      '</span><div><h2 id="r-nom">' +
      h(c.nom) +
      '</h2><p>' +
      c.score.tot +
      ' % compatible avec toi, ' +
      h(c.ville) +
      '</p></div><button type="button" class="ferme" aria-label="Fermer">' +
      X +
      '</button></div><fieldset><legend>Que veux-tu réserver ?</legend><div class="choix">' +
      c.cartes
        .map((k, i) =>
          ch(
            'o',
            i,
            '<span class="s"><b>' +
              h(k.nom) +
              '</b><b>' +
              k.tarif +
              ' €</b><span>' +
              k.duree +
              ' min. ' +
              h(k.description) +
              '</span></span>',
            !i,
          ),
        )
        .join('') +
      '</div></fieldset><fieldset><legend>Quand ?</legend><div class="choix j">' +
      JOURS.map((d, i) =>
        ch(
          'j',
          i,
          d.toLocaleDateString('fr-FR', { weekday: 'short' }) +
            '<b>' +
            d.getDate() +
            '</b>',
          !i,
        ),
      ).join('') +
      '</div><div class="choix h" style="margin-top:10px"></div></fieldset><div class="total"><div><b>Total</b><p id="r-frais"></p></div><div class="od" data-suf=" €"></div></div><button class="bt or">Envoyer la demande</button><p class="note">Annulation gratuite jusqu’à 24 h avant la séance.</p></form>';
    const F = $('form', dlg),
      maj = (ev) => {
        const n = ev?.target.name;
        if (n) {
          const v = +ev.target.value;
          if (n === 'o') o = v;
          if (n === 'j') {
            j = v;
            heure = 0;
          }
          if (n === 'h') heure = v;
        }
        if (!n || n === 'j')
          $('.h', F).innerHTML = HEURES[j]
            .map((t, i) => ch('h', i, t, i === heure))
            .join('');
        od($('.od', F), c.cartes[o].tarif);
        $('#r-frais').textContent =
          'dont ' + euro(c.cartes[o].tarif * 0.035, 2) + ' pour Nakama';
      };
    F.onchange = maj;
    maj();
    F.onsubmit = (ev) => {
      ev.preventDefault();
      envoye(c, JOURS[j], HEURES[j][heure]);
    };
    $('.ferme', F).onclick = () => dlg.close();
    dlg.showModal();
    $('.ferme', F).focus({ preventScroll: true });
    dlg.scrollTop = 0;
  }
  function envoye(c, d, heure) {
    const q = d
      .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
      .replace(/^./, (x) => x.toUpperCase());
    dlg.innerHTML =
      '<div class="r fini"><div class="r-tete"><span></span><button type="button" class="ferme" aria-label="Fermer">' +
      X +
      '</button></div><div class="rdv"><svg viewBox="0 0 520 230" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Le disque du coach roule vers toi et s’arrête à côté"><path d="M-400 180H920" stroke="#E5B547" stroke-width="10"/><circle id="toi" cx="180" cy="141" r="34" fill="#F5F5F5"/><g id="lui"><g><clipPath id="rond"><circle r="41"/></clipPath><image href="' +
      h(c.photo) +
      '" x="-44" y="-41" width="88" height="88" clip-path="url(#rond)"/><circle r="52" fill="none" stroke="#E5B547" stroke-width="26"/><path d="M0-62V-42" stroke="#0A0A0A" stroke-width="7" stroke-linecap="round"/></g></g></svg><svg id="sceau" viewBox="-20 100 2000 800" fill="#E5B547" aria-hidden="true"><path d="' +
      SIGNES.naka +
      '"/><path transform="translate(1000)" d="' +
      SIGNES.ma +
      '"/></svg></div><h2 id="r-nom" tabindex="-1">C’est envoyé à ' +
      h(c.prenom) +
      '.</h2><p class="gros">' +
      q +
      ' à ' +
      heure +
      '. Il reste à ce que ' +
      h(c.prenom) +
      ' confirme : tu reçois un email dès que c’est fait.</p><div style="margin-top:auto;display:grid;gap:12px"><button type="button" class="bt or" id="r-fin">Revenir à mes coachs</button><p class="note">Démonstration : aucune demande n’est vraiment envoyée.</p></div></div>';
    const lui = $('#lui'),
      roue = $('#lui g'),
      fin = 276;
    lui.style.transform = 'translate(' + fin + 'px,110px)';
    const D = 460,
      E = 'cubic-bezier(.3,.6,.35,1)';
    anime(
      lui,
      [
        { transform: 'translate(' + (fin + D) + 'px,110px)' },
        { transform: 'translate(' + fin + 'px,110px)' },
      ],
      { duration: 1150, easing: E },
    );
    anime(
      roue,
      [{ transform: 'rotate(' + D / 65 + 'rad)' }, { transform: 'rotate(0)' }],
      { duration: 1150, easing: E },
    );
    anime(
      $('#toi'),
      [{ transform: 'none' }, { transform: 'translateX(-9px)' }, { transform: 'none' }],
      { duration: 420, delay: 1010, easing: 'ease-out', fill: 'none' },
    );
    // Toi à côté de ton coach : le mot se pose quand les deux se touchent.
    anime(
      $('#sceau'),
      [
        { opacity: 0, transform: 'scale(1.7) rotate(-6deg)' },
        { opacity: 1, transform: 'none' },
      ],
      {
        duration: 380,
        delay: 1080,
        easing: 'cubic-bezier(.3,1.5,.5,1)',
        fill: 'backwards',
      },
    );
    $('.ferme', dlg).onclick = $('#r-fin').onclick = () => dlg.close();
    $('#r-nom').focus();
  }
  ecoute(dlg, 'click', (e) => {
    if (e.target === dlg) dlg.close();
  });

  /* ---------- Passage du noir à l'or ---------- */
  function monde(coach, ev) {
    const but = coach ? L.c : 0,
      va = () => scrollTo({ top: but, behavior: 'instant' });
    if (doux) {
      va();
      return;
    }
    const b = (ev?.currentTarget || $('#m-coach')).getBoundingClientRect(),
      x = b.left + b.width / 2,
      y = b.top + b.height / 2,
      V = $('#vague');
    V.style.visibility = 'visible';
    V.style.background = coach ? '#E5B547' : '#0A0A0A';
    anime(
      V,
      [
        { clipPath: 'circle(0 at ' + x + 'px ' + y + 'px)' },
        { clipPath: 'circle(150vmax at ' + x + 'px ' + y + 'px)' },
      ],
      { duration: 620, easing: 'cubic-bezier(.6,0,.3,1)' },
    ).onfinish = () => {
      va();
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          anime(V, [{ opacity: 1 }, { opacity: 0 }], { duration: 260 }).onfinish = () => {
            V.style.visibility = 'hidden';
            V.getAnimations().forEach((a) => a.cancel());
          };
        }),
      );
    };
  }

  /* ---------- 仲間 : deux signes se rejoignent, le groupe apparaît dedans, on entre ---------- */
  const mot = $('#mot'),
    trio = $('#trio'),
    mur = $('#mur'),
    esprit = $('#esprit'),
    plume = mot.getContext('2d'),
    signes = [new Path2D(SIGNES.naka), new Path2D(SIGNES.ma)],
    PILIER = [143, 500, 190, 730]; // le montant gauche de 間 : c'est par lui qu'on entre
  let cercle = null,
    source = '',
    vuMot = -1,
    tourne = false;
  function dessine(p) {
    const W = mot.clientWidth,
      H = mot.clientHeight,
      dpr = Math.min(2, devicePixelRatio || 1),
      debout = W < 821 && H > W;
    if (mot.width !== Math.round(W * dpr) || mot.height !== Math.round(H * dpr)) {
      mot.width = Math.round(W * dpr);
      mot.height = Math.round(H * dpr);
    }
    const url = debout ? mot.dataset.haut : mot.dataset.large;
    if (source !== url) {
      source = url;
      const im = new Image();
      im.onload = () => {
        if (source !== url || signal.aborted) return;
        cercle = im;
        vuMot = -1;
        suitMot();
      };
      im.src = url;
    }
    // Au Japon le mot se lit aussi de haut en bas : c'est le sens du téléphone.
    const suivant = debout ? [0, 800] : [1000, 0],
      [bl, bh, bx, by] = debout ? [978, 1575, 478, 895] : [1970, 770, 974, 499],
      e = Math.min((W * (debout ? 0.56 : 0.58)) / bl, (H * (debout ? 0.4 : 0.37)) / bh),
      my = H * (debout ? 0.35 : 0.36),
      ecart = (1 - clamp(p / 0.17)) ** 3 * (debout ? H : W) * 0.62,
      z = ss(0.56, 0.86, p),
      K = 1.12 * Math.max(W / (PILIER[2] * e), H / (PILIER[3] * e)),
      k = Math.exp(z * Math.log(K)),
      fx = suivant[0] + PILIER[0],
      fy = suivant[1] + PILIER[1],
      vers = ss(0, 0.7, z),
      px = lerp(W / 2 + (fx - bx) * e, W / 2, vers),
      py = lerp(my + (fy - by) * e, H / 2, vers),
      c = plume;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.save();
    if (z < 1 || !cercle) {
      const deux = new Path2D();
      signes.forEach((s, i) => {
        const o = (i ? 1 : -1) * ecart,
          x = px + (i * suivant[0] - fx) * e * k + (debout ? 0 : o),
          y = py + (i * suivant[1] - fy) * e * k + (debout ? o : 0);
        deux.addPath(s, new DOMMatrix([e * k, 0, 0, e * k, x, y]));
      });
      c.clip(deux);
    }
    if (cercle) {
      const r = Math.max(W / cercle.width, H / cercle.height) * lerp(1.16, 1, z),
        w = cercle.width * r,
        g = cercle.height * r;
      c.drawImage(cercle, (W - w) / 2, (H - g) / 2, w, g);
    }
    const plein = cercle ? 1 - ss(0.4, 0.53, p) : 1,
      nuit = ss(0.88, 0.95, p) * 0.66;
    if (plein) {
      c.globalAlpha = plein;
      c.fillStyle = '#E5B547';
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    if (nuit) {
      c.fillStyle = 'rgba(10,10,10,' + nuit + ')';
      c.fillRect(0, 0, W, H);
    }
    c.restore();
    pose(esprit, 'x', bl * e);
    pose(esprit, 'y', my + (bh * e) / 2);
    pose(esprit, 's', ss(0.15, 0.2, p) * (1 - ss(0.38, 0.43, p)));
    pose(esprit, 'n', ss(0.2, 0.27, p) * (1 - ss(0.5, 0.56, p)));
    pose(esprit, 'g', ss(0.9, 0.97, p));
  }
  function suitMot() {
    if (tourne) return;
    tourne = true;
    const image = () => {
      if (signal.aborted) return;
      let but = clamp((scrollY - L.n + L.v * 0.32) / (L.v * 3.32));
      if (doux) but = but < 0.62 ? 0.32 : 1;
      if (vuMot < 0 || doux || Math.abs(but - vuMot) < 0.0004) vuMot = but;
      else vuMot += (but - vuMot) * 0.16;
      dessine(vuMot);
      if (vuMot === but) tourne = false;
      else requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  }

  /* ---------- Scroll du DOM : bascule, carte, quai, en-tête ---------- */
  const carte = $('#carte');
  let dos = false,
    tilt = [0, 0];
  function carteTourne(an) {
    carte.classList.toggle('anime', !!an);
    const r = carte.getBoundingClientRect(),
      u = clamp((innerHeight - r.top) / (innerHeight * 0.75)),
      e = 1 - ss(0, 1, u);
    carte.style.setProperty('--rx', doux ? 0 : (e * 38 + tilt[1]).toFixed(2));
    carte.style.setProperty(
      '--ry',
      ((dos ? 180 : 0) + (doux ? 0 : -e * 70 + tilt[0])).toFixed(2),
    );
  }
  let att = false;
  function defile() {
    att = false;
    if (signal.aborted) return;
    const y = scrollY,
      { v } = L,
      p = clamp((y - L.b) / (v * 1.35));
    pose($('#bascule'), 'r', p < 1 ? p * p * (3 - 2 * p) * 74 : 80);
    $('.etiquettes').style.visibility = y > L.s + v * 0.2 ? 'hidden' : '';
    const or = y > L.c - 40 || (p > 0.56 && y >= L.b);
    html.classList.toggle('or', or);
    html.classList.toggle('solide', (y > L.f + 60 && y < L.b - 4) || y > L.c - 4);
    $('#m-sport').setAttribute('aria-pressed', !or);
    $('#m-coach').setAttribute('aria-pressed', or);
    const q = y > L.m + v * 0.8 && y < L.p - v * 0.5;
    $('#quai').classList.toggle('la', q);
    $('#quai').inert = !q;
    const r = carte.getBoundingClientRect();
    if (r.top < v && r.bottom > 0) carteTourne();
    if (y > L.e - v && y < L.m) etapeAuScroll();
    if (y > L.n - v * 1.5 && y < L.n + v * 4.2) suitMot();
    // Trois gestes : les photos partent écartées, la distance entre elles se referme.
    const g = trio.getBoundingClientRect();
    if (g.top < v * 1.2 && g.bottom > -v * 0.2)
      pose(trio, 'e', doux ? 0 : 1 - ss(0, 1, (v * 0.98 - g.top) / (v * 0.72)));
    const u = mur.getBoundingClientRect();
    if (u.top < v * 1.1 && u.bottom > -v * 0.1)
      pose(mur, 'd', doux ? 0.5 : clamp((v - u.top) / (v + u.height)));
  }
  ecoute(
    window,
    'scroll',
    () => {
      if (!att) {
        att = true;
        requestAnimationFrame(defile);
      }
    },
    { passive: true },
  );

  /* ---------- Titre : la fin de phrase tourne, puis répond aux curseurs ---------- */
  const FINS = [
    'te fera progresser',
    'te comprend vraiment',
    'te pousse à fond',
    't’écoute sans juger',
    'te suit dans la durée',
    'te motive chaque séance',
    'te remet en mouvement',
    'te ressemble',
  ];
  const vue = $('#vue');
  let phrase = FINS[0],
    tourneur = 0,
    change = 0;
  /** Sur téléphone, les fins trop longues pour une ligne laissent la place à une plus courte. */
  const tient = (f) => innerWidth > 480 || f.length <= 20;
  function dis(texte) {
    if (!tient(texte)) texte = 'te ressemble';
    if (texte === phrase) return;
    phrase = texte;
    clearTimeout(change);
    const doucement = { duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' };
    const sortie = anime(
      vue,
      [
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'translateY(-12px)' },
      ],
      { ...doucement, duration: 180 },
    );
    change = setTimeout(
      () => {
        vue.textContent = texte;
        anime(
          vue,
          [
            { opacity: 0, transform: 'translateY(12px)' },
            { opacity: 1, transform: 'none' },
          ],
          doucement,
        );
      },
      sortie ? 180 : 0,
    );
  }
  function repond(axe, v) {
    dis(
      [
        [FINS[3], FINS[7], FINS[2]],
        [FINS[4], FINS[5], FINS[1]],
        [FINS[0], FINS[7], FINS[6]],
      ][axe][v <= 4 ? 0 : v >= 7 ? 2 : 1],
    );
  }
  /** Le mot « Nakama » saute lettre par lettre quand le meilleur coach change. */
  function brille() {
    $$('#nk .l').forEach((e, i) =>
      anime(
        e,
        [
          { transform: 'scale(.6)', opacity: 0.3 },
          { transform: 'scale(1.18)', opacity: 1, offset: 0.5 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 600, delay: i * 60, easing: 'cubic-bezier(.22,1,.36,1)' },
      ),
    );
  }
  function touche() {
    if (N.touche) return;
    N.touche = true;
    clearInterval(tourneur);
    $('#etq-toi').textContent = 'Toi';
  }

  /* ---------- Trois étapes : la carte active s'ouvre ---------- */
  const etapes = $$('.etapes li');
  let survol = false;
  const active = (i) => etapes.forEach((e, k) => e.classList.toggle('actif', k === i));
  function etapeAuScroll() {
    if (survol) return;
    if (innerWidth < 821) {
      const d = etapes.map((e) => {
        const r = e.getBoundingClientRect();
        return Math.abs(r.top + r.height / 2 - innerHeight / 2);
      });
      active(d.indexOf(Math.min(...d)));
      return;
    }
    const r = etapes[0].getBoundingClientRect(),
      u = (innerHeight * 0.62 - r.top) / (innerHeight * 0.75);
    active(u < 0.33 ? 0 : u < 0.72 ? 1 : 2);
  }

  /* ---------- Vidéos : elles ne tournent que lorsqu'on les voit ---------- */
  const leve = () =>
    $$('#leve .l').forEach((e, i) =>
      anime(
        e,
        [
          { opacity: 0, transform: 'translateY(28px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 550, delay: i * 40, easing: 'cubic-bezier(.22,1,.36,1)' },
      ),
    );
  const vues = new IntersectionObserver(
    (L2) =>
      L2.forEach(({ target, isIntersecting }) => {
        if (doux) return;
        if (!isIntersecting) {
          target.pause();
          return;
        }
        if (target.dataset.film === 'lettres') leve();
        target.play().catch(() => {});
      }),
    { threshold: 0.15 },
  );

  /* ---------- Départ ---------- */
  let reveille = null,
    taille = null;
  function depart(d) {
    if (d?.v) Object.assign(S, d);
    N.v = S.v;
    ecoute(racine, 'input', (e) => {
      const t = e.target;
      if (t.dataset.v) {
        S.v[t.dataset.v] = +t.value;
        touche();
        repond(+t.dataset.v, +t.value);
      }
      if (t.dataset.v) {
        /* déjà pris en compte */
      } else if (t.dataset.k) S[t.dataset.k] = t.dataset.k === 'bud' ? +t.value : t.value;
      else if (t.id === 'prix') {
        S.prix = +t.value;
        tarif();
        return;
      } else if (t.id === 'nb' || t.id === 'ta') {
        S[t.id] = +t.value;
        calc();
        return;
      } else return;
      calcule();
    });
    ecoute(racine, 'click', (e) => {
      const r = e.target.closest('[data-resa]'),
        l = e.target.closest('.ligne');
      if (r) reserve(liste[+r.dataset.resa]);
      if (l) reserve(liste.find((c) => c.id === +l.parentNode.dataset.id));
    });
    $('.onglets').innerHTML =
      ONG.map(([n]) => '<button type="button" role="tab">' + n + '</button>').join('') +
      '<i aria-hidden="true"></i>';
    $$('.onglets button').forEach((b, i) => {
      b.onclick = () => onglet(i);
      b.onkeydown = (e) => {
        const k = { ArrowRight: 1, ArrowLeft: 3 }[e.key];
        if (k) onglet((i + k) % 4, true);
      };
    });
    $('.formules').innerHTML = FO.map(
      ([n]) => '<button type="button" role="radio">' + n + '</button>',
    ).join('');
    $$('.formules button').forEach((b, i) => {
      b.onclick = () => {
        S.formule = i;
        formule();
      };
      b.onkeydown = (e) => {
        const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 2 }[e.key];
        if (k) {
          e.preventDefault();
          S.formule = (i + k) % 3;
          formule();
          $$('.formules button')[S.formule].focus();
        }
      };
    });
    etapes.forEach((e, i) => {
      e.onpointerenter = (ev) => {
        if (ev.pointerType !== 'mouse') return;
        survol = true;
        active(i);
      };
      e.onpointerleave = () => {
        survol = false;
      };
    });
    $$('video').forEach((e) => {
      e.muted = true;
      vues.observe(e);
      if (e.dataset.film === 'lettres')
        e.onended = () => {
          leve();
          setTimeout(() => !signal.aborted && e.play().catch(() => {}), 1200);
        };
    });
    if (d) touche();
    else $('#etq-toi').textContent = 'Toi';
    if (!doux && !d)
      tourneur = setInterval(() => {
        if (scrollY < innerHeight * 0.4 && !document.hidden) {
          const possibles = FINS.filter(tient);
          dis(possibles[(possibles.indexOf(phrase) + 1) % possibles.length]);
        }
      }, 3400);
    $('#m-sport').onclick = (e) => monde(false, e);
    $('#m-coach').onclick = (e) => monde(true, e);
    const tourne = () => {
      dos = !dos;
      $('#retourne').textContent = dos
        ? 'Revenir à sa carte'
        : 'Voir ce qui est contrôlé';
      carteTourne(true);
    };
    $('#retourne').onclick = carte.onclick = tourne;
    $('.scene3d').onpointermove = (e) => {
      if (e.pointerType !== 'mouse' || carte.classList.contains('anime')) return;
      const r = $('.scene3d').getBoundingClientRect();
      tilt = [
        ((e.clientX - r.left) / r.width - 0.5) * 22,
        (0.5 - (e.clientY - r.top) / r.height) * 18,
      ];
      carteTourne();
    };
    $('.scene3d').onpointerleave = () => {
      tilt = [0, 0];
      carteTourne(true);
    };
    carte.ontransitionend = () => carte.classList.remove('anime');
    $('#prix').value = S.prix;
    $('#nb').value = S.nb;
    $('#ta').value = S.ta;
    calcule();
    tarif();
    calc();
    formule(0);
    mesure();
    onglet(1);
    defile();
    let lg = innerWidth;
    taille = new ResizeObserver(() => {
      mesure();
      defile();
      if (innerWidth !== lg) {
        lg = innerWidth;
        onglet($$('.onglets button').findIndex((b) => b.ariaSelected === 'true'));
      }
    });
    taille.observe(racine);
    document.fonts?.ready.then(() => {
      mesure();
      onglet($$('.onglets button').findIndex((b) => b.ariaSelected === 'true'));
    });
    // L'entrée « NAKAMA » couvre le chargement de la 3D, jamais plus. Une fois par session.
    let vu = false;
    try {
      vu = sessionStorage.getItem('nakama_entree_vue') === '1';
    } catch {
      /* stockage indisponible */
    }
    const t0 = performance.now(),
      entre = () => {
        if (N.entre) return;
        N.entre = true;
        html.classList.add('entre');
        try {
          sessionStorage.setItem('nakama_entree_vue', '1');
        } catch {
          /* stockage indisponible */
        }
        if (!d) setTimeout(brille, 250);
      };
    if (vu || doux) entre();
    else setTimeout(entre, 2600);
    const secours = setTimeout(() => html.classList.remove('attente'), 2500);
    import('./terrain')
      .then((m) => {
        if (signal.aborted) return;
        html.classList.add('gl');
        mesure();
        try {
          reveille = m.demarre($('#terrain'), N, doux).reveille;
        } catch (e) {
          html.classList.remove('gl');
          console.warn('Terrain 3D indisponible', e.message);
        }
      })
      .catch(() => {})
      .finally(() => {
        clearTimeout(secours);
        if (signal.aborted) return;
        html.classList.remove('attente');
        mesure();
        defile();
        setTimeout(entre, Math.max(0, 1500 - (performance.now() - t0)));
      });
    ecoute(window, 'pagehide', garde);
    ecoute(document, 'visibilitychange', garde);
  }
  // Les réglages du visiteur l'attendent à son retour, sur son seul appareil.
  function garde() {
    try {
      localStorage.setItem('nakama-reglages', JSON.stringify(S));
    } catch {
      /* stockage indisponible */
    }
  }
  let repris = null;
  try {
    const d = JSON.parse(localStorage.getItem('nakama-reglages'));
    if (
      d &&
      OBJ[d.obj] &&
      SPO[d.spo] &&
      LIEU[d.lieu] &&
      BUD[d.bud] &&
      FO[d.formule] &&
      d.v?.length === 3
    )
      repris = d;
  } catch {
    /* premier passage */
  }
  depart(repris);
  return () => {
    garde();
    clearInterval(tourneur);
    vues.disconnect();
    fin.abort();
    taille?.disconnect();
  };
}
