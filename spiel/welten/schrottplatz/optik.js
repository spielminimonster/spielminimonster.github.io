// Welt 13: Schrottplatz, Spielbild. Rost und Funken, rostgelber Smog, Stahl-Türkis, Warnorange.
// Kein Import: alle Werkzeuge kommen als `kit`. Keine dynamischen Lichter, Leuchten nur über glow.

const ROST = 0xa0522d;
const ROST_D = 0x6a3418;
const STAHL = 0x4a6a72;
const STAHL_D = 0x2e3e44;
const ORANGE = 0xff9a1f;
const GLUT = 0xffb03a;
const BLECH = 0x5a4636;
const DUNKEL = 0x1c1a1c;

export default {
  // ------------------------------------------------------------------ Himmel und Licht
  look: {
    name: 'Schrottplatz',
    sky: { day: [0x3a2418, 0x7a4a28, 0xc0803a, 0xe8b060], night: [0x0c0808, 0x201210, 0x3e2018, 0x6a3418], dusk: 0xff8a3a },
    fog: { day: 0x6a4a30, night: 0x1c1210, near: 18, far: 66 },
    sun: { day: [0xffc080, 2.0], night: [0xff9a60, 1.6] },
    hemi: { day: [0xd0a880, 0x4a3a30, 1.0], night: [0xa08070, 0x3a2a28, 1.0] },
    rim: { day: [0xffa040, 1.0], night: [0x6ac8d8, 1.1] },
    cloud: { day: [0x6a4a38, 0x2a1c18, 0.5], night: [0x3a2a28, 0x140c0c, 0.55], amount: 1.0 },
    tint: [0x5a4030, 0.35], stars: 0.35,
    weather: { color: 0xff9a2a, k: 2.6, size: 0.075, vy: 0.85, vx: 0.25, sway: 0.7, amount: 0.65 },
  },
  farben: {
    name: 'Schrottplatz', haupt: 0xa0522d, akzent: ORANGE, schatten: 0x2a1c18,
    nacht: { haupt: 0x7a3c20, akzent: 0xffa040, schatten: 0x140c0c, rand: 0xffa040 },
    laub: [0x1c2a2e, STAHL_D, STAHL, 0x8ab4bc], laub2: [0x3a1e14, ROST_D, ROST, 0xd8883a],
    moos: [0x6a3a1a, 0xb86a2a, 0xe0a050], // Rostflechten
    stamm: [0x1c2224, 0x3a4a50, 0x6a7e84], birke: [0x8a9498, 0xc8d0d0], holz: [0x4a3a30, 0x8a6a4a],
    fels: [0x2c2c30, 0x4a4a50, 0x8a8a90], kappe: [0x6a3a1a, 0xb86a2a], kappeLage: 'stein',
    gras: [0x3a2418, 0x7a4a24, 0xc08a44], blumen: [ORANGE, 0xcfd8dc, 0x6ad8e8, 0xffd24a], blumenGlut: 0.9,
    frucht: ORANGE, glut: GLUT, kristall: [STAHL, 0x9ae8f0], stoff: [ORANGE, STAHL, 0xe8e0d0],
    wasser: [0x1c2a2e, 0x6ac8d8], rand: 0xffa84a, teilchen: [0xff9a1f, 0xffd24a, 0xff6a1a],
  },
  boden: {
    basis: 0x4a3a30,
    flecken: [[0x7a4a2a, 0.35, 140, 30, 110], [0x2a2420, 0.4, 120, 30, 120], [0x4a6a72, 0.2, 60, 30, 90], [0xff9a1f, 0.14, 24, 20, 50], [0x8a8a90, 0.2, 40, 20, 70]],
    halme: null, tupfen: [ORANGE, 0xcfd8dc, STAHL, 0x6a4a30], nTupfen: 220, leuchtTupfen: 0.3,
  },
  insel: { top: BLECH, side: 0x2e3a3e, path: 0xb8864a, water: 0x3a5a62, gem: ORANGE },
  stimmung: [['funke', 48, [0xff9a1f, 0xffd24a, 0xff6a1a]], ['staub', 30, [0x8a6a50, 0xb8946a, 0x6a5a4a]]],
  staub: 0x7a6050,
  effekte: { kristall: 0xffa030, fels: 0x3a3430, staub: 0x7a6050, gischt: 0xd8c8b8, falter: [0, [0xff9a1f]], vogel: [3, 0x1a1412], licht: [9, 0xff9a40] },

  // ------------------------------------------------------------------ Pflanzen
  arten: {
    baeume: [['schrottplatz-antenne', 3], ['schrottplatz-kran', 2.2], ['schrottplatz-rohrbaum', 2.6]],
    pracht: ['schrottplatz-prachtkran', 'schrottplatz-prachtberg'],
    pflanzen: [['schrottplatz-zahnrad', 3], ['schrottplatz-reifen', 3], ['schrottplatz-kabel', 2.5], ['gras', 2.5], ['hochgras', 1], ['leuchtblume', 1.2]],
    wasser: [],
    felsen: [['schrottplatz-berg', 3], ['schrottplatz-wuerfel', 2.5], ['kiesel', 1.5], ['fels', 1.5]],
  },
  natur(kit) {
    const { plan, geruest, krone, streu, dreh, rohr, kugel, kiste, brocken, okta, prisma, scheibe, ring, LAGE, v3 } = kit;
    const TAU = Math.PI * 2;
    const METALL = [0x2e3e44, 0x4a6a72, 0x8ab4bc];
    const ROSTC = [0x3a1e14, 0x8a4a22, 0xc8803a];
    /** Zahnrad: flache Scheibe mit Zähnen (Lappen) und Nabe, steht senkrecht. */
    const zahnrad = (B, p, r, farbe, zaehne = 10) => {
      B.teil(dreh([[0, 0.0], [1.0, 0.0], [1.02, 0.14], [0.96, 0.2], [0.34, 0.2], [0.3, 0.14], [0, 0.14]], B.fern ? 12 : 20, { lappen: [zaehne, 0.14, 0], flach: true }), { p, r: [Math.PI / 2, 0, 0], s: r, c: farbe, lage: LAGE.stein, himmel: 0.2, licht: 0.2 });
    };
    plan('schrottplatz-zahnrad', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      // Zahnrad-Blume auf rostigem Stiel mit Schraubenblättern
      const R = B.R, h = 0.55 + o.variante * 0.1;
      B.teil(rohr([v3(0, 0, 0), v3(0.04, h * 0.5, 0), v3(0.02, h, 0.03)], [0.026, 0.02], 5, { ringe: 4 }), { c: ROSTC, lage: LAGE.stein, wind: 0.3 });
      zahnrad(B, v3(0.02, h + 0.04, 0.05), 0.2 + 0.03 * o.variante, o.variante === 1 ? [0x8a5a00, ORANGE, 0xffd070] : METALL, 8 + o.variante * 2);
      B.teil(okta(), { p: [0.02, h + 0.07, 0.06], s: 0.05, c: GLUT, glow: 1.6, himmel: 0 });
      if (!B.fern) for (let i = 0; i < 2; i++) B.teil(prisma(6, 1, 0), { p: [(i ? 0.14 : -0.12), 0.03, 0.04], s: [0.04, 0.05, 0.04], r: [0, 0, (R() - 0.5) * 0.5], c: ROSTC, lage: LAGE.stein });
    });
    plan('schrottplatz-reifen', { art: 'pflanze', varianten: 3 }, (B, F, o) => {
      // Reifenstapel, schief, mit Felge oben
      const R = B.R, n = 2 + o.variante;
      for (let i = 0; i < n; i++) {
        B.teil(ring(0.4, B.fern ? 12 : 18), { p: [(R() - 0.5) * 0.06, 0.08 + i * 0.15, (R() - 0.5) * 0.06], r: [0, R() * 3, 0], s: [0.3, 0.3, 0.3], c: [0x0e0e10, 0x2a2a2e], lage: LAGE.stein, himmel: 0.2 });
      }
      B.teil(scheibe(12), { p: [0, 0.08 + (n - 1) * 0.15 + 0.07, 0], s: 0.16, c: [0x6a7a80, 0xc0ccd0], lage: LAGE.kristall, himmel: 0 });
    });
    plan('schrottplatz-kabel', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      // Kabelsalat mit Funkenspitze
      const R = B.R, n = B.fern ? 2 : 4;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = R() * 0.1, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.3 + R() * 0.3, la = R() * TAU;
        const pts = [v3(x, 0, z), v3(x + Math.cos(la) * 0.12, h * 0.8, z + Math.sin(la) * 0.12), v3(x + Math.cos(la) * 0.3, h * 0.9, z + Math.sin(la) * 0.3), v3(x + Math.cos(la) * 0.34, h * 0.4, z + Math.sin(la) * 0.34)];
        B.teil(rohr(pts, [0.016, 0.012], 4, { ringe: 6 }), { c: [[0x14161a, 0x2a2e34], [0x7a1a10, 0xc8402a], [0x1a3a5a, 0x4a8ac8], [0xa07a10, 0xe8c030]][i % 4], lage: LAGE.stein, wind: 0.4, phase: B.ph0 });
        if (i === 0) B.teil(okta(), { p: [x + Math.cos(la) * 0.34, h * 0.36, z + Math.sin(la) * 0.34], s: 0.035, c: 0xfff0a0, glow: 2.6, himmel: 0 });
      }
    });
    plan('schrottplatz-berg', { art: 'fels', varianten: 3 }, (B, F, o) => {
      // Schrotthaufen: Brocken, schräge Blechplatten, eine orange Warntafel
      const R = B.R, v = o.variante;
      B.teil(brocken(v), { s: [0.6, 0.5, 0.5], r: [0, R() * TAU, 0], c: METALL, gy: [0, 0.6], lage: LAGE.stein, licht: 0.2, fleck: 0.14 });
      B.teil(brocken(v + 1), { p: [0.42, 0, 0.1], s: [0.34, 0.3, 0.3], c: ROSTC, gy: [0, 0.4], lage: LAGE.kruste });
      B.teil(kiste(), { p: [-0.25, 0.46, 0.0], s: [0.5, 0.05, 0.34], r: [0.3, R() * 2, 0.5], c: ROSTC, lage: LAGE.stein });
      if (!B.fern) {
        B.teil(kiste(), { p: [0.1, 0.62, 0.1], s: [0.3, 0.3, 0.3], r: [0.4, R(), 0.3], c: [0x6a7a80, 0xa0b0b6], lage: LAGE.stein });
        B.teil(ring(0.4, 14), { p: [-0.36, 0.2, 0.28], r: [1.2, 0.3, 0], s: 0.18, c: [0x0e0e10, 0x2a2a2e], lage: LAGE.stein });
        B.teil(kiste(), { p: [0.3, 0.38, 0.3], s: [0.18, 0.12, 0.02], r: [0, 0, 0.2], c: ORANGE, glow: 0.5, himmel: 0 });
      }
    });
    plan('schrottplatz-wuerfel', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
      // gepresste Schrottwürfel, gestapelt
      const R = B.R, farben = [[0x3a1e14, 0x8a4a22], [0x2e3e44, 0x6a8a92], [0x6a3418, 0xc8803a], [0x3a3a40, 0x8a8a90]];
      const n = 2 + o.variante;
      for (let i = 0; i < n; i++) B.teil(kiste(), { p: [(i % 2) * 0.32 - 0.1 + R() * 0.04, 0.16 + Math.floor(i / 2) * 0.32, (R() - 0.5) * 0.1], s: [0.32, 0.32, 0.32], r: [0, (R() - 0.5) * 0.5, 0], c: farben[(i + o.variante) % 4], gy: [0, 0.5], lage: LAGE.stein, ton: 0.9 + R() * 0.2, fleck: 0.14 });
    });
    plan('schrottplatz-antenne', { art: 'baum', varianten: 2 }, (B, F, o) => {
      // Antennenmast mit Querstreben, Schüssel und roter Warnleuchte
      const R = B.R, h = 2.2 + R() * 0.7;
      B.teil(rohr([v3(0, -0.05, 0), v3(0.03, h, 0)], [0.04, 0.022], 5, { ringe: 4 }), { c: F.stamm, lage: LAGE.stein });
      B.teil(brocken(1), { p: [0, -0.02, 0], s: [0.2, 0.12, 0.2], c: F.fels, lage: LAGE.stein });
      for (let i = 0; i < 4; i++) {
        const y = h * (0.35 + i * 0.16), l = 0.46 - i * 0.07;
        B.teil(kiste(), { p: [0.02, y, 0], s: [l, 0.025, 0.025], r: [0, i * 0.5, (R() - 0.5) * 0.1], c: F.stamm, lage: LAGE.stein });
      }
      if (!B.fern) {
        B.teil(dreh([[0, 0], [0.9, 0.15], [1, 0.3], [0.9, 0.34], [0, 0.1]], 12), { p: [0.12, h * 0.55, 0.1], r: [-0.9, 0.5, 0], s: 0.3, c: [0x8a9498, 0xe8ecec], lage: LAGE.kristall, himmel: 0 });
        for (let k = 0; k < 6; k++) B.teil(rohr([v3(0.03, h, 0), v3(Math.cos(k) * 0.4, h * 0.3, Math.sin(k) * 0.4)], [0.006, 0.006], 3, { ringe: 1 }), { c: 0x2a2e34 });
      }
      B.teil(okta(), { p: [0.03, h + 0.05, 0], s: [0.05, 0.07, 0.05], c: 0xff3a2a, glow: 2.8, himmel: 0 });
    });
    plan('schrottplatz-kran', { art: 'baum', varianten: 2 }, (B, F, o) => {
      // kleiner Baukran: Mast, Ausleger, Seil und Hakenmagnet, in Warnorange
      const R = B.R, h = 2.0 + R() * 0.4, dir = o.variante ? -1 : 1;
      B.teil(rohr([v3(0, -0.05, 0), v3(0, h, 0)], [0.06, 0.05], 4, { ringe: 3, flach: true }), { c: [0xc8700a, ORANGE], lage: LAGE.stein });
      B.teil(kiste(), { p: [0, 0.06, 0], s: [0.5, 0.14, 0.5], c: F.fels, lage: LAGE.stein });
      B.teil(kiste(), { p: [dir * 0.5, h + 0.04, 0], s: [1.5, 0.07, 0.07], r: [0, 0, dir * 0.05], c: [0xc8700a, ORANGE], lage: LAGE.stein });
      B.teil(kiste(), { p: [-dir * 0.28, h + 0.1, 0], s: [0.3, 0.12, 0.14], c: F.fels, lage: LAGE.stein });
      B.teil(rohr([v3(dir * 1.1, h, 0), v3(dir * 1.1, h - 0.9, 0)], [0.008, 0.008], 3, { ringe: 1 }), { c: 0x14161a });
      B.teil(dreh([[0.9, 0], [1, 0.1], [1, 0.3], [0.7, 0.34], [0, 0.34]], 10), { p: [dir * 1.1, h - 1.0, 0], s: [0.12, 0.9, 0.12], c: [STAHL_D, STAHL], lage: LAGE.kristall });
      B.teil(okta(), { p: [dir * 1.1, h - 0.98, 0.1], s: 0.03, c: GLUT, glow: 2.2, himmel: 0 });
      B.teil(okta(), { p: [0, h + 0.18, 0], s: [0.04, 0.06, 0.04], c: 0xff3a2a, glow: 2.6, himmel: 0 });
    });
    plan('schrottplatz-rohrbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
      // Rohrbaum: verzweigte, rostige Rohre mit Dampf-Öffnungen und Wärmeglut
      const R = B.R, p = o.pracht;
      const g = geruest(B, { h: p ? 3.0 : 1.6 + R() * 0.4, r: p ? 0.34 : 0.14, neig: 0.2, kurv: 0.15, aeste: p ? 5 : 3, astLen: p ? 1.5 : 0.8, astHoch: 0.9, astAb: 0.35, wurzel: 0.5, wurzeln: 4, c: ROSTC, lage: LAGE.kruste, seg: p ? 10 : 7 });
      for (const tp of g.tips) {
        B.teil(rohr([tp.p, tp.p.clone().add(v3(0, 0.12, 0))], [tp.r * 1.7, tp.r * 1.7], 6, { ringe: 1, spitze: 0.4 }), { c: METALL, lage: LAGE.stein });
        B.teil(okta(), { p: tp.p.clone().add(v3(0, 0.14, 0)), s: [0.05, 0.03, 0.05], c: GLUT, glow: 1.8, himmel: 0 });
      }
      if (!B.fern) streu(B, krone(B, g.tips.filter((t) => t.top), { r: 0.28, c: o.variante ? F.laub : F.laub2, sat: 1, sq: 0.55, breit: 1.15 }), p ? 8 : 3, (pt) => B.teil(okta(), { p: pt, s: 0.04, c: GLUT, glow: 1.6, himmel: 0 }));
    });
    plan('schrottplatz-prachtkran', { art: 'pracht', varianten: 1 }, (B, F) => {
      // Prachtstück: großer Raupenkran mit Magnet und Warnlicht
      const R = B.R;
      B.teil(kiste(), { p: [0, 0.2, 0], s: [1.6, 0.4, 1.0], c: F.fels, lage: LAGE.stein });
      for (const s of [-1, 1]) B.teil(dreh([[0.3, -0.5], [0.4, -0.4], [0.4, 0.4], [0.3, 0.5], [0, 0.5]], 10), { p: [s * 0.78, 0.25, 0], r: [0, 0, Math.PI / 2], s: [0.28, 0.4, 0.28], c: [0x0e0e10, 0x2a2a2e], lage: LAGE.stein });
      B.teil(kiste(), { p: [-0.2, 0.7, 0], s: [0.9, 0.55, 0.8], c: [0xc8700a, ORANGE], lage: LAGE.stein });
      B.teil(kiste(), { p: [-0.5, 0.82, 0.41], s: [0.3, 0.3, 0.02], c: [0x2a3a40, 0x9ae8f0], glow: 0.3, himmel: 0 });
      B.teil(kiste(), { p: [1.3, 1.9, 0], s: [2.9, 0.12, 0.14], r: [0, 0, 0.62], c: [0xc8700a, ORANGE], lage: LAGE.stein });
      B.teil(rohr([v3(2.2, 2.5, 0), v3(2.2, 0.9, 0)], [0.012, 0.012], 3, { ringe: 1 }), { c: 0x14161a });
      B.teil(dreh([[0.9, 0], [1, 0.1], [1, 0.3], [0.7, 0.34], [0, 0.34]], 14), { p: [2.2, 0.55, 0], s: [0.38, 1.0, 0.38], c: [STAHL_D, STAHL, 0x9ae8f0], lage: LAGE.kristall });
      B.teil(scheibe(16), { p: [2.2, 0.56, 0], s: 0.36, c: [ORANGE, GLUT], glow: 1.4, himmel: 0 });
      B.teil(okta(), { p: [-0.5, 1.15, 0], s: [0.08, 0.12, 0.08], c: 0xff3a2a, glow: 2.8, himmel: 0 });
      if (!B.fern) for (let i = 0; i < 4; i++) B.teil(brocken(i), { p: [1.5 + R() * 1.4, 0, 0.5 + R() * 0.7], s: [0.3, 0.22, 0.26], c: i % 2 ? METALL : ROSTC, lage: LAGE.stein });
    });
    plan('schrottplatz-prachtberg', { art: 'pracht', varianten: 1 }, (B, F) => {
      // Prachtstück: Schrottberg mit Autowrack obenauf, Reifenkranz und glimmender Warnlampe
      const R = B.R;
      B.teil(brocken(0), { s: [1.4, 1.0, 1.2], c: METALL, gy: [0, 1.2], lage: LAGE.stein, licht: 0.2 });
      B.teil(brocken(2), { p: [-1.0, 0, 0.4], s: [0.8, 0.6, 0.7], c: ROSTC, lage: LAGE.kruste });
      B.teil(brocken(1), { p: [1.0, 0, -0.1], s: [0.7, 0.7, 0.7], c: METALL, lage: LAGE.stein });
      B.teil(kiste(), { p: [0.1, 1.24, 0], s: [1.2, 0.4, 0.6], r: [0.1, 0.3, 0.2], c: [0x3a1e14, 0x8a4a22, 0xc8803a], lage: LAGE.kruste });
      B.teil(kiste(), { p: [0.0, 1.55, 0.0], s: [0.6, 0.34, 0.56], r: [0.1, 0.3, 0.2], c: [0x2e3e44, 0x4a6a72], lage: LAGE.stein });
      for (let i = 0; i < 3; i++) B.teil(ring(0.4, 14), { p: [-0.5 + i * 0.5, 0.75 + i * 0.1, 0.8], r: [1.3, 0, 0.3], s: 0.3, c: [0x0e0e10, 0x2a2a2e], lage: LAGE.stein });
      B.teil(okta(), { p: [0.2, 1.9, 0], s: [0.1, 0.16, 0.1], c: ORANGE, glow: 2.6, himmel: 0 });
      if (!B.fern) for (let i = 0; i < 5; i++) { const a = R() * TAU; B.teil(kiste(), { p: [Math.cos(a) * 0.9, 0.5 + R() * 0.4, Math.sin(a) * 0.7], s: [0.3, 0.04, 0.2], r: [R(), R() * 3, R()], c: R() > 0.5 ? ROSTC : METALL, lage: LAGE.stein }); }
    });
  },

  // ------------------------------------------------------------------ Ferne: Schrotthügel, Krane, Schlote, Smogsonne
  ferne(N, A, kit) {
    const { THREE, rng, kreis, dreh } = kit;
    const C = (h) => new THREE.Color(h);
    const r = rng(131);
    // Smog-Sonne: große, matte Scheibe im Dunst mit Hof
    A.tupfer(196, 330, 400, 460, 300, C(0xff8a3a).multiplyScalar(0.5), { a: 0.2, glow: 1, ph: 0.1 });
    N.eck(190, kreis(330, 410, 120, 120, 30), { oben: C(0xffd890), unten: C(0xff9a50), dunst: 0.35, a: 0.8 });
    // Wolkenbänder aus Rauch
    for (let i = 0; i < 8; i++) N.tupfer(170 + (i % 3) * 10, -300 + r() * 1700, 250 + r() * 300, 380 + r() * 260, 38 + r() * 24, C(0x5a4034), { a: 0.38, dunst: 0.5, mx: 220 + r() * 120, tempo: 0.005 + r() * 0.004, ph: r() });
    const zack = (seed, amp, fein) => {
      const q = rng(seed);
      const st = Array.from({ length: 64 }, () => q());
      return (x) => {
        const f = (x + 900) / fein;
        const i = Math.floor(f);
        const k = f - i;
        return amp * (st[i & 63] * (1 - k) + st[(i + 1) & 63] * k);
      };
    };
    /** Kran-Scherenschnitt: Mast, Ausleger, Seil, Magnet. */
    const kran = (d, x, fuss, h, s, col, dunst) => {
      const w = 11 * s;
      N.eck(d, [[x - w, fuss], [x - w * 0.5, fuss - h], [x + w * 0.5, fuss - h], [x + w, fuss]], { oben: col, unten: col, dunst });
      for (let k = 1; k < 5; k++) { // Gitterstreben
        const y = fuss - (h * k) / 5;
        N.eck(d, [[x - w * 0.9, y], [x + w * 0.9, y], [x + w * 0.9, y + 4 * s], [x - w * 0.9, y + 4 * s]], { oben: col, unten: col, dunst });
      }
      const bl = h * 1.05;
      N.eck(d, dreh([[x - 8 * s, fuss - h], [x + bl, fuss - h], [x + bl, fuss - h - 9 * s], [x - 8 * s, fuss - h - 9 * s]], x, fuss - h, -0.1), { oben: col, unten: col, dunst });
      const mx = x + bl * 0.99;
      N.eck(d, [[mx - 1.5 * s, fuss - h - 6 * s], [mx + 1.5 * s, fuss - h - 6 * s], [mx + 1.5 * s, fuss - h * 0.45], [mx - 1.5 * s, fuss - h * 0.45]], { oben: col, unten: col, dunst });
      N.eck(d, kreis(mx, fuss - h * 0.4, 12 * s, 7 * s, 10), { oben: col, unten: col, dunst });
      A.tupfer(d - 1, x - 2 * s, fuss - h - 14 * s, 5 * s, 5 * s, C(0xff3a2a).multiplyScalar(0.9), { a: 0.85, glow: 1, ph: r() });
    };
    const rauch = (d, x, y, hoch, breit) => {
      for (let i = 0; i < 8; i++) N.tupfer(d, x, y, breit * 0.5, breit * 0.4, C(0x4a3830), { a: 0.5, dunst: 0.4, mx: 150 + r() * 80, my: -hoch, tempo: 0.025, wachs: 2.4, ph: i / 8 + r() * 0.03 });
      A.tupfer(d - 1, x, y + 4, breit * 0.8, breit * 0.4, C(0xff7a2a).multiplyScalar(0.6), { a: 0.3, glow: 1, ph: r() });
    };
    const schlot = (d, x, fuss, h, b, col, dunst) => {
      N.eck(d, [[x - b, fuss], [x - b * 0.7, fuss - h], [x + b * 0.7, fuss - h], [x + b, fuss]], { oben: col, unten: col, dunst });
      N.eck(d, [[x - b * 0.8, fuss - h], [x + b * 0.8, fuss - h], [x + b * 0.8, fuss - h - 6], [x - b * 0.8, fuss - h - 6]], { oben: C(0xb85a1a), unten: C(0xb85a1a), dunst: dunst + 0.1 });
      rauch(d, x, fuss - h - 6, h * 1.4 + 120, b * 2.4);
    };
    const z1 = zack(8, 110, 80);
    N.kamm(185, (x) => 520 - z1(x) - 22 * Math.sin(x / 190), { oben: C(0x7a5a46), unten: C(0x8a5a40), dunst: 0.78, a: 0.9, n: 100 });
    kran(180, 780, 510, 250, 1.2, C(0x6a4a3a), 0.78);
    schlot(180, 200, 520, 200, 20, C(0x6a4a3a), 0.78);
    const z2 = zack(12, 130, 62);
    N.kamm(140, (x) => 620 - z2(x) - 26 * Math.sin(x / 150 + 2), { oben: C(0x58402e), unten: C(0x6a4034), dunst: 0.58, a: 0.93, n: 120 });
    kran(136, 120, 610, 290, 1.4, C(0x4a3326), 0.58);
    kran(136, 960, 625, 210, 1.0, C(0x4a3326), 0.58);
    schlot(136, 540, 620, 170, 16, C(0x4a3326), 0.58);
    const z3 = zack(21, 100, 50);
    N.kamm(104, (x) => 720 - z3(x) - 18 * Math.sin(x / 130 + 4), { oben: C(0x3a281e), unten: C(0x4a2c24), dunst: 0.4, a: 0.96, n: 130, tief: 300 });
    // glühende Schlacke im Vordergrund
    for (let i = 0; i < 7; i++) A.tupfer(103, -50 + r() * 1180, 720 + r() * 80, 18 + r() * 12, 5, C(0xff7a2a).multiplyScalar(0.7), { a: 0.7, glow: 1, ph: r() });
    A.tupfer(150, 540, 700, 1300, 140, C(0xff6a20).multiplyScalar(0.5), { a: 0.2, glow: 1, ph: 0.6 });
  },

  // ------------------------------------------------------------------ Kulisse
  build(B, kit) {
    const { THREE, SPOT, hdrCol, TAU } = kit;
    const R = B.R;
    const TOP = BLECH;
    const SIDE = 0x2e3a3e;
    const wrack = (S, x, z, s, rot, col = ROST, tilt = 0) => {
      S.push([x, 0, z], s, [0, rot, tilt]);
      S.add('box', col, [0, 0.42, 0], [1.5, 0.42, 0.8]);
      S.add('box', ROST_D, [0.15, 0.82, 0], [0.8, 0.34, 0.7]);
      S.add('box', STAHL_D, [0.15, 0.84, 0.352], [0.6, 0.2, 0.02]);
      S.add('box', STAHL_D, [0.15, 0.84, -0.352], [0.6, 0.2, 0.02]);
      for (const [wx, wz] of [[-0.5, 0.4], [0.5, 0.4], [-0.5, -0.4], [0.5, -0.4]]) S.add('cyl', DUNKEL, [wx, 0.2, wz], [0.2, 0.12, 0.2], [Math.PI / 2, 0, 0]);
      S.add('box', 0xc8803a, [-0.76, 0.5, 0.1], [0.04, 0.3, 0.4]);
      S.pop();
    };
    const reifen = (S, x, z, n, s = 1) => {
      for (let i = 0; i < n; i++) {
        S.add('cyl', 0x141416, [x + (R() - 0.5) * 0.04, (0.07 + i * 0.14) * s, z], [0.26 * s, 0.14 * s, 0.26 * s]);
        S.add('cyl', 0x2a2a2e, [x, (0.07 + i * 0.14) * s, z], [0.14 * s, 0.145 * s, 0.14 * s]);
      }
    };
    const container = (S, x, z, rot, col, y = 0, s = 1) => {
      S.push([x, y, z], s, [0, rot, 0]);
      S.add('box', col, [0, 0.32, 0], [1.4, 0.58, 0.58]);
      for (let i = -3; i <= 3; i++) S.add('box', 0x2a2420, [i * 0.2, 0.32, 0], [0.04, 0.6, 0.6], null, 0.8);
      S.pop();
    };
    const wuerfel = (S, x, z, n) => {
      const cols = [ROST_D, STAHL, ROST, 0x5a5a60];
      for (let i = 0; i < n; i++) S.add('box', cols[i % 4], [x + (i % 2) * 0.36, 0.17 + Math.floor(i / 2) * 0.34, z + (R() - 0.5) * 0.1], [0.33, 0.33, 0.33], [0, (R() - 0.5) * 0.5, 0]);
    };
    const antenne = (S, x, z, h) => {
      S.add('cyl', STAHL_D, [x, h / 2, z], [0.03, h, 0.03]);
      S.add('box', STAHL_D, [x, h * 0.7, z], [0.5, 0.025, 0.025]);
      S.add('box', STAHL_D, [x, h * 0.5, z], [0.7, 0.025, 0.025], [0, 1.0, 0]);
      S.glow('octa', 0xff3a2a, 2.6, [x, h + 0.05, z], [0.05, 0.08, 0.05]);
    };
    const berg = (S, x, z, s) => {
      S.add('ico', 0x3a3a42, [x, 0.4 * s, z], [0.9 * s, 0.6 * s, 0.7 * s]);
      S.add('ico', ROST_D, [x + 0.5 * s, 0.3 * s, z + 0.2 * s], [0.5 * s, 0.4 * s, 0.4 * s]);
      S.add('ico', STAHL_D, [x - 0.4 * s, 0.65 * s, z - 0.1 * s], [0.4 * s, 0.32 * s, 0.35 * s]);
      S.add('box', ROST, [x + 0.1 * s, 0.8 * s, z], [0.5 * s, 0.05 * s, 0.35 * s], [0.4, 0.5, 0.3]);
    };
    const rohre = (S, x, z, len) => {
      for (let i = 0; i < 3; i++) S.add('cyl', i % 2 ? STAHL : ROST, [x, 0.14 + (i === 2 ? 0.2 : 0), z + (i % 2) * 0.28 - (i === 2 ? 0.14 : 0)], [0.13, len, 0.13], [0, 0, Math.PI / 2], 1);
    };
    const zahnrad = (S, x, y, z, r, rot) => {
      S.add('cyl', STAHL, [x, y, z], [r, 0.1, r], [Math.PI / 2, 0, rot]);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + rot;
        S.add('box', STAHL_D, [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [r * 0.3, r * 0.3, 0.1], [0, 0, a]);
      }
      S.glow('disc', ORANGE, 1.4, [x, y, z + 0.06], [r * 0.2, 0.03, r * 0.2], [Math.PI / 2, 0, 0]);
    };
    const sparkSrc = [];

    // nah links: Autowrack-Stapel, Reifen, Antenne
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    wrack(a.S, -0.2, -0.3, 1.0, 0.3, ROST);
    wrack(a.S, -0.1, -0.3, 0.9, 0.2, STAHL);
    reifen(a.S, 1.1, 0.2, 4);
    reifen(a.S, 1.4, 0.55, 3, 0.8);
    antenne(a.S, -1.3, 0.2, 1.5);
    a.S.glow('box', ORANGE, 1.4, [0.2, 0.02, 0.8], [0.7, 0.02, 0.1]);
    sparkSrc.push({ it: a, x: 0.3, y: 0.9, z: 0.1 });
    // nah rechts: Container-Turm und Zahnrad
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    container(b.S, -0.2, -0.3, 0.1, 0x4a8a92);
    container(b.S, 0.1, -0.2, -0.15, ORANGE, 0.58);
    container(b.S, 0.7, 0.5, 0.4, ROST);
    zahnrad(b.S, -1.2, 0.5, 0.4, 0.45, 0.3);
    wuerfel(b.S, -1.0, -0.6, 3);
    b.S.glow('octa', GLUT, 1.7, [1.3, 0.3, -0.3], [0.08, 0.2, 0.08]);
    // Mitte links: Schrotthaufen mit Krane-Mast
    const c = B.isle(...SPOT.ml, 2.4, TOP, SIDE, { sx: 1.1 });
    berg(c.S, -0.6, -0.2, 1.4);
    berg(c.S, 0.9, 0.2, 1.0);
    wrack(c.S, 0.3, 0.8, 0.8, 1.0, 0x5a5a60, 0.1);
    antenne(c.S, 1.7, -0.5, 1.8);
    rohre(c.S, -1.4, 0.8, 1.0);
    sparkSrc.push({ it: c, x: -0.6, y: 1.3, z: 0.1 });
    // Mitte rechts: Würfel, Reifenberg, brennender Haufen
    const d = B.isle(...SPOT.mr, 2.3, TOP, SIDE);
    wuerfel(d.S, -0.9, -0.2, 5);
    wuerfel(d.S, 0.4, -0.5, 4);
    reifen(d.S, 1.2, 0.4, 5, 1.1);
    reifen(d.S, -0.1, 0.7, 3);
    container(d.S, -0.5, 0.8, -0.1, STAHL);
    d.S.glow('disc', GLUT, 1.6, [0.9, 0.04, -0.3], [0.5, 0.03, 0.3]); // glühende Schlacke
    // fern: Hafenkran mit Magnet über dem großen Schrotthaufen, Schornstein
    const f = B.isle(...SPOT.far, 6.0, 0x3a2c28, SIDE, { sx: 1.25, bob: 0.2 });
    f.S.add('ico', 0x3a3a42, [-3.2, 0.9, 0.2], [2.2, 1.3, 1.6]);
    f.S.add('ico', ROST_D, [-1.6, 0.7, 0.5], [1.4, 0.9, 1.1]);
    f.S.add('ico', STAHL_D, [-3.8, 1.9, 0.1], [1.0, 0.7, 0.9]);
    f.S.add('box', ROST, [-2.6, 2.0, 0.4], [1.2, 0.08, 0.7], [0.4, 0.5, 0.3]);
    wrack(f.S, -2.2, 1.5, 1.6, 0.4, 0x5a5a60, 0.15);
    wrack(f.S, -3.6, 1.7, 1.3, -0.3, ROST, -0.1);
    // Kran: vier Eckpfosten, Streben, orangener Ausleger
    const kx = 1.4;
    const kz = -0.5;
    const KH = 5.6;
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) f.S.add('cyl', STAHL_D, [kx + sx * 0.35, KH / 2, kz + sz * 0.35], [0.06, KH, 0.06], [sz * 0.015, 0, -sx * 0.015]);
    for (let i = 1; i < 8; i++) {
      const y = (KH * i) / 8;
      f.S.add('box', STAHL_D, [kx, y, kz + 0.35], [0.7, 0.04, 0.04]);
      f.S.add('box', STAHL_D, [kx, y, kz - 0.35], [0.7, 0.04, 0.04]);
      f.S.add('box', STAHL_D, [kx + (i % 2 ? 0.35 : -0.35), y, kz], [0.04, 0.04, 0.7]);
    }
    f.S.add('box', 0xe08a10, [kx + 2.2, KH + 0.12, kz], [6.2, 0.2, 0.28]);
    f.S.add('box', 0xe08a10, [kx - 0.6, KH + 0.12, kz], [1.3, 0.2, 0.28]);
    f.S.add('box', ORANGE, [kx - 1.1, KH + 0.04, kz], [0.9, 0.45, 0.6]);
    f.S.add('box', 0x2a1a10, [kx - 1.1, KH + 0.12, kz + 0.31], [0.7, 0.3, 0.02]);
    f.S.glow('octa', 0xff3a2a, 2.6, [kx, KH + 0.55, kz], [0.1, 0.16, 0.1]);
    f.S.glow('box', 0xff3a2a, 2.0, [kx + 5.2, KH + 0.12, kz], [0.2, 0.06, 0.06]);
    const magnet = B.part(f, [kx + 4.4, KH, kz], (S) => {
      S.add('cyl', 0x14161a, [0, -1.6, 0], [0.02, 3.2, 0.02]);
      S.add('cyl', STAHL_D, [0, -3.3, 0], [0.55, 0.3, 0.55]);
      S.add('cyl', STAHL, [0, -3.5, 0], [0.55, 0.12, 0.55]);
      S.glow('disc', ORANGE, 1.5, [0, -3.57, 0], [0.4, 0.03, 0.4]);
      S.add('box', ROST, [0, -3.75, 0], [0.7, 0.14, 0.5], [0.2, 0.4, 0.15]);
    });
    // Schornstein rechts mit Rauch
    f.S.add('cyl', 0x5a4034, [4.6, 2.2, -1.2], [0.7, 4.4, 0.7]);
    f.S.add('cyl', ROST, [4.6, 4.5, -1.2], [0.8, 0.28, 0.8]);
    f.S.glow('disc', GLUT, 1.6, [4.6, 4.66, -1.2], [0.55, 0.04, 0.55]);
    reifen(f.S, 3.0, 1.0, 6, 1.6);
    reifen(f.S, 3.8, 1.5, 4, 1.4);
    container(f.S, 2.2, 2.1, 0.1, 0x4a8a92, 0, 1.4);
    antenne(f.S, 5.8, 1.0, 3.6);
    wuerfel(f.S, 5.0, 1.8, 6);
    zahnrad(f.S, 6.2, 0.9, 0.4, 0.8, 0.2);
    sparkSrc.push({ it: f, x: -2.4, y: 2.6, z: 0.8 });
    // vorn unten
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    reifen(g1.S, 0, 0, 4);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    wuerfel(g2.S, -0.15, 0, 3);

    // Rauch am Schornstein: sieben weiche Wolken (ein Zeichenaufruf)
    const NS = 8;
    const smokeMat = new THREE.MeshStandardMaterial({ color: 0x3a2e2a, roughness: 1, transparent: true, opacity: 0.55, depthWrite: false });
    const smoke = new THREE.InstancedMesh(B.sh.puff, smokeMat, NS);
    smoke.frustumCulled = false;
    f.group.add(smoke);
    B.bag.push(smokeMat, { dispose: () => smoke.dispose() });
    const dummy = new THREE.Object3D();
    const sm = [];
    for (let i = 0; i < NS; i++) sm.push({ ph: i / NS, dx: (R() - 0.5) * 0.6 });
    // Funken: ein Teil aus den Schweißstellen, ein Teil steigt überall langsam auf
    const NSP = 40;
    const sp = [];
    const sc = [hdrCol(0xffb03a, 2.8), hdrCol(0xffe070, 2.8), hdrCol(0xff6a1a, 2.8)];
    for (let i = 0; i < NSP; i++) sp.push({ q: sparkSrc[i % sparkSrc.length], ph: R(), sp: 0.5 + R() * 0.7, a: R() * TAU, v: 0.8 + R() * 1.4, c: sc[i % 3] });
    B.motes(NSP, 0.14, (i, t, dt, pos, col, boost) => {
      const s = sp[i];
      const k = (t * s.sp * (1 + boost * 1.2) + s.ph) % 1;
      const o = s.q.it;
      const g = o.group.position;
      pos[i * 3] = g.x + (s.q.x + Math.cos(s.a) * k * s.v) * o.sc;
      pos[i * 3 + 1] = g.y + (s.q.y + k * 1.2 * s.v - k * k * 2.0 * s.v) * o.sc;
      pos[i * 3 + 2] = g.z + (s.q.z + Math.sin(s.a) * k * s.v * 0.6) * o.sc;
      const f0 = (1 - k) * (k < 0.05 ? k * 20 : 1) * (0.8 + boost * 0.8);
      col[i * 3] = s.c[0] * f0; col[i * 3 + 1] = s.c[1] * f0; col[i * 3 + 2] = s.c[2] * f0;
    });
    const NE = 36;
    const em = [];
    for (let i = 0; i < NE; i++) em.push({ x: -8 + R() * 16, z: -14 - R() * 36, ph: R(), sp: 0.04 + R() * 0.06, sw: R() * 6, c: sc[i % 3] });
    B.motes(NE, 0.1, (i, t, dt, pos, col, boost) => {
      const q = em[i];
      const k = (t * q.sp * (1 + boost) + q.ph) % 1;
      pos[i * 3] = q.x + Math.sin(t * 0.8 + q.sw) * 0.6;
      pos[i * 3 + 1] = -0.5 + k * 9;
      pos[i * 3 + 2] = q.z;
      const f0 = Math.sin(k * Math.PI) * 0.45;
      col[i * 3] = q.c[0] * f0; col[i * 3 + 1] = q.c[1] * f0; col[i * 3 + 2] = q.c[2] * f0;
    });
    B.ticks.push((t, dt, env, boost) => {
      magnet.rotation.z = Math.sin(t * 0.5) * 0.09 + Math.sin(t * 1.3) * 0.02;
      magnet.rotation.x = Math.sin(t * 0.37 + 1) * 0.04;
      const g = f.group.position;
      sm.forEach((q, i) => {
        const k = (t * 0.07 * (1 + boost) + q.ph) % 1;
        dummy.position.set(4.6 + q.dx + k * 1.4, 4.9 + k * 5, -1.2);
        dummy.scale.setScalar(0.4 + k * 1.6);
        dummy.updateMatrix();
        smoke.setMatrixAt(i, dummy.matrix);
      });
      smoke.instanceMatrix.needsUpdate = true;
      B.glowMat.color.setScalar(0.88 + 0.14 * Math.sin(t * 2.7) + 0.06 * Math.sin(t * 9.1) + (env?.night ?? 0) * 0.2 + boost * 0.6);
    });
    B.fades.push({ m: smokeMat, o: 0.5 });
  },

  // ------------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0x6a4a38, 0x4a5a60], glow: 0xff9a1f, css: '#ffa840' },
    features: [
      // Reifenstapel
      [['cyl', 0, 0x141416, 1, 0, 0.07, 0, 0.26, 0.14, 0.26], ['cyl', 0, 0x1c1c20, 1, 0.01, 0.21, 0, 0.26, 0.14, 0.26], ['cyl', 0, 0x141416, 1, -0.01, 0.35, 0, 0.26, 0.14, 0.26], ['cyl', 0, 0x8a9498, 1, 0, 0.43, 0, 0.13, 0.03, 0.13]],
      // Container
      [['cyl', 0, 0x4a8a92, 1, 0, 0.17, 0, 0.0, 0.0, 0.0], ['octa', 0, 0x4a8a92, 1, 0, 0.17, 0, 0.0, 0.0, 0.0]],
      // Antenne mit Warnlicht
      [['cyl', 0, 0x3a4a50, 1, 0, 0.35, 0, 0.025, 0.7, 0.025], ['cyl', 0, 0x3a4a50, 1, 0, 0.5, 0, 0.3, 0.02, 0.02], ['octa', 1, 0xff3a2a, 2.4, 0, 0.74, 0, 0.05, 0.08, 0.05]],
      // Zahnrad und Würfel
      [['cyl', 0, 0x4a6a72, 1, -0.1, 0.18, 0, 0.2, 0.06, 0.2], ['octa', 0, 0x8a4a22, 1, 0.3, 0.12, 0.15, 0.13, 0.13, 0.13], ['octa', 0, 0x5a5a60, 1, 0.22, 0.1, -0.22, 0.1, 0.1, 0.1], ['sph', 1, 0xffb03a, 1.8, -0.1, 0.22, 0, 0.05, 0.03, 0.05]],
      // Schrotthaufen mit Glut
      [['octa', 0, 0x3a3a42, 1, 0, 0.16, 0, 0.3, 0.2, 0.26], ['octa', 0, 0x8a4a22, 1, 0.25, 0.1, 0.12, 0.17, 0.12, 0.15], ['sph', 1, 0xff9a1f, 1.8, -0.1, 0.34, 0.1, 0.04, 0.03, 0.04]],
    ],
    wahrzeichen: {},
  },

  // ------------------------------------------------------------------ Bosse
  bosse: [
    // 0 Rostlaube-Rainer: altes Schrottauto, klappert, schweißt sich selbst zusammen (regen)
    (rig, kit) => {
      const { GEO, add, group, hose } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const lack = M(0xb85a2a, { roughness: 0.75 }), rost = M(0x6a3418, { roughness: 0.9 }), lackL = M(0xd8883a, { roughness: 0.7 });
      const stahl = rig.metalM(0x8a9498), dunkel = M(0x1c1a1c, { roughness: 0.8 }), glas = M(0x2a3a40, { roughness: 0.2 });
      const gummi = M(0x141416, { roughness: 0.9 }), tuer = M(0x4a8a92, { roughness: 0.6 });
      const klebe = M(0xc8c0b0, { roughness: 0.6 });
      const schweiss = rig.glowM(0xffd070, 2.2);
      const g = group(body);
      rig.tilt = g;
      const car = group(g, [0, 0, 0]);
      add(car, GEO.box, lack, [0, 0.75, 0], [1.75, 0.7, 1.55]);
      add(car, GEO.box, rost, [0.3, 0.55, 0.78], [0.5, 0.3, 0.04]);
      add(car, GEO.box, lackL, [0, 1.18, 0.5], [1.55, 0.18, 0.7], [-0.1, 0, 0]);
      add(car, GEO.box, lack, [0, 1.65, -0.2], [1.4, 0.8, 0.95]);
      add(car, GEO.box, glas, [0, 1.7, 0.285], [1.15, 0.5, 0.04], [0.25, 0, 0]);
      add(car, GEO.box, rost, [0, 2.07, -0.22], [1.44, 0.06, 1.0]);
      // Kühlergrill als Mund, Stoßstange hängt schief
      add(car, GEO.box, dunkel, [0, 0.68, 0.79], [1.1, 0.34, 0.05]);
      for (let i = -4; i <= 4; i++) add(car, GEO.box, stahl, [i * 0.12, 0.68, 0.82], [0.03, 0.3, 0.03]);
      const stoss = group(car, [0, 0.38, 0.86]);
      add(stoss, GEO.box, stahl, [0, 0, 0], [1.9, 0.14, 0.16]);
      stoss.rotation.z = 0.05;
      // Scheinwerfer als Augen
      for (const s of [-1, 1]) {
        add(car, GEO.cyl, stahl, [s * 0.58, 1.0, 0.8], [0.26, 0.06, 0.26], [HPI, 0, 0]);
        rig.eye(car, [s * 0.58, 1.0, 0.86], 0.2, 0xffe14a);
        add(car, GEO.box, dunkel, [s * 0.58, 1.3, 0.84], [0.34, 0.07, 0.08], [0, 0, s * 0.45]);
      }
      // Räder
      const raeder = [];
      for (const [x, z] of [[-0.95, 0.5], [0.95, 0.5], [-0.95, -0.5], [0.95, -0.5]]) {
        const w = group(car, [x, 0.38, z]);
        add(w, GEO.cyl, gummi, [0, 0, 0], [0.38, 0.28, 0.38], [0, 0, HPI]);
        add(w, GEO.cyl, stahl, [x > 0 ? 0.12 : -0.12, 0, 0], [0.18, 0.08, 0.18], [0, 0, HPI]);
        raeder.push(w);
      }
      // Beifahrertür hängt schief, Klebeband-Flicken, Auspuff hinten
      const door = group(car, [0.89, 1.0, 0.1]);
      add(door, GEO.box, tuer, [0.03, 0, 0], [0.05, 0.7, 0.8]);
      const auspuff = group(car, [-0.5, 0.3, -0.85]);
      hose(auspuff, stahl, [[0, 0, 0], [0, -0.05, -0.2], [0, 0.1, -0.45]], 0.07, 8);
      const puffs = [];
      for (let i = 0; i < 4; i++) {
        const e = rig.fx(0x6a6460, 0.5);
        puffs.push({ m: add(auspuff, GEO.sph, e.m, [0, 0, -0.5], 0.1), e, o: i / 4 });
      }
      add(car, GEO.box, klebe, [0.4, 1.0, 0.78], [0.5, 0.1, 0.03], [0, 0, 0.3]);
      add(car, GEO.box, klebe, [-0.3, 1.4, 0.56], [0.3, 0.08, 0.03], [0.2, 0, -0.5]);
      // Schweißarm: flickt, wenn er heilt
      const arm = group(car, [0.0, 2.1, -0.3]);
      add(arm, GEO.cyl, stahl, [0, 0.15, 0], [0.05, 0.3, 0.05]);
      add(arm, GEO.cyl, stahl, [0.3, 0.3, 0], [0.04, 0.7, 0.04], [0, 0, 1.0]);
      const spitze = add(arm, GEO.sph, schweiss, [0.56, 0.15, 0], 0.08);
      rig.crack(car, [0.55, 0.9, 0.78], [0.2, 0.2, 0.95], 0.3, 0.45, 0.6);
      rig.plaster(car, [-0.55, 1.35, 0.35], [-0.2, 0.5, 0.8], -0.3, 0.38, 0.4, true);
      rig.addStars(car, [0, 2.7, -0.2], 0.5);
      rig.custom = (s) => {
        const ruetteln = Math.sin(s.ph * 11) * (0.012 + 0.03 * s.rageK);
        car.position.y = Math.abs(Math.sin(s.ph * 5.5)) * 0.015;
        car.rotation.z = ruetteln + Math.sin(s.ph * 1.2) * 0.012;
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.1 * s.rageK;
        stoss.rotation.z = 0.05 + 0.04 * Math.sin(s.ph * 3.1);
        door.rotation.y = 0.35 + 0.1 * Math.sin(s.ph * 2.4) + 0.3 * s.rageK * Math.abs(Math.sin(s.t * 7));
        raeder.forEach((w, i) => (w.rotation.x = s.t * (1.5 + 8 * s.rageK) * (i % 2 ? 1 : -1) * 0.2));
        const heal = Math.max(s.healing, 0);
        arm.rotation.z = -0.2 + Math.sin(s.t * 6) * 0.15 * heal;
        arm.visible = true;
        spitze.scale.setScalar(0.08 * (0.3 + heal * (1.8 + 0.8 * Math.sin(s.t * 40))));
        puffs.forEach((p) => {
          const u = (s.t * (0.5 + 0.6 * s.rageK) + p.o) % 1;
          p.m.position.set(0, 0.1 + u * 0.6, -0.5 - u * 0.5);
          p.m.scale.setScalar(0.08 + 0.2 * u);
          p.e.op = 0.5 * (1 - u);
        });
      };
    },
    // 1 Schleuder-Sabine: Waschmaschine im Schleudergang; Trommel steht kurz still = Schwachpunkt
    (rig, kit) => {
      const { THREE, GEO, add, group } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const weiss = M(0xe8ecee, { roughness: 0.3 }), weissD = M(0xb8c0c4, { roughness: 0.4 }), tuerk = M(0x4a8a92, { roughness: 0.4 });
      const dunkel = M(0x1c1a1c, { roughness: 0.6 });
      const glas = rig.fx(0xa8d8e8, 0.35, 0.2);
      const rost = M(0xa0522d, { roughness: 0.9 });
      const socke = rig.weakM(0xff5c8a, 0.4);
      const g = group(body);
      rig.tilt = g;
      const k = group(g);
      add(k, GEO.box, weiss, [0, 1.15, 0], [1.6, 2.1, 1.4]);
      add(k, GEO.box, weissD, [0, 2.2, 0], [1.64, 0.1, 1.44]);
      for (const [x, z] of [[-0.65, 0.5], [0.65, 0.5], [-0.65, -0.5], [0.65, -0.5]]) add(k, GEO.cyl, dunkel, [x, 0.06, z], [0.12, 0.12, 0.12]);
      // Bedienfeld: zwei Knöpfe als Augen, Anzeige als Mund
      add(k, GEO.box, tuerk, [0, 1.92, 0.71], [1.5, 0.34, 0.03]);
      for (const s of [-1, 1]) {
        rig.eye(k, [s * 0.4, 1.94, 0.74], 0.14, 0xffb03a);
        add(k, GEO.box, dunkel, [s * 0.4, 2.12, 0.74], [0.28, 0.06, 0.05], [0, 0, s * 0.4]);
      }
      add(k, GEO.box, dunkel, [0, 1.84, 0.74], [0.4, 0.07, 0.03]);
      // Bullauge
      add(k, GEO.torus, weissD, [0, 1.05, 0.72], [0.62, 0.62, 1.6]);
      add(k, GEO.cyl, dunkel, [0, 1.05, 0.7], [0.56, 0.05, 0.56], [HPI, 0, 0]);
      const trommel = group(k, [0, 1.05, 0.68]);
      const waesche = [0xe8503a, 0x4a8a92, 0xffd23d, 0xf4f1ea, 0x7a3aa8].map((c) => M(c, { roughness: 0.8 }));
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(trommel, GEO.sph, waesche[i % 5], [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0], [0.16, 0.12, 0.08], [0, 0, -a]);
      }
      const sockeM = add(trommel, GEO.sph, socke, [0, 0, 0.0], [0.17, 0.08, 0.1], [0, 0, 0.6]);
      rig.weakParts.push(sockeM);
      const glasM = add(k, GEO.sph, glas.m, [0, 1.05, 0.74], [0.54, 0.54, 0.1]);
      glasM.castShadow = false;
      rig.weakSpot(k, [0, 1.05, 0.9], [0, 0, 1], 0.5);
      rig.lightGain = 0.5;
      // Seifenschaum quillt oben aus der Lade
      const schaum = [];
      for (let i = 0; i < 6; i++) {
        const e = rig.fx(0xffffff, 0.8);
        schaum.push({ m: add(k, GEO.sph, e.m, [0, 0, 0], 0.1), e, o: i / 6, a: i * 1.9 });
      }
      // Schlauch hinten, Rostflecken
      add(k, GEO.box, rost, [0.55, 0.4, 0.71], [0.4, 0.3, 0.02]);
      add(k, GEO.box, rost, [-0.6, 1.5, 0.71], [0.18, 0.4, 0.02], [0, 0, 0.3]);
      rig.crack(k, [0.62, 1.45, 0.71], [0.2, 0.2, 0.95], 0.3, 0.4, 0.55);
      rig.plaster(k, [-0.45, 0.65, 0.71], [-0.2, 0.2, 0.9], -0.3, 0.36, 0.3, true);
      rig.addStars(k, [0, 2.7, 0], 0.5);
      let ang = 0;
      rig.custom = (s) => {
        const sp = (14 + 14 * s.rageK) * (1 - s.weakK);
        ang += s.dt * sp;
        trommel.rotation.z = ang;
        const zittern = (1 - s.weakK) * (0.02 + 0.025 * s.rageK);
        k.position.x = Math.sin(s.t * 47) * zittern;
        k.position.z = Math.cos(s.t * 53) * zittern * 0.6;
        k.rotation.z = Math.sin(s.t * 31) * zittern * 0.8;
        rig.lift = (1 - s.weakK) * Math.abs(Math.sin(s.t * 29)) * 0.035 + Math.abs(Math.sin(s.t * 9)) * 0.07 * s.rageK;
        sockeM.scale.set(0.17, 0.08, 0.1).multiplyScalar(1 + s.weakK * (0.7 + 0.25 * s.pulse));
        glas.op = 0.35;
        schaum.forEach((p) => {
          const u = (s.t * 0.35 + p.o) % 1;
          p.m.position.set(Math.sin(p.a + u * 3) * 0.5, 2.25 + u * 0.55, 0.0 + Math.cos(p.a) * 0.3);
          p.m.scale.setScalar((0.06 + 0.14 * Math.sin(u * Math.PI)) * (0.5 + s.rageK));
          p.e.op = 0.8 * (1 - u * u);
        });
      };
    },
    // 2 Magnet-Manfred: Kranmagnet, hängt an Ketten, Eisenspäne an den Enden; bei 40 % kommt Nachschub
    (rig, kit) => {
      const { THREE, GEO, add, group, hose } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const rot = M(0xd8342a, { roughness: 0.35 }), stahl = rig.metalM(0xc4ccd2), kette = rig.metalM(0x6a727a);
      const dunkel = M(0x1c1a1c, { roughness: 0.7 }), span = M(0x2a2a30, { roughness: 0.6 });
      const rost = M(0x8a4a22, { roughness: 0.9 }), tuerk = M(0x4a8a92, { roughness: 0.4 });
      const g = group(body);
      rig.tilt = g;
      g.scale.setScalar(0.66);
      const mag = group(g, [0, 1.35, 0]);
      // Hufeisen aus Halbring und zwei Beinen
      const bogen = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.3, 14, 28, Math.PI), rot);
      bogen.castShadow = true;
      bogen.position.set(0, 0.35, 0);
      mag.add(bogen);
      for (const s of [-1, 1]) {
        add(mag, GEO.cyl, rot, [s * 0.85, -0.15, 0], [0.3, 1.0, 0.3]);
        add(mag, GEO.cyl, stahl, [s * 0.85, -0.74, 0], [0.31, 0.24, 0.31]);
      }
      // Gesicht auf dem Bogen: Augen und Schnurrbart aus Spänen
      for (const s of [-1, 1]) {
        rig.eye(mag, [s * 0.38, 1.05, 0.3], 0.17, 0xffe14a);
        add(mag, GEO.box, dunkel, [s * 0.38, 1.3, 0.3], [0.3, 0.07, 0.07], [0, 0, s * 0.4]);
      }
      add(mag, GEO.box, tuerk, [0, 0.62, 0.28], [0.5, 0.2, 0.06]);
      // Ketten und Haken
      for (const s of [-1, 0, 1]) hose(g, kette, [[s * 0.45, 3.2, 0], [s * 0.35, 2.7, 0], [s * 0.2, 2.2, 0], [s * 0.85 * (s ? 1 : 0), 1.75, 0]], 0.04, 10);
      add(g, GEO.torus, kette, [0, 3.3, 0], [0.22, 0.26, 0.9]);
      // Späne an den Enden (wachsen bei der zweiten Phase) und Schrott im Anzug
      const sp = group(mag, [0, -0.88, 0]);
      const spaene = [];
      for (let i = 0; i < 18; i++) {
        const s = i % 2 ? 1 : -1;
        const a = (i / 18) * Math.PI * 2;
        const m = add(sp, GEO.cone, span, [s * 0.85 + Math.cos(a) * 0.2, -0.08 - (i % 3) * 0.04, Math.sin(a) * 0.2], [0.03, 0.2 + (i % 4) * 0.05, 0.03], [Math.PI + Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5]);
        spaene.push(m);
      }
      const extra = group(sp);
      for (let i = 0; i < 6; i++) {
        const s = i % 2 ? 1 : -1;
        const m = add(extra, GEO.box, i % 3 ? rost : tuerk, [s * 0.85 + (i - 2.5) * 0.04, -0.18 - i * 0.07, 0.2 * (i % 3 - 1)], [0.1, 0.05, 0.08], [i, i * 2, 0]);
        m.castShadow = true;
      }
      rig.hurtAt(0.4, extra); // frischer Schrott nach der zweiten Phase
      rig.crack(mag, [0.7, 0.8, 0.3], [0.5, 0.4, 0.8], 0.3, 0.5, 0.55);
      rig.plaster(mag, [-0.7, 0.9, 0.3], [-0.5, 0.4, 0.8], -0.3, 0.36, 0.25, true);
      rig.addStars(g, [0, 3.2, 0], 0.5);
      rig.custom = (s) => {
        const sw = Math.sin(s.ph * 1.6);
        g.rotation.z = sw * 0.04 + (0.04 + 0.06 * s.rageK) * Math.sin(s.t * 6) * s.rageK;
        mag.rotation.z = sw * 0.05;
        mag.position.y = 1.35 + 0.05 * Math.sin(s.ph * 2.2);
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.08 * s.rageK;
        sp.scale.setScalar(1 + 0.4 * s.healing + 0.25 * (s.phase2 ? 1 : 0));
        spaene.forEach((m, i) => { m.rotation.z = Math.sin(s.t * 3 + i) * 0.1 + 0.25 * s.healing * Math.sin(s.t * 20 + i); });
      };
    },
    // 3 Die Schrottpresse: zwei Pressplatten als Maul; im Schwachpunkt-Fenster klafft es auf und zeigt die glühende Mitte
    (rig, kit) => {
      const { GEO, add, group, hose } = kit;
      const { body, M } = rig;
      const HPI = Math.PI / 2;
      const gelb = M(0xf0b020, { roughness: 0.45 }), stahl = rig.metalM(0x6a7a82), dunkel = M(0x1c1a1c, { roughness: 0.6 });
      const rost = M(0x8a4a22, { roughness: 0.9 }), tuerk = M(0x4a6a72, { roughness: 0.5 });
      const warn = rig.glowM(0xff6a1a, 1.8);
      const kern = rig.weakM(0xff8a3a, 0.5);
      const g = group(body);
      rig.tilt = g;
      g.scale.setScalar(0.68);
      const k = group(g);
      // Rahmen: zwei Pfosten und Querbalken oben, Boden
      add(k, GEO.box, dunkel, [0, 0.1, 0], [3.0, 0.2, 1.7]);
      for (const s of [-1, 1]) {
        add(k, GEO.box, gelb, [s * 1.35, 1.7, -0.1], [0.34, 3.2, 0.5]);
        for (let i = 0; i < 6; i++) add(k, GEO.box, dunkel, [s * 1.35, 0.3 + i * 0.55, 0.16], [0.36, 0.14, 0.04], [0, 0, 0.7]);
      }
      add(k, GEO.box, gelb, [0, 3.35, -0.1], [3.0, 0.5, 0.7]);
      for (const x of [-0.6, 0.6]) add(k, GEO.cyl, stahl, [x, 2.85, -0.1], [0.14, 0.7, 0.14]);
      // Warnlicht
      const lampe = add(k, GEO.sph, warn, [0, 3.75, -0.1], [0.2, 0.26, 0.2]);
      add(k, GEO.cyl, dunkel, [0, 3.62, -0.1], [0.28, 0.1, 0.28]);
      // Unterkiefer: Platte mit Zähnen nach oben
      const unten = group(k, [0, 0.55, 0.05]);
      add(unten, GEO.box, tuerk, [0, 0, 0], [2.4, 0.5, 1.4]);
      for (let i = 0; i < 7; i++) add(unten, GEO.cone, stahl, [-1.05 + i * 0.35, 0.4, 0.55], [0.1, 0.34, 0.1]);
      // Oberkiefer: beweglich, mit Zähnen nach unten und Augen
      const oben = group(k, [0, 2.2, 0.05]);
      add(oben, GEO.box, tuerk, [0, 0, 0], [2.4, 0.6, 1.4]);
      for (let i = 0; i < 7; i++) add(oben, GEO.cone, stahl, [-1.05 + i * 0.35, -0.45, 0.55], [0.1, 0.34, 0.1], [Math.PI, 0, 0]);
      for (let i = -3; i <= 3; i++) add(oben, GEO.box, i % 2 ? gelb : dunkel, [i * 0.34, 0.22, 0.71], [0.17, 0.2, 0.03], [0, 0, 0.7]);
      for (const s of [-1, 1]) {
        rig.eye(oben, [s * 0.55, 0.02, 0.72], 0.2, 0xff6a1a);
        add(oben, GEO.box, dunkel, [s * 0.55, 0.28, 0.76], [0.4, 0.08, 0.08], [0, 0, s * 0.4]);
      }
      const kolben = [-0.6, 0.6].map((x) => add(k, GEO.cyl, stahl, [x, 2.65, -0.1], [0.1, 1, 0.1]));
      // glühender Kern im Maul (Schwachpunkt): ein Autowürfel kurz vor dem Pressen
      const wuerfel = add(k, GEO.box, kern, [0, 1.35, 0.05], [0.8, 0.8, 0.8], [0, 0.3, 0]);
      rig.weakParts.push(wuerfel);
      const wuerfelStat = add(k, GEO.box, rost, [0.0, 1.0, 0.05], [0.9, 0.3, 0.9], [0, 0.3, 0]);
      rig.weakSpot(k, [0, 1.35, 0.75], [0, 0, 1], 0.5);
      rig.lightGain = 0.5;
      // Dampf
      const dampf = [];
      for (let i = 0; i < 5; i++) {
        const e = rig.fx(0xe0e0e0, 0.5);
        dampf.push({ m: add(k, GEO.sph, e.m, [0, 0, 0], 0.1), e, o: i / 5, s: i % 2 ? 1 : -1 });
      }
      rig.crack(oben, [-0.9, 0.0, 0.7], [-0.2, 0.2, 0.95], 0.3, 0.5, 0.6);
      rig.plaster(unten, [0.9, 0.0, 0.7], [0.2, 0.2, 0.95], 0.3, 0.4, 0.3, true);
      rig.addStars(k, [0, 4.4, 0], 0.55);
      rig.custom = (s) => {
        // Zyklus: schließt mit Druck, öffnet kurz; im Schwachpunkt-Fenster steht das Maul weit offen
        const takt = Math.pow(0.5 + 0.5 * Math.sin(s.ph * 2.6), 2);
        const spalt = 0.75 + 0.75 * (1 - takt);
        const gap = spalt + 0.9 * s.weakK - 0.2 * s.rageK;
        oben.position.y = 1.15 + Math.max(0.25, gap) + 0.5;
        kolben.forEach((c) => { c.scale.y = Math.max(0.2, 3.0 - oben.position.y + 0.9); c.position.y = oben.position.y + 0.3 + c.scale.y * 0.5; });
        wuerfel.scale.setScalar(0.8 * (1 + 0.1 * s.weakK * s.pulse));
        wuerfel.visible = true;
        wuerfelStat.visible = true;
        k.position.y = -0.04 * (1 - takt) * (1 - s.weakK);
        k.position.x = Math.sin(s.t * 38) * 0.012 * s.rageK;
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.05 * s.rageK;
        lampe.rotation.y = s.t * 5;
        lampe.scale.set(0.2, 0.26, 0.2).multiplyScalar(0.8 + 0.3 * Math.sin(s.t * 9 + s.rageK * 8));
        dampf.forEach((p) => {
          const u = (s.t * 0.5 + p.o) % 1;
          p.m.position.set(p.s * (1.5 + 0.4 * u), 0.5 + u * 1.2, 0.2);
          p.m.scale.setScalar(0.1 + 0.22 * u);
          p.e.op = 0.5 * (1 - u) * (0.3 + 0.7 * (1 - takt));
        });
      };
    },
  ],

  // ------------------------------------------------------------------ Beute
  beute: [
    // Rost
    (kit) => {
      const { THREE, p, around, GEO, tube, dome, K, FLAT, HP, topOf } = kit;
      const HEM = () => new THREE.TorusGeometry(1, 0.065, 8, 32);
      return {
        nick: ['Rostiger Schraubenschlüssel', 'Kühlerhauben-Helm', 'Karosserie-Panzer', 'Kennzeichen-Anhänger'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x8a4a22, [0, 0.35, 0], [0.045, 0.7, 0.045]), p(GEO.box, 0x8a4a22, [0, 0.76, 0], [0.22, 0.2, 0.05]), p(GEO.box, 0x1c1a1c, [0, 0.84, 0], [0.09, 0.14, 0.06]), p(GEO.sph, 0x1c1a1c, [0, 0.0, 0], 0.07), p(GEO.box, 0xc8803a, [0.02, 0.5, 0.03], [0.04, 0.12, 0.01], [0, 0, 0.3]), p(GEO.octa, null, [0, 0.84, 0.03], [0.03, 0.05, 0.02], [0, 0, 0], 'g')], spark: { c: [0, 0.8, 0], r: 0.34 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xb85a2a, c), p(GEO.box, 0x6a3418, [0, topOf(c) * 0.6, 0], [0.3, 0.06, 1.7]), ...[-1, 1].map((s) => p(GEO.sph, 0xffe14a, [s * 0.45, c * 0.45, K * 0.9], 0.13, [0, 0, 0], 'g')), p(GEO.cyl, 0x8a9498, [0, c * 0.2, K * 0.98], [0.5, 0.1, 0.04], [HP, 0, 0]), p(GEO.box, null, [0, topOf(c) * 0.98, 0], [0.1, 0.06, 1.3], [0, 0, 0], 't')] }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), 0xb85a2a), p(GEO.box, 0x4a8a92, [0.4, h * 0.45, (1 + t) * 0.53], [0.5, h * 0.5, 0.03], [0, 0, 0.15]), p(GEO.box, 0x6a3418, [-0.35, h * 0.3, (1 + t) * 0.53], [0.32, 0.2, 0.02], [0, 0, -0.3]), p(GEO.cyl, 0x8a9498, [0, h * 0.78, (1 + t) * 0.54], [0.09, 0.03, 0.09], [HP, 0, 0]), p(HEM(), null, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT, 't')] }),
        talisman: () => [p(GEO.box, 0xe8e0d0, [0, 0, 0], [0.4, 0.2, 0.03]), p(GEO.box, 0x8a4a22, [0.12, -0.05, 0.02], [0.14, 0.09, 0.01], [0, 0, 0.3]), p(GEO.box, 0x1c1a1c, [-0.08, 0.0, 0.02], [0.14, 0.08, 0.01]), p(GEO.sph, 0x8a9498, [-0.17, 0.07, 0.03], 0.02), p(GEO.octa, null, [0.17, 0.07, 0.03], 0.03, [0, 0, 0], 'g')],
      };
    },
    // Schleuder
    (kit) => {
      const { THREE, p, around, GEO, tube, dome, K, FLAT, HP, topOf } = kit;
      const HEM = () => new THREE.TorusGeometry(1, 0.065, 8, 32);
      return {
        nick: ['Schleuder-Stampfer', 'Trommel-Helm', 'Waschmaschinen-Panzer', 'Einzelne Socke'],
        waffe: () => ({ parts: [p(GEO.cyl, 0xb8c0c4, [0, 0.4, 0], [0.035, 0.8, 0.035]), p(GEO.cyl, 0xe8ecee, [0, 0.9, 0], [0.2, 0.2, 0.2], [HP, 0, 0]), p(GEO.torus, 0x4a8a92, [0, 0.9, 0.1], [0.2, 0.2, 0.6]), ...around(5, (a, i) => p(GEO.sph, [0xe8503a, 0xffd23d, 0x4a8a92, 0xf4f1ea, 0x7a3aa8][i], [Math.sin(a) * 0.1, 0.9 + Math.cos(a) * 0.1, 0.12], 0.045, [0, 0, 0], 'm')), p(GEO.octa, null, [0, 1.12, 0], [0.04, 0.06, 0.04], [0, 0, 0], 'g')], spark: { c: [0, 0.9, 0], r: 0.38 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xe8ecee, c), p(GEO.torus, 0xb8c0c4, [0, c * 0.55, K * 0.82], [0.6, 0.6, 1.6]), p(GEO.sph, 0x2a3a40, [0, c * 0.55, K * 0.86], [0.5, 0.5, 0.1]), p(GEO.sph, 0xff5c8a, [0, c * 0.55, K * 0.92], [0.18, 0.09, 0.06], [0, 0, 0.6], 'g'), p(GEO.box, 0x4a8a92, [0, topOf(c) * 0.94, 0], [0.8, 0.06, 0.3], [0, 0, 0], 't')] }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), 0xe8ecee), p(GEO.torus, 0x8a9498, [0, h * 0.5, (1 + t) * 0.5], [0.46, 0.46, 1.6]), p(GEO.cyl, 0x2a3a40, [0, h * 0.5, (1 + t) * 0.52], [0.4, 0.04, 0.4], [HP, 0, 0]), p(GEO.sph, 0xff5c8a, [0, h * 0.5, (1 + t) * 0.56], [0.14, 0.07, 0.04], [0, 0, 0.6]), p(HEM(), 0x4a8a92, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT), p(GEO.octa, null, [0, h * 0.85, (1 + t) * 0.56], 0.05, [0, 0, 0], 'g')] }),
        talisman: () => [p(GEO.sph, 0xff5c8a, [0, 0.0, 0], [0.12, 0.26, 0.1], [0, 0, 0.1]), p(GEO.sph, 0xff5c8a, [0.07, -0.2, 0], [0.19, 0.1, 0.1]), p(GEO.box, 0xf4f1ea, [0, 0.19, 0], [0.22, 0.07, 0.11]), ...[0, 1, 2].map((i) => p(GEO.box, 0x4a8a92, [0, 0.1 - i * 0.12, 0.09], [0.2, 0.03, 0.01])), p(GEO.sph, null, [0.1, 0.12, 0.08], 0.03, [0, 0, 0], 'g')],
      };
    },
    // Magnet
    (kit) => {
      const { THREE, p, around, GEO, tube, dome, K, FLAT, HP, topOf, STEEL } = kit;
      const HEM = () => new THREE.TorusGeometry(1, 0.065, 8, 32);
      const hufeisen = (r, y, rot = 0) => [p(new THREE.TorusGeometry(r, r * 0.35, 8, 16, Math.PI), 0xd8342a, [0, y, 0], 1, [0, 0, rot]), ...[-1, 1].map((s) => p(GEO.cyl, 0xd8342a, [s * r, y - r * 0.6, 0], [r * 0.35, r * 1.0, r * 0.35])), ...[-1, 1].map((s) => p(GEO.cyl, STEEL, [s * r, y - r * 1.2, 0], [r * 0.36, r * 0.24, r * 0.36]))];
      return {
        nick: ['Hufeisenmagnet', 'Anziehungs-Haube', 'Späne-Panzer', 'Eisenkugel'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x4a3426, [0, 0.35, 0], [0.04, 0.7, 0.04]), ...hufeisen(0.2, 1.0), p(GEO.octa, null, [0, 1.25, 0], [0.04, 0.06, 0.04], [0, 0, 0], 'g')], spark: { c: [0, 1.0, 0], r: 0.38 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0x4a6a72, c), ...hufeisen(0.4, topOf(c) + 0.4), p(GEO.torus, 0x2e3e44, [0, 0.03, 0], [K, K, 0.9], FLAT), ...around(7, (a) => p(GEO.cone, 0x2a2a30, [Math.sin(a) * 0.55, topOf(c) * 0.95, Math.cos(a) * 0.55], [0.03, 0.14, 0.03], [Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3])), p(GEO.octa, null, [0, topOf(c) + 0.9, 0], [0.06, 0.09, 0.06], [0, 0, 0], 'g')], lift: 0.1 }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), 0x4a6a72), ...around(10, (a, i) => p(GEO.cone, 0x2a2a30, [Math.sin(a) * (1.08 + (t - 1) * 0.5), h * (0.25 + (i % 3) * 0.25), Math.cos(a) * (1.08 + (t - 1) * 0.5)], [0.05, 0.22, 0.05], [Math.cos(a) * HP, 0, -Math.sin(a) * HP])), p(GEO.box, 0xd8342a, [0, h * 0.55, (1 + t) * 0.54], [0.3, 0.3, 0.03]), p(HEM(), STEEL, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT), p(GEO.octa, null, [0, h * 0.55, (1 + t) * 0.58], 0.06, [0, 0, 0], 'g')] }),
        talisman: () => [p(GEO.sph, 0x4a4a52, [0, 0, 0], [0.2, 0.2, 0.2]), ...around(12, (a, i) => p(GEO.cone, 0x2a2a30, [Math.sin(a) * 0.2, Math.cos(a) * 0.2 * (i % 2 ? 1 : 0.6), 0.08 * (i % 3 - 1)], [0.025, 0.14, 0.025], [0, 0, -a])), p(GEO.octa, null, [0, 0, 0.18], 0.05, [0, 0, 0], 'g'), p(GEO.torus, 0x8a9498, [0, 0.28, 0], 0.06)],
      };
    },
    // Pressen
    (kit) => {
      const { THREE, p, around, GEO, tube, dome, K, FLAT, HP, topOf, STEEL, GOLDC } = kit;
      const HEM = () => new THREE.TorusGeometry(1, 0.065, 8, 32);
      const warn = (x, y, z, w, h) => [0, 1, 2, 3].map((i) => p(GEO.box, i % 2 ? 0x1c1a1c : 0xf0b020, [x - w * 0.375 + i * w * 0.25, y, z], [w * 0.25, h, 0.02], [0, 0, 0.4]));
      return {
        nick: ['Pressbacken-Hammer', 'Warnstreifen-Helm', 'Schrottwürfel-Panzer', 'Würfelzahnrad'],
        waffe: () => ({ parts: [p(GEO.cyl, 0x2a2a30, [0, 0.4, 0], [0.05, 0.8, 0.05]), p(GEO.box, 0x4a6a72, [0, 0.9, 0], [0.34, 0.26, 0.26]), ...warn(0, 0.9, 0.14, 0.34, 0.26), ...[-1, 1].map((s) => p(GEO.box, 0xf0b020, [s * 0.22, 0.9, 0], [0.08, 0.3, 0.3])), p(GEO.octa, null, [0, 1.1, 0], [0.05, 0.07, 0.05], [0, 0, 0], 'g')], spark: { c: [0, 0.9, 0], r: 0.4 } }),
        helm: ({ cap: c }) => ({ parts: [dome(0xf0b020, c), p(GEO.box, 0x4a6a72, [0, topOf(c) * 0.9, 0], [1.4, 0.16, 0.7]), ...warn(0, topOf(c) * 0.6, K * 0.98, 0.9, 0.2), p(GEO.torus, 0x1c1a1c, [0, 0.03, 0], [K, K, 0.9], FLAT), p(GEO.sph, 0xff6a1a, [0, topOf(c) * 0.98 + 0.12, 0], [0.1, 0.12, 0.1], [0, 0, 0], 'g'), p(GEO.box, null, [0, topOf(c) + 0.06, 0], [0.14, 0.06, 1.3], [0, 0, 0], 't')] }),
        ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), 0x4a6a72), p(GEO.box, 0x8a4a22, [0, h * 0.5, (1 + t) * 0.52], [0.7, h * 0.6, 0.05]), ...[0.3, 0.5, 0.7].map((f) => p(GEO.box, 0x2a2a30, [0, h * f, (1 + t) * 0.55], [0.72, 0.03, 0.02])), ...warn(0, h * 0.12, (1 + t) * 0.54, 0.9, 0.12), p(HEM(), 0xf0b020, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT), p(GEO.octa, null, [0, h * 0.55, (1 + t) * 0.58], [0.07, 0.1, 0.03], [0, 0, 0], 'x')] }),
        talisman: () => [p(GEO.box, 0x8a4a22, [0, 0, 0], [0.26, 0.26, 0.26], [0.3, 0.5, 0.2]), p(GEO.box, 0x4a6a72, [0, 0, 0], [0.22, 0.22, 0.28], [0.3, 0.5, 0.2]), p(GEO.cyl, STEEL, [0.12, 0.1, 0.17], [0.1, 0.03, 0.1], FLAT), ...around(8, (a) => p(GEO.box, STEEL, [0.12 + Math.sin(a) * 0.1, 0.1 + Math.cos(a) * 0.1, 0.17], [0.03, 0.03, 0.03], [0, 0, -a])), p(GEO.octa, null, [-0.1, -0.05, 0.2], 0.04, [0, 0, 0], 'g'), p(GEO.torus, 0x8a9498, [0, 0.28, 0], 0.06)],
      };
    },
  ],
};
