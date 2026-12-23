// Welt 8: Klötzchenland, Spielbild. Bauklötze und Spielzeugkiste in Rot, Gelb, Blau und Noppenplatten-Grün.
// Kein Import: alle Werkzeuge kommen als `kit` (Format: notizen/welten-format.md, Abschnitt "optik.js").
const ROT = 0xe8302a;
const GELB = 0xffd22a;
const BLAU = 0x2a6ee8;
const GRUEN = 0x3ab54a;
const STEINE = [ROT, GELB, BLAU, GRUEN];
const HOLZ = 0x9a6a3a;
const PLUESCH = 0xb9783c;

/** Farbe abdunkeln (k < 1) oder aufhellen (k > 1). */
let HEM_GEO = null;
/** Wulst für Bündchen und Kragen (wie HEM in items.js, gehört nicht zum Beute-Kit). */
const hem = (T) => (HEM_GEO ??= new T.TorusGeometry(1, 0.065, 8, 32));
const ton = (hex, k) => {
  const f = (v) => Math.max(0, Math.min(255, Math.round(v * k)));
  return (f((hex >> 16) & 255) << 16) | (f((hex >> 8) & 255) << 8) | f(hex & 255);
};

export default {
  // ---------------------------------------------------------------- Himmel, Dunst, Wetter
  look: {
    sky: {
      day: [0x1f86e0, 0x45b0ee, 0x86d8f6, 0xcff3fb],
      night: [0x050c30, 0x0f2262, 0x1c3d96, 0x2c5cc4],
      dusk: 0xffa83a,
    },
    fog: { day: 0x8ad4f4, night: 0x0d1a52, near: 40, far: 110 },
    sun: { day: [0xfff4d8, 2.3], night: [0xcfe0ff, 2.0] },
    hemi: { day: [0xd2ecff, 0x62c870, 1.12], night: [0x9fb4ff, 0x2a4aa8, 1.1] },
    rim: { day: [0xfff0a0, 0.9], night: [0x9fd0ff, 1.1] },
    cloud: { day: [0xffffff, 0xa6d2ee, 0.2], night: [0x8fa8e8, 0x1a2a70, 0.4], amount: 0.75 },
    tint: [0x3ab54a, 0.22],
    stars: 1.3,
    // rieselnde Konfetti-Plättchen
    weather: { color: 0xffd22a, k: 1.7, size: 0.1, vy: -0.45, vx: 0.18, sway: 0.7, amount: 0.65 },
  },

  // ---------------------------------------------------------------- Farben und Boden
  farben: {
    name: 'Klötzchenland', haupt: 0x3ab54a, akzent: 0xffd22a, schatten: 0x1f6a3a,
    nacht: { haupt: 0x25803a, akzent: 0xffe066, schatten: 0x0c2a5a, rand: 0xffd22a },
    laub: [0x14602a, 0x249a3a, 0x3ab54a, 0x9be070], laub2: [0x1a3a9a, 0x2a6ee8, 0x5a9aff, 0xb0d2ff],
    bluete: [0x9a1a1a, 0xe8302a, 0xff7a5a, 0xffc0a0], weide: [0x1f7a3a, 0x3ab54a, 0x7ad060, 0xc8f080],
    stamm: [0x5a3a1c, 0x9a6a3a, 0xd49a5a], birke: [0xe8e0cc, 0xfff6e0], holz: [0x7a4a22, 0xc08a4a],
    fels: [0x1a3a9a, 0x2a6ee8, 0x7aa8ff], kappe: [0x2e9a3e, 0x6ad060], kappeLage: 'glatt',
    gras: [0x1f8a3a, 0x3ab54a, 0x9be070], blumen: [0xe8302a, 0xffd22a, 0x2a6ee8, 0xfff6e0, 0x3ab54a], blumenGlut: 0,
    frucht: 0xe8302a, glut: 0xffd22a, kristall: [0xe8302a, 0xffb0a0], stoff: [0xe8302a, 0xffd22a, 0x2a6ee8],
    wasser: [0x1a4ab8, 0x6aa8ff], rand: 0xfff0a0, teilchen: [0xffd22a, 0xe8302a, 0x2a6ee8],
  },
  boden: {
    // grüne Bauplatte: dichte Noppen als helle und dunkle Punkte, dazwischen ein paar bunte Steinchen
    basis: 0x35ad47,
    flecken: [[0x5acf62, 0.3, 150, 30, 110], [0x1f8a3a, 0.3, 140, 30, 120], [0x8ae878, 0.18, 50, 30, 90], [0x2a6ee8, 0.1, 14, 24, 60], [0xffd22a, 0.1, 14, 24, 60]],
    halme: null,
    tupfen: [0x6ae070, 0x6ae070, 0x6ae070, 0x279a3c, 0x279a3c, 0xffd22a, 0xe8302a, 0x2a6ee8],
    nTupfen: 700,
  },
  insel: { top: 0x3ab54a, side: 0xe8302a, path: 0xffd22a, water: 0x2a6ee8, gem: 0xffd22a },
  stimmung: [['bluete', 44, [0xffd22a, 0xe8302a, 0x2a6ee8, 0x3ab54a, 0xfff6e0]], ['staub', 18, [0xffffff, 0xcfeaff]]],
  staub: 0xf2ecd8,
  effekte: {
    kristall: 0xffd22a, fels: 0xb02a24, staub: 0xf2ecd8, gischt: 0xffffff,
    falter: [4, [0xffd22a, 0xe8302a, 0x2a6ee8, 0xffffff]], vogel: [3, 0x2a4ab8], licht: [0, 0xfff4c0],
  },

  // ---------------------------------------------------------------- Kulisse: Bauklotz-Inseln
  build(B, kit) {
    const { SPOT, spot, tree, hdrCol, TAU, rng } = kit;
    const R = B.R;
    const TOP = GRUEN;
    const SIDE = ROT;
    /** Baustein mit Noppen (n x m), Unterkante auf y. */
    const stein = (S, x, y, z, w, h, d, c, rot = 0, noppen = true) => {
      S.add('box', c, [x, y + h / 2, z], [w, h, d], [0, rot, 0]);
      if (!noppen) return;
      const nx = Math.max(1, Math.round(w / 0.38));
      const nz = Math.max(1, Math.round(d / 0.38));
      const ca = Math.cos(rot), sa = Math.sin(rot);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
        const lx = (i - (nx - 1) / 2) * (w / nx), lz = (j - (nz - 1) / 2) * (d / nz);
        S.add('cyl', c, [x + lx * ca + lz * sa, y + h + 0.035, z - lx * sa + lz * ca], [0.085, 0.07, 0.085], null, 1.1);
      }
    };
    const fahne = (S, x, z, y0, h) => {
      S.add('cyl', 0xfff6e0, [x, y0 + h / 2, z], [0.025, h, 0.025]);
      S.add('box', ROT, [x + 0.2, y0 + h - 0.12, z], [0.4, 0.22, 0.03]);
    };
    const burg = (S, s, x, z) => {
      S.push([x, 0, z], s);
      stein(S, 0, 0, 0, 1.2, 0.5, 1.2, BLAU, 0, false);
      stein(S, 0, 0.5, 0, 1.0, 0.5, 1.0, GELB, 0.1, false);
      stein(S, 0, 1.0, 0, 0.8, 0.5, 0.8, ROT, -0.1, false);
      for (let i = 0; i < 4; i++) {
        const a = i * (TAU / 4) + Math.PI / 4;
        S.add('box', ROT, [Math.cos(a) * 0.3, 1.64, Math.sin(a) * 0.3], [0.22, 0.2, 0.22]);
      }
      S.add('roof', GELB, [0, 1.85, 0], [0.56, 0.7, 0.56], [0, Math.PI / 4, 0]);
      S.add('box', 0x3a2a20, [0, 0.2, 0.61], [0.3, 0.4, 0.03]);
      S.glow('box', 0xffe066, 1.5, [0, 0.72, 0.51], [0.18, 0.2, 0.03]);
      S.pop();
    };

    // nah links: Holzeisenbahn im Kreis, daneben ein Klotzturm
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    const tr = [0.1, 0.0, 0.25];
    for (const rr of [0.9, 0.76]) a.S.add('torus', HOLZ, [tr[0], 0.04, tr[2]], [rr, rr * 0.8, 1.2], [Math.PI / 2, 0, 0], 0.9);
    for (let i = 0; i < 18; i++) {
      const an = (i / 18) * TAU;
      a.S.add('box', 0x6b4426, [tr[0] + Math.cos(an) * 0.83, 0.03, tr[2] + Math.sin(an) * 0.83 * 0.8], [0.05, 0.03, 0.2], [0, Math.PI / 2 - an, 0]);
    }
    stein(a.S, -1.15, 0, -0.55, 0.6, 0.4, 0.6, ROT);
    stein(a.S, -1.15, 0.4, -0.55, 0.52, 0.4, 0.52, GELB, 0.3);
    stein(a.S, -1.15, 0.8, -0.55, 0.44, 0.4, 0.44, BLAU, -0.2);
    a.S.add('sph', 0xffd22a, [1.2, 0.16, -0.55], [0.17, 0.17, 0.17]);
    tree(a.S, 1.25, -0.2, 0.7, 0);
    const train = B.part(a, [tr[0], 0.04, tr[2]], (S) => {
      S.add('box', ROT, [0, 0.14, 0], [0.34, 0.16, 0.18]);
      S.add('cyl', 0x3a3a48, [0.07, 0.3, 0], [0.05, 0.16, 0.05]);
      S.add('box', GELB, [-0.1, 0.27, 0], [0.14, 0.14, 0.16]);
      S.add('box', BLAU, [-0.5, 0.1, 0], [0.26, 0.12, 0.15]);
      S.add('box', GRUEN, [-0.88, 0.1, 0], [0.26, 0.12, 0.15]);
      S.glow('sph', 0xffe066, 1.7, [0.19, 0.14, 0], 0.045);
    });

    // nah rechts: Spielzeugkiste mit Teddy und Buchstabenwürfeln
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    b.S.add('box', BLAU, [0.1, 0.34, -0.1], [1.3, 0.68, 0.85]);
    b.S.add('box', ton(BLAU, 0.75), [0.1, 0.5, -0.1], [1.32, 0.06, 0.87]);
    b.S.add('box', GELB, [0.1, 0.1, 0.33], [1.34, 0.12, 0.05]);
    b.S.add('box', GELB, [0.1, 0.62, 0.33], [1.34, 0.12, 0.05]);
    b.S.add('box', ton(BLAU, 0.9), [0.1, 0.9, -0.62], [1.3, 0.08, 0.5], [-1.0, 0, 0]);
    b.S.add('sph', PLUESCH, [0.0, 0.88, -0.05], [0.22, 0.22, 0.22]);
    b.S.add('sph', PLUESCH, [-0.14, 1.04, -0.05], 0.08);
    b.S.add('sph', PLUESCH, [0.14, 1.04, -0.05], 0.08);
    b.S.add('sph', 0xf2d2a0, [0.0, 0.84, 0.13], [0.1, 0.08, 0.07]);
    b.S.add('sph', 0x1a1a22, [0.0, 0.87, 0.19], 0.025);
    for (const [x, z, c, r] of [[-1.15, 0.45, ROT, 0.4], [-0.78, 0.7, GELB, -0.3], [1.25, 0.5, GRUEN, 0.2]]) {
      b.S.add('box', c, [x, 0.17, z], [0.34, 0.34, 0.34], [0, r, 0]);
      b.S.add('box', 0xfff6e0, [x, 0.17, z], [0.2, 0.2, 0.355], [0, r, 0]);
    }
    tree(b.S, 1.3, -0.6, 0.8, 0);

    // Mitte links: kleine Burg aus Klötzen mit Fahne und Kreisel
    const c = B.isle(...SPOT.ml, 1.9, TOP, SIDE, { bob: 0.18 });
    burg(c.S, 0.95, -0.2, -0.1);
    fahne(c.S, -0.2, -0.1, 2.0, 0.8);
    stein(c.S, 1.0, 0, 0.3, 0.7, 0.3, 0.45, GELB, 0.2);
    stein(c.S, 1.05, 0.3, 0.3, 0.45, 0.3, 0.45, ROT, -0.2);
    const top = B.part(c, [-1.1, 0.0, 0.7], (S) => {
      S.add('cone', ROT, [0, 0.25, 0], [0.22, 0.36, 0.22], [Math.PI, 0, 0]);
      S.add('disc', GELB, [0, 0.4, 0], [0.3, 0.05, 0.3]);
      S.add('cyl', HOLZ, [0, 0.58, 0], [0.025, 0.28, 0.025]);
      S.add('box', BLAU, [0, 0.42, 0], [0.34, 0.025, 0.06]);
    });

    // Mitte rechts: Regenbogenbogen aus Klötzen und Zahnrad
    const d = B.isle(...SPOT.mr, 2.0, TOP, SIDE);
    const bunt = [ROT, 0xff8a2a, GELB, GRUEN, BLAU, 0x7a4ae0];
    for (let i = 0; i < 9; i++) {
      const an = Math.PI * (i / 8);
      d.S.add('box', bunt[i % bunt.length], [-0.1 + Math.cos(an) * 0.95, 0.2 + Math.sin(an) * 1.0, -0.2], [0.34, 0.34, 0.4], [0, 0, an + Math.PI / 2]);
    }
    stein(d.S, 1.2, 0, 0.4, 0.5, 0.3, 0.5, BLAU, 0.4);
    d.S.add('sph', ROT, [-1.1, 0.2, 0.5], 0.2);
    tree(d.S, -1.05, -0.7, 0.9, 0);

    // fern: die große Klotzburg mit vier Türmen, Tor und drehendem Zahnrad
    const f = B.isle(...SPOT.far, 6.0, TOP, SIDE, { sx: 1.25, bob: 0.22 });
    f.S.push([0, 0, -0.8], 1);
    stein(f.S, 0, 0, 0, 3.4, 0.9, 2.4, BLAU, 0, false);
    stein(f.S, 0, 0.9, 0, 2.9, 0.7, 2.0, GELB, 0, false);
    for (let i = 0; i < 9; i++) f.S.add('box', GELB, [-1.3 + i * 0.325, 1.7, 0.95], [0.2, 0.2, 0.2]);
    for (const [x, z, col] of [[-1.9, -1.0, ROT], [1.9, -1.0, ROT], [-1.9, 1.0, ROT], [1.9, 1.0, ROT]]) {
      f.S.add('cyl', col, [x, 1.4, z], [0.42, 2.8, 0.42]);
      f.S.add('cone', GELB, [x, 3.15, z], [0.55, 0.7, 0.55]);
      f.S.add('box', 0x3a2a20, [x, 1.9, z + 0.42], [0.14, 0.34, 0.03]);
    }
    f.S.add('box', ROT, [0, 2.15, -0.2], [1.5, 2.6, 1.3]);
    for (let i = 0; i < 4; i++) f.S.add('box', ROT, [-0.55 + i * 0.37, 3.55, -0.2], [0.24, 0.22, 0.24]);
    f.S.add('roof', GELB, [0, 4.15, -0.2], [1.0, 1.0, 1.0], [0, Math.PI / 4, 0]);
    f.S.add('cyl', 0xfff6e0, [0, 5.3, -0.2], [0.04, 1.4, 0.04]);
    f.S.add('box', BLAU, [0.38, 5.75, -0.2], [0.7, 0.38, 0.04]);
    f.S.add('box', 0x2a1a14, [0, 0.45, 1.22], [0.9, 0.9, 0.06]);
    f.S.add('half', 0x2a1a14, [0, 0.9, 1.22], [0.45, 0.3, 0.05], [Math.PI / 2, 0, 0]);
    for (const x of [-0.5, 0.5]) f.S.glow('box', 0xffe066, 1.5, [x, 2.5, 0.48], [0.22, 0.34, 0.03]);
    f.S.glow('box', 0xffe066, 1.5, [0, 2.9, 0.48], [0.22, 0.34, 0.03]);
    f.S.pop();
    for (const [x, z, c2, r2] of [[-4.6, 1.2, ROT, 0.3], [4.8, 1.4, GRUEN, -0.3]]) {
      stein(f.S, x, 0, z, 1.0, 0.7, 1.0, c2, r2, false);
      stein(f.S, x + 0.1, 0.7, z, 0.8, 0.6, 0.8, GELB, r2 + 0.3, false);
    }
    tree(f.S, -4.2, -0.8, 2.0, 0);
    tree(f.S, 4.4, -0.4, 1.8, 0);
    f.S.add('cyl', HOLZ, [4.4, 1.35, 1.9], [0.09, 2.7, 0.09]);
    const gear = B.part(f, [4.4, 2.7, 1.9], (S) => {
      S.push([0, 0, 0], 1, [Math.PI / 2, 0, 0]);
      S.add('disc', GELB, [0, 0, 0], [0.7, 0.2, 0.7]);
      for (let i = 0; i < 10; i++) {
        const an = (i / 10) * TAU;
        S.add('box', GELB, [Math.cos(an) * 0.78, 0, Math.sin(an) * 0.78], [0.24, 0.2, 0.24], [0, -an, 0]);
      }
      S.add('disc', ROT, [0, 0.11, 0], [0.26, 0.2, 0.26]);
      S.pop();
    });

    // vorn unten: ein Würfel und ein Ball
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    g1.S.add('box', 0xfff6e0, [0, 0.25, 0], [0.5, 0.5, 0.5], [0.1, 0.5, 0.05]);
    for (const [x, y, z] of [[0.0, 0.52, 0.0], [0.14, 0.52, 0.14], [-0.14, 0.52, -0.14]]) g1.S.add('sph', 0x1a1a22, [x, y, z], [0.05, 0.02, 0.05]);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    stein(g2.S, 0, 0, 0, 0.6, 0.3, 0.4, ROT);
    g2.S.add('sph', BLAU, [0.1, 0.5, 0.0], 0.18);

    // Konfetti-Plättchen zwischen den Inseln
    const lo = [1e9, 1e9, 1e9];
    const hi = [-1e9, -1e9, -1e9];
    for (const it of B.isles) {
      for (const k of [0, 1, 2]) {
        const v = [it.base.x, it.base.y, it.base.z][k];
        lo[k] = Math.min(lo[k], v);
        hi[k] = Math.max(hi[k], v);
      }
    }
    const NC = 34;
    const cf = [];
    const cc = [GELB, ROT, BLAU, GRUEN, 0xfff6e0].map((x) => hdrCol(x, 1.5));
    const rr = rng(77);
    for (let i = 0; i < NC; i++) cf.push({ x: lo[0] - 4 + rr() * (hi[0] - lo[0] + 8), y: (lo[1] + hi[1]) / 2 + 2 + rr() * 6, z: -8 - rr() * 30, ph: rr() * 6, sp: 0.25 + rr() * 0.35, c: cc[i % cc.length] });
    B.motes(NC, 0.3, (i, t, dt, pos, col, boost) => {
      const p = cf[i];
      const u = (p.ph + t * p.sp * 0.2) % 1;
      pos[i * 3] = p.x + Math.sin(t * 0.7 + p.ph * 3) * 0.6;
      pos[i * 3 + 1] = p.y + 16 * (0.5 - u);
      pos[i * 3 + 2] = p.z;
      const f0 = 0.5 + 0.5 * Math.abs(Math.sin(t * p.sp * 3 + p.ph)) + boost * 0.4;
      col[i * 3] = p.c[0] * f0; col[i * 3 + 1] = p.c[1] * f0; col[i * 3 + 2] = p.c[2] * f0;
    });

    B.ticks.push((t, dt, env, boost) => {
      const sp = 1 + boost * 3;
      const an = t * 0.9 * sp;
      train.position.x = tr[0] + Math.cos(an) * 0.8;
      train.position.z = tr[2] + Math.sin(an) * 0.8 * 0.8;
      train.rotation.y = Math.atan2(-Math.cos(an) * 0.64, -Math.sin(an) * 0.8);
      top.rotation.y = t * 7 * sp;
      top.rotation.z = Math.sin(t * 2.3) * 0.08;
      gear.rotation.z = t * 0.5 * sp;
      B.glowMat.color.setScalar(0.94 + 0.08 * Math.sin(t * 1.4) + (env?.night ?? 0) * 0.25 + boost * 0.3);
    });
  },

  // ---------------------------------------------------------------- Pflanzen und Felsen
  arten: {
    baeume: [['kloetzchenland-klotzturm', 4], ['kloetzchenland-kegelbaum', 3.5], ['kloetzchenland-zylinderbaum', 3]],
    pracht: ['kloetzchenland-prachtturm'],
    pflanzen: [['kloetzchenland-noppenbusch', 4], ['kloetzchenland-zahnrad', 3], ['gras', 2], ['blumen', 1.5]],
    wasser: [],
    felsen: [['kloetzchenland-wuerfelfels', 4], ['kiesel', 2], ['kloetzchenland-bauklotz', 2.5]],
  },
  natur(kit) {
    const { plan, kiste, prisma, okta, dreh, rohr, band, v3, LAGE } = kit;
    const st = STEINE;
    /** Quader (Unterkante y), Farbverlauf leicht dunkel nach unten. */
    const quader = (B, x, y, z, w, h, d, c, rot = 0) => B.teil(kiste(), { p: [x, y + h / 2, z], s: [w, h, d], r: [0, rot, 0], c: [ton(c, 0.78), c], lage: LAGE.glatt, himmel: 0.18 });
    const noppe = (B, x, y, z, r, h, c) => B.teil(prisma(8, 1, 0), { p: [x, y, z], s: [r, h, r], c, lage: LAGE.glatt, himmel: 0.15 });

    plan('kloetzchenland-klotzturm', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const R = B.R;
      const n = 4 + (o.variante % 2);
      let y = 0;
      let w = 0.74 + R() * 0.1;
      for (let i = 0; i < n; i++) {
        const h = 0.34 + R() * 0.1;
        const c = st[(i + o.variante) % 4];
        quader(B, (R() - 0.5) * 0.14, y, (R() - 0.5) * 0.14, w, h, w * (0.9 + R() * 0.2), c, (R() - 0.5) * 0.5);
        if (!B.fern && i < n - 1) for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) noppe(B, sx * w * 0.44, y + h, sz * w * 0.44, 0.05, 0.05, c);
        y += h;
        w *= 0.88;
      }
      B.teil(prisma(4, 0, 0), { p: [0, y, 0], r: [0, 0.78, 0], s: [w * 0.72, 0.5, w * 0.72], c: [0x9a1a14, ROT], lage: LAGE.glatt });
      if (!B.fern) B.teil(okta(), { p: [0, y + 0.58, 0], s: [0.07, 0.1, 0.07], c: GELB, glow: 0.5, himmel: 0 });
    });

    plan('kloetzchenland-kegelbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const R = B.R;
      B.teil(prisma(6, 0.8, 0), { p: [0, 0, 0], s: [0.1, 0.5, 0.1], c: [0x5a3a1c, 0x9a6a3a], lage: LAGE.holz });
      const farben = o.variante % 2 ? [[0x1a3a9a, 0x2a6ee8], [0x2a6ee8, 0x6aa8ff], [0x5a9aff, 0xb0d2ff]] : [[0x14602a, 0x249a3a], [0x249a3a, 0x3ab54a], [0x3ab54a, 0x9be070]];
      for (let i = 0; i < 3; i++) {
        const r = 0.62 - i * 0.17;
        B.teil(prisma(10, 0, 0), { p: [0, 0.38 + i * 0.5, 0], s: [r, 0.72, r], c: farben[i], lage: LAGE.glatt, wind: 0.2, phase: B.ph0, himmel: 0.3 });
        if (!B.fern) for (let k = 0; k < 3; k++) {
          const a = R() * 6.28;
          B.teil(kit.kugel(1), { p: [Math.cos(a) * r * 0.7, 0.5 + i * 0.5, Math.sin(a) * r * 0.7], s: 0.045, c: st[(i + k) % 4], glow: 0.2, himmel: 0 });
        }
      }
      B.teil(okta(), { p: [0, 1.98, 0], s: [0.1, 0.15, 0.1], c: GELB, glow: 0.9, wind: 0.2, phase: B.ph0, himmel: 0 });
    });

    plan('kloetzchenland-zylinderbaum', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const R = B.R;
      B.teil(prisma(6, 0.8, 0), { p: [0, 0, 0], s: [0.09, 0.4, 0.09], c: [0x5a3a1c, 0x9a6a3a], lage: LAGE.holz });
      let y = 0.38;
      for (let i = 0; i < 4; i++) {
        const r = 0.5 - i * 0.075;
        const c = st[(i + o.variante) % 4];
        B.teil(prisma(12, 1, 0), { p: [(R() - 0.5) * 0.04, y, 0], s: [r, 0.28, r], c: [ton(c, 0.75), c], lage: LAGE.glatt, himmel: 0.2 });
        y += 0.28;
      }
      B.teil(kit.kugel(1), { p: [0, y + 0.1, 0], s: 0.16, c: [0xcc2a22, ROT, 0xff8a7a], lage: LAGE.glatt, wind: 0.2, phase: B.ph0 });
    });

    plan('kloetzchenland-noppenbusch', { art: 'pflanze', varianten: 3 }, (B, F, o) => {
      const R = B.R;
      const c = st[(o.variante * 2 + 3) % 4];
      quader(B, 0, 0, 0, 0.56, 0.14, 0.36, ton(GRUEN, 0.8));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        const h = 0.1 + R() * 0.16;
        noppe(B, (i - 1) * 0.17, 0.14, (j - 0.5) * 0.17, 0.065, h, i === 1 && j === 0 ? c : GRUEN);
      }
      if (!B.fern) B.teil(okta(), { p: [0.0, 0.3, 0.0], s: 0.04, c: GELB, glow: 0.3, himmel: 0 });
    });

    plan('kloetzchenland-zahnrad', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      const c = st[o.variante % 3];
      B.teil(rohr([v3(0, 0, 0), v3(0.02, 0.35, 0)], [0.022, 0.018], 4, { ringe: 2 }), { c: 0x2e9a3e, wind: 0.5, phase: B.ph0 });
      B.teil(dreh([[0.001, 0], [0.9, 0], [0.9, 0.16], [0.001, 0.16]], 16, { lappen: [8, 0.2, 0], flach: true }), { p: [0.02, 0.38, 0.0], r: [1.2, 0, 0], s: 0.16, c: [ton(c, 0.8), c], lage: LAGE.glatt, wind: 0.5, phase: B.ph0, himmel: 0.1 });
      B.teil(prisma(8, 1, 0), { p: [0.02, 0.4, 0.045], r: [1.2, 0, 0], s: [0.05, 0.04, 0.05], c: 0xfff6e0, lage: LAGE.glatt, wind: 0.5, phase: B.ph0 });
    });

    plan('kloetzchenland-wuerfelfels', { art: 'fels', varianten: 3 }, (B, F, o) => {
      const R = B.R;
      const W = 0xfff6e0;
      const pip = (x, y, z, ry) => B.teil(okta(), { p: [x, y, z], r: [0, ry, 0], s: [0.04, 0.04, 0.012], c: o.variante === 1 ? ROT : 0x1a1a22, lage: LAGE.glatt, himmel: 0 });
      const wuerfel = (x, z, s, r) => {
        B.push([x, 0, z], 1, [0.14, r, 0.1]);
        B.teil(kiste(), { p: [0, s / 2, 0], s: [s, s, s], c: [0xd8cdb4, W], lage: LAGE.glatt, himmel: 0.2 });
        const f = s * 0.34;
        if (!B.fern) {
          const k = 1 + ((o.variante + Math.floor(R() * 3)) % 3);
          const spots = k === 1 ? [[0, 0]] : k === 2 ? [[-f, -f], [f, f]] : [[-f, -f], [0, 0], [f, f]];
          for (const [a, b] of spots) { pip(a, s / 2 + b, s / 2 + 0.002, 0); pip(a, s + 0.002, b, 0); }
        }
        B.pop();
      };
      wuerfel(0, 0, 0.5, 0.4);
      if (o.variante !== 0) wuerfel(0.55, 0.15, 0.3, -0.5);
    });

    plan('kloetzchenland-bauklotz', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R;
      const c = st[o.variante % 4];
      quader(B, 0, 0, 0, 0.46, 0.22, 0.28, c, R() * 0.6);
      if (!B.fern) for (let i = 0; i < 2; i++) noppe(B, (i - 0.5) * 0.22, 0.22, 0, 0.06, 0.05, c);
      quader(B, 0.3, 0, 0.2, 0.2, 0.2, 0.2, st[(o.variante + 1) % 4], 0.5);
    });

    plan('kloetzchenland-prachtturm', { art: 'pracht', varianten: 1 }, (B, F, o) => {
      const R = B.R;
      let y = 0;
      let w = 1.5;
      const cols = [BLAU, GELB, ROT, GRUEN, BLAU, GELB, ROT];
      for (let i = 0; i < 7; i++) {
        const h = 0.5;
        quader(B, (R() - 0.5) * 0.08, y, (R() - 0.5) * 0.08, w, h, w, cols[i], (R() - 0.5) * 0.3);
        if (!B.fern && i % 2 === 0) for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) noppe(B, sx * w * 0.44, y + h, sz * w * 0.44, 0.08, 0.07, cols[i]);
        y += h;
        w *= 0.93;
      }
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        quader(B, Math.cos(a) * w * 0.4, y, Math.sin(a) * w * 0.4, 0.26, 0.24, 0.26, ROT, -a);
      }
      B.teil(prisma(6, 0, 0), { p: [0, y, 0], s: [w * 0.5, 0.9, w * 0.5], c: [0x9a1a14, GELB], lage: LAGE.glatt });
      B.teil(rohr([v3(0, y + 0.9, 0), v3(0, y + 2.0, 0)], [0.03, 0.025], 4, { ringe: 2 }), { c: 0xfff6e0 });
      B.teil(band([v3(0.02, y + 1.9, 0), v3(0.5, y + 1.86, 0), v3(0.95, y + 1.9, 0)], () => 0.4, { ringe: 3, seite: v3(0, 1, 0) }), { c: ROT, wind: 1.2, phase: B.ph0, lage: LAGE.stoff, fest: false });
      if (!B.fern) {
        B.teil(kiste(), { p: [0, 0.3, w * 0.5 + 0.35], s: [0.45, 0.6, 0.05], c: 0x2a1a14 });
        for (let i = 0; i < 3; i++) B.teil(kiste(), { p: [(i - 1) * 0.28, 2.0 + i * 0.5, 1.1 - i * 0.05], s: [0.16, 0.24, 0.04], c: 0xffe066, glow: 1.5, himmel: 0 });
      }
    });
  },

  // ---------------------------------------------------------------- Ferne: Klotz-Skyline
  ferne(N, A, kit) {
    const { C, rng } = kit;
    const r = rng(81);
    const col = (hex) => C(hex);
    // zwei Lagen: ferne Türme aus Bauklötzen, davor die grüne Bauplatte mit Noppen
    const turm = (d, x, fuss, breit, stufen, dunst, farben) => {
      let y = fuss;
      let w = breit;
      for (let i = 0; i < stufen; i++) {
        const h = 40 + r() * 34;
        const c = col(farben[(i + Math.floor(x / 100)) % farben.length]);
        const ox = (r() - 0.5) * 8;
        N.eck(d, [[x - w / 2 + ox, y], [x + w / 2 + ox, y], [x + w / 2 + ox, y - h], [x - w / 2 + ox, y - h]], { oben: c, unten: C(0x1a2a60), dunst });
        // Noppen
        for (let k = -1; k <= 1; k += 2) N.eck(d, [[x + k * w * 0.26 + ox - 7, y - h], [x + k * w * 0.26 + ox + 7, y - h], [x + k * w * 0.26 + ox + 6, y - h - 7], [x + k * w * 0.26 + ox - 6, y - h - 7]], { oben: c, dunst });
        y -= h;
        w *= 0.9;
      }
      N.eck(d, [[x - w / 2, y], [x + w / 2, y], [x, y - w * 0.8]], { oben: col(0xe8302a), unten: col(0xc8302a), dunst });
    };
    N.kamm(185, (x) => 470 - 10 * Math.sin(x / 210), { oben: col(0x7ac0a0), unten: col(0x7ad0c8), dunst: 0.82, a: 0.9, tief: 260 });
    const pal = [0xe8302a, 0xffd22a, 0x2a6ee8, 0x3ab54a];
    for (const [x, b, s] of [[-250, 110, 5], [60, 150, 7], [330, 100, 4], [640, 140, 6], [930, 120, 5], [1250, 150, 7]]) turm(180, x, 480, b, s, 0.78, pal);
    N.kamm(140, (x) => 590 - 16 * Math.sin(x / 150 + 1), { oben: col(0x4aa860), unten: col(0x4aa880), dunst: 0.62, a: 0.92, tief: 280 });
    for (const [x, b, s] of [[-80, 140, 4], [330, 120, 6], [760, 160, 5], [1160, 130, 4]]) turm(136, x, 600, b, s, 0.6, pal);
    const h = (x) => 700 - 12 * Math.sin(x / 130 + 2);
    N.kamm(104, h, { oben: col(0x2f9a40), unten: col(0x2a8a58), dunst: 0.4, a: 0.96, tief: 240 });
    // Noppen auf dem Kamm
    for (let i = 0; i < 22; i++) {
      const x = -500 + i * 100 + r() * 30;
      N.eck(104, [[x - 18, h(x) + 2], [x + 18, h(x) + 2], [x + 15, h(x) - 12], [x - 15, h(x) - 12]], { oben: col(0x4ac95a), dunst: 0.4 });
    }
    // helle Klötzchen-Wolken als Stapel
    for (let i = 0; i < 7; i++) {
      const x = -300 + r() * 1700;
      const y = 150 + r() * 220;
      const w = 90 + r() * 80;
      N.tupfer(170, x, y, w, 16, col(0xffffff), { a: 0.5, dunst: 0.2, mx: 120 + r() * 100, tempo: 0.005 + r() * 0.004, ph: r() });
      N.eck(172, [[x - w * 0.5, y + 6], [x + w * 0.5, y + 6], [x + w * 0.5, y - 12], [x - w * 0.5, y - 12]], { oben: col(0xffffff), a: 0.55, dunst: 0.5 });
      N.eck(172, [[x - w * 0.25, y - 12], [x + w * 0.3, y - 12], [x + w * 0.3, y - 28], [x - w * 0.25, y - 28]], { oben: col(0xffffff), a: 0.55, dunst: 0.5 });
    }
  },

  // ---------------------------------------------------------------- Weltkarte
  karte: {
    look: { tile: [0x3ab54a, 0x2f9a40], glow: 0xffd22a, css: '#ffe066' },
    // Rezept: [Form, leuchtet, Farbe, Helligkeit, x, y, z, sx, sy, sz]
    features: [
      [['box', 0, ROT, 1, 0, 0.12, 0, 0.34, 0.24, 0.24], ['cyl', 0, ROT, 1.1, -0.09, 0.27, 0, 0.055, 0.05, 0.055], ['cyl', 0, ROT, 1.1, 0.09, 0.27, 0, 0.055, 0.05, 0.055]],
      [['box', 0, GELB, 1, 0, 0.1, 0, 0.3, 0.2, 0.3], ['box', 0, BLAU, 1, 0.05, 0.3, 0.02, 0.22, 0.2, 0.22], ['cyl', 0, BLAU, 1.1, 0.05, 0.43, 0.02, 0.06, 0.05, 0.06]],
      [['cyl', 0, 0x8a5a2a, 1, 0, 0.1, 0, 0.05, 0.2, 0.05], ['cone', 0, 0x249a3a, 1, 0, 0.4, 0, 0.26, 0.5, 0.26], ['cone', 0, 0x3ab54a, 1, 0, 0.62, 0, 0.17, 0.36, 0.17], ['octa', 1, GELB, 1.5, 0, 0.84, 0, 0.06, 0.09, 0.06]],
      [['box', 0, 0xfff6e0, 1, 0, 0.14, 0, 0.26, 0.26, 0.26], ['sph', 0, 0x1a1a22, 1, 0, 0.275, 0, 0.04, 0.012, 0.04], ['box', 0, ROT, 1, 0.3, 0.07, 0.2, 0.14, 0.14, 0.14]],
      [],
    ],
    // Modell für das Wahrzeichen (Name wie in daten.js); gilt, sobald worldmap.js dem optik-Modell den Vorrang gibt
    wahrzeichen: {
      Burgturm(g, kit) {
        const { GEO, mat, glow, add, group: grp } = kit;
        const bl = [ROT, GELB, BLAU, GRUEN, ROT, GELB];
        for (let i = 0; i < 6; i++) {
          const w = 0.62 - i * 0.03;
          add(g, GEO.box, mat(bl[i]), [0, 0.12 + i * 0.24, 0], [w, 0.24, w], [0, i * 0.16, 0]);
          for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) add(g, GEO.cyl, mat(bl[i]), [sx * w * 0.3, 0.26 + i * 0.24, sz * w * 0.3], [0.06, 0.04, 0.06]);
        }
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          add(g, GEO.box, mat(ROT), [Math.sin(a) * 0.26, 1.58, Math.cos(a) * 0.26], [0.14, 0.14, 0.14], [0, a, 0]);
        }
        add(g, GEO.cone, mat(GELB), [0, 1.82, 0], [0.34, 0.5, 0.34]);
        add(g, GEO.box, mat(0x2a1a14), [0, 0.18, 0.32], [0.18, 0.34, 0.04]);
        add(g, GEO.box, glow(0xffe066, 1.6), [0, 0.8, 0.31], [0.12, 0.18, 0.03]);
        add(g, GEO.cyl, mat(0xfff6e0), [0, 2.25, 0], [0.025, 0.5, 0.025]);
        const flag = add(g, GEO.box, mat(ROT), [0.17, 2.4, 0], [0.32, 0.18, 0.03]);
        g.userData.tick = (t) => { flag.rotation.y = Math.sin(t * 3) * 0.25; };
      },
    },
  },

  // ---------------------------------------------------------------- Bosse (Reihenfolge wie daten.bosse)
  bosse: [
    // 0 Autsch-Klotz: ein Stolperstein mit Noppen, hüpft auf einem Bein
    (rig, kit) => {
      const { THREE, GEO, add, group, lerp } = kit;
      const { body, M } = rig;
      const rot = M(ROT, { roughness: 0.4 });
      const rotD = M(0xb02018, { roughness: 0.45 });
      const gelb = M(GELB, { roughness: 0.4 });
      const brow = M(0x2a0a08);
      const W = 1.6;
      const hop = group(body);
      add(hop, GEO.box, rot, [0, 1.2, 0], [W, W * 0.9, W]);
      add(hop, GEO.box, rotD, [0, 0.46, 0], [W * 1.02, 0.1, W * 1.02]);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) add(hop, GEO.cyl, rot, [(i - 0.5) * 0.8, 2.07, (j - 0.5) * 0.8], [0.26, 0.2, 0.26]);
      // ein Bein: dicker Zylinder mit Fuß; das andere ist angezogen
      add(hop, GEO.cyl, gelb, [0.25, 0.28, 0.1], [0.2, 0.5, 0.2]);
      add(hop, GEO.box, gelb, [0.25, 0.06, 0.28], [0.44, 0.14, 0.7]);
      const knee = group(hop, [-0.4, 0.46, 0.2]);
      add(knee, GEO.cyl, gelb, [0, -0.1, 0.1], [0.14, 0.3, 0.14], [0.9, 0, 0]);
      add(knee, GEO.box, gelb, [0, -0.2, 0.34], [0.34, 0.12, 0.5]);
      for (const s of [-1, 1]) {
        rig.eye(hop, [s * 0.38, 1.45, W / 2 + 0.01], 0.22, 0xffe14a);
        add(hop, GEO.box, brow, [s * 0.38, 1.76, W / 2 + 0.02], [0.5, 0.1, 0.1], [0, 0, s * 0.35]);
      }
      add(hop, GEO.box, M(0x3a0808), [0, 0.98, W / 2 + 0.01], [0.72, 0.18, 0.06]);
      for (let i = 0; i < 4; i++) add(hop, GEO.box, M(0xfff6e0), [-0.27 + i * 0.18, 1.06, W / 2 + 0.045], [0.1, 0.1, 0.03]);
      const armL = group(hop, [-W / 2, 1.2, 0]);
      add(armL, GEO.cyl, rotD, [-0.2, 0, 0], [0.1, 0.4, 0.1], [0, 0, Math.PI / 2]);
      const armR = group(hop, [W / 2, 1.2, 0]);
      add(armR, GEO.cyl, rotD, [0.2, 0, 0], [0.1, 0.4, 0.1], [0, 0, Math.PI / 2]);
      // Schwachpunkt: die große gelbe Stolper-Noppe auf der Stirn
      const nopp = add(hop, GEO.cyl, rig.weakM(0xffd23d), [0, 2.17, 0], [0.34, 0.18, 0.34]);
      rig.weakParts.push(nopp);
      rig.weakSpot(hop, [0, 2.3, 0], [0, 1, 0.2], 0.34);
      rig.plaster(hop, [-0.55, 1.75, W / 2 + 0.01], [0, 0, 1], 0.4, 0.4, 0.6, true);
      rig.plaster(hop, [W / 2 + 0.01, 1.0, 0.3], [1, 0, 0], -0.3, 0.34, 0.35);
      rig.crack(hop, [0.3, 1.5, W / 2 + 0.01], [0, 0, 1], 0.2, 0.5, 0.45);
      rig.addStars(hop, [0, 2.9, 0], 0.5);
      rig.custom = (s) => {
        const k = Math.abs(Math.sin(s.ph * 3.4));
        rig.lift = k * 0.34 * (1 - 0.7 * s.weakK);
        hop.rotation.z = Math.sin(s.ph * 3.4) * 0.06;
        hop.scale.set(1 + 0.05 * (1 - k), 1 - 0.07 * (1 - k), 1 + 0.05 * (1 - k));
        knee.rotation.x = lerp(0.1, -0.5, k);
        armL.rotation.z = Math.sin(s.ph * 3.4) * 0.5 + 0.2;
        armR.rotation.z = -Math.sin(s.ph * 3.4) * 0.5 - 0.2;
        nopp.scale.set(0.34, 0.18 * (1 + 0.5 * s.pulse * s.weakK), 0.34);
      };
    },

    // 1 Gleis-Gerd: Spielzeuglok mit Schienenschwanz
    (rig, kit) => {
      const { GEO, add, group, fract } = kit;
      const { body, M } = rig;
      const blau = M(BLAU, { roughness: 0.4 });
      const rot = M(ROT, { roughness: 0.4 });
      const gelb = M(GELB, { roughness: 0.4 });
      const dunkel = M(0x2a2a38, { roughness: 0.5 });
      const holz = M(0x9a6a3a, { roughness: 0.7 });
      const stahl = M(0xb9c0cc, { roughness: 0.3, metalness: 0.5 });
      const loco = group(body, [0, 0.5, 0]);
      // Kessel liegt längs (z), Gesicht vorn
      add(loco, GEO.cyl, blau, [0, 0.8, 0.1], [0.8, 1.5, 0.8], [Math.PI / 2, 0, 0]);
      add(loco, GEO.box, rot, [0, 0.5, -0.2], [1.5, 0.3, 2.2]);
      add(loco, GEO.box, gelb, [0, 1.3, -0.95], [1.3, 1.3, 0.9]);
      add(loco, GEO.box, rot, [0, 2.0, -0.95], [1.5, 0.12, 1.1]);
      add(loco, GEO.box, M(0x9fd8ff, { roughness: 0.2 }), [0.66, 1.4, -0.95], [0.04, 0.5, 0.5]);
      add(loco, GEO.box, M(0x9fd8ff, { roughness: 0.2 }), [-0.66, 1.4, -0.95], [0.04, 0.5, 0.5]);
      add(loco, GEO.cyl, dunkel, [0, 1.75, 0.45], [0.2, 0.55, 0.2]);
      add(loco, GEO.cyl, rot, [0, 2.07, 0.45], [0.28, 0.1, 0.28]);
      add(loco, GEO.sph, gelb, [0, 1.38, 0.2], [0.2, 0.2, 0.2]);
      // Schienenräumer vorn
      add(loco, GEO.box, dunkel, [0, 0.38, 1.2], [1.3, 0.34, 0.1], [0.5, 0, 0]);
      for (let i = -3; i <= 3; i++) add(loco, GEO.box, stahl, [i * 0.18, 0.38, 1.26], [0.04, 0.34, 0.04], [0.5, 0, 0]);
      for (const s of [-1, 1]) {
        rig.eye(loco, [s * 0.3, 0.98, 0.86], 0.22, 0xffe14a);
        add(loco, GEO.box, M(0x14243a), [s * 0.3, 1.26, 0.88], [0.5, 0.09, 0.1], [0, 0, s * 0.3]);
      }
      add(loco, GEO.box, M(0x1a0a14), [0, 0.62, 0.9], [0.62, 0.14, 0.05]);
      const lamp = add(loco, GEO.sph, rig.weakM(0xfff0a0), [0, 1.45, 0.88], [0.18, 0.18, 0.12]);
      rig.weakParts.push(lamp);
      rig.weakSpot(loco, [0, 1.45, 0.98], [0, 0, 1], 0.28);
      // Räder
      const wheels = [];
      for (const z of [-0.8, 0.0, 0.7]) for (const s of [-1, 1]) {
        const w = group(loco, [s * 0.78, 0.25, z]);
        add(w, GEO.cyl, dunkel, [0, 0, 0], [0.34, 0.14, 0.34], [0, 0, Math.PI / 2]);
        add(w, GEO.cyl, gelb, [s * 0.04, 0, 0], [0.16, 0.14, 0.16], [0, 0, Math.PI / 2]);
        wheels.push(w);
      }
      // Schienenschwanz: Schwellen und Schienen, die nach hinten oben schwingen
      const tail = group(loco, [0, 0.4, -1.6]);
      const segs = [];
      for (let i = 0; i < 6; i++) {
        const sg = group(tail, [0, 0, -i * 0.38]);
        add(sg, GEO.box, holz, [0, 0, 0], [1.0, 0.07, 0.14]);
        for (const s of [-1, 1]) add(sg, GEO.box, stahl, [s * 0.34, 0.07, 0], [0.06, 0.07, 0.42]);
        segs.push(sg);
      }
      // Rauch
      const smoke = [];
      const smokeM = rig.fx(0xe8ecf4, 0.5, 0.1);
      for (let i = 0; i < 4; i++) smoke.push(add(loco, GEO.sph, smokeM.m, [0, 2.2, 0.45], 0.2));
      smoke.forEach((m) => (m.castShadow = false));
      rig.plaster(loco, [-0.8, 0.9, 0.45], [-1, 0, 0], 0.5, 0.4, 0.5, true);
      rig.crack(loco, [0.82, 1.2, -0.95], [1, 0, 0], 0.4, 0.5, 0.4);
      rig.addStars(loco, [0, 2.7, 0], 0.5);
      rig.custom = (s) => {
        const v = 1 + s.rageK * 1.4;
        wheels.forEach((w, i) => (w.rotation.x = s.t * 6 * v * (i % 2 ? 1 : 1)));
        loco.position.y = 0.5 + Math.abs(Math.sin(s.t * 14 * v)) * 0.02 * (0.4 + s.rageK);
        segs.forEach((sg, i) => {
          sg.position.y = Math.sin(s.ph * 4 - i * 0.7) * 0.12 + i * i * 0.025;
          sg.rotation.x = -0.06 * i + Math.sin(s.ph * 4 - i * 0.7) * 0.1;
        });
        smoke.forEach((m, i) => {
          const u = fract(s.t * (0.5 + 0.4 * s.rageK) + i / 4);
          m.position.set(Math.sin(u * 5 + i) * 0.18, 2.2 + u * 1.4, 0.45 - u * 0.3);
          m.scale.setScalar((0.12 + u * 0.4) * Math.sin(Math.min(1, u * 1.1) * Math.PI));
        });
        lamp.scale.set(0.18, 0.18, 0.12).multiplyScalar(1 + s.weakK * 0.5 * s.pulse);
      };
    },

    // 2 Plüsch-Paula: Teddy mit einem Auge, die Füllung quillt heraus
    (rig, kit) => {
      const { GEO, add, group, damp } = kit;
      const { body, M } = rig;
      const fell = M(PLUESCH, { roughness: 0.95 });
      const fellH = M(0xd89a60, { roughness: 0.95 });
      const bauch = M(0xf2d2a0, { roughness: 0.95 });
      const naht = M(0x2a1a14, { roughness: 0.9 });
      const watte = M(0xfffdf4, { roughness: 1 });
      const knopf = M(0x2a2a3a, { roughness: 0.3 });
      add(body, GEO.sph, fell, [0, 0.9, 0], [0.95, 0.95, 0.85]);
      add(body, GEO.sph, bauch, [0, 0.8, 0.45], [0.58, 0.62, 0.4]);
      for (const s of [-1, 1]) {
        add(body, GEO.sph, fell, [s * 0.62, 0.2, 0.3], [0.3, 0.28, 0.4]);
        add(body, GEO.sph, fellH, [s * 0.62, 0.15, 0.55], [0.2, 0.18, 0.16]);
      }
      const head = group(body, [0, 2.05, 0.05]);
      add(head, GEO.sph, fell, [0, 0, 0], [0.8, 0.72, 0.7]);
      add(head, GEO.sph, bauch, [0, -0.2, 0.5], [0.38, 0.28, 0.28]);
      add(head, GEO.sph, naht, [0, -0.1, 0.78], [0.12, 0.08, 0.07]);
      for (const s of [-1, 1]) {
        add(head, GEO.sph, fell, [s * 0.55, 0.55, -0.05], 0.3);
        add(head, GEO.sph, fellH, [s * 0.55, 0.55, 0.1], [0.17, 0.17, 0.1]);
      }
      // ein echtes Auge, das andere ist ein Knopf mit Kreuz
      rig.eye(head, [-0.28, 0.14, 0.62], 0.21, 0x6a3a1a);
      add(head, GEO.cyl, knopf, [0.28, 0.14, 0.66], [0.17, 0.06, 0.17], [Math.PI / 2, 0, 0]);
      add(head, GEO.box, naht, [0.28, 0.14, 0.7], [0.22, 0.03, 0.02], [0, 0, 0.7]);
      add(head, GEO.box, naht, [0.28, 0.14, 0.7], [0.22, 0.03, 0.02], [0, 0, -0.7]);
      add(head, GEO.box, naht, [-0.3, 0.42, 0.6], [0.4, 0.07, 0.07], [0, 0, 0.3]);
      // Arme
      const armL = group(body, [-0.9, 1.25, 0.1]);
      add(armL, GEO.sph, fell, [-0.2, -0.2, 0], [0.26, 0.5, 0.26], [0, 0, 0.5]);
      const armR = group(body, [0.9, 1.25, 0.1]);
      add(armR, GEO.sph, fell, [0.2, -0.2, 0], [0.26, 0.5, 0.26], [0, 0, -0.5]);
      // Naht am Bauch mit quellender Füllung = Schwachpunkt
      add(body, GEO.box, naht, [0.0, 0.62, 0.84], [0.6, 0.05, 0.04], [0, 0, 0.1]);
      const puffs = [];
      for (let i = 0; i < 4; i++) puffs.push(add(body, GEO.sph, watte, [-0.2 + i * 0.14, 0.64 + (i % 2) * 0.08, 0.84], 0.13));
      const wb = add(body, GEO.sph, rig.weakM(0xfffdf4), [0.0, 0.68, 0.9], [0.2, 0.17, 0.12]);
      rig.weakParts.push(wb);
      rig.weakSpot(body, [0, 0.7, 0.98], [0, 0, 1], 0.3);
      for (let i = 0; i < 3; i++) rig.hurtAt(0.6 - i * 0.12, add(body, GEO.sph, watte, [0.3 + i * 0.12, 0.5 - i * 0.1, 0.8], 0.11 - i * 0.015));
      rig.plaster(body, [0.55, 1.2, 0.7], [0.3, 0, 1], 0.3, 0.4, 0.5, true);
      rig.addStars(head, [0, 1.0, 0], 0.45);
      let heal = 0;
      rig.custom = (s) => {
        heal = damp(heal, s.healing, 6, s.dt);
        const sway = Math.sin(s.ph * 1.8);
        head.rotation.z = sway * 0.08 + 0.05 * (1 - s.hp);
        head.rotation.x = 0.05 * Math.sin(s.ph * 2.3);
        armL.rotation.z = 0.25 + sway * 0.2 + 0.6 * s.rageK * Math.abs(Math.sin(s.t * 9));
        armR.rotation.z = -0.25 + sway * 0.2 - 0.6 * s.rageK * Math.abs(Math.sin(s.t * 9 + 1));
        puffs.forEach((m, i) => m.scale.setScalar(0.13 * (1 + 0.5 * heal + 0.15 * Math.sin(s.t * 2 + i))));
        rig.sy = 1 + 0.025 * Math.sin(s.ph * 2.1);
      };
    },

    // 3 Kramkiste (Endboss): Spielzeugkiste mit Deckelmaul, aus der es überall herausguckt
    (rig, kit) => {
      const { GEO, add, group, lerp } = kit;
      const { body, M } = rig;
      const kiste = M(BLAU, { roughness: 0.45 });
      const kisteD = M(0x1a4ab8, { roughness: 0.5 });
      const holz = M(0x9a6a3a, { roughness: 0.7 });
      const gelb = M(GELB, { roughness: 0.4 });
      const rot = M(ROT, { roughness: 0.4 });
      const gruen = M(GRUEN, { roughness: 0.4 });
      const zahn = M(0xfff6e0, { roughness: 0.3 });
      const innen = M(0x2a0a1a, { roughness: 0.8 });
      const zunge = M(0xff5a7a, { roughness: 0.4 });
      const W = 2.0;
      const D = 1.4;
      add(body, GEO.box, kiste, [0, 0.9, 0], [W, 1.2, D]);
      add(body, GEO.box, gelb, [0, 0.34, D / 2 + 0.01], [W + 0.04, 0.16, 0.04]);
      add(body, GEO.box, gelb, [0, 1.2, D / 2 + 0.01], [W + 0.04, 0.16, 0.04]);
      add(body, GEO.box, kisteD, [0, 1.52, 0], [W * 0.96, 0.06, D * 0.94]);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(body, GEO.box, holz, [sx * 0.8, 0.12, sz * 0.5], [0.4, 0.26, 0.4]);
      // Zähne unten
      for (let i = 0; i < 6; i++) add(body, GEO.box, zahn, [-0.8 + i * 0.32, 1.62, D / 2 - 0.1], [0.2, 0.2, 0.18]);
      add(body, GEO.box, zunge, [0, 1.58, 0.1], [1.2, 0.08, 0.7]);
      // Kram, der aus dem Maul quillt
      const kram = group(body, [0, 1.55, -0.1]);
      add(kram, GEO.sph, rot, [-0.5, 0.3, 0], 0.3);
      add(kram, GEO.box, gruen, [0.35, 0.25, 0.05], [0.36, 0.36, 0.36], [0.3, 0.5, 0.2]);
      add(kram, GEO.sph, M(PLUESCH, { roughness: 0.95 }), [0.0, 0.42, -0.1], 0.2);
      add(kram, GEO.sph, M(PLUESCH, { roughness: 0.95 }), [-0.14, 0.6, -0.1], 0.08);
      add(kram, GEO.sph, M(PLUESCH, { roughness: 0.95 }), [0.14, 0.6, -0.1], 0.08);
      add(kram, GEO.cyl, holz, [0.7, 0.3, -0.1], [0.035, 0.7, 0.035], [0, 0, -0.5]);
      add(kram, GEO.cone, gelb, [0.95, 0.62, -0.1], [0.1, 0.2, 0.1], [0, 0, -0.5]);
      // Deckel am Scharnier hinten: klappt als Maul
      const hinge = group(body, [0, 1.58, -D / 2]);
      const lid = group(hinge);
      add(lid, GEO.box, kiste, [0, 0.14, D / 2], [W, 0.26, D]);
      add(lid, GEO.half, kiste, [0, 0.26, D / 2], [W / 2 * 0.99, 0.55, D / 2 * 0.98], [0, 0, 0]);
      add(lid, GEO.box, gelb, [0, 0.14, D + 0.01], [W + 0.02, 0.1, 0.03]);
      for (let i = 0; i < 6; i++) add(lid, GEO.box, zahn, [-0.8 + i * 0.32, -0.02, D - 0.1], [0.2, 0.2, 0.18], [0, 0, 0]);
      for (const s of [-1, 1]) {
        rig.eye(lid, [s * 0.5, 0.52, D - 0.15], 0.24, 0xffe14a);
        add(lid, GEO.box, M(0x14243a), [s * 0.5, 0.86, D - 0.12], [0.55, 0.1, 0.12], [0, 0, s * 0.3]);
      }
      // Schloss als Schwachpunkt unter dem Maul
      const schloss = add(body, GEO.box, rig.weakM(0xffd23d), [0, 0.8, D / 2 + 0.07], [0.3, 0.36, 0.1]);
      rig.weakParts.push(schloss);
      rig.weakSpot(body, [0, 0.8, D / 2 + 0.16], [0, 0, 1], 0.32);
      rig.plaster(body, [-0.7, 0.9, D / 2 + 0.01], [0, 0, 1], 0.5, 0.45, 0.6, true);
      rig.crack(body, [0.7, 0.75, D / 2 + 0.01], [0, 0, 1], -0.2, 0.55, 0.4);
      rig.addStars(body, [0, 2.9, 0], 0.55);
      rig.custom = (s) => {
        const chomp = 0.5 + 0.5 * Math.sin(s.ph * 3.2);
        const open = lerp(0.12, 0.8, chomp * (0.5 + 0.5 * s.rageK)) + 0.25 * s.weakK;
        lid.rotation.x = -open;
        kram.position.y = 1.55 + 0.06 * Math.sin(s.ph * 3.2 + 1);
        kram.rotation.z = 0.08 * Math.sin(s.ph * 2.2);
        rig.lift = Math.abs(Math.sin(s.ph * 1.6)) * 0.05 + (s.rageK > 0.5 ? Math.abs(Math.sin(s.t * 10)) * 0.06 : 0);
        schloss.scale.set(0.3, 0.36, 0.1).multiplyScalar(1 + s.weakK * 0.4 * s.pulse);
      };
    },
  ],

  // ---------------------------------------------------------------- Beute (Waffe, Helm, Rüstung, Talisman je Boss)
  beute: [
    // Autsch-Klotz
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, WOOD } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Noppen-Hammer', 'Klotz-Kappe', 'Würfelpanzer', 'Pflaster-Würfel'],
        waffe: () => ({ parts: [
          p(GEO.cyl, WOOD, [0, 0.3, 0], [0.04, 0.6, 0.04]),
          p(GEO.box, ROT, [0, 0.68, 0], [0.44, 0.3, 0.3]),
          ...[-0.1, 0.1].map((x) => p(GEO.cyl, ROT, [x, 0.87, 0], [0.07, 0.07, 0.07])),
          p(GEO.box, null, [0, 0.68, 0.152], [0.2, 0.08, 0.01], [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0.68, 0.17], 0.04, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.0, 0], [0.05, 0.07, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 0.7, 0], r: 0.34 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.box, ROT, [0, t / 2, 0], [2.1, t, 2.1]),
            ...[[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]].map(([x, z]) => p(GEO.cyl, ROT, [x, t + 0.1, z], [0.28, 0.2, 0.28])),
            p(GEO.box, GELB, [0, 0.1, 1.06], [1.2, 0.2, 0.04]),
            p(GEO.torus, null, [0, 0.04, 0], [1.2, 1.2, 0.7], FLAT, 't'),
            p(GEO.octa, null, [0, t * 0.6, 1.08], [0.12, 0.14, 0.05], [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.36, 0], [0.1, 0.14, 0.1], [0, 0, 0], 'x'),
          ], lift: 0.1, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), ROT),
          ...[0.25, 0.65].map((f) => p(HEM, GELB, [0, h * f, 0], [1.05 + (t - 1) * f, 1.05 + (t - 1) * f, 1.2], FLAT)),
          ...around(4, (a) => p(GEO.cyl, ROT, [Math.sin(a) * (1 + (t - 1) * 0.5) * 1.08, h * 0.5, Math.cos(a) * (1 + (t - 1) * 0.5) * 1.08], [0.12, 0.08, 0.12], [Math.PI / 2, 0, 0]), 0.4),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.5, 1.12], 0.09, [0, 0, 0], 'g'),
          ...[-0.7, 0.7].map((a) => p(GEO.octa, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], [0.08, 0.1, 0.05], [0, a, 0], 'x')),
        ] }),
        talisman: () => [
          p(GEO.box, 0xfff6e0, [0, 0, 0], [0.5, 0.5, 0.5], [0.3, 0.6, 0.1]),
          p(GEO.box, 0xf2c39a, [0, 0, 0.14], [0.4, 0.14, 0.3], [0.3, 0.6, 0.6]),
          p(GEO.box, null, [0, 0, 0.17], [0.12, 0.38, 0.1], [0.3, 0.6, 0.6], 't'),
          p(GEO.sph, null, [0, 0.3, 0.1], 0.05, [0, 0, 0], 'g'),
        ],
      };
    },
    // Gleis-Gerd
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, WOOD, STEEL } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Schienen-Speer', 'Lokführer-Mütze', 'Kohlen-Wams', 'Trillerpfeife'],
        waffe: () => ({ parts: [
          p(GEO.box, STEEL, [-0.04, 0.5, 0], [0.05, 1.0, 0.05]),
          p(GEO.box, STEEL, [0.04, 0.5, 0], [0.05, 1.0, 0.05]),
          ...[0.15, 0.4, 0.65].map((y) => p(GEO.box, WOOD, [0, y, 0], [0.22, 0.05, 0.07])),
          p(GEO.cone, STEEL, [0, 1.08, 0], [0.09, 0.2, 0.04]),
          p(GEO.sph, null, [0, 0.9, 0.04], 0.035, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.3, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 0.75, 0], r: 0.34 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, 0x2a3a6a, [0, 0, 0], [K, t, K]),
            p(GEO.torus, 0xfff6e0, [0, 0.03, 0], [K, K, 1.2], FLAT),
            p(GEO.box, 0x14203a, [0, 0.04, 1.2], [1.1, 0.07, 0.75]),
            p(GEO.cyl, GELB, [0, t * 0.7, 1.0], [0.2, 0.05, 0.2], [Math.PI / 2, 0, 0]),
            p(GEO.torus, null, [0, 0.07, 0], [1.1, 1.1, 0.6], FLAT, 't'),
            p(GEO.sph, null, [0, t * 0.7, 1.05], 0.08, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.22, 0], [0.1, 0.14, 0.1], [0, 0, 0], 'x'),
          ], lift: 0, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), 0x2a2a38),
          ...around(10, (a) => p(GEO.box, ROT, [Math.sin(a) * 1.08, h * 0.3, Math.cos(a) * 1.08], [0.2, 0.14, 0.05], [0, a, 0]), 0.2),
          ...[0.45, 0.75].map((f) => p(HEM, GELB, [0, h * f, 0], [1.06 + (t - 1) * f, 1.06 + (t - 1) * f, 1.2], FLAT)),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.6, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, h * 0.2, 1.14], [0.1, 0.12, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, 0xd4a82a, [0, -0.05, 0], [0.2, 0.3, 0.2], [0, 0, Math.PI / 2]),
          p(GEO.cyl, 0xd4a82a, [0.2, 0.1, 0], [0.07, 0.2, 0.07]),
          p(GEO.box, 0xd4a82a, [-0.2, 0, 0], [0.12, 0.12, 0.12]),
          p(GEO.cyl, null, [0, 0.12, 0], [0.22, 0.03, 0.22], [0, 0, Math.PI / 2], 't'),
          p(GEO.sph, null, [0, -0.12, 0.1], 0.04, [0, 0, 0], 'g'),
        ],
      };
    },
    // Plüsch-Paula
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, GOLDC } = kit;
      const HEM = hem(kit.THREE);
      const FELL = 0xb9783c;
      return {
        nick: ['Stopf-Nadel', 'Teddy-Ohrenhaube', 'Flicken-Jacke', 'Knopf-Amulett'],
        waffe: () => ({ parts: [
          p(GEO.cyl, 0xc9d0da, [0, 0.55, 0], [0.025, 1.1, 0.025]),
          p(GEO.cone, 0xc9d0da, [0, 1.13, 0], [0.025, 0.12, 0.025]),
          p(GEO.torus, ROT, [0, 0.02, 0], [0.08, 0.08, 0.5], [0, 0, 0]),
          p(GEO.cyl, ROT, [0.05, 0.38, 0], [0.012, 0.5, 0.012], [0, 0, 0.35]),
          p(GEO.sph, 0xfffdf4, [0.0, 0.2, 0.0], [0.08, 0.06, 0.08]),
          p(GEO.sph, null, [0, 0.9, 0.0], 0.04, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.3, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x'),
        ], spark: { c: [0, 0.75, 0], r: 0.32 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, FELL, [0, 0, 0], [K, t, K]),
            ...[-1, 1].flatMap((s) => [p(GEO.sph, FELL, [s * 0.78, t * 0.8 + 0.2, -0.05], [0.42, 0.42, 0.18]), p(GEO.sph, 0xf2d2a0, [s * 0.78, t * 0.8 + 0.2, 0.06], [0.26, 0.26, 0.08])]),
            p(GEO.sph, 0xf2d2a0, [0, 0.24, 1.0], [0.34, 0.24, 0.24]),
            p(GEO.sph, 0x2a1a14, [0, 0.3, 1.2], [0.09, 0.07, 0.06]),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0.5, t * 0.8, 0.9], 0.1, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.2, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0.06, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), FELL),
          ...[[0.6, 0.55, ROT, 0.3], [-0.7, 0.35, BLAU, -0.4], [0.2, 0.2, GELB, 0.6]].map(([a, f, c2, r]) => p(GEO.box, c2, [Math.sin(a) * (1 + (t - 1) * f) * 1.07, h * f, Math.cos(a) * (1 + (t - 1) * f) * 1.07], [0.34, 0.3, 0.05], [0, a, r])),
          ...around(5, (a) => p(GEO.box, 0x2a1a14, [Math.sin(a) * 1.06, h * 0.82, Math.cos(a) * 1.06], [0.14, 0.03, 0.03], [0, a, 0.2]), 0.3),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0, h * 0.5, 1.12], 0.09, [0, 0, 0], 'g'),
          p(GEO.octa, null, [-0.8, h * 0.9, 0.7], [0.08, 0.1, 0.05], [0, -0.9, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, 0x2a2a3a, [0, 0, 0], [0.26, 0.06, 0.26], [Math.PI / 2, 0, 0]),
          p(GEO.torus, GOLDC, [0, 0, 0], [0.26, 0.26, 1.2], [0, 0, 0]),
          p(GEO.box, 0xfff6e0, [0, 0, 0.05], [0.28, 0.04, 0.02], [0, 0, 0.7]),
          p(GEO.box, 0xfff6e0, [0, 0, 0.05], [0.28, 0.04, 0.02], [0, 0, -0.7]),
          p(GEO.sph, null, [0, 0.34, 0], 0.05, [0, 0, 0], 't'),
        ],
      };
    },
    // Kramkiste
    (kit) => {
      const { p, GEO, tube, topOf, K, FLAT, around, WOOD, GOLDC } = kit;
      const HEM = hem(kit.THREE);
      return {
        nick: ['Kasper-Hammer', 'Deckel-Helm', 'Truhen-Panzer', 'Spieluhr-Schlüssel'],
        waffe: () => ({ parts: [
          p(GEO.cyl, WOOD, [0, 0.32, 0], [0.04, 0.64, 0.04]),
          p(GEO.cyl, BLAU, [0, 0.76, 0], [0.2, 0.34, 0.2], [0, 0, Math.PI / 2]),
          p(GEO.cyl, GELB, [0.2, 0.76, 0], [0.21, 0.04, 0.21], [0, 0, Math.PI / 2]),
          p(GEO.cyl, GELB, [-0.2, 0.76, 0], [0.21, 0.04, 0.21], [0, 0, Math.PI / 2]),
          p(GEO.sph, ROT, [0, 0.76, 0.2], 0.05),
          p(GEO.torus, null, [0, 0.4, 0], [0.07, 0.07, 0.5], FLAT, 't'),
          p(GEO.sph, null, [0, 0.95, 0.1], 0.04, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 1.12, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
        ], spark: { c: [0, 0.76, 0], r: 0.34 } }),
        helm: ({ cap: c }) => {
          const t = topOf(c);
          return { parts: [
            p(GEO.half, BLAU, [0, 0, 0], [K, t, K]),
            p(GEO.box, GELB, [0, t * 0.5, 1.02], [0.9, 0.16, 0.05], [0.2, 0, 0]),
            p(GEO.box, ton(BLAU, 0.8), [0, t + 0.05, -0.2], [1.4, 0.1, 1.1], [-0.2, 0, 0]),
            ...around(6, (a) => p(GEO.box, 0xfff6e0, [Math.sin(a) * 0.5, t + 0.1, Math.cos(a) * 0.5 - 0.2], [0.12, 0.18, 0.12], [0, a, 0]), 0.2),
            p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0, t * 0.5, 1.07], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, t + 0.4, -0.2], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
          ], lift: 0.05, spark: { c: [0, c * 0.7, 0], r: 1.5 } };
        },
        ruestung: ({ taper: t, h }) => ({ parts: [
          p(tube(t * 1.04, 1.04, h), BLAU),
          p(GEO.box, GELB, [0, h * 0.5, (1 + t) * 0.53], [0.22, h * 0.9, 0.04]),
          ...[0.2, 0.8].map((f) => p(HEM, GELB, [0, h * f, 0], [1.06 + (t - 1) * f, 1.06 + (t - 1) * f, 1.3], FLAT)),
          p(GEO.box, GOLDC, [0, h * 0.5, (1 + t) * 0.53 + 0.04], [0.2, 0.26, 0.05]),
          p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
          p(GEO.sph, null, [0.4, h * 0.45, 1.1], 0.08, [0, 0, 0], 'g'),
          p(GEO.octa, null, [-0.4, h * 0.45, 1.1], [0.08, 0.1, 0.05], [0, 0, 0], 'x'),
        ] }),
        talisman: () => [
          p(GEO.cyl, GOLDC, [0, -0.1, 0], [0.04, 0.5, 0.04]),
          p(GEO.torus, GOLDC, [0, 0.22, 0], [0.18, 0.18, 1.4], [0, 0, 0]),
          p(GEO.box, GOLDC, [0.1, -0.22, 0], [0.2, 0.08, 0.05]),
          p(GEO.box, GOLDC, [0.08, -0.32, 0], [0.14, 0.08, 0.05]),
          p(GEO.sph, null, [0, 0.22, 0], 0.06, [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0.5, 0], 0.05, [0, 0, 0], 'g'),
        ],
      };
    },
  ],
};
