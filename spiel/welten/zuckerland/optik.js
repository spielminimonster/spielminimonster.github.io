// Welt 11: Zuckerland, Spielbild. Naschwelt, hell und weich: Bubblegum, Mint, Schoko, Vanille.
// Kein Import: alle Werkzeuge kommen als `kit` (siehe notizen/welten-format.md). Artnamen tragen das Präfix "zuckerland-".
const BUBBLE = 0xff8ac8;
const MINT = 0x7fffd0;
const SCHOKO = 0x6b3a2a;
const VANILLE = 0xfff0c8;

export default {
  // ------------------------------------------------------------ Himmel und Licht
  look: {
    sky: {
      day: [0x7a78e8, 0xe884d0, 0xffb8dc, 0xffe8d0], // Zuckerwatte-Pastell
      night: [0x1a0e44, 0x3a1a74, 0x6a2a90, 0xa24a9c], // Violett mit Streusel-Sternen
      dusk: 0xffa0c8,
    },
    fog: { day: 0xf2b0d8, night: 0x341a5c, near: 30, far: 100 }, // heller rosa Dunst, niedriger Kontrast
    sun: { day: [0xfff4e0, 2.1], night: [0xe0d0ff, 1.9] },
    hemi: { day: [0xffe4f2, 0xc8a0d8, 1.2], night: [0xc8a8ff, 0x6a4a8a, 1.12] },
    rim: { day: [0xffd0f0, 0.8], night: [0xa8f0e0, 1.0] },
    cloud: { day: [0xfff4fa, 0xf0b0d8, 0.2], night: [0x8a70d0, 0x30184e, 0.3], amount: 0.85 }, // Wolken aus Zuckerwatte
    tint: [0xffb0d8, 0.3],
    stars: 1.4,
    weather: { color: 0xfff0f8, k: 1.5, size: 0.1, vy: -0.45, vx: 0.1, sway: 0.7, amount: 0.65 }, // Streusel rieseln
  },

  // ------------------------------------------------------------ Farben der Natur
  farben: {
    haupt: BUBBLE, akzent: MINT, schatten: SCHOKO,
    nacht: { haupt: 0xc060a0, akzent: 0x9fffe0, schatten: 0x2a1040, rand: 0xffd0f0 },
    laub: [0xc8408a, 0xff6fb8, 0xff9cd0, 0xffd6ec], // Lollipop rosa
    laub2: [0x2aa88a, 0x5fe0b8, 0x9ffbd8, 0xdcfff0], // Lollipop mint
    stamm: [0xe8d8c0, 0xfff8f0, 0xffffff], holz: [0x5a3020, 0xa06840], // Zuckerstange und Schoko
    fels: [0xa8703a, 0xd8a060, 0xf6d498], kappe: [0xfff8f0, 0xffffff], kappeLage: 'schnee', // Keks mit Sahnehaube
    gras: [0x2fb894, 0x7fffd0, 0xc8fff0],
    blumen: [BUBBLE, 0xffe070, 0xffffff, MINT, 0xb08cff], blumenGlut: 0.3,
    frucht: 0xff2a5a, glut: 0xfff0a0, kristall: [0xff8ac8, 0xfff0fa], // Kandiszucker
    stoff: [BUBBLE, MINT, 0xffe070],
    wasser: [0xa05a1a, 0xffc060], rand: 0xfff0f8, // Sirup
    teilchen: [0xff8ac8, 0x7fffd0, 0xffe070],
  },
  boden: {
    basis: 0xe8b878, // Waffel-Keks-Muster mit Zuckerguss und Streuseln
    flecken: [[0xf8d8a0, 0.35, 150, 30, 110], [0xb87a40, 0.3, 120, 30, 120], [0xff9ad0, 0.22, 60, 40, 120], [MINT, 0.16, 40, 40, 110]],
    halme: null,
    tupfen: [0xff6fb8, MINT, 0xffe070, 0xffffff, 0xb08cff], nTupfen: 430,
    glitzer: true,
  },
  insel: { top: 0xffb0d8, side: 0xc88a5a, path: VANILLE, water: 0xc87a2a, gem: MINT }, // Zuckerguss auf Biskuit
  stimmung: [['bluete', 60, [0xff6fb8, MINT, 0xffe070, 0xffffff]], ['gluehwurm', 14, [0xfff0a0, 0xffd0f0, 0xa8ffe8]]],
  effekte: { kristall: 0xff8ac8, fels: 0x8a5a30, staub: 0xffd0e8, gischt: 0xfff0f8, falter: [4, [0xff8ac8, MINT, 0xffe070]], vogel: [0, 0x6b3a2a], licht: [6, 0xfff0a0] },
  staub: 0xffd0e8,

  // ------------------------------------------------------------ Natur: Lollipops, Zuckerstangen, Gummi-Pilze, Kekse
  arten: {
    baeume: [['zuckerland-lollipop', 4], ['zuckerland-zuckerstange', 3], ['zuckerland-gummipilz', 2.5]],
    pracht: ['zuckerland-prachtlolli', 'zuckerland-prachtkuchen'],
    pflanzen: [['gras', 3], ['zuckerland-bonbon', 4], ['zuckerland-streuselblume', 3], ['pilze', 1.2], ['leuchtblume', 0.8]],
    wasser: ['seerose'],
    felsen: [['zuckerland-keks', 4], ['zuckerland-karamell', 2.5], ['kiesel', 2], ['kristall', 1.2], ['zuckerland-schokoblock', 1.5]],
  },
  natur(kit) {
    const { plan, rohr, dreh, kugel, klump, okta, kiste, brocken, v3, LAGE } = kit;
    const TAU = Math.PI * 2;

    // Lollipop: gedrehte Zuckerstange mit Spiralscheibe
    const lolli = (B, F, o) => {
      const R = B.R, p = o.pracht, H = p ? 3.0 : 1.3 + R() * 0.4, rr = p ? 1.1 : 0.5 + 0.1 * R();
      const lean = (R() - 0.5) * 0.2;
      B.teil(rohr([v3(0, -0.05, 0), v3(lean * 0.5, H * 0.5, 0), v3(lean, H, 0)], [p ? 0.07 : 0.04, p ? 0.07 : 0.04], 6, { ringe: 4 }), { c: F.stamm, lage: LAGE.glatt, wind: 0.2, phase: B.ph0 });
      const farben = o.variante % 2 ? F.laub2 : F.laub;
      B.push([lean, H + rr * 0.18, 0], 1, [Math.PI / 2 - 0.25, 0, 0]);
      B.teil(dreh([[0, 0.08], [1, 0.08], [1.02, 0.0], [1.0, -0.08], [0, -0.08]], B.fern ? 14 : 22), { s: rr, c: farben, lage: LAGE.glatt, glow: 0.2, himmel: 0.1, wind: 0.5, phase: B.ph0 });
      for (let i = 0; i < 3; i++) B.teil(dreh([[0.1 + i * 0.28, 0.09], [0.18 + i * 0.28, 0.09], [0.18 + i * 0.28, 0.0]], B.fern ? 14 : 22), { s: rr, c: 0xffffff, lage: LAGE.glatt, glow: 0.35, himmel: 0, wind: 0.5, phase: B.ph0 });
      B.pop();
      if (!B.fern) B.teil(okta(), { p: [lean, H + rr * 0.18, 0.05], s: rr * 0.16, c: F.glut, glow: 1.6, wind: 0.4, phase: B.ph0, himmel: 0 });
    };
    plan('zuckerland-lollipop', { art: 'baum', varianten: 3 }, lolli);
    plan('zuckerland-prachtlolli', { art: 'pracht', varianten: 1 }, (B, F, o) => lolli(B, F, { ...o, pracht: true }));

    // Zuckerstange: rot-weiß gestreift, oben gebogen
    plan('zuckerland-zuckerstange', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const R = B.R, H = 1.4 + R() * 0.5, k = o.variante;
      const n = B.fern ? 6 : 9;
      for (let i = 0; i < n; i++) {
        const y0 = (i / n) * H;
        B.teil(rohr([v3(0, y0, 0), v3(0, y0 + (H / n) * 1.02, 0)], [0.1, 0.1], 7, { ringe: 1, spitze: 0.3 }), { c: i % 2 ? 0xfff8f0 : k ? MINT : 0xff3a6a, lage: LAGE.glatt, himmel: 0.1, glow: 0.12, wind: 0.2, phase: B.ph0 });
      }
      const bogen = [];
      for (let i = 0; i <= 5; i++) { const a = (Math.PI * i) / 5; bogen.push(v3(0.28 - Math.cos(a) * 0.28, H + Math.sin(a) * 0.28, 0)); }
      B.teil(rohr(bogen, [0.1, 0.1], 7, { ringe: 8 }), { c: [0xff3a6a, 0xff8ac8], lage: LAGE.glatt, glow: 0.15, wind: 0.2, phase: B.ph0 });
      if (!B.fern) B.teil(klump(1, 1), { p: [0, 0.02, 0], s: [0.3, 0.1, 0.3], c: F.kappe, lage: LAGE.schnee });
    });

    // Gummi-Pilz: durchscheinender Hut in Bonbonfarben
    plan('zuckerland-gummipilz', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const R = B.R, h = 0.8 + R() * 0.5, r = 0.45 + R() * 0.15;
      const farbe = [[0xc8402a, 0xff6a5a, 0xffb0a0], [0x2a8ac8, 0x5ac0ff, 0xb0e4ff], [0xc8a02a, 0xffd23a, 0xfff0a0]][o.variante % 3];
      B.teil(rohr([v3(0, -0.04, 0), v3(0.04, h * 0.5, 0), v3(0, h, 0)], [0.1, 0.07], 7, { ringe: 4 }), { c: [0xfff0d8, 0xffffff], lage: LAGE.glatt, glow: 0.1, wind: 0.2, phase: B.ph0 });
      B.teil(dreh([[0.92, -0.08], [1, 0], [0.95, 0.12], [0.75, 0.3], [0.45, 0.43], [0.15, 0.49], [0, 0.5]], B.fern ? 10 : 16), { p: [0, h, 0], s: [r, r * 1.1, r], c: farbe, glow: [0.1, 0.5], lage: LAGE.glatt, himmel: 0.2, wind: 0.4, phase: B.ph0 });
      if (!B.fern) for (let i = 0; i < 6; i++) { const a = R() * TAU, t = 0.25 + R() * 0.55; B.teil(kugel(1), { p: [Math.cos(a) * r * t * 0.95, h + r * 0.5 * (1 - t * t) + 0.02, Math.sin(a) * r * t * 0.95], s: [0.06, 0.03, 0.06], c: 0xffffff, glow: 0.3, himmel: 0, wind: 0.4, phase: B.ph0 }); }
    });

    // Prachtstück: dreistöckiger Kuchen mit Kerzen
    plan('zuckerland-prachtkuchen', { art: 'pracht', varianten: 1 }, (B, F) => {
      let y = 0;
      [[1.5, 0.7, F.laub], [1.1, 0.6, F.laub2], [0.72, 0.5, F.laub]].forEach(([r, h, c], i) => {
        B.teil(dreh([[0, 0], [r, 0], [r * 1.02, h * 0.1], [r, h * 0.92], [r * 0.96, h], [0, h]], 22), { p: [0, y, 0], c: [c[0], c[1]], lage: LAGE.glatt, glow: 0.15, himmel: 0.15, gy: [y, y + h] });
        B.teil(dreh([[r * 1.0, h * 0.8], [r * 1.08, h * 0.75], [r * 1.05, h * 0.55], [r * 0.99, h * 0.62]], 22), { p: [0, y, 0], c: F.kappe, lage: LAGE.schnee, himmel: 0.1 });
        for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; B.teil(kugel(1), { p: [Math.cos(a) * r * 1.02, y + h * 0.14, Math.sin(a) * r * 1.02], s: 0.07, c: [0xfff8f0, 0xffffff], glow: 0.4, himmel: 0 }); }
        y += h;
      });
      B.teil(kugel(2), { p: [0, y + 0.1, 0], s: 0.16, c: F.frucht, glow: 0.6, lage: LAGE.glatt, himmel: 0 });
      for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; B.teil(rohr([v3(Math.cos(a) * 0.4, y, Math.sin(a) * 0.4), v3(Math.cos(a) * 0.4, y + 0.35, Math.sin(a) * 0.4)], [0.025, 0.025], 5, { ringe: 1 }), { c: [MINT, 0xffffff] }); B.teil(okta(), { p: [Math.cos(a) * 0.4, y + 0.42, Math.sin(a) * 0.4], s: [0.04, 0.07, 0.04], c: 0xffcf3a, glow: 2.2, himmel: 0 }); }
    });

    // Bonbon: Gummidrops und Kaubonbons im Gras
    plan('zuckerland-bonbon', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = 0.05 + R() * 0.26, x = Math.cos(a) * d, z = Math.sin(a) * d, c = F.blumen[(i + o.variante) % F.blumen.length], s = 0.07 + R() * 0.05;
        if ((i + o.variante) % 2) B.teil(dreh([[0.9, 0], [1, 0.2], [0.85, 0.6], [0.5, 0.95], [0, 1.0]], 8), { p: [x, 0, z], s: [s, s * 1.2, s], c: [c, 0xffffff], lage: LAGE.glatt, glow: 0.3, himmel: 0.1 }); // Gummidrop
        else { // Kaubonbon in Papier
          B.teil(kugel(1), { p: [x, s * 0.9, z], s: [s * 1.3, s * 0.8, s * 0.8], c, glow: 0.3, lage: LAGE.glatt, himmel: 0.1 });
          for (const sx of [-1, 1]) B.teil(okta(), { p: [x + sx * s * 1.5, s * 0.9, z], s: [s * 0.55, s * 0.6, 0.01], c: 0xffffff, glow: 0.2, himmel: 0 });
        }
      }
    });
    plan('zuckerland-streuselblume', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = 0.05 + R() * 0.22, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.22 + R() * 0.2, c = F.blumen[(i + o.variante) % F.blumen.length];
        B.teil(rohr([v3(x, 0, z), v3(x * 1.1, h, z * 1.1)], [0.013, 0.01], 3, { ringe: 1 }), { c: F.gras, wind: 0.6, phase: B.ph0 });
        B.teil(kugel(1), { p: [x * 1.1, h + 0.03, z * 1.1], s: [0.06, 0.06, 0.06], c: [c, 0xffffff], glow: 0.5 + F.blumenGlut, wind: 0.6, phase: B.ph0, himmel: 0 });
        for (let k = 0; k < 5; k++) { const pa = (k / 5) * TAU; B.teil(okta(), { p: [x * 1.1 + Math.cos(pa) * 0.06, h + 0.03, z * 1.1 + Math.sin(pa) * 0.06], r: [0, -pa, 0], s: [0.04, 0.02, 0.02], c: F.blumen[(k + i) % F.blumen.length], glow: 0.4, wind: 0.6, phase: B.ph0, himmel: 0 }); }
      }
    });

    // Keks mit Schokostückchen, Karamellbrocken, Schokoblock
    plan('zuckerland-keks', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R, v = o.variante, r = 0.3 + 0.08 * v;
      B.teil(dreh([[0, 0], [r, 0], [r * 1.06, 0.04], [r * 1.02, 0.12], [r * 0.7, 0.16], [0, 0.17]], 14), { s: [1, 1 + v * 0.1, 1], r: [(R() - 0.5) * 0.3, R() * 3, (R() - 0.5) * 0.3], c: F.fels, gy: [0, 0.17], lage: LAGE.stein, himmel: 0.1, fleck: 0.12 });
      for (let i = 0; i < 6; i++) { const a = R() * TAU, d = r * 0.7 * Math.sqrt(R()); B.teil(brocken(i), { p: [Math.cos(a) * d, 0.15, Math.sin(a) * d], s: [0.05, 0.035, 0.05], c: F.holz, lage: LAGE.stein }); }
      if (v === 2) B.teil(klump(0, 1), { p: [0, 0.17, 0], s: [r * 0.7, 0.06, r * 0.7], c: F.kappe, lage: LAGE.schnee });
    });
    plan('zuckerland-karamell', { art: 'fels', schatten: false, varianten: 2 }, (B, F) => {
      const R = B.R;
      for (let i = 0; i < 4; i++) { const a = R() * TAU, d = R() * 0.2, s = 0.1 + R() * 0.09; B.teil(kugel(1), { p: [Math.cos(a) * d, s * 0.5, Math.sin(a) * d], s: [s * 1.2, s * 0.8, s], r: [0, R() * 3, 0], c: [0xa05a1a, 0xe89a3a, 0xffc060], gy: [0, s], lage: LAGE.glatt, glow: 0.15, licht: 0.4 }); }
    });
    plan('zuckerland-schokoblock', { art: 'fels', varianten: 2 }, (B, F, o) => {
      const R = B.R;
      B.teil(kiste(), { p: [0, 0.18, 0], s: [0.62, 0.34, 0.46], r: [0, R() * 0.6, 0], c: [0x4a2418, SCHOKO, 0x9a5a3a], gy: [0, 0.35], lage: LAGE.stein, licht: 0.2 });
      for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) B.teil(kiste(), { p: [-0.2 + j * 0.2, 0.36, -0.1 + i * 0.2], s: [0.13, 0.03, 0.13], c: 0xb87a50, lage: LAGE.stein });
      if (!B.fern) B.teil(klump(0, 1), { p: [0.1, 0.36, 0], s: [0.2, 0.05, 0.18], c: F.kappe, lage: LAGE.schnee });
    });
  },

  // ------------------------------------------------------------ Kulisse (Schollen im Dunst)
  build(B, kit) {
    const { SPOT, spot, hdrCol } = kit;
    const R = B.R;
    const TOP = 0xffb6dc; // Zuckerguss
    const SIDE = 0xc88a5a; // Biskuit
    const WAFFEL = 0xe8b070;
    const sahne = (S, x, z, r) => { S.add('half', 0xfff8f0, [x, 0, z], [r, r * 0.5, r * 0.9]); S.add('half', 0xffffff, [x + r * 0.2, r * 0.3, z], [r * 0.5, r * 0.3, r * 0.45]); };
    const lolli = (S, x, z, s, c1, c2) => {
      S.push([x, 0, z], s);
      S.add('cyl', 0xfff8f0, [0, 0.8, 0], [0.04, 1.6, 0.04]);
      S.push([0, 1.8, 0], 1, [Math.PI / 2 - 0.25, 0, 0]);
      S.add('disc', c1, [0, 0, 0], [0.55, 0.1, 0.55]);
      S.add('torus', c2, [0, 0.06, 0], [0.42, 0.42, 3.5], [Math.PI / 2, 0, 0]);
      S.add('torus', c2, [0, 0.06, 0], [0.24, 0.24, 3.5], [Math.PI / 2, 0, 0]);
      S.add('disc', c2, [0, 0.07, 0], [0.1, 0.06, 0.1]);
      S.pop();
      S.pop();
    };
    const stange = (S, x, z, s, h = 1.5, rot = 0.1) => {
      S.push([x, 0, z], s, [0, 0, rot]);
      for (let i = 0; i < 6; i++) S.add('cyl', i % 2 ? 0xfff8f0 : 0xff3a6a, [0, (i + 0.5) * (h / 6), 0], [0.1, h / 6 + 0.003, 0.1]);
      S.add('half', 0xff3a6a, [0, h, 0], [0.1, 0.1, 0.1]);
      S.add('torus', 0xff3a6a, [0.14, h, 0], [0.14, 0.14, 2.0], [0, 0, 0]);
      S.pop();
    };
    const gummipilz = (S, x, z, s, col) => {
      S.push([x, 0, z], s);
      S.add('cyl', 0xfff0d8, [0, 0.4, 0], [0.1, 0.8, 0.1]);
      S.add('half', col, [0, 0.78, 0], [0.55, 0.45, 0.55]);
      for (let i = 0; i < 5; i++) S.add('sph', 0xffffff, [Math.cos(i * 1.3) * 0.28, 1.0 + (i % 2) * 0.04, Math.sin(i * 1.3) * 0.28], [0.07, 0.04, 0.07]);
      S.pop();
    };
    const drop = (S, x, z, s, col) => { S.add('half', col, [x, 0, z], [s, s * 1.1, s]); S.add('sph', 0xffffff, [x - s * 0.3, s * 0.7, z + s * 0.4], [s * 0.18, s * 0.1, s * 0.08]); };
    const keks = (S, x, z, r) => { S.add('disc', 0xd8a060, [x, 0.06, z], [r, 0.12, r * 0.9]); for (let i = 0; i < 4; i++) S.add('octa', 0x5a3020, [x + Math.cos(i * 1.7) * r * 0.5, 0.14, z + Math.sin(i * 1.7) * r * 0.45], [0.05 * r / 0.4, 0.03, 0.05 * r / 0.4]); };
    const cone = (S, x, z, s, scoop) => { // Eiswaffel mit Kugel und Kirsche
      S.push([x, 0, z], s);
      S.add('cone', WAFFEL, [0, 0.55, 0], [0.34, 1.1, 0.34], [Math.PI, 0, 0]);
      for (let i = 0; i < 4; i++) S.add('torus', 0xb87a3a, [0, 0.25 + i * 0.2, 0], [0.34 - 0.07 * i, 0.34 - 0.07 * i, 0.3], [Math.PI / 2, 0, 0]);
      S.add('sph', scoop, [0, 1.25, 0], [0.4, 0.38, 0.4]);
      S.add('half', 0xfff8f0, [0, 1.15, 0], [0.43, 0.2, 0.43], [Math.PI, 0, 0]);
      S.add('sph', 0xff2a5a, [0, 1.7, 0], 0.1);
      S.pop();
    };

    // nah links: Lollipop-Wald mit Zuckerstangen
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    sahne(a.S, -0.2, 0.6, 0.5);
    lolli(a.S, -1.1, -0.4, 1.0, 0xff6fb8, 0xffffff);
    lolli(a.S, 0.2, -0.8, 1.2, MINT, 0xffffff);
    lolli(a.S, 1.2, -0.3, 0.8, 0xffe070, 0xff6fb8);
    stange(a.S, 0.7, 0.45, 0.6, 1.4, -0.12);
    drop(a.S, -1.3, 0.55, 0.22, 0xff6a5a);

    // nah rechts: Eiswaffel-Türme, Gummi-Pilze
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    cone(b.S, -0.3, -0.35, 1.0, 0xff9ad0);
    cone(b.S, 0.9, 0.1, 0.65, 0x7fffd0);
    gummipilz(b.S, -1.35, 0.4, 0.7, 0xff5a4a);
    gummipilz(b.S, 0.2, 0.7, 0.5, 0x4ab0ff);
    sahne(b.S, 1.4, -0.7, 0.4);

    // Mitte links: Schokoladenbrunnen mit Wasserfall
    const c = B.isle(...SPOT.ml, 3.0, TOP, SIDE, { sx: 1.1 });
    c.S.add('stump', SCHOKO, [0.0, 0.6, -0.4], [1.0, 1.2, 0.9]);
    c.S.add('disc', 0x4a2418, [0, 1.25, -0.4], [0.8, 0.12, 0.7]);
    c.S.add('stump', SCHOKO, [0, 1.5, -0.4], [0.45, 0.7, 0.4]);
    c.S.glow('disc', 0xffa040, 0.9, [0, 1.88, -0.4], [0.4, 0.05, 0.36]);
    c.S.add('torus', 0xfff8f0, [0, 1.25, -0.4], [0.82, 0.72, 1.0], [Math.PI / 2, 0, 0]);
    B.fall(c, [0.0, 1.25, 0.3], 0.55, 2.2, 0x7a4426, 1.1, 0.9);
    c.S.glow('disc', 0xffa040, 0.85, [0, 0.03, 0.9], [0.9, 0.05, 0.5]); // Schokosee unten
    keks(c.S, -1.9, 0.4, 0.5);
    keks(c.S, 1.8, -0.2, 0.6);
    lolli(c.S, 2.5, 0.7, 1.0, 0xb08cff, 0xffffff);
    gummipilz(c.S, -2.4, -0.2, 0.9, 0xffd23a);
    stange(c.S, -1.0, 0.9, 0.8, 1.6, 0.1);

    // Mitte rechts: Zuckerwatte-Wolkenberg mit Gummidrops
    const d = B.isle(...SPOT.mr, 2.3, TOP, SIDE);
    for (const [x, y, z, r, col] of [[-0.6, 0.5, -0.3, 0.7, 0xffc8e4], [0.3, 0.8, -0.4, 0.8, 0xffe0f0], [0.9, 0.45, 0.1, 0.55, 0xd8e8ff], [-0.1, 1.25, -0.3, 0.5, 0xffffff]]) d.S.add('sph', col, [x, y, z], [r, r * 0.75, r * 0.9]);
    drop(d.S, -1.5, 0.5, 0.3, 0xff5a4a);
    drop(d.S, -1.1, 0.9, 0.2, 0x4ab0ff);
    drop(d.S, 1.6, 0.8, 0.25, 0xffd23a);
    stange(d.S, 1.6, -0.5, 0.7, 1.3, -0.15);

    // fern: die große Torte
    const f = B.isle(...SPOT.far, 6.2, 0xffb6dc, SIDE, { sx: 1.25, bob: 0.2 });
    let y = 0;
    [[3.2, 1.3, 0xffd0e8], [2.4, 1.2, MINT], [1.6, 1.0, 0xffd0e8]].forEach(([r, h, col], i) => {
      f.S.add('disc', col, [0, y + h / 2, -0.4], [r, h, r * 0.8]);
      f.S.add('torus', 0xfff8f0, [0, y + h * 0.86, -0.4], [r * 1.0, r * 0.8, 1.3], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 12; k++) { const an = (k / 12) * Math.PI * 2; f.S.add('sph', 0xfff8f0, [Math.cos(an) * r * 0.99, y + h * 0.15, -0.4 + Math.sin(an) * r * 0.79], 0.16); }
      y += h;
    });
    f.S.add('sph', 0xff2a5a, [0, y + 0.3, -0.4], 0.38);
    f.S.glow('octa', 0xffd23a, 1.4, [0.0, y + 0.8, -0.4], [0.12, 0.2, 0.12]);
    lolli(f.S, -4.6, 1.0, 2.4, 0xff6fb8, 0xffffff);
    lolli(f.S, 4.8, 1.6, 2.0, MINT, 0xffffff);
    cone(f.S, 4.4, -1.4, 1.8, 0xff9ad0);
    gummipilz(f.S, -3.6, 2.6, 2.0, 0xff5a4a);
    drop(f.S, 1.6, 3.2, 0.6, 0x4ab0ff);

    // vorn unten
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    drop(g1.S, 0, 0, 0.4, 0xff5a4a);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    keks(g2.S, 0, 0, 0.45);

    // Streusel rieseln über allen Schollen, Zuckerfunken glitzern
    const N = 70;
    const streu = [];
    const cols = [hdrCol(0xff6fb8, 1.6), hdrCol(MINT, 1.6), hdrCol(0xffe070, 1.6), hdrCol(0xffffff, 1.6), hdrCol(0xb08cff, 1.6)];
    for (let i = 0; i < N; i++) streu.push({ x: -4 + R() * 22, y0: R() * 12, z: -14 - R() * 36, v: 0.35 + R() * 0.5, sw: R() * 6, c: cols[i % cols.length] });
    B.motes(N, 0.14, (i, t, dt, pos, col, boost) => {
      const s = streu[i];
      const u = (s.y0 + t * s.v * (1 + boost * 2)) % 12;
      pos[i * 3] = s.x + Math.sin(t * 0.7 + s.sw) * 0.5; pos[i * 3 + 1] = 8 - u; pos[i * 3 + 2] = s.z;
      const k = 0.6 + 0.4 * Math.sin(t * 3 + s.sw);
      col[i * 3] = s.c[0] * k; col[i * 3 + 1] = s.c[1] * k; col[i * 3 + 2] = s.c[2] * k;
    });
  },

  // ------------------------------------------------------------ Ferne: Zuckerwatte-Wolken, Eiscreme-Hügel, Lollipop-Silhouetten
  ferne(N, A, kit) {
    const { C, rng } = kit;
    const r = rng(1111);
    // Zuckerwatte-Wolkenbänke
    for (let i = 0; i < 8; i++) N.tupfer(170 + (i % 3) * 14, -300 + r() * 1700, 330 + r() * 260, 230 + r() * 170, 48 + r() * 28, C(i % 2 ? 0xffd0ec : 0xd8e4ff), { a: 0.62, dunst: 0.5, mx: 200 + r() * 140, tempo: 0.004 + r() * 0.004, ph: r() });
    N.kamm(180, (x) => 470 - 65 * Math.sin(x / 300 + 0.4) - 24 * Math.sin(x / 111 + 1.2), { oben: C(0xffc8e4), unten: C(0xf0a8d4), dunst: 0.8, a: 0.88 });
    // ferne Lollipops
    for (let i = 0; i < 8; i++) {
      const x = -150 + r() * 1400, y = 470 - 65 * Math.sin(x / 300 + 0.4) - 24 * Math.sin(x / 111 + 1.2), h = 90 + r() * 90;
      N.eck(170, [[x - 5, y + 6], [x - 5, y - h], [x + 5, y - h], [x + 5, y + 6]], { oben: C(0xfff0f8), dunst: 0.7, a: 0.8 });
      N.tupfer(170, x, y - h - 22, 30 + r() * 12, 30 + r() * 12, C([0xff7ab8, 0x7fffd0, 0xffe070, 0xb08cff][i % 4]), { a: 0.85, dunst: 0.6 });
    }
    N.kamm(135, (x) => 570 - 80 * Math.sin(x / 250 + 2.0) - 26 * Math.sin(x / 83 + 0.5), { oben: C(0xa8ffe0), unten: C(0x7fe0c0), dunst: 0.62, a: 0.92 }); // Mintberge
    N.kamm(104, (x) => 690 - 58 * Math.sin(x / 190 + 4.1) - 22 * Math.sin(x / 71 + 1), { oben: C(0xff9ed4), unten: C(0xe080b8), dunst: 0.42, a: 0.95, n: 110, tief: 300 }); // Bubblegum-Hügel
    // Schokobäche: dunkle Streifen auf dem vorderen Hügel
    for (let i = 0; i < 4; i++) { const x = 100 + r() * 900, y = 690 - 58 * Math.sin(x / 190 + 4.1); N.eck(104, [[x - 7, y + 4], [x + 7, y + 4], [x + 22, y + 90], [x - 22, y + 90]], { oben: C(0x6b3a2a), unten: C(0x4a2418), dunst: 0.4, a: 0.8, fuss: 0.5 }); }
    // Zuckerfunkeln am Himmel
    for (let i = 0; i < 14; i++) A.tupfer(190, -100 + r() * 1280, 40 + r() * 420, 6, 6, C([0xffffff, 0xffd0f0, 0xa8ffe8][i % 3]).multiplyScalar(0.85), { a: 0.7, glow: 1, ph: r() });
    A.tupfer(180, 540, 240, 1000, 260, C(0xff9ad8).multiplyScalar(0.5), { a: 0.18, glow: 1, nacht: 1, ph: 0.2 });
  },

  // ------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0xffb6dc, 0xff94c8], glow: MINT, css: '#ffa8d8' },
    features: [
      // Lollipop
      [['cyl', 0, 0xfff8f0, 1, 0, 0.28, 0, 0.025, 0.56, 0.025], ['cyl', 0, 0xff3a6a, 1, 0, 0.62, 0, 0.17, 0.05, 0.17], ['cyl', 0, 0xffffff, 1, 0, 0.64, 0, 0.1, 0.05, 0.1]],
      // Gummibärchen-Pilz
      [['cyl', 0, 0xfff0d8, 1, 0, 0.14, 0, 0.05, 0.28, 0.05], ['half', 0, 0x4ab0ff, 1, 0, 0.26, 0, 0.26, 0.2, 0.26], ['sph', 0, 0xffffff, 1, 0.1, 0.42, 0.06, 0.04, 0.02, 0.04]],
      // Eiswaffel
      [['cone', 0, 0xe8b070, 1, 0, 0.18, 0, 0.14, 0.36, 0.14], ['sph', 0, 0xff9ad0, 1, 0, 0.42, 0, 0.17, 0.15, 0.17], ['sph', 0, 0xff2a5a, 1, 0, 0.6, 0, 0.04, 0.04, 0.04]],
      // Schoko-Tümpel
      [['cyl', 1, 0xffa040, 0.9, 0, 0.012, 0, 0.5, 0.024, 0.5], ['cyl', 0, 0x6b3a2a, 1, 0.3, 0.1, -0.2, 0.18, 0.2, 0.16], ['half', 0, 0xfff8f0, 1, 0.3, 0.2, -0.2, 0.16, 0.06, 0.14]],
      // Keks mit Streuseln
      [['cyl', 0, 0xd8a060, 1, 0, 0.04, 0, 0.36, 0.08, 0.32], ['octa', 0, 0x5a3020, 1, 0.1, 0.1, 0.05, 0.05, 0.03, 0.05], ['sph', 0, 0xff6fb8, 1, -0.14, 0.1, 0.08, 0.04, 0.02, 0.04], ['sph', 0, 0x7fffd0, 1, 0.0, 0.1, -0.12, 0.04, 0.02, 0.04]],
    ],
    schwebt: false,
  },

  // ------------------------------------------------------------ Bosse
  bosse: [
    // 0 Gummi-Gisela: zäher, dehnbarer Gummibär
    (rig, kit) => {
      const { GEO, add, group, damp } = kit;
      const { body, M } = rig;
      const gum = M(0xff4a5a, { roughness: 0.2, emissive: 0xff2a3a, emissiveIntensity: 0.12 });
      const light = M(0xff8a92, { roughness: 0.2 });
      const nose = M(0xc02a3a, { roughness: 0.25 });
      const bodyG = group(body);
      add(bodyG, GEO.sph, gum, [0, 0.9, 0], [0.85, 0.95, 0.75]);
      add(bodyG, GEO.sph, light, [0, 0.8, 0.42], [0.5, 0.5, 0.3]);
      const head = group(bodyG, [0, 1.85, 0.05]);
      add(head, GEO.sph, gum, [0, 0, 0], [0.62, 0.55, 0.55]);
      add(head, GEO.sph, light, [0, -0.15, 0.42], [0.28, 0.2, 0.2]);
      add(head, GEO.sph, nose, [0, -0.08, 0.6], [0.09, 0.06, 0.05]);
      for (const s of [-1, 1]) {
        add(head, GEO.sph, gum, [s * 0.42, 0.45, 0], 0.2);
        add(head, GEO.sph, light, [s * 0.42, 0.45, 0.07], [0.11, 0.11, 0.06]);
        rig.eye(head, [s * 0.22, 0.12, 0.46], 0.12, 0x3a1a1a);
      }
      const arms = [-1, 1].map((s) => { const g = group(bodyG, [s * 0.75, 1.15, 0]); add(g, GEO.sph, gum, [s * 0.25, -0.1, 0], [0.45, 0.2, 0.2]); g.userData.s = s; return g; });
      const legs = [-1, 1].map((s) => { const g = group(bodyG, [s * 0.4, 0.3, 0.1]); add(g, GEO.sph, gum, [0, -0.1, 0.1], [0.28, 0.32, 0.34]); return g; });
      const wp = add(bodyG, GEO.sph, rig.weakM(0xffe27a), [0, 0.85, 0.7], 0.16); // Zucker-Glanzpunkt
      rig.weakParts.push(wp);
      rig.weakSpot(bodyG, [0, 0.85, 0.78], [0, 0, 1], 0.28);
      rig.plaster(bodyG, [-0.5, 1.2, 0.6], [-0.5, 0.2, 0.8], 0.4, 0.34, 0.5, true);
      rig.addStars(head, [0, 0.95, 0], 0.4);
      let stretch = 0;
      rig.custom = (s) => {
        // zäh: dehnt sich langsam, federt zurück; heilt sie gerade, wird sie spürbar länger
        stretch = damp(stretch, 0.5 + 0.5 * Math.sin(s.ph * 1.3), 4, s.dt);
        const heal = s.healing || 0;
        bodyG.scale.set(1 - 0.06 * stretch - 0.04 * heal, 1 + 0.1 * stretch + 0.08 * heal, 1 - 0.06 * stretch);
        arms.forEach((g, i) => { g.rotation.z = g.userData.s * (0.35 + 0.35 * Math.sin(s.ph * 1.7 + i)); g.scale.x = 1 + 0.5 * stretch; });
        legs.forEach((g, i) => { g.scale.y = 1 - 0.1 * stretch; });
        head.rotation.z = Math.sin(s.ph * 1.1) * 0.08;
        wp.scale.setScalar(0.16 * (0.9 + 0.2 * s.pulse));
        rig.lift = Math.abs(Math.sin(s.t * 6)) * 0.05 * s.rageK;
      };
    },

    // 1 Lolli-Lutz: Lutscher mit Spirale, dreht sich (steht sie still, ist sie verwundbar)
    (rig, kit) => {
      const { GEO, add, group, damp } = kit;
      const { body, M } = rig;
      const stick = M(0xfff8f0, { roughness: 0.4 });
      const pink = M(0xff4a8a, { roughness: 0.25 });
      const white = M(0xffffff, { roughness: 0.25 });
      const mint = M(0x4ae0b0, { roughness: 0.25 });
      const wrap = M(0xffd23a, { roughness: 0.4 });
      add(body, GEO.cyl, stick, [0, 0.8, -0.05], [0.12, 1.6, 0.12]);
      add(body, GEO.sph, wrap, [0, 0.12, -0.05], [0.3, 0.14, 0.3]);
      const disc = group(body, [0, 2.05, 0]);
      add(disc, GEO.cyl, pink, [0, 0, 0], [1.05, 0.22, 1.05], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 3; i++) { // Spirale aus Ringen und Bögen
        add(disc, GEO.torus, white, [0, 0, 0.11], [0.9 - i * 0.25, 0.9 - i * 0.25, 0.8], [0, 0, 0]);
      }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; add(disc, GEO.box, i % 2 ? mint : white, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.12], [0.5, 0.08, 0.02], [0, 0, a + 0.9]); }
      // Gesicht dreht sich nicht mit: sitzt vor der Spirale
      for (const s of [-1, 1]) {
        rig.eye(body, [s * 0.3, 2.1, 0.24], 0.17, 0x3a1a4a);
        add(body, GEO.sph, pink, [s * 0.5, 1.82, 0.22], [0.14, 0.09, 0.05]);
        add(body, GEO.sph, stick, [s * 0.35, 0.95, 0.05], [0.14, 0.4, 0.14], [0, 0, s * 0.4]);
      }
      add(body, GEO.half, rig.black, [0, 1.9, 0.26], [0.17, 0.08, 0.04], [Math.PI, 0, 0]);
      const wp = add(body, GEO.sph, rig.weakM(0xffe27a), [0, 2.55, 0.2], 0.14); // Zuckerperle oben auf der Spirale
      rig.weakParts.push(wp);
      rig.weakSpot(body, [0, 2.55, 0.28], [0, 0, 1], 0.26);
      rig.crack(disc, [0.4, 0.3, 0.14], [0, 0, 1], 0.4, 0.5, 0.5);
      rig.plaster(body, [-0.4, 1.2, 0.2], [-0.4, 0.1, 0.9], 0.3, 0.3, 0.3, true);
      rig.addStars(body, [0, 3.35, 0], 0.4);
      let spin = 0, speed = 1.4;
      rig.custom = (s) => {
        // im Schwachpunkt-Fenster steht die Spirale still
        speed = damp(speed, s.weakK > 0.5 ? 0 : 1.6 + s.rageK * 2.2, 5, s.dt);
        spin += speed * s.dt;
        disc.rotation.z = -spin;
        disc.position.y = 2.05 + 0.04 * Math.sin(s.ph * 2);
        wp.scale.setScalar(0.14 * (0.9 + 0.2 * s.pulse));
        body.rotation.z = 0;
        rig.lift = Math.abs(Math.sin(s.t * 8)) * 0.04 * s.rageK;
      };
    },

    // 2 Zuckerwatte-Willi: klebrige Wolke
    (rig, kit) => {
      const { GEO, add, group, hose } = kit;
      const { body, M } = rig;
      const pinkW = M(0xffb0dc, { roughness: 0.95 });
      const lightW = M(0xffe0f0, { roughness: 0.95 });
      const blueW = M(0xc8d8ff, { roughness: 0.95 });
      const stick = M(0xfff8f0, { roughness: 0.4 });
      const sticky = M(0xff8ac8, { roughness: 0.2 });
      const puffs = [];
      [[0, 1.35, 0, 0.9, pinkW], [-0.7, 1.15, 0, 0.6, lightW], [0.72, 1.2, -0.05, 0.62, blueW], [-0.35, 1.9, -0.1, 0.55, lightW], [0.4, 1.85, 0, 0.5, pinkW], [0, 0.85, 0.2, 0.55, lightW], [-0.5, 0.72, -0.1, 0.4, blueW], [0.55, 0.7, 0, 0.42, pinkW]].forEach(([x, y, z, r, m], i) => {
        const p = add(body, GEO.sph, m, [x, y, z], r);
        puffs.push({ p, r, ph: i * 1.3 });
      });
      add(body, GEO.cyl, stick, [0, 0.3, -0.05], [0.09, 0.8, 0.09]);
      for (const s of [-1, 1]) rig.eye(body, [s * 0.3, 1.5, 0.8], 0.17, 0x3a2a6a);
      add(body, GEO.half, rig.black, [0, 1.25, 0.88], [0.18, 0.08, 0.04], [Math.PI, 0, 0]);
      // klebrige Fäden, die herabhängen
      const strands = [];
      for (let i = 0; i < 4; i++) { const x = -0.9 + i * 0.6; strands.push(hose(body, sticky, [[x, 0.9, 0.5], [x + 0.05, 0.5, 0.6], [x - 0.04, 0.12, 0.62]], 0.03)); }
      const wp = add(body, GEO.sph, rig.weakM(0xffe27a), [0, 0.95, 0.88], 0.15); // Zuckerkristall
      rig.weakParts.push(wp);
      rig.weakSpot(body, [0, 0.95, 0.95], [0, 0, 1], 0.28);
      rig.plaster(body, [-0.8, 1.4, 0.45], [-0.6, 0.2, 0.7], 0.4, 0.34, 0.5, true);
      rig.addStars(body, [0, 2.9, 0], 0.4);
      rig.custom = (s) => {
        puffs.forEach((q) => q.p.scale.setScalar(q.r * (1 + 0.05 * Math.sin(s.ph * 2 + q.ph) + 0.02 * (s.combo || 0))));
        strands.forEach((h, i) => { h.rotation.z = Math.sin(s.ph * 1.5 + i) * 0.05; });
        rig.sy = 1 + 0.03 * Math.sin(s.ph * 1.8);
        rig.lift = 0.08 + 0.08 * Math.sin(s.t * 1.4) + 0.05 * s.rageK * Math.sin(s.t * 14);
        wp.scale.setScalar(0.15 * (0.9 + 0.2 * s.pulse));
      };
    },

    // 3 Etagen-Erna (Endboss): dreistöckige Hochzeitstorte; zweite Phase: die oberste Etage rutscht
    (rig, kit) => {
      const { GEO, add, group, damp } = kit;
      const { body, M } = rig;
      const cake = [M(0xffc8e4, { roughness: 0.55 }), M(0xc8fff0, { roughness: 0.55 }), M(0xffe0f0, { roughness: 0.55 })];
      const cream = M(0xfff8f0, { roughness: 0.6 });
      const choc = M(0x6b3a2a, { roughness: 0.45 });
      const berry = M(0xff2a5a, { roughness: 0.25 });
      const tiers = [];
      [[1.35, 0.7, 0.0], [1.0, 0.62, 0.7], [0.66, 0.54, 1.3]].forEach(([r, h, y], i) => {
        const g = group(body, [0, y, 0]);
        add(g, GEO.cyl, cake[i], [0, h / 2, 0], [r, h, r]);
        add(g, GEO.torus, cream, [0, h * 0.95, 0], [r * 1.0, r * 1.0, 1.4], [Math.PI / 2, 0, 0]);
        add(g, GEO.torus, cream, [0, h * 0.05, 0], [r * 1.0, r * 1.0, 1.1], [Math.PI / 2, 0, 0]);
        for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; add(g, GEO.sph, cream, [Math.cos(a) * r * 1.0, h * 0.78, Math.sin(a) * r * 1.0], 0.09); }
        tiers.push({ g, r, h, y });
      });
      // Gesicht auf der mittleren Etage
      const mid = tiers[1].g;
      for (const s of [-1, 1]) {
        rig.eye(mid, [s * 0.3, 0.38, 0.9], 0.15, 0x3a1a3a);
        add(mid, GEO.sph, cake[0], [s * 0.55, 0.2, 0.8], [0.12, 0.07, 0.05]);
      }
      add(mid, GEO.half, rig.black, [0, 0.12, 0.98], [0.16, 0.07, 0.04], [Math.PI, 0, 0]);
      // oberste Etage: Kirsche (Schwachpunkt) und Brautpaar aus Zucker
      const top = tiers[2].g;
      const cherry = add(top, GEO.sph, rig.weakM(0xff2a5a), [0, 0.74, 0], 0.17);
      rig.weakParts.push(cherry);
      add(top, GEO.cyl, choc, [-0.28, 0.72, 0.1], [0.07, 0.35, 0.07]);
      add(top, GEO.cyl, cream, [0.28, 0.72, 0.1], [0.08, 0.32, 0.08]);
      add(top, GEO.sph, cream, [0.28, 0.95, 0.1], 0.07);
      add(top, GEO.sph, choc, [-0.28, 0.95, 0.1], 0.07);
      rig.weakSpot(top, [0, 0.74, 0.12], [0, 0, 1], 0.28);
      // Streusel und Kerzen
      for (let i = 0; i < 3; i++) { const a = i * 2.1; add(tiers[0].g, GEO.cyl, cream, [Math.cos(a) * 0.95, 0.9, Math.sin(a) * 0.95], [0.04, 0.3, 0.04]); add(tiers[0].g, GEO.sph, rig.glowM(0xffcf3a, 1.6), [Math.cos(a) * 0.95, 1.1, Math.sin(a) * 0.95], [0.05, 0.08, 0.05]); }
      rig.crack(tiers[0].g, [0.5, 0.35, 1.25], [0.3, 0, 1], 0.2, 0.5, 0.5);
      rig.plaster(tiers[0].g, [-0.8, 0.3, 1.0], [-0.6, 0.1, 0.8], 0.4, 0.4, 0.3, true);
      rig.addStars(body, [0, 2.8, 0], 0.5);
      let slide = 0;
      rig.custom = (s) => {
        slide = damp(slide, s.phase2 ? 1 : 0, 2.5, s.dt);
        // zweite Phase: die oberste Etage verrutscht, sie wackelt schief
        top.position.x = slide * 0.18;
        top.rotation.z = -slide * 0.2 + Math.sin(s.ph * 2.4) * 0.02 * (1 + s.rageK);
        tiers[1].g.rotation.z = Math.sin(s.ph * 1.7) * 0.015 * (1 + slide);
        cherry.scale.setScalar(0.17 * (0.92 + 0.16 * s.pulse));
        rig.sy = 1 + 0.02 * Math.sin(s.ph * 2);
        rig.lift = Math.abs(Math.sin(s.t * 7)) * 0.05 * s.rageK;
      };
    },
  ],

  // ------------------------------------------------------------ Beute
  beute: [
    // Gummi: Gummibärchen-Stab, Gummi-Ohrenmütze, Gelee-Panzer, Gummi-Herz
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip } = kit;
      const GUM = 0xff4a5a, GUM_L = 0xff8a92;
      return {
        nick: ['Gummibärchen-Stab', 'Gummi-Ohrenmütze', 'Gelee-Panzer', 'Gummi-Herz'],
        waffe: () => ({
          parts: [
            ...grip(0.4, 0xfff0d8),
            p(GEO.sph, GUM, [0, 0.66, 0], [0.18, 0.22, 0.14]),
            p(GEO.sph, GUM, [0, 0.9, 0], [0.13, 0.12, 0.11]),
            ...[-1, 1].map((s) => p(GEO.sph, GUM, [s * 0.1, 0.99, 0], 0.05)),
            ...[-1, 1].map((s) => p(GEO.sph, GUM, [s * 0.2, 0.7, 0], [0.09, 0.05, 0.05])),
            p(GEO.torus, null, [0, 0.42, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, 0xffffff, [-0.05, 0.72, 0.1], [0.05, 0.08, 0.02], [0, 0, 0.3], 'g'),
            p(GEO.octa, null, [0, 1.12, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.75, 0], r: 0.36 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(GUM, c),
            ...[-1, 1].map((s) => p(GEO.sph, GUM, [s * 0.7, topOf(c) * 0.8, -0.1], 0.28)),
            ...[-1, 1].map((s) => p(GEO.sph, GUM_L, [s * 0.7, topOf(c) * 0.8, 0.0], [0.15, 0.15, 0.1])),
            p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'),
            p(GEO.sph, 0xffffff, [0.3, c * 0.8, 0.8], [0.12, 0.06, 0.04], [0, 0, 0.5], 'g'),
            p(GEO.octa, null, [0, topOf(c) + 0.1, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h), GUM),
              ...around(6, (a) => p(GEO.sph, GUM_L, [Math.sin(a) * R(h * 0.5) * 1.07, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.07], [0.22, h * 0.3, 0.05], [0, a, 0]), 0.2),
              p(GEO.torus, null, [0, 0.05, 0], [1.06, 1.06, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.75, R(h * 0.75) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h, t * 1.12], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          ...[-1, 1].map((s) => p(GEO.sph, GUM, [s * 0.13, 0.08, 0], [0.18, 0.18, 0.1])),
          p(GEO.cone, GUM, [0, -0.14, 0], [0.26, 0.34, 0.1], [Math.PI, Math.PI / 4, 0]),
          p(GEO.sph, 0xffffff, [-0.12, 0.14, 0.09], [0.06, 0.04, 0.02], [0, 0, 0.5]),
          p(GEO.torus, null, [0, 0.36, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.sph, null, [0.06, 0.0, 0.1], 0.045, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, -0.02, 0.07], [0.04, 0.06, 0.03], [0, 0, 0], 'x'),
        ],
      };
    },
    // Lolli: Riesen-Lolli, Spiral-Hut, Zuckerstangen-Panzer, Bonbon
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip } = kit;
      const PINK = 0xff4a8a, MINTC = 0x4ae0b0;
      return {
        nick: ['Riesen-Lolli', 'Spiral-Hut', 'Zuckerstangen-Brustpanzer', 'Bonbon'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0xfff8f0, [0, 0.35, 0], [0.04, 0.7, 0.04]),
            p(GEO.cyl, PINK, [0, 0.86, 0], [0.3, 0.07, 0.3], [Math.PI / 2, 0, 0]),
            p(GEO.torus, 0xffffff, [0, 0.86, 0.04], [0.22, 0.22, 0.7]),
            p(GEO.torus, 0xffffff, [0, 0.86, 0.04], [0.11, 0.11, 0.7]),
            p(GEO.torus, null, [0, 0.5, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, null, [0, 0.86, 0.1], 0.05, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.28, 0], [0.05, 0.09, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.86, 0], r: 0.38 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(PINK, c),
            ...[0.5, 0.85, 1.15].map((ph, i) => p(GEO.torus, i % 2 ? MINTC : 0xffffff, [0, topOf(c) * Math.cos(ph), 0], [K * Math.sin(ph) * 1.02, K * Math.sin(ph) * 1.02, 0.8], FLAT)),
            p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.5, 1.05], 0.07, [0, 0, 0], 'g'),
            p(GEO.cone, null, [0, topOf(c) + 0.14, 0], [0.07, 0.2, 0.07], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h), 0xfff8f0),
              ...around(8, (a, i) => p(GEO.box, PINK, [Math.sin(a) * R(h * 0.5) * 1.05, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.05], [0.16, h * 0.98, 0.05], [0, a, (i % 2 ? 1 : -1) * 0.25]), 0.1),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.5, R(h * 0.5) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.1], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.sph, MINTC, [0, 0, 0], [0.22, 0.16, 0.16]),
          ...[-1, 1].map((s) => p(GEO.cone, 0xffffff, [s * 0.3, 0, 0], [0.11, 0.18, 0.02], [0, 0, -s * Math.PI / 2])),
          p(GEO.torus, 0xffffff, [0, 0, 0.1], [0.12, 0.08, 0.5]),
          p(GEO.torus, null, [0, 0.3, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.sph, 0xffffff, [-0.08, 0.06, 0.14], [0.06, 0.03, 0.02], [0, 0, 0.5], 'g'),
          p(GEO.octa, null, [0, 0, 0.14], [0.04, 0.06, 0.03], [0, 0, 0], 'x'),
        ],
      };
    },
    // Watte: Watte-Stab, Watte-Wolke, Wolkenweste, Zuckerkristall
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO } = kit;
      const WOOL = 0xffb0dc, WOOL_L = 0xffe0f0, WOOL_B = 0xc8d8ff;
      return {
        nick: ['Watte-Stab', 'Watte-Wolke', 'Wolkenweste', 'Zuckerkristall'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0xfff8f0, [0, 0.35, 0], [0.035, 0.7, 0.035]),
            p(GEO.sph, WOOL, [0, 0.85, 0], [0.22, 0.22, 0.2]),
            p(GEO.sph, WOOL_L, [0.12, 0.98, 0.04], 0.14),
            p(GEO.sph, WOOL_B, [-0.12, 0.96, -0.02], 0.13),
            p(GEO.sph, WOOL_L, [0, 0.72, 0.1], 0.12),
            p(GEO.torus, null, [0, 0.45, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, null, [0, 0.88, 0.2], 0.05, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.3, 0], [0.05, 0.09, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.88, 0], r: 0.38 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(WOOL_L, c),
            ...around(7, (a, i) => p(GEO.sph, i % 2 ? WOOL : WOOL_B, [Math.sin(a) * 0.95, topOf(c) * 0.6, Math.cos(a) * 0.95], 0.28), 0.2),
            p(GEO.sph, WOOL, [0, topOf(c) + 0.05, 0], 0.4),
            p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.6, 1.1], 0.08, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, topOf(c) + 0.5, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.04, 1.04, h), WOOL_L),
              ...[0.2, 0.5, 0.8].flatMap((f, k) => around(7, (a, i) => p(GEO.sph, (i + k) % 2 ? WOOL : WOOL_B, [Math.sin(a) * R(h * f) * 1.08, h * f, Math.cos(a) * R(h * f) * 1.08], 0.2), k * 0.4)),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.5, R(h * 0.5) * 1.16], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.1], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.octa, 0xfff0fa, [0, 0, 0], [0.18, 0.34, 0.16]),
          p(GEO.octa, 0xffd0ec, [0.18, -0.1, 0], [0.1, 0.2, 0.09], [0, 0, -0.5]),
          p(GEO.octa, 0xffd0ec, [-0.17, -0.12, 0], [0.09, 0.18, 0.08], [0, 0, 0.5]),
          p(GEO.torus, null, [0, 0.4, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.octa, null, [0, 0.05, 0.12], [0.05, 0.1, 0.03], [0, 0, 0], 'g'),
          p(GEO.sph, null, [0.2, 0.2, 0.05], 0.04, [0, 0, 0], 'x'),
        ],
      };
    },
    // Torten: Tortenheber, Sahnehaube, Fondant-Panzer, Kirsche
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip, blade } = kit;
      const CREAMC = 0xfff8f0, CAKEP = 0xffc8e4, CAKEM = 0xc8fff0, CHERRY = 0xff2a5a, CHOC = 0x6b3a2a;
      return {
        nick: ['Tortenheber', 'Sahnehaube', 'Fondant-Panzer', 'Kirsche'],
        waffe: () => ({
          parts: [
            ...grip(0.3, CHOC),
            p(GEO.box, 0xc9d0da, [0, 0.4, 0], [0.05, 0.18, 0.02]),
            p(GEO.cone, 0xdfe5ee, [0, 0.75, 0], [0.24, 0.5, 0.02], [0, 0, Math.PI]),
            p(GEO.box, CAKEP, [0.04, 0.78, 0.03], [0.1, 0.06, 0.04], [0, 0, 0.2]),
            p(GEO.torus, null, [0, 0.32, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, CHERRY, [0, 0.9, 0.04], 0.05, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.06, 0], [0.05, 0.09, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.7, 0], r: 0.38 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(CREAMC, c),
            ...around(8, (a) => p(GEO.sph, CREAMC, [Math.sin(a) * 1.0, 0.04, Math.cos(a) * 1.0], 0.16), 0.2),
            p(GEO.sph, CREAMC, [0, topOf(c) * 0.95, 0], [0.4, 0.2, 0.4]),
            p(GEO.sph, CAKEP, [0, topOf(c) * 1.05, 0], [0.24, 0.14, 0.24]),
            p(GEO.sph, CHERRY, [0, topOf(c) + 0.2, 0], 0.11),
            p(GEO.torus, null, [0, c * 0.4, 0], [K, K, 0.6], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.6, 1.05], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, topOf(c) + 0.38, 0], [0.06, 0.1, 0.06], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h * 0.5), CAKEP),
              p(tube(t * 1.0, 1.0, h * 0.5), CAKEM),
              ...[0.5, 0.98].map((f) => p(GEO.torus, CREAMC, [0, h * f, 0], [R(h * f) * 1.04, R(h * f) * 1.04, 1.0], FLAT)),
              ...around(8, (a) => p(GEO.sph, CREAMC, [Math.sin(a) * R(h * 0.3) * 1.06, h * 0.3, Math.cos(a) * R(h * 0.3) * 1.06], 0.07), 0.2),
              p(GEO.torus, null, [0, 0.05, 0], [1.06, 1.06, 0.6], FLAT, 't'),
              p(GEO.sph, CHERRY, [0, h * 0.75, R(h * 0.75) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.1], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.sph, CHERRY, [-0.1, -0.08, 0], [0.2, 0.2, 0.18]),
          p(GEO.sph, CHERRY, [0.14, -0.1, 0], [0.18, 0.18, 0.16]),
          p(GEO.cyl, 0x3f7a2a, [0.0, 0.2, 0], [0.012, 0.3, 0.012], [0, 0, 0.5]),
          p(GEO.cyl, 0x3f7a2a, [0.05, 0.2, 0], [0.012, 0.3, 0.012], [0, 0, -0.45]),
          p(GEO.sph, 0xffffff, [-0.16, -0.02, 0.15], [0.05, 0.03, 0.02], [0, 0, 0.5], 'g'),
          p(GEO.torus, null, [0.02, 0.42, 0], [0.05, 0.05, 0.4], FLAT, 't'),
          p(GEO.octa, null, [0.02, -0.08, 0.16], [0.04, 0.06, 0.03], [0, 0, 0], 'x'),
        ],
      };
    },
  ],
};
