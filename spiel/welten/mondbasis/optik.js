// Welt 14: Mondbasis, Spielbild. Mondstaub, Raumstation, riesige Erde am Himmel; Grau, Erdblau, Nebelviolett.
// Kein Import von three, scenery.js usw.: Werkzeuge kommen als Argument (kit). Format: notizen/welten-format.md.
const HP = Math.PI / 2;
const GREY = 0x8e909c; // Mondstaub (Deckel der Schollen)
const GREY_L = 0xb4b6c2;
const GREY_D = 0x5a5c6a;
const ROCK = 0x4a4a5a; // Fels unter den Schollen
const WHITE = 0xe6eaf4;
const BLUE = 0x3a7bd8; // Erdblau
const VIO = 0x6a3aa0; // Nebelviolett
const PANEL = 0x1a2a66;
const FOIL = 0xd8b04a; // goldene Isolierfolie
const CHEESE = 0xf2c84a;
const CHEESE_D = 0xc08e22;

export default {
  // ------------------------------------------------------------ Himmel und Licht
  // Fast schwarz, harte Sonne, Erdlicht-Blau von oben, fast kein Dunst, keine Wolken.
  look: {
    sky: { day: [0x03030d, 0x0a0824, 0x1a1346, 0x2e2c78], night: [0x02020a, 0x070618, 0x120d34, 0x22205c], dusk: 0x6a3aa0 },
    fog: { day: 0x0a0a24, night: 0x06061a, near: 60, far: 140 },
    sun: { day: [0xeef2ff, 2.8], night: [0xb8c8ff, 2.3] },
    hemi: { day: [0x6a90e4, 0x4e505e, 0.95], night: [0x5a6ac4, 0x3c3e56, 1.0] },
    rim: { day: [0x5a9aff, 1.3], night: [0x8a6aff, 1.3] },
    cloud: { day: [0x3a3068, 0x1a1042, 0.1], night: [0x2a2054, 0x100a34, 0.1], amount: 0 },
    tint: [0x7e808e, 0.5], stars: 2,
    weather: { color: 0xd0d4e8, k: 1.1, size: 0.05, vy: 0.03, vx: 0.06, sway: 0.25, amount: 0.35 },
  },

  // Farben der Natur-Modelle (Felsen, Kristalle, Baupläne unten)
  farben: {
    haupt: 0x8e909c, akzent: 0x6aa8ff, schatten: 0x2a2a3c,
    nacht: { haupt: 0x6e7088, akzent: 0x9fc0ff, schatten: 0x14142a, rand: 0x6aa8ff },
    laub: [0x3a3c4c, 0x6a6c7e, 0x9c9eb0, 0xd0d2e0], laub2: [0x2c4a6a, 0x3a7bd8, 0x7ab0f0, 0xcfe4ff],
    stamm: [0x3a3c4c, 0x7a7c8c, 0xb4b6c4], holz: [0x5a5c6c, 0xc6c8d4],
    fels: [0x3a3a4a, 0x6c6e7c, 0xa4a6b4], kappe: [0x9a9cac, 0xcfd0dc], kappeLage: 'stein',
    gras: [0x3a2a6a, 0x6a3aa0, 0xb08aff], blumen: [0x6aa8ff, 0xb08aff, 0xe8ecf6, 0xffd86a], blumenGlut: 1.1,
    frucht: 0xff6a5a, glut: 0x8fc0ff, kristall: [0x4a2a9a, 0xb08aff], stoff: [0x3a7bd8, 0xe6eaf4, 0xff6a5a],
    wasser: [0x1a3a8a, 0x6aa8ff], rand: 0x8fc0ff, teilchen: [0xc8cad8, 0x9fc0ff, 0xd8c8ff],
  },

  // Mondstaub: Krater (dunkle, weiche Flecken), helle Staubfelder, kaum Punkte
  boden: {
    basis: 0x7c7e8a,
    flecken: [[0xa0a2b0, 0.3, 140, 30, 120], [0x4c4e5c, 0.34, 70, 36, 90], [0x30323e, 0.4, 22, 40, 78], [0xc4c6d2, 0.2, 60, 30, 100], [0x6a4a9a, 0.1, 24, 50, 130]],
    halme: null, tupfen: [0xb8bac6, 0x5a5c6a, 0x8a8c98], nTupfen: 340, glitzer: true,
  },

  insel: { top: 0x8e909c, side: 0x4a4a5a, path: 0xb4b6c4, water: 0x3a7bd8, gem: 0x6a8cff },
  stimmung: [['staub', 46, [0xc8cad8, 0xa8aac0, 0xe0e0f0]], ['funke', 14, [0x9fc0ff, 0xd8c8ff, 0xffffff]]],
  staub: 0xb0b2c0,
  effekte: { kristall: 0x8fb0ff, fels: 0x5a5a68, staub: 0xb4b6c4, gischt: 0xcfe0ff, falter: [0, [0xffffff]], vogel: [0, 0x202030], licht: [8, 0x9fc0ff] },

  // ------------------------------------------------------------ Kulisse (Schollen im All)
  build(B, kit) {
    const { SPOT, hdrCol, TAU, THREE } = kit;
    const R = B.R;
    // Bildpunkt (1080x1920) -> Weltpunkt in der Tiefe z (gleiche Kamera wie scenery.js: Ort 0/11/13, Blick 0/0/-1, 40 Grad)
    const cp = new THREE.Vector3(0, 11, 13);
    const cf = new THREE.Vector3(0, 0, -1).sub(cp).normalize();
    const cr = new THREE.Vector3().crossVectors(cf, new THREE.Vector3(0, 1, 0)).normalize();
    const cu = new THREE.Vector3().crossVectors(cr, cf);
    const th = Math.tan((40 * Math.PI) / 360);
    const at = (px, py, z) => {
      const sx = ((px / 1080) * 2 - 1) * th * (1080 / 1920);
      const sy = (1 - (py / 1920) * 2) * th;
      const d = cf.clone().addScaledVector(cr, sx).addScaledVector(cu, sy);
      const k = (z - cp.z) / d.z;
      return [cp.x + d.x * k, cp.y + d.y * k, z];
    };
    // Krater: Wall (flacher Ring) und dunkle Mulde
    const krater = (S, x, z, r) => {
      S.add('torus', GREY_L, [x, 0.02, z], [r, r, 1.3], [HP, 0, 0]);
      S.add('disc', 0x4a4c5a, [x, 0.012, z], [r * 0.9, 0.02, r * 0.9]);
    };
    // Modulkuppel mit Tür
    const kuppel = (S, x, z, s, h = 0.8) => {
      S.add('cyl', GREY_D, [x, 0.1, z], [s * 1.06, 0.2, s * 1.06]);
      S.add('half', WHITE, [x, 0.2, z], [s, s * h, s]);
      S.add('torus', GREY_D, [x, 0.22, z], [s * 0.98, s * 0.98, 1.5], [HP, 0, 0]);
      S.glow('box', 0xfff0a0, 1.5, [x, 0.34, z + s * 0.97], [s * 0.26, s * 0.4, 0.05]);
      S.glow('sph', 0x7fd4ff, 0.85, [x - s * 0.5, s * 0.55, z + s * 0.62], [s * 0.2, s * 0.14, s * 0.1]);
      S.glow('sph', 0x7fd4ff, 0.85, [x + s * 0.5, s * 0.55, z + s * 0.62], [s * 0.2, s * 0.14, s * 0.1]);
    };
    // Solarpanel auf Pfosten
    const panel = (S, x, z, w, turn = 0) => {
      S.add('cyl', GREY_D, [x, 0.18, z], [0.035, 0.36, 0.035]);
      S.push([x, 0.4, z], 1, [-0.55, turn, 0]);
      S.add('box', PANEL, [0, 0, 0], [w, 0.04, w * 0.62]);
      S.add('box', 0x3a5ac4, [0, 0.022, 0], [w * 0.92, 0.012, w * 0.54]);
      S.add('box', GREY_L, [0, 0.03, 0], [w * 0.02, 0.012, w * 0.56]);
      S.add('box', GREY_L, [0, 0.03, 0], [w * 0.94, 0.012, w * 0.02]);
      S.pop();
    };
    // Antennenmast mit roter Spitze
    const mast = (S, x, z, h) => {
      S.add('cyl', GREY_L, [x, h / 2, z], [0.04, h, 0.04]);
      S.add('cyl', GREY_D, [x, 0.05, z], [0.14, 0.1, 0.14]);
      S.add('half', WHITE, [x + 0.08, h * 0.82, z], [0.3, 0.12, 0.3], [-0.9, 0.5, 0]);
      S.glow('sph', 0xff4a3a, 2.2, [x, h + 0.04, z], 0.06);
    };
    // Kristalltuff: Büschel aus Kristallen in Nebelviolett und Erdblau
    const tuff = (S, x, z, s) => {
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3 + R();
        const h = s * (0.5 + R() * 0.7);
        S.glow('octa', i % 2 ? 0xb08aff : 0x6aa8ff, 1.15, [x + Math.cos(a) * s * 0.3, h * 0.7, z + Math.sin(a) * s * 0.3], [s * 0.12, h * 0.7, s * 0.12], [Math.sin(a) * 0.3, a, Math.cos(a) * 0.3]);
      }
      S.add('rock', GREY_D, [x, 0.12, z], [s * 0.5, 0.25, s * 0.45]);
    };
    // Mondlandefähre: goldener Körper auf vier Beinen
    const lander = (S, x, z, s) => {
      S.push([x, 0, z], s);
      for (let i = 0; i < 4; i++) {
        const a = HP * i + 0.78;
        S.add('cyl', GREY_L, [Math.cos(a) * 0.5, 0.32, Math.sin(a) * 0.5], [0.02, 0.7, 0.02], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]);
        S.add('cyl', GREY_L, [Math.cos(a) * 0.72, 0.02, Math.sin(a) * 0.72], [0.1, 0.04, 0.1]);
      }
      S.add('ico', FOIL, [0, 0.82, 0], [0.5, 0.42, 0.5]);
      S.add('cyl', GREY_D, [0, 0.52, 0], [0.22, 0.16, 0.22]);
      S.add('cone', GREY_L, [0, 0.42, 0], [0.16, 0.2, 0.16], [Math.PI, 0, 0]);
      S.glow('box', 0x7fd4ff, 0.9, [0, 0.9, 0.46], [0.22, 0.14, 0.04]);
      S.pop();
    };
    // Flagge in Erdblau
    const flagge = (S, x, z) => {
      S.add('cyl', GREY_L, [x, 0.5, z], [0.02, 1.0, 0.02]);
      S.add('box', BLUE, [x + 0.25, 0.85, z], [0.5, 0.3, 0.02]);
      S.add('sph', WHITE, [x + 0.2, 0.86, z + 0.015], [0.1, 0.1, 0.02]);
    };

    // nah links: Kuppel, Solarfeld, Flagge
    const a = B.isle(...SPOT.nl, 1.9, GREY, ROCK);
    kuppel(a.S, -0.5, -0.3, 0.7);
    panel(a.S, 0.75, -0.55, 0.8, 0.2);
    panel(a.S, 1.2, 0.05, 0.7, -0.1);
    krater(a.S, 0.15, 0.7, 0.45);
    flagge(a.S, -1.3, 0.45);
    // nah rechts: Landefähre, Krater, Kristalltuff
    const b = B.isle(...SPOT.nr, 2.0, GREY, ROCK);
    lander(b.S, -0.2, -0.2, 1.0);
    krater(b.S, 1.0, 0.5, 0.55);
    krater(b.S, -1.15, 0.55, 0.32);
    tuff(b.S, 1.2, -0.55, 0.8);
    // Mitte links: Antennenfeld, die Schüssel dreht sich
    const c = B.isle(...SPOT.ml, 1.7, GREY, ROCK, { bob: 0.18 });
    mast(c.S, -0.9, -0.2, 1.7);
    mast(c.S, 0.2, -0.7, 1.2);
    kuppel(c.S, 0.8, 0.0, 0.5, 0.9);
    tuff(c.S, -0.5, 0.6, 0.6);
    const dish = B.part(c, [0.3, 0.25, 0.3], (S) => {
      S.add('cyl', GREY_D, [0, 0.25, 0], [0.05, 0.5, 0.05]);
      S.add('half', WHITE, [0, 0.55, 0], [0.5, 0.2, 0.5], [-1.0, 0, 0]);
      S.add('cyl', GREY_L, [0, 0.72, 0.28], [0.015, 0.34, 0.015], [-0.5, 0, 0]);
      S.glow('sph', 0xff4a3a, 2, [0, 0.9, 0.42], 0.045);
    });
    // Mitte rechts: Wohnmodule, Verbindungsröhren, beleuchtete Fenster
    const d = B.isle(...SPOT.mr, 1.8, GREY, ROCK);
    for (const [x, z, s] of [[-0.9, -0.2, 0.55], [0.0, -0.3, 0.7], [0.95, 0.0, 0.5]]) {
      d.S.add('cyl', WHITE, [x, 0.5 * s + 0.1, z], [s, s * 1.0, s], [HP, 0, HP]);
      d.S.add('half', WHITE, [x - s, 0.5 * s + 0.1, z], [s, s, s], [0, 0, HP]);
      d.S.add('half', WHITE, [x + s, 0.5 * s + 0.1, z], [s, s, s], [0, 0, -HP]);
      for (let k = -1; k <= 1; k++) d.S.glow('box', 0xfff0a0, 1.4, [x + k * s * 0.5, 0.5 * s + 0.1, z + s * 0.97], [s * 0.2, s * 0.22, 0.03]);
    }
    d.S.add('cyl', GREY_D, [-0.45, 0.3, -0.25], [0.09, 0.9, 0.09], [HP, 0, HP]);
    panel(d.S, -0.2, 0.75, 0.9);
    const blink = B.part(d, [0.9, 0.95, 0.0], (S) => S.glow('sph', 0xff4a3a, 2.6, [0, 0, 0], 0.08));
    // fern: die große Station: Turm, Ring, Schüssel, Kuppeln
    const f = B.isle(...SPOT.far, 6.0, GREY, ROCK, { sx: 1.25, bob: 0.25 });
    f.S.push([0, 0, -0.4], 2.2);
    f.S.add('cyl', WHITE, [0, 1.5, 0], [0.34, 3.0, 0.34]);
    f.S.add('cyl', GREY_D, [0, 0.2, 0], [0.5, 0.4, 0.5]);
    f.S.add('half', WHITE, [0, 3.0, 0], [0.55, 0.45, 0.55]);
    f.S.glow('sph', 0xff4a3a, 2.4, [0, 3.55, 0], 0.07);
    f.S.add('cyl', GREY_L, [0, 3.35, 0], [0.02, 0.5, 0.02]);
    f.S.add('torus', WHITE, [0, 2.1, 0], [1.2, 1.2, 4], [HP, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const an = (i / 4) * TAU + 0.4;
      f.S.add('cyl', GREY_D, [Math.cos(an) * 0.6, 2.1, Math.sin(an) * 0.6], [0.04, 1.2, 0.04], [HP, -an, HP]);
      f.S.glow('box', 0xfff0a0, 1.4, [Math.cos(an) * 1.2, 2.1, Math.sin(an) * 1.2], [0.14, 0.16, 0.14], [0, -an, 0]);
    }
    f.S.pop();
    for (const [x, z, s] of [[-4.6, -0.8, 1.2], [4.8, -1.0, 1.0], [-2.2, 1.8, 0.9]]) kuppel(f.S, x, z, s);
    for (const [x, z] of [[2.6, 1.4], [3.4, 2.0], [-5.6, 1.6]]) panel(f.S, x, z, 1.4, 0.3);
    krater(f.S, 1.0, 2.8, 1.0);
    krater(f.S, -3.4, 3.0, 0.7);
    lander(f.S, 5.8, 1.2, 1.3);
    tuff(f.S, -6.4, 0.6, 1.4);
    mast(f.S, 3.6, -2.6, 3.2);
    // vorn unten: kleine Brocken
    const g1 = B.isle(...SPOT.fl, 0.75, GREY, ROCK);
    tuff(g1.S, 0, 0, 0.5);
    const g2 = B.isle(...SPOT.fr, 0.7, GREY, ROCK);
    krater(g2.S, 0, 0, 0.35);

    // Sehr große Sterne, die nie ausgehen (auch bei Tag)
    const NS = 46;
    const st = [];
    const sc = [hdrCol(0xffffff, 2.6), hdrCol(0xb8d0ff, 2.6), hdrCol(0xe0c8ff, 2.4)];
    for (let i = 0; i < NS; i++) st.push({ p: at(60 + R() * 960, -30 + R() * 480, -45 - R() * 45), ph: R() * 6, sp: 0.6 + R() * 1.4, c: sc[i % 3] });
    B.motes(NS, 0.62, (i, t, dt, pos, col, boost) => {
      const s = st[i];
      pos[i * 3] = s.p[0]; pos[i * 3 + 1] = s.p[1]; pos[i * 3 + 2] = s.p[2];
      const k = 0.35 + 0.65 * Math.pow(Math.abs(Math.sin(t * s.sp * 0.5 + s.ph)), 2) + boost * 0.5;
      col[i * 3] = s.c[0] * k; col[i * 3 + 1] = s.c[1] * k; col[i * 3 + 2] = s.c[2] * k;
    });
    B.ticks.push((t, dt, env, boost) => {
      dish.rotation.y = t * 0.45 * (1 + boost * 3);
      blink.visible = Math.sin(t * 3.2) > -0.2;
      B.glowMat.color.setScalar(0.95 + 0.06 * Math.sin(t * 1.1) + boost * 0.4);
    });
  },

  // ------------------------------------------------------------ Natur (Mondfundstücke)
  arten: {
    baeume: [['mondbasis-antenne', 3], ['mondbasis-kristalltuff', 3.5], ['mondbasis-kuppel', 2.2], ['mondbasis-flaggenmast', 1.2]],
    pracht: ['mondbasis-prachtkuppel', 'mondbasis-prachtschuessel'],
    pflanzen: [['mondbasis-solarpanel', 3], ['mondbasis-lichtstab', 3], ['mondbasis-knospe', 4]],
    wasser: [],
    felsen: [['fels', 4], ['felsgruppe', 2], ['kiesel', 3], ['mondbasis-krater', 2.5], ['kristall', 1]],
  },
  natur(kit) {
    const { plan, rohr, dreh, kugel, okta, prisma, brocken, kiste, scheibe, band, v3, LAGE } = kit;
    const TAU = Math.PI * 2;
    const metall = [0x6a6c7c, 0xb4b6c4, 0xeceef6];
    const folie = [0x8a6a1a, 0xd8b04a, 0xfff0a0];
    const schuessel = (B, p, r, kipp, F) => {
      B.teil(dreh([[1, 0], [0.94, -0.08], [0.7, -0.24], [0.36, -0.36], [0, -0.4]], B.fern ? 10 : 16), { p, s: r, r: kipp, c: [0xaeb0c0, 0xeceef6], lage: LAGE.glatt, himmel: 0.2 });
      B.teil(rohr([v3(p[0], p[1] - 0.3 * r, p[2]), v3(p[0], p[1] - 0.4 * r, p[2])], [0.03 * r, 0.03 * r], 4, { ringe: 1 }), { c: metall });
    };
    // Antennenmast mit Schüssel und blinkender Spitze
    plan('mondbasis-antenne', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const h = o.pracht ? 3.4 : 2.0 + o.variante * 0.5;
      B.teil(rohr([v3(0, -0.05, 0), v3(0.02, h * 0.5, 0), v3(0, h, 0.02)], (t) => 0.045 * (1 - 0.5 * t) * (1 + 0.8 * Math.max(0, 1 - t / 0.12)), 6, { ringe: 6 }), { c: metall, lage: LAGE.glatt, wind: 0 });
      B.teil(dreh([[0.2, 0], [0.18, 0.1], [0, 0.14]], 8), { s: 1, c: [0x4a4c5c, 0x8a8c9c], lage: LAGE.stein });
      for (let i = 0; i < 3; i++) B.teil(rohr([v3(0, h * (0.35 + i * 0.2), 0), v3(0.28 - i * 0.06, h * (0.35 + i * 0.2), 0)], [0.012, 0.01], 3, { ringe: 1 }), { c: metall, wind: 0.3 });
      schuessel(B, [0.1, h * 0.82, 0.04], 0.34 + o.variante * 0.06, [-0.9, 0.5, 0], F);
      B.teil(kugel(1), { p: [0, h + 0.05, 0.02], s: 0.06, c: 0xff4a3a, glow: 2.6, himmel: 0 });
    });
    // Kristalltuff: hohe, leuchtende Kristalle in Nebelviolett und Erdblau
    plan('mondbasis-kristalltuff', { art: 'baum', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 4 : 6 + o.variante;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = i ? 0.12 + R() * 0.2 : 0, h = i ? 0.4 + R() * 0.8 : 1.5 + o.variante * 0.2, r = i ? 0.07 + R() * 0.05 : 0.15;
        B.teil(prisma(6, 0.55, 1.1), { p: [Math.cos(a) * d, -0.03, Math.sin(a) * d], r: [i ? Math.sin(a) * 0.35 : 0.04, R() * 3, i ? -Math.cos(a) * 0.35 : 0.03], s: [r, h, r], c: i % 2 ? [0x4a2a9a, 0xb08aff, 0xe8dcff] : [0x1a4a9a, 0x6aa8ff, 0xcfe4ff], gy: [0, h], glow: [0.5, 1.5], lage: LAGE.kristall, licht: 0.3, himmel: 0.1 });
      }
      B.teil(brocken(o.variante), { p: [0.05, -0.04, 0], s: [0.4, 0.2, 0.34], c: F.fels, lage: LAGE.stein });
    });
    // Glaskuppel-Gewächshaus
    plan('mondbasis-kuppel', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const R = B.R, s = o.pracht ? 1.7 : 0.8 + o.variante * 0.15;
      B.teil(dreh([[1.08, 0], [1.08, 0.1], [1.0, 0.14]], 14), { s, c: [0x4a4c5c, 0x8a8c9c], lage: LAGE.stein });
      B.teil(dreh([[1, 0.1], [0.96, 0.4], [0.8, 0.7], [0.52, 0.92], [0.2, 1.04], [0, 1.06]], B.fern ? 10 : 18), { s, c: [0x2a7a6a, 0x7fe8d0, 0xe8fff8], glow: [0.5, 0.95], lage: LAGE.kristall, himmel: 0.1 });
      for (let i = 0; i < 4; i++) { // Rippen
        const a = (i / 4) * TAU * 0.5;
        B.teil(kiste(), { p: [0, 0.5 * s, 0], s: [2.1 * s, 0.03 * s, 0.03 * s], r: [Math.cos(a) * 0.0, a, 0], c: metall, glow: 0.2, himmel: 0 });
      }
      if (!B.fern) for (let i = 0; i < 5; i++) { const a = R() * TAU, d = R() * 0.5 * s; B.teil(okta(), { p: [Math.cos(a) * d, 0.22 * s, Math.sin(a) * d], s: [0.06 * s, 0.14 * s, 0.06 * s], c: [0x1a8a3a, 0x8aff7a], glow: 1.2, himmel: 0 }); }
    });
    plan('mondbasis-flaggenmast', { art: 'baum', varianten: 3 }, (B, F, o) => {
      const c = F.stoff[o.variante % F.stoff.length], len = 0.9;
      B.teil(rohr([v3(0, -0.05, 0), v3(0, 2.2, 0)], [0.035, 0.025], 5, { ringe: 2 }), { c: metall });
      const pts = [];
      for (let i = 0; i <= 6; i++) pts.push(v3(0.03 + (i / 6) * len, 1.9, 0));
      B.teil(band(pts, () => 0.5, { ringe: 6, seite: v3(0, 1, 0) }), { c, lage: LAGE.stoff, himmel: 0, fest: true });
      B.teil(kugel(1), { p: [0, 2.26, 0], s: 0.06, c: 0xfff0a0, glow: 1.4, himmel: 0 });
    });
    // Prachtstücke: große Gewächshauskuppel und Funkschüssel mit Turm
    plan('mondbasis-prachtkuppel', { art: 'pracht', varianten: 1 }, (B, F, o) => {
      const R = B.R, s = 2.0;
      B.teil(dreh([[1.12, 0], [1.12, 0.14], [1.02, 0.2]], 20), { s, c: [0x4a4c5c, 0x9a9cac], lage: LAGE.stein });
      B.teil(dreh([[1, 0.14], [0.96, 0.5], [0.8, 0.86], [0.5, 1.14], [0.18, 1.26], [0, 1.28]], 22), { s, c: [0x2a7a6a, 0x7fe8d0, 0xe8fff8], glow: [0.5, 1.0], lage: LAGE.kristall, himmel: 0.1 });
      for (let i = 0; i < 6; i++) B.teil(kiste(), { p: [0, 0.6 * s, 0], s: [2.15 * s, 0.035 * s, 0.035 * s], r: [0, (i / 6) * Math.PI, 0], c: metall, glow: 0.2, himmel: 0 });
      for (let i = 0; i < 14; i++) { const a = R() * TAU, d = R() * 0.6 * s; B.teil(okta(), { p: [Math.cos(a) * d, 0.25 * s, Math.sin(a) * d], s: [0.07 * s, 0.2 * s, 0.07 * s], c: i % 3 ? [0x1a8a3a, 0x8aff7a] : [0x9a2a5a, 0xff8ac4], glow: 1.3, himmel: 0 }); }
      B.teil(kugel(1), { p: [0, 1.28 * s + 0.12, 0], s: 0.1, c: 0xfff0a0, glow: 2.2, himmel: 0 });
    });
    plan('mondbasis-prachtschuessel', { art: 'pracht', varianten: 1 }, (B, F, o) => {
      B.teil(rohr([v3(0, -0.05, 0), v3(0, 2.0, 0), v3(0.1, 3.4, 0)], (t) => 0.2 * (1 - 0.55 * t) * (1 + 0.8 * Math.max(0, 1 - t / 0.1)), 8, { ringe: 8 }), { c: [0xb4b6c4, 0xeceef6], lage: LAGE.glatt });
      B.teil(dreh([[0.5, 0], [0.5, 0.2], [0.3, 0.3]], 12), { s: 1, c: [0x4a4c5c, 0x8a8c9c], lage: LAGE.stein });
      schuessel(B, [0.1, 3.5, 0.1], 1.3, [-1.0, 0.4, 0], F);
      B.teil(rohr([v3(0.1, 3.5, 0.1), v3(0.1, 4.1, 0.5)], [0.03, 0.03], 4, { ringe: 2 }), { c: metall });
      B.teil(kugel(2), { p: [0.1, 4.2, 0.55], s: 0.1, c: 0xff4a3a, glow: 2.8, himmel: 0 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; B.teil(okta(), { p: [Math.cos(a) * 0.62, 0.1, Math.sin(a) * 0.62], s: 0.05, c: i % 2 ? 0x6aa8ff : 0xfff0a0, glow: 2.2, himmel: 0 }); }
    });
    // Pflanzen: kleine Solarpaneele, Lichtstäbe, Kristallknospen
    plan('mondbasis-solarpanel', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      B.teil(rohr([v3(0, -0.02, 0), v3(0, 0.3, 0)], [0.02, 0.015], 4, { ringe: 1 }), { c: metall });
      B.teil(kiste(), { p: [0, 0.34, 0], s: [0.42, 0.025, 0.26], r: [-0.5, o.variante * 0.9, 0], c: [0x1a2a66, 0x3a5ac4], himmel: 0, glow: 0.12 });
    });
    plan('mondbasis-lichtstab', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      const R = B.R;
      for (let i = 0; i < 3; i++) {
        const a = R() * TAU, d = i ? 0.12 : 0, h = 0.4 - i * 0.1 + R() * 0.1;
        B.teil(rohr([v3(Math.cos(a) * d, 0, Math.sin(a) * d), v3(Math.cos(a) * d, h, Math.sin(a) * d)], [0.012, 0.01], 3, { ringe: 1 }), { c: metall });
        B.teil(okta(), { p: [Math.cos(a) * d, h + 0.04, Math.sin(a) * d], s: [0.045, 0.07, 0.045], c: o.variante % 2 ? 0xb08aff : 0x6aa8ff, glow: 1.9, himmel: 0 });
      }
    });
    plan('mondbasis-knospe', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R;
      for (let i = 0; i < 4; i++) {
        const a = R() * TAU, d = i ? 0.06 + R() * 0.1 : 0, h = 0.1 + R() * 0.16;
        B.teil(prisma(5, 0.5, 0.8), { p: [Math.cos(a) * d, -0.01, Math.sin(a) * d], r: [Math.sin(a) * 0.3, R() * 3, 0.1], s: [0.035, h, 0.035], c: (i + o.variante) % 2 ? [0x4a2a9a, 0xe0c8ff] : [0x1a4a9a, 0xbfe0ff], glow: [0.6, 1.4], lage: LAGE.kristall, himmel: 0.1 });
      }
    });
    // Krater: Wall aus Brocken um eine dunkle Mulde
    plan('mondbasis-krater', { art: 'fels', schatten: false, varianten: 2 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 7 : 11, r = 0.5 + o.variante * 0.12;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + R() * 0.3, s = 0.1 + R() * 0.08;
        B.teil(brocken(i % 3), { p: [Math.cos(a) * r, 0, Math.sin(a) * r], s: [s * 1.5, s * 0.7, s * 1.1], r: [0, R() * TAU, 0], c: F.fels, lage: LAGE.stein, licht: 0.3, himmel: 0.2 });
      }
      B.teil(scheibe(10, 0), { p: [0, 0.004, 0], s: r * 0.92, c: [0x2a2c38, 0x3a3c4a], lage: LAGE.stein, himmel: 0 });
    });
  },

  // ------------------------------------------------------------ Ferne: riesige Erde, Station, Krater, Nebel
  ferne(N, A, kit) {
    const { rng, kreis, dreh } = kit;
    const C = (h) => new kit.THREE.Color(h);
    const r = rng(141);
    // Nebelviolett: weiche Wolken im Hintergrund
    for (const [x, y, rx, ry, a] of [[120, 260, 520, 220, 0.22], [880, 520, 460, 180, 0.18], [520, 120, 380, 120, 0.14]]) A.tupfer(196, x, y, rx, ry, C(0x6a3aa0), { a, dunst: 0 });
    // Die Erde: groß, links oben, mit Schattensichel und leuchtender Lufthülle
    const px = 800, py = 330, R = 250;
    A.tupfer(193, px, py, R * 1.28, R * 1.28, C(0x3a7bd8), { a: 0.42, dunst: 0 });
    N.eck(192, kreis(px, py, R, R, 48), { oben: C(0x6aa8f0), unten: C(0x1a4aa8), dunst: 0.08 });
    // Landmassen: unregelmäßige Flecken, in die Kugel gedrückt
    const land = (cx, cy, rad, col) => {
      const pts = [];
      const n = 11;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const k = rad * (0.6 + r() * 0.7);
        let x = cx + Math.cos(a) * k;
        let y = cy + Math.sin(a) * k * 0.8;
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
        if (d > R * 0.94) { x = px + (dx / d) * R * 0.94; y = py + (dy / d) * R * 0.94; }
        pts.push([x, y]);
      }
      N.eck(191, pts, { oben: col, unten: C(0x2a7a4a), dunst: 0.08 });
    };
    land(px - 70, py - 60, 80, C(0x5ab070));
    land(px + 60, py + 40, 70, C(0x8aa860));
    land(px - 20, py + 130, 50, C(0x4a9a60));
    land(px + 110, py - 100, 44, C(0xe8f0f8));
    // Wolkenbänder
    for (let i = 0; i < 6; i++) N.tupfer(190, px - R * 0.8 + r() * R * 1.6, py - R * 0.7 + r() * R * 1.4, 50 + r() * 40, 8 + r() * 6, C(0xffffff), { a: 0.5, dunst: 0.05, mx: 20, tempo: 0.01, ph: r() });
    // Schattensichel auf der abgewandten Seite
    N.eck(189, [...kreis(px, py, R, R, 26, -Math.PI * 0.42, Math.PI * 0.58), ...kreis(px - R * 0.4, py + R * 0.1, R * 0.9, R * 1.0, 26, Math.PI * 0.5, -Math.PI * 0.38)], { oben: C(0x04041a), dunst: 0.04, a: 0.62 });
    // Stadtlichter auf der Nachtseite
    for (let i = 0; i < 8; i++) A.tupfer(188, px - R * 0.62 + r() * R * 0.3, py + (r() - 0.3) * R * 0.9, 4, 4, C(0xffe08a).multiplyScalar(0.8), { a: 0.6, glow: 1, ph: r(), dunst: 0 });
    // Sternschnuppe und Sterne gibt der Himmel selbst; hier ein paar helle Punkte mehr
    for (let i = 0; i < 30; i++) A.tupfer(197, -100 + r() * 1280, -20 + r() * 560, 4, 4, C(r() < 0.5 ? 0xffffff : 0xb8d0ff).multiplyScalar(0.8), { a: 0.7, glow: 1, ph: r(), dunst: 0 });
    // Mondhorizont: Kraterkamm
    const kamm = (x) => 640 - 60 * Math.sin(x / 260 + 0.6) - 26 * Math.sin(x / 90 + 2) - 14 * Math.max(0, Math.sin(x / 41)) ;
    N.kamm(130, kamm, { oben: C(0x6c6e7e), unten: C(0x3a3c4c), dunst: 0.18, a: 0.95, tief: 260 });
    // kleine Raumstation über dem Horizont: Ring, Rumpf, Solarflügel
    const sx = 300, sy = 470;
    N.eck(150, kreis(sx, sy, 44, 12, 18), { oben: C(0xe6eaf4), unten: C(0x9a9cb0), dunst: 0.2 });
    N.eck(150, [[sx - 8, sy - 14], [sx + 8, sy - 14], [sx + 8, sy + 14], [sx - 8, sy + 14]], { oben: C(0xe6eaf4), unten: C(0xb0b2c4), dunst: 0.2 });
    for (const sg of [-1, 1]) N.eck(150, [[sx + sg * 14, sy - 6], [sx + sg * 78, sy - 12], [sx + sg * 78, sy + 12], [sx + sg * 14, sy + 6]], { oben: C(0x3a5ac4), unten: C(0x1a2a66), dunst: 0.2 });
    A.tupfer(149, sx, sy, 6, 6, C(0xff4a3a).multiplyScalar(0.9), { a: 0.8, glow: 1, ph: 0.3, dunst: 0 });
    N.kamm(104, (x) => 760 - 36 * Math.sin(x / 190 + 4) - 16 * Math.sin(x / 55 + 1) - 12 * Math.max(0, Math.sin(x / 33 + 2)), { oben: C(0x7a7c8c), unten: C(0x4a4c5c), dunst: 0.1, a: 0.95, tief: 260 });
  },

  // ------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0x8e909c, 0x6e707e], glow: 0x6aa8ff, css: '#8fc0ff' },
    features: [
      [['half', 0, 0xb4b6c2, 1, -0.2, 0, 0.1, 0.34, 0.12, 0.3], ['cyl', 0, 0x3a3c4a, 1, -0.2, 0.014, 0.1, 0.24, 0.028, 0.24], ['half', 0, 0xb4b6c2, 1, 0.3, 0, -0.2, 0.18, 0.08, 0.16]],
      [['cyl', 0, 0xe6eaf4, 1, 0, 0.06, 0, 0.36, 0.12, 0.36], ['half', 1, 0x9fe8ff, 1.0, 0, 0.12, 0, 0.34, 0.3, 0.34], ['sph', 1, 0xfff0a0, 1.5, 0, 0.1, 0.34, 0.06, 0.08, 0.03]],
      [['cyl', 0, 0xb4b6c4, 1, 0, 0.3, 0, 0.03, 0.6, 0.03], ['half', 0, 0xe6eaf4, 1, 0.08, 0.5, 0, 0.2, 0.08, 0.2], ['sph', 1, 0xff4a3a, 2.0, 0, 0.62, 0, 0.04, 0.04, 0.04]],
      [['cyl', 0, 0x1a2a66, 1, 0, 0.16, 0, 0.3, 0.02, 0.2], ['cyl', 0, 0xb4b6c4, 1, 0, 0.08, 0, 0.025, 0.16, 0.025], ['cyl', 0, 0x3a5ac4, 1, 0.28, 0.12, 0.1, 0.16, 0.02, 0.12]],
      [['octa', 1, 0x6aa8ff, 1.2, 0, 0.28, 0, 0.1, 0.34, 0.1], ['octa', 1, 0xb08aff, 1.2, 0.2, 0.18, 0.08, 0.07, 0.22, 0.07], ['octa', 1, 0x6aa8ff, 1.1, -0.16, 0.14, -0.1, 0.06, 0.18, 0.06]],
    ],
  },
  // ------------------------------------------------------------ Bosse (in der Reihenfolge von daten.js)
  bosse: [
    // Akku-Anton: ein Akku mit Anzeige "1 %", am Anfang noch voll da
    (rig, kit) => {
      const { GEO, add, hose, brow } = kit;
      const { body, M } = rig;
      const shell = M(0x3a4a5e, { roughness: 0.4 });
      const shellL = M(0x5a6e88, { roughness: 0.4 });
      const metal = rig.metalM(0xc4c8d4);
      const screen = M(0x10141c, { roughness: 0.2 });
      const cellOff = M(0x3a1c1c, { roughness: 0.5 });
      const cable = M(0x1c1c26, { roughness: 0.5 });
      const lit = rig.weakM(0xff3a2a, 0.7);
      const plug = M(0xff7a2a, { roughness: 0.4 });
      for (const s of [-1, 1]) add(body, GEO.cyl, shell, [s * 0.4, 0.2, 0.05], [0.24, 0.4, 0.24]);
      add(body, GEO.box, shell, [0, 1.2, 0], [1.5, 1.9, 1.0]);
      add(body, GEO.box, shellL, [0, 2.17, 0], [1.54, 0.1, 1.04]);
      add(body, GEO.cyl, metal, [0, 2.32, 0], [0.3, 0.2, 0.3]);
      add(body, GEO.box, metal, [0, 2.32, 0.31], [0.22, 0.05, 0.02]);
      add(body, GEO.box, metal, [0, 2.32, 0.31], [0.05, 0.22, 0.02]);
      add(body, GEO.box, screen, [0, 1.0, 0.505], [1.0, 0.62, 0.05]);
      const cells = [];
      for (let i = 0; i < 4; i++) cells.push(add(body, GEO.box, i ? cellOff : lit, [-0.33 + i * 0.22, 1.0, 0.54], [0.16, 0.42, 0.04]));
      add(body, GEO.box, metal, [0.56, 1.0, 0.54], [0.04, 0.2, 0.04]);
      rig.weakParts.push(cells[0]);
      rig.weakSpot(body, [0, 1.0, 0.58], [0, 0, 1], 0.42);
      rig.lightGain = 0.6;
      const brows = [];
      for (const s of [-1, 1]) {
        rig.eye(body, [s * 0.34, 1.7, 0.5], 0.21, 0xffe14a);
        brows.push(brow(body, metal, [s * 0.34, 1.98, 0.55], s, 0.3));
      }
      // Kabel-Arme mit Steckern
      for (const s of [-1, 1]) {
        hose(body, cable, [[s * 0.75, 1.55, 0], [s * 1.1, 1.3, 0.15], [s * 1.35, 0.8, 0.3], [s * 1.25, 0.45, 0.5]], 0.07);
        add(body, GEO.box, plug, [s * 1.25, 0.4, 0.55], [0.16, 0.22, 0.12]);
        for (const d of [-1, 1]) add(body, GEO.box, metal, [s * 1.25 + d * 0.04, 0.26, 0.55], [0.025, 0.1, 0.03]);
      }
      hose(body, cable, [[0.3, 0.5, -0.5], [0.8, 0.12, -0.9], [1.2, 0.05, -0.6], [1.0, 0.05, -0.2]], 0.06);
      rig.plaster(body, [-0.5, 1.55, 0.5], [-0.3, 0.2, 1], 0.4, 0.34, 0.75, true);
      rig.crack(body, [0.45, 0.45, 0.51], [0.2, 0, 1], 0.2, 0.5, 0.5);
      rig.addStars(body, [0, 2.9, 0], 0.4);
      rig.custom = (st) => {
        rig.sy = 1 + 0.02 * Math.sin(st.ph * 2.3);
        // Anzeige flackert: "1 %" kurz vorm Ausgehen
        cells[0].scale.y = 0.42 * (0.78 + 0.22 * Math.sin(st.t * (7 + st.rageK * 6)));
        for (const b of brows) b.rotation.z = b.userData.s * (0.35 + 0.25 * st.rageK);
      };
    },
    // Meteor-Mia: Gesteinsbrocken mit Glutschweif, verglüht dreimal kurz
    (rig, kit) => {
      const { GEO, add, group, hose, spike, brow, rng } = kit;
      const { body, M } = rig;
      const rnd = rng(1414);
      const rock = M(0x6a5a52, { roughness: 0.8 });
      const rockL = M(0x8a7a6e, { roughness: 0.8 });
      const dark = M(0x2a221e, { roughness: 0.9 });
      const heat = rig.glowM(0xff7a1a, 1.5);
      const core = rig.weakM(0xffa23a, 0.9);
      const tailOut = rig.fx(0xff6a1a, 0.6, 1.4).m; // .m: rig.fx liefert den Eintrag, das Material steckt darin (ohne .m blieb der Schweif unsichtbar)
      const tailIn = rig.fx(0xffd24a, 0.75, 1.8).m;
      const eyeBrow = M(0x2a221e);
      const ball = group(body, [0, 1.15, 0]);
      add(ball, GEO.sph, rock, [0, 0, 0], [0.98, 0.95, 0.95]);
      add(ball, GEO.sph, rockL, [0, -0.2, 0.3], [0.7, 0.55, 0.6]);
      for (let i = 0; i < 9; i++) { // Brocken und Krater
        const a = rnd() * 6.283, e = (rnd() - 0.5) * 2.0, c = Math.cos(e), n = [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c];
        if (n[2] > 0.5 && Math.abs(n[0]) < 0.45 && n[1] > -0.3 && n[1] < 0.5) continue; // Gesicht frei halten
        const g = group(ball, [n[0] * 0.95, n[1] * 0.92, n[2] * 0.92]);
        kit.orient(g, n);
        if (i % 2) add(g, GEO.octa, rock, [0, 0, 0.05], [0.18 + rnd() * 0.1, 0.16, 0.14]);
        else add(g, GEO.sph, dark, [0, 0, 0], [0.2 + rnd() * 0.08, 0.2, 0.05]);
      }
      for (const pts of [[[-0.9, 0.5, 0.2], [-0.5, 0.75, 0.55], [-0.1, 0.9, 0.55]], [[0.9, 0.2, 0.3], [0.8, -0.1, 0.55], [0.55, -0.5, 0.7]], [[-0.6, -0.55, 0.55], [-0.2, -0.75, 0.6], [0.2, -0.85, 0.5]]]) hose(ball, heat, pts, 0.028, 10);
      for (const s of [-1, 1]) {
        rig.eye(ball, [s * 0.32, 0.2, 0.8], 0.2, 0xfff2a0);
        const b = brow(ball, eyeBrow, [s * 0.32, 0.48, 0.84], -s, 0.28);
        b.rotation.z = -s * 0.4;
      }
      add(ball, GEO.box, dark, [0, -0.2, 0.9], [0.4, 0.07, 0.05]);
      const orb = add(ball, GEO.sph, core, [0, -0.52, 0.8], 0.2);
      rig.weakParts.push(orb);
      rig.weakSpot(ball, [0, -0.5, 0.86], [0, 0, 1], 0.3);
      // Schweif: Kegel nach hinten oben, flackert
      const tail = group(body, [0, 1.5, -0.4]);
      const cones = [spike(tail, tailOut, [0, 0.3, -0.7], [0, 0.55, -1], 0.7, 2.6), spike(tail, tailIn, [0, 0.2, -0.5], [0, 0.5, -1], 0.42, 1.8), spike(tail, tailOut, [-0.55, 0.0, -0.5], [-0.6, 0.5, -1], 0.34, 1.6), spike(tail, tailOut, [0.55, 0.0, -0.5], [0.6, 0.5, -1], 0.34, 1.6)];
      const sparks = [];
      for (let i = 0; i < 5; i++) sparks.push(add(body, GEO.octa, heat, [0, 0, 0], [0.07, 0.1, 0.07]));
      rig.plaster(ball, [0.6, 0.55, 0.7], [0.6, 0.6, 0.7], -0.3, 0.32, 0.6, true);
      rig.addStars(body, [0, 2.6, 0], 0.4);
      rig.custom = (st) => {
        rig.lift = 0.1 + 0.1 * Math.sin(st.ph * 2.0);
        ball.rotation.y = 0.12 * Math.sin(st.ph * 0.9);
        tail.scale.set(1, 1 + 0.12 * Math.sin(st.t * 9) + 0.06 * Math.sin(st.t * 17) + st.weakK * 0.3, 1);
        sparks.forEach((s, i) => {
          const a = st.ph * (1.4 + i * 0.2) + i * 1.26;
          s.position.set(Math.cos(a) * 1.35, 1.1 + Math.sin(a * 1.3 + i) * 0.7, Math.sin(a) * 1.0);
          s.rotation.y = st.ph * 3;
        });
        orb.scale.setScalar(0.2 * (0.9 + 0.25 * st.pulse + 0.4 * st.weakK));
      };
    },
    // Schwerelos-Sepp: Astronaut, der schwebt und treibt
    (rig, kit) => {
      const { GEO, add, group, hose, bar, brow } = kit;
      const { body, M } = rig;
      const suit = M(0xf2f4fa, { roughness: 0.45 });
      const suitD = M(0xa0a8c0, { roughness: 0.5 });
      const orange = M(0xff7a2a, { roughness: 0.4 });
      const visor = M(0x1a2048, { roughness: 0.12, metalness: 0.6 });
      const gold = rig.metalM(0xd8b04a);
      const panel = M(0x1c1e2c, { roughness: 0.4 });
      const btn = rig.weakM(0x5ae0ff, 0.8);
      const btn2 = rig.glowM(0xff4a6a, 1.2);
      const tool = rig.metalM(0xa4acbc);
      const drift = group(body, [0, 0.5, 0]);
      rig.tilt = drift;
      add(drift, GEO.sph, suit, [0, 1.0, 0], [0.7, 0.8, 0.56]);
      add(drift, GEO.sph, suit, [0, 1.9, 0], 0.62);
      add(drift, GEO.torus, gold, [0, 1.52, 0], [0.5, 0.5, 1.6], [Math.PI / 2, 0, 0]);
      add(drift, GEO.sph, visor, [0, 1.92, 0.4], [0.5, 0.42, 0.3]);
      add(drift, GEO.torus, gold, [0, 1.92, 0.5], [0.52, 0.44, 1.0]);
      for (const s of [-1, 1]) {
        rig.eye(drift, [s * 0.18, 1.94, 0.62], 0.11, 0x9fe8ff);
        brow(drift, suitD, [s * 0.18, 2.1, 0.7], s, 0.2);
      }
      add(drift, GEO.box, suitD, [0, 1.15, -0.55], [0.8, 1.0, 0.42]);
      for (const s of [-1, 1]) add(drift, GEO.cyl, orange, [s * 0.25, 0.55, -0.55], [0.1, 0.2, 0.1]);
      // Arme und Beine, locker gespreizt
      const arms = group(drift);
      for (const s of [-1, 1]) {
        bar(arms, suit, [s * 0.6, 1.3, 0], [s * 1.2, 1.55, 0.15], 0.22);
        add(arms, GEO.sph, suitD, [s * 1.3, 1.6, 0.18], 0.17);
        bar(drift, suit, [s * 0.3, 0.4, 0], [s * 0.55, -0.15, 0.25], 0.26);
        add(drift, GEO.sph, suitD, [s * 0.58, -0.22, 0.3], [0.2, 0.15, 0.3]);
      }
      // Brustfeld mit Knöpfen
      add(drift, GEO.box, panel, [0, 1.05, 0.52], [0.5, 0.34, 0.06]);
      const b1 = add(drift, GEO.sph, btn, [-0.14, 1.05, 0.58], 0.07);
      add(drift, GEO.sph, btn2, [0.06, 1.05, 0.58], 0.05);
      add(drift, GEO.sph, btn2, [0.18, 1.05, 0.58], 0.05);
      rig.weakParts.push(b1);
      rig.weakSpot(drift, [0, 1.05, 0.62], [0, 0, 1], 0.36);
      // Halteseil, in Schleifen
      hose(drift, orange, [[0, 0.8, -0.8], [0.7, 0.2, -1.0], [1.2, 1.1, -0.8], [0.9, 2.1, -0.5], [0.3, 2.7, -0.3]], 0.035, 30);
      // Werkzeuge schweben mit
      const tools = [];
      for (let i = 0; i < 3; i++) {
        const g = group(body);
        add(g, GEO.box, tool, [0, 0, 0], [0.34, 0.07, 0.05]);
        add(g, GEO.torus, tool, [0.2, 0, 0], [0.09, 0.09, 1.2]);
        tools.push(g);
      }
      rig.plaster(drift, [-0.45, 1.3, 0.45], [-0.5, 0.2, 1], 0.4, 0.3, 0.6, true);
      rig.addStars(drift, [0, 2.8, 0], 0.4);
      rig.custom = (st) => {
        rig.lift = 0.3 + 0.2 * Math.sin(st.ph * 1.4);
        drift.rotation.y = 0.28 * Math.sin(st.ph * 0.7);
        arms.rotation.z = 0.12 * Math.sin(st.ph * 1.9);
        tools.forEach((g, i) => {
          const a = st.ph * 0.8 + i * 2.1;
          g.position.set(Math.cos(a) * 1.7, 1.6 + Math.sin(a * 1.4) * 0.5 + rig.lift, Math.sin(a) * 0.9);
          g.rotation.set(a, a * 1.3, a * 0.7);
        });
      };
    },
    // Der Käsemond: ein Mond voller Löcher, grinst
    (rig, kit) => {
      const { GEO, add, group, brow, orient } = kit;
      const { body, M } = rig;
      const cheese = M(0xf2c84a, { roughness: 0.55 });
      const rim = M(0xffe48a, { roughness: 0.55 });
      const hole = M(0xb07a1a, { roughness: 0.9 });
      const mouth = M(0x3a1a1a, { roughness: 0.5 });
      const tooth = M(0xfffbf0, { roughness: 0.3 });
      const brown = M(0x6a4210, { roughness: 0.6 });
      const nose = rig.weakM(0xffe27a, 0.8);
      const moon = group(body, [0, 1.55, 0]);
      add(moon, GEO.sph, cheese, [0, 0, 0], [1.38, 1.32, 1.3]);
      const spot = (n, s) => {
        const l = Math.hypot(...n);
        const u = n.map((v) => v / l);
        const g = group(moon, [u[0] * 1.3 * 0.97, u[1] * 1.27 * 0.97, u[2] * 1.26 * 0.97]);
        orient(g, u);
        add(g, GEO.sph, rim, [0, 0, -0.02], [s * 1.18, s * 1.18, s * 0.2]);
        add(g, GEO.sph, hole, [0, 0, 0.0], [s, s, s * 0.26]);
      };
      for (const [n, s] of [[[0.9, 0.5, 0.2], 0.28], [[-0.85, 0.55, 0.3], 0.22], [[0.95, -0.2, 0.2], 0.2], [[-0.9, -0.35, 0.25], 0.3], [[0.5, 0.9, 0.1], 0.2], [[-0.3, 0.95, 0.1], 0.18], [[0.4, -0.85, 0.2], 0.24], [[-0.5, -0.8, 0.3], 0.16], [[0.0, 0.5, -1], 0.3], [[0.8, 0.1, -0.7], 0.3], [[-0.8, 0.2, -0.7], 0.25]]) spot(n, s);
      for (const s of [-1, 1]) {
        rig.eye(moon, [s * 0.5, 0.35, 1.08], 0.3, 0x7a4a10);
        brow(moon, brown, [s * 0.5, 0.78, 1.12], s, 0.5);
      }
      const orb = add(moon, GEO.sph, nose, [0, 0.0, 1.28], [0.2, 0.2, 0.16]);
      rig.weakParts.push(orb);
      rig.weakSpot(moon, [0, 0.0, 1.38], [0, 0, 1], 0.34);
      // breites Grinsen: dunkler Bogen, oben die Zähne
      const grin = group(moon);
      const curve = (x) => -0.45 + 0.42 * (x / 0.8) ** 2;
      for (let i = 0; i <= 10; i++) {
        const x = -0.8 + (i / 10) * 1.6, y = curve(x), z = Math.sqrt(Math.max(0.05, 1.28 * 1.28 - x * x - y * y)) * 0.97;
        add(grin, GEO.sph, mouth, [x, y, z], [0.13, 0.13, 0.08]);
        if (i > 0 && i < 10) add(grin, GEO.box, tooth, [x, y + 0.1, z + 0.02], [0.11, 0.14, 0.05]);
      }
      // der zweite Mond erscheint in der zweiten Phase
      const moon2 = group(body, [1.9, 2.5, 0.2]);
      add(moon2, GEO.sph, cheese, [0, 0, 0], 0.55);
      add(moon2, GEO.sph, hole, [-0.3, 0.2, 0.4], [0.14, 0.14, 0.05]);
      for (const s of [-1, 1]) rig.eye(moon2, [s * 0.2, 0.08, 0.46], 0.12, 0x7a4a10);
      add(moon2, GEO.box, mouth, [0, -0.2, 0.5], [0.3, 0.06, 0.05]);
      moon2.visible = false;
      let k2 = 0;
      rig.plaster(moon, [-0.9, 0.7, 0.8], [-0.7, 0.5, 0.8], 0.5, 0.4, 0.6, true);
      rig.addStars(body, [0, 3.35, 0], 0.5);
      rig.custom = (st) => {
        rig.lift = 0.1 * Math.sin(st.ph * 1.3);
        body.rotation.y = 0.1 * Math.sin(st.ph * 0.8);
        grin.scale.y = 1 + 0.08 * Math.sin(st.ph * 2.6);
        k2 += ((st.phase2 ? 1 : 0) - k2) * (1 - Math.exp(-(st.dt ?? 0.016) * 5)); // nach der Zeit, nicht je Bild
        moon2.visible = k2 > 0.02;
        moon2.scale.setScalar(Math.max(0.001, k2));
        const a = st.ph * 0.7;
        moon2.position.set(Math.cos(a) * 1.9, 2.5 + Math.sin(a * 1.5) * 0.25, Math.sin(a) * 0.9 + 0.2);
        orb.scale.set(0.2, 0.2, 0.16).multiplyScalar(0.9 + 0.2 * st.pulse + 0.4 * st.weakK);
      };
    },
  ],

  // ------------------------------------------------------------ Beute (Waffe, Helm, Rüstung, Talisman je Boss)
  beute: [
    // Akku-Anton
    (kit) => {
      const { p, GEO, FLAT, tube, around } = kit;
      const BODY = 0x3a4a5e, LIGHT = 0xe8ecf4, METAL = 0xc4c8d4, RED = 0xff3a2a;
      return {
        nick: ['Powerbank-Keule', 'Batteriedeckel', 'Akkupack-Panzer', 'Ein-Prozent-Anzeige'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x2a2a34, [0, 0.2, 0], [0.04, 0.4, 0.04]),
            p(GEO.box, BODY, [0, 0.72, 0], [0.26, 0.58, 0.16]),
            p(GEO.box, LIGHT, [0, 0.72, 0.085], [0.2, 0.42, 0.01]),
            p(GEO.cyl, METAL, [0, 1.06, 0], [0.07, 0.06, 0.07]),
            p(GEO.box, RED, [0, 0.58, 0.095], [0.14, 0.07, 0.015]),
            p(GEO.box, null, [0, 0.8, 0.095], [0.14, 0.07, 0.02], [0, 0, 0], 't'),
            p(GEO.box, null, [0, 0.92, 0.095], [0.14, 0.07, 0.02], [0, 0, 0], 'g'),
            p(GEO.torus, 0xff7a2a, [0.17, 0.2, 0], [0.12, 0.12, 1.2]),
            p(GEO.octa, null, [0, 1.16, 0], [0.05, 0.07, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.78, 0], r: 0.34 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            p(GEO.cyl, BODY, [0, c * 0.45 + 0.02, 0], [1.06, c * 0.9 + 0.04, 1.06]),
            p(GEO.cyl, METAL, [0, c * 0.9 + 0.12, 0], [0.34, 0.14, 0.34]),
            p(GEO.box, LIGHT, [0, c * 0.5, 1.07], [0.5, c * 0.5, 0.03]),
            p(GEO.cyl, null, [0, 0.1, 0], [1.09, 0.12, 1.09], [0, 0, 0], 't'),
            p(GEO.box, null, [0, c * 0.5, 1.1], [0.14, c * 0.3, 0.03], [0, 0, 0], 'g'),
            p(GEO.sph, null, [0, c * 0.9 + 0.24, 0], [0.12, 0.04, 0.12], [0, 0, 0], 'x'),
          ],
          lift: 0.14 - c * 0.18,
          spark: { c: [0, c * 0.7, 0], r: 1.4 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), BODY),
              p(GEO.box, LIGHT, [0, h * 0.5, R(h * 0.5) * 1.04], [0.62, h * 0.42, 0.05], [-Math.atan((t - 1) / h), 0, 0]),
              p(GEO.box, RED, [-0.18, h * 0.5, R(h * 0.5) * 1.07], [0.14, h * 0.28, 0.03], [-Math.atan((t - 1) / h), 0, 0]),
              p(GEO.torus, METAL, [0, h * 0.82, 0], [R(h * 0.82) * 1.04, R(h * 0.82) * 1.04, 1.2], FLAT),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.box, null, [0.08, h * 0.5, R(h * 0.5) * 1.08], [0.14, h * 0.28, 0.03], [-Math.atan((t - 1) / h), 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.box, BODY, [0, 0, 0], [0.5, 0.3, 0.08]),
          p(GEO.box, METAL, [0.3, 0, 0], [0.07, 0.14, 0.07]),
          p(GEO.box, RED, [-0.16, 0, 0.05], [0.09, 0.2, 0.03]),
          p(GEO.box, null, [0.04, 0, 0.05], [0.09, 0.2, 0.03], [0, 0, 0], 't'),
          p(GEO.box, null, [0.2, 0, 0.05], [0.09, 0.2, 0.03], [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.26, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
    // Meteor-Mia
    (kit) => {
      const { p, GEO, FLAT, tube, dome, domePt } = kit;
      const ROCK = 0x6a5a52, ROCK_D = 0x2a221e, HEAT = 0xff7a1a;
      return {
        nick: ['Meteoriten-Keule', 'Glühhelm', 'Kraterpanzer', 'Sternschnuppe'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x4a3a30, [0, 0.28, 0], [0.04, 0.56, 0.04]),
            p(GEO.sph, ROCK, [0, 0.78, 0], [0.24, 0.26, 0.24]),
            p(GEO.octa, ROCK_D, [0.16, 0.86, 0.1], [0.1, 0.08, 0.08]),
            p(GEO.octa, 0x8a7a6e, [-0.14, 0.7, 0.12], [0.09, 0.09, 0.08]),
            p(GEO.sph, ROCK_D, [0.0, 0.82, 0.22], [0.1, 0.1, 0.03]),
            p(GEO.cone, HEAT, [0, 1.02, -0.1], [0.12, 0.26, 0.1], [0.4, 0, 0]),
            p(GEO.cyl, null, [0, 0.52, 0], [0.065, 0.05, 0.065], [0, 0, 0], 't'),
            p(GEO.sph, null, [0.12, 0.7, 0.2], 0.04, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.2, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.8, 0], r: 0.4 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(ROCK, c),
            p(GEO.torus, null, [0, 0.02, 0], [1.07, 1.07, 0.8], FLAT, 't'),
            ...[[0.8, 0.9], [-1.0, 0.8], [2.4, 1.0], [-2.3, 0.7]].map(([th, ph]) => p(GEO.sph, ROCK_D, domePt(c, th, ph), [0.12, 0.08, 0.12])),
            p(GEO.octa, 0x8a7a6e, domePt(c, 0, 0.4), [0.14, 0.12, 0.14]),
            ...[-0.5, 0, 0.5].map((a) => p(GEO.sph, null, [Math.sin(a) * 1.1, 0.06, Math.cos(a) * 1.1], [0.07, 0.1, 0.05], [0, a, 0], 'g')),
            p(GEO.cone, HEAT, [0, c * 1.1 + 0.15, -0.35], [0.18, 0.4, 0.14], [-0.5, 0, 0]),
            p(GEO.cone, null, [0, c * 1.1 + 0.25, -0.55], [0.12, 0.34, 0.1], [-0.7, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), ROCK),
              ...[[0.2, 0.7], [-0.6, 0.35], [0.8, 0.3], [-1.1, 0.7], [0, 0.25]].map(([a, y]) => p(GEO.sph, ROCK_D, [Math.sin(a) * R(h * y) * 1.04, h * y, Math.cos(a) * R(h * y) * 1.04], [0.22, 0.18, 0.05], [0, a, 0])),
              p(GEO.octa, 0x8a7a6e, [-0.7, h * 0.55, R(h * 0.55) * 1.0], [0.16, 0.14, 0.12]),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              ...[[0.2, 0.7], [-0.6, 0.35]].map(([a, y]) => p(GEO.sph, null, [Math.sin(a) * R(h * y) * 1.07, h * y, Math.cos(a) * R(h * y) * 1.07], 0.07, [0, 0, 0], 'g')),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.octa, 0xffe48a, [0, 0, 0], [0.26, 0.34, 0.1]),
          p(GEO.cone, HEAT, [-0.3, 0.2, 0], [0.12, 0.5, 0.06], [0, 0, 1.0]),
          p(GEO.cone, null, [-0.22, 0.12, 0], [0.07, 0.42, 0.04], [0, 0, 1.0], 't'),
          p(GEO.sph, null, [0, 0, 0.08], [0.1, 0.14, 0.05], [0, 0, 0], 'g'),
          p(GEO.sph, null, [0.2, 0.2, 0], 0.045, [0, 0, 0], 'x'),
        ],
      };
    },
    // Schwerelos-Sepp
    (kit) => {
      const { p, GEO, FLAT, tube, dome, STEEL, STEEL_D } = kit;
      const SUIT = 0xf2f4fa, SUIT_D = 0xa0a8c0, ORANGE = 0xff7a2a, VISOR = 0x1a2048, GOLD = 0xd8b04a;
      return {
        nick: ['Schwebe-Schlüssel', 'Astronautenhelm', 'Raumanzug', 'Schwebe-Anhänger'],
        waffe: () => ({
          parts: [
            p(GEO.box, STEEL, [0, 0.42, 0], [0.07, 0.8, 0.035]),
            p(GEO.torus, STEEL, [0, 0.9, 0], [0.13, 0.13, 1.2]),
            p(GEO.box, STEEL_D, [0, 1.0, 0], [0.09, 0.1, 0.04]),
            p(GEO.torus, STEEL, [0, 0.02, 0], [0.1, 0.1, 1.2]),
            p(GEO.box, ORANGE, [0, 0.2, 0], [0.09, 0.3, 0.05]),
            p(GEO.cyl, null, [0, 0.62, 0], [0.06, 0.05, 0.05], [0, 0, 0], 't'),
            p(GEO.sph, null, [0, 0.88, 0.04], 0.035, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.16, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.9, 0], r: 0.3 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(SUIT, c),
            p(GEO.sph, VISOR, [0, c * 0.4, 0.62], [0.66, c * 0.5, 0.52]),
            p(GEO.torus, null, [0, 0.02, 0], [1.07, 1.07, 0.9], FLAT, 't'),
            p(GEO.torus, GOLD, [0, c * 0.4, 0.78], [0.62, c * 0.46, 1.0]),
            p(GEO.cyl, SUIT_D, [0.8, c * 0.4, 0.1], [0.12, 0.2, 0.12], FLAT),
            p(GEO.sph, null, [-0.7, c * 0.8, 0.1], 0.1, [0, 0, 0], 'g'),
            p(GEO.cyl, null, [0.55, c * 1.1, -0.1], [0.025, 0.4, 0.025], [0, 0, 0.3], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), SUIT),
              p(GEO.box, VISOR, [0, h * 0.58, R(h * 0.58) * 1.05], [0.5, h * 0.24, 0.05], [-Math.atan((t - 1) / h), 0, 0]),
              p(GEO.sph, ORANGE, [-0.14, h * 0.58, R(h * 0.58) * 1.1], 0.05),
              p(GEO.torus, ORANGE, [0, h * 0.3, 0], [R(h * 0.3) * 1.04, R(h * 0.3) * 1.04, 1.4], FLAT),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.sph, null, [0.1, h * 0.58, R(h * 0.58) * 1.12], 0.05, [0, 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.torus, null, [0, 0, 0], [0.3, 0.3, 0.6], [0, 0, 0], 't'),
          p(GEO.sph, 0x9fd8ff, [0, 0, 0], [0.2, 0.2, 0.1]),
          p(GEO.octa, SUIT, [0.38, 0.22, 0], [0.06, 0.06, 0.04]),
          p(GEO.octa, SUIT_D, [-0.36, -0.2, 0], [0.05, 0.05, 0.04]),
          p(GEO.sph, null, [0, 0, 0.08], [0.1, 0.1, 0.05], [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.38, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
    // Der Käsemond
    (kit) => {
      const { p, GEO, FLAT, tube, dome, domePt, STEEL } = kit;
      const CHEESE = 0xf2c84a, CHEESE_L = 0xffe48a, HOLE = 0xb07a1a, WAX = 0xd8342a;
      return {
        nick: ['Käsemesser', 'Käsekeil-Helm', 'Rindenpanzer', 'Mondscheibe'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x6a4210, [0, 0.16, 0], [0.04, 0.32, 0.04]),
            p(GEO.box, STEEL, [0, 0.66, 0], [0.18, 0.72, 0.02]),
            p(GEO.cone, STEEL, [0, 1.08, 0], [0.09, 0.12, 0.012]),
            p(GEO.cyl, 0x2a2a34, [0, 0.74, 0.012], [0.03, 0.01, 0.03], FLAT),
            p(GEO.cyl, 0x2a2a34, [0, 0.58, 0.012], [0.03, 0.01, 0.03], FLAT),
            p(GEO.sph, CHEESE, [0.17, 1.12, 0], [0.14, 0.12, 0.1]),
            p(GEO.sph, HOLE, [0.2, 1.14, 0.08], [0.04, 0.04, 0.02]),
            p(GEO.cyl, null, [0, 0.34, 0], [0.07, 0.05, 0.05], [0, 0, 0], 't'),
            p(GEO.sph, null, [0.17, 1.2, 0.04], 0.03, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.22, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.8, 0], r: 0.34 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(CHEESE, c),
            p(GEO.torus, CHEESE_L, [0, 0.02, 0], [1.07, 1.07, 0.8], FLAT),
            ...[[0.7, 0.9], [-0.9, 0.8], [2.4, 1.0], [-2.3, 0.7], [0, 0.45]].map(([th, ph]) => p(GEO.sph, HOLE, domePt(c, th, ph), [0.13, 0.09, 0.13])),
            p(GEO.torus, null, [0, 0.1, 0], [1.1, 1.1, 0.7], FLAT, 't'),
            p(GEO.sph, null, domePt(c, 1.5, 0.6), 0.07, [0, 0, 0], 'g'),
            p(GEO.sph, null, domePt(c, -1.5, 0.6), 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, c * 1.12 + 0.1, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), CHEESE),
              ...[[0.3, 0.7], [-0.5, 0.4], [0.9, 0.35], [-1.0, 0.75], [0.0, 0.3]].map(([a, y]) => p(GEO.sph, HOLE, [Math.sin(a) * R(h * y) * 1.04, h * y, Math.cos(a) * R(h * y) * 1.04], [0.2, 0.16, 0.05], [0, a, 0])),
              p(GEO.torus, WAX, [0, h * 0.06, 0], [R(h * 0.06) * 1.05, R(h * 0.06) * 1.05, 1.8], FLAT),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.sph, null, [Math.sin(0.3) * R(h * 0.7) * 1.08, h * 0.7, Math.cos(0.3) * R(h * 0.7) * 1.08], 0.07, [0, 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.cyl, CHEESE, [0, 0, 0], [0.38, 0.08, 0.38], FLAT),
          p(GEO.torus, null, [0, 0, 0], [0.4, 0.4, 0.8], [0, 0, 0], 't'),
          p(GEO.sph, HOLE, [-0.12, 0.1, 0.05], [0.09, 0.09, 0.03]),
          p(GEO.sph, HOLE, [0.14, -0.08, 0.05], [0.07, 0.07, 0.03]),
          p(GEO.sph, HOLE, [0.1, 0.18, 0.05], [0.05, 0.05, 0.03]),
          p(GEO.sph, null, [-0.1, -0.16, 0.06], [0.06, 0.06, 0.03], [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.46, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
  ],
};
