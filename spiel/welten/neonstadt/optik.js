// Welt 9: Neonstadt, Spielbild. Stadt bei Nacht: nasser Asphalt, Magenta, Cyan und Gelb auf Dachinseln.
// Kein Import: alle Werkzeuge kommen als `kit` (Format: notizen/welten-format.md, Abschnitt "optik.js").
const MAG = 0xff2fd0;
const CYAN = 0x19f0ff;
const GELB = 0xffe14a;
const ROTL = 0xff3a3a;
const GRUENL = 0x3aff7a;
const ASPH = 0x2a2438;
const ASPH_D = 0x14102a;
const BETON = 0x4a4560;
const STAHL = 0x5a5870;

let HEM_GEO = null;
/** Wulst für Bündchen (gehört nicht zum Beute-Kit). */
const hem = (T) => (HEM_GEO ??= new T.TorusGeometry(1, 0.065, 8, 32));
const ton = (hex, k) => {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return (f((hex >> 16) & 255) << 16) | (f((hex >> 8) & 255) << 8) | f(hex & 255);
};

export default {
  // ---------------------------------------------------------------- Himmel, Dunst, Wetter
  look: {
    sky: {
      day: [0x1a0b3a, 0x4a1a6a, 0xb02a8a, 0xff5a9a],
      night: [0x04020e, 0x0b0720, 0x1a0a3a, 0x3a1060],
      dusk: 0xff2fd0,
    },
    fog: { day: 0x2a1048, night: 0x0b0720, near: 20, far: 72 },
    sun: { day: [0xff9ad8, 1.7], night: [0x9a8aff, 1.5] },
    hemi: { day: [0xc8a0ff, 0x3a1a6a, 1.0], night: [0x7a6aff, 0x1a0a3a, 1.0] },
    rim: { day: [0x19f0ff, 1.2], night: [0x19f0ff, 1.3] },
    cloud: { day: [0xff8ad8, 0x3a1a6a, 0.25], night: [0x6a3aa8, 0x120828, 0.4], amount: 0.6 },
    tint: [0x2a1850, 0.2],
    stars: 0.5,
    // feiner, schräger Neonregen
    weather: { color: 0x6ae8ff, k: 1.8, size: 0.06, vy: -2.4, vx: 0.9, sway: 0.05, amount: 0.9 },
  },

  // ---------------------------------------------------------------- Farben und Boden
  farben: {
    name: 'Neonstadt', haupt: 0x3a2a5a, akzent: MAG, schatten: 0x14102a,
    nacht: { haupt: 0x2a1f48, akzent: CYAN, schatten: 0x0a0618, rand: MAG },
    laub: [0x0a6a7a, 0x19c8e0, CYAN, 0xb0ffff], laub2: [0x6a0a5a, 0xc01a9a, MAG, 0xffa0ec],
    bluete: [0xa01a8a, MAG, 0xff7ae8, 0xffd0f4], weide: [0x1a1a3a, 0x2a2a5a, 0x4a3a7a, 0x7a6aaa],
    stamm: [0x1a1830, 0x3a3858, 0x5a5878], birke: [0x6a6a8a, 0xb0b0d0], holz: [0x3a3858, 0x6a6a8a],
    fels: [0x1a1830, 0x3a3858, 0x6a6a8a], kappe: [0x2a2a4a, 0x5a5a8a], kappeLage: 'glatt',
    gras: [0x1a2a3a, 0x2a5a6a, 0x19c8e0], blumen: [MAG, CYAN, GELB, 0xffffff], blumenGlut: 1.2,
    frucht: GELB, glut: GELB, kristall: [CYAN, 0xc0ffff], stoff: [MAG, CYAN, GELB],
    wasser: [0x0a3a6a, CYAN], rand: 0xff9af0, teilchen: [CYAN, MAG, GELB],
  },
  boden: {
    // nasser Asphalt: dunkelviolett, Pfützen mit Neon-Spiegelungen
    basis: 0x1c1428,
    flecken: [[0x2e2444, 0.5, 120, 30, 120], [0x0c0818, 0.5, 110, 30, 120], [0x3a2a5a, 0.25, 40, 30, 80]],
    halme: null,
    tupfen: [0x3a2a5a, 0x0c0818],
    nTupfen: 160,
    leuchtTupfen: [CYAN, MAG, GELB, CYAN, MAG],
    glitzer: 0.5,
  },
  insel: { top: ASPH, side: ASPH_D, path: GELB, water: CYAN, gem: MAG },
  stimmung: [['gluehwurm', 34, [MAG, CYAN, GELB]], ['staub', 26, [0xb0a0ff, 0xff9af0]]],
  staub: 0x8a7ab0,
  effekte: {
    kristall: CYAN, fels: ASPH, staub: 0x8a7ab0, gischt: 0x9affff,
    falter: [4, [MAG, CYAN]], vogel: [0, 0x0b0720], licht: [8, GELB],
  },

  // ---------------------------------------------------------------- Kulisse: Dachinseln
  build(B, kit) {
    const { SPOT, spot, tree, hdrCol, TAU, rng } = kit;
    const TOP = ASPH;
    const SIDE = ASPH_D;
    /** Fensterreihen als leuchtende Streifen an der Vorderseite eines Hochhauses. */
    const fenster = (S, x, y0, z, w, h, cols, n, c) => {
      for (let i = 0; i < n; i++) {
        const fy = y0 + 0.25 + (i / n) * (h - 0.4);
        S.glow('box', c[i % c.length], 1.4, [x, fy, z], [w * 0.8, 0.07, 0.02]);
      }
    };
    const hochhaus = (S, x, z, w, h, d, c) => {
      S.add('box', c, [x, h / 2, z], [w, h, d]);
      S.add('box', ton(c, 0.7), [x, h + 0.04, z], [w * 1.06, 0.08, d * 1.06]);
      fenster(S, x, 0, z + d / 2 + 0.01, w, h, null, Math.max(2, Math.round(h / 0.4)), [GELB, CYAN, 0xfff4c0, MAG]);
    };

    // nah links: Ampel und Wassertank mit Neonschild
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    a.S.add('cyl', STAHL, [-0.9, 0.9, -0.2], [0.07, 1.8, 0.07]);
    a.S.add('box', 0x14102a, [-0.9, 1.6, -0.2], [0.26, 0.7, 0.18]);
    a.S.glow('sph', ROTL, 1.6, [-0.9, 1.84, -0.04], 0.07);
    a.S.glow('sph', GELB, 1.2, [-0.9, 1.6, -0.04], 0.07);
    a.S.glow('sph', GRUENL, 1.6, [-0.9, 1.36, -0.04], 0.07);
    // Wassertank auf Stelzen
    for (const [x, z] of [[0.6, -0.5], [1.1, -0.5], [0.6, -0.1], [1.1, -0.1]]) a.S.add('cyl', STAHL, [x, 0.4, z], [0.04, 0.8, 0.04]);
    a.S.add('cyl', 0x5a3a3a, [0.85, 1.05, -0.3], [0.38, 0.55, 0.38]);
    a.S.add('cone', 0x3a2a2a, [0.85, 1.45, -0.3], [0.42, 0.22, 0.42]);
    a.S.glow('box', MAG, 1.7, [0.2, 0.55, 0.45], [0.7, 0.18, 0.03]);
    tree(a.S, 1.35, 0.5, 0.7, 0);

    // nah rechts: Hochhaus-Stumpf mit blinkender Antenne
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    hochhaus(b.S, 0.2, -0.2, 1.1, 2.2, 0.9, BETON);
    b.S.add('cyl', STAHL, [0.2, 2.7, -0.2], [0.03, 1.0, 0.03]);
    const blink = B.part(b, [0.2, 3.2, -0.2], (S) => { S.glow('sph', ROTL, 2.2, [0, 0, 0], 0.07); });
    b.S.add('box', ton(BETON, 0.8), [-1.15, 0.3, 0.35], [0.5, 0.6, 0.5]);
    b.S.glow('box', CYAN, 1.5, [-1.15, 0.5, 0.61], [0.3, 0.07, 0.02]);
    tree(b.S, 1.3, 0.55, 0.7, 0);

    // Mitte links: Tankstelle mit Auto und Scheinwerfern
    const c = B.isle(...SPOT.ml, 1.9, TOP, SIDE, { bob: 0.18 });
    for (const x of [-0.9, 0.4]) c.S.add('cyl', STAHL, [x, 0.7, -0.4], [0.06, 1.4, 0.06]);
    c.S.add('box', 0x3a3858, [-0.25, 1.45, -0.4], [1.6, 0.1, 0.8]);
    c.S.glow('box', CYAN, 1.6, [-0.25, 1.38, -0.0], [1.5, 0.04, 0.04]);
    c.S.glow('box', GELB, 1.5, [-0.25, 1.52, 0.0], [1.4, 0.03, 0.03]);
    c.S.add('box', 0xb02a6a, [-0.25, 0.22, -0.4], [0.9, 0.2, 0.45]);
    c.S.add('box', 0x5a3a6a, [-0.28, 0.4, -0.4], [0.5, 0.18, 0.4]);
    c.S.glow('sph', 0xfff4c0, 1.8, [0.2, 0.22, -0.28], 0.05);
    c.S.glow('sph', 0xfff4c0, 1.8, [0.2, 0.22, -0.52], 0.05);
    c.S.add('box', 0x2a2a3a, [1.1, 0.35, 0.2], [0.18, 0.7, 0.14]);
    c.S.glow('box', GRUENL, 1.5, [1.1, 0.52, 0.28], [0.1, 0.16, 0.02]);
    // Parkuhr
    c.S.add('cyl', STAHL, [-1.1, 0.28, 0.6], [0.035, 0.56, 0.035]);
    c.S.add('box', 0x3a6a8a, [-1.1, 0.62, 0.6], [0.14, 0.2, 0.1]);
    c.S.glow('sph', GELB, 1.5, [-1.1, 0.64, 0.66], 0.035);

    // Mitte rechts: Baustelle mit Kran, Absperrung und Hütchen
    const d = B.isle(...SPOT.mr, 2.0, TOP, SIDE);
    d.S.add('box', 0x6a6a82, [-0.7, 0.45, -0.4], [0.5, 0.9, 0.5]);
    d.S.add('cyl', GELB, [-0.7, 1.3, -0.4], [0.05, 1.7, 0.05]);
    const kran = B.part(d, [-0.7, 2.15, -0.4], (S) => {
      S.add('box', GELB, [0.55, 0, 0], [1.6, 0.07, 0.07]);
      S.add('box', GELB, [-0.4, 0, 0], [0.5, 0.07, 0.07]);
      S.add('box', 0x3a3858, [-0.55, -0.12, 0], [0.22, 0.2, 0.2]);
      S.add('cyl', 0xfff4c0, [1.15, -0.28, 0], [0.012, 0.55, 0.012]);
      S.add('box', ROTL, [1.15, -0.58, 0], [0.12, 0.08, 0.12]);
      S.glow('sph', ROTL, 1.8, [-0.9, 0.1, 0], 0.05);
    });
    for (let i = 0; i < 3; i++) {
      d.S.add('box', 0xfff4f0, [0.3 + i * 0.4, 0.2, 0.55], [0.34, 0.08, 0.04]);
      d.S.add('box', ROTL, [0.3 + i * 0.4, 0.28, 0.55], [0.34, 0.08, 0.04]);
      d.S.add('cyl', STAHL, [0.15 + i * 0.4, 0.12, 0.55], [0.025, 0.24, 0.025]);
    }
    for (const [x, z] of [[1.0, 0.1], [0.8, -0.2], [-0.2, 0.55]]) {
      d.S.add('cone', 0xff7a1a, [x, 0.15, z], [0.12, 0.3, 0.12]);
      d.S.add('disc', 0xfff4f0, [x, 0.17, z], [0.07, 0.02, 0.07]);
    }
    tree(d.S, 1.3, -0.5, 0.8, 0);

    // fern: Wolkenkratzer-Gruppe mit Fensterstreifen und drehendem Neonring
    const f = B.isle(...SPOT.far, 6.0, TOP, SIDE, { sx: 1.25, bob: 0.22 });
    hochhaus(f.S, -1.4, -0.8, 1.5, 4.6, 1.3, 0x3a3858);
    hochhaus(f.S, 0.3, -1.2, 1.7, 7.2, 1.4, 0x4a4560);
    hochhaus(f.S, 2.0, -0.6, 1.4, 5.4, 1.2, 0x2f2b48);
    hochhaus(f.S, -3.0, 0.2, 1.2, 3.0, 1.0, BETON);
    hochhaus(f.S, 3.6, 0.2, 1.2, 3.4, 1.0, BETON);
    f.S.add('cyl', STAHL, [0.3, 8.0, -1.2], [0.04, 1.6, 0.04]);
    f.S.glow('sph', ROTL, 2.0, [0.3, 8.8, -1.2], 0.1);
    f.S.glow('box', MAG, 1.8, [0.3, 6.2, -0.48], [1.2, 0.25, 0.03]);
    f.S.glow('box', CYAN, 1.8, [-1.4, 4.0, -0.14], [1.0, 0.18, 0.03]);
    const ring = B.part(f, [0.3, 7.6, -1.2], (S) => {
      S.add('torus', MAG, [0, 0, 0], [1.3, 1.3, 0.12], [Math.PI / 2, 0, 0], 1);
      S.glow('torus', MAG, 2.0, [0, 0, 0], [1.3, 1.3, 0.12], [Math.PI / 2, 0, 0]);
    });
    tree(f.S, -4.6, 0.8, 1.8, 0);
    tree(f.S, 4.8, 0.9, 1.7, 0);

    // vorn unten: Hydrant und Poller
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    g1.S.add('cyl', ROTL, [0, 0.16, 0], [0.1, 0.32, 0.1]);
    g1.S.add('sph', ROTL, [0, 0.34, 0], 0.1);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    for (const x of [-0.15, 0.15]) {
      g2.S.add('cyl', STAHL, [x, 0.14, 0], [0.07, 0.28, 0.07]);
      g2.S.glow('disc', GELB, 1.5, [x, 0.29, 0], [0.07, 0.015, 0.07]);
    }

    // Neon-Funken zwischen den Inseln
    const lo = [1e9, 1e9, 1e9];
    const hi = [-1e9, -1e9, -1e9];
    for (const it of B.isles) {
      for (const k of [0, 1, 2]) {
        const v = [it.base.x, it.base.y, it.base.z][k];
        lo[k] = Math.min(lo[k], v);
        hi[k] = Math.max(hi[k], v);
      }
    }
    const NC = 30;
    const cf = [];
    const cc = [MAG, CYAN, GELB].map((x) => hdrCol(x, 1.6));
    const rr = rng(91);
    for (let i = 0; i < NC; i++) cf.push({ x: lo[0] - 4 + rr() * (hi[0] - lo[0] + 8), y: (lo[1] + hi[1]) / 2 + 1 + rr() * 6, z: -6 - rr() * 30, ph: rr() * 6, sp: 0.3 + rr() * 0.5, c: cc[i % cc.length] });
    B.motes(NC, 0.22, (i, t, dt, pos, col, boost) => {
      const p = cf[i];
      pos[i * 3] = p.x + Math.sin(t * 0.6 + p.ph * 3) * 0.7;
      pos[i * 3 + 1] = p.y + Math.sin(t * p.sp + p.ph) * 1.2;
      pos[i * 3 + 2] = p.z;
      const f0 = 0.35 + 0.65 * Math.abs(Math.sin(t * p.sp * 2.4 + p.ph)) + boost * 0.4;
      col[i * 3] = p.c[0] * f0; col[i * 3 + 1] = p.c[1] * f0; col[i * 3 + 2] = p.c[2] * f0;
    });

    B.ticks.push((t, dt, env, boost) => {
      const sp = 1 + boost * 3;
      kran.rotation.y = Math.sin(t * 0.35 * sp) * 1.1;
      ring.rotation.y = t * 0.8 * sp;
      ring.rotation.z = Math.sin(t * 0.6) * 0.12;
      blink.visible = Math.sin(t * 3.2) > -0.2;
      B.glowMat.color.setScalar(0.9 + 0.12 * Math.sin(t * 5.1) * Math.sin(t * 1.3) + 0.2 + boost * 0.3);
    });
  },

  // ---------------------------------------------------------------- Pflanzen und Felsen
  arten: {
    baeume: [['neonstadt-laterne', 4], ['neonstadt-hologramm', 3], ['neonstadt-mast', 2]],
    pracht: ['neonstadt-prachtschild'],
    pflanzen: [['neonstadt-schildpflanze', 3], ['neonstadt-kegel', 3], ['neonstadt-poller', 2], ['gras', 1]],
    wasser: [],
    felsen: [['neonstadt-container', 4], ['kiesel', 2], ['kristall', 1.5]],
  },
  natur(kit) {
    const { plan, kiste, prisma, okta, rohr, band, kugel, v3, LAGE } = kit;
    const NEON = [MAG, CYAN, GELB];

    // Straßenlaterne mit hellem Kopf
    plan('neonstadt-laterne', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const c = NEON[o.variante % 3];
      B.teil(rohr([v3(0, 0, 0), v3(0, 1.4, 0), v3(0.35, 1.9, 0)], [0.05, 0.03], 5, { ringe: 2 }), { c: [0x1a1830, 0x5a5878], lage: LAGE.glatt });
      B.teil(prisma(6, 0.8, 0), { p: [0.4, 1.86, 0], s: [0.14, 0.1, 0.14], c: 0x2a2840, lage: LAGE.glatt });
      B.teil(kugel(1), { p: [0.4, 1.78, 0], s: [0.1, 0.07, 0.1], c: c, glow: 1.6, himmel: 0 });
      if (!B.fern) B.teil(prisma(8, 0, 0), { p: [0.4, 0.02, 0], s: [0.5, 0.01, 0.5], c: c, glow: 0.5, himmel: 0 });
    });

    // Hologramm-Baum: leuchtendes Drahtgeflecht
    plan('neonstadt-hologramm', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const R = B.R;
      const c = o.variante % 2 ? MAG : CYAN;
      B.teil(prisma(6, 0.8, 0), { p: [0, 0, 0], s: [0.1, 0.12, 0.1], c: 0x2a2840, lage: LAGE.glatt });
      B.teil(rohr([v3(0, 0.1, 0), v3(0, 1.3, 0)], [0.02, 0.014], 4), { c, glow: 1.0, himmel: 0 });
      for (let i = 0; i < 4; i++) {
        const r = 0.5 - i * 0.1;
        B.teil(prisma(6, 0, 0), { p: [0, 0.45 + i * 0.32, 0], s: [r, 0.34, r], c, glow: 0.9, himmel: 0, wind: 0.1, phase: B.ph0 });
      }
      if (!B.fern) B.teil(okta(), { p: [0, 1.85, 0], s: [0.08, 0.12, 0.08], c: 0xffffff, glow: 1.6, himmel: 0 });
    });

    // Schildermast mit hängendem Neonschild
    plan('neonstadt-mast', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const c = NEON[(o.variante + 1) % 3];
      B.teil(rohr([v3(0, 0, 0), v3(0, 1.8, 0)], [0.05, 0.035], 4, { ringe: 2 }), { c: [0x1a1830, 0x5a5878], lage: LAGE.glatt });
      B.teil(rohr([v3(0, 1.7, 0), v3(0.5, 1.7, 0)], [0.025, 0.025], 4), { c: 0x5a5878 });
      B.teil(kiste(), { p: [0.5, 1.4, 0], s: [0.6, 0.5, 0.05], c: 0x14102a, lage: LAGE.glatt });
      B.teil(kiste(), { p: [0.5, 1.4, 0.035], s: [0.5, 0.38, 0.02], c: c, glow: 1.5, himmel: 0, wind: 0.3, phase: B.ph0 });
    });

    // Schildpflanze: kleiner Pfeil-Aufsteller
    plan('neonstadt-schildpflanze', { art: 'pflanze', varianten: 3 }, (B, F, o) => {
      const c = NEON[o.variante % 3];
      B.teil(rohr([v3(0, 0, 0), v3(0.02, 0.4, 0)], [0.02, 0.016], 4), { c: 0x5a5878 });
      B.teil(prisma(4, 0, 0), { p: [0.02, 0.45, 0], r: [0, 0.78, 0], s: [0.22, 0.2, 0.22], c: c, glow: 1.1, himmel: 0, wind: 0.4, phase: B.ph0 });
    });

    // Verkehrshütchen
    plan('neonstadt-kegel', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      B.teil(kiste(), { p: [0, 0.015, 0], s: [0.26, 0.03, 0.26], c: 0x2a2840, lage: LAGE.glatt });
      B.teil(prisma(8, 0, 0), { p: [0, 0.03, 0], s: [0.1, 0.34, 0.1], c: [0xd05a10, 0xff7a1a], lage: LAGE.glatt });
      B.teil(prisma(8, 1, 0), { p: [0, 0.17, 0], s: [0.062, 0.05, 0.062], c: 0xfff4f0, lage: LAGE.glatt, glow: 0.4, himmel: 0 });
    });

    // Poller mit leuchtendem Ring
    plan('neonstadt-poller', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      B.teil(prisma(8, 1, 0), { p: [0, 0, 0], s: [0.09, 0.4, 0.09], c: [0x2a2840, 0x5a5878], lage: LAGE.glatt });
      B.teil(prisma(8, 1, 0), { p: [0, 0.32, 0], s: [0.095, 0.05, 0.095], c: o.variante ? MAG : GELB, glow: 1.4, himmel: 0 });
    });

    // Container
    plan('neonstadt-container', { art: 'fels', varianten: 3 }, (B, F, o) => {
      const cols = [0x5a2a6a, 0x1a5a7a, 0x7a3a2a];
      const c = cols[o.variante % 3];
      B.teil(kiste(), { p: [0, 0.22, 0], s: [0.9, 0.44, 0.4], c: [ton(c, 0.7), c], lage: LAGE.glatt, himmel: 0.2 });
      if (!B.fern) for (let i = 0; i < 6; i++) B.teil(kiste(), { p: [-0.36 + i * 0.145, 0.22, 0.205], s: [0.02, 0.4, 0.01], c: ton(c, 0.55), lage: LAGE.glatt });
      if (o.variante === 2) B.teil(kiste(), { p: [0.15, 0.6, 0.0], s: [0.5, 0.32, 0.35], c: [ton(0x1a5a7a, 0.7), 0x1a5a7a], lage: LAGE.glatt, r: [0, 0.3, 0] });
      if (!B.fern) B.teil(kiste(), { p: [0, 0.3, 0.215], s: [0.4, 0.06, 0.01], c: NEON[o.variante % 3], glow: 1.0, himmel: 0 });
    });

    // Prachtschild: hoher Leuchtturm aus Reklamen
    plan('neonstadt-prachtschild', { art: 'pracht', varianten: 1 }, (B, F, o) => {
      B.teil(kiste(), { p: [0, 1.4, 0], s: [0.9, 2.8, 0.7], c: [0x1a1830, 0x3a3858], lage: LAGE.glatt });
      const reihen = [[0.6, MAG], [1.2, CYAN], [1.8, GELB], [2.4, MAG]];
      for (const [y, c] of reihen) B.teil(kiste(), { p: [0, y, 0.37], s: [0.7, 0.3, 0.03], c, glow: 1.5, himmel: 0 });
      B.teil(rohr([v3(0, 2.8, 0), v3(0, 3.8, 0)], [0.04, 0.03], 4, { ringe: 2 }), { c: 0x5a5878 });
      B.teil(kugel(1), { p: [0, 3.85, 0], s: 0.1, c: ROTL, glow: 1.8, himmel: 0 });
      B.teil(band([v3(-0.45, 2.9, 0.38), v3(0, 3.1, 0.4), v3(0.45, 2.9, 0.38)], () => 0.1, { ringe: 3, seite: v3(0, 0, 1) }), { c: CYAN, glow: 1.4, himmel: 0, lage: LAGE.stoff, fest: false });
    });
  },

  // ---------------------------------------------------------------- Ferne: Skyline bei Nacht
  ferne(N, A, kit) {
    const { C, rng } = kit;
    const r = rng(93);
    const col = (hex) => C(hex);
    const fensterCols = [GELB, CYAN, MAG, 0xfff4c0];
    // Skyline-Lage: Hochhäuser als Rechtecke mit Fenster-Tupfern
    const skyline = (d, y0, dunst, farbe, dicht, hoeh, glut) => {
      let x = -380;
      while (x < 1500) {
        const w = 50 + r() * 70;
        const h = hoeh[0] + r() * (hoeh[1] - hoeh[0]);
        N.eck(d, [[x, y0], [x + w, y0], [x + w, y0 - h], [x, y0 - h]], { oben: col(farbe), unten: col(ton(farbe, 0.6)), dunst });
        if (r() < 0.3) N.eck(d, [[x + w * 0.45, y0 - h], [x + w * 0.55, y0 - h], [x + w * 0.5, y0 - h - 30 - r() * 30]], { oben: col(farbe), dunst });
        const n = Math.floor(w * h * dicht);
        for (let i = 0; i < n; i++) {
          A.tupfer(d, x + 6 + r() * (w - 12), y0 - 10 - r() * (h - 14), 2.4, 2.4, col(fensterCols[Math.floor(r() * 4)]), { a: glut, glow: 1, nacht: 1 });
        }
        x += w + 4 + r() * 14;
      }
    };
    N.kamm(190, (x) => 520 - 8 * Math.sin(x / 190), { oben: col(0x4a2a7a), unten: col(0x3a1a6a), dunst: 0.8, a: 0.9, tief: 260 });
    skyline(180, 500, 0.74, 0x3a2160, 0.00018, [120, 300], 0.5);
    skyline(138, 620, 0.55, 0x241448, 0.00022, [100, 260], 0.7);
    skyline(104, 720, 0.34, 0x120a2c, 0.00026, [80, 200], 0.9);
    // große Neon-Reklamen auf der mittleren Lage
    for (const [x, y, w, h, c] of [[160, 480, 90, 22, MAG], [720, 520, 80, 20, CYAN], [1060, 470, 70, 18, GELB]]) {
      A.eck(136, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], { oben: col(c), a: 0.8, glow: 1, nacht: 1, dunst: 0.4 });
    }
    // Dunst auf Straßenhöhe
    N.kamm(96, () => 760, { oben: col(0x5a2a7a), unten: col(0x1a0a3a), dunst: 0.5, a: 0.35, tief: 200 });
  },

  // ---------------------------------------------------------------- Weltkarte
  karte: {
    look: { tile: [ASPH, 0x1c1628], glow: MAG, css: '#ff6ae0' },
    // Rezept: [Form, leuchtet, Farbe, Helligkeit, x, y, z, sx, sy, sz]
    features: [
      [['cyl', 0, 0x3a3858, 1, 0, 0.3, 0, 0.04, 0.6, 0.04], ['sph', 1, GELB, 1.6, 0, 0.62, 0, 0.1, 0.07, 0.1]],
      [['cyl', 0, 0x3a3858, 1, 0, 0.3, 0, 0.04, 0.6, 0.04], ['box', 0, 0x14102a, 1, 0, 0.5, 0, 0.14, 0.34, 0.1], ['sph', 1, ROTL, 1.6, 0, 0.6, 0.06, 0.04, 0.04, 0.04], ['sph', 1, GRUENL, 1.6, 0, 0.42, 0.06, 0.04, 0.04, 0.04]],
      [['box', 0, 0x14102a, 1, 0, 0.2, 0, 0.5, 0.4, 0.06], ['box', 1, MAG, 1.7, 0, 0.2, 0.04, 0.4, 0.28, 0.02]],
      [['cyl', 1, CYAN, 1.2, 0, 0.012, 0, 0.3, 0.02, 0.2], ['cyl', 1, MAG, 1.2, 0.15, 0.014, 0.05, 0.1, 0.02, 0.07]],
      [['cone', 0, 0xff7a1a, 1, 0, 0.17, 0, 0.14, 0.34, 0.14], ['cyl', 0, 0xfff4f0, 1, 0, 0.2, 0, 0.09, 0.05, 0.09]],
    ],
  },

  // ---------------------------------------------------------------- Bosse (Reihenfolge wie daten.bosse)
  bosse: [
    // 0 Rotphase-Rolf: eine Ampel mit Gesicht; wird bei Wut grün (und schneller)
    (rig, kit) => {
      const { GEO, add, group, lerp } = kit;
      const { body, M } = rig;
      const gehaeuse = M(0x2a2a38, { roughness: 0.5 });
      const stahl = M(STAHL, { roughness: 0.4, metalness: 0.4 });
      const hood = M(0x14142a);
      const rot = rig.glowM ? rig.glowM(ROTL) : M(ROTL, { roughness: 0.3 });
      const gruen = rig.glowM ? rig.glowM(GRUENL) : M(GRUENL, { roughness: 0.3 });
      const gelb = M(GELB, { roughness: 0.4 });
      add(body, GEO.cyl, stahl, [0, 0.6, 0], [0.22, 1.2, 0.22]);
      add(body, GEO.box, M(0xfff4f0), [0, 0.25, 0.0], [0.26, 0.5, 0.24]);
      const kopf = group(body, [0, 1.8, 0]);
      add(kopf, GEO.box, gehaeuse, [0, 0, 0], [1.2, 2.2, 0.8]);
      add(kopf, GEO.box, M(0x6a6a82), [0, 0, -0.4], [1.0, 2.0, 0.06]);
      // Lampen: oben rot, Mitte gelb, unten grün; das Gesicht steckt in den Lampen
      const rotL = add(kopf, GEO.sph, rot, [0, 0.7, 0.35], [0.38, 0.38, 0.2]);
      const gelbL = add(kopf, GEO.sph, gelb, [0, 0, 0.35], [0.34, 0.34, 0.18]);
      const gruenL = add(kopf, GEO.sph, M(0x0a4a1a), [0, -0.7, 0.35], [0.34, 0.34, 0.18]);
      gruenL.visible = true;
      const gruenAn = add(kopf, GEO.sph, gruen, [0, -0.7, 0.36], [0.34, 0.34, 0.2]);
      gruenAn.visible = false;
      for (const s of [-1, 1]) {
        add(kopf, GEO.box, hood, [s * 0.18, 0.7, 0.5], [0.34, 0.2, 0.12], [0.35, 0, 0]);
        rig.eye(kopf, [s * 0.18, 0.7, 0.44], 0.1, 0xfff4c0);
        add(kopf, GEO.box, hood, [0, 0.0, 0.5], [0.4, 0.12, 0.1]);
      }
      add(kopf, GEO.box, M(0x14040a), [0, -0.45, 0.42], [0.5, 0.08, 0.06]);
      // Fußgänger-Taster = Schwachpunkt
      const taster = add(body, GEO.box, rig.weakM(0xffe14a), [0.3, 0.9, 0.0], [0.12, 0.16, 0.1]);
      rig.weakParts.push(taster);
      rig.weakSpot(body, [0.3, 0.9, 0.12], [0, 0, 1], 0.26);
      rig.plaster(kopf, [-0.45, 0.2, 0.42], [0, 0, 1], 0.3, 0.4, 0.5, true);
      rig.crack(kopf, [0.4, -0.5, 0.42], [0, 0, 1], 0.2, 0.5, 0.45);
      rig.addStars(kopf, [0, 1.4, 0], 0.5);
      rig.custom = (s) => {
        const wut = s.rageK > 0.35;
        rotL.visible = !wut;
        gruenAn.visible = wut;
        kopf.rotation.z = Math.sin(s.ph * 2) * 0.05 + (wut ? Math.sin(s.t * 30) * 0.02 : 0);
        kopf.position.y = 1.8 + Math.sin(s.ph * 4) * 0.03;
        taster.scale.set(1, 1, 1 + 0.6 * s.pulse * s.weakK);
        const hup = wut ? 1.2 : 1;
        gelbL.scale.set(0.34 * hup, 0.34 * hup, 0.18);
      };
    },

    // 1 Stau-Stefan: drei Autos hintereinander, vorn hupend
    (rig, kit) => {
      const { GEO, add, group } = kit;
      const { body, M } = rig;
      const cols = [MAG, 0x3a6aff, GELB];
      const dunkel = M(0x14142a, { roughness: 0.4 });
      const glas = M(0x9fd8ff, { roughness: 0.15 });
      const autos = [];
      const mk = (z, s, c, x = 0) => {
        const a = group(body, [x, 0, z]);
        const m = M(c, { roughness: 0.35, metalness: 0.2 });
        add(a, GEO.box, m, [0, 0.6, 0], [1.8 * s, 0.6 * s, 2.0 * s]);
        add(a, GEO.box, m, [0, 1.1 * s, -0.1], [1.5 * s, 0.5 * s, 1.1 * s]);
        add(a, GEO.box, glas, [0, 1.12 * s, 0.46 * s], [1.4 * s, 0.34 * s, 0.04]);
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(a, GEO.cyl, dunkel, [sx * 0.9 * s, 0.28, sz * 0.7 * s], [0.28, 0.2, 0.28], [0, 0, Math.PI / 2]);
        for (const sx of [-1, 1]) add(a, rig.glowM ? GEO.sph : GEO.sph, rig.glowM ? rig.glowM(0xfff4c0) : M(0xfff4c0), [sx * 0.55 * s, 0.62, 1.02 * s], [0.14, 0.14, 0.08]);
        autos.push(a);
        return a;
      };
      const lead = mk(0.9, 1.0, cols[0]);
      mk(-1.6, 0.9, cols[1], -1.35);
      mk(-2.4, 0.9, cols[2], 1.35);
      body.position.z = 0.0;
      // Gesicht des ersten Autos: Scheinwerfer sind die Augen
      for (const s of [-1, 1]) rig.eye(lead, [s * 0.55, 0.62, 1.03], 0.18, 0xffffff);
      add(lead, GEO.box, M(0x14040a), [0, 0.42, 1.03], [0.9, 0.12, 0.05]);
      for (const s of [-1, 1]) add(lead, GEO.box, dunkel, [s * 0.55, 0.88, 1.04], [0.4, 0.08, 0.06], [0, 0, s * 0.3]);
      // Hupe auf dem Dach = Schwachpunkt
      const hupe = add(lead, GEO.cone, rig.weakM(0xffe14a), [0, 1.62, -0.1], [0.28, 0.3, 0.28]);
      rig.weakParts.push(hupe);
      rig.weakSpot(lead, [0, 1.75, -0.1], [0, 1, 0.3], 0.3);
      const wellen = [];
      const wm = rig.fx(0xffe14a, 0.5, 0.1);
      for (let i = 0; i < 3; i++) wellen.push(add(lead, GEO.torus, wm.m, [0, 1.65, -0.1], [0.3, 0.3, 0.3], [Math.PI / 2, 0, 0]));
      wellen.forEach((m) => (m.castShadow = false));
      rig.plaster(lead, [0.6, 0.9, 0.9], [0, 0, 1], 0.3, 0.4, 0.5, true);
      rig.crack(lead, [-0.9, 0.7, 0.2], [-1, 0, 0], 0.3, 0.5, 0.4);
      rig.addStars(lead, [0, 2.3, 0], 0.5);
      rig.custom = (s) => {
        const ruck = Math.abs(Math.sin(s.ph * 3)) * 0.05 * (1 + s.rageK);
        autos.forEach((a, i) => { a.position.y = Math.sin(s.ph * 5 + i * 1.7) * 0.03; a.rotation.z = Math.sin(s.ph * 2 + i) * 0.015; });
        lead.scale.setScalar(1 + ruck);
        wellen.forEach((w, i) => {
          const u = (s.t * (1.4 + s.rageK) + i / 3) % 1;
          w.scale.setScalar(0.3 + u * 1.1);
          w.visible = s.weakK > 0.1 || s.rageK > 0.3;
        });
      };
    },

    // 2 Parkuhr-Petra: Parkuhr mit Zifferblatt, Strafzettel flattert
    (rig, kit) => {
      const { GEO, add, group, lerp } = kit;
      const { body, M } = rig;
      const stahl = M(STAHL, { roughness: 0.4, metalness: 0.4 });
      const blau = M(0x2a5a9a, { roughness: 0.4 });
      const dunkel = M(0x14142a);
      const glas = M(0xcfeaff, { roughness: 0.15 });
      add(body, GEO.cyl, stahl, [0, 0.8, 0], [0.18, 1.6, 0.18]);
      add(body, GEO.cyl, dunkel, [0, 0.05, 0], [0.5, 0.1, 0.5]);
      const kopf = group(body, [0, 2.2, 0]);
      add(kopf, GEO.box, blau, [0, 0, 0], [1.2, 1.5, 0.7]);
      add(kopf, GEO.half, blau, [0, 0.75, 0], [0.6, 0.35, 0.35]);
      add(kopf, GEO.cyl, glas, [0, 0.25, 0.36], [0.46, 0.04, 0.46], [Math.PI / 2, 0, 0]);
      add(kopf, GEO.box, dunkel, [0, 0.25, 0.4], [0.04, 0.34, 0.02]);
      const zeiger = group(kopf, [0, 0.25, 0.41]);
      add(zeiger, GEO.box, M(ROTL), [0.12, 0, 0], [0.26, 0.04, 0.02]);
      for (const s of [-1, 1]) rig.eye(kopf, [s * 0.22, 0.28, 0.4], 0.13, 0xfff4c0);
      add(kopf, GEO.box, M(0x14040a), [0, -0.1, 0.38], [0.5, 0.07, 0.04]);
      add(kopf, GEO.box, M(0x9fd8ff), [0, -0.5, 0.36], [0.7, 0.3, 0.04]);
      add(kopf, GEO.box, dunkel, [0, -0.5, 0.39], [0.5, 0.05, 0.02]);
      // Münzschlitz = Schwachpunkt
      const schlitz = add(kopf, GEO.box, rig.weakM(0xffe14a), [0.42, 0.05, 0.37], [0.16, 0.36, 0.05]);
      rig.weakParts.push(schlitz);
      rig.weakSpot(kopf, [0.42, 0.05, 0.42], [0, 0, 1], 0.28);
      // Strafzettel am Spiegel
      const zettel = group(body, [-0.65, 2.55, 0.1]);
      add(zettel, GEO.box, M(0xfff4c0), [-0.2, 0, 0], [0.42, 0.28, 0.02]);
      add(zettel, GEO.box, M(ROTL), [-0.2, 0.08, 0.015], [0.34, 0.05, 0.01]);
      rig.plaster(kopf, [-0.45, 0.5, 0.36], [0, 0, 1], 0.3, 0.4, 0.5, true);
      rig.crack(kopf, [0.4, -0.45, 0.36], [0, 0, 1], 0.2, 0.5, 0.45);
      rig.addStars(kopf, [0, 1.2, 0], 0.5);
      rig.custom = (s) => {
        zeiger.rotation.z = -s.t * (1.0 + s.rageK * 3);
        kopf.rotation.z = Math.sin(s.ph * 2.2) * 0.05;
        zettel.rotation.y = Math.sin(s.t * 6) * 0.5;
        zettel.rotation.z = Math.sin(s.t * 4) * 0.2;
        schlitz.scale.set(1, 1 + 0.4 * s.pulse * s.weakK, 1);
      };
    },

    // 3 Die Dauerbaustelle: Bagger mit Warnband, Warnleuchte als Schwachpunkt
    (rig, kit) => {
      const { GEO, add, group, damp } = kit;
      const { body, M } = rig;
      const gelb = M(0xffc21a, { roughness: 0.45 });
      const gelbD = M(0xc08a0a, { roughness: 0.5 });
      const dunkel = M(0x2a2a38, { roughness: 0.6 });
      const glas = M(0x9fd8ff, { roughness: 0.15 });
      const weiss = M(0xfff4f0);
      const rotM = M(ROTL, { roughness: 0.4 });
      add(body, GEO.box, dunkel, [0, 0.3, 0], [2.4, 0.6, 3.0]);
      for (const s of [-1, 1]) add(body, GEO.cyl, dunkel, [s * 1.2, 0.35, 0], [0.4, 0.3, 0.4], [0, 0, Math.PI / 2]);
      const turm = group(body, [0, 0.7, 0]);
      add(turm, GEO.box, gelb, [0, 0.5, -0.2], [2.0, 1.0, 2.2]);
      add(turm, GEO.box, gelbD, [0, 1.02, -0.5], [1.8, 0.1, 1.5]);
      add(turm, GEO.box, glas, [0, 0.9, 0.9], [1.2, 0.7, 0.04]);
      for (const s of [-1, 1]) rig.eye(turm, [s * 0.35, 0.95, 0.94], 0.16, 0xfff4c0);
      add(turm, GEO.box, M(0x14040a), [0, 0.5, 0.92], [0.9, 0.12, 0.05]);
      // Warnband quer
      for (let i = 0; i < 6; i++) add(turm, GEO.box, i % 2 ? rotM : weiss, [-0.9 + i * 0.36, 0.2, 0.92], [0.18, 0.2, 0.04], [0, 0, 0.5]);
      // Gegengewicht
      add(turm, GEO.box, dunkel, [0, 0.5, -1.45], [1.6, 0.8, 0.5]);
      // Arm mit Schaufel
      const arm = group(turm, [0.9, 0.9, 0.5]);
      add(arm, GEO.box, gelb, [0.1, 0.8, 0.5], [0.22, 0.22, 1.6], [-0.6, 0, 0]);
      const unterarm = group(arm, [0.1, 1.45, 1.2]);
      add(unterarm, GEO.box, gelbD, [0, -0.5, 0.3], [0.18, 0.18, 1.2], [0.9, 0, 0]);
      const schaufel = group(unterarm, [0, -0.95, 0.75]);
      add(schaufel, GEO.box, dunkel, [0, -0.2, 0.1], [0.7, 0.5, 0.2]);
      for (const x of [-0.25, 0, 0.25]) add(schaufel, GEO.cone, dunkel, [x, -0.5, 0.1], [0.1, 0.22, 0.1], [Math.PI, 0, 0]);
      // Warnleuchte = Schwachpunkt
      const leuchte = add(turm, GEO.sph, rig.weakM(0xffa21a), [0.5, 1.28, -0.5], [0.22, 0.2, 0.22]);
      rig.weakParts.push(leuchte);
      add(turm, GEO.cyl, dunkel, [0.5, 1.12, -0.5], [0.12, 0.1, 0.12]);
      rig.weakSpot(turm, [0.5, 1.38, -0.5], [0, 1, 0.2], 0.34);
      // Absperrbaken
      for (const s of [-1, 1]) {
        add(body, GEO.cyl, weiss, [s * 1.7, 0.4, 1.0], [0.04, 0.8, 0.04]);
        add(body, GEO.box, rotM, [s * 1.7, 0.7, 1.0], [0.44, 0.14, 0.04]);
        add(body, GEO.box, weiss, [s * 1.7, 0.52, 1.0], [0.44, 0.1, 0.04]);
      }
      rig.plaster(turm, [-0.5, 0.7, 0.93], [0, 0, 1], 0.3, 0.4, 0.5, true);
      rig.crack(turm, [1.01, 0.5, 0.2], [1, 0, 0], 0.4, 0.5, 0.4);
      rig.addStars(turm, [0, 1.8, 0], 0.55);
      let heal = 0;
      rig.custom = (s) => {
        heal = damp(heal, s.healing, 6, s.dt);
        const v = 1 + s.rageK * 1.4;
        arm.rotation.x = Math.sin(s.ph * 1.6 * v) * 0.25 - 0.1;
        unterarm.rotation.x = Math.sin(s.ph * 1.6 * v + 1.3) * 0.5;
        schaufel.rotation.x = Math.sin(s.ph * 2.6 * v) * 0.5;
        turm.rotation.y = Math.sin(s.ph * 0.8) * 0.12;
        const an = 0.7 + 0.3 * Math.sin(s.t * 8) + heal * 0.3;
        leuchte.scale.set(0.22, 0.2, 0.22).multiplyScalar(an + s.weakK * 0.4 * s.pulse);
      };
    },
  ],

  // ---------------------------------------------------------------- Beute (Reihenfolge wie daten.bosse)
  beute: [
    // Rotphase-Rolf
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, STEEL } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Ampel-Stab', 'Warnleuchten-Helm', 'Signal-Weste', 'Grünphasen-Talisman'],
        waffe: () => ({ parts: [
          p(GEO.cyl, STEEL, [0, 0.45, 0], [0.04, 0.9, 0.04]),
          p(GEO.box, 0x14142a, [0, 1.02, 0], [0.22, 0.52, 0.12]),
          p(GEO.sph, ROTL, [0, 1.15, 0.07], 0.05),
          p(GEO.sph, GELB, [0, 1.02, 0.07], 0.05),
          p(GEO.sph, GRUENL, [0, 0.89, 0.07], 0.05),
          p(GEO.torus, null, [0, 0.3, 0], [0.07, 0.07, 0.5], FLAT, 't'),
          p(GEO.sph, null, [0, 1.3, 0], 0.05, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.45, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 1.0, 0], r: 0.36 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, 0xff7a1a, [0, 0, 0], [K, t, K]),
            p(GEO.box, 0xfff4f0, [0, t * 0.55, 1.0], [0.9, 0.12, 0.05]),
            p(GEO.sph, ROTL, [0, t + 0.1, 0], [0.22, 0.14, 0.22]),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0, t + 0.12, 0.05], 0.09, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.35, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), 0xff7a1a),
          ...[0.3, 0.6].map((f) => p(HEM, 0xfff4f0, [0, h * f, 0], [1.06 + (t - 1) * f, 1.06 + (t - 1) * f, 1.3], FLAT)),
          p(GEO.box, 0xfff4f0, [0, h * 0.5, (1 + t) * 0.53], [0.18, h * 0.9, 0.04]),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.7, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, h * 0.2, 1.14], [0.1, 0.12, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, 0x14142a, [0, 0, 0], [0.2, 0.06, 0.2], [Math.PI / 2, 0, 0]),
          p(GEO.cyl, GRUENL, [0, 0, 0.05], [0.14, 0.03, 0.14], [Math.PI / 2, 0, 0]),
          p(GEO.torus, STEEL, [0, 0, 0], [0.22, 0.22, 1.2], [0, 0, 0]),
          p(GEO.sph, null, [0, 0.3, 0], 0.05, [0, 0, 0], 't'),
          p(GEO.sph, null, [0, -0.28, 0], 0.04, [0, 0, 0], 'g'),
        ],
      };
    },
    // Stau-Stefan
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, STEEL } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Hupen-Keule', 'Rückspiegel-Helm', 'Stoßstangen-Panzer', 'Fahrzeugschein-Talisman'],
        waffe: () => ({ parts: [
          p(GEO.cyl, 0x14142a, [0, 0.4, 0], [0.05, 0.8, 0.05]),
          p(GEO.cone, GELB, [0, 1.0, 0], [0.22, 0.42, 0.22]),
          p(GEO.torus, STEEL, [0, 0.8, 0], [0.12, 0.12, 0.5], FLAT),
          p(GEO.sph, 0x14142a, [0, 0.82, 0], 0.07),
          p(GEO.torus, null, [0, 0.25, 0], [0.07, 0.07, 0.5], FLAT, 't'),
          p(GEO.sph, null, [0, 1.25, 0], 0.05, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.4, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 1.0, 0], r: 0.36 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, MAG, [0, 0, 0], [K, t, K]),
            ...[-1, 1].map((s) => p(GEO.box, 0x9fd8ff, [s * 0.95, t * 0.5, 0.2], [0.1, 0.22, 0.28], [0, 0, s * 0.2])),
            p(GEO.box, 0x9fd8ff, [0, t * 0.55, 1.0], [0.8, 0.18, 0.05]),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0, t * 0.8, 0.9], 0.09, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.2, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0.02, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), 0x3a6aff),
          p(GEO.box, STEEL, [0, h * 0.18, (1 + t) * 0.53], [0.9, 0.14, 0.06]),
          ...[-0.5, 0.5].map((x) => p(GEO.sph, 0xfff4c0, [x, h * 0.55, (1 + t) * 0.53], [0.1, 0.1, 0.05])),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.8, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, h * 0.35, 1.14], [0.1, 0.12, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.box, 0xfff4c0, [0, 0, 0], [0.4, 0.3, 0.03]),
          p(GEO.box, 0x3a6aff, [0, 0.1, 0.02], [0.36, 0.06, 0.01]),
          p(GEO.box, 0x14142a, [-0.05, -0.04, 0.02], [0.2, 0.03, 0.01]),
          p(GEO.box, null, [0.12, -0.08, 0.02], [0.1, 0.08, 0.01], [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0.22, 0], 0.04, [0, 0, 0], 'g'),
        ],
      };
    },
    // Parkuhr-Petra
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, STEEL, GOLDC } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Münz-Schleuder', 'Zifferblatt-Kappe', 'Zettel-Mantel', 'Restzeit-Talisman'],
        waffe: () => ({ parts: [
          p(GEO.cyl, 0x2a5a9a, [0, 0.45, 0], [0.06, 0.9, 0.06]),
          p(GEO.cyl, GOLDC, [0, 1.0, 0], [0.2, 0.05, 0.2], [Math.PI / 2, 0, 0]),
          p(GEO.cyl, 0xb08a1a, [0, 1.0, 0.03], [0.14, 0.03, 0.14], [Math.PI / 2, 0, 0]),
          p(GEO.torus, null, [0, 0.3, 0], [0.08, 0.08, 0.5], FLAT, 't'),
          p(GEO.sph, null, [0, 1.25, 0], 0.05, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.4, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 1.0, 0], r: 0.36 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, 0x2a5a9a, [0, 0, 0], [K, t, K]),
            p(GEO.cyl, 0xcfeaff, [0, t * 0.6, 1.0], [0.3, 0.04, 0.3], [Math.PI / 2, 0, 0]),
            p(GEO.box, 0x14142a, [0, t * 0.6, 1.03], [0.03, 0.22, 0.01]),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0.5, t * 0.8, 0.9], 0.09, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.2, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0.02, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), 0x2a5a9a),
          ...[[0.5, 0.3, 0.2], [-0.6, 0.6, -0.3], [0.1, 0.8, 0.5]].map(([a, f, r]) => p(GEO.box, 0xfff4c0, [Math.sin(a) * (1 + (t - 1) * f) * 1.07, h * f, Math.cos(a) * (1 + (t - 1) * f) * 1.07], [0.3, 0.22, 0.03], [0, a, r])),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.5, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [-0.4, h * 0.9, 1.0], [0.08, 0.1, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, 0xcfeaff, [0, 0, 0], [0.24, 0.05, 0.24], [Math.PI / 2, 0, 0]),
          p(GEO.torus, GOLDC, [0, 0, 0], [0.25, 0.25, 1.2], [0, 0, 0]),
          p(GEO.box, 0x14142a, [0, 0.05, 0.04], [0.025, 0.2, 0.01]),
          p(GEO.box, 0xff3a3a, [0.05, 0, 0.04], [0.14, 0.025, 0.01], [0, 0, 0.5]),
          p(GEO.sph, null, [0, 0.32, 0], 0.05, [0, 0, 0], 't'),
        ],
      };
    },
    // Die Dauerbaustelle
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, STEEL, WOOD } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Presslufthammer', 'Bauhelm der Dauerbaustelle', 'Warnband-Panzer', 'Baustellen-Schlüssel'],
        waffe: () => ({ parts: [
          p(GEO.cyl, 0x2a2a38, [0, 0.35, 0], [0.09, 0.7, 0.09]),
          p(GEO.box, 0xffc21a, [0, 0.8, 0], [0.26, 0.3, 0.2]),
          p(GEO.box, 0x2a2a38, [0, 0.98, 0], [0.34, 0.06, 0.06]),
          p(GEO.cone, STEEL, [0, -0.1, 0], [0.04, 0.3, 0.04], [Math.PI, 0, 0]),
          p(GEO.torus, null, [0, 0.55, 0], [0.09, 0.09, 0.5], FLAT, 't'),
          p(GEO.sph, null, [0, 1.15, 0], 0.05, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.3, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 0.9, 0], r: 0.36 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, 0xffc21a, [0, 0, 0], [K, t, K]),
            p(GEO.box, 0xc08a0a, [0, t * 0.9, 0], [0.18, 0.1, 1.9]),
            p(GEO.box, 0xffc21a, [0, 0.05, 1.15], [1.2, 0.06, 0.6]),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, ROTL, [0, t + 0.08, 0], [0.13, 0.1, 0.13]),
            p(GEO.sph, null, [0, t + 0.12, 0.02], 0.08, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.35, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0.04, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), 0x3a3a48),
          ...around(8, (a, i) => p(GEO.box, i % 2 ? ROTL : 0xfff4f0, [Math.sin(a) * 1.08, h * 0.45, Math.cos(a) * 1.08], [0.2, h * 0.22, 0.05], [0, a, 0.5]), 0.2),
          p(HEM, 0xffc21a, [0, h * 0.78, 0], [1.06 + (t - 1) * 0.78, 1.06 + (t - 1) * 0.78, 1.3], FLAT),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.55, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, h * 0.2, 1.14], [0.1, 0.12, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, STEEL, [0, -0.1, 0], [0.04, 0.5, 0.04]),
          p(GEO.torus, STEEL, [0, 0.22, 0], [0.16, 0.16, 1.4], [0, 0, 0]),
          p(GEO.box, STEEL, [0.08, -0.25, 0], [0.18, 0.08, 0.05]),
          p(GEO.box, 0xffc21a, [0, 0.0, 0.03], [0.07, 0.2, 0.05]),
          p(GEO.sph, null, [0, 0.22, 0], 0.06, [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0.5, 0], 0.05, [0, 0, 0], 'g'),
        ],
      };
    },
  ],
};
