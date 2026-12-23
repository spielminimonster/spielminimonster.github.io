// Welt 15: Sturmgipfel, Spielbild. Gewitterberg, Endstation der Karte; Schiefer, Blitzgelb, Regenweiß.
// Kein Import von three, scenery.js usw.: Werkzeuge kommen als Argument (kit). Format: notizen/welten-format.md.
const HP = Math.PI / 2;
const SLATE = 0x4a5262; // Deckel der Schollen
const SLATE_D = 0x262c38; // Fels darunter
const SLATE_L = 0x7a889c;
const YEL = 0xffe84a; // Blitzgelb
const RAIN = 0xcfe0ff;

export default {
  // ------------------------------------------------------------ Himmel und Licht
  // Dauergewitter: dichte, dunkle Wolken, kühles Grau-Blau, Regen quer.
  look: {
    sky: { day: [0x151c28, 0x26324a, 0x44546c, 0x6a7a90], night: [0x04060c, 0x0a101c, 0x162030, 0x26364a], dusk: 0x8a96aa },
    fog: { day: 0x3a4658, night: 0x10161e, near: 16, far: 70 },
    sun: { day: [0xc8d4e8, 1.6], night: [0x8a9ac4, 1.5] },
    hemi: { day: [0x8a9ab4, 0x2a3240, 1.0], night: [0x5a6a8c, 0x1a222e, 1.0] },
    rim: { day: [0xffe84a, 1.0], night: [0xffe84a, 1.25] },
    cloud: { day: [0x4a5266, 0x1a2030, 0.35], night: [0x2a3244, 0x0a0e18, 0.5], amount: 1.7 },
    tint: [0x3a4658, 0.5], stars: 0.15,
    weather: { color: 0xcfe0ff, k: 1.3, size: 0.06, vy: -1.8, vx: 1.0, sway: 0.15, amount: 1 },
  },

  farben: {
    haupt: 0x4a5262, akzent: 0xffe84a, schatten: 0x1a2030,
    nacht: { haupt: 0x2e3646, akzent: 0xffe84a, schatten: 0x0a0e18, rand: 0xffe84a },
    laub: [0x121e1c, 0x1f3a32, 0x35604c, 0x6a9a7a], laub2: [0x1c2a3a, 0x34506a, 0x5a7a9a, 0x9ab4cc],
    stamm: [0x1a1618, 0x4a3c3c, 0x8a7a72], holz: [0x3a3030, 0x8a7a70],
    fels: [0x232a36, 0x46546a, 0x7a8aa2], kappe: [0x586678, 0xa4b4c8], kappeLage: 'stein',
    gras: [0x24342a, 0x587050, 0xa0b878], blumen: [0xffe84a, 0xcfe0ff, 0xa4b4c8], blumenGlut: 0.9,
    frucht: 0xffe84a, glut: 0xffe84a, kristall: [0x8a7a10, 0xffe84a], stoff: [0xffe84a, 0x3a4658, 0xe8eef8],
    wasser: [0x1a2a40, 0x6a90c0], rand: 0xffe84a, teilchen: [0xcfe0ff, 0xffe84a, 0xffffff],
  },

  // Nasser Granit: dunkle Flecken, Regenglanz und vereinzelt gelbe Blitzglas-Punkte
  boden: {
    basis: 0x424a58,
    flecken: [[0x5a6678, 0.3, 140, 30, 110], [0x242a34, 0.4, 130, 30, 120], [0x7a889a, 0.18, 60, 30, 100], [0x34404e, 0.22, 40, 40, 120]],
    halme: null, tupfen: [0xf0e060, 0xfff6a0, 0xd8c030], nTupfen: 70, leuchtTupfen: 1, glitzer: true,
  },

  insel: { top: 0x4a5262, side: 0x232a36, path: 0x8a96a8, water: 0x5a80b0, gem: 0xffe84a },
  stimmung: [['funke', 26, [0xffe84a, 0xfff6a0, 0xffffff]], ['staub', 34, [0xcfe0ff, 0x9ab0d0, 0xe8f0ff]]],
  staub: 0x8a96a8,
  effekte: { kristall: 0xffe84a, fels: 0x3a4658, staub: 0x8a96a8, gischt: 0xcfe0ff, falter: [0, [0xffffff]], vogel: [0, 0x10141c], licht: [8, 0xffe84a] },

  // ------------------------------------------------------------ Kulisse (Felsnadeln im Gewitter)
  build(B, kit) {
    const { SPOT, spot, TAU } = kit;
    const R = B.R;
    // Felsnadel: gestapelte Sechskantspitzen, unten gelb glühende Elektro-Kristalle
    const nadel = (S, x, z, h, w, kris = true) => {
      S.add('spire', 0x2e3644, [x, h * 0.5, z], [w, h, w], [0, R() * 3, 0]);
      S.add('spire', 0x46526a, [x + w * 0.5, h * 0.32, z + w * 0.1], [w * 0.7, h * 0.64, w * 0.7], [0.05, R() * 3, -0.06]);
      S.add('spire', 0x3a4558, [x - w * 0.55, h * 0.24, z - w * 0.1], [w * 0.55, h * 0.48, w * 0.55], [-0.05, R() * 3, 0.05]);
      S.add('rock', 0x5a687e, [x, 0.12, z], [w * 1.5, 0.3, w * 1.3]);
      if (kris) {
        for (let i = 0; i < 3; i++) {
          const a = i * 2.1 + R();
          S.glow('octa', YEL, 1.45, [x + Math.cos(a) * w * 0.9, h * 0.1 + 0.15, z + Math.sin(a) * w * 0.9], [w * 0.12, w * 0.4 + R() * 0.2, w * 0.12], [Math.sin(a) * 0.3, a, Math.cos(a) * 0.3]);
        }
        S.glow('octa', YEL, 1.7, [x, h * 0.78, z + w * 0.12], [w * 0.1, w * 0.3, w * 0.1]);
      }
    };
    const kristall = (S, x, z, s) => {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.7 + R();
        const h = s * (0.5 + R() * 0.6);
        S.glow('octa', YEL, 1.5, [x + Math.cos(a) * s * 0.25, h * 0.7, z + Math.sin(a) * s * 0.25], [s * 0.1, h * 0.7, s * 0.1], [Math.sin(a) * 0.3, a, Math.cos(a) * 0.3]);
      }
      S.add('rock', 0x2e3644, [x, 0.1, z], [s * 0.45, 0.22, s * 0.4]);
    };
    const flechten = (S, r, n) => {
      for (let i = 0; i < n; i++) {
        const [x, z] = spot(R, r, 1, 0.82, 0.2, 0.85);
        S.add('half', i % 2 ? 0x8a9a5a : 0x9aa49a, [x, 0, z], [0.12 + R() * 0.12, 0.03, 0.1 + R() * 0.1]);
      }
    };
    const blitzbolzen = (S, pts, k = 2.6) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i];
        const [x1, y1] = pts[i + 1];
        const len = Math.hypot(x1 - x0, y1 - y0);
        S.glow('box', 0xfff6a0, k, [(x0 + x1) / 2, (y0 + y1) / 2, 0], [0.09, len, 0.09], [0, 0, -Math.atan2(x1 - x0, y1 - y0)]);
      }
    };
    const zick = (x, y0, y1, n, w) => {
      const pts = [[x, y0]];
      for (let i = 1; i < n; i++) pts.push([x + (i % 2 ? w : -w) * (0.4 + R() * 0.6), y0 + ((y1 - y0) * i) / n]);
      pts.push([x, y1]);
      return pts;
    };
    // Windsack
    const windsack = (S, x, z, h) => {
      S.add('cyl', 0xcfd6e2, [x, h / 2, z], [0.025, h, 0.025]);
      S.add('cyl', 0x3a4658, [x, 0.04, z], [0.12, 0.08, 0.12]);
    };

    // nah links: Felsnadeln, Kiefer, Flechten
    const a = B.isle(...SPOT.nl, 1.9, SLATE, SLATE_D);
    nadel(a.S, -0.5, -0.4, 2.2, 0.38);
    nadel(a.S, 0.4, -0.7, 1.5, 0.3);
    nadel(a.S, 1.1, 0.0, 0.9, 0.24);
    a.S.trees.push({ x: -1.2, z: 0.5, s: 0.8, kind: 2, leaf: [0x1f3a32, 0x2a4a3e, 0x35604c] });
    flechten(a.S, 1.9, 5);
    // nah rechts: Windsack, Elektro-Kristalle, kleine Nadel
    const b = B.isle(...SPOT.nr, 2.0, SLATE, SLATE_D);
    windsack(b.S, -0.9, -0.2, 1.7);
    kristall(b.S, 0.5, -0.3, 1.0);
    kristall(b.S, -0.2, 0.8, 0.6);
    nadel(b.S, 1.3, 0.4, 1.4, 0.3);
    flechten(b.S, 2.0, 5);
    const sock = B.part(b, [-0.9, 1.7, -0.2], (S) => {
      for (let i = 0; i < 4; i++) S.add('cone', i % 2 ? 0xf4f6fa : 0xff7a2a, [0.2 + i * 0.2, 0, 0], [0.16 - i * 0.025, 0.2, 0.16 - i * 0.025], [0, 0, -HP]);
    });
    // Mitte links: hohe Nadel mit Blitz, der von oben einschlägt
    const c = B.isle(...SPOT.ml, 1.7, SLATE, SLATE_D, { bob: 0.16 });
    nadel(c.S, 0, -0.2, 3.0, 0.42);
    nadel(c.S, -0.9, 0.3, 1.2, 0.26);
    kristall(c.S, 0.9, 0.3, 0.7);
    c.S.trees.push({ x: 1.0, z: -0.6, s: 0.7, kind: 2, leaf: [0x1f3a32, 0x2a4a3e, 0x35604c] });
    const bolt1 = B.part(c, [0, 3.0, -0.2], (S) => blitzbolzen(S, zick(0, 6.0, 0.0, 7, 0.7)));
    // Mitte rechts: zerklüftete Insel, gelber Spalt
    const d = B.isle(...SPOT.mr, 1.8, SLATE, SLATE_D);
    nadel(d.S, -0.8, -0.3, 1.8, 0.34);
    nadel(d.S, 0.5, -0.5, 2.4, 0.4);
    kristall(d.S, 0.9, 0.5, 0.8);
    d.S.glow('box', YEL, 1.4, [-0.1, 0.01, 0.4], [0.9, 0.02, 0.05], [0, 0.5, 0]);
    flechten(d.S, 1.8, 4);
    const bolt2 = B.part(d, [0.5, 2.4, -0.5], (S) => blitzbolzen(S, zick(0, 5.0, 0.0, 6, 0.6)));
    // fern: der Gipfel, ein Wolkenmeer darunter und der Blitzableiter
    const f = B.isle(...SPOT.far, 6.0, SLATE, SLATE_D, { sx: 1.25, bob: 0.25 });
    f.S.push([0, 0, -0.5], 2.4);
    f.S.add('spire', 0x2a3240, [0, 2.2, 0], [1.2, 4.4, 1.2]);
    f.S.add('spire', 0x46526a, [0.7, 1.4, 0.2], [0.9, 2.8, 0.9], [0.05, 1, -0.08]);
    f.S.add('spire', 0x3a4558, [-0.8, 1.1, -0.1], [0.8, 2.2, 0.8], [-0.05, 2, 0.06]);
    f.S.add('cyl', 0xcfd6e2, [0, 4.8, 0], [0.025, 1.0, 0.025]);
    f.S.glow('sph', YEL, 2.4, [0, 5.35, 0], 0.07);
    for (let i = 0; i < 5; i++) { const an = i * 1.25; f.S.glow('octa', YEL, 1.5, [Math.cos(an) * 1.0, 0.3 + (i % 2) * 0.3, Math.sin(an) * 0.7], [0.1, 0.4, 0.1], [0.2, an, 0.1]); }
    f.S.pop();
    nadel(f.S, -5.2, -0.6, 3.4, 0.7);
    nadel(f.S, 5.0, -0.9, 2.8, 0.6);
    nadel(f.S, 3.0, 2.0, 1.6, 0.4);
    kristall(f.S, -2.6, 2.2, 1.4);
    kristall(f.S, 1.0, 3.0, 1.0);
    f.S.trees.push({ x: -3.6, z: 1.6, s: 1.2, kind: 2, leaf: [0x1f3a32, 0x2a4a3e, 0x35604c] }, { x: 4.4, z: 1.5, s: 1.0, kind: 2, leaf: [0x1f3a32, 0x2a4a3e, 0x35604c] });
    flechten(f.S, 6.0, 8);
    for (let i = 0; i < 9; i++) { // Wolkenmeer: dunkle, flache Bänke unter und um den Gipfel
      const an = (i / 9) * TAU;
      f.S.add('sph', i % 2 ? 0x2e3646 : 0x3a4458, [Math.cos(an) * 6.5 * 1.25, -2.4 - R() * 2.0, Math.sin(an) * 4.0 + 1.5], [2.4 + R() * 1.2, 0.8, 1.6 + R()]);
    }
    // vorn unten
    const g1 = B.isle(...SPOT.fl, 0.75, SLATE, SLATE_D);
    kristall(g1.S, 0, 0, 0.5);
    const g2 = B.isle(...SPOT.fr, 0.7, SLATE, SLATE_D);
    nadel(g2.S, 0, 0, 0.9, 0.2);

    // Blitze: unregelmäßig, kurz, mit Nachzucken; das Leuchtmaterial flammt dabei auf
    const strike = (t, off, per) => {
      const ph = (((t + off) % per) + per) % per;
      return ph < 0.1 || (ph > 0.2 && ph < 0.26);
    };
    B.ticks.push((t, dt, env, boost) => {
      const s1 = strike(t, 0, 7.3);
      const s2 = strike(t, 3.1, 11.7);
      bolt1.visible = s1;
      bolt2.visible = s2;
      sock.rotation.y = 0.25 * Math.sin(t * 1.7);
      sock.rotation.z = 0.15 * Math.sin(t * 2.3);
      B.glowMat.color.setScalar(0.92 + 0.08 * Math.sin(t * 2.1) + (s1 || s2 ? 0.55 : 0) + boost * 0.4);
    });
  },

  // ------------------------------------------------------------ Natur
  arten: {
    baeume: [['sturmgipfel-kiefer', 4], ['sturmgipfel-felsnadel', 3], ['sturmgipfel-blitzbaum', 1.5]],
    pracht: ['sturmgipfel-prachtnadel', 'sturmgipfel-prachtkiefer'],
    pflanzen: [['sturmgipfel-heide', 4], ['sturmgipfel-flechte', 4], ['sturmgipfel-windsack', 1.2]],
    wasser: [],
    felsen: [['fels', 4], ['felsgruppe', 2], ['kiesel', 2], ['sturmgipfel-elektrokristall', 3]],
  },
  natur(kit) {
    const { plan, rohr, dreh, kugel, okta, prisma, brocken, scheibe, band, halme, kranz, v3, LAGE } = kit;
    const TAU = Math.PI * 2;
    // Windschiefe Kiefer: der Wind drückt sie zur Seite, die Äste hängen nur auf der Lee-Seite
    const kiefer = (B, F, o) => {
      const R = B.R, p = o.pracht, H = p ? 4.2 : 1.9 + R() * 0.5 + o.variante * 0.2, lean = p ? 0.9 : 0.5;
      const pts = [v3(0, -0.05, 0), v3(lean * 0.15, H * 0.35, 0), v3(lean * 0.55, H * 0.7, 0.03), v3(lean, H, 0.05)];
      B.teil(rohr(pts, (t) => (p ? 0.17 : 0.08) * (1 - 0.6 * t) * (1 + 0.9 * Math.max(0, 1 - t / 0.2)), 7, { ringe: 7 }), { c: F.stamm, lage: LAGE.rinde, wind: 0.3, phase: B.ph0 });
      const n = p ? 6 : 3 + o.variante;
      for (let i = 0; i < n; i++) {
        const t = 0.35 + (0.62 * i) / n, x = lean * (t * t * 0.9 + 0.1 * t);
        const r = (p ? 0.9 : 0.5) * (1 - 0.5 * t);
        kranz(B, { x: x + r * 0.35, y: H * t, z: (R() - 0.5) * 0.1, r: r * 1.15, h: r * 0.55, lappen: 6, ph: i * 0.8, c: F.laub, ton: 0.8 + 0.3 * t });
      }
      B.teil(kugel(1), { p: [lean + 0.1, H * 1.02, 0.05], s: p ? 0.2 : 0.12, c: F.laub, wind: 0.8, phase: B.ph0 });
    };
    plan('sturmgipfel-kiefer', { art: 'baum', varianten: 3 }, kiefer);
    plan('sturmgipfel-prachtkiefer', { art: 'pracht', varianten: 1 }, (B, F, o) => kiefer(B, F, { ...o, pracht: true }));
    // Felsnadel mit Elektro-Kristallen
    const nadel = (B, F, o) => {
      const R = B.R, p = o.pracht, h = p ? 4.6 : 2.2 + o.variante * 0.5, w = p ? 0.6 : 0.3;
      B.teil(prisma(5, 0.3, 0.3), { s: [w, h, w], r: [0, R() * 3, 0.02], c: F.fels, gy: [0, h], lage: LAGE.stein, licht: 0.25, himmel: 0.2, fleck: 0.1 });
      B.teil(brocken(o.variante), { p: [w * 0.6, 0, 0.1], s: [w * 0.9, h * 0.1, w * 0.8], c: F.fels, lage: LAGE.stein });
      const n = B.fern ? 3 : p ? 8 : 4;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = w * (0.55 + R() * 0.5), ch = (p ? 0.9 : 0.4) * (0.6 + R() * 0.6);
        B.teil(prisma(6, 0.45, 1), { p: [Math.cos(a) * d, h * (0.04 + (i % 3) * 0.1), Math.sin(a) * d], r: [Math.sin(a) * 0.4, R() * 3, -Math.cos(a) * 0.4], s: [0.07 * (p ? 1.6 : 1), ch, 0.07 * (p ? 1.6 : 1)], c: F.kristall, gy: [0, ch], glow: [0.6, 1.7], lage: LAGE.kristall, licht: 0.3, himmel: 0.1 });
      }
      B.teil(okta(), { p: [0, h * 1.02, 0], s: [0.07, p ? 0.5 : 0.28, 0.07], c: F.kristall, glow: 2.2, himmel: 0 });
    };
    plan('sturmgipfel-felsnadel', { art: 'baum', varianten: 3 }, nadel);
    plan('sturmgipfel-prachtnadel', { art: 'pracht', varianten: 1 }, (B, F, o) => nadel(B, F, { ...o, pracht: true }));
    // Vom Blitz getroffener Baum: verkohlt, mit glühendem Riss
    plan('sturmgipfel-blitzbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
      const R = B.R, H = 2.0 + o.variante * 0.3;
      const pts = [v3(0, -0.05, 0), v3(0.06, H * 0.4, 0), v3(-0.04, H * 0.8, 0.03), v3(0.08, H, 0)];
      B.teil(rohr(pts, (t) => 0.12 * (1 - 0.55 * t) * (1 + 0.9 * Math.max(0, 1 - t / 0.2)), 6, { ringe: 7 }), { c: [0x0e0c0c, 0x2a2220, 0x4a403a], lage: LAGE.rinde, wind: 0.1, phase: B.ph0 });
      B.teil(rohr([v3(0.05, H * 0.15, 0.1), v3(0.09, H * 0.5, 0.1), v3(0.02, H * 0.9, 0.08)], [0.014, 0.01], 3, { ringe: 6 }), { c: YEL, glow: 2.0, himmel: 0 });
      for (let i = 0; i < 3; i++) {
        const a = i * 2.2 + R(), y = H * (0.5 + i * 0.15);
        B.teil(rohr([v3(0, y, 0), v3(Math.cos(a) * 0.4, y + 0.3, Math.sin(a) * 0.4)], [0.035, 0.012], 4, { ringe: 2 }), { c: [0x0e0c0c, 0x3a302a], lage: LAGE.rinde, wind: 0.4, phase: B.ph0 });
      }
    });
    plan('sturmgipfel-heide', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
      halme(B, B.fern ? 5 : 9, 0.14, 0.32, 0.05, F.gras, 0.9, 0.12);
      B.teil(okta(), { p: [0.06, 0.2, 0.02], s: 0.025, c: 0xffe84a, glow: 0.8, himmel: 0, wind: 0.8, phase: B.ph0 });
    });
    plan('sturmgipfel-flechte', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R;
      for (let i = 0; i < 4; i++) {
        const a = R() * TAU, d = i ? 0.12 + R() * 0.12 : 0, s = 0.08 + R() * 0.08;
        B.teil(scheibe(8, 0), { p: [Math.cos(a) * d, 0.01 + i * 0.004, Math.sin(a) * d], s, r: [0, R() * 3, 0], c: (i + o.variante) % 2 ? [0x6a7a40, 0xb8c860] : [0x7a8a8a, 0xc4d0c4], lage: LAGE.moos, himmel: 0 });
      }
    });
    plan('sturmgipfel-windsack', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
      B.teil(rohr([v3(0, -0.02, 0), v3(0, 0.9, 0)], [0.02, 0.014], 4, { ringe: 2 }), { c: [0x8a96a8, 0xe8eef8] });
      for (let i = 0; i < 3; i++) B.teil(dreh([[0.1 - i * 0.02, 0], [0.08 - i * 0.02, 0.1]], 8), { p: [0.02 + i * 0.1, 0.88, 0], r: [0, 0, -HP], c: i % 2 ? 0xf4f6fa : 0xff7a2a, lage: LAGE.stoff, wind: (x, y) => 0.8, phase: B.ph0, himmel: 0 });
    });
    plan('sturmgipfel-elektrokristall', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
      const R = B.R, n = B.fern ? 3 : 5 + o.variante;
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, d = i ? 0.1 + R() * 0.18 : 0, h = i ? 0.2 + R() * 0.3 : 0.5 + o.variante * 0.1, r = i ? 0.06 + R() * 0.04 : 0.12;
        B.teil(prisma(6, 0.5, 1.2), { p: [Math.cos(a) * d, -0.02, Math.sin(a) * d], r: [i ? Math.sin(a) * 0.45 : 0.06, R() * 3, i ? -Math.cos(a) * 0.45 : 0.04], s: [r, h, r], c: F.kristall, gy: [0, h], glow: [0.7, 1.9], lage: LAGE.kristall, licht: 0.3, himmel: 0.1 });
      }
      B.teil(brocken(o.variante), { p: [0.05, -0.04, 0], s: [0.3, 0.12, 0.26], c: F.fels, lage: LAGE.stein });
    });
  },

  // ------------------------------------------------------------ Ferne: Gipfelkamm, Regenvorhänge, Wolkenmeer
  ferne(N, A, kit) {
    const { rng, kreis } = kit;
    const C = (h) => new kit.THREE.Color(h);
    const r = rng(155);
    const spitz = (x, a, b, c0) => 150 * Math.pow(Math.abs(Math.sin(x / a + c0)), 0.55) + 40 * Math.pow(Math.abs(Math.sin(x / b + 1)), 0.7);
    N.kamm(190, (x) => 560 - spitz(x, 210, 77, 0.4), { oben: C(0x3a465a), unten: C(0x2a3446), dunst: 0.7, a: 0.95, tief: 320 });
    // ferne Wolken von innen erleuchtet (Wetterleuchten)
    for (let i = 0; i < 6; i++) A.tupfer(186, -200 + r() * 1500, 150 + r() * 260, 160 + r() * 130, 34 + r() * 28, C(i % 2 ? 0xfff0a0 : 0xcfe0ff).multiplyScalar(0.55), { a: 0.22, glow: 1, ph: r(), dunst: 0.1 });
    // Regenvorhänge: schräge, blasse Bahnen
    for (const [x, w, a] of [[80, 120, 0.1], [420, 170, 0.13], [760, 110, 0.09], [1020, 150, 0.12]]) {
      N.viereck(150, [[x, 80], [x + w, 80], [x + w - 120, 780], [x - 120, 780]], [C(0xa8b8d0), C(0xa8b8d0), C(0x6a7a90), C(0x6a7a90)], { a, dunst: 0.4 });
    }
    N.kamm(140, (x) => 640 - 0.9 * spitz(x, 150, 59, 2.1), { oben: C(0x2e384a), unten: C(0x222a3a), dunst: 0.52, a: 0.95, tief: 300 });
    // dunkle Wolkenbänke am Horizont
    for (let i = 0; i < 9; i++) N.tupfer(120, -300 + r() * 1700, 560 + r() * 200, 260 + r() * 220, 40 + r() * 30, C(0x1c2432), { a: 0.7, dunst: 0.3, mx: 160, tempo: 0.01 + r() * 0.008, ph: r() });
    N.kamm(104, (x) => 760 - 0.7 * spitz(x, 120, 41, 3.3), { oben: C(0x1e2634), unten: C(0x161c28), dunst: 0.34, a: 0.97, tief: 300 });
    // ein Blitz im Hintergrund, ruhig pulsierend
    for (let i = 0; i < 3; i++) A.tupfer(100, 160 + i * 330, 300 + (i % 2) * 120, 14, 100, C(0xfff6a0).multiplyScalar(0.8), { a: 0.35, glow: 1, ph: r(), dunst: 0.1 });
  },

  // ------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0x4a5668, 0x3a4658], glow: 0xffe84a, css: '#ffe866' },
    features: [
      [['cone', 0, 0x46526a, 1, 0, 0.5, 0, 0.18, 1.0, 0.18], ['cone', 0, 0x3a4558, 1, 0.22, 0.3, 0.08, 0.13, 0.6, 0.13], ['octa', 1, 0xffe84a, 1.5, -0.14, 0.14, 0.14, 0.05, 0.16, 0.05]],
      [['cyl', 0, 0x3a2c2c, 1, 0, 0.14, 0, 0.07, 0.28, 0.07], ['cone', 0, 0x1f3a32, 1, 0.1, 0.4, 0, 0.26, 0.5, 0.26], ['cone', 0, 0x2a4a3e, 1, 0.14, 0.7, 0, 0.16, 0.34, 0.16]],
      [['octa', 1, 0xffe84a, 1.5, 0, 0.26, 0, 0.1, 0.36, 0.1], ['octa', 1, 0xffe84a, 1.3, 0.2, 0.16, 0.1, 0.07, 0.24, 0.07], ['half', 0, 0x2e3644, 1, 0, 0, 0, 0.4, 0.1, 0.34]],
      [['cyl', 0, 0x1a1616, 1, 0, 0.2, 0, 0.06, 0.4, 0.06], ['sph', 1, 0xffe84a, 1.8, 0, 0.42, 0, 0.06, 0.06, 0.06], ['half', 0, 0x586678, 1, 0.25, 0, 0.2, 0.2, 0.1, 0.18]],
      [['cyl', 0, 0xcfd6e2, 1, 0, 0.3, 0, 0.02, 0.6, 0.02], ['cone', 0, 0xff7a2a, 1, 0.12, 0.56, 0, 0.07, 0.24, 0.07], ['half', 0, 0x46526a, 1, 0, 0, 0, 0.3, 0.1, 0.26]],
    ],
  },
  // ------------------------------------------------------------ Bosse (in der Reihenfolge von daten.js)
  bosse: [
    // Blitz-Birgit: Gewitterwolke, erst träge, dann außer sich
    (rig, kit) => {
      const { GEO, add, group, brow } = kit;
      const { body, M } = rig;
      const cloud = M(0x4a5266, { roughness: 0.9 });
      const cloudL = M(0x6a7690, { roughness: 0.9 });
      const belly = M(0x2e3446, { roughness: 0.9 });
      const bolt = rig.glowM(0xffe84a, 1.8);
      const core = rig.weakM(0xffe84a, 0.9);
      const rain = rig.fx(0xa8c0e8, 0.55, 0.3);
      const browM = M(0x1a2030);
      const puffs = group(body, [0, 1.5, 0]);
      for (const [x, y, z, s] of [[0, 0, 0, 1.15], [-0.9, -0.1, 0.1, 0.8], [0.9, -0.1, 0.1, 0.8], [-0.45, 0.62, -0.1, 0.7], [0.5, 0.66, -0.1, 0.65], [0, 0.2, -0.5, 0.8], [-1.35, -0.25, -0.1, 0.5], [1.35, -0.25, -0.1, 0.5]]) add(puffs, GEO.sph, y > 0.5 ? cloudL : cloud, [x, y, z], [s, s * 0.82, s * 0.9]);
      add(puffs, GEO.sph, belly, [0, -0.45, 0.2], [1.1, 0.5, 0.8]);
      for (const s of [-1, 1]) {
        rig.eye(puffs, [s * 0.38, 0.2, 0.98], 0.22, 0xffe84a);
        const b = brow(puffs, browM, [s * 0.38, 0.52, 1.0], -s, 0.34);
        b.rotation.z = -s * 0.5;
      }
      add(puffs, GEO.box, browM, [0, -0.25, 1.04], [0.5, 0.09, 0.05]);
      // Blitze hängen unten heraus
      const bolts = [];
      for (const [x, z] of [[-0.6, 0.3], [0.1, 0.5], [0.7, 0.2]]) {
        const g = group(puffs, [x, -0.55, z]);
        let px = 0, py = 0;
        for (let i = 0; i < 4; i++) {
          const nx = i % 2 ? -0.18 : 0.18, ny = -0.36;
          const len = Math.hypot(nx - px * 0, ny);
          add(g, GEO.box, bolt, [(px + nx) / 2, py + ny / 2, 0], [0.08, 0.4, 0.08], [0, 0, -Math.atan2(nx - px, ny) * 0.9]);
          px = nx; py += ny;
        }
        bolts.push(g);
      }
      // Kugelblitz als Schwachpunkt
      const orb = add(puffs, GEO.sph, core, [0, -0.5, 0.8], 0.24);
      rig.weakParts.push(orb);
      rig.weakSpot(puffs, [0, -0.5, 0.9], [0, 0, 1], 0.34);
      // Regen
      const drops = [];
      for (let i = 0; i < 6; i++) drops.push(add(body, GEO.cone, rain.m, [0, 0, 0], [0.04, 0.2, 0.04], [Math.PI, 0, 0]));
      rig.plaster(puffs, [-0.85, 0.35, 0.7], [-0.6, 0.3, 0.8], 0.4, 0.34, 0.7, true);
      rig.addStars(body, [0, 3.1, 0], 0.5);
      rig.custom = (st) => {
        rig.lift = 0.2 + 0.12 * Math.sin(st.ph * 1.5);
        puffs.rotation.y = 0.08 * Math.sin(st.ph * 0.9);
        puffs.scale.set(1 + 0.03 * Math.sin(st.ph * 2.2), 1 + 0.03 * Math.sin(st.ph * 2.2 + 1), 1);
        bolts.forEach((g, i) => { g.visible = Math.sin(st.t * (10 + i * 4) + i * 2) > -0.2 - st.rageK * 0.8; });
        drops.forEach((d, i) => { const u = (st.t * 1.4 + i / drops.length) % 1; d.position.set(-0.9 + i * 0.36, 1.1 - u * 1.0, 0.6 + (i % 2) * 0.3); d.visible = u < 0.9; });
        orb.scale.setScalar(0.24 * (0.9 + 0.25 * st.pulse + 0.4 * st.weakK));
      };
    },
    // Hagel-Hartmut: ein Hagelkorn, stachelig und beleidigt, hüpft
    (rig, kit) => {
      const { GEO, add, group, brow, spike, rng } = kit;
      const { body, M } = rig;
      const rnd = rng(1515);
      const ice = M(0xdcecff, { roughness: 0.2 });
      const iceD = M(0x8ab0e0, { roughness: 0.25 });
      const iceL = M(0xffffff, { roughness: 0.2 });
      const crack = M(0x4a6a9a, { roughness: 0.4 });
      const core = rig.weakM(0xb8f0ff, 0.9);
      const browM = M(0x2a3a5a);
      const ball = group(body, [0, 1.1, 0]);
      add(ball, GEO.sph, ice, [0, 0, 0], [1.0, 0.98, 0.98]);
      add(ball, GEO.sph, iceD, [0, -0.35, 0], [0.9, 0.55, 0.9]);
      for (let i = 0; i < 16; i++) { // Eisstacheln rundum, vorn frei
        const a = rnd() * 6.283, e = (rnd() - 0.5) * 2.4, c = Math.cos(e), n = [Math.cos(a) * c, Math.sin(e), Math.sin(a) * c];
        if (n[2] > 0.55 && Math.abs(n[0]) < 0.6 && n[1] > -0.5 && n[1] < 0.6) continue;
        spike(ball, i % 3 ? iceL : iceD, [n[0] * 0.92, n[1] * 0.9, n[2] * 0.9], n, 0.14 + rnd() * 0.08, 0.32 + rnd() * 0.2);
      }
      for (const s of [-1, 1]) {
        rig.eye(ball, [s * 0.32, 0.18, 0.82], 0.2, 0x3a6ac8);
        const b = brow(ball, browM, [s * 0.32, 0.46, 0.88], -s, 0.3);
        b.rotation.z = -s * 0.45;
      }
      add(ball, GEO.box, browM, [0, -0.22, 0.94], [0.4, 0.07, 0.05]);
      const orb = add(ball, GEO.sph, core, [0, -0.55, 0.76], 0.2);
      rig.weakParts.push(orb);
      rig.weakSpot(ball, [0, -0.52, 0.84], [0, 0, 1], 0.3);
      add(ball, GEO.box, crack, [-0.5, 0.55, 0.78], [0.3, 0.035, 0.04], [0, 0, 0.5]);
      rig.crack(ball, [0.5, 0.35, 0.78], [0.5, 0.3, 0.8], 0.3, 0.4, 0.55);
      // kleine Hagelkörner kreisen
      const bits = [];
      for (let i = 0; i < 6; i++) bits.push(add(body, GEO.sph, i % 2 ? ice : iceL, [0, 0, 0], 0.1 + (i % 3) * 0.03));
      rig.plaster(ball, [-0.6, 0.25, 0.72], [-0.7, 0.3, 0.7], 0.4, 0.32, 0.7, true);
      rig.addStars(body, [0, 2.7, 0], 0.4);
      rig.custom = (st) => {
        // hüpft: unten kurz platt
        const u = Math.abs(Math.sin(st.ph * 2.2));
        rig.lift = 0.5 * u;
        rig.sy = 0.88 + 0.14 * Math.min(1, u * 3);
        ball.rotation.y = 0.1 * Math.sin(st.ph * 1.1);
        bits.forEach((b, i) => {
          const a = st.ph * (1.2 + i * 0.15) + i * 1.05;
          b.position.set(Math.cos(a) * 1.5, 1.0 + Math.sin(a * 1.7) * 0.6, Math.sin(a) * 1.1);
        });
        orb.scale.setScalar(0.2 * (0.9 + 0.25 * st.pulse + 0.4 * st.weakK));
      };
    },
    // Donner-Dieter: dunkle Donnerwolke mit riesigem Mund, Schallringe
    (rig, kit) => {
      const { GEO, add, group, brow } = kit;
      const { body, M } = rig;
      const cloud = M(0x3a3a54, { roughness: 0.9 });
      const cloudL = M(0x5a5a78, { roughness: 0.9 });
      const mouth = M(0x120e1a, { roughness: 0.6 });
      const tooth = M(0xe8eef8, { roughness: 0.3 });
      const bolt = rig.glowM(0xffe84a, 1.8);
      const core = rig.weakM(0xffd23a, 0.9);
      const browM = M(0x14101e);
      const wave = rig.fx(0xcfe0ff, 0.5, 1.0);
      const puffs = group(body, [0, 1.6, 0]);
      for (const [x, y, z, s] of [[0, 0, 0, 1.3], [-1.0, 0, 0.05, 0.9], [1.0, 0, 0.05, 0.9], [-0.5, 0.7, -0.1, 0.8], [0.55, 0.75, -0.1, 0.75], [0, 0.3, -0.6, 0.9], [-1.5, -0.3, 0, 0.55], [1.5, -0.3, 0, 0.55]]) add(puffs, GEO.sph, y > 0.5 ? cloudL : cloud, [x, y, z], [s, s * 0.85, s * 0.9]);
      for (const s of [-1, 1]) {
        rig.eye(puffs, [s * 0.45, 0.4, 1.1], 0.24, 0xff9a2a);
        const b = brow(puffs, browM, [s * 0.45, 0.76, 1.14], -s, 0.4);
        b.rotation.z = -s * 0.5;
      }
      // der laute Mund
      const maul = add(puffs, GEO.sph, mouth, [0, -0.25, 1.05], [0.62, 0.42, 0.3]);
      for (let i = 0; i < 5; i++) {
        add(puffs, GEO.cone, tooth, [-0.4 + i * 0.2, -0.0, 1.22], [0.07, 0.16, 0.05], [Math.PI, 0, 0]);
        if (i > 0 && i < 4) add(puffs, GEO.cone, tooth, [-0.3 + (i - 1) * 0.2, -0.5, 1.22], [0.06, 0.14, 0.05]);
      }
      const orb = add(puffs, GEO.sph, core, [0, -0.7, 1.0], 0.2);
      rig.weakParts.push(orb);
      rig.weakSpot(puffs, [0, -0.7, 1.12], [0, 0, 1], 0.3);
      // Schallringe aus dem Mund
      const rings = [];
      for (let i = 0; i < 3; i++) {
        const r = new kit.THREE.Mesh(new kit.THREE.TorusGeometry(1, 0.04, 6, 36), wave.m);
        r.position.set(0, 1.3, 1.2);
        body.add(r);
        rings.push(r);
      }
      const bolts = [];
      for (const s of [-1, 1]) {
        const g = group(puffs, [s * 1.0, -0.7, 0.2]);
        for (let i = 0; i < 3; i++) add(g, GEO.box, bolt, [(i % 2 ? -0.1 : 0.1) * s, -0.16 - i * 0.3, 0], [0.08, 0.36, 0.08], [0, 0, (i % 2 ? -0.5 : 0.5) * s]);
        bolts.push(g);
      }
      rig.plaster(puffs, [-0.9, 0.45, 0.8], [-0.6, 0.3, 0.8], 0.4, 0.36, 0.7, true);
      rig.addStars(body, [0, 3.4, 0], 0.5);
      rig.custom = (st) => {
        rig.lift = 0.15 + 0.1 * Math.sin(st.ph * 1.2);
        const droehn = 0.5 + 0.5 * Math.sin(st.ph * 3.2);
        maul.scale.set(0.62 * (1 + 0.1 * droehn), 0.42 * (1 + 0.35 * droehn), 0.3);
        puffs.scale.setScalar(1 + 0.02 * droehn);
        rings.forEach((r, i) => {
          const u = (st.ph * 0.35 + i / 3) % 1;
          r.scale.setScalar(0.3 + u * 2.2);
          r.visible = true;
          wave.op = 0.5 * (1 - u) * (1 - u);
        });
        bolts.forEach((g, i) => { g.visible = Math.sin(st.t * (9 + i * 5)) > -0.3; });
        orb.scale.setScalar(0.2 * (0.9 + 0.25 * st.pulse + 0.4 * st.weakK));
      };
    },
    // Orkan Olga: Wirbelwind mit Gesicht, Dachziegeln und Gerümpel
    (rig, kit) => {
      const { GEO, add, group, brow } = kit;
      const { body, M } = rig;
      const wind1 = M(0x8a9ab4, { roughness: 0.6 });
      const wind2 = M(0x6a7a94, { roughness: 0.6 });
      const wind3 = M(0xaab8d0, { roughness: 0.6 });
      const cloud = M(0x3a4258, { roughness: 0.9 });
      const tile = M(0xb8442a, { roughness: 0.7 });
      const tileD = M(0x8a2e1c, { roughness: 0.7 });
      const wood = M(0x8a6a44, { roughness: 0.8 });
      const core = rig.weakM(0xe8f6ff, 0.9);
      const browM = M(0x1c2434);
      const mouth = M(0x121826);
      const funnel = group(body);
      const layers = [];
      const N = 8;
      for (let i = 0; i < N; i++) {
        const k = i / (N - 1);
        const r = 0.18 + (1 - k) * (1 - k) * 0.0 + (1 - Math.pow(1 - k, 1.6)) * 1.15;
        const g = group(funnel, [0, 0.12 + k * 2.2, 0]);
        add(g, GEO.cyl, i % 3 === 0 ? wind1 : i % 3 === 1 ? wind2 : wind3, [0, 0, 0], [r, 0.3, r]);
        add(g, GEO.box, i % 2 ? wind3 : wind1, [r * 0.9, 0, 0], [0.2, 0.2, 0.12]); // Wirbelmarke, damit man die Drehung sieht
        layers.push({ g, k });
      }
      // Wolkenhaube oben
      for (const [x, y, z, s] of [[0, 2.5, 0, 0.95], [-0.8, 2.4, 0, 0.6], [0.8, 2.4, 0, 0.6], [0, 2.7, -0.4, 0.6]]) add(funnel, GEO.sph, cloud, [x, y, z], [s, s * 0.6, s * 0.8]);
      // Gesicht auf der Vorderseite des oberen Wirbels
      for (const s of [-1, 1]) {
        rig.eye(body, [s * 0.38, 2.0, 1.02], 0.22, 0x5ac8ff);
        const b = brow(body, browM, [s * 0.38, 2.34, 1.04], -s, 0.34);
        b.rotation.z = -s * 0.45;
      }
      add(body, GEO.sph, mouth, [0, 1.55, 1.0], [0.4, 0.22, 0.14]);
      // Auge des Sturms als Schwachpunkt
      const orb = add(body, GEO.sph, core, [0, 1.0, 0.82], 0.2);
      rig.weakParts.push(orb);
      rig.weakSpot(body, [0, 1.0, 0.9], [0, 0, 1], 0.32);
      // Dachziegel, Brett und Hut wirbeln mit
      const stuff = [];
      for (let i = 0; i < 9; i++) {
        const g = group(body);
        add(g, GEO.box, i % 2 ? tile : tileD, [0, 0, 0], [0.3, 0.05, 0.22]);
        add(g, GEO.box, i % 2 ? tileD : tile, [0.04, 0.03, 0], [0.24, 0.03, 0.16]);
        stuff.push({ g, a: i * 0.7, y: 0.4 + (i % 5) * 0.5, r: 1.0 + (i % 3) * 0.3 });
      }
      const plank = group(body);
      add(plank, GEO.box, wood, [0, 0, 0], [0.8, 0.07, 0.16]);
      stuff.push({ g: plank, a: 1.0, y: 1.6, r: 1.7 });
      rig.plaster(body, [-0.6, 1.25, 0.8], [-0.5, 0.2, 0.9], 0.3, 0.34, 0.7, true);
      rig.addStars(body, [0, 3.35, 0], 0.5);
      rig.custom = (st) => {
        rig.lift = 0.05 * Math.sin(st.ph * 2);
        layers.forEach(({ g, k }, i) => {
          g.rotation.y = st.ph * (3.2 - k * 1.6) + i * 0.5;
          g.position.x = Math.sin(st.ph * 1.3 + k * 3.0) * 0.14 * (1 - k * 0.3);
        });
        stuff.forEach((s, i) => {
          const a = s.a + st.ph * (1.4 + (i % 3) * 0.3);
          s.g.position.set(Math.cos(a) * s.r, s.y + Math.sin(a * 2 + i) * 0.1, Math.sin(a) * s.r * 0.8);
          s.g.rotation.set(a * 0.5, -a, a * 0.7);
        });
        orb.scale.setScalar(0.2 * (0.9 + 0.25 * st.pulse + 0.4 * st.weakK));
      };
    },
  ],

  // ------------------------------------------------------------ Beute
  beute: [
    // Blitz-Birgit
    (kit) => {
      const { p, GEO, FLAT, tube, dome } = kit;
      const CLOUD = 0x4a5266, CLOUD_L = 0x8a96b0, YEL = 0xffe84a;
      const zick = (n, k = 1) => Array.from({ length: n }, (_, i) => p(GEO.box, YEL, [(i % 2 ? -0.07 : 0.07) * k, 0.78 + i * 0.12, 0.0], [0.04, 0.16, 0.04], [0, 0, (i % 2 ? 0.55 : -0.55)]));
      return {
        nick: ['Blitz-Zepter', 'Wolkenhaube', 'Gewitterwams', 'Blitzglas'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x2a3040, [0, 0.3, 0], [0.04, 0.6, 0.04]),
            p(GEO.sph, CLOUD, [0, 0.74, 0], [0.16, 0.12, 0.14]),
            p(GEO.sph, CLOUD_L, [0.1, 0.8, 0], [0.1, 0.09, 0.1]),
            ...zick(4),
            p(GEO.cyl, null, [0, 0.5, 0], [0.065, 0.05, 0.065], [0, 0, 0], 't'),
            p(GEO.sph, null, [0, 0.74, 0.1], 0.04, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.36, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.95, 0], r: 0.36 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(CLOUD, c),
            p(GEO.sph, CLOUD_L, [-0.45, c * 0.9, 0.2], [0.34, 0.24, 0.3]),
            p(GEO.sph, CLOUD_L, [0.4, c * 0.95, -0.1], [0.3, 0.22, 0.28]),
            p(GEO.sph, 0x2e3446, [0, c * 0.7, 0.9], [0.5, 0.2, 0.2]),
            p(GEO.torus, null, [0, 0.02, 0], [1.07, 1.07, 0.8], FLAT, 't'),
            p(GEO.box, YEL, [0.05, c * 1.2 + 0.1, 0.2], [0.07, 0.26, 0.05], [0, 0, 0.4]),
            p(GEO.sph, null, [0, c * 0.4, 1.0], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, c * 1.2 + 0.32, 0.2], [0.07, 0.12, 0.07], [0, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), CLOUD),
              p(GEO.box, YEL, [0, h * 0.62, R(h * 0.62) * 1.04], [0.1, h * 0.3, 0.04], [-Math.atan((t - 1) / h), 0, 0.5]),
              p(GEO.box, YEL, [0.06, h * 0.36, R(h * 0.36) * 1.04], [0.1, h * 0.28, 0.04], [-Math.atan((t - 1) / h), 0, -0.5]),
              p(GEO.sph, CLOUD_L, [0, h, 0], [t * 1.05, 0.14, t * 1.05]),
              p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.4], FLAT, 't'),
              p(GEO.sph, null, [0.1, h * 0.5, R(h * 0.5) * 1.1], 0.06, [0, 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.octa, 0xfff0a0, [0, 0, 0], [0.2, 0.36, 0.1]),
          p(GEO.box, YEL, [0.02, 0.0, 0.08], [0.06, 0.4, 0.02], [0, 0, 0.35]),
          p(GEO.torus, null, [0, 0, 0], [0.3, 0.3, 0.6], [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0, 0.09], 0.06, [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.42, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
    // Hagel-Hartmut
    (kit) => {
      const { p, GEO, FLAT, tube, dome, domePt } = kit;
      const ICE = 0xdcecff, ICE_D = 0x8ab0e0, ICE_L = 0xffffff;
      return {
        nick: ['Hagelkeule', 'Eishelm', 'Hagelpanzer', 'Hagelkorn'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x4a5a78, [0, 0.28, 0], [0.04, 0.56, 0.04]),
            p(GEO.sph, ICE, [0, 0.78, 0], [0.24, 0.24, 0.24]),
            ...[[0.2, 0.9, 0], [-0.2, 0.9, 0.05], [0, 1.02, 0.1], [0.15, 0.62, 0.12], [-0.17, 0.65, -0.1]].map(([x, y, z], i) => p(GEO.cone, i % 2 ? ICE_L : ICE_D, [x, y, z], [0.07, 0.2, 0.07], [z * 3, 0, -x * 4])),
            p(GEO.cyl, null, [0, 0.5, 0], [0.065, 0.05, 0.065], [0, 0, 0], 't'),
            p(GEO.sph, null, [0, 0.8, 0.2], 0.045, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.2, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.8, 0], r: 0.36 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(ICE, c),
            p(GEO.torus, null, [0, 0.02, 0], [1.07, 1.07, 0.8], FLAT, 't'),
            ...[[0, 0.1], [0.9, 0.8], [-0.9, 0.8], [2.4, 0.8], [-2.4, 0.8]].map(([th, ph], i) => p(GEO.cone, i % 2 ? ICE_L : ICE_D, domePt(c, th, ph), [0.1, 0.3, 0.1], [Math.sin(ph) * Math.cos(th) * 1.2, 0, -Math.sin(ph) * Math.sin(th) * 1.2])),
            p(GEO.sph, null, domePt(c, 0, 0.55), 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, c * 1.1 + 0.34, 0], [0.07, 0.12, 0.07], [0, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), ICE),
              ...[[0, 0.7], [0.8, 0.45], [-0.8, 0.5], [1.5, 0.75], [-1.5, 0.7], [0.4, 0.25]].map(([a, y]) => p(GEO.octa, ICE_D, [Math.sin(a) * R(h * y) * 1.04, h * y, Math.cos(a) * R(h * y) * 1.04], [0.14, 0.18, 0.14], [0, a, 0])),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.octa, null, [Math.sin(0.4) * R(h * 0.5) * 1.1, h * 0.5, Math.cos(0.4) * R(h * 0.5) * 1.1], [0.09, 0.12, 0.09], [0, 0.4, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.sph, ICE, [0, 0, 0], [0.26, 0.26, 0.12]),
          ...[[0.26, 0.0], [-0.26, 0.0], [0, 0.26], [0, -0.26]].map(([x, y], i) => p(GEO.cone, i % 2 ? ICE_L : ICE_D, [x, y, 0], [0.07, 0.18, 0.05], [0, 0, -Math.atan2(x, y)])),
          p(GEO.torus, null, [0, 0, 0], [0.32, 0.32, 0.6], [0, 0, 0], 't'),
          p(GEO.sph, null, [0, 0, 0.09], 0.07, [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.44, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
    // Donner-Dieter
    (kit) => {
      const { p, GEO, FLAT, tube, dome } = kit;
      const CLOUD = 0x3a3a54, CLOUD_L = 0x5a5a78, YEL = 0xffe84a, BRASS = 0xc8a040;
      return {
        nick: ['Donner-Trommelstock', 'Lärmschutz-Helm', 'Donnerweste', 'Trommel-Anhänger'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x6a4a2c, [0, 0.34, 0], [0.035, 0.68, 0.035]),
            p(GEO.sph, CLOUD_L, [0, 0.8, 0], [0.18, 0.2, 0.18]),
            p(GEO.sph, CLOUD, [0.1, 0.86, 0.1], [0.1, 0.1, 0.1]),
            p(GEO.box, YEL, [0.0, 0.8, 0.17], [0.05, 0.2, 0.02], [0, 0, 0.5]),
            p(GEO.cyl, null, [0, 0.52, 0], [0.065, 0.05, 0.065], [0, 0, 0], 't'),
            p(GEO.sph, null, [-0.12, 0.8, 0.12], 0.04, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.12, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.8, 0], r: 0.34 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(CLOUD, c),
            p(GEO.torus, BRASS, [0, c * 0.8, 0], [1.0, 1.0, 0.5], [HP, 0, 0]),
            ...[-1, 1].map((s) => p(GEO.cyl, CLOUD_L, [s * 1.1, c * 0.45, 0], [0.4, 0.28, 0.4], [0, 0, HP])),
            ...[-1, 1].map((s) => p(GEO.cyl, null, [s * 1.3, c * 0.45, 0], [0.3, 0.1, 0.3], [0, 0, HP], 't')),
            p(GEO.sph, null, [0, c * 1.0, 0.6], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, c * 1.1 + 0.22, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), CLOUD),
              p(GEO.sph, CLOUD_L, [-0.5, h * 0.7, R(h * 0.7) * 0.98], [0.34, 0.24, 0.2]),
              p(GEO.sph, CLOUD_L, [0.5, h * 0.4, R(h * 0.4) * 0.98], [0.34, 0.24, 0.2]),
              p(GEO.box, YEL, [0, h * 0.5, R(h * 0.5) * 1.05], [0.08, h * 0.5, 0.04], [-Math.atan((t - 1) / h), 0, 0.3]),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.sph, null, [0.08, h * 0.65, R(h * 0.65) * 1.1], 0.06, [0, 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.cyl, 0x6a4a2c, [0, 0, 0], [0.3, 0.14, 0.3], FLAT),
          p(GEO.cyl, 0xe8eef8, [0, 0, 0.08], [0.27, 0.02, 0.27], FLAT),
          p(GEO.box, YEL, [0.0, 0.0, 0.1], [0.06, 0.3, 0.02], [0, 0, 0.5]),
          p(GEO.torus, null, [0, 0, 0], [0.34, 0.34, 0.7], [0, 0, 0], 't'),
          p(GEO.sph, null, [-0.18, 0.18, 0.1], 0.05, [0, 0, 0], 'g'),
          p(GEO.sph, null, [0, 0.42, 0], 0.05, [0, 0, 0], 'x'),
        ],
      };
    },
    // Orkan Olga
    (kit) => {
      const { p, GEO, FLAT, tube, dome } = kit;
      const WIND = 0x8a9ab4, WIND_L = 0xaab8d0, TILE = 0xb8442a, TILE_D = 0x8a2e1c, WOOD = 0x8a6a44;
      return {
        nick: ['Wetterfahne', 'Ziegelhelm', 'Wirbelpanzer', 'Windsack-Anhänger'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, WOOD, [0, 0.4, 0], [0.035, 0.8, 0.035]),
            p(GEO.box, 0x2a3040, [0, 0.82, 0], [0.5, 0.02, 0.02]),
            p(GEO.cone, 0x2a3040, [0.3, 0.82, 0], [0.07, 0.16, 0.02], [0, 0, -HP]),
            p(GEO.box, TILE, [-0.18, 0.82, 0], [0.16, 0.2, 0.02], [0, 0, 0]),
            p(GEO.sph, WIND_L, [0, 1.0, 0], 0.07),
            p(GEO.cyl, null, [0, 0.5, 0], [0.06, 0.05, 0.06], [0, 0, 0], 't'),
            p(GEO.sph, null, [0, 0.82, 0.04], 0.04, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.18, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.85, 0], r: 0.34 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(TILE, c),
            ...[0, 1, 2, 3, 4, 5].map((i) => p(GEO.box, i % 2 ? TILE_D : TILE, [Math.sin(i * 1.05) * 1.0, c * 0.5, Math.cos(i * 1.05) * 1.0], [0.4, 0.06, 0.3], [0.5, i * 1.05, 0])),
            p(GEO.torus, null, [0, 0.02, 0], [1.07, 1.07, 0.8], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.9, 0.7], 0.07, [0, 0, 0], 'g'),
            p(GEO.cone, null, [0, c * 1.1 + 0.2, 0], [0.1, 0.34, 0.1], [0, 0, 0], 'x'),
          ],
          lift: 0,
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.02, 1.02, h), WIND),
              ...[0.2, 0.45, 0.7].map((y, i) => p(GEO.torus, i % 2 ? WIND_L : 0x6a7a94, [0, h * y, 0], [R(h * y) * 1.05, R(h * y) * 1.05, 1.4], [HP + 0.2 * (i - 1), 0, 0])),
              p(GEO.box, TILE, [0.5, h * 0.55, R(h * 0.55) * 1.04], [0.24, 0.05, 0.18], [0.3, 0.4, 0.2]),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
              p(GEO.sph, null, [-0.1, h * 0.58, R(h * 0.58) * 1.1], 0.06, [0, 0, 0], 'g'),
              ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.07, [0, 0, 0], 'x')),
            ],
          };
        },
        talisman: () => [
          p(GEO.cone, 0xff7a2a, [0.05, 0, 0], [0.2, 0.34, 0.2], [0, 0, -HP]),
          p(GEO.cone, 0xf4f6fa, [0.0, 0, 0], [0.17, 0.2, 0.17], [0, 0, -HP]),
          p(GEO.torus, null, [-0.16, 0, 0], [0.22, 0.22, 0.6], [0, HP, 0], 't'),
          p(GEO.sph, null, [0.1, 0, 0.12], 0.05, [0, 0, 0], 'g'),
          p(GEO.sph, null, [-0.3, 0.2, 0], 0.045, [0, 0, 0], 'x'),
        ],
      };
    },
  ],
};
