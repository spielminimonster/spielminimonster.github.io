// Welt 10: Dünenmeer, Spielbild. Wüste, Oase, Hitze: Sandgold, Terrakotta, Oasen-Türkis.
// Kein Import: alle Werkzeuge kommen als `kit` (siehe notizen/welten-format.md). Artnamen tragen das Präfix "duenenmeer-".
const SAND = 0xf0c060;
const TERRA = 0xd8703a;
const OASE = 0x1ec8d8;

export default {
  // ------------------------------------------------------------ Himmel und Licht
  look: {
    sky: {
      day: [0x0f8fc0, 0x2cbcd4, 0xa8e0cc, 0xf8dc92], // grelles Türkis oben, zum Horizont Sandgelb
      night: [0x05061c, 0x0e0c42, 0x231a62, 0x5a3a70], // tiefes Indigo, viele Sterne
      dusk: 0xff9a40,
    },
    fog: { day: 0xe8c488, night: 0x120e3c, near: 22, far: 84 }, // gelber Hitzedunst
    sun: { day: [0xfff2c0, 2.5], night: [0xc8d4ff, 1.9] },
    hemi: { day: [0xffe6b4, 0xc8803a, 1.1], night: [0x8f8fe0, 0x4a3a6a, 1.1] },
    rim: { day: [0xffe090, 0.9], night: [0x7fe0ff, 1.1] },
    cloud: { day: [0xfffaf0, 0xf0d8a8, 0.2], night: [0x2c2a70, 0x0e0a34, 0.12], amount: 0.1 }, // kaum Wolken
    tint: [0xe8bc6a, 0.5],
    stars: 2.3,
    weather: { color: 0xf2d494, k: 1.5, size: 0.075, vy: 0.0, vx: 1.7, sway: 0.25, amount: 0.65 }, // waagerecht wehender Sand
  },

  // ------------------------------------------------------------ Farben der Natur
  farben: {
    haupt: 0xd8a050, akzent: OASE, schatten: 0x6a2a2a,
    nacht: { haupt: 0x7a5a8a, akzent: 0x4fe6ff, schatten: 0x1a1040, rand: 0x7fe0ff },
    laub: [0x1a5a38, 0x2f9a4a, 0x6cc858, 0xc8ec7a], // Palmwedel und Kaktus
    laub2: [0x2a5a5a, 0x4a9a8a, 0x86cdb0, 0xcff0d8], // Agave
    stamm: [0x5a3820, 0x9a6a3a, 0xd8a868], holz: [0x6a4a2a, 0xc09060],
    fels: [0x7a3a2a, 0xc0683a, 0xe8a070], kappe: [0xd8b070, 0xf4dc9c], kappeLage: 'stein',
    gras: [0x8a7a30, 0xc8b04a, 0xf0e08a],
    blumen: [0xff5a8a, 0xffd23a, 0xff9a3a, 0xfff0d0], blumenGlut: 0.25,
    frucht: 0x8a5a2a, glut: 0xffe08a, kristall: [OASE, 0xbff8ff],
    stoff: [0xd8442a, OASE, SAND],
    wasser: [0x0a7a9a, 0x4fe8f0], rand: 0xfff0b0,
    teilchen: [0xf0d090, 0xffe8b0, 0xd8a060],
  },
  boden: {
    basis: 0xe6bc68, // gerippter Sand mit Kieseln
    flecken: [[0xf8d890, 0.4, 150, 30, 110], [0xc08a40, 0.3, 120, 30, 120], [0xd8703a, 0.16, 40, 40, 120], [0xfff0c0, 0.2, 40, 30, 90]],
    halme: [[0xb8843a, 0.4], [0xfff0c0, 0.35], [0xd0a050, 0.3]],
    tupfen: [0x8a6a40, 0xfff0d0, 0xb06a3a], nTupfen: 340,
  },
  insel: { top: SAND, side: 0xc0643a, path: 0xfff0c8, water: OASE, gem: OASE },
  stimmung: [['staub', 60, [0xf6d890, 0xffe8b0, 0xe0b070]], ['gluehwurm', 16, [0x7ffff0, 0xfff0a0]]],
  effekte: { kristall: OASE, fels: 0x8a4a2a, staub: 0xe8c880, gischt: 0xbff8ff, falter: [0, [0xffd23a]], vogel: [3, 0x4a2a1a], licht: [6, 0xfff0a0] },
  staub: 0xe6c880,

  // ------------------------------------------------------------ Natur: Kaktus, Palme, Agave, Mesa, Felsbogen, Knochen
  arten: {
    baeume: [['duenenmeer-palme', 3], ['duenenmeer-kaktus', 4], ['duenenmeer-agavenbaum', 1]],
    pracht: ['duenenmeer-prachtpalme', 'duenenmeer-prachtbogen'],
    pflanzen: [['gras', 5], ['duenenmeer-agave', 3], ['duenenmeer-kugelkaktus', 2.5], ['blumen', 1.5], ['hochgras', 1.2], ['leuchtblume', 0.5]],
    wasser: ['seerose', 'schilf'],
    felsen: [['duenenmeer-mesa', 3], ['fels', 3], ['kiesel', 2.5], ['duenenmeer-bogen', 1.2], ['duenenmeer-knochen', 1.2], ['felsgruppe', 1]],
  },
  natur(kit) {
    const { plan, rohr, band, dreh, prisma, kugel, okta, brocken, kiste, v3, LAGE, TAU } = { ...kit, TAU: Math.PI * 2 };

    const palme = (B, F, o) => {
      const R = B.R, p = o.pracht;
      const H = p ? 3.4 : 1.6 + R() * 0.5;
      const lx = (R() - 0.5) * (p ? 0.9 : 0.5), lz = (R() - 0.5) * (p ? 0.9 : 0.5);
      const top = v3(lx, H, lz);
      B.teil(rohr([v3(0, -0.05, 0), v3(lx * 0.3, H * 0.4, lz * 0.3), v3(lx * 0.8, H * 0.8, lz * 0.8), top], (t) => (p ? 0.17 : 0.085) * (1 - 0.45 * t) * (1 + 0.7 * Math.pow(Math.max(0, 1 - t / 0.15), 2)), B.fern ? 5 : 7, { ringe: B.fern ? 5 : 8 }),
        { c: F.stamm, lage: LAGE.rinde, gy: [0, H], wind: 0.3, phase: B.ph0 });
      const n = B.fern ? 5 : 8;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + R() * 0.3, len = (p ? 1.6 : 0.85) * (0.85 + 0.3 * R()), cs = Math.cos(a), sn = Math.sin(a);
        const pts = [top.clone(), v3(lx + cs * len * 0.45, H + len * 0.3, lz + sn * len * 0.45), v3(lx + cs * len * 0.95, H + len * 0.08 - 0.12 * len, lz + sn * len * 0.95), v3(lx + cs * len * 1.2, H - len * 0.4, lz + sn * len * 1.2)];
        B.teil(band(pts, (t) => (p ? 0.5 : 0.3) * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)) * (0.75 + 0.25 * Math.cos(t * 9)), { ringe: B.fern ? 4 : 7, seite: v3(-sn, 0, cs) }),
          { c: F.laub, lage: LAGE.laub, gy: [H - len * 0.4, H + len * 0.3], wind: 1, phase: B.ph0 + i * 0.3, himmel: 0.15 });
      }
      if (!B.fern) for (let i = 0; i < (p ? 6 : 3); i++) B.teil(kugel(1), { p: [lx + Math.cos(i * 2.1) * 0.12, H - 0.1, lz + Math.sin(i * 2.1) * 0.12], s: p ? 0.14 : 0.07, c: F.frucht, wind: 0.4, phase: B.ph0, himmel: 0.1 });
    };
    plan('duenenmeer-palme', { art: 'baum', varianten: 3 }, palme);
    plan('duenenmeer-prachtpalme', { art: 'pracht', varianten: 1 }, (B, F, o) => palme(B, F, { ...o, pracht: true }));

    const kaktus = (B, F, o) => {
      const R = B.R, p = o.pracht;
      const h = p ? 2.6 : 0.9 + R() * 0.55, k = p ? 2.2 : 1;
      B.teil(dreh([[0, 0], [0.17, 0], [0.2, 0.1], [0.19, 0.7], [0.14, 0.95], [0.07, 1.02], [0, 1.05]], B.fern ? 7 : 10, { lappen: [7, 0.1, 0] }), { s: [k, h, k], c: F.laub, lage: LAGE.laub, gy: [0, h * 1.05], wind: 0.1, himmel: 0.2 });
      const arme = o.variante === 2 ? 1 : 2;
      for (let i = 0; i < arme; i++) {
        const sx = i ? -1 : 1, y = h * (0.34 + 0.18 * i), az = R() * 0.8;
        B.push([0, 0, 0], 1, [0, az, 0]);
        B.teil(rohr([v3(sx * 0.13 * k, y, 0), v3(sx * 0.4 * k, y + 0.02, 0), v3(sx * 0.5 * k, y + h * 0.3, 0)], [0.085 * k, 0.07 * k], 7, { ringe: 6 }), { c: F.laub, lage: LAGE.laub, gy: [0, h], wind: 0.2, himmel: 0.2 });
        B.pop();
      }
      B.teil(okta(), { p: [0.02, h * 1.04, 0], s: [0.07 * k, 0.05 * k, 0.07 * k], c: F.blumen[0], glow: 0.7, himmel: 0 });
    };
    plan('duenenmeer-kaktus', { art: 'baum', varianten: 3 }, kaktus);

    plan('duenenmeer-agavenbaum', { art: 'baum', varianten: 2 }, (B, F) => { // hohe Agave mit Blütenstand
      const R = B.R, n = B.fern ? 7 : 11;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + R() * 0.3, l = 0.55 + R() * 0.2, h = 0.5 + R() * 0.2, cs = Math.cos(a), sn = Math.sin(a);
        B.teil(band([v3(0, 0, 0), v3(cs * l * 0.3, h * 0.9, sn * l * 0.3), v3(cs * l * 0.8, h * 1.0, sn * l * 0.8)], (t) => 0.2 * Math.pow(1 - t, 0.8) + 0.01, { ringe: 4, seite: v3(-sn, 0, cs) }), { c: F.laub2, lage: LAGE.laub, gy: [0, 0.7], wind: 0.3, himmel: 0.1 });
      }
      B.teil(rohr([v3(0, 0, 0), v3(0.04, 1.4, 0.02), v3(0.02, 2.2, 0)], [0.04, 0.02], 5, { ringe: 6 }), { c: F.stamm, wind: 0.5, phase: B.ph0 });
      for (let i = 0; i < 5; i++) B.teil(okta(), { p: [0.03, 1.6 + i * 0.14, 0], s: [0.1, 0.04, 0.05], r: [0, i * 1.2, 0], c: F.blumen[1], glow: 0.5, wind: 0.5, phase: B.ph0, himmel: 0 });
    });

    plan('duenenmeer-agave', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
      const R = B.R, n = B.fern ? 6 : 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + R() * 0.3, l = 0.34 + R() * 0.12, h = 0.2 + R() * 0.1, cs = Math.cos(a), sn = Math.sin(a);
        B.teil(band([v3(0, 0, 0), v3(cs * l * 0.4, h * 1.1, sn * l * 0.4), v3(cs * l, h * 0.8, sn * l)], (t) => 0.13 * Math.pow(1 - t, 0.75) + 0.008, { ringe: 3, seite: v3(-sn, 0, cs) }), { c: F.laub2, lage: LAGE.laub, gy: [0, 0.4], wind: 0.35, phase: B.ph0, himmel: 0.1 });
      }
    });
    plan('duenenmeer-kugelkaktus', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
      const R = B.R;
      for (let i = 0; i < (B.fern ? 1 : 2 + (o.variante % 2)); i++) {
        const a = i * 2.3, d = i ? 0.2 : 0, s = i ? 0.17 : 0.26;
        B.teil(dreh([[0, 0], [0.5, 0.02], [0.96, 0.45], [0.74, 0.92], [0, 1.08]], 10, { lappen: [8, 0.12, R() * 3] }), { p: [Math.cos(a) * d, 0, Math.sin(a) * d], s: [s, s * 1.1, s], c: F.laub, lage: LAGE.laub, gy: [0, s * 1.1], himmel: 0.2 });
        B.teil(okta(), { p: [Math.cos(a) * d, s * 1.18, Math.sin(a) * d], s: s * 0.28, c: F.blumen[i % 3], glow: 0.6, himmel: 0 });
      }
    });

    plan('duenenmeer-mesa', { art: 'fels', varianten: 3 }, (B, F, o) => { // Sandstein-Mesa aus Terrakotta-Schichten
      const R = B.R, n = 3 + o.variante;
      let y = 0;
      for (let i = 0; i < n; i++) {
        const h = 0.14 + R() * 0.12, r = 0.52 - i * 0.05 + R() * 0.04;
        B.teil(prisma(9, 0.92, 0), { p: [0, y - 0.02, 0], s: [r, h + 0.02, r * 0.88], r: [0, R() * 3, 0], c: F.fels[i % 3], gy: [y, y + h], lage: LAGE.stein, himmel: 0.1, licht: 0.2 });
        y += h * 0.98;
      }
      B.teil(prisma(9, 0.96, 0), { p: [0, y - 0.01, 0], s: [0.38, 0.05, 0.34], c: F.kappe, lage: LAGE.stein });
    });
    plan('duenenmeer-bogen', { art: 'fels', varianten: 2 }, (B, F) => { // Felsbogen
      const pts = [];
      for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8); pts.push(v3(-Math.cos(a) * 0.75, 0.3 + Math.sin(a) * 0.62, 0)); }
      B.teil(rohr(pts, [0.2, 0.2], 6, { ringe: 10, flach: true }), { c: F.fels, gy: [0, 1.0], lage: LAGE.stein, licht: 0.25, himmel: 0.15 });
      for (const sx of [-1, 1]) B.teil(brocken(1), { p: [sx * 0.75, 0.06, 0], s: [0.3, 0.32, 0.26], c: F.fels, lage: LAGE.stein, gy: [0, 0.5] });
    });
    plan('duenenmeer-prachtbogen', { art: 'pracht', varianten: 1 }, (B, F) => {
      const pts = [];
      for (let i = 0; i <= 10; i++) { const a = Math.PI * (i / 10); pts.push(v3(-Math.cos(a) * 1.5, 0.5 + Math.sin(a) * 1.5, 0)); }
      B.teil(rohr(pts, [0.42, 0.34], 7, { ringe: 12, flach: true }), { c: F.fels, gy: [0, 2.1], lage: LAGE.stein, licht: 0.3, himmel: 0.15 });
      for (const sx of [-1, 1]) B.teil(brocken(2), { p: [sx * 1.5, 0.1, 0], s: [0.65, 0.7, 0.55], c: F.fels, lage: LAGE.stein, gy: [0, 1.0] });
      B.teil(kiste(), { p: [0, 2.05, 0], s: [0.5, 0.09, 0.4], c: F.kappe, lage: LAGE.stein });
    });
    plan('duenenmeer-knochen', { art: 'deko', varianten: 2 }, (B) => { // Fossil: Rippen und Schädel halb im Sand
      const bein = 0xf0e6c8;
      for (let i = 0; i < 4; i++) {
        const z = -0.32 + i * 0.22, pts = [];
        for (let k = 0; k <= 6; k++) { const a = (Math.PI * k) / 6; pts.push(v3(Math.cos(a) * 0.3 * (1 - i * 0.06), Math.sin(a) * 0.4 * (1 - i * 0.08) - 0.08, z)); }
        B.teil(rohr(pts, [0.035, 0.022], 5, { ringe: 6 }), { c: bein, gy: [0, 0.35], lage: LAGE.stein, himmel: 0.1 });
      }
      B.teil(rohr([v3(0, 0.3, -0.45), v3(0, 0.34, 0.5)], [0.04, 0.035], 5, { ringe: 3 }), { c: bein, lage: LAGE.stein });
      B.teil(kugel(1), { p: [0, 0.12, 0.7], s: [0.17, 0.13, 0.2], c: bein, lage: LAGE.stein });
      for (const sx of [-1, 1]) B.teil(kugel(1), { p: [sx * 0.08, 0.17, 0.86], s: 0.04, c: 0x3a2a20 });
    });
  },

  // ------------------------------------------------------------ Kulisse (Schollen im Dunst)
  build(B, kit) {
    const { SPOT, spot, tree, hdrCol, rng, TAU } = kit;
    const R = B.R;
    const TOP = 0xf0c870;
    const SIDE = 0xc0643a;
    const BAND = [0xd8703a, 0xe8a060, 0xb05030, 0xf0c080];
    const palme = (S, x, z, s, lean = 0.2) => {
      S.push([x, 0, z], s);
      S.add('cyl', 0x9a6a3a, [lean * 0.4, 0.8, 0], [0.09, 1.6, 0.09], [0, 0, -lean]);
      for (let i = 0; i < 6; i++) S.add('half', i % 2 ? 0x3aa050 : 0x2a8a44, [-lean * 0.8 + Math.cos(i * 1.05) * 0.4, 1.58 - 0.08 * (i % 2), Math.sin(i * 1.05) * 0.4], [0.5, 0.12, 0.2], [0, -i * 1.05, 0.2]);
      S.add('sph', 0x6a4a2a, [-lean * 0.8, 1.52, 0], 0.09);
      S.pop();
    };
    const kaktus = (S, x, z, s) => {
      S.push([x, 0, z], s);
      S.add('cyl', 0x3a9a50, [0, 0.55, 0], [0.16, 1.1, 0.16]);
      S.add('sph', 0x3a9a50, [0, 1.1, 0], [0.16, 0.14, 0.16]);
      S.add('cyl', 0x3a9a50, [0.3, 0.7, 0], [0.1, 0.4, 0.1]);
      S.add('cyl', 0x3a9a50, [0.2, 0.62, 0], [0.09, 0.24, 0.09], [0, 0, Math.PI / 2 - 0.2]);
      S.add('cyl', 0x3a9a50, [-0.28, 0.85, 0], [0.09, 0.34, 0.09]);
      S.add('cyl', 0x3a9a50, [-0.2, 0.75, 0], [0.08, 0.2, 0.08], [0, 0, -(Math.PI / 2 - 0.2)]);
      S.glow('octa', 0xff5a8a, 1.5, [0, 1.2, 0], [0.06, 0.05, 0.06]);
      S.pop();
    };
    const mesa = (S, x, z, s, h = 1) => { // Terrakotta-Schichten, oben Sand
      S.push([x, 0, z], s);
      let y = 0;
      const n = Math.round(3 + h * 2);
      for (let i = 0; i < n; i++) {
        const hh = 0.28 * h * (0.8 + R() * 0.4), r = 0.9 - i * 0.07;
        S.add('stump', BAND[i % 4], [0, y + hh / 2, 0], [r, hh, r * 0.88]);
        y += hh * 0.98;
      }
      S.add('stump', 0xf0c870, [0, y + 0.03, 0], [0.7, 0.07, 0.62]);
      S.pop();
      return y * s;
    };
    const duene = (S, x, z, sx, h, col = 0xf6d484) => S.add('half', col, [x, -0.02, z], [sx, h, sx * 0.7]);
    const bogen = (S, x, z, s) => {
      S.push([x, 0, z], s);
      for (const sx of [-1, 1]) S.add('stump', 0xc8683a, [sx * 0.6, 0.55, 0], [0.34, 1.1, 0.3]);
      S.add('half', 0xd8803e, [0, 1.0, 0], [0.9, 0.5, 0.3]);
      S.pop();
    };
    const knochen = (S, x, z, s) => {
      S.push([x, 0, z], s);
      for (let i = 0; i < 4; i++) S.add('torus', 0xf0e6c8, [0, 0.0, -0.3 + i * 0.22], [0.34 - i * 0.03, 0.34 - i * 0.03, 1.2], [0, 0, 0]);
      S.add('cyl', 0xf0e6c8, [0, 0.3, 0.0], [0.03, 0.9, 0.03], [Math.PI / 2, 0, 0]);
      S.add('sph', 0xf0e6c8, [0, 0.14, 0.7], [0.17, 0.13, 0.2]);
      S.pop();
    };

    // nah links: Oase mit Palmen und türkisem Teich
    const a = B.isle(...SPOT.nl, 1.9, TOP, SIDE);
    a.S.glow('disc', 0x1ec8d8, 1.0, [0.1, 0.03, 0.55], [1.0, 0.05, 0.56]);
    a.S.add('torus', 0xe8a060, [0.1, 0.04, 0.55], [1.02, 0.56, 1.5], [Math.PI / 2, 0, 0]);
    palme(a.S, -1.1, -0.35, 1.0, 0.25);
    palme(a.S, 1.2, -0.5, 0.78, -0.2);
    palme(a.S, -0.2, -0.95, 0.6, 0.1);
    for (let i = 0; i < 5; i++) { const [x, z] = spot(R, 1.9, 1, 0.82, 0.3, 0.85); a.S.add('cyl', 0x4aa85a, [x, 0.12, z], [0.02, 0.24, 0.02]); }

    // nah rechts: Mesa mit Felsbogen
    const b = B.isle(...SPOT.nr, 2.0, TOP, SIDE);
    mesa(b.S, 0.35, -0.3, 0.85, 1.2);
    bogen(b.S, -1.0, 0.25, 0.6);
    kaktus(b.S, 1.2, 0.55, 0.6);
    b.S.add('half', 0xf6d484, [-0.3, 0, 0.7], [0.55, 0.22, 0.4]);

    // Mitte links: Dünen, Kakteen, Fossil, Windhose steigt später als Teilchen auf
    const c = B.isle(...SPOT.ml, 3.0, TOP, SIDE, { sx: 1.1 });
    duene(c.S, -1.4, -0.4, 1.6, 0.8);
    duene(c.S, 0.8, -1.1, 1.3, 0.6, 0xf8dc94);
    duene(c.S, 1.7, 0.5, 1.0, 0.4);
    kaktus(c.S, -0.4, 0.55, 0.9);
    kaktus(c.S, 2.2, -0.3, 0.7);
    knochen(c.S, -2.1, 0.7, 0.9);
    mesa(c.S, 0.5, -1.7, 0.5, 0.8);

    // Mitte rechts: zweite Oase und Agaven
    const d = B.isle(...SPOT.mr, 2.3, TOP, SIDE);
    d.S.glow('disc', 0x1ec8d8, 0.95, [-0.3, 0.03, 0.45], [0.8, 0.05, 0.42]);
    palme(d.S, -1.2, -0.3, 0.85, 0.2);
    palme(d.S, 0.5, -0.7, 0.6, -0.15);
    mesa(d.S, 1.4, -0.2, 0.5, 0.9);
    tree(d.S, 0.9, 0.5, 0.7, 0);

    // fern: große Mesa-Landschaft mit Felsbogen und Fata-Morgana-Schimmer
    const f = B.isle(...SPOT.far, 6.2, 0xf4cc7a, SIDE, { sx: 1.25, bob: 0.2 });
    mesa(f.S, -2.6, -1.2, 2.6, 1.5);
    mesa(f.S, 2.0, -1.6, 3.2, 1.9);
    mesa(f.S, 4.8, 0.2, 1.6, 1.0);
    bogen(f.S, -0.2, 0.6, 1.9);
    duene(f.S, -4.6, 1.2, 2.2, 1.0);
    duene(f.S, 1.0, 2.6, 2.6, 0.8, 0xf8dc94);
    palme(f.S, 3.0, 1.6, 2.0, 0.2);
    palme(f.S, 3.8, 2.1, 1.6, -0.2);
    f.S.glow('disc', 0x1ec8d8, 0.9, [3.2, 0.03, 2.4], [1.5, 0.05, 0.7]);

    // vorn unten
    const g1 = B.isle(...SPOT.fl, 0.75, TOP, SIDE);
    kaktus(g1.S, 0, 0, 0.5);
    const g2 = B.isle(...SPOT.fr, 0.7, TOP, SIDE);
    mesa(g2.S, 0, 0, 0.3, 0.8);

    // Hitzeflimmern und treibender Sand: helle Körnchen, die waagerecht ziehen
    const N = 46;
    const sand = [];
    for (let i = 0; i < N; i++) sand.push({ x: -4 + R() * 40, y: -1 + R() * 9, z: -16 - R() * 30, v: 1.2 + R() * 1.8, ph: R() * 6 });
    const sc = [hdrCol(0xf6d890, 1.4), hdrCol(0xffe8b0, 1.5)];
    B.motes(N, 0.11, (i, t, dt, pos, col, boost) => {
      const s = sand[i];
      const x = ((s.x + t * s.v * (1 + boost * 2) + 14) % 44) - 18;
      pos[i * 3] = x; pos[i * 3 + 1] = s.y + Math.sin(t * 0.9 + s.ph) * 0.25; pos[i * 3 + 2] = s.z;
      const k = 0.35 + 0.35 * Math.sin(t * 2 + s.ph);
      col[i * 3] = sc[i % 2][0] * k; col[i * 3 + 1] = sc[i % 2][1] * k; col[i * 3 + 2] = sc[i % 2][2] * k;
    });
    // Windhose: eine Spirale aus Staub über der fernen Scholle
    const NW = 34;
    const wind = hdrCol(0xf0d49a, 1.3);
    B.motes(NW, 0.14, (i, t, dt, pos, col, boost) => {
      const u = (i / NW + t * 0.07) % 1;
      const p = f.group.position, sca = f.sc;
      const ang = u * 14 + t * 2.2 + i, rad = (0.4 + u * 1.3) * sca * 1.6;
      pos[i * 3] = p.x + 14 * sca * 0.1 + Math.cos(ang) * rad; pos[i * 3 + 1] = p.y + u * 6.5 * sca; pos[i * 3 + 2] = p.z + 4.5 * sca + Math.sin(ang) * rad * 0.5;
      const k = Math.sin(u * Math.PI) * 0.7;
      col[i * 3] = wind[0] * k; col[i * 3 + 1] = wind[1] * k; col[i * 3 + 2] = wind[2] * k;
    });
  },

  // ------------------------------------------------------------ Ferne: Dünenkämme, Mesas, Pyramide, Hitzeflimmern
  ferne(N, A, kit) {
    const { C, rng } = kit;
    const r = rng(1010);
    N.kamm(185, (x) => 480 - 60 * Math.sin(x / 330 + 0.4) - 24 * Math.sin(x / 117 + 1.2), { oben: C(0xe8b878), unten: C(0xd09860), dunst: 0.78, a: 0.9 });
    // Pyramide am Horizont
    N.eck(180, [[520, 470], [610, 360], [700, 470]], { oben: C(0xe8c080), unten: C(0xc89860), dunst: 0.72, a: 0.85 });
    // Mesas: flache Tafelberge
    for (const [x, w, h] of [[120, 160, 130], [860, 190, 170], [1000, 100, 90]]) N.eck(150, [[x - w, 560], [x - w * 0.8, 560 - h], [x + w * 0.8, 560 - h], [x + w, 560]], { oben: C(0xd8804a), unten: C(0xb05c36), dunst: 0.62, a: 0.92 });
    N.kamm(140, (x) => 580 - 70 * Math.sin(x / 240 + 2.0) - 26 * Math.sin(x / 83 + 0.5) - 8 * Math.sin(x / 29), { oben: C(0xf0c47c), unten: C(0xd8a060), dunst: 0.55, a: 0.93 });
    N.kamm(104, (x) => 700 - 55 * Math.sin(x / 190 + 4.1) - 22 * Math.sin(x / 71 + 1), { oben: C(0xf8d68c), unten: C(0xe0a868), dunst: 0.38, a: 0.96, n: 110, tief: 300 });
    // Palmen-Tupfen auf dem vorderen Kamm
    for (let i = 0; i < 9; i++) {
      const x = -200 + r() * 1500, y = 690 - 55 * Math.sin(x / 190 + 4.1) - 22 * Math.sin(x / 71 + 1);
      N.tupfer(104, x, y - 24, 22 + r() * 12, 26 + r() * 10, C(0x4a9a50), { a: 0.8, dunst: 0.4 });
    }
    // Hitzeflimmern über den Dünen: schwache, wandernde Schleier
    for (let i = 0; i < 7; i++) A.tupfer(150, -200 + r() * 1500, 540 + r() * 120, 240 + r() * 200, 22, C(0xffe8b0).multiplyScalar(0.7), { a: 0.18, glow: 1, tag: 1, mx: 200, tempo: 0.02, wachs: 0.3, ph: r() });
    // Nachts: Sternenhaufen im Sand-Dunst
    A.tupfer(190, 540, 380, 900, 220, C(0x8a7ad8).multiplyScalar(0.6), { a: 0.3, glow: 1, nacht: 1, ph: 0.4 });
  },

  // ------------------------------------------------------------ Weltkarte
  karte: {
    look: { tile: [0xf0c060, 0xd8a048], glow: OASE, css: '#ffd070' },
    features: [
      // Kaktus
      [[ 'cyl', 0, 0x3a9a50, 1, 0, 0.3, 0, 0.1, 0.6, 0.1], ['cyl', 0, 0x3a9a50, 1, 0.2, 0.34, 0, 0.06, 0.28, 0.06], ['cyl', 0, 0x3a9a50, 1, -0.18, 0.28, 0, 0.06, 0.22, 0.06], ['sph', 1, 0xff5a8a, 1.5, 0, 0.62, 0, 0.05, 0.04, 0.05]],
      // Oase: Teich mit Palme
      [['cyl', 1, 0x1ec8d8, 1.0, 0, 0.012, 0, 0.5, 0.024, 0.5], ['cyl', 0, 0x9a6a3a, 1, -0.15, 0.25, 0.05, 0.035, 0.5, 0.035], ['half', 0, 0x2f9a4a, 1, -0.15, 0.5, 0.05, 0.26, 0.1, 0.26]],
      // Mesa
      [['cyl', 0, 0xd8703a, 1, 0, 0.1, 0, 0.36, 0.2, 0.32], ['cyl', 0, 0xe8a060, 1, 0, 0.26, 0, 0.3, 0.12, 0.27], ['cyl', 0, 0xf4d488, 1, 0, 0.35, 0, 0.26, 0.05, 0.24]],
      // Agave
      [['cone', 0, 0x6aa89a, 1, -0.06, 0.18, 0, 0.07, 0.4, 0.07], ['cone', 0, 0x4a9a8a, 1, 0.1, 0.14, 0.06, 0.07, 0.32, 0.07], ['cone', 0, 0x86cdb0, 1, 0, 0.16, -0.1, 0.07, 0.34, 0.07]],
      // Düne mit Knochen
      [['half', 0, 0xf6d484, 1, 0, 0, 0, 0.5, 0.2, 0.36], ['cyl', 0, 0xf0e6c8, 1, 0.1, 0.22, 0.05, 0.02, 0.28, 0.02]],
    ],
    schwebt: false,
  },

  // ------------------------------------------------------------ Bosse
  bosse: [
    // 0 Sonnenbrand-Sabine: glühende Sonne mit Sonnenbrille
    (rig, kit) => {
      const { GEO, add, group, fract } = kit;
      const { body, M } = rig;
      const skin = M(0xffa21e, { roughness: 0.4, emissive: 0xff6a10, emissiveIntensity: 0.3 });
      const burn = M(0xff5a3a, { roughness: 0.5 });
      const rayM = rig.glowM(0xffcf3a, 0.85);
      const frame = M(0x1c1424, { roughness: 0.3 });
      const lens = rig.fx(0x14101c, 0.82, 0);
      const lip = M(0xb02a2a, { roughness: 0.4 });
      const rays = group(body, [0, 1.25, -0.2]);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2;
        add(rays, GEO.cone, rayM, [Math.cos(a) * 1.28, Math.sin(a) * 1.28, 0], [0.17, i % 2 ? 0.5 : 0.7, 0.17], [0, 0, a - Math.PI / 2]);
      }
      add(body, GEO.sph, skin, [0, 1.25, 0], [1.02, 1.02, 0.95]);
      for (const s of [-1, 1]) {
        rig.eye(body, [s * 0.36, 1.35, 0.78], 0.15, 0xffe14a);
        add(body, GEO.sph, lens.m, [s * 0.36, 1.35, 0.86], [0.3, 0.22, 0.09]); // Brillenglas
        add(body, GEO.torus, frame, [s * 0.36, 1.35, 0.88], [0.3, 0.22, 0.4]);
        add(body, GEO.sph, burn, [s * 0.66, 1.0, 0.6], [0.18, 0.13, 0.1]); // Sonnenbrand auf den Wangen
        add(body, GEO.sph, skin, [s * 1.05, 0.9, 0.1], [0.22, 0.3, 0.22]); // Händchen
        add(body, GEO.box, frame, [s * 0.74, 1.37, 0.55], [0.06, 0.05, 0.5], [0, s * 0.35, 0]);
      }
      add(body, GEO.box, frame, [0, 1.38, 0.9], [0.18, 0.04, 0.05]);
      add(body, GEO.sph, lip, [0, 0.88, 0.9], [0.26, 0.09, 0.1]);
      const nose = add(body, GEO.sph, rig.weakM(0xfff6f0), [0, 1.14, 0.98], 0.15); // Sonnencreme-Klecks
      rig.weakParts.push(nose);
      rig.weakSpot(body, [0, 1.14, 1.06], [0, 0, 1], 0.26);
      for (let i = 0; i < 4; i++) rig.hurtAt(0.7 - i * 0.12, add(body, GEO.box, M(0xfff0d8), [-0.5 + i * 0.35, 1.7 - (i % 2) * 0.5, 0.78 - (i % 2) * 0.1], [0.14, 0.02, 0.09], [0.6, 0.2 * i, 0.3 * i])); // Hautfetzen
      rig.plaster(body, [-0.55, 0.75, 0.7], [-0.5, 0.2, 0.8], 0.4, 0.34, 0.5, true);
      rig.addStars(body, [0, 2.85, -0.2], 0.4);
      rig.custom = (s) => {
        rays.rotation.z = s.t * 0.22 * (1 + s.rageK * 2.5);
        rays.scale.setScalar(1 + 0.05 * Math.sin(s.ph * 3) + 0.2 * s.rageK - 0.2 * s.endK);
        nose.scale.setScalar(0.15 * (0.9 + 0.2 * s.pulse));
        rig.sy = 1 + 0.025 * Math.sin(s.ph * 2.4);
      };
    },

    // 1 Fata-Morgana-Max: flimmernder, halbdurchsichtiger Doppelgänger
    (rig, kit) => {
      const { GEO, add, group, lerp } = kit;
      const { body, M } = rig;
      const air = rig.fx(0x9ef0ff, 0.5, 0.35);
      const echo = rig.fx(0xffb878, 0.24, 0.3);
      const ring = rig.fx(0xfff0b0, 0.3, 0.6);
      const trunk = M(0x9a6a3a), palm = M(0x2f9a4a), pool = rig.weakM(0x1ec8d8, 0.9);
      const ghost = group(body, [0.4, 0, -0.2]);
      add(ghost, GEO.sph, echo.m, [0, 1.05, 0], [0.8, 0.95, 0.7]).castShadow = false;
      add(ghost, GEO.sph, echo.m, [0, 1.95, 0], [0.5, 0.5, 0.45]).castShadow = false;
      const main = group(body);
      add(main, GEO.sph, air.m, [0, 1.05, 0], [0.82, 0.98, 0.72]).castShadow = false;
      add(main, GEO.sph, air.m, [0, 1.95, 0], [0.52, 0.52, 0.48]).castShadow = false;
      for (const s of [-1, 1]) {
        rig.eye(main, [s * 0.2, 2.0, 0.38], 0.13, 0x6ff0ff);
        add(main, GEO.sph, air.m, [s * 0.95, 1.1, 0], [0.2, 0.38, 0.2]).castShadow = false;
      }
      add(main, GEO.half, rig.black, [0, 1.8, 0.45], [0.2, 0.08, 0.05], [Math.PI, 0, 0]); // Lächeln
      // eine kleine Oase im Bauch: das ist der Schwachpunkt
      add(main, GEO.cyl, trunk, [-0.1, 0.95, 0.2], [0.03, 0.3, 0.03]);
      add(main, GEO.half, palm, [-0.1, 1.12, 0.2], [0.17, 0.07, 0.17]);
      const wp = add(main, GEO.cyl, pool, [0.12, 0.78, 0.3], [0.22, 0.04, 0.16]);
      rig.weakParts.push(wp);
      rig.weakSpot(main, [0.0, 0.95, 0.5], [0, 0, 1], 0.28);
      const rings = [0, 1, 2].map((i) => { const m = new kit.THREE.Mesh(new kit.THREE.TorusGeometry(1, 0.025, 6, 40), ring.m); m.rotation.x = Math.PI / 2; main.add(m); return m; });
      rig.plaster(main, [-0.6, 1.3, 0.5], [-0.6, 0.2, 0.7], 0.4, 0.34, 0.5, true);
      rig.addStars(main, [0, 2.75, 0], 0.4);
      rig.custom = (s) => {
        const real = s.weakK; // im Schwachpunkt-Fenster ist Max echt: der Doppelgänger fällt zusammen, er wird deckend
        ghost.position.x = lerp(0.45 * Math.sin(s.t * 1.7), 0, real);
        ghost.position.y = 0.05 * Math.sin(s.t * 6.3) * (1 - real);
        echo.op = 0.26 * (1 - real) * (0.7 + 0.3 * Math.sin(s.t * 9));
        air.op = lerp(0.42 + 0.14 * Math.sin(s.t * 7.1) + 0.06 * Math.sin(s.t * 23), 0.9, real);
        main.scale.set(1 + 0.02 * Math.sin(s.t * 31) * (1 - real), 1, 1);
        rings.forEach((r, i) => { const u = (s.t * 0.4 + i / 3) % 1; r.position.y = 0.1 + u * 2.4; r.scale.setScalar(0.5 + 0.35 * Math.sin(u * Math.PI)); ring.op = 0.28 * (1 - real); });
        rig.lift = 0.08 + 0.05 * Math.sin(s.t * 2) + 0.05 * s.rageK * Math.sin(s.t * 20);
      };
    },

    // 2 Kamel-Kalle: Kamel, die Höcker sind sein Schild
    (rig, kit) => {
      const { GEO, add, group, hose } = kit;
      const { body, M } = rig;
      const fur = M(0xd8a868, { roughness: 0.7 });
      const dark = M(0xa8783a, { roughness: 0.7 });
      const cream = M(0xf2dcb0, { roughness: 0.6 });
      const red = M(0xd8442a), blue = M(0x2a6ac8), gold = rig.glowM(0xffcf3a, 0.5);
      const lashes = M(0x3a2a1c);
      add(body, GEO.sph, fur, [0, 0.95, 0], [0.95, 0.85, 1.0]);
      for (const [x, z] of [[-0.45, 0.45], [0.45, 0.45], [-0.45, -0.5], [0.45, -0.5]]) add(body, GEO.cyl, dark, [x, 0.25, z], [0.17, 0.5, 0.17]);
      // zwei Höcker
      const hump1 = add(body, GEO.sph, fur, [0, 1.75, -0.3], [0.5, 0.58, 0.5]);
      const hump2 = add(body, GEO.sph, fur, [0, 1.62, -0.95], [0.46, 0.5, 0.46]);
      // Satteldecke
      add(body, GEO.box, red, [0, 1.45, 0.05], [1.3, 0.06, 0.8], [0.1, 0, 0]);
      add(body, GEO.box, blue, [0, 1.47, 0.05], [1.32, 0.04, 0.2], [0.1, 0, 0]);
      for (const s of [-1, 1]) add(body, GEO.sph, gold, [s * 0.66, 1.25, 0.05], 0.07);
      // Hals und Kopf
      hose(body, fur, [[0, 1.1, 0.5], [0, 1.5, 0.75], [0, 1.95, 0.7]], 0.2);
      const head = group(body, [0, 2.1, 0.75]);
      add(head, GEO.sph, fur, [0, 0, 0], [0.34, 0.3, 0.36]);
      const snout = add(head, GEO.sph, cream, [0, -0.08, 0.33], [0.24, 0.17, 0.2]);
      add(head, GEO.sph, rig.black, [-0.08, -0.04, 0.52], 0.035);
      add(head, GEO.sph, rig.black, [0.08, -0.04, 0.52], 0.035);
      for (const s of [-1, 1]) {
        rig.eye(head, [s * 0.19, 0.1, 0.27], 0.12, 0x6a4a1a);
        add(head, GEO.sph, fur, [s * 0.3, 0.3, -0.04], [0.09, 0.15, 0.07]);
        add(head, GEO.cyl, lashes, [s * 0.19, 0.25, 0.32], [0.012, 0.1, 0.012], [0.3, 0, s * 0.5]);
      }
      add(body, GEO.sph, dark, [0.05, 0.95, -1.0], [0.12, 0.2, 0.12]); // Schwanzquaste
      const tassel = add(body, GEO.sph, rig.weakM(0xffcf3a), [0, 1.0, 0.98], 0.14); // Wasserflaschen-Quaste als Schwachpunkt
      rig.weakParts.push(tassel);
      rig.weakSpot(body, [0, 1.0, 1.05], [0, 0, 1], 0.26);
      rig.plaster(body, [-0.6, 1.0, 0.7], [-0.55, 0.2, 0.8], 0.4, 0.34, 0.5, true);
      rig.addStars(body, [0, 2.8, 0.7], 0.4);
      rig.custom = (s) => {
        snout.position.x = Math.sin(s.ph * 5) * 0.05; // kaut Dinge
        head.rotation.z = Math.sin(s.ph * 1.2) * 0.07;
        hump1.scale.set(0.5, 0.58 + 0.03 * Math.sin(s.ph * 2), 0.5);
        const sh = s.shield > 0 ? 1 : 0; // Schild: Höcker plustern sich
        hump1.scale.multiplyScalar(1 + 0.18 * sh); hump2.scale.set(0.46 * (1 + 0.18 * sh), 0.5 * (1 + 0.18 * sh), 0.46 * (1 + 0.18 * sh));
        rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.06 * s.rageK;
      };
    },

    // 3 Die Sanduhr (Endboss): Riesensanduhr; in der zweiten Phase dreht sie sich um
    (rig, kit) => {
      const { GEO, add, group, damp, fract } = kit;
      const { body, M } = rig;
      const glass = rig.fx(0xbfefff, 0.26, 0.2);
      const brass = rig.metalM(0xc89a3a, 0.1);
      const wood = M(0x6a3a22, { roughness: 0.6 });
      const sandM = rig.glowM(0xf0b848, 0.45);
      const piv = group(body, [0, 1.4, 0]);
      const hg = group(piv);
      hg.scale.setScalar(0.74);
      add(hg, GEO.cone, glass.m, [0, 0.75, 0], [0.95, 1.5, 0.95], [Math.PI, 0, 0]).castShadow = false; // oberer Kolben
      add(hg, GEO.cone, glass.m, [0, -0.75, 0], [0.95, 1.5, 0.95]).castShadow = false; // unterer Kolben
      add(hg, GEO.half, glass.m, [0, 1.5, 0], [0.95, 0.35, 0.95]).castShadow = false;
      add(hg, GEO.half, glass.m, [0, -1.5, 0], [0.95, 0.35, 0.95], [Math.PI, 0, 0]).castShadow = false;
      for (const y of [-1.72, 1.72]) {
        add(hg, GEO.cyl, wood, [0, y, 0], [1.2, 0.16, 1.2]);
        add(hg, GEO.torus, brass, [0, y + (y > 0 ? -0.08 : 0.08), 0], [1.14, 1.14, 0.5], [Math.PI / 2, 0, 0]);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 + 0.4;
        add(hg, GEO.cyl, brass, [Math.cos(a) * 1.08, 0, Math.sin(a) * 1.08], [0.06, 3.4, 0.06]);
      }
      const up = add(hg, GEO.cone, sandM, [0, 0.6, 0], [0.8, 1.2, 0.8], [Math.PI, 0, 0]);
      const down = add(hg, GEO.cone, sandM, [0, -1.5, 0], [0.2, 0.1, 0.2]);
      const stream = add(hg, GEO.cyl, sandM, [0, -0.6, 0], [0.035, 1.5, 0.035]);
      // Gesicht auf einer Messingscheibe (dreht sich nicht mit)
      add(body, GEO.cyl, brass, [0, 1.4, 0.68], [0.42, 0.08, 0.42], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) rig.eye(body, [s * 0.17, 1.46, 0.78], 0.12, 0xffd23a);
      add(body, GEO.half, rig.black, [0, 1.25, 0.76], [0.14, 0.05, 0.05], [Math.PI, 0, 0]);
      const grain = add(body, GEO.sph, rig.weakM(0xffe27a), [0, 0.95, 0.85], 0.13); // das letzte Sandkorn
      rig.weakParts.push(grain);
      rig.weakSpot(body, [0, 0.95, 0.92], [0, 0, 1], 0.26);
      rig.crack(hg, [0.3, 0.9, 0.5], [0.3, 0.2, 1], 0.3, 0.45, 0.6);
      rig.plaster(body, [-0.9, 0.5, 0.5], [-0.7, 0.1, 0.7], 0.4, 0.34, 0.4, true);
      rig.addStars(body, [0, 3.2, 0], 0.45);
      let flip = 0, p = 0;
      rig.custom = (s) => {
        flip = damp(flip, s.phase2 ? 1 : 0, 2.2, s.dt);
        piv.rotation.z = flip * Math.PI;
        p = fract(s.ph * (0.045 + 0.04 * s.rageK));
        const k = 1 - p;
        up.scale.set(0.8 * (0.25 + 0.75 * k), 1.2 * k + 0.02, 0.8 * (0.25 + 0.75 * k));
        up.position.y = 0.0 + 1.2 * k * 0.5 + 0.02;
        down.scale.set(0.9 * (0.3 + 0.7 * p), 1.3 * p + 0.02, 0.9 * (0.3 + 0.7 * p));
        down.position.y = -1.5 + 1.3 * p * 0.5;
        stream.visible = k > 0.03 && p > 0.01;
        glass.op = 0.26;
        rig.lift = 0.03 * Math.sin(s.t * 1.6);
        piv.scale.setScalar(1 + 0.012 * Math.sin(s.ph * 8) * (1 + s.rageK * 2));
      };
    },
  ],

  // ------------------------------------------------------------ Beute
  beute: [
    // Sonnenbrand: Strahlenzepter, Sonnenbrillen-Visier, Hawaii-Hemd, Sonnencreme-Tube
    (kit) => {
      const { p, around, tube, dome, domePt, topOf, K, FLAT, GEO, grip, guard, gem, GOLDC } = kit;
      const ORANGE = 0xffa21e, DARK = 0x1c1424;
      return {
        nick: ['Strahlenzepter', 'Sonnenbrillen-Visier', 'Hawaii-Hemd', 'Sonnencreme-Tube'],
        waffe: () => ({
          parts: [
            ...grip(0.42, 0x7a4a2a),
            p(GEO.sph, ORANGE, [0, 0.7, 0], [0.2, 0.2, 0.2]),
            ...around(10, (a, i) => p(GEO.cone, 0xffcf3a, [Math.sin(a) * 0.3, 0.7 + Math.cos(a) * 0.3, 0], [0.05, i % 2 ? 0.14 : 0.2, 0.05], [0, 0, -a])),
            p(GEO.torus, null, [0, 0.46, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            gem([0, 0.7, 0.2], 0.05),
            gem([0, 1.15, 0], 0.06, null, 'x'),
          ],
          spark: { c: [0, 0.7, 0], r: 0.4 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(ORANGE, c),
            p(GEO.sph, DARK, [-0.4, c * 0.45, 0.95], [0.3, 0.2, 0.1]),
            p(GEO.sph, DARK, [0.4, c * 0.45, 0.95], [0.3, 0.2, 0.1]),
            p(GEO.box, DARK, [0, c * 0.5, 1.0], [0.2, 0.04, 0.05]),
            p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'),
            ...[-0.6, 0, 0.6].map((a) => p(GEO.cone, null, [Math.sin(a) * 1.1, topOf(c) * 0.9, Math.cos(a) * 0.5], [0.07, 0.25, 0.07], [0, 0, -a], 'g')),
            p(GEO.octa, null, [0, topOf(c) + 0.12, 0], [0.08, 0.12, 0.08], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h), 0x2ac8d8),
              ...around(6, (a, i) => p(GEO.sph, i % 2 ? 0xff5a8a : 0xffd23a, [Math.sin(a) * R(h * 0.5) * 1.08, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.08], [0.2, 0.17, 0.05], [0, a, 0]), 0.2),
              p(GEO.torus, null, [0, 0.05, 0], [1.06, 1.06, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.8, R(h * 0.8) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h, t * 1.15], [0.08, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.cyl, 0xfff6f0, [0, 0, 0], [0.16, 0.34, 0.12]),
          p(GEO.cyl, ORANGE, [0, 0.36, 0], [0.12, 0.08, 0.1]),
          p(GEO.box, 0xff5a8a, [0, -0.02, 0.13], [0.15, 0.12, 0.02]),
          p(GEO.torus, null, [0, -0.36, 0], [0.12, 0.12, 0.4], FLAT, 't'),
          p(GEO.sph, null, [0, 0.12, 0.14], 0.045, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, 0.5, 0], [0.04, 0.06, 0.04], [0, 0, 0], 'x'),
        ],
      };
    },
    // Morgana: Spiegel-Zepter, Schleier-Turban, Luftspiegel-Umhang, Glaskugel
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip, guard } = kit;
      const AIR = 0x9ef0ff, SILK = 0xb8f4ff;
      return {
        nick: ['Spiegel-Zepter', 'Schleier-Turban', 'Luftspiegel-Umhang', 'Glaskugel'],
        waffe: () => ({
          parts: [
            ...grip(0.4, 0x5a8a9a),
            p(GEO.sph, AIR, [0, 0.74, 0], [0.22, 0.28, 0.05]),
            p(GEO.torus, 0xc89a3a, [0, 0.74, 0], [0.24, 0.3, 0.5], [0, 0, 0]),
            p(GEO.torus, null, [0, 0.44, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, 0xffffff, [0.06, 0.82, 0.05], [0.05, 0.1, 0.01], [0, 0, 0.6], 'g'),
            p(GEO.octa, null, [0, 1.08, 0], [0.06, 0.1, 0.06], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.74, 0], r: 0.36 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(SILK, c),
            ...[0.0, 0.5, 1.0].map((ph, i) => p(GEO.torus, i % 2 ? 0xffffff : AIR, [0, c * (0.25 + 0.25 * i), 0], [K * (1.0 - 0.1 * i), K * (1.0 - 0.1 * i), 0.7], FLAT)),
            p(GEO.sph, null, [0, c * 0.5, 1.05], [0.12, 0.12, 0.05], [0, 0, 0], 'g'),
            p(GEO.cone, SILK, [0.7, c * 0.2, -0.8], [0.15, 0.7, 0.1], [0.3, 0, 0.9]),
            p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'),
            p(GEO.octa, null, [0, topOf(c) + 0.1, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.04, 1.04, h), SILK),
              ...around(8, (a) => p(GEO.sph, 0xffffff, [Math.sin(a) * R(h * 0.6) * 1.07, h * 0.6, Math.cos(a) * R(h * 0.6) * 1.07], [0.24, h * 0.34, 0.04], [0, a, 0]), 0.2),
              ...around(8, (a) => p(GEO.sph, AIR, [Math.sin(a) * R(h * 0.25) * 1.08, h * 0.25, Math.cos(a) * R(h * 0.25) * 1.08], [0.24, h * 0.3, 0.04], [0, a, 0]), 0.6),
              p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.5, R(h * 0.5) * 1.12], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.12], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.sph, AIR, [0, 0.02, 0], [0.34, 0.34, 0.2]),
          p(GEO.cyl, 0xc89a3a, [0, -0.3, 0], [0.18, 0.08, 0.1]),
          p(GEO.cyl, 0x2f9a4a, [-0.04, -0.06, 0], [0.025, 0.14, 0.025]),
          p(GEO.half, 0x2f9a4a, [-0.04, 0.06, 0], [0.1, 0.05, 0.1]),
          p(GEO.torus, null, [0, 0.4, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.sph, 0xffffff, [0.1, 0.12, 0.17], [0.06, 0.04, 0.02], [0, 0, 0.5], 'g'),
          p(GEO.octa, null, [0, 0.02, 0.06], [0.05, 0.07, 0.04], [0, 0, 0], 'x'),
        ],
      };
    },
    // Kamel: Dattelstab, Beduinen-Tuch, Teppich-Weste, Wasserschlauch
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip } = kit;
      const FUR = 0xd8a868, RUG_R = 0xd8442a, RUG_B = 0x2a6ac8, CREAM = 0xf2dcb0;
      return {
        nick: ['Dattelstab', 'Beduinen-Tuch', 'Teppich-Weste', 'Wasserschlauch'],
        waffe: () => ({
          parts: [
            p(GEO.cyl, 0x9a6a3a, [0, 0.4, 0], [0.04, 0.8, 0.04]),
            ...around(5, (a) => p(GEO.cone, 0x2f9a4a, [Math.sin(a) * 0.14, 0.9, Math.cos(a) * 0.14], [0.05, 0.4, 0.02], [Math.cos(a) * 0.7, 0, -Math.sin(a) * 0.7])),
            ...around(3, (a, i) => p(GEO.sph, 0x6a3a1a, [Math.sin(a) * 0.08, 0.72, Math.cos(a) * 0.08], [0.06, 0.1, 0.06])),
            p(GEO.torus, null, [0, 0.55, 0], [0.07, 0.07, 0.5], FLAT, 't'),
            p(GEO.sph, null, [0, 0.76, 0.1], 0.05, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, 1.3, 0], [0.05, 0.09, 0.05], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, 0.9, 0], r: 0.36 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(CREAM, c),
            p(GEO.torus, RUG_R, [0, c * 0.5, 0], [K * 1.04, K * 1.04, 0.9], FLAT),
            p(GEO.torus, RUG_B, [0, c * 0.4, 0], [K * 1.06, K * 1.06, 0.8], FLAT),
            p(GEO.box, CREAM, [0.8, c * 0.1, -0.5], [0.3, 0.7, 0.05], [0, -0.5, 0.2]),
            p(GEO.torus, null, [0, c * 0.62, 0], [K * 1.0, K * 1.0, 0.7], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.9, 1.0], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, topOf(c) + 0.1, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h), RUG_R),
              ...[0.2, 0.5, 0.8].map((f, i) => p(GEO.torus, i % 2 ? RUG_B : 0xffcf3a, [0, h * f, 0], [R(h * f) * 1.05, R(h * f) * 1.05, 0.7], FLAT)),
              ...around(7, (a) => p(GEO.cone, 0xffcf3a, [Math.sin(a) * R(0) * 1.06, 0.05, Math.cos(a) * R(0) * 1.06], [0.04, 0.12, 0.04], [Math.PI, 0, 0]), 0.1),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.5, R(h * 0.5) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.1], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          p(GEO.sph, 0x8a5a2a, [0, -0.04, 0], [0.26, 0.36, 0.14]),
          p(GEO.cyl, 0x5a3a1a, [0, 0.3, 0], [0.07, 0.1, 0.07]),
          p(GEO.torus, 0xffcf3a, [0, 0.2, 0.05], [0.2, 0.2, 0.3], [0, 0, 0]),
          p(GEO.box, RUG_R, [0, -0.04, 0.13], [0.2, 0.1, 0.02]),
          p(GEO.torus, null, [0, 0.42, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.sph, 0x4fe8f0, [0.1, -0.16, 0.14], 0.04, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, -0.04, 0.16], [0.04, 0.06, 0.03], [0, 0, 0], 'x'),
        ],
      };
    },
    // Sanduhr: Stundenstab, Sandkrone, Sandwall-Panzer, Mini-Sanduhr
    (kit) => {
      const { p, around, tube, dome, topOf, K, FLAT, GEO, grip } = kit;
      const GLASS = 0xbfefff, BRASS = 0xc89a3a, SANDC = 0xf0b848;
      const glass = (x, y, s) => [
        p(GEO.cone, GLASS, [x, y + 0.2 * s, 0], [0.16 * s, 0.4 * s, 0.16 * s], [Math.PI, 0, 0]),
        p(GEO.cone, GLASS, [x, y - 0.2 * s, 0], [0.16 * s, 0.4 * s, 0.16 * s]),
        p(GEO.cone, SANDC, [x, y - 0.26 * s, 0], [0.11 * s, 0.2 * s, 0.11 * s]),
        p(GEO.cyl, BRASS, [x, y + 0.42 * s, 0], [0.19 * s, 0.04 * s, 0.19 * s]),
        p(GEO.cyl, BRASS, [x, y - 0.42 * s, 0], [0.19 * s, 0.04 * s, 0.19 * s]),
      ];
      return {
        nick: ['Stundenstab', 'Sandkrone', 'Sandwall-Panzer', 'Mini-Sanduhr'],
        waffe: () => ({
          parts: [...grip(0.52, 0x6a3a22), ...glass(0, 0.9, 0.85), p(GEO.torus, null, [0, 0.55, 0], [0.07, 0.07, 0.5], FLAT, 't'), p(GEO.sph, null, [0, 0.9, 0.12], 0.045, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.38, 0], [0.05, 0.09, 0.05], [0, 0, 0], 'x')],
          spark: { c: [0, 0.9, 0], r: 0.38 },
        }),
        helm: ({ cap: c }) => ({
          parts: [
            dome(SANDC, c),
            ...around(7, (a, i) => p(GEO.cone, BRASS, [Math.sin(a) * 0.95, topOf(c) * 0.75, Math.cos(a) * 0.95], [0.1, 0.34, 0.1], [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]), 0.3),
            p(GEO.torus, BRASS, [0, 0.02, 0], [K, K, 0.8], FLAT),
            p(GEO.torus, null, [0, c * 0.4, 0], [K, K, 0.6], FLAT, 't'),
            p(GEO.sph, null, [0, c * 0.6, 1.05], 0.07, [0, 0, 0], 'g'),
            p(GEO.octa, null, [0, topOf(c) + 0.12, 0], [0.08, 0.12, 0.08], [0, 0, 0], 'x'),
          ],
          spark: { c: [0, c * 0.7, 0], r: 1.45 },
        }),
        ruestung: ({ taper: t, h }) => {
          const R = (y) => 1 + ((t - 1) * y) / h;
          return {
            parts: [
              p(tube(t * 1.03, 1.03, h), 0xd8a050),
              p(GEO.torus, BRASS, [0, h * 0.5, 0], [R(h * 0.5) * 1.03, R(h * 0.5) * 1.03, 0.8], FLAT),
              ...around(6, (a) => p(GEO.sph, SANDC, [Math.sin(a) * R(h * 0.25) * 1.07, h * 0.25, Math.cos(a) * R(h * 0.25) * 1.07], [0.2, 0.12, 0.05], [0, a, 0]), 0.3),
              p(GEO.torus, null, [0, h, 0], [t * 1.05, t * 1.05, 0.6], FLAT, 't'),
              p(GEO.sph, null, [0, h * 0.7, R(h * 0.7) * 1.1], 0.07, [0, 0, 0], 'g'),
              p(GEO.octa, null, [0, h + 0.05, t * 1.1], [0.07, 0.1, 0.05], [0, 0, 0], 'x'),
            ],
          };
        },
        talisman: () => [
          ...glass(0, 0, 1.2),
          p(GEO.torus, null, [0, 0.58, 0], [0.06, 0.06, 0.4], FLAT, 't'),
          p(GEO.sph, null, [0.08, 0, 0.12], 0.04, [0, 0, 0], 'g'),
          p(GEO.octa, null, [0, -0.1, 0.1], [0.04, 0.06, 0.03], [0, 0, 0], 'x'),
        ],
      };
    },
  ],
};
