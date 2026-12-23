// Le terrain : un sol de salle, trois lignes, un palet blanc par réglage (toi), un disque d'or par coach.
// Tout est une fonction du scroll (h : sortie de l'accueil, t : traversée, s : score), sauf ce qui tombe, qui a son propre temps.
import * as T from 'three';

const OR = 0xe5b547,
  NOIR = 0x0a0a0a,
  BLANC = 0xf5f5f5;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => {
  x = clamp((x - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const R = 2.1; // rayon des grands disques
const PORTES = [14, 36, 58]; // où ils se dressent
const FIN = PORTES[2] + R; // où le dernier retombe, autour de toi
// Lent quand un coach se présente, rapide quand on passe dans son disque : le texte ne croise jamais l'or.
const ROUTE = [
  [0, 2],
  [0.258, 10.5],
  [0.382, 24.5],
  [0.567, 32.5],
  [0.691, 46.8],
  [0.82, 54],
  [0.9, FIN],
  [1, FIN],
];
const route = (t) => {
  for (let i = 1; i < ROUTE.length; i++)
    if (t <= ROUTE[i][0]) {
      const [a, x] = ROUTE[i - 1],
        [b, y] = ROUTE[i];
      return lerp(x, y, (t - a) / (b - a));
    }
  return FIN;
};
const saut = (x) =>
  PORTES.reduce((m, p) => Math.max(m, 1.78 * (1 - ((x - p) / 1.76) ** 2)), 0);

// Profil d'un disque de fonte : jante, creux où le nom est gravé, moyeu. Rayon 1, trou de 0.62.
function disque() {
  const h = 0.15,
    c = 0.11,
    b = 0.022,
    p = [];
  const coin = (x, y, sx, sy, ex) => {
    for (let i = 0; i <= 3; i++) {
      const a = ((i / 3) * Math.PI) / 2;
      const u = ex ? Math.cos(a) : Math.sin(a),
        v = ex ? Math.sin(a) : Math.cos(a);
      p.push([x + sx * b * u, y + sy * b * v]);
    }
  };
  p.push([1, -h + b + 0.01], [1, h - b - 0.01]);
  coin(1 - b, h - b, 1, 1, true);
  p.push(
    [0.93, h],
    [0.915, h - 0.005],
    [0.9, c + 0.004],
    [0.89, c],
    [0.735, c],
    [0.725, c + 0.004],
    [0.71, h - 0.005],
    [0.695, h],
  );
  coin(0.62 + b, h - b, -1, 1, false);
  p.push([0.62, h - b - 0.01], [0.62, -h + b + 0.01]);
  coin(0.62 + b, -h + b, -1, -1, true);
  p.push([0.695, -h], [0.93, -h]);
  coin(1 - b, -h + b, 1, -1, false);
  p.push([1, -h + b + 0.01]);
  return new T.LatheGeometry(
    p.map(([x, y]) => new T.Vector2(x, y)),
    96,
  );
}
function palet() {
  const r = 0.45,
    h = 0.1,
    b = 0.025,
    p = [
      [0, h - 0.012],
      [r * 0.66, h - 0.012],
      [r * 0.7, h],
    ];
  for (let i = 0; i <= 4; i++) {
    const a = Math.PI / 2 - ((i / 4) * Math.PI) / 2;
    p.push([r - b + b * Math.cos(a), h - b + b * Math.sin(a)]);
  }
  p.push([r, -h + 0.01], [r - 0.01, -h], [0, -h]);
  return new T.LatheGeometry(
    p.reverse().map(([x, y]) => new T.Vector2(x, y)),
    64,
  );
}
function caoutchouc() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#151515';
  g.fillRect(0, 0, 512, 512);
  let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 2600; i++) {
    const q = rnd();
    g.fillStyle = q > 0.965 ? '#3a3019' : q > 0.6 ? '#1e1e1e' : '#0d0d0d';
    g.beginPath();
    g.ellipse(
      rnd() * 512,
      rnd() * 512,
      0.6 + rnd() * 2,
      0.5 + rnd() * 1.3,
      rnd() * 3,
      0,
      7,
    );
    g.fill();
  }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(70, 70);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function demarre(canvas, N, doux) {
  const r = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFShadowMap;
  const S = new T.Scene();
  S.background = new T.Color(NOIR);
  S.fog = new T.Fog(NOIR, 16, 52);
  const cam = new T.PerspectiveCamera(34, 1, 0.1, 160);

  // Reflets : deux panneaux de lumière dans une pièce noire.
  {
    const e = new T.Scene(),
      p = new T.PMREMGenerator(r);
    e.add(
      new T.Mesh(
        new T.BoxGeometry(20, 12, 20),
        new T.MeshBasicMaterial({ color: 0x0c0b09, side: T.BackSide }),
      ),
    );
    const pan = (w, h, i, x, y, z) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({
          color: new T.Color(i, i * 0.97, i * 0.9),
          side: T.DoubleSide,
        }),
      );
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      e.add(m);
    };
    pan(9, 4, 4.8, -3, 5.6, 2);
    pan(2, 7, 2.6, 9, 1, 4);
    pan(7, 2, 2.4, 2, 2, -9.5);
    pan(2, 6, 2.4, -9.5, 1, -2);
    S.environment = p.fromScene(e, 0.04).texture;
    S.environmentIntensity = 1.05;
    p.dispose();
  }

  const lampe = new T.SpotLight(0xffffff, 2.1, 0, 0.74, 1, 0);
  lampe.castShadow = true;
  lampe.shadow.mapSize.set(2048, 2048);
  lampe.shadow.radius = 5;
  lampe.shadow.bias = -0.0004;
  lampe.shadow.normalBias = 0.02;
  lampe.shadow.camera.near = 4;
  lampe.shadow.camera.far = 40;
  S.add(lampe, lampe.target, new T.HemisphereLight(0xffffff, 0x111111, 0.3));

  const sol = new T.Mesh(
    new T.PlaneGeometry(320, 320),
    new T.MeshStandardMaterial({
      map: caoutchouc(),
      roughness: 0.9,
      envMapIntensity: 0.25,
    }),
  );
  sol.rotation.x = -Math.PI / 2;
  sol.receiveShadow = true;
  S.add(sol);
  const peint = (c) =>
    new T.MeshStandardMaterial({ color: c, roughness: 0.75, envMapIntensity: 0.3 });
  const mOr = peint(OR),
    mGris = peint(0x2c2c2c);
  mOr.transparent = mGris.transparent = true;
  const bande = (l, w, m, y) => {
    const b = new T.Mesh(new T.PlaneGeometry(l, w), m);
    b.rotation.x = -Math.PI / 2;
    b.position.y = y;
    b.receiveShadow = true;
    return b;
  };
  // Marquage du terrain, en gris
  for (const [x, z, a] of [
    [FIN, 0, 5.2],
    [25, 0, 3.6],
  ]) {
    const c = new T.Mesh(new T.RingGeometry(a - 0.05, a + 0.05, 128), mGris);
    c.rotation.x = -Math.PI / 2;
    c.position.set(x, 0.006, z);
    c.receiveShadow = true;
    S.add(c);
  }
  for (const x of [25, 47, 69]) {
    const l = bande(0.1, 60, mGris, 0.006);
    l.position.x = x;
    S.add(l);
  }
  // Les trois lignes : pleine, pointillée, double
  const voies = [0, 1, 2].map(() => {
    const g = new T.Group();
    S.add(g);
    return g;
  });
  voies[0].add(bande(300, 0.12, mOr, 0.012));
  {
    const g = new T.PlaneGeometry(1, 0.12);
    g.rotateX(-Math.PI / 2);
    const d = new T.InstancedMesh(g, mOr, 222),
      m = new T.Matrix4();
    for (let i = 0; i < 222; i++)
      d.setMatrixAt(i, m.makeTranslation((i - 111) * 1.35 + 0.2, 0.012, 0));
    d.receiveShadow = true;
    d.frustumCulled = false;
    voies[1].add(d);
  }
  for (const z of [-0.05, 0.05]) {
    const b = bande(300, 0.045, mOr, 0.012);
    b.position.z = z;
    voies[2].add(b);
  }

  const gD = disque(),
    gP = palet(),
    gT = new T.RingGeometry(0.737, 0.888, 96);
  gT.rotateX(-Math.PI / 2);
  const mD = new T.MeshStandardMaterial({ color: OR, metalness: 0.62, roughness: 0.34 });
  const mP = new T.MeshStandardMaterial({
    color: BLANC,
    roughness: 0.42,
    envMapIntensity: 0.8,
  });
  // Un disque : g (place) > a (cap) > i (inclinaison) > m (rotation propre)
  const fonte = () => {
    const g = new T.Group(),
      a = new T.Group(),
      i = new T.Group(),
      m = new T.Mesh(gD, mD);
    m.castShadow = m.receiveShadow = true;
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    const e = new T.Mesh(
      gT,
      new T.MeshStandardMaterial({
        map: t,
        transparent: true,
        roughness: 0.6,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        envMapIntensity: 0.3,
      }),
    );
    e.position.y = 0.1125;
    m.add(e);
    i.add(m);
    a.add(i);
    g.add(a);
    S.add(g);
    return { g, a, i, m, c, t, txt: '' };
  };
  const grave = (d, nom, pct) => {
    const k = nom + pct;
    if (d.txt === k) return;
    d.txt = k;
    const g = d.c.getContext('2d'),
      o = 512;
    g.clearRect(0, 0, 1024, 1024);
    g.fillStyle = '#0A0A0A';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 62px ' + N.police + ', Arial, sans-serif';
    try {
      g.fontStretch = 'expanded';
    } catch {
      /* police normale */
    }
    const arc = (s, bas) => {
      const ray = (512 * 0.8125) / 0.888,
        L = [...s].map((x) => g.measureText(x).width + 5),
        tot = L.reduce((x, y) => x + y, 0);
      let a = -tot / 2;
      [...s].forEach((x, i) => {
        const q = (a + L[i] / 2) / ray;
        a += L[i];
        g.save();
        g.translate(o, o);
        g.rotate(bas ? Math.PI - q : q);
        g.translate(0, -ray);
        if (bas) g.rotate(Math.PI);
        g.fillText(x, 0, 0);
        g.restore();
      });
    };
    arc(nom, false);
    arc(pct + ' %', true);
    d.t.needsUpdate = true;
  };
  const petits = [0, 1, 2].map(() => ({
    ...fonte(),
    x: 14,
    th: Math.PI / 2,
    sp: 0,
    ph: 0,
    t0: 0,
    x0: 14,
    x1: 14,
    th0: Math.PI / 2,
  }));
  // Le visage du coach remplit le trou du disque, puis s'ouvre en iris quand la pile arrive.
  const gV = new T.CircleGeometry(0.632, 72);
  gV.rotateX(-Math.PI / 2);
  const images = new T.TextureLoader();
  const visage = (d) => {
    d.u = { carte: { value: null }, ouvre: { value: 0 }, jour: { value: 0 } };
    const e = new T.Mesh(
      gV,
      new T.ShaderMaterial({
        uniforms: d.u,
        transparent: true,
        vertexShader:
          'varying vec2 p; void main(){ p = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: [
          'uniform sampler2D carte; uniform float ouvre; uniform float jour; varying vec2 p;',
          'void main(){',
          '  float d = distance(p, vec2(0.5)) * 2.0;',
          '  float f = fwidth(d);',
          '  float a = smoothstep(ouvre - f, ouvre + f, d);',
          '  if (a < 0.01) discard;',
          '  vec3 c = texture2D(carte, (p - 0.5) * 0.9 + vec2(0.5, 0.515)).rgb;',
          '  float bord = 1.0 - smoothstep(ouvre + 0.05 - f, ouvre + 0.05 + f, d);',
          '  c = mix(c, vec3(0.78, 0.46, 0.063), bord * step(0.002, ouvre));',
          '  gl_FragColor = vec4(c * jour, a);',
          '  #include <colorspace_fragment>',
          '}',
        ].join('\n'),
      }),
    );
    e.visible = false;
    d.m.add(e);
    return Object.assign(d, { visage: e, photo: '' });
  };
  const montre = (d, url) => {
    if (d.photo === url) return;
    d.photo = url;
    images.load(url, (t) => {
      if (d.photo !== url || N.signal.aborted) return t.dispose();
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 8;
      d.u.carte.value?.dispose();
      d.u.carte.value = t;
      d.visage.visible = true;
      sale = 4;
    });
  };
  const portes = [0, 1, 2].map(() => visage(fonte()));
  const palets = [0, 1, 2].map(() => {
    const m = new T.Mesh(gP, mP);
    m.castShadow = m.receiveShadow = true;
    S.add(m);
    return m;
  });

  // Cent blocs, cent points
  const blocs = new T.InstancedMesh(
    new T.BoxGeometry(1, 1, 1),
    new T.MeshStandardMaterial({ roughness: 0.38, metalness: 0.45 }),
    100,
  );
  blocs.castShadow = blocs.receiveShadow = true;
  blocs.frustumCulled = false;
  for (let i = 0; i < 100; i++) blocs.setColorAt(i, new T.Color(OR));
  S.add(blocs);
  const cOr = new T.Color(OR),
    cPerdu = new T.Color(0x242424),
    cT = new T.Color(),
    O = new T.Object3D();

  let ratio = 0,
    lent = 0,
    W = 12,
    LS = 1.75,
    unite = W / 9,
    taille = 0.5,
    haut = false,
    vw = 1,
    vh = 1,
    eRow = 0.1,
    hero = { p: new T.Vector3(0, 8.2, 9.2), fov: 34, oy: 0 };
  const V = new T.Vector3();
  const vise = (p, c, fov, ox, oy) => {
    cam.fov = fov;
    cam.position.copy(p);
    cam.lookAt(c);
    cam.setViewOffset(vw, vh, -ox * vw, -oy * vh, vw, vh);
    cam.updateMatrixWorld();
  };
  const ecran = (x, y, z) => {
    V.set(x, y, z).project(cam);
    return [((V.x + 1) / 2) * vw, ((1 - V.y) / 2) * vh];
  };
  const zero = new T.Vector3();

  function taillePage() {
    vw = innerWidth;
    vh = canvas.clientHeight || innerHeight;
    haut = vw / vh < 0.82;
    ratio = Math.min(devicePixelRatio || 1, ratio || (haut ? 2 : 1.75));
    r.setPixelRatio(ratio);
    r.setSize(vw, vh, false);
    cam.aspect = vw / vh;
    const z = N.zone(); // rectangle réservé aux lignes dans l'accueil
    hero.fov = 34;
    hero.oy = (z.top + z.height / 2) / vh - 0.5;
    vise(hero.p, zero, hero.fov, 0, hero.oy);
    const v1 = ecran(0, 0, -1)[1],
      v2 = ecran(0, 0, 1)[1];
    LS = clamp(z.height / 3 / ((v2 - v1) / 2), 0.5, 2.6);
    const h1 = ecran(-1, 0, LS)[0],
      h2 = ecran(1, 0, LS)[0];
    W = Math.min(z.piste / ((h2 - h1) / 2), 14);
    unite = W / 9;
    taille = unite * (haut ? 0.7 : 0.54);
    const pos = [-LS, 0, LS].map((q) => {
      const a = ecran(-W / 2, 0, q),
        b = ecran(W / 2, 0, q);
      return { x: a[0], w: b[0] - a[0], y: a[1] };
    });
    N.placeVoies(pos, (taille * 1.2 * 0.45 * 2 * pos[1].w) / W);
    pal.forEach((p, i) => {
      p.x = X(N.v[i]);
      p.vx = 0;
    });
    petits.forEach((d) => {
      if (d.ph === 0 && d.cible != null) d.x = d.x0 = d.x1 = X(d.cible);
    });
    sale = 4;
  }
  const X = (v) => ((v - 1) / 9 - 0.5) * W;
  const pal = [0, 1, 2].map(() => ({ x: 0, vx: 0 }));
  let sale = 4,
    intro = doux ? 9 : 0,
    chute = 0,
    attente = 0,
    choc = -1,
    der = 0,
    sy = scrollY,
    lx = 0,
    ly = 0,
    plx = 0,
    ply = 0,
    visible = true,
    premier = true;

  // Le meilleur coach a changé : chaque disque se relève, roule jusqu'à sa place, retombe.
  function roule(b, pct, now) {
    petits.forEach((d, i) => {
      const c = b[i];
      if (d.nom === N.top[0].nom && d.cible === c) {
        grave(d, N.top[0].nom, pct);
        return;
      }
      d.nom = N.top[0].nom;
      d.cible = c;
      d.x1 = X(c);
      d.x0 = d.x;
      d.th0 = d.th;
      d.t0 = now + (premier ? 700 : 0) + i * 80;
      d.ph = 1;
      d.pct = pct;
      d.tr = null;
      if (doux) {
        d.x = d.x1;
        d.th = 0;
        d.ph = 0;
        grave(d, d.nom, pct);
      }
    });
    premier = false;
    sale = 4;
  }
  const chuteAngle = (t) => (t < 0.5 ? (Math.PI / 2) * (1 - (t / 0.5) ** 2.4) : 0);
  const tremble = (t) => {
    const u = t - 0.5;
    if (u <= 0 || u > 1.1) return [0, 0, 0];
    const A = 0.13 * Math.exp(-4.2 * u) * ss(0, 0.06, u),
      p = 9 * u + 15 * u * u;
    return [A * Math.cos(p), A * Math.sin(p), A];
  };

  function pas(now) {
    if (N.signal.aborted) return;
    requestAnimationFrame(pas);
    const dt = Math.min(0.05, (now - der) / 1000 || 0.016);
    der = now;
    const cible = scrollY;
    const k = doux ? 1 : 1 - Math.exp(-dt * 9);
    if (Math.abs(cible - sy) > 0.3) {
      sy += (cible - sy) * k;
      sale = 3;
    } else sy = cible;
    const P = N.progres(sy);
    if (P.cache) {
      if (visible) {
        visible = false;
      }
      return;
    }
    if (!visible) {
      visible = true;
      sale = 3;
    }
    let { h, t, s } = P;
    if (doux) {
      h = h > 0.5 ? 1 : 0;
      t = Math.round(t * 3 - 0.5) / 3 + 1 / 6;
      if (P.t > 0.8) t = 1;
      if (P.t < 0.02) t = 0;
      s = s > 0.25 ? 1 : 0;
    }
    if (N.change && N.entre) {
      N.change = false;
      roule(N.top[0].vibe, N.top[0].score.tot, now);
      N.top.slice(0, 3).forEach((c, i) => {
        grave(portes[2 - i], c.nom, c.score.tot);
        montre(portes[2 - i], c.photo);
      });
      sale = 4;
    }
    if (intro < 2 && N.entre) {
      intro += dt;
      sale = 3;
    }
    plx += (lx - plx) * (1 - Math.exp(-dt * 4));
    ply += (ly - ply) * (1 - Math.exp(-dt * 4));
    if (Math.abs(lx - plx) + Math.abs(ly - ply) > 0.004) sale = 2;

    // Tant que personne n'a touché aux curseurs, le premier palet montre qu'il glisse.
    if (!N.touche && intro >= 2 && h < 0.02 && !doux) attente += dt;
    const u = (attente % 6) - 1,
      signe =
        attente > 0 && attente < 18 && u > 0 && u < 1.6
          ? Math.sin((u / 1.6) * Math.PI) * unite * 1.1
          : 0;
    // Palets : ressort vers le réglage choisi
    pal.forEach((p, i) => {
      const c = X(N.v[i]) + (i === 0 && !N.touche ? signe : 0),
        a = 260 * (c - p.x) - 26 * p.vx;
      if (doux) {
        p.x = c;
        return;
      }
      p.vx += a * dt;
      p.x += p.vx * dt;
      if (Math.abs(c - p.x) > 0.001 || Math.abs(p.vx) > 0.002) sale = 3;
      else {
        p.x = c;
        p.vx = 0;
      }
    });
    // Petits disques
    const RO = taille;
    petits.forEach((d) => {
      if (d.ph) {
        sale = 3;
        const u = (now - d.t0) / 1000;
        if (u > 0) {
          const lon = Math.abs(d.x1 - d.x0),
            Ts = 0.2 * (1 - d.th0 / (Math.PI / 2)) + 0.001,
            Tr = 0.28 + 0.55 * clamp(lon / W);
          if (u < Ts) d.th = lerp(d.th0, Math.PI / 2, ss(0, Ts, u));
          else if (u < Ts + Tr) {
            if (d.txt !== d.nom + d.pct) grave(d, d.nom, d.pct);
            d.th = Math.PI / 2;
            const q = (u - Ts) / Tr,
              e = q < 0.5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2;
            d.x = lerp(d.x0, d.x1, e);
            d.sp = (d.x1 - d.x) / RO;
          } else {
            const f = u - Ts - Tr;
            d.x = d.x1;
            d.sp = 0;
            d.th = chuteAngle(f * 1.35);
            d.tr = tremble(f * 1.35);
            if (f > 1.15) {
              d.ph = 0;
              d.th = 0;
              d.tr = null;
            }
          }
        }
      }
    });
    // Dernier disque de la traversée : il tombe pour de vrai
    const veut = t > 0.893 ? 1.6 : 0;
    if (doux) chute = veut;
    else if (chute < veut) {
      const av = chute;
      chute = Math.min(veut, chute + dt * (chute < 0.5 ? 0.85 : 1));
      if (av < 0.5 && chute >= 0.5) choc = now;
      sale = 3;
    } else if (chute > veut) {
      chute = Math.max(0, Math.min(chute, 0.5) - dt * 1.6);
      sale = 3;
    }
    if (sale <= 0) return;
    sale--;

    // Lignes
    const m = ss(0.15, 0.9, h),
      ls = lerp(LS, 3.1, m);
    voies.forEach((g, i) => {
      g.position.z = (i - 1) * ls;
      if (i === 1) g.scale.x = lerp(clamp(unite / 1.1, 0.3, 1), 1, m);
      g.children.forEach((c) => {
        if (i !== 1) c.scale.y = lerp(unite > 0.6 ? 1 : 0.55, 1.9, m);
        else c.scale.z = lerp(unite > 0.6 ? 1 : 0.55, 1.9, m);
      });
      if (i === 2)
        g.children.forEach((c, j) => {
          c.position.z = (j ? 1 : -1) * lerp(unite > 0.6 ? 0.05 : 0.03, 0.1, m);
        });
    });
    mOr.opacity = mGris.opacity = 1 - ss(0.06, 0.24, s);
    voies.forEach((g) => {
      g.visible = mOr.opacity > 0.01;
    });
    // Palets : trois réglages, puis une seule pile, toi
    const xs = route(t),
      ordre = [1, 0, 2],
      H = 0.33;
    let sous = 0;
    const fond = ss(0.02, 0.16, s);
    ordre.forEach((i, k) => {
      const q = ss(0.2 + k * 0.08, 0.6 + k * 0.08, h),
        e = lerp(taille * 1.2, 1.65, q),
        arr = clamp((intro - k * 0.1) / 0.55),
        tb = 1 - arr,
        y0 = 0.1 * taille + (tb > 0 ? 5 * tb * tb : 0);
      const xk = xs - k * 0.16 * ss(0.98, 1, h),
        y1 = Math.max(k * H, saut(xk) + k * H, sous);
      sous = y1 + H;
      const o = palets[i];
      o.scale.setScalar(e);
      o.position.set(
        lerp(pal[i].x, xs, q),
        lerp(y0, y1 + H / 2, q) + Math.sin(Math.PI * q) * (1.1 + k * 0.5) - fond * 2.2,
        lerp((i - 1) * LS, 0, q),
      );
      o.rotation.z =
        -Math.sin(Math.PI * q) * 0.5 + clamp(-pal[i].vx * 0.012, -0.2, 0.2) * (1 - q);
      o.visible = fond < 0.99;
    });
    // Petits disques : ils se posent sur le palet qui les traverse, puis rentrent dans le sol
    petits.forEach((d, i) => {
      const e = taille,
        dd = Math.abs(pal[i].x - d.x) / e,
        sur = d.ph ? 0 : ss(0.17, 0.3, dd) * (1 - ss(1.25, 1.44, dd)),
        cote = Math.sign(pal[i].x - d.x) || 1,
        w = d.tr || [0, 0, 0],
        des = ss(0.12 + i * 0.06, 0.5 + i * 0.06, h);
      d.g.visible = des < 0.99 && (intro > 0.3 || doux);
      d.g.scale.setScalar(e);
      d.g.position.set(
        d.x,
        e * (Math.sin(d.th) + Math.cos(d.th) * 0.15 + (w[2] || 0) * 0.9 + sur * 0.13) -
          des * e * 2.4,
        (i - 1) * LS,
      );
      d.i.rotation.set(d.th + w[0], 0, w[1] + sur * 0.12 * cote);
      d.m.rotation.y = d.sp;
    });
    // Grands disques
    portes.forEach((d, i) => {
      const f = i === 2 ? chute : 0,
        th = i === 2 ? chuteAngle(f) : Math.PI / 2,
        w = i === 2 ? tremble(f) : [0, 0, 0];
      d.g.visible = h > 0.1 && !(i === 2 && s > 0.035);
      d.a.rotation.y = -Math.PI / 2;
      d.g.scale.setScalar(R);
      const reste = PORTES[i] - xs;
      d.u.ouvre.value = 1.02 * (1 - ss(1.7, 3.5, reste));
      d.u.jour.value = 1 - 0.9 * ss(9, 26, reste);
      d.visage.visible = !!d.u.carte.value && d.u.ouvre.value < 1;
      d.i.rotation.set(th + w[0], 0, w[1]);
      d.g.position.set(
        PORTES[i] + R * Math.cos(th),
        R * (Math.sin(th) + Math.cos(th) * 0.15 + w[2] * 0.9),
        0,
      );
    });
    // Les cent blocs : l'anneau s'ouvre, se déroule, se range en trois piliers
    blocs.visible = s > 0.035;
    if (blocs.visible) {
      const sc = N.top[0].score,
        G = [
          [45, sc.log],
          [20, sc.perf],
          [35, sc.psy],
        ],
        q = ss(0.1, 0.52, s),
        kap = (1 - q) / (R * 0.81),
        g = ss(0.42, 0.66, s),
        eg = haut ? 0 : 5,
        ds = lerp((2 * Math.PI * R * 0.81) / 100, eRow, q);
      let n = 0;
      G.forEach(([max, a], j) => {
        for (let b = 0; b < max; b++, n++) {
          const pt = b < a,
            u = (n - 49.5 + (j - 1) * eg * g) * ds,
            an = kap * u,
            x = kap > 1e-4 ? (Math.cos(an) - 1) / kap + (1 - q) * R * 0.81 : 0,
            z = kap > 1e-4 ? Math.sin(an) / kap : u,
            vit = ss(0.6 + n * 0.0016, 0.74 + n * 0.0016, s),
            bas = pt ? 1 : 1 - vit * 0.9;
          let px = FIN + x,
            pz = z;
          if (haut) {
            const lar = 44 * eRow;
            px = lerp(px, FIN + (1 - j) * 3.3, g);
            pz = lerp(pz, -lar / 2 + b * eRow, g);
          }
          const lev = pt ? Math.sin(Math.PI * vit) * 0.35 : 0;
          O.position.set(px, 0.3 * bas + lev, pz);
          O.rotation.set(0, -an * (haut ? 1 - g : 1), 0);
          O.scale.set(
            lerp(0.8, haut ? 0.75 : 1.15, q),
            0.6 * bas,
            Math.max(0.02, ds * 0.8),
          );
          O.updateMatrix();
          blocs.setMatrixAt(n, O.matrix);
          blocs.setColorAt(n, cT.copy(pt ? cOr : cPerdu).lerp(cOr, pt ? 0 : 1 - vit));
        }
      });
      blocs.instanceMatrix.needsUpdate = true;
      blocs.instanceColor.needsUpdate = true;
    }

    // Caméra
    const D = haut ? 10.5 : 8.2,
      e = ss(0.1, 1, h),
      cx = xs - D,
      passe = PORTES.reduce((a, p) => Math.max(a, 1 - Math.abs(cx - p) / 3.2), 0),
      cy = lerp(3.4, 2.15, ss(0, 1, passe));
    const p = hero.p.clone().lerp(V.set(cx, cy, 0), e),
      c = new T.Vector3().lerp(new T.Vector3(xs + 6, 1.3, 0), e);
    const hs = ss(0, 0.34, s);
    const pS = new T.Vector3(FIN - (haut ? 7.4 : 7), haut ? 14 : 8.4, 0),
      cS = new T.Vector3(FIN + 0.1, 0, 0);
    p.lerp(pS, hs);
    c.lerp(cS, hs);
    if (choc > 0) {
      const u = (now - choc) / 1000;
      if (u < 0.5) {
        p.y += 0.07 * Math.exp(-9 * u) * Math.sin(62 * u);
        sale = Math.max(sale, 2);
      } else choc = -1;
    }
    if (!doux) {
      p.z += plx * 0.5 * e;
      p.y += ply * 0.25 * e;
    }
    const fov = lerp(lerp(hero.fov, haut ? 52 : 40, e), haut ? 46 : 40, hs),
      tr = e * (1 - hs);
    vise(
      p,
      c,
      fov,
      haut ? 0 : tr * (vw < 1300 ? 0.2 : 0.16),
      lerp(hero.oy, haut ? -0.17 : 0, e) * (1 - hs) + hs * (haut ? 0.1 : 0.07),
    );
    // Étiquettes « Toi » et le prénom du coach
    {
      const montre = clamp((intro - 1.1) / 0.4) * (1 - ss(0.02, 0.09, h)),
        enBas = ss(0.86, 1, h) * (1 - ss(0.015, 0.05, s));
      const A = ecran(pal[0].x, taille * 0.2, -LS - taille * 0.45),
        B = ecran(
          petits[0].x,
          taille * 0.3 + Math.sin(petits[0].th) * taille * 2,
          -LS - taille,
        ),
        C = ecran(xs, palets[2].position.y + 0.2, 0);
      if (enBas > 0.01) N.placeEtiquettes({ x: C[0], y: C[1] - 12, o: enBas }, null);
      else
        N.placeEtiquettes(
          { x: A[0], y: A[1] - 8, o: montre },
          { x: B[0], y: B[1] - 8, o: montre },
        );
    }
    S.fog.near = lerp(16, 9, e);
    S.fog.far = lerp(52, 44, e);
    const foy = lerp(0, xs, e);
    lampe.target.position.set(foy + e * 1.5 * (1 - hs), 0, 0);
    lampe.position.set(foy - 4 + plx * 3 + e * 1.5 * (1 - hs), 14.5, 4.5 - ply * 3);
    if (s > 0.02) {
      const lar = 2 * p.distanceTo(c) * Math.tan((fov * Math.PI) / 360) * cam.aspect;
      eRow = lar * (haut ? 0.74 / 44 : 0.84 / 110);
      if (s > 0.3)
        N.placePiliers(
          haut
            ? [1, 0, -1].map((j) => ecran(FIN + j * 3.3 + 0.45, 0.62, -22 * eRow))
            : [0, 1, 2].map((j) =>
                ecran(FIN - 0.75, 0, ([0, 45, 65][j] - 49.5 - 0.5 + (j - 1) * 5) * eRow),
              ),
          ss(0.5, 0.7, s),
        );
    }
    r.render(S, cam);
    // Si l'appareil peine, on baisse la finesse plutôt que la fluidité.
    if (dt > 0.026) {
      if (++lent > 40 && ratio > 1) {
        ratio = Math.max(1, ratio - 0.35);
        lent = 0;
        r.setPixelRatio(ratio);
        r.setSize(vw, vh, false);
      }
    } else if (lent) lent--;
  }
  window.addEventListener('resize', taillePage, { signal: N.signal });
  window.addEventListener(
    'pointermove',
    (ev) => {
      if (ev.pointerType !== 'mouse' || doux) return;
      lx = (ev.clientX / vw) * 2 - 1;
      ly = (ev.clientY / vh) * 2 - 1;
    },
    { signal: N.signal },
  );
  N.signal.addEventListener('abort', () => {
    S.traverse((o) => {
      o.geometry?.dispose();
      [o.material].flat().forEach((m) => {
        m?.map?.dispose();
        m?.uniforms?.carte?.value?.dispose();
        m?.dispose();
      });
    });
    S.environment?.dispose();
    r.dispose();
  });
  document.fonts
    ?.load('800 62px ' + N.police)
    .catch(() => {})
    .then(() => {
      [...petits, ...portes].forEach((d) => {
        d.txt = '';
      });
      N.change = true;
      petits.forEach((d) => {
        if (!d.ph && d.nom) grave(d, d.nom, d.pct);
      });
    });
  canvas.addEventListener('webglcontextlost', () => N.perdu());
  taillePage();
  requestAnimationFrame(pas);
  return {
    taillePage,
    reveille: () => {
      sale = 4;
    },
  };
}
