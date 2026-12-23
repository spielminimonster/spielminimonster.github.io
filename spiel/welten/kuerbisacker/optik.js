// Welt 12: Kürbisacker, Spielbild. Ewiger Herbstabend, mild gruselig, kein Blut.
// Farbkern: Kürbisorange, Dämmerviolett, Nebelgrau. Kein Import: alle Werkzeuge kommen als `kit`.
// Leistung: keine dynamischen Lichter, Leuchten nur über glow, Geometrien der Kulisse bleiben klein.

const ORANGE = 0xff8a1f;
const ORANGE_D = 0xc8501a;
const GLUT = 0xffb03a;
const VIOLETT = 0x3a1e5a;
const STROH = 0xe0b050;
const STROH_D = 0xa87a2a;
const HOLZ = 0x4a3426;
const HOLZ_L = 0x7a5a3c;
const ACKER = 0x4a3626;
const SCHOLLE = 0x2c1c38;
const GRAU = 0x8a8098;

export default {
  // ------------------------------------------------------------------ Himmel und Licht
  look: {
    name: 'Kürbisacker',
    sky: { day: [0x25103f, 0x5a2a6a, 0xc0584a, 0xff9a3a], night: [0x080416, 0x1a0e34, 0x3e2050, 0x8a4038], dusk: 0xff7a2a },
    fog: { day: 0x4a2a5a, night: 0x1a0e2c, near: 14, far: 58 },
    sun: { day: [0xffb070, 1.9], night: [0xc8b8ff, 1.9] },
    hemi: { day: [0xb48ccc, 0x6a4030, 1.05], night: [0x8070b8, 0x403048, 1.05] },
    rim: { day: [0xff8a3a, 1.1], night: [0xa890ff, 1.2] },
    cloud: { day: [0x9a6a8a, 0x3a1e4a, 0.4], night: [0x4a3a6a, 0x1a1030, 0.5], amount: 0.9 },
    tint: [0x6a3a28, 0.4], stars: 1.0,
    weather: { color: 0xe8802a, k: 2.0, size: 0.1, vy: -0.65, vx: 0.45, sway: 0.9, amount: 0.7 },
  },
  farben: {
    name: 'Kürbisacker', haupt: 0xe87a1f, akzent: 0xffa030, schatten: 0x2a1642,
    nacht: { haupt: 0xb8561a, akzent: 0xffa040, schatten: 0x160c28, rand: 0xff9a3a },
    laub: [0x4a1c10, 0x9a3a14, 0xd8701e, 0xf5b040], laub2: [0x2a1a3a, 0x5a3a58, 0x9a5a3a, 0xd09a4a],
    moos: [0x5a5068, 0x9a90a8, 0xd0c8d8], // Spinnweben und Nebelfahnen statt Moos
    stamm: [0x1a1218, 0x3a2a2a, 0x6a4a3c], birke: [0xb8a8b8, 0xe8dce0], holz: [HOLZ, HOLZ_L],
    fels: [0x2a2238, 0x504668, 0x8a7ea0], kappe: [0x6a4a20, 0xc09040], kappeLage: 'moos',
    gras: [0x3a2a18, 0x7a5a28, 0xc09a48], blumen: [0xff8a1f, 0xffcf3a, 0xb06ad8, 0xfff0d0], blumenGlut: 0.6,
    frucht: 0xff8a1f, glut: GLUT, kristall: [0x7a3aa8, 0xe0a0ff], stoff: [0xff8a1f, 0x7a3aa8, 0xe8d8b0],
    wasser: [0x2a1a4a, 0x7a5ab0], rand: 0xffa84a, teilchen: [0xff9a3a, 0xffcf6a, 0xc8602a],
  },
  boden: {
    basis: 0x3a2a22,
    flecken: [[0x5a3a28, 0.3, 140, 30, 110], [0x241a1c, 0.4, 120, 30, 120], [0xa85a1c, 0.3, 90, 20, 60], [0xd8901e, 0.2, 40, 20, 50], [0x4a3a5a, 0.18, 30, 40, 100]],
    halme: [[0x8a6a30, 0.4], [0x4a3018, 0.42], [0xc08a2a, 0.3]],
    tupfen: [0xff8a1f, 0xffcf3a, 0x9a5ac8, 0xfff0d0], nTupfen: 150, leuchtTupfen: 0.4,
  },
  insel: { top: ACKER, side: SCHOLLE, path: 0xb88a4a, water: 0x6a4aa8, gem: ORANGE },
  stimmung: [['blatt', 38, [0xe07a1f, 0xc8501a, 0xf0b040]], ['gluehwurm', 24, [0xffa030, 0xffd060, 0xff7a1a]]],
  staub: 0x8a6a58,
  effekte: { kristall: 0xffa030, fels: 0x3a2a40, staub: 0x8a6a5a, gischt: 0xd8c8e8, falter: [0, [0xff9a3a]], vogel: [5, 0x140c1c], licht: [8, 0xffa030] },

  // ------------------------------------------------------------------ Pflanzen
  arten: {
    baeume: [['kuerbisacker-knorr', 4], ['kuerbisacker-laterne', 3], ['kuerbisacker-scheuche', 1.6], ['knorrbaum', 1.5]],
    pracht: ['kuerbisacker-prachtkuerbis', 'kuerbisacker-prachtlaterne'],
    pflanzen: [['kuerbisacker-kuerbis', 4], ['kuerbisacker-mais', 3.5], ['kuerbisacker-stroh', 2], ['hochgras', 2.5], ['gras', 2.5], ['pilze', 1.2], ['busch', 1], ['blumen', 1]],
    wasser: [],
    felsen: [['fels', 3], ['felsgruppe', 1.2], ['kiesel', 2], ['kuerbisacker-grab', 1.2]],
  },
  natur(kit) {
    const { plan, geruest, krone, streu, haengeLicht, fahneHaeng, dreh, rohr, kugel, klump, kiste, brocken, okta, prisma, band, LAGE, v3, rampe } = kit;
    const TAU = Math.PI * 2;
    const rippen = [[0.0, 0.0], [0.7, 0.02], [0.98, 0.3], [1.02, 0.55], [0.92, 0.82], [0.55, 1.0], [0.18, 0.97], [0, 0.9]];
    /** Ein Kürbis: gerippter Körper, Stiel mit Ranke, wahlweise mit leuchtendem Gesicht. */
    const kuerbis = (B, F, x, z, r, o = {}) => {
      const farbe = o.c ?? [0xa83a12, 0xe8701a, 0xffa040];
      B.teil(dreh(rippen, B.fern ? 10 : 14, { lappen: [9, 0.07, 0] }), { p: [x, 0, z], s: [r, r * 0.9, r], c: farbe, lage: LAGE.glatt, himmel: 0.3, glow: o.gesicht ? 0.25 : 0 });
      B.teil(rohr([v3(x, r * 0.86, z), v3(x + 0.02, r * 1.0, z + 0.01), v3(x + r * 0.12, r * 1.16, z)], [r * 0.12, r * 0.07], 5, { ringe: 3 }), { c: [0x4a5a20, 0x7a8a30], lage: LAGE.holz, wind: 0.2 });
      if (o.gesicht && !B.fern) {
        const zf = z + r * 0.93;
        for (const s of [-1, 1]) B.teil(prisma(3, 0.2, 0), { p: [x + s * r * 0.32, r * 0.55, zf], r: [Math.PI / 2, 0, s * 0.4], s: [r * 0.17, r * 0.06, r * 0.17], c: [GLUT, 0xfff0a0], glow: 2.6, himmel: 0 });
        B.teil(kiste(), { p: [x, r * 0.28, zf], s: [r * 0.5, r * 0.09, r * 0.06], c: [GLUT, 0xfff0a0], glow: 2.4, himmel: 0 });
      }
    };
    plan('kuerbisacker-kuerbis', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R;
      kuerbis(B, F, 0, 0, 0.2 + R() * 0.05, { gesicht: o.variante === 1, c: o.variante === 2 ? [0x5a6a2a, 0x8aa040, 0xc0d070] : null });
      if (!B.fern) {
        kuerbis(B, F, 0.3, 0.18, 0.1 + R() * 0.04, { c: [0x9a3010, 0xd8601a, 0xf59a36] });
        // Ranke am Boden
        B.teil(rohr([v3(0.05, 0.04, 0.2), v3(0.2, 0.02, 0.32), v3(0.4, 0.03, 0.2), v3(0.5, 0.04, 0.3)], [0.012, 0.008], 3, { ringe: 6 }), { c: [0x4a5a20, 0x7a8a30], lage: LAGE.laub, wind: 0.2 });
      }
    });
    plan('kuerbisacker-mais', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 3 : 5;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = R() * 0.14, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.9 + R() * 0.45;
        B.teil(rohr([v3(x, 0, z), v3(x + 0.03, h * 0.55, z), v3(x + 0.07 * (R() - 0.5), h, z)], [0.022, 0.012], 4, { ringe: 4 }), { c: [0x6a6a2a, 0xb8a850], lage: LAGE.laub, wind: 0.8, phase: B.ph0 });
        for (let k = 0; k < 3; k++) { // lange, hängende Blätter
          const la = a + k * 2.1, y0 = h * (0.25 + 0.2 * k), ln = 0.38 + 0.1 * R();
          B.teil(band([v3(x, y0, z), v3(x + Math.cos(la) * ln * 0.5, y0 + 0.18, z + Math.sin(la) * ln * 0.5), v3(x + Math.cos(la) * ln, y0 - 0.06, z + Math.sin(la) * ln)], (t) => 0.1 * (1 - t * 0.8), { ringe: 3, seite: v3(-Math.sin(la), 0, Math.cos(la)) }), { c: [0x7a7a2c, 0xc8b858], lage: LAGE.laub, wind: 1.2, phase: B.ph0, himmel: 0 });
        }
        if (!B.fern) B.teil(kugel(1), { p: [x + 0.04, h * 0.62, z + 0.04], s: [0.04, 0.1, 0.04], r: [0.2, 0, 0.2], c: [0xe8b030, 0xffe070], lage: LAGE.glatt, himmel: 0 });
        B.teil(okta(), { p: [x, h + 0.02, z], s: [0.03, 0.07, 0.03], c: STROH, wind: 0.8, phase: B.ph0 });
      }
    });
    plan('kuerbisacker-stroh', { art: 'pflanze', varianten: 2 }, (B) => {
      // Strohballen: liegende Rolle mit Bindeschnur
      B.teil(dreh([[0, -0.5], [0.95, -0.5], [1, -0.4], [1, 0.4], [0.95, 0.5], [0, 0.5]], 14, { flach: true }), { p: [0, 0.4, 0], r: [0, 0, Math.PI / 2], s: [0.4, 0.42, 0.4], c: [STROH_D, STROH, 0xf5d888], lage: LAGE.moos, himmel: 0.2, fleck: 0.14 });
      for (const z of [-0.2, 0.18]) B.teil(rohr([v3(-0.4, 0.82, z), v3(0, 0.84, z)], [0.01, 0.01], 3, { ringe: 1 }), { c: 0x6a4a2a });
    });
    plan('kuerbisacker-grab', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
      // schiefer, bemooster Stein mit Spinnweb-Fahne: gruselig, aber niedlich
      const v = o.variante;
      B.teil(dreh([[0.5, 0], [0.55, 0.3], [0.5, 0.55], [0.3, 0.72], [0, 0.78]], 8, { flach: true }), { p: [0, -0.02, 0], r: [0, 0.4, (v - 1) * 0.12], s: [0.4, 0.8 + v * 0.1, 0.12], c: F.fels, gy: [0, 0.8], lage: LAGE.stein, licht: 0.2 });
      B.teil(klump(v, 1), { p: [0.1, 0.02, 0.1], s: [0.2, 0.06, 0.12], c: F.kappe, lage: LAGE.moos });
      if (!B.fern) fahneHaeng(B, v3(-0.12, 0.7, 0.05), 0.4, F.moos, { breite: 0.1 });
    });
    plan('kuerbisacker-knorr', { art: 'baum', varianten: 3 }, (B, F, o) => {
      // schiefer, kahler Knorrbaum mit wenigen Blättern, Spinnweben und einem Kürbis in der Astgabel
      const R = B.R, p = o.pracht;
      const g = geruest(B, { h: 1.7 + R() * 0.4, r: 0.24, neig: 0.65, kurv: 0.5, aeste: 4, astLen: 1.0, astHoch: 0.55, astAb: 0.4, wurzel: 1.4, wurzeln: 6, zweige: 2, c: F.stamm, duenn: 0.55, seg: 8 });
      krone(B, g.tips.filter((t, i) => t.top || i % 2 === 0), { r: 0.34, c: o.variante % 2 ? F.laub : F.laub2, sat: 1, sq: 0.6, breit: 1.15 });
      if (!B.fern) {
        for (let i = 0; i < 3; i++) { const tp = g.tips[i % g.tips.length]; fahneHaeng(B, tp.p.clone().add(v3((R() - 0.5) * 0.3, -0.05, (R() - 0.5) * 0.3)), 0.4 + R() * 0.5, F.moos, { breite: 0.12 }); }
        if (o.variante === 2) kuerbis(B, F, 0.1, 0.05, 0.14, {}); // Kürbis am Fuß
      }
    });
    plan('kuerbisacker-laterne', { art: 'baum', varianten: 2 }, (B, F, o) => {
      // Baum mit Laternenkürbissen, die an Schnüren hängen und glühen
      const R = B.R;
      const g = geruest(B, { h: 1.9 + R() * 0.3, r: 0.22, neig: 0.4, kurv: 0.3, aeste: 4, astLen: 0.95, astHoch: 0.5, wurzel: 1.1, c: F.stamm, duenn: 0.55, seg: 8 });
      const kr = krone(B, g.tips, { r: 0.4, c: o.variante % 2 ? F.laub : F.laub2, sat: 2, sq: 0.7, breit: 1.1 });
      const n = B.fern ? 3 : 6;
      streu(B, kr, n, (pt, d, k) => {
        haengeLicht(B, pt, 0.3 + R() * 0.5, GLUT, { phase: k.ph, k: 1.9, glow: 2.2 });
      }, true);
    });
    plan('kuerbisacker-scheuche', { art: 'baum', varianten: 2 }, (B, F, o) => {
      // Vogelscheuchenpfahl: Querholz, Strohhände, Hut, Flickenhemd
      const R = B.R, h = 1.7;
      B.teil(rohr([v3(0, -0.05, 0), v3(0.03, h, 0)], [0.05, 0.04], 5, { ringe: 3 }), { c: F.holz, lage: LAGE.holz });
      B.teil(kiste(), { p: [0.02, h * 0.72, 0], s: [1.15, 0.07, 0.07], r: [0, 0, (R() - 0.5) * 0.12], c: F.holz, lage: LAGE.holz });
      B.teil(dreh([[0.5, -0.5], [0.42, 0], [0.5, 0.5], [0, 0.5]], 8), { p: [0.02, h * 0.55, 0.0], s: [0.3, 0.7, 0.2], c: o.variante ? [0x3a2a58, 0x6a4a8a] : [0x6a3a22, 0xa86a3a], lage: LAGE.stoff, wind: 0.5, phase: B.ph0 });
      B.teil(kugel(1), { p: [0.03, h + 0.12, 0], s: [0.17, 0.2, 0.17], c: [0xc8a060, 0xf0d890], lage: LAGE.stoff });
      B.teil(dreh([[0.34, 0], [0.3, 0.02], [0.2, 0.1], [0.14, 0.3], [0, 0.36]], 8), { p: [0.03, h + 0.26, 0], r: [0, 0, 0.18], s: 1, c: [0x2a1a3a, 0x5a3a7a], lage: LAGE.stoff });
      for (const s of [-1, 1]) {
        B.teil(rohr([v3(s * 0.5, h * 0.72, 0), v3(s * 0.62, h * 0.66, 0.02)], [0.04, 0.05], 4, { ringe: 1 }), { c: STROH, lage: LAGE.moos, wind: 0.6, phase: B.ph0 });
        for (let k = 0; k < 3; k++) B.teil(rohr([v3(s * 0.62, h * 0.66, 0), v3(s * (0.7 + 0.05 * k), h * 0.6 - 0.05 * k, 0.03 * k)], [0.012, 0.006], 3, { ringe: 1 }), { c: STROH, lage: LAGE.moos, wind: 1, phase: B.ph0 });
        B.teil(kugel(1), { p: [s * 0.07 + 0.03, h + 0.14, 0.14], s: 0.03, c: 0x120a14, himmel: 0 });
      }
      B.teil(okta(), { p: [0.03, h + 0.1, 0.17], s: [0.04, 0.025, 0.02], c: 0xffa030, glow: 2.2, himmel: 0 });
      if (!B.fern) B.teil(prisma(3, 0.6, 0.2), { p: [0.03, h + 0.04, 0.16], s: [0.04, 0.02, 0.03], c: 0xffa030, glow: 1.4, himmel: 0 });
    });
    const grossK = (B, F, o) => {
      // das Prachtstück: riesiger Laternenkürbis mit Krone aus Ranken
      const r = 1.1;
      kuerbis(B, F, 0, 0, r, { gesicht: true, c: [0x8a2a0e, 0xe06a16, 0xff9a36] });
      kuerbis(B, F, 1.3, 0.3, 0.38, {});
      kuerbis(B, F, -1.2, 0.5, 0.32, { c: [0x5a6a2a, 0x8aa040, 0xc0d070] });
      B.teil(kugel(1), { p: [0, r * 0.2, r * 0.7], s: [r * 0.7, r * 0.5, r * 0.3], c: [GLUT, 0xfff0a0], glow: 0.9, himmel: 0 });
    };
    plan('kuerbisacker-prachtkuerbis', { art: 'pracht', varianten: 1 }, grossK);
    plan('kuerbisacker-prachtlaterne', { art: 'pracht', varianten: 1 }, (B, F, o) => {
      // Laternenbaum, groß, mit vielen leuchtenden Kürbis-Laternen
      const R = B.R;
      const g = geruest(B, { h: 3.2, r: 0.5, neig: 0.5, kurv: 0.4, aeste: 5, astLen: 1.6, astHoch: 0.55, wurzel: 1.6, wurzeln: 7, c: F.stamm, duenn: 0.55, seg: 12 });
      const kr = krone(B, g.tips, { r: 0.8, c: F.laub, sat: 3, sq: 0.7, breit: 1.1 });
      if (!B.fern) streu(B, kr, 14, (pt, d, k) => haengeLicht(B, pt, 0.4 + R() * 0.8, GLUT, { phase: k.ph, k: 2.2, glow: 2.3 }), true);
    });
  },

  // ------------------------------------------------------------------ Ferne: Riesenmond, Hügel, Windmühle, Nebel
  ferne(N, A, kit) {
    const { THREE, rng, kreis, dreh } = kit;
    const C = (h) => new THREE.Color(h);
    const r = rng(77);
    // der große Mond mit Hof (hinter allem)
    A.tupfer(196, 740, 330, 420, 420, C(0xff9a50).multiplyScalar(0.5), { a: 0.18, glow: 1, ph: 0.2 });
    N.eck(190, kreis(740, 330, 175, 175, 36), { oben: C(0xffe0a0), unten: C(0xffb868), dunst: 0.05, a: 0.96 });
    for (const [x, y, s] of [[690, 290, 38], [790, 370, 28], [715, 385, 20], [800, 290, 16]]) N.eck(189, kreis(x, y, s, s, 12), { oben: C(0xe8b878), unten: C(0xe0a868), dunst: 0.05, a: 0.55 });
    // Fledermäuse queren den Mond: kleine Schwärme laufen über die vorhandenen Vogelzüge
    // Hügelketten im Dunst, vorn dunkler
    N.kamm(185, (x) => 520 - 60 * Math.sin(x / 260 + 0.4) - 24 * Math.sin(x / 97 + 2), { oben: C(0x6a3a7a), unten: C(0x7a4468), dunst: 0.75, a: 0.9 });
    // Windmühle als Scherenschnitt auf dem mittleren Hügel
    const mx = 250, my = 560, mh = 150;
    const kamm2 = (x) => 600 - 48 * Math.sin(x / 210 + 1.9) - 18 * Math.sin(x / 71);
    N.kamm(140, kamm2, { oben: C(0x4a2a5a), unten: C(0x5a3050), dunst: 0.55, a: 0.94 });
    const dunkel = C(0x2e1840);
    const fuss = kamm2(mx) + 6;
    N.eck(138, [[mx - 46, fuss], [mx - 28, fuss - mh], [mx + 28, fuss - mh], [mx + 46, fuss]], { oben: dunkel, unten: C(0x3a2050), dunst: 0.5 });
    N.eck(138, [[mx - 38, fuss - mh], [mx, fuss - mh - 62], [mx + 38, fuss - mh]], { oben: C(0x24122e), unten: dunkel, dunst: 0.5 });
    const hx = mx, hy = fuss - mh + 24;
    for (let i = 0; i < 4; i++) {
      const a = 0.3 + (i * Math.PI) / 2;
      const q = dreh([[hx - 7, hy], [hx + 7, hy], [hx + 12, hy - 118], [hx - 5, hy - 118]], hx, hy, a);
      N.eck(137, q, { oben: dunkel, unten: dunkel, dunst: 0.5 });
    }
    A.tupfer(137, mx + 4, fuss - mh * 0.45, 7, 9, C(0xffa030).multiplyScalar(0.85), { a: 0.9, glow: 1, ph: 0.4 });
    // kahle Bäume auf dem vorderen Kamm
    const h3 = (x) => 700 - 44 * Math.sin(x / 170 + 4) - 22 * Math.sin(x / 59 + 1);
    const baum = (x, s) => {
      const y = h3(x) + 4;
      N.eck(104, [[x - 6 * s, y], [x - 3 * s, y - 70 * s], [x + 3 * s, y - 70 * s], [x + 7 * s, y]], { oben: C(0x1e1030), unten: C(0x2a1a3a), dunst: 0.35 });
      for (const [dx, dy, len, w] of [[-1, 50, 54, 0.5], [1, 62, 60, -0.4], [-1, 72, 36, 0.8], [1, 78, 40, -0.7]]) {
        const bx = x, by = y - dy * s;
        N.eck(104, dreh([[bx - 3 * s, by], [bx + 3 * s, by], [bx + 2 * s + dx * len * s, by - len * 0.7 * s], [bx - 2 * s + dx * len * s, by - len * 0.7 * s]], bx, by, w * dx * 0.3), { oben: C(0x1e1030), unten: C(0x1e1030), dunst: 0.35 });
      }
    };
    for (const [x, s] of [[110, 1.1], [420, 0.8], [640, 1.0], [930, 1.2], [1050, 0.7]]) baum(x, s);
    // Kürbisse (leuchtend) und Zaun auf dem Vordergrund-Kamm
    for (let i = 0; i < 9; i++) {
      const x = -60 + r() * 1200, s = 7 + r() * 8;
      N.eck(104, kreis(x, h3(x) - s * 0.2, s * 1.2, s, 9), { oben: C(0xb85a1a), unten: C(0x8a3a14), dunst: 0.3 });
      if (r() > 0.5) A.tupfer(103, x, h3(x) - s * 0.2, s * 0.6, s * 0.5, C(0xffa030).multiplyScalar(0.8), { a: 0.7, glow: 1, ph: r() });
    }
    N.kamm(104, h3, { oben: C(0x2e1a42), unten: C(0x4a2a40), dunst: 0.36, a: 0.97, tief: 280 });
    // Nebelschwaden, die am Boden wandern
    for (let i = 0; i < 9; i++) N.tupfer(120 + (i % 3) * 18, -200 + r() * 1500, 700 + r() * 200, 260 + r() * 200, 50 + r() * 30, C(0xb8a8c8), { a: 0.22, dunst: 0.3, mx: 180 + r() * 120, tempo: 0.006 + r() * 0.005, ph: r() });
    // Glutschein am Horizont
    A.tupfer(150, 540, 650, 1300, 150, C(0xff7a2a).multiplyScalar(0.5), { a: 0.18, glow: 1, ph: 0.6 });
  },

  // ------------------------------------------------------------------ Kulisse
  build(B, kit) {
    const { THREE, SPOT, spot, hdrCol, TAU } = kit;
    const R = B.R;
    const TOP = ACKER;
    const SIDE = SCHOLLE;
    const FACE = [0xfff0a0, GLUT];
    /** Kürbis: gerippt aus zwei Kugeln, Stiel; face = leuchtendes Gesicht nach vorn. */
    const kuerbis = (S, x, z, s, col = ORANGE, face = false, ico = false) => {
      const sh = ico ? 'ico' : 'sph';
      S.add(sh, col, [x, 0.4 * s, z], [0.5 * s, 0.4 * s, 0.5 * s]);
      S.add(sh, col, [x, 0.4 * s, z], [0.36 * s, 0.4 * s, 0.5 * s], [0, 0.8, 0], 0.88);
      S.add('cyl', 0x4a5a20, [x, 0.84 * s, z], [0.06 * s, 0.16 * s, 0.06 * s], [0.2, 0, 0.3]);
      if (face) {
        S.glow('octa', FACE[0], 2.4, [x - 0.18 * s, 0.5 * s, z + 0.45 * s], [0.09 * s, 0.09 * s, 0.03 * s]);
        S.glow('octa', FACE[0], 2.4, [x + 0.18 * s, 0.5 * s, z + 0.45 * s], [0.09 * s, 0.09 * s, 0.03 * s]);
        S.glow('box', FACE[1], 2.2, [x, 0.27 * s, z + 0.47 * s], [0.34 * s, 0.07 * s, 0.03 * s]);
      }
    };
    /** Gedrehter, kahler Baum aus Zylindern; mit Blattbüscheln. */
    const baum = (S, x, z, s, laub = 0xc8501a) => {
      S.push([x, 0, z], s, [0, R() * 2, 0]);
      S.add('cyl', 0x2a1c26, [0, 0.6, 0], [0.14, 1.2, 0.14], [0.05, 0, 0.12]);
      S.add('cyl', 0x2a1c26, [0.18, 1.3, 0], [0.07, 0.7, 0.07], [0, 0, -0.9]);
      S.add('cyl', 0x2a1c26, [-0.2, 1.2, 0.05], [0.06, 0.6, 0.06], [0, 0, 0.9]);
      S.add('cyl', 0x2a1c26, [0.02, 1.55, -0.1], [0.05, 0.5, 0.05], [0.3, 0, 0.2]);
      S.add('ico', laub, [0.48, 1.55, 0], [0.26, 0.2, 0.26]);
      S.add('ico', 0x9a3a14, [-0.5, 1.45, 0.05], [0.22, 0.17, 0.22]);
      S.add('ico', 0xd8701e, [0.1, 1.9, -0.1], [0.2, 0.16, 0.2]);
      S.pop();
    };
    const laterneBaum = (S, x, z, s) => {
      baum(S, x, z, s);
      for (const [dx, dy, dz] of [[0.35, 1.2, 0.2], [-0.4, 1.1, 0.15], [0.05, 1.5, 0.3]]) {
        S.add('cyl', 0x1a1018, [x + dx * s, (dy + 0.2) * s, z + dz * s], [0.008 * s, 0.4 * s, 0.008 * s]);
        S.glow('ico', GLUT, 2.1, [x + dx * s, (dy - 0.1) * s, z + dz * s], [0.1 * s, 0.1 * s, 0.1 * s]);
      }
    };
    const zaun = (S, x, z, len, rot = 0, h = 0.55) => {
      S.push([x, 0, z], 1, [0, rot, 0]);
      const n = Math.max(2, Math.round(len / 0.5));
      for (let i = 0; i <= n; i++) S.add('cyl', HOLZ_L, [-len / 2 + (len * i) / n, h / 2, 0], [0.04, h, 0.04], [0, 0, (R() - 0.5) * 0.15]);
      S.add('box', HOLZ, [0, h * 0.78, 0], [len, 0.05, 0.03], [0, 0, 0.03]);
      S.add('box', HOLZ, [0, h * 0.42, 0], [len, 0.05, 0.03], [0, 0, -0.02]);
      S.pop();
    };
    const scheuche = (S, x, z, s) => {
      S.push([x, 0, z], s, [0, -0.3, 0]);
      S.add('cyl', HOLZ, [0, 0.8, 0], [0.04, 1.6, 0.04]);
      S.add('box', HOLZ, [0, 1.15, 0], [1.1, 0.06, 0.06]);
      S.add('box', 0x6a3a22, [0, 0.95, 0], [0.38, 0.55, 0.2]);
      S.add('sph', 0xe0b868, [0, 1.52, 0.02], [0.17, 0.2, 0.17]);
      S.add('cone', 0x2a1a3a, [0.02, 1.78, 0], [0.22, 0.34, 0.22], [0, 0, 0.2]);
      S.add('cyl', 0x2a1a3a, [0.02, 1.64, 0], [0.3, 0.04, 0.3]);
      for (const sx of [-1, 1]) S.add('cone', STROH, [sx * 0.6, 1.1, 0], [0.05, 0.2, 0.05], [0, 0, sx * 1.9]);
      S.glow('octa', GLUT, 2.0, [-0.06, 1.52, 0.17], [0.03, 0.03, 0.01]);
      S.glow('octa', GLUT, 2.0, [0.1, 1.52, 0.17], [0.03, 0.03, 0.01]);
      S.pop();
    };
    const mais = (S, x, z, s, n = 4) => {
      for (let i = 0; i < n; i++) {
        const h = (1.0 + R() * 0.5) * s;
        const px = x + (i % 2) * 0.2 * s + R() * 0.1, pz = z + Math.floor(i / 2) * 0.18 * s;
        S.add('cyl', 0xb8a850, [px, h / 2, pz], [0.025 * s, h, 0.025 * s], [(R() - 0.5) * 0.2, 0, (R() - 0.5) * 0.2]);
        S.add('cone', 0x9a8a38, [px + 0.14 * s, h * 0.65, pz], [0.05 * s, 0.4 * s, 0.015 * s], [0, 0, -1.1]);
        S.add('cone', 0x9a8a38, [px - 0.14 * s, h * 0.5, pz], [0.05 * s, 0.4 * s, 0.015 * s], [0, 0, 1.1]);
        S.add('ico', 0xe8b030, [px, h * 0.6, pz + 0.04], [0.035 * s, 0.09 * s, 0.035 * s]);
      }
    };
    const furchen = (S, r, n, h = 0.02) => {
      for (let i = 0; i < n; i++) {
        const z = (-0.6 + (1.2 * i) / Math.max(1, n - 1)) * r * 0.82;
        S.add('box', 0x2a1c1a, [0, h, z], [r * 1.5, 0.03, 0.09]);
      }
    };
    const stroh = (S, x, z, s) => {
      S.add('cyl', STROH, [x, 0.38 * s, z], [0.4 * s, 0.7 * s, 0.4 * s], [0, 0, Math.PI / 2]);
      S.add('box', 0x5a3a22, [x, 0.38 * s, z + 0.1 * s], [0.04 * s, 0.84 * s, 0.84 * s], [0, 0, 0]);
    };

    // nah links: Furchen, Kürbisbeet und Laternenbaum
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    furchen(a.S, 1.9, 4);
    laterneBaum(a.S, -1.0, -0.5, 0.9);
    kuerbis(a.S, 0.5, 0.2, 0.9, ORANGE, true);
    kuerbis(a.S, -0.2, 0.55, 0.55, ORANGE_D, false, true);
    kuerbis(a.S, 1.1, 0.5, 0.45, 0x6a7a30, false, true);
    zaun(a.S, 0.3, -0.8, 1.4, 0.15);
    a.S.glow('ico', GLUT, 1.7, [-1.3, 0.2, 0.7], 0.06);
    // nah rechts: Vogelscheuche im Maisfeld
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    furchen(b.S, 2.0, 4);
    scheuche(b.S, 0.1, -0.1, 1.0);
    mais(b.S, -1.5, -0.7, 1.0, 6);
    mais(b.S, 1.2, -0.6, 0.9, 6);
    kuerbis(b.S, -0.6, 0.6, 0.55, ORANGE, false, true);
    kuerbis(b.S, 0.9, 0.65, 0.7, ORANGE_D, true);
    // Mitte links: Strohballen, krummer Baum, Zaun
    const c = B.isle(...SPOT.ml, 2.4, TOP, SIDE, { sx: 1.1 });
    baum(c.S, -1.3, -0.4, 1.1);
    stroh(c.S, 0.6, -0.3, 1.0);
    stroh(c.S, 1.2, 0.2, 0.8);
    stroh(c.S, 0.9, -0.1, 0.7);
    zaun(c.S, -0.2, 0.9, 1.8, -0.1);
    kuerbis(c.S, -0.8, 0.45, 0.6, ORANGE, true);
    // Mitte rechts: Kürbisbeet mit dem Kürbis-Berg
    const d = B.isle(...SPOT.mr, 2.3, TOP, SIDE);
    furchen(d.S, 2.3, 4);
    for (const [x, z, s, col] of [[-0.6, -0.3, 0.8, ORANGE], [0.2, -0.5, 1.0, ORANGE_D], [0.9, -0.1, 0.8, ORANGE], [-0.1, 0.3, 0.6, 0x6a7a30], [0.5, 0.5, 0.7, ORANGE], [-1.1, 0.5, 0.5, ORANGE_D]]) kuerbis(d.S, x, z, s, col, false, true);
    kuerbis(d.S, 0.3, 0.05, 0.7, ORANGE, true);
    mais(d.S, 1.5, -0.9, 0.9, 4);
    // fern: die Windmühle auf dem Hügel mit Spukhaus-Fenster
    const f = B.isle(...SPOT.far, 6.0, 0x3a2a3c, SIDE, { sx: 1.25, bob: 0.2 });
    f.S.add('half', 0x3e2c3c, [0, -0.02, -0.3], [4.2, 1.4, 2.6]);
    f.S.push([0, 1.3, -0.4], 1.35);
    f.S.add('cyl', 0x8a7a8a, [0, 1.3, 0], [0.95, 2.6, 0.95]);
    f.S.add('cyl', 0x6a5a6a, [0, 0.12, 0], [1.15, 0.3, 1.15]);
    f.S.add('cone', 0x3a1e4a, [0, 3.0, 0], [1.1, 1.0, 1.1]);
    f.S.add('box', 0x2a1a22, [0, 0.55, 0.92], [0.5, 0.9, 0.08]);
    f.S.glow('box', GLUT, 2.1, [0, 1.8, 0.93], [0.34, 0.4, 0.04]);
    f.S.glow('box', GLUT, 2.0, [0, 2.45, 0.93], [0.28, 0.3, 0.04]);
    f.S.pop();
    const blades = B.part(f, [0, 3.3 * 1.35 - 0.15, -0.4 + 1.1], (S) => {
      S.add('sph', 0x3a2430, [0, 0, 0], 0.17);
      for (let i = 0; i < 4; i++) {
        const an = (i * Math.PI) / 2;
        S.push([0, 0, 0], 1, [0, 0, an]);
        S.add('box', HOLZ, [0, 1.4, 0], [0.09, 2.8, 0.07]);
        S.add('box', 0x8a7a68, [0.2, 1.55, 0.02], [0.4, 1.6, 0.03]);
        S.pop();
      }
    });
    kuerbis(f.S, -3.2, 0.3, 1.5, ORANGE, true);
    kuerbis(f.S, -2.3, 0.9, 1.0, ORANGE_D, false, true);
    kuerbis(f.S, 3.0, 0.5, 1.3, ORANGE, false, true);
    laterneBaum(f.S, 4.2, -0.9, 1.8);
    baum(f.S, -4.6, -1.0, 1.7);
    zaun(f.S, 1.8, 1.7, 2.4, 0.1, 0.7);
    scheuche(f.S, -1.0, 1.5, 1.4);
    // vorn unten: Kürbis und Heu
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    kuerbis(g1.S, 0, 0, 0.85, ORANGE, true);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    stroh(g2.S, 0, 0, 0.6);
    kuerbis(g2.S, 0.3, 0.2, 0.4, ORANGE_D, false, true);

    // Teilchen: Nebelschwaden (groß, dünn), Glühwürmchen und taumelnde Herbstblätter
    const NF = 14;
    const fog = [];
    for (let i = 0; i < NF; i++) fog.push({ x: -6 + R() * 12, y: 1 + R() * 3.6, z: -30 - R() * 24, sp: 0.1 + R() * 0.16, ph: R() * 6 });
    B.motes(NF, 3.4, (i, t, dt, pos, col, boost) => {
      const q = fog[i];
      const k = (t * q.sp * 0.15 + q.ph) % 1;
      pos[i * 3] = q.x + (k - 0.5) * 8;
      pos[i * 3 + 1] = q.y + Math.sin(t * 0.2 + q.ph) * 0.3;
      pos[i * 3 + 2] = q.z;
      const f0 = Math.sin(k * Math.PI) * 0.1;
      col[i * 3] = 0.8 * f0; col[i * 3 + 1] = 0.68 * f0; col[i * 3 + 2] = 1.0 * f0;
    });
    const NW = 30;
    const lw = [];
    const lc = [hdrCol(0xffb03a, 2.2), hdrCol(0xffd870, 2.2)];
    for (let i = 0; i < NW; i++) lw.push({ x: -8 + R() * 16, y: 0.6 + R() * 5, z: -14 - R() * 36, ph: R() * 6, sp: 0.7 + R() * 1.1, c: lc[i % 2] });
    B.motes(NW, 0.3, (i, t, dt, pos, col, boost) => {
      const q = lw[i];
      pos[i * 3] = q.x + Math.sin(t * 0.3 + q.ph) * 0.6;
      pos[i * 3 + 1] = q.y + Math.sin(t * 0.5 + q.ph * 2) * 0.4;
      pos[i * 3 + 2] = q.z;
      const f0 = 0.15 + 0.85 * Math.pow(Math.abs(Math.sin(t * q.sp * 0.5 + q.ph)), 3) + boost * 0.5;
      col[i * 3] = q.c[0] * f0; col[i * 3 + 1] = q.c[1] * f0; col[i * 3 + 2] = q.c[2] * f0;
    });
    const NL = 36;
    const bl = [];
    const bc = [hdrCol(0xe07a1f, 1.1), hdrCol(0xc8501a, 1.1), hdrCol(0xf0b040, 1.1)];
    for (let i = 0; i < NL; i++) bl.push({ x: -9 + R() * 18, z: -12 - R() * 30, ph: R(), sp: 0.05 + R() * 0.07, sw: R() * 6, c: bc[i % 3] });
    B.motes(NL, 0.22, (i, t, dt, pos, col, boost) => {
      const q = bl[i];
      const k = (t * q.sp * (1 + boost) + q.ph) % 1;
      pos[i * 3] = q.x + Math.sin(t * 0.9 + q.sw) * 0.8 + k * 3;
      pos[i * 3 + 1] = 7 - k * 8;
      pos[i * 3 + 2] = q.z;
      const f0 = Math.sin(k * Math.PI) * 0.9;
      col[i * 3] = q.c[0] * f0; col[i * 3 + 1] = q.c[1] * f0; col[i * 3 + 2] = q.c[2] * f0;
    });
    B.ticks.push((t, dt, env, boost) => {
      blades.rotation.z = -t * (0.35 + boost * 1.4);
      B.glowMat.color.setScalar(0.9 + 0.12 * Math.sin(t * 1.9) + 0.05 * Math.sin(t * 6.1) + (env?.night ?? 0) * 0.2 + boost * 0.4);
    });
  },

  // ------------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0x6a3a22, 0x4a2a3a], glow: 0xff8a1f, css: '#ffa040' },
    features: [
      [[ 'sph', 0, 0xe8701a, 1, 0, 0.17, 0, 0.2, 0.16, 0.2], ['cyl', 0, 0x4a5a20, 1, 0.01, 0.37, 0, 0.03, 0.08, 0.03], ['sph', 0, 0xc8501a, 1, 0.3, 0.1, 0.15, 0.1, 0.08, 0.1]],
      [['sph', 0, 0xe8701a, 1, 0, 0.17, 0, 0.2, 0.16, 0.2], ['octa', 1, 0xfff0a0, 2.2, -0.06, 0.2, 0.18, 0.04, 0.04, 0.015], ['octa', 1, 0xfff0a0, 2.2, 0.06, 0.2, 0.18, 0.04, 0.04, 0.015], ['cyl', 0, 0x4a5a20, 1, 0.01, 0.37, 0, 0.03, 0.08, 0.03]],
      [['cyl', 0, 0x4a3426, 1, 0, 0.35, 0, 0.03, 0.7, 0.03], ['cyl', 0, 0x4a3426, 1, 0, 0.5, 0, 0.3, 0.03, 0.03], ['cyl', 0, 0xe0b868, 1, 0, 0.7, 0, 0.09, 0.1, 0.09], ['cone', 0, 0x2a1a3a, 1, 0, 0.82, 0, 0.12, 0.14, 0.12]],
      [['cyl', 0, 0xb8a850, 1, -0.15, 0.3, 0, 0.025, 0.6, 0.025], ['cyl', 0, 0xb8a850, 1, 0.1, 0.25, 0.12, 0.025, 0.5, 0.025], ['cone', 0, 0x9a8a38, 1, 0.3, 0.2, -0.1, 0.05, 0.3, 0.05], ['sph', 0, 0xe8b030, 1, -0.15, 0.3, 0.04, 0.03, 0.08, 0.03]],
      [['cyl', 0, 0xe0b050, 1, 0, 0.16, 0, 0.26, 0.28, 0.26], ['half', 0, 0x8a7ea0, 1, 0.3, 0, 0.25, 0.14, 0.2, 0.08]],
    ],
    // Hinweis: worldmap.js bevorzugt aktuell sein eingebautes Windmühle-Modell vor diesem.
    wahrzeichen: {
      Windmühle(g, kit) {
        const { GEO, mat, glow, add, group } = kit;
        add(g, GEO.cyl, mat(0x8a7a8a), [0, 0.1, 0], [0.34, 0.2, 0.34]);
        add(g, GEO.cyl, mat(0xb8a8b8), [0, 0.48, 0], [0.26, 0.76, 0.26]);
        add(g, GEO.cone, mat(0x3a1e4a), [0, 1.04, 0], [0.36, 0.4, 0.36]);
        add(g, GEO.box, mat(0x2a1a22), [0, 0.24, 0.27], [0.15, 0.3, 0.04]);
        const w = add(g, GEO.box, glow(0xffb03a, 2.2), [0, 0.56, 0.265], [0.12, 0.14, 0.02]);
        w.castShadow = false;
        const hub = group(g, [0, 0.82, 0.3]);
        add(hub, GEO.sph, mat(0x3a2430), [0, 0, 0], 0.07);
        for (let i = 0; i < 4; i++) {
          const arm = group(hub);
          arm.rotation.z = (i * Math.PI) / 2;
          add(arm, GEO.box, mat(0x4a3426), [0, 0.32, 0], [0.05, 0.62, 0.025]);
          add(arm, GEO.box, mat(0xd8c8a8), [0.08, 0.38, 0.01], [0.12, 0.38, 0.01]);
        }
        const pumpkin = add(g, GEO.sph, mat(0xe8701a), [0.42, 0.1, 0.25], [0.13, 0.1, 0.13]);
        pumpkin.castShadow = true;
        g.userData.tick = (t) => { hub.rotation.z = t * 1.2; };
      },
    },
  },

  // ------------------------------------------------------------------ Bosse
  bosse: [
    // 0 Vogelscheuchen-Volker: Strohmann auf Pfahl, der Hut rutscht im Schwachpunkt-Fenster
    (rig, kit) => {
      const { THREE, GEO, add, group } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const stroh = M(0xe0b050, { roughness: 0.85 }), strohD = M(0xa87a2a, { roughness: 0.9 });
      const holz = M(0x5a3a22, { roughness: 0.7 });
      const hemd = M(0x7a3aa8, { roughness: 0.8 }), flick = M(0xe8701a, { roughness: 0.8 });
      const sack = M(0xc8a060, { roughness: 0.9 });
      const hutM = M(0x2a1a3a, { roughness: 0.6 });
      const bandM = M(0xff8a1f, { roughness: 0.6 });
      const kopfM = rig.weakM(0xd8b070, 0.35);
      const g = group(body);
      rig.tilt = g;
      add(g, GEO.cyl, holz, [0, 0.9, -0.1], [0.07, 1.8, 0.07]);
      add(g, GEO.box, holz, [0, 1.4, -0.05], [1.9, 0.12, 0.12]);
      const rumpf = add(g, GEO.sph, hemd, [0, 1.1, 0], [0.55, 0.62, 0.42]);
      add(g, GEO.box, flick, [0.2, 1.0, 0.36], [0.22, 0.26, 0.04], [0, 0, 0.3]);
      add(g, GEO.box, M(0x3fa34a, { roughness: 0.8 }), [-0.18, 1.25, 0.38], [0.18, 0.18, 0.04], [0, 0, -0.2]);
      add(g, GEO.torus, M(0x2a1a22), [0, 0.84, 0], [0.5, 0.4, 0.9], [HPI, 0, 0]);
      const hals = add(g, GEO.cyl, stroh, [0, 1.62, 0], [0.12, 0.12, 0.12]);
      const head = group(g, [0, 1.95, 0]);
      add(head, GEO.sph, sack, [0, 0, 0], [0.42, 0.46, 0.4]);
      add(head, GEO.sph, kopfM, [0, 0.24, -0.02], [0.35, 0.22, 0.34]);
      for (const s of [-1, 1]) {
        rig.eye(head, [s * 0.18, 0.04, 0.34], 0.1, 0xffb03a);
        add(head, GEO.box, M(0x2a1a22), [s * 0.2, 0.17, 0.36], [0.2, 0.05, 0.05], [0, 0, s * 0.35]);
      }
      add(head, GEO.cone, M(0xe8701a, { roughness: 0.6 }), [0, -0.05, 0.4], [0.06, 0.16, 0.06], [HPI, 0, 0]);
      for (let i = 0; i < 5; i++) add(head, GEO.box, M(0x2a1a22), [-0.2 + i * 0.1, -0.2, 0.34], [0.03, 0.08, 0.03], [0, 0, 0]);
      add(head, GEO.box, M(0x2a1a22), [0, -0.2, 0.34], [0.46, 0.03, 0.03]);
      for (let i = 0; i < 7; i++) add(head, GEO.cone, stroh, [-0.4 + i * 0.13, 0.28 - Math.abs(i - 3) * 0.02, 0.1], [0.03, 0.12, 0.03], [0.3, 0, (i - 3) * 0.35]);
      // Hut: rutscht, wenn der Schwachpunkt offen ist
      const hat = group(head, [0, 0.4, -0.02]);
      add(hat, GEO.cyl, hutM, [0, 0, 0], [0.56, 0.05, 0.56]);
      add(hat, GEO.cyl, hutM, [0, 0.26, 0], [0.32, 0.5, 0.32]);
      add(hat, GEO.cyl, bandM, [0, 0.08, 0], [0.335, 0.1, 0.335]);
      add(hat, GEO.box, M(0xffd23d), [0, 0.08, 0.33], [0.13, 0.12, 0.03]);
      rig.weakSpot(head, [0, 0.55, 0.15], [0, 0.5, 0.85], 0.34);
      rig.lightGain = 0.5;
      // Arme am Querholz, Stroh quillt aus den Ärmeln
      const arms = [-1, 1].map((s) => {
        const a = group(g, [s * 0.5, 1.38, 0.04]);
        add(a, GEO.sph, hemd, [s * 0.3, -0.04, 0], [0.34, 0.15, 0.15]);
        add(a, GEO.sph, strohD, [s * 0.74, -0.06, 0], [0.12, 0.1, 0.1]);
        for (let i = 0; i < 4; i++) add(a, GEO.cone, stroh, [s * (0.78 + i * 0.03), -0.06 - 0.03 * i, (i - 1.5) * 0.04], [0.02, 0.2, 0.02], [0, 0, s * 1.5 + (i - 1.5) * 0.25]);
        return { a, s };
      });
      for (let i = 0; i < 6; i++) add(g, GEO.cone, stroh, [-0.2 + i * 0.08, 0.82, 0.1], [0.03, 0.2, 0.03], [Math.PI, 0, (i - 2.5) * 0.15]);
      const rabe = group(g, [0.95, 1.5, 0]); // Krähe auf dem Querholz
      add(rabe, GEO.sph, M(0x140c1c, { roughness: 0.4 }), [0, 0.1, 0], [0.15, 0.13, 0.12]);
      add(rabe, GEO.cone, M(0xff8a1f), [0.15, 0.12, 0], [0.04, 0.1, 0.04], [0, 0, -HPI]);
      rig.crack(g, [0.25, 0.7, 0.4], [0.3, 0.2, 0.9], 0.3, 0.4, 0.5);
      rig.plaster(g, [-0.3, 1.1, 0.4], [-0.4, 0.2, 0.85], -0.3, 0.3, 0.2, true);
      rig.addStars(head, [0, 1.0, 0], 0.4);
      rig.custom = (s) => {
        const still = 1 - s.weakK;
        g.rotation.z = Math.sin(s.ph * 1.4) * 0.03 * still;
        head.rotation.z = Math.sin(s.ph * 0.9) * 0.08 * still;
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.1 * s.rageK;
        const w = s.weakK;
        hat.position.set(0.1 * w, 0.4 - 0.1 * w - 0.12 * w * Math.sin(s.t * 14), -0.02 - 0.5 * w);
        hat.rotation.set(-0.9 * w, 0, 0.12 + 0.3 * w * Math.sin(s.t * 10));
        arms.forEach((o, i) => (o.a.rotation.z = o.s * (0.08 * Math.sin(s.ph * 1.6 + i) + 0.7 * s.rageK * Math.abs(Math.sin(s.t * 8 + i)))));
        rabe.rotation.z = 0.2 * Math.sin(s.ph * 3);
        rabe.visible = s.rageK < 0.5; // fliegt bei Wut davon
        hals.scale.y = 0.12 + 0.02 * w;
      };
    },
    // 1 Laubbläser-Lena: Frau mit Laubbläser-Rucksack, bläst eine Blätterwolke
    (rig, kit) => {
      const { GEO, add, group } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const jacke = M(0xe8701a, { roughness: 0.55 }), jackeD = M(0xb8501a, { roughness: 0.6 });
      const weste = M(0xffd23d, { roughness: 0.5 }), hose = M(0x3a2a58, { roughness: 0.7 });
      const haut = M(0xf6c3a0, { roughness: 0.4 }), haar = M(0x6a3a22, { roughness: 0.6 });
      const gerät = M(0x3a8a4a, { roughness: 0.4 }), geräD = M(0x24402c, { roughness: 0.5 });
      const schutz = M(0x2a2a3a, { roughness: 0.4 });
      const laub = [0xe07a1f, 0xc8501a, 0xf0b040, 0x9a3a14].map((c) => M(c, { roughness: 0.7 }));
      const k = group(body);
      rig.tilt = k;
      for (const s of [-1, 1]) add(k, GEO.sph, hose, [s * 0.22, 0.34, 0], [0.18, 0.38, 0.2]);
      for (const s of [-1, 1]) add(k, GEO.sph, M(0x2a1a22), [s * 0.22, 0.08, 0.1], [0.2, 0.12, 0.28]);
      add(k, GEO.sph, jacke, [0, 0.98, 0], [0.5, 0.6, 0.38]);
      add(k, GEO.box, weste, [0, 0.95, 0.34], [0.5, 0.5, 0.05]);
      add(k, GEO.box, M(0xdddddd), [0, 1.0, 0.37], [0.5, 0.06, 0.02]);
      add(k, GEO.torus, jackeD, [0, 0.72, 0], [0.46, 0.4, 0.9], [HPI, 0, 0]);
      // Rucksack-Motor
      add(k, GEO.box, geräD, [0, 1.0, -0.42], [0.46, 0.6, 0.3]);
      add(k, GEO.cyl, gerät, [0, 0.98, -0.62], [0.17, 0.2, 0.17], [HPI, 0, 0]);
      const rotor = group(k, [0, 0.98, -0.74]);
      for (let i = 0; i < 4; i++) add(rotor, GEO.box, M(0xc8d0d8), [0, 0, 0], [0.34, 0.04, 0.02], [0, 0, (i * Math.PI) / 4]);
      const head = group(k, [0, 1.62, 0]);
      add(head, GEO.sph, haut, [0, 0, 0], [0.34, 0.37, 0.34]);
      add(head, GEO.sph, haar, [0, 0.12, -0.08], [0.37, 0.3, 0.37]);
      for (const s of [-1, 1]) {
        rig.eye(head, [s * 0.14, 0.02, 0.29], 0.1, 0x6fd8ff);
        add(head, GEO.sph, schutz, [s * 0.36, 0.0, 0], [0.12, 0.2, 0.2]); // Gehörschutz
      }
      add(head, GEO.torus, schutz, [0, 0.12, 0], [0.37, 0.35, 0.6], [0, HPI, 0]);
      add(head, GEO.box, M(0xc8d8e8, { transparent: true, opacity: 0.55 }), [0, 0.0, 0.33], [0.4, 0.14, 0.03]); // Schutzbrille
      add(head, GEO.box, M(0xe85a5a), [0, -0.12, 0.31], [0.1, 0.03, 0.03]);
      // Blasarm: Rohr mit Düse nach vorn
      const arm = group(k, [0.5, 1.12, 0.05]);
      add(arm, GEO.sph, jacke, [0.05, -0.1, 0.06], [0.14, 0.26, 0.14], [0, 0, 0.3]);
      add(arm, GEO.cyl, geräD, [0.0, -0.32, 0.55], [0.1, 1.1, 0.1], [HPI * 0.92, 0, 0]);
      const duese = add(arm, GEO.cone, gerät, [0.0, -0.32, 1.2], [0.2, 0.34, 0.2], [HPI * 0.92, 0, 0]);
      const armL = group(k, [-0.5, 1.12, 0.05]);
      add(armL, GEO.sph, jacke, [-0.05, -0.12, 0.08], [0.14, 0.26, 0.14], [0.3, 0, -0.3]);
      add(armL, GEO.sph, haut, [-0.12, -0.34, 0.2], 0.1);
      const wolke = group(k, [0.5, 0.76, 1.5]); // Blätterwolke vor der Düse
      const bl = [];
      for (let i = 0; i < 14; i++) {
        const l = add(wolke, GEO.box, laub[i % 4], [0, 0, 0], [0.16, 0.025, 0.1]);
        l.castShadow = false;
        bl.push({ l, o: i / 14, a: i * 2.3 });
      }
      add(k, GEO.sph, rig.glowM(0xffd23d, 0.5), [0, 1.0, 0.4], 0.08); // Lampe an der Weste
      rig.crack(k, [0.3, 0.75, 0.38], [0.3, 0.2, 0.9], 0.3, 0.4, 0.5);
      rig.plaster(head, [-0.15, 0.2, 0.28], [-0.3, 0.4, 0.8], -0.3, 0.26, 0.2, true);
      rig.addStars(head, [0, 0.6, 0], 0.4);
      rig.custom = (s) => {
        const blow = 0.5 + 0.5 * Math.sin(s.ph * 1.6);
        rotor.rotation.z = s.t * (22 + 30 * s.rageK);
        k.rotation.x = -0.06 * blow - 0.1 * s.rageK;
        rig.lift = Math.abs(Math.sin(s.t * 10)) * 0.08 * s.rageK;
        arm.rotation.x = -0.1 + 0.07 * Math.sin(s.ph * 3.2);
        armL.rotation.x = -0.15 * blow;
        head.rotation.y = Math.sin(s.ph * 0.7) * 0.15;
        duese.scale.set(0.2, 0.34 * (1 + 0.1 * blow), 0.2);
        wolke.visible = true;
        bl.forEach((o, i) => {
          const u = (s.t * (0.55 + 0.5 * s.rageK) + o.o) % 1;
          o.l.position.set(Math.sin(o.a + u * 6) * (0.2 + u * 0.6) + u * 0.9, Math.sin(o.a * 2 + u * 5) * 0.3 * u + u * 0.1, u * 2.2);
          o.l.rotation.set(u * 9 + o.a, u * 7, u * 5);
          o.l.scale.setScalar(Math.sin(u * Math.PI) * (0.6 + 0.8 * s.rageK));
        });
      };
    },
    // 2 Laken-Lothar: Gespenst im Bettlaken (Schild = das Laken)
    (rig, kit) => {
      const { GEO, add, group, THREE } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const laken = M(0xf4f0f8, { roughness: 0.8 }), lakenD = M(0xc8c0d8, { roughness: 0.85 });
      const schwarz = M(0x120c1c, { roughness: 0.5 });
      const ketteM = rig.metalM(0x8a8aa0);
      const g = group(body);
      rig.tilt = g;
      const schweb = group(g, [0, 0, 0]);
      // Körper: Glocke aus Kugeln und Zipfeln unten
      add(schweb, GEO.cone, laken, [0, 0.95, 0], [0.92, 1.5, 0.82]);
      add(schweb, GEO.sph, laken, [0, 1.6, 0], [0.62, 0.62, 0.58]);
      const zipfel = [];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const z = add(schweb, GEO.cone, i % 2 ? laken : lakenD, [Math.sin(a) * 0.84, 0.22, Math.cos(a) * 0.74], [0.2, 0.46, 0.2], [Math.PI, 0, 0]);
        zipfel.push({ z, a });
      }
      // Augenlöcher und Mund
      for (const s of [-1, 1]) {
        add(schweb, GEO.sph, schwarz, [s * 0.24, 1.68, 0.5], [0.15, 0.2, 0.07]);
        rig.eye(schweb, [s * 0.24, 1.66, 0.52], 0.1, 0x9fe8ff);
      }
      add(schweb, GEO.sph, schwarz, [0, 1.3, 0.54], [0.17, 0.12, 0.06]);
      // Arme aus dem Laken
      const arms = [-1, 1].map((s) => {
        const a = group(schweb, [s * 0.55, 1.35, 0.1]);
        add(a, GEO.sph, laken, [s * 0.28, -0.05, 0.12], [0.34, 0.13, 0.13], [0, 0, s * -0.2]);
        return { a, s };
      });
      // Kettenrassel
      const kette = group(schweb, [0.62, 0.9, 0.35]);
      for (let i = 0; i < 6; i++) add(kette, GEO.torus, ketteM, [0, -i * 0.12, 0], [0.06, 0.06, 0.6], [i % 2 ? HPI : 0, 0, 0]);
      add(kette, GEO.sph, ketteM, [0, -0.78, 0], 0.1);
      // das Laken reißt ein, wenn Lothar angeschlagen ist
      const riss = group(schweb, [0.1, 1.0, 0.7]);
      add(riss, GEO.box, schwarz, [0, 0, 0], [0.5, 0.05, 0.03], [0, 0, 0.4]);
      add(riss, GEO.box, schwarz, [0.1, -0.1, 0], [0.3, 0.04, 0.03], [0, 0, -0.5]);
      rig.hurtAt(0.6, riss);
      rig.plaster(schweb, [-0.3, 1.1, 0.62], [-0.4, 0.2, 0.85], -0.3, 0.3, 0.3, true);
      rig.addStars(schweb, [0, 2.4, 0], 0.4);
      rig.custom = (s) => {
        const sw = Math.sin(s.ph * 1.3);
        rig.lift = 0.3 + 0.12 * Math.sin(s.ph * 2) + Math.abs(Math.sin(s.t * 9)) * 0.1 * s.rageK;
        schweb.rotation.z = sw * 0.07;
        schweb.rotation.y = Math.sin(s.ph * 0.8) * 0.12;
        zipfel.forEach((o, i) => { o.z.rotation.x = Math.PI + Math.sin(s.ph * 3 + i) * 0.14; });
        arms.forEach((o, i) => (o.a.rotation.z = o.s * (0.12 * Math.sin(s.ph * 2 + i) - 0.9 * s.rageK * Math.abs(Math.sin(s.t * 6 + i)))));
        kette.rotation.z = Math.sin(s.ph * 4) * (0.25 + 0.5 * s.rageK);
        kette.rotation.x = Math.sin(s.ph * 3) * 0.15;
      };
    },
    // 3 Der Kürbiskönig: Riesenkürbis mit Laternengesicht, Krone und Ranken
    (rig, kit) => {
      const { THREE, GEO, add, group, tube, hose } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const kuerbis = M(0xe8701a, { roughness: 0.4 }), kuerbisD = M(0xc8501a, { roughness: 0.45 });
      const gold = rig.metalM(0xf2c230, 0.2);
      const stiel = M(0x4a5a20, { roughness: 0.7 }), ranke = M(0x5a7a2a, { roughness: 0.7 });
      const gl = rig.glowM(0xffb03a, 1.9);
      const innen = M(0x2a1208, { roughness: 0.9 });
      const rubin = rig.glowM(0xff3d5a, 1.2);
      const k = group(body);
      rig.tilt = k;
      // Rumpf: fünf Rippen (Kugeln) um die Mitte
      add(k, GEO.sph, kuerbis, [0, 1.2, 0], [1.0, 0.88, 0.92]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(k, GEO.sph, i % 2 ? kuerbis : kuerbisD, [Math.sin(a) * 0.5, 1.2, Math.cos(a) * 0.46], [0.56, 0.86, 0.52], [0, -a, 0]);
      }
      add(k, GEO.cyl, stiel, [0.0, 2.14, 0], [0.13, 0.3, 0.13], [0.1, 0, 0.25]);
      // Gesicht: leuchtende Augen, Nase, Zackenmund
      for (const s of [-1, 1]) {
        add(k, GEO.cone, innen, [s * 0.38, 1.5, 0.86], [0.2, 0.28, 0.06], [0, 0, 0], 1);
        const ee = rig.eye(k, [s * 0.38, 1.46, 0.9], 0.14, 0xffe14a);
        add(k, GEO.box, kuerbisD, [s * 0.38, 1.7, 0.84], [0.34, 0.07, 0.08], [0, 0, s * 0.45]);
      }
      add(k, GEO.cone, gl, [0, 1.24, 0.92], [0.1, 0.16, 0.05], [0, 0, Math.PI]);
      const mund = group(k, [0, 0.95, 0.87]);
      add(mund, GEO.box, innen, [0, 0, 0], [0.8, 0.26, 0.06]);
      const zahn = [];
      for (let i = 0; i < 7; i++) {
        const x = -0.34 + i * 0.113;
        add(mund, GEO.cone, gl, [x, i % 2 ? 0.1 : -0.1, 0.03], [0.06, 0.1, 0.03], [0, 0, i % 2 ? Math.PI : 0]);
      }
      // Schwachpunkt: leuchtende Laternenkerze im Bauch (Mund)
      const kerze = add(k, GEO.sph, rig.glowM(0xffd23d, 1.6), [0, 0.95, 0.8], [0.2, 0.2, 0.1]);
      // Krone auf dem Stiel
      const krone = group(k, [0, 2.2, 0]);
      add(krone, GEO.cyl, gold, [0, 0.0, 0], [0.42, 0.14, 0.42]);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        add(krone, GEO.cone, gold, [Math.sin(a) * 0.38, 0.22, Math.cos(a) * 0.38], [0.1, 0.28, 0.1]);
        add(krone, GEO.sph, i % 2 ? rubin : gl, [Math.sin(a) * 0.38, 0.4, Math.cos(a) * 0.38], 0.05);
      }
      // Ranken als Arme, mit kleinen Kürbissen als Fäusten
      const arme = [-1, 1].map((s) => {
        const a = group(k, [s * 0.95, 1.0, 0.1]);
        hose(a, ranke, [[0, 0, 0], [s * 0.25, -0.2, 0.2], [s * 0.45, -0.5, 0.3], [s * 0.5, -0.8, 0.35]], 0.065, 14);
        add(a, GEO.sph, kuerbisD, [s * 0.5, -0.88, 0.36], [0.18, 0.15, 0.18]);
        add(a, GEO.sph, M(0x5a7a2a), [s * 0.22, -0.28, 0.1], [0.12, 0.05, 0.07], [0, 0, s * 0.6]);
        return { a, s };
      });
      const wurz = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + 0.3;
        wurz.push(hose(k, ranke, [[Math.sin(a) * 0.4, 0.35, Math.cos(a) * 0.4], [Math.sin(a) * 0.75, 0.15, Math.cos(a) * 0.7], [Math.sin(a) * 1.0, 0.06, Math.cos(a) * 0.95]], 0.05, 10));
      }
      // zweite Ernte: Mini-Kürbisse wachsen bei halber Kraft
      const mini = [];
      for (let i = 0; i < 4; i++) {
        const a = -0.9 + i * 0.6;
        const m = add(k, GEO.sph, i % 2 ? kuerbis : kuerbisD, [Math.sin(a) * 1.15, 0.2, Math.cos(a) * 0.85 + 0.2], [0.22, 0.18, 0.22]);
        rig.hurtAt(0.5, m);
        mini.push(m);
      }
      rig.crack(k, [0.65, 1.3, 0.62], [0.7, 0.3, 0.6], 0.3, 0.5, 0.45);
      rig.plaster(k, [-0.7, 1.6, 0.55], [-0.7, 0.4, 0.6], -0.3, 0.4, 0.2, true);
      rig.addStars(k, [0, 2.9, 0], 0.5);
      rig.custom = (s) => {
        const atm = Math.sin(s.ph * 1.8);
        rig.sy = 1 + 0.03 * atm;
        k.rotation.z = Math.sin(s.ph * 0.9) * 0.025;
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.1 * s.rageK;
        krone.position.y = 2.2 + 0.03 * Math.sin(s.ph * 2.4) + 0.06 * s.endK;
        krone.rotation.z = Math.sin(s.ph * 1.1) * 0.08 + 0.3 * s.endK;
        mund.scale.y = 1 + 0.25 * s.rageK * Math.abs(Math.sin(s.t * 8)) + 0.12 * s.weakK;
        kerze.scale.set(0.2, 0.2, 0.1).multiplyScalar(1 + 0.12 * s.pulse * s.rageK + 0.1 * Math.sin(s.t * 5));
        arme.forEach((o, i) => { o.a.rotation.z = o.s * (0.12 * Math.sin(s.ph * 1.7 + i) + 0.5 * s.rageK * Math.abs(Math.sin(s.t * 9 + i))); o.a.rotation.x = -0.2 * Math.max(0, Math.sin(s.ph * 1.3 + i)); });
        gl.emissiveIntensity = 1.7 + 0.4 * Math.sin(s.t * 6) + 0.8 * s.rageK;
        mini.forEach((m, i) => { m.rotation.y = s.t * 0.4 + i; });
      };
    },
  ],

  // ------------------------------------------------------------------ Beute (je Boss: Waffe, Helm, Rüstung, Talisman)
  beute: [
    // Scheuchen: Strohgabel, Spitzhut, Flickenmantel, Strohmännchen
    (kit) => {
      const { p, around, GEO, tube, dome, K, FLAT, HP, topOf, LEATHER } = kit;
      return {
        nick: ['Heugabel-Zepter', 'Schiefer Spitzhut', 'Flickenjacke', 'Strohbüschel-Anhänger'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x7a5a3c, [0, 0.4, 0], [0.03, 0.8, 0.03]), p(GEO.box, 0x8a93a6, [0, 0.82, 0], [0.26, 0.04, 0.04]), ...[-0.1, 0, 0.1].map((x) => p(GEO.cone, 0x8a93a6, [x, 0.96, 0], [0.025, 0.2, 0.025])), ...around(5, (a) => p(GEO.cone, 0xe0b050, [Math.sin(a) * 0.05, 0.7, Math.cos(a) * 0.05], [0.02, 0.14, 0.02], [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6])), p(GEO.sph, null, [0, 0.82, 0.03], 0.04, [0, 0, 0], 'g')], spark: { c: [0, 0.9, 0], r: 0.34 } }),
        helm: ({ cap: c }) => ({ parts: [p(GEO.cyl, 0x2a1a3a, [0, 0.04, 0], [1.25, 0.06, 1.25]), p(GEO.cyl, 0x2a1a3a, [0, c * 0.6, 0], [0.78, c * 1.1, 0.78]), p(GEO.cyl, 0xff8a1f, [0, c * 0.2, 0], [0.8, 0.14, 0.8]), p(GEO.box, null, [0, c * 0.2, 0.8], [0.26, 0.16, 0.04], [0, 0, 0], 't'), ...around(6, (a) => p(GEO.cone, 0xe0b050, [Math.sin(a) * 0.5, 0.0, Math.cos(a) * 0.5], [0.07, 0.24, 0.07], [Math.cos(a) * 0.5, 0, -Math.sin(a) * 0.5]))], lift: 0.1 }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.03, 1.05, h), 0x7a3aa8), ...[[0.3, 0.3, 0xe8701a], [-0.4, 0.6, 0x3fa34a], [0.5, 0.75, 0xf0c030]].map(([x, f, c]) => p(GEO.box, c, [x * 0.5, h * f, (1 + t) * 0.52], [0.22, 0.22, 0.03], [0, 0, x])), p(kit.THREE ? new kit.THREE.TorusGeometry(1, 0.065, 8, 32) : GEO.torus, 0x2a1a22, [0, h * 0.1, 0], [1.08, 1.08, 2], FLAT)] }),
        talisman: () => [...around(6, (a) => p(GEO.cone, 0xe0b050, [Math.sin(a) * 0.08, 0.04 + Math.cos(a) * 0.08, 0], [0.04, 0.2, 0.03], [0, 0, -a])), p(GEO.torus, 0x7a3aa8, [0, 0, 0.02], [0.1, 0.1, 0.5]), p(GEO.sph, null, [0, 0, 0.04], 0.05, [0, 0, 0], 'g')],
      };
    },
    // Laubbläser: Bläser-Rohr, Gehörschutz, Warnweste, Laub-Blatt
    (kit) => {
      const { p, around, GEO, tube, dome, K, FLAT, HP, topOf } = kit;
      return {
        nick: ['Blasrohr-Düse', 'Gehörschutz-Bügel', 'Laubsammler-Weste', 'Eichenblatt'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x3a8a4a, [0, 0.35, 0], [0.07, 0.7, 0.07]), p(GEO.cyl, 0x24402c, [0, 0.8, 0], [0.1, 0.18, 0.1]), p(GEO.cone, 0x3a8a4a, [0, 1.0, 0], [0.13, 0.26, 0.13]), p(GEO.cyl, 0x24402c, [0.06, 0.3, 0], [0.04, 0.2, 0.04], [0, 0, HP]), ...around(3, (a, i) => p(GEO.box, i % 2 ? 0xe07a1f : 0xf0b040, [Math.sin(a) * 0.12, 1.12 + i * 0.07, Math.cos(a) * 0.12], [0.09, 0.015, 0.06], [a, a, 0], 'g'))], spark: { c: [0, 1.0, 0], r: 0.36 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xe8701a, c), p(GEO.torus, 0x2a2a3a, [0, c * 0.5, 0], [K * 1.04, K * 1.04, 0.5], [0, HP, 0]), ...[-1, 1].map((s) => p(GEO.sph, 0x2a2a3a, [s * K * 1.04, c * 0.5, 0], [0.22, 0.34, 0.34])), p(GEO.box, 0xc8d8e8, [0, c * 0.6, K * 0.98], [0.9, 0.18, 0.04]), p(GEO.box, null, [0, topOf(c) * 0.96, 0], [0.12, 0.08, 1.2], [0, 0, 0], 't')] }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.03, 1.05, h), 0xe8701a), p(GEO.box, 0xffd23d, [0, h * 0.55, (1 + t) * 0.52], [0.7, h * 0.6, 0.03]), p(GEO.box, 0xdddddd, [0, h * 0.6, (1 + t) * 0.54], [0.72, 0.07, 0.02]), p(GEO.box, 0xdddddd, [0, h * 0.35, (1 + t) * 0.54], [0.72, 0.07, 0.02]), p(new kit.THREE.TorusGeometry(1, 0.065, 8, 32), null, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT, 't')] }),
        talisman: () => [p(GEO.sph, 0xd8701e, [0, 0, 0], [0.26, 0.34, 0.05], [0, 0, 0.5]), p(GEO.cyl, 0x6a3a14, [0.1, -0.22, 0], [0.015, 0.2, 0.015], [0, 0, 0.5]), ...[-1, 0, 1].map((s) => p(GEO.box, 0x9a3a14, [s * 0.1, 0.0, 0.03], [0.015, 0.22, 0.01], [0, 0, 0.5 + s * 0.6])), p(GEO.octa, null, [0, 0.08, 0.05], [0.04, 0.06, 0.02], [0, 0, 0], 'g')],
      };
    },
    // Laken: Kettenrassel, Laken-Haube, Bettlaken-Umhang, Gespensterchen
    (kit) => {
      const { p, around, GEO, tube, dome, K, FLAT, HP, topOf } = kit;
      return {
        nick: ['Rasselkette', 'Laken-Haube', 'Geisterstunden-Umhang', 'Mini-Gespenst'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x5a3a22, [0, 0.2, 0], [0.035, 0.4, 0.035]), ...Array.from({ length: 6 }, (_, i) => p(GEO.torus, 0x8a8aa0, [Math.sin(i * 0.5) * 0.06, 0.45 + i * 0.1, 0], [0.06, 0.06, 0.6], [i % 2 ? HP : 0, 0, 0])), p(GEO.sph, 0x8a8aa0, [0, 1.1, 0], 0.11), p(GEO.sph, null, [0, 1.1, 0.05], 0.05, [0, 0, 0], 'g')], spark: { c: [0, 1.0, 0], r: 0.34 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xf4f0f8, c), p(GEO.cyl, 0xf4f0f8, [0, -0.02, 0], [1.12, 0.35, 1.12]), p(GEO.sph, 0x120c1c, [-0.32, c * 0.5, K * 0.92], [0.16, 0.2, 0.08]), p(GEO.sph, 0x120c1c, [0.32, c * 0.5, K * 0.92], [0.16, 0.2, 0.08]), p(GEO.sph, null, [-0.32, c * 0.5, K * 0.96], 0.07, [0, 0, 0], 'g'), p(GEO.sph, null, [0.32, c * 0.5, K * 0.96], 0.07, [0, 0, 0], 'g'), p(GEO.cone, null, [0, topOf(c) + 0.05, 0], [0.14, 0.3, 0.14], [0, 0, 0.3], 't')], lift: 0.06 }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.08, h * 1.12, -h * 0.08), 0xf4f0f8), ...around(9, (a) => p(GEO.cone, 0xdcd4e8, [Math.sin(a) * 1.08, -h * 0.1, Math.cos(a) * 1.08], [0.15, 0.3, 0.15], [Math.PI, 0, 0])), p(GEO.sph, 0x120c1c, [-0.25, h * 0.6, (1 + t) * 0.52], [0.1, 0.13, 0.04]), p(GEO.sph, 0x120c1c, [0.25, h * 0.6, (1 + t) * 0.52], [0.1, 0.13, 0.04]), p(new kit.THREE.TorusGeometry(1, 0.065, 8, 32), 0x8a8aa0, [0, h * 0.2, 0], [1.1, 1.1, 2], FLAT), p(GEO.octa, null, [0, h * 0.4, (1 + t) * 0.56], [0.06, 0.09, 0.03], [0, 0, 0], 'g')] }),
        talisman: () => [p(GEO.cone, 0xf4f0f8, [0, -0.02, 0], [0.2, 0.4, 0.18]), p(GEO.sph, 0xf4f0f8, [0, 0.2, 0], [0.16, 0.16, 0.14]), ...[-1, 1].map((s) => p(GEO.sph, 0x120c1c, [s * 0.06, 0.22, 0.12], [0.03, 0.04, 0.02])), ...around(5, (a) => p(GEO.cone, 0xdcd4e8, [Math.sin(a) * 0.17, -0.2, Math.cos(a) * 0.14], [0.05, 0.1, 0.05], [Math.PI, 0, 0])), p(GEO.octa, null, [0, 0.4, 0], [0.04, 0.06, 0.02], [0, 0, 0], 't')],
      };
    },
    // Kürbis: Kürbisstab, Kürbiskrone, Kürbisrüstung, Kerzenlaterne
    (kit) => {
      const { p, around, GEO, tube, dome, K, FLAT, HP, topOf, GOLDC } = kit;
      return {
        nick: ['Königlicher Kürbisstab', 'Kürbiskrone', 'Rippenpanzer des Königs', 'Kerzen-Laterne'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x5a3a22, [0, 0.4, 0], [0.035, 0.8, 0.035]), p(GEO.sph, 0xe8701a, [0, 0.98, 0], [0.19, 0.16, 0.19]), p(GEO.sph, 0xc8501a, [0, 0.98, 0], [0.12, 0.16, 0.19], [0, 0.8, 0]), p(GEO.cyl, 0x4a5a20, [0, 1.17, 0], [0.04, 0.1, 0.04]), ...[-1, 1].map((s) => p(GEO.octa, 0xfff0a0, [s * 0.07, 1.0, 0.17], [0.03, 0.03, 0.01], [0, 0, 0], 'g')), ...around(5, (a) => p(GEO.cone, GOLDC, [Math.sin(a) * 0.1, 1.24, Math.cos(a) * 0.1], [0.025, 0.1, 0.025])), p(GEO.octa, null, [0, 1.36, 0], [0.04, 0.06, 0.04], [0, 0, 0], 'x')], spark: { c: [0, 1.0, 0], r: 0.38 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xe8701a, c), p(GEO.sph, 0xc8501a, [0, c * 0.5, 0], [0.7, c * 0.9, 0.9], [0, 0.8, 0]), p(GEO.cyl, GOLDC, [0, topOf(c) * 0.9, 0], [0.7, 0.14, 0.7]), ...around(5, (a) => p(GEO.cone, GOLDC, [Math.sin(a) * 0.68, topOf(c) * 0.9 + 0.2, Math.cos(a) * 0.68], [0.1, 0.3, 0.1])), p(GEO.cyl, 0x4a5a20, [0, topOf(c) * 0.9, 0], [0.08, 0.14, 0.08]), p(GEO.octa, null, [0, topOf(c) * 0.9 + 0.4, 0.68], [0.07, 0.1, 0.05], [0, 0, 0], 'g')], lift: 0.2 }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.05, 1.07, h), 0xe8701a), ...around(7, (a, i) => p(GEO.cyl, i % 2 ? 0xc8501a : 0xff9a36, [Math.sin(a) * (1.06 + (t - 1) * 0.5), h * 0.5, Math.cos(a) * (1.06 + (t - 1) * 0.5)], [0.07, h * 0.98, 0.07])), p(GEO.sph, 0x4a5a20, [0, h * 1.02, 0], [t * 0.9, 0.1, t * 0.9]), p(new kit.THREE.TorusGeometry(1, 0.065, 8, 32), GOLDC, [0, h * 0.1, 0], [1.1, 1.1, 2], FLAT), p(GEO.octa, null, [0, h * 0.5, (1 + t) * 0.55], [0.1, 0.14, 0.04], [0, 0, 0], 'x')] }),
        talisman: () => [p(GEO.cyl, 0x3a2a3a, [0, -0.2, 0], [0.12, 0.04, 0.12]), p(GEO.cyl, 0x3a2a3a, [0, 0.14, 0], [0.12, 0.03, 0.12]), p(GEO.cyl, 0xffb03a, [0, -0.03, 0], [0.09, 0.3, 0.09], [0, 0, 0], 'm'), p(GEO.sph, 0xfff0a0, [0, 0.0, 0], [0.07, 0.16, 0.07], [0, 0, 0], 'g'), p(GEO.torus, 0x3a2a3a, [0, 0.2, 0], [0.07, 0.07, 0.5]), p(GEO.octa, null, [0, 0.3, 0], [0.04, 0.06, 0.04], [0, 0, 0], 't')],
      };
    },
  ],
};
