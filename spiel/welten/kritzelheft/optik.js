// Welt 7: Kritzelheft, Spielbild. Ein Schulheft, alles gemalt: Papierweiß, Linienblau, Korrekturrot.
// Format: notizen/welten-format.md. Kein Import von three, scenery.js usw.: Werkzeuge kommen als Argument (kit).
const TAU = Math.PI * 2;
const HPI = Math.PI / 2;

// ---------------------------------------------------------------------------------------------- Himmel und Licht
// Tag: liniertes Papier mit Kritzelwolken. Nacht: Schultafel mit Kreidesternen. Dunst = Kreidestaub, flach und weiß.
const look = {
  sky: { day: [0xb4d0f0, 0xd4e4f6, 0xf0f0e8, 0xfff8e6], night: [0x0e1a16, 0x16281f, 0x1f3a2e, 0x2a4a3a], dusk: 0xff9a8a },
  fog: { day: 0xeceadc, night: 0x1c3228, near: 30, far: 100 },
  sun: { day: [0xfff6e0, 2.2], night: [0xdfe8ff, 1.9] },
  hemi: { day: [0xf4f0e6, 0xb0c4e0, 1.15], night: [0xbfd0c8, 0x3a5a48, 1.1] },
  rim: { day: [0x9fd0ff, 0.9], night: [0xf0f4e0, 1.0] },
  cloud: { day: [0xffffff, 0xc4d4ec, 0.18], night: [0xdfe8dc, 0x3a5a4a, 0.3], amount: 0.9 },
  tint: [0xe8e4d0, 0.3], stars: 0.9,
  // Papierschnipsel und Radierkrümel taumeln
  weather: { color: 0xfff4d8, k: 1.0, size: 0.12, vy: -0.28, vx: 0.4, sway: 0.9, amount: 0.5 },
};

// Alles hat Stift-Farben: Bleistiftgelb als Stamm, Linienblau und Korrekturrot als Laub, Radiergummirosa als Fels.
const farben = {
  haupt: 0x5aa0e8, akzent: 0xe8453a, schatten: 0x3a4a7a,
  nacht: { haupt: 0x4a7ac0, akzent: 0xff8a7a, schatten: 0x1a2a3a, rand: 0xf6f1e4 },
  laub: [0x244a8a, 0x3f78c8, 0x5aa0e8, 0xbfdcff], laub2: [0x7a1f1a, 0xc8352a, 0xe8453a, 0xff9a8a],
  bluete: [0xc8352a, 0xe8453a, 0xff8a7a, 0xffd0c8], weide: [0x2a5a9a, 0x5aa0e8, 0x9ccaff, 0xdcefff],
  hut: [[0x7a1f1a, 0xe8453a, 0xffa89a], [0x244a8a, 0x5aa0e8, 0xbfdcff], [0xb8860a, 0xf0c430, 0xffe88a], [0x3a3a5a, 0x6a6a9a, 0xc0c0e0]],
  stiel: [0xc89a1e, 0xf0c430, 0xffe27a], lamelle: [0xe8e0c8, 0xfff8ec], tupfen: 0xfff8ec,
  stamm: [0xb8860a, 0xf0c430, 0xffe27a], birke: [0xe8e0c8, 0xfff8ec], holz: [0xb8884a, 0xe8c890],
  fels: [0xc8788a, 0xf0a0b4, 0xffd0dc], kappe: [0xffffff, 0xfff8ec], kappeLage: 'glatt',
  gras: [0x2a4a8a, 0x5aa0e8, 0xbfdcff], blumen: [0xe8453a, 0x5aa0e8, 0xffd23d, 0x3a3a5a], blumenGlut: 0.1,
  frucht: 0xe8453a, glut: 0xffd23d, kristall: [0x5aa0e8, 0xbfdcff], stoff: [0xe8453a, 0x5aa0e8, 0xffd23d],
  wasser: [0x2a5ab0, 0x8ac0ff], rand: 0xffffff, teilchen: [0xffffff, 0xf6f1e4, 0xbfdcff],
};

// Karopapier-Gefühl: Papierweiß, Radierflecken, Kuli- und Bleistiftkringel (Raster selbst ist mit den Boden-Rezepten nicht zu malen)
const boden = {
  basis: 0xf4efe0,
  flecken: [[0xffffff, 0.5, 130, 30, 110], [0xdcd2b8, 0.3, 110, 30, 120], [0xf0b8c0, 0.16, 36, 30, 80], [0xbcd4f0, 0.22, 50, 40, 120]],
  halme: [[0x5aa0e8, 0.55], [0x3a3a5a, 0.3], [0xe8453a, 0.3]],
  tupfen: [0x3a3a5a, 0x5aa0e8, 0xe8453a], nTupfen: 150,
};

// ---------------------------------------------------------------------------------------------- Kulisse
function build(B, kit) {
  const { SPOT } = kit;
  const PAP = 0xf4efe0;
  const BLUE = 0x5aa0e8;
  const RED = 0xe8453a;
  const YEL = 0xf0c430;
  const PINK = 0xf08aa8;
  const CARD = 0x8a6a3a; // Pappe
  const INK = 0x3a3a5a;

  const ruler = (S, x, y, z, len, rot = [0, 0, 0]) => {
    S.push([x, y, z], 1, rot);
    S.add('box', 0xf0d890, [0, 0, 0], [len, 0.04, 0.34]);
    for (let i = 0; i < 12; i++) S.add('box', INK, [-len / 2 + 0.1 + (i * (len - 0.2)) / 11, 0.03, 0.12], [0.015, 0.02, i % 3 ? 0.07 : 0.13]);
    S.pop();
  };
  const buch = (S, x, y, z, w, d, h, c, yaw = 0) => {
    S.push([x, y, z], 1, [0, yaw, 0]);
    S.add('box', c, [0, h / 2, 0], [w, h, d]);
    S.add('box', 0xfff8ec, [0.02, h / 2, 0.02], [w * 0.98, h * 0.7, d * 0.97]);
    S.add('box', c, [0, h / 2, 0], [w * 1.02, h, d * 0.12]);
    S.pop();
  };
  const klammer = (S, x, z, s, rot) => { // Büroklammer: zwei ineinander liegende Ringe aus Silber
    S.push([x, 0.22 * s, z], s, rot);
    S.add('torus', 0xb8c4d0, [0, 0, 0], [0.5, 0.3, 0.5], [HPI, 0, 0]);
    S.add('torus', 0xb8c4d0, [0.08, 0, 0], [0.34, 0.2, 0.34], [HPI, 0, 0]);
    S.pop();
  };

  // nah links: Anspitzer mit Spänen, Lineal-Steg, Bleistift-Wald
  const a = B.isle(...SPOT.nl, 1.9, PAP, CARD);
  kit.tree(a.S, -1.1, -0.55, 0.95, 0);
  kit.tree(a.S, 0.35, -0.7, 0.8, 2);
  a.S.add('box', 0x6a90c8, [0.9, 0.3, 0.3], [0.75, 0.6, 0.55]);
  a.S.add('cyl', INK, [0.9, 0.3, 0.6], [0.14, 0.03, 0.14], [HPI, 0, 0]);
  a.S.add('box', 0xc8d0dc, [0.9, 0.61, 0.3], [0.78, 0.04, 0.58]);
  for (let i = 0; i < 5; i++) a.S.add('torus', 0xe8c890, [0.4 + i * 0.22, 0.07, 0.95 + (i % 2) * 0.12], [0.12, 0.08, 0.12], [HPI, 0, i], 1);
  ruler(a.S, -0.2, 0.04, 0.85, 1.7, [0, 0.15, 0]);
  a.S.add('sph', RED, [-1.5, 0.1, 0.4], [0.1, 0.07, 0.1]); // Kuli-Klecks
  // nah rechts: Radierer-Hügel, Büroklammer-Bogen
  const b = B.isle(...SPOT.nr, 2.0, PAP, CARD);
  kit.tree(b.S, -1.25, -0.4, 1.0, 1);
  kit.tree(b.S, 1.3, -0.55, 0.8, 0);
  b.S.add('box', PINK, [0.0, 0.3, 0.1], [1.0, 0.6, 0.6], [0, 0.3, 0]);
  b.S.add('box', 0x3a6ad8, [0.0, 0.2, 0.1], [1.06, 0.4, 0.64], [0, 0.3, 0]);
  b.S.add('box', 0xffffff, [0.5, 0.15, 0.7], [0.55, 0.3, 0.4], [0, -0.2, 0]);
  klammer(b.S, -0.8, 0.8, 2.0, [0, 0.4, 0]);
  klammer(b.S, 1.0, 0.7, 1.2, [0, -0.6, 0.2]);
  // Mitte links: Origami-Boot, Zirkelkreis
  const c = B.isle(...SPOT.ml, 2.4, 0xdcecff, CARD, { bob: 0.2 });
  c.S.push([-0.2, 0.3, 0.1], 1, [0, 0.4, 0]);
  c.S.add('box', RED, [0, 0.14, 0], [1.5, 0.24, 0.6], [0, 0, 0]);
  c.S.add('roof', RED, [0.78, 0.14, 0], [0.5, 0.3, 0.3], [0, 0, -HPI]);
  c.S.add('roof', 0xc8352a, [-0.78, 0.14, 0], [0.5, 0.3, 0.3], [0, 0, HPI]);
  c.S.add('roof', 0xfff8ec, [0, 0.62, 0], [0.7, 0.9, 0.07]);
  c.S.pop();
  c.S.add('torus', BLUE, [0.2, 0.025, 0.9], [1.1, 1.1, 0.5], [HPI, 0, 0]); // gemalter Kreis
  c.S.add('cyl', 0x8a94a8, [-0.95, 0.5, 1.2], [0.04, 1.0, 0.04], [0.1, 0, 0.18]);
  c.S.add('cyl', 0x8a94a8, [-0.55, 0.5, 1.2], [0.04, 1.0, 0.04], [0.1, 0, -0.18]);
  c.S.add('sph', 0x6a6a8a, [-0.75, 1.0, 1.2], 0.09);
  kit.tree(c.S, 1.5, -0.4, 1.1, 2);
  kit.tree(c.S, -1.7, -0.5, 0.9, 0);
  // Mitte rechts: Heftestapel und kleine Schultafel mit Kreide
  const d = B.isle(...SPOT.mr, 2.2, PAP, CARD);
  buch(d.S, -0.6, 0.0, 0.0, 1.5, 1.0, 0.22, BLUE, 0.2);
  buch(d.S, -0.55, 0.22, 0.0, 1.4, 0.95, 0.22, RED, -0.15);
  buch(d.S, -0.65, 0.44, 0.0, 1.3, 0.9, 0.22, 0xffd23d, 0.1);
  d.S.add('box', 0x6a4a2a, [1.0, 0.7, -0.2], [1.2, 0.9, 0.09]);
  d.S.add('box', 0x1c3a2c, [1.0, 0.7, -0.15], [1.05, 0.75, 0.05]);
  d.S.add('cyl', 0x6a4a2a, [0.65, 0.2, -0.2], [0.04, 0.4, 0.04]);
  d.S.add('cyl', 0x6a4a2a, [1.35, 0.2, -0.2], [0.04, 0.4, 0.04]);
  d.S.glow('box', 0xe8f0e0, 0.9, [0.8, 0.8, -0.11], [0.3, 0.04, 0.01]); // Kreide-Kritzel
  d.S.glow('box', 0xe8f0e0, 0.9, [1.1, 0.62, -0.11], [0.4, 0.04, 0.01], [0, 0, 0.2]);
  d.S.glow('sph', 0xf8f0a0, 0.9, [1.05, 0.88, -0.11], [0.07, 0.07, 0.01]);
  kit.tree(d.S, -1.5, -0.7, 1.2, 1);
  kit.tree(d.S, 0.3, -0.95, 0.9, 0);
  // fern: das große aufgeschlagene Heft mit Haken des Lehrers
  const f = B.isle(...SPOT.far, 6.0, PAP, CARD, { sx: 1.25, bob: 0.25 });
  f.S.push([0, 0.15, -0.3], 1);
  f.S.add('box', 0xe8e0c8, [-2.1, 0.0, 0], [4.2, 0.2, 4.6], [0, 0, 0.05]);
  f.S.add('box', 0xe8e0c8, [2.1, 0.0, 0], [4.2, 0.2, 4.6], [0, 0, -0.05]);
  f.S.add('box', 0xfffdf4, [-2.1, 0.12, 0], [4.0, 0.06, 4.4], [0, 0, 0.05]);
  f.S.add('box', 0xfffdf4, [2.1, 0.12, 0], [4.0, 0.06, 4.4], [0, 0, -0.05]);
  for (let i = 0; i < 9; i++) f.S.add('box', 0xa8c8f0, [(i % 2 ? 2.1 : -2.1) + (i % 2 ? -0.05 : 0.05), 0.16, -1.8 + (i * 3.6) / 8], [3.5, 0.015, 0.025]);
  f.S.add('box', RED, [-3.4, 0.17, 0], [0.025, 0.015, 4.2]); // Korrekturrand
  for (let i = 0; i < 8; i++) f.S.add('torus', 0x8a94a8, [0, 0.12, -1.9 + i * 0.55], [0.22, 0.22, 0.4], [0, HPI, 0]); // Spirale in der Mitte
  f.S.pop();
  f.S.glow('box', RED, 1.2, [2.6, 0.55, 0.9], [0.18, 0.05, 0.9], [0, 0.4, 0.2]); // roter Haken, leuchtet leise
  f.S.glow('box', RED, 1.2, [1.9, 0.5, 1.2], [0.18, 0.05, 0.45], [0, -0.6, -0.2]);
  kit.tree(f.S, -5.0, 0.6, 2.0, 1);
  kit.tree(f.S, 5.3, 0.4, 1.8, 0);
  kit.tree(f.S, -3.2, 2.0, 1.4, 2);
  klammer(f.S, 3.8, 2.2, 3.2, [0, 0.3, 0]);
  ruler(f.S, -0.5, 0.06, 2.9, 3.4, [0, 0.05, 0]);
  // vorn unten: Büroklammer und Stiftstummel
  const g1 = B.isle(...SPOT.fl, 0.75, PAP, CARD);
  klammer(g1.S, 0, 0, 1.2, [0, 0.4, 0]);
  const g2 = B.isle(...SPOT.fr, 0.7, PAP, CARD);
  g2.S.add('cyl', YEL, [0, 0.3, 0], [0.12, 0.6, 0.12]);
  g2.S.add('cone', 0xe8c890, [0, 0.72, 0], [0.12, 0.24, 0.12]);
  g2.S.add('cone', INK, [0, 0.83, 0], [0.035, 0.07, 0.035]);

  // Kreidestaub: nachts hell, tags kaum sichtbar (additiv)
  const n = 36;
  const st = [];
  for (let i = 0; i < n; i++) st.push({ x: f.base.x - 24 + B.R() * 48, y: f.base.y - 8 + B.R() * 22, z: f.base.z + (B.R() - 0.3) * 24, ph: B.R() * 6, sp: 0.3 + B.R() * 0.6 });
  const cc = kit.hdrCol(0xf6f1e4, 1.2);
  B.motes(n, 0.3, (i, t, dt, pos, col, boost) => {
    const s = st[i];
    pos[i * 3] = s.x + Math.sin(t * 0.3 * s.sp + s.ph) * 1.2;
    pos[i * 3 + 1] = s.y + Math.sin(t * 0.2 * s.sp + s.ph * 2) * 0.8;
    pos[i * 3 + 2] = s.z;
    const f0 = (0.3 + 0.5 * Math.abs(Math.sin(t * 0.5 * s.sp + s.ph))) * (0.6 + boost * 0.4);
    col[i * 3] = cc[0] * f0; col[i * 3 + 1] = cc[1] * f0; col[i * 3 + 2] = cc[2] * f0;
  });
}

// ---------------------------------------------------------------------------------------------- Natur
function natur(kit) {
  const { plan, rohr, prisma, kugel, okta, v3, LAGE, dreh, halme, brocken } = kit;

  // Bleistift-Baum: sechskantiger Schaft, oben Spitze (0), Radierer-Krone (1) oder Buntstift (2)
  const bleistift = (B, F, o, gross) => {
    const R = B.R, k = gross ? 1.9 : 1;
    const farbe = o.variante === 2 ? [0x244a8a, 0x3f78c8, 0x5aa0e8] : F.stamm;
    const h = (1.6 + R() * 0.5) * k, r = 0.14 * k;
    const n = gross ? 2 : 1;
    for (let i = 0; i < n; i++) {
      const ox = i ? 0.55 * k : 0, hh = i ? h * 0.7 : h;
      const nx = (R() - 0.5) * 0.12 * k;
      B.push([ox, 0, i ? 0.2 : 0], 1, [nx, R() * TAU, (R() - 0.5) * 0.14]);
      B.teil(prisma(6, 1, 0), { s: [r, hh, r], c: farbe, gy: [0, hh], lage: LAGE.holz, himmel: 0.1, fleck: 0.02 });
      // Kante: dunkler Streifen am Schaft
      B.teil(prisma(6, 1, 0), { s: [r * 1.03, hh * 0.08, r * 1.03], p: [0, hh * 0.1, 0], c: 0x3a3a5a, lage: LAGE.glatt, himmel: 0 });
      if (o.variante === 1) { // Radierer-Krone
        B.teil(prisma(6, 1, 0), { p: [0, hh, 0], s: [r * 1.08, 0.12 * k, r * 1.08], c: [0xb8c4d0, 0xe8eef4], lage: LAGE.stein, himmel: 0 });
        B.teil(prisma(6, 1, 0), { p: [0, hh + 0.12 * k, 0], s: [r * 1.0, 0.22 * k, r * 1.0], c: [0xd0788a, 0xffb0c4], lage: LAGE.glatt, himmel: 0.05 });
      } else { // angespitzt
        B.teil(prisma(6, 0.12, 0), { p: [0, hh, 0], s: [r, 0.42 * k, r], c: [0xe8c890, 0xf8e4b8], lage: LAGE.holz, himmel: 0 });
        B.teil(prisma(6, 0, 0), { p: [0, hh + 0.3 * k, 0], s: [r * 0.3, 0.14 * k, r * 0.3], c: o.variante === 2 ? 0x5aa0e8 : 0x3a3a5a, lage: LAGE.stein, himmel: 0 });
      }
      B.pop();
    }
    if (!B.fern) { // Schnipsel am Fuß
      for (let i = 0; i < 4; i++) B.teil(okta(), { p: [Math.cos(i * 1.9) * 0.3 * k, 0.02, Math.sin(i * 1.9) * 0.3 * k], r: [R(), R() * 3, R()], s: [0.07, 0.01, 0.04], c: [0xe8c890, 0xf8e4b8], lage: LAGE.holz, himmel: 0 });
    }
  };
  plan('kritzelheft-bleistift', { art: 'baum', varianten: 3 }, (B, F, o) => bleistift(B, F, o, false));
  plan('kritzelheft-prachtbleistift', { art: 'pracht', varianten: 1 }, (B, F, o) => bleistift(B, F, { ...o, variante: 1 }, true));

  // Spiralbusch: Drahtspirale vom Collegeblock, mal blau, mal rot
  plan('kritzelheft-spiralbusch', { art: 'baum', varianten: 2 }, (B, F, o) => {
    const R = B.R;
    const n = B.fern ? 2 : 3;
    for (let k = 0; k < n; k++) {
      const x0 = (k - 1) * 0.28, rad = 0.26 - k * 0.03, h = 0.9 + R() * 0.5;
      const pts = [];
      for (let i = 0; i <= 14; i++) { const a = i * 1.1 + k; pts.push(v3(x0 + Math.cos(a) * rad * (0.6 + i / 28), (h * i) / 14, Math.sin(a) * rad * (0.6 + i / 28))); }
      B.teil(rohr(pts, [0.035, 0.022], 4, { ringe: B.fern ? 10 : 18 }), { c: o.variante % 2 ? F.laub2 : F.laub, gy: [0, h], lage: LAGE.stein, wind: 0.5, phase: B.ph0 + k, himmel: 0.1 });
    }
    B.teil(brocken(1), { p: [0, -0.02, 0], s: [0.3, 0.1, 0.26], c: F.fels, lage: LAGE.glatt });
  });

  // Origami-Baum: gefaltete Pyramiden, glatte Kanten wie Papier
  const origami = (B, F, o, gross) => {
    const R = B.R, k = gross ? 1.8 : 1;
    const farbe = o.variante % 2 ? [F.laub2[1], F.laub2[2], F.laub2[3]] : [F.laub[1], F.laub[2], F.laub[3]];
    B.teil(prisma(4, 0.6, 0), { p: [0, 0, 0], r: [0, 0.8, 0], s: [0.11 * k, 0.5 * k, 0.11 * k], c: 0xfff8ec, lage: LAGE.glatt });
    for (let i = 0; i < (gross ? 4 : 3); i++) {
      const w = (0.62 - i * 0.12) * k;
      B.teil(prisma(4, 0.0, 0.0), { p: [0, (0.42 + i * 0.38) * k, 0], r: [0, 0.8 + i * 0.5 + R() * 0.2, 0], s: [w, 0.62 * k, w], c: farbe, gy: [0.4 * k, 1.8 * k], lage: LAGE.glatt, himmel: 0.3, licht: 0.15, wind: 0.5, phase: B.ph0 + i });
    }
  };
  plan('kritzelheft-origami', { art: 'baum', varianten: 2 }, (B, F, o) => origami(B, F, o, false));
  plan('kritzelheft-prachtorigami', { art: 'pracht', varianten: 1 }, (B, F, o) => origami(B, F, o, true));

  // Büroklammer-Pflanze: Silberdraht in Schleifen
  plan('kritzelheft-klammer', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
    const loop = (x, h, w, rot) => {
      const pts = [v3(x, 0, 0), v3(x + w, h * 0.7, 0), v3(x + w * 0.4, h, 0), v3(x - w * 0.2, h * 0.7, 0), v3(x + w * 0.9, h * 0.25, 0)];
      B.push(null, 1, [0, rot, 0]);
      B.teil(rohr(pts, [0.016, 0.012], 4, { ringe: B.fern ? 6 : 10 }), { c: [0x8a94a8, 0xe8eef4], gy: [0, h], lage: LAGE.stein, wind: 0.25, phase: B.ph0 });
      B.pop();
    };
    loop(0, 0.5, 0.18, 0);
    loop(0.05, 0.38, 0.14, 1.9);
  });

  // Radiergummi-Fels: rosa Block mit blauer Papierhülle
  plan('kritzelheft-radierer', { art: 'fels', schatten: false, varianten: 2 }, (B, F, o) => {
    B.push(null, 1, [0, o.variante * 0.9 + 0.3, (o.variante - 0.5) * 0.12]);
    B.teil(prisma(4, 1, 0), { p: [0, 0, 0], r: [0, Math.PI / 4, 0], s: [0.26, 0.22, 0.17], c: F.fels, lage: LAGE.glatt, himmel: 0.1, fleck: 0.06 });
    B.teil(prisma(4, 1, 0), { p: [0, 0, 0], r: [0, Math.PI / 4, 0], s: [0.285, 0.12, 0.185], c: o.variante ? 0xe8453a : 0x3a6ad8, lage: LAGE.glatt, himmel: 0.1 });
    B.teil(prisma(4, 1, 0), { p: [-0.08, 0.2, 0], r: [0, Math.PI / 4, 0], s: [0.16, 0.025, 0.13], c: 0x8a8090, lage: LAGE.glatt, himmel: 0 });
    B.pop();
  });
}

const arten = {
  baeume: [['kritzelheft-bleistift', 4], ['kritzelheft-origami', 3], ['kritzelheft-spiralbusch', 2.5]],
  pracht: ['kritzelheft-prachtbleistift', 'kritzelheft-prachtorigami'],
  pflanzen: [['gras', 6], ['kritzelheft-klammer', 2], ['blumen', 2.5], ['busch', 1.5], ['hochgras', 2], ['leuchtblume', 0.6]],
  wasser: [],
  felsen: [['kritzelheft-radierer', 3], ['fels', 2], ['kiesel', 2], ['felsgruppe', 1], ['kristall', 0.5]],
};

// ---------------------------------------------------------------------------------------------- Ferne
// Mit Buntstift gemalt: blasse Hügel, Kritzelhäuser und Bäume, eine gemalte Sonne, riesige Stifte, die am Horizont stehen.
function ferne(N, A, kit) {
  const { C, rng, kreis } = kit;
  const r = rng(77);
  N.kamm(185, (x) => 480 - 60 * Math.sin(x / 260 + 0.7) - 22 * Math.sin(x / 71 + 2), { oben: C(0xcfe0f4), unten: C(0xe8eef4), dunst: 0.8, a: 0.9, tief: 320 });
  // gemalte Sonne mit Strahlen
  N.eck(186, kreis(210, 330, 90, 90, 24), { oben: C(0xffe27a), unten: C(0xffc84a), dunst: 0.4, a: 0.9 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    N.eck(186, [[210 + Math.cos(a - 0.08) * 112, 330 + Math.sin(a - 0.08) * 112], [210 + Math.cos(a) * 150, 330 + Math.sin(a) * 150], [210 + Math.cos(a + 0.08) * 112, 330 + Math.sin(a + 0.08) * 112]], { oben: C(0xffd25a), dunst: 0.4, a: 0.85 });
  }
  // riesige Stifte am Horizont
  const stift = (d, x, fuss, hoch, breit, farbe, dunst) => {
    N.eck(d, [[x - breit / 2, fuss], [x - breit / 2, fuss - hoch], [x + breit / 2, fuss - hoch], [x + breit / 2, fuss]], { oben: farbe, unten: C(farbe.getHex()).multiplyScalar(0.8), dunst, fuss: 0.1 });
    N.eck(d, [[x - breit / 2, fuss - hoch], [x, fuss - hoch - breit * 0.9], [x + breit / 2, fuss - hoch]], { oben: C(0xe8c890), dunst });
    N.eck(d, [[x - breit * 0.15, fuss - hoch - breit * 0.66], [x, fuss - hoch - breit * 0.9], [x + breit * 0.15, fuss - hoch - breit * 0.66]], { oben: C(0x3a3a5a), dunst });
  };
  stift(180, 590, 520, 210, 62, C(0xf0c430), 0.8);
  stift(178, 930, 520, 160, 54, C(0x5aa0e8), 0.8);
  N.kamm(140, (x) => 590 - 26 * Math.sin(x / 180 + 1.4) - 8 * Math.sin(x / 47), { oben: C(0xb4d0ec), unten: C(0xdce8f4), dunst: 0.62, a: 0.92, tief: 300 });
  // Kritzelhäuser
  for (const [x, w, h, c] of [[-120, 110, 90, 0xe8453a], [380, 130, 110, 0x5aa0e8], [800, 120, 100, 0xf0c430], [1190, 140, 120, 0xe8453a]]) {
    const y = 600;
    N.eck(137, [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]], { oben: C(c).multiplyScalar(0.75).addScalar(0.18), dunst: 0.6, fuss: 0.1 });
    N.eck(137, [[x - w * 0.6, y - h], [x, y - h - w * 0.5], [x + w * 0.6, y - h]], { oben: C(0xc8352a).multiplyScalar(0.8).addScalar(0.1), dunst: 0.6 });
  }
  const h = (x) => 700 - 22 * Math.sin(x / 140 + 2) - 8 * Math.sin(x / 39);
  N.kamm(104, h, { oben: C(0x9cc0e8), unten: C(0xc8dcf0), dunst: 0.48, a: 0.95, tief: 300 });
  // Kringelbäume (Kreise auf Strichen)
  for (let i = 0; i < 22; i++) {
    const x = -400 + r() * 1800, s = 20 + r() * 20, y = h(x);
    N.eck(103, [[x - 3, y + 4], [x - 3, y - s * 1.2], [x + 3, y - s * 1.2], [x + 3, y + 4]], { oben: C(0x6a7aa0), dunst: 0.42 });
    N.eck(103, kreis(x, y - s * 1.5, s, s, 10), { oben: C(r() < 0.3 ? 0xe88a8a : 0x6aa0d8), dunst: 0.42 });
  }
  // fliegende Papierschnipsel
  for (let i = 0; i < 14; i++) A.tupfer(120, -300 + r() * 1700, 300 + r() * 500, 7, 5, C(0xffffff).multiplyScalar(0.7), { a: 0.35, mx: 200 + r() * 200, my: 60 + r() * 100, tempo: 0.01 + r() * 0.01, ph: r(), tag: 1 });
}

const effekte = { kristall: 0x5aa0e8, fels: 0xb8a890, staub: 0xe8e0c8, gischt: 0xffffff, falter: [6, [0xffffff, 0xe8453a, 0x5aa0e8]], vogel: [3, 0x3a3a5a], licht: [0, 0xffffff] };

// ---------------------------------------------------------------------------------------------- Weltkarte
// Merkmale dürfen nur cone, sph, cyl, octa, half sein. Alles Stifte, Klekse und Radierer.
const karte = {
  look: { tile: [0xf6f1e4, 0xd8e4f4], glow: 0x5aa0e8, css: '#8cc0ff' },
  features: [
    // Bleistift
    [['cyl', 0, 0xf0c430, 1, 0, 0.3, 0, 0.09, 0.6, 0.09], ['cone', 0, 0xe8c890, 1, 0, 0.68, 0, 0.09, 0.16, 0.09], ['cone', 0, 0x3a3a5a, 1, 0, 0.78, 0, 0.03, 0.06, 0.03], ['cyl', 0, 0xf08aa8, 1, 0, 0.04, 0, 0.09, 0.08, 0.09]],
    // Tintenklecks
    [['half', 0, 0x1c2a6a, 1, 0, 0, 0, 0.36, 0.1, 0.3], ['sph', 0, 0x1c2a6a, 1, 0.3, 0.02, 0.2, 0.1, 0.03, 0.1], ['sph', 0, 0x1c2a6a, 1, -0.28, 0.02, -0.2, 0.07, 0.03, 0.07]],
    // Radierer
    [['sph', 0, 0xf08aa8, 1, 0, 0.16, 0, 0.26, 0.15, 0.17], ['sph', 0, 0x3a6ad8, 1, 0, 0.1, 0, 0.275, 0.1, 0.185], ['sph', 0, 0xffffff, 1, 0.32, 0.06, 0.2, 0.1, 0.06, 0.08]],
    // Zirkel
    [['cone', 0, 0x8a94a8, 1, -0.1, 0.34, 0, 0.04, 0.68, 0.04], ['cone', 0, 0x8a94a8, 1, 0.1, 0.34, 0, 0.04, 0.68, 0.04], ['sph', 0, 0x6a6a8a, 1, 0, 0.66, 0, 0.07, 0.07, 0.07]],
    [],
  ],
};

// ---------------------------------------------------------------------------------------------- Bosse
const bosse = [
  // 28 Radier-Rudi: rosa Radiergummi mit Papierhülle und Schmierspur (radiert Schaden weg)
  (rig, K) => {
    const { GEO, add, group, hose, rng } = K;
    const { body, M } = rig;
    const rnd = rng(2828);
    const pink = M(0xf08aa8, { roughness: 0.75 });
    const pinkD = M(0xd0688a, { roughness: 0.8 });
    const sleeve = M(0x3a6ad8, { roughness: 0.55 });
    const white = M(0xfffdf4, { roughness: 0.6 });
    const grey = M(0x8a8090, { roughness: 0.9 });
    const ink = M(0x3a3a5a, { roughness: 0.5 });
    const smear = M(0x6a6470, { roughness: 1, transparent: true, opacity: 0.55 });
    const crumb = M(0xe8a0b4, { roughness: 0.9 });
    const er = group(body);
    // Block aus drei überlappenden Quadern gibt abgerundete Kanten
    add(er, GEO.box, pink, [0, 1.0, 0], [1.62, 1.5, 0.98]);
    add(er, GEO.box, pink, [0, 1.0, 0], [1.72, 1.4, 0.92]);
    add(er, GEO.box, pink, [0, 1.0, 0], [1.66, 1.56, 0.9]);
    // Papierhülle unten, die Schrift ist angedeutet
    add(er, GEO.box, sleeve, [0, 0.48, 0], [1.78, 0.74, 1.06]);
    add(er, GEO.box, white, [0, 0.62, 0.54], [1.5, 0.07, 0.02]);
    for (let i = 0; i < 3; i++) add(er, GEO.box, white, [-0.3 + i * 0.1, 0.42 - i * 0.12, 0.54], [0.7 - i * 0.12, 0.05, 0.02]);
    add(er, GEO.box, M(0xe8453a), [0.62, 0.36, 0.54], [0.28, 0.2, 0.02]);
    // abgenutzte, graue Ecke
    add(er, GEO.sph, grey, [0.75, 1.62, 0.15], [0.3, 0.1, 0.3]);
    add(er, GEO.sph, grey, [-0.7, 1.64, -0.1], [0.24, 0.08, 0.24]);
    // Gesicht
    for (const s of [-1, 1]) rig.eye(er, [s * 0.38, 1.28, 0.52], 0.2, 0x3a3a5a);
    hose(er, ink, [[-0.3, 0.95, 0.5], [0, 0.88, 0.52], [0.3, 0.95, 0.5]], 0.032, 8);
    add(er, GEO.box, pinkD, [-0.6, 1.5, 0.5], [0.3, 0.06, 0.04], [0, 0, 0.4]);
    add(er, GEO.box, pinkD, [0.6, 1.5, 0.5], [0.3, 0.06, 0.04], [0, 0, -0.4]);
    // Arme: rubbeln hin und her
    const arms = [];
    for (const s of [-1, 1]) {
      const a = group(er, [s * 0.9, 0.9, 0.1]);
      hose(a, pinkD, [[0, 0, 0], [s * 0.25, -0.2, 0.15], [s * 0.35, -0.35, 0.4]], 0.07, 10);
      add(a, GEO.sph, white, [s * 0.35, -0.35, 0.42], 0.13);
      arms.push({ a, s });
    }
    // Schmierspur und Krümel
    const smears = [];
    for (let i = 0; i < 3; i++) {
      const m = add(body, GEO.box, smear, [-0.9 - i * 0.7, 0.015, 0.35 - i * 0.2], [1.3 - i * 0.3, 0.02, 0.55 - i * 0.1], [0, 0.3 - i * 0.2, 0]);
      m.castShadow = false;
      smears.push(m);
    }
    const crumbs = [];
    for (let i = 0; i < 7; i++) {
      const m = add(body, GEO.cyl, crumb, [0, 0.5, 0], [0.07, 0.04, 0.05]);
      m.castShadow = false;
      crumbs.push({ m, a: rnd() * 6, r: 0.9 + rnd() * 0.5, off: rnd() });
    }
    rig.plaster(er, [-0.55, 1.45, 0.5], [-0.5, 0.8, 0.8], 0.4, 0.36, 0.5, true);
    rig.crack(er, [0.5, 0.95, 0.5], [0.3, 0.1, 1], 0.2, 0.5, 0.35);
    rig.addStars(body, [0, 2.7, 0], 0.5);
    rig.custom = (s) => {
      // rubbelt unentwegt von links nach rechts; beim Heilen schneller
      const speed = 1 + 2.2 * s.healing + 0.8 * s.rageK;
      er.position.x = Math.sin(s.ph * 1.7 * speed) * 0.2;
      er.rotation.z = Math.sin(s.ph * 1.7 * speed + 1.2) * 0.07;
      arms.forEach((o, i) => { o.a.rotation.z = o.s * (0.1 + 0.25 * Math.sin(s.ph * 3.4 * speed + i * 2)); });
      smears.forEach((m, i) => { m.visible = true; m.position.x = -0.9 - i * 0.7 + er.position.x * (1 - i * 0.3); m.material.opacity = 0.55 * (1 - i * 0.2); });
      crumbs.forEach((c) => {
        const u = ((s.t * (0.3 + s.healing * 0.7) + c.off) % 1 + 1) % 1;
        c.m.visible = u < 0.9;
        c.m.position.set(Math.cos(c.a) * c.r * u * 1.2, 0.6 + 1.2 * u * (1 - u) * 2, Math.sin(c.a) * c.r * u * 0.8 + 0.3);
        c.m.rotation.set(u * 9, u * 7, 0);
        c.m.scale.setScalar(0.06 + 0.04 * s.healing);
      });
      rig.sy = 1 + 0.02 * Math.sin(s.ph * 2.4);
    };
  },

  // 29 Klecks-Karin: Tintenklecks mit Federkiel (das Tintenschild kommt wieder)
  (rig, K) => {
    const { GEO, add, group, hose, rng } = K;
    const { body, M } = rig;
    const rnd = rng(2929);
    const ink = M(0x1c2a6a, { roughness: 0.12, metalness: 0.15 });
    const inkL = M(0x3a56c0, { roughness: 0.12, metalness: 0.15 });
    const cream = M(0xfff8ec, { roughness: 0.5 });
    const quillM = M(0xe8f0ff, { roughness: 0.55 });
    const nib = rig.metalM(0xc8b060);
    const blush = M(0xff8ab8, { roughness: 0.6 });
    add(body, GEO.cyl, ink, [0, 0.04, 0], [1.5, 0.08, 1.4]); // Lache am Boden
    const blob = group(body);
    add(blob, GEO.sph, ink, [0, 1.0, 0], [1.1, 0.98, 1.0]);
    add(blob, GEO.sph, inkL, [-0.35, 1.5, 0.3], [0.28, 0.2, 0.2]); // Glanzlicht
    const bumps = [];
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3;
      const m = add(blob, GEO.sph, ink, [Math.cos(a) * 0.95, 0.5 + (i % 3) * 0.3, Math.sin(a) * 0.85], 0.3 + (i % 2) * 0.08);
      bumps.push({ m, a, r: 0.3 + (i % 2) * 0.08 });
    }
    add(blob, GEO.sph, ink, [0, 1.85, -0.1], [0.45, 0.38, 0.4]);
    // Tropfnasen
    const drips = [];
    for (const [x, z, l] of [[-0.55, 0.8, 0.8], [0.3, 0.92, 1.0], [0.75, 0.55, 0.6], [-0.15, 0.95, 0.5]]) {
      const m = add(blob, GEO.cone, ink, [x, 0.62 - l / 2, z], [0.1, l, 0.1], [Math.PI, 0, 0]);
      add(blob, GEO.sph, ink, [x, 0.62 - l, z], 0.09);
      drips.push({ m, l, x, z });
    }
    for (const s of [-1, 1]) rig.eye(blob, [s * 0.34, 1.25, 0.78], 0.24, 0x5aa0e8);
    for (const s of [-1, 1]) add(blob, GEO.sph, blush, [s * 0.62, 0.95, 0.76], [0.12, 0.07, 0.04]);
    hose(blob, cream, [[-0.2, 0.82, 0.93], [0, 0.76, 0.96], [0.2, 0.82, 0.93]], 0.03, 8);
    // Federkiel steckt im Kopf
    const quill = group(blob, [0.25, 2.0, -0.1]);
    quill.rotation.z = -0.35;
    add(quill, GEO.cyl, cream, [0, 0.55, 0], [0.03, 1.1, 0.03]);
    add(quill, GEO.sph, quillM, [0.0, 1.0, 0], [0.33, 0.7, 0.04]);
    add(quill, GEO.sph, quillM, [0.0, 1.0, 0.02], [0.26, 0.6, 0.04]);
    add(quill, GEO.cone, nib, [0, -0.08, 0], [0.04, 0.22, 0.04], [Math.PI, 0, 0]);
    // Spritzer am Boden und in der Luft
    for (let i = 0; i < 5; i++) {
      const a = i * 1.4 + 0.5, r = 1.3 + rnd() * 0.6;
      const m = add(body, GEO.cyl, ink, [Math.cos(a) * r, 0.015, Math.sin(a) * r], [0.1 + rnd() * 0.12, 0.02, 0.1 + rnd() * 0.12]);
      m.castShadow = false;
    }
    const flying = [0, 1, 2].map((i) => ({ m: add(body, GEO.sph, ink, [0, 2, 0], 0.09), off: i / 3 }));
    flying.forEach((f) => (f.m.castShadow = false));
    rig.plaster(blob, [-0.7, 1.45, 0.55], [-0.6, 0.5, 0.7], 0.4, 0.36, 0.5, true);
    rig.crack(blob, [0.55, 1.3, 0.7], [0.5, 0.3, 1], 0.2, 0.5, 0.35);
    rig.addStars(body, [0, 3.0, 0], 0.5);
    rig.custom = (s) => {
      const w = Math.sin(s.ph * 2.6);
      blob.scale.set(1 + 0.05 * w, 1 - 0.07 * w, 1 + 0.05 * w);
      rig.lift = 0;
      bumps.forEach((b, i) => b.m.scale.setScalar(b.r * (1 + 0.12 * Math.sin(s.ph * 3 + i * 1.3))));
      drips.forEach((d, i) => { d.m.scale.y = d.l * (1 + 0.15 * Math.sin(s.ph * 2 + i * 2)); });
      quill.rotation.z = -0.35 + Math.sin(s.ph * 1.4) * 0.08 + 0.3 * s.shield;
      flying.forEach((f, i) => {
        const u = ((s.t * 0.5 + f.off) % 1 + 1) % 1;
        f.m.position.set(Math.cos(i * 2.1 + u * 3) * (0.8 + u * 0.7), 1.6 + Math.sin(u * Math.PI) * 1.1, 0.3 + Math.sin(i * 2.1 + u * 3) * 0.6);
        f.m.scale.setScalar(0.09 * Math.sin(u * Math.PI));
      });
    };
  },

  // 30 Abgabe-Alex: Hausaufgabenstapel mit Wecker (Abgabe um Mitternacht)
  (rig, K) => {
    const { GEO, add, group, hose, rng } = K;
    const { body, M } = rig;
    const rnd = rng(3030);
    const cols = [0x5aa0e8, 0xe8453a, 0xffd23d, 0x6bbf6b, 0x5aa0e8, 0xe8453a];
    const page = M(0xfffdf4, { roughness: 0.6 });
    const ink = M(0x3a3a5a, { roughness: 0.5 });
    const red = M(0xe0352b, { roughness: 0.3 });
    const metal = rig.metalM(0xd4dae2);
    const brass = rig.metalM(0xf2c230, 0.1);
    const pencil = M(0xf0c430, { roughness: 0.5 });
    const wood = M(0xe8c890, { roughness: 0.6 });
    const sweat = rig.glowM(0xb4e0fa, 0.7);
    const stack = group(body);
    // Heftestapel, leicht schief, mit Blättern, die rausschauen
    let y = 0.55;
    const books = [];
    cols.forEach((c, i) => {
      const h = 0.34 + 0.06 * (i % 2);
      const g = group(stack, [(rnd() - 0.5) * 0.18, y + h / 2, (rnd() - 0.5) * 0.1]);
      g.rotation.y = (rnd() - 0.5) * 0.22;
      add(g, GEO.box, M(c, { roughness: 0.55 }), [0, 0, 0], [1.75 - i * 0.04, h, 1.25]);
      add(g, GEO.box, page, [0.04, 0, 0.05], [1.74 - i * 0.04, h * 0.7, 1.22]);
      add(g, GEO.box, M(c, { roughness: 0.55 }), [0, 0, -0.55], [1.78 - i * 0.04, h, 0.14]);
      books.push(g);
      y += h;
    });
    for (let i = 0; i < 4; i++) { // lose Blätter
      const m = add(stack, GEO.box, page, [(i % 2 ? 1 : -1) * 0.95, 0.9 + i * 0.35, 0.1], [0.5, 0.012, 0.9], [(i - 1.5) * 0.12, i * 0.5, (i % 2 ? -1 : 1) * 0.25]);
      m.castShadow = false;
    }
    // Gesicht auf dem vierten Heft von unten
    for (const s of [-1, 1]) rig.eye(stack, [s * 0.4, 1.62, 0.68], 0.22, 0x3a3a5a);
    add(stack, GEO.box, ink, [0, 1.15, 0.64], [0.5, 0.2, 0.03]); // offener Mund (Panik)
    add(stack, GEO.box, M(0xe8453a), [0, 1.1, 0.655], [0.28, 0.08, 0.02]);
    const drop = add(stack, GEO.sph, sweat, [0.78, 1.95, 0.6], [0.07, 0.12, 0.05]);
    drop.castShadow = false;
    // Beine: zwei Bleistifte
    for (const s of [-1, 1]) {
      add(body, GEO.cyl, pencil, [s * 0.5, 0.27, 0.1], [0.11, 0.54, 0.11]);
      add(body, GEO.cone, wood, [s * 0.5, 0.03, 0.1], [0.11, 0.12, 0.11], [Math.PI, 0, 0]);
    }
    // Wecker obenauf
    const clock = group(stack, [0, y + 0.45, 0]);
    add(clock, GEO.cyl, red, [0, 0, 0], [0.55, 0.3, 0.55], [HPI, 0, 0]);
    add(clock, GEO.torus, metal, [0, 0, 0.15], [0.54, 0.54, 0.5]);
    add(clock, GEO.cyl, page, [0, 0, 0.16], [0.46, 0.02, 0.46], [HPI, 0, 0]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; add(clock, GEO.box, ink, [Math.sin(a) * 0.37, Math.cos(a) * 0.37, 0.175], [0.025, i % 3 ? 0.05 : 0.09, 0.01], [0, 0, -a]); }
    const hMin = group(clock, [0, 0, 0.185]);
    add(hMin, GEO.box, ink, [0, 0.17, 0], [0.04, 0.34, 0.015]);
    const hHour = group(clock, [0, 0, 0.19]);
    add(hHour, GEO.box, ink, [0, 0.1, 0], [0.05, 0.2, 0.015]);
    const bells = [];
    for (const s of [-1, 1]) {
      const b = group(clock, [s * 0.34, 0.45, 0]);
      b.rotation.z = -s * 0.5;
      add(b, GEO.half, brass, [0, 0, 0], [0.24, 0.2, 0.24]);
      bells.push({ b, s });
    }
    add(clock, GEO.cyl, metal, [0, 0.6, 0], [0.03, 0.2, 0.03]);
    for (const s of [-1, 1]) add(clock, GEO.cyl, metal, [s * 0.3, -0.5, 0], [0.04, 0.2, 0.04], [0, 0, s * 0.5]);
    // fliegende Blätter (Abgabe!)
    const sheets = [0, 1, 2, 3].map((i) => ({ m: add(body, GEO.box, page, [0, 2, 0], [0.4, 0.01, 0.55]), off: i / 4, a: i * 1.6 }));
    sheets.forEach((f) => (f.m.castShadow = false));
    rig.plaster(stack, [-0.7, 1.3, 0.62], [-0.5, 0.2, 1], 0.4, 0.36, 0.5, true);
    rig.crack(stack, [0.6, 0.85, 0.65], [0.3, 0.1, 1], 0.2, 0.5, 0.3);
    rig.addStars(clock, [0, 0.9, 0], 0.45);
    rig.custom = (s) => {
      const hurry = 1 + 5 * s.rageK;
      hMin.rotation.z = -s.ph * 0.9 * hurry;
      hHour.rotation.z = -s.ph * 0.075 * hurry + 2.6;
      const rk = s.rageK;
      const shake = Math.sin(s.t * 55) * rk;
      clock.position.x = shake * 0.03;
      bells.forEach((o) => { o.b.rotation.z = -o.s * 0.5 + shake * 0.15; });
      books.forEach((g, i) => { g.position.x = Math.sin(s.ph * (1.5 + 3 * rk) + i * 0.8) * (0.02 + 0.07 * rk); });
      drop.visible = rk > 0.2;
      drop.position.y = 1.95 - ((s.t * 0.8) % 1) * 0.4;
      rig.lift = Math.abs(Math.sin(s.t * 9)) * 0.1 * rk;
      sheets.forEach((f) => {
        const u = ((s.t * (0.1 + 0.45 * rk) + f.off) % 1 + 1) % 1;
        f.m.visible = rk > 0.05 || s.hp < 0.5;
        f.m.position.set(Math.cos(f.a) * (1.1 + u * 1.2), 1.2 + u * 1.8, Math.sin(f.a) * (0.8 + u * 0.8));
        f.m.rotation.set(u * 6, u * 5, u * 3);
        { const k = Math.sin(u * Math.PI); f.m.scale.set(0.4 * k, 0.01, 0.55 * k); }
      });
    };
  },

  // 31 Die Klassenarbeit (Endboss): Prüfungsbogen mit Note-6-Stempel; der Rotstift ist der Schwachpunkt
  (rig, K) => {
    const { GEO, add, group, hose, damp, rng } = K;
    const { body, M } = rig;
    const rnd = rng(3131);
    const paper = M(0xfffdf4, { roughness: 0.65 });
    const paperB = M(0xf4ecd0, { roughness: 0.65 });
    const blue = M(0x8ab4e8, { roughness: 0.6 });
    const red = M(0xe8453a, { roughness: 0.45 });
    const redD = M(0xb82a22, { roughness: 0.5 });
    const ink = M(0x3a3a5a, { roughness: 0.5 });
    const pencilBody = M(0xe0352b, { roughness: 0.35 });
    const pencilWood = M(0xe8c890, { roughness: 0.6 });
    const ferrule = rig.metalM(0xc8d0dc);
    const rubber = M(0xf08aa8, { roughness: 0.7 });
    const tipM = rig.weakM(0x3a3a5a, 1);
    const halo = rig.fx(0xffe27a, 0, 1.4);

    const sheet = group(body, [0, 1.62, 0]);
    // Vorderseite: Aufgaben mit Gesicht
    const front = group(sheet);
    add(front, GEO.box, paper, [0, 0, 0], [2.0, 2.7, 0.1]);
    add(front, GEO.box, red, [-0.72, 0, 0.056], [0.025, 2.6, 0.01]); // Korrekturrand
    for (let i = 0; i < 8; i++) add(front, GEO.box, blue, [0.12, 0.35 - i * 0.28, 0.056], [1.6, 0.012, 0.01]);
    for (const s of [-1, 1]) rig.eye(front, [s * 0.4, 0.95, 0.07], 0.2, 0x3a3a5a);
    add(front, GEO.box, ink, [-0.38, 1.22, 0.06], [0.34, 0.05, 0.02], [0, 0, 0.3]);
    add(front, GEO.box, ink, [0.38, 1.22, 0.06], [0.34, 0.05, 0.02], [0, 0, -0.3]);
    add(front, GEO.box, M(0x5a1a1a), [0, 0.52, 0.065], [0.7, 0.2, 0.02]); // Mund
    for (let i = 0; i < 5; i++) add(front, GEO.box, paper, [-0.28 + i * 0.14, 0.58, 0.078], [0.09, 0.07, 0.012]);
    for (let i = 0; i < 6; i++) add(front, GEO.box, ink, [-0.35 + (rnd() - 0.5) * 0.2, -0.0 - i * 0.2, 0.062], [0.6 + rnd() * 0.5, 0.035, 0.01]); // Aufgabentext
    // Note-6-Stempel
    const stamp = group(front, [0.5, -0.82, 0.075]);
    stamp.rotation.z = -0.25;
    add(stamp, GEO.torus, red, [0, 0, 0], [0.45, 0.45, 0.4]);
    for (const [x, y, w, h] of [[-0.12, 0.05, 0.06, 0.4], [0.0, 0.24, 0.3, 0.06], [0.0, 0.0, 0.3, 0.06], [0.0, -0.2, 0.3, 0.06], [0.12, -0.1, 0.06, 0.26]]) add(stamp, GEO.box, red, [x, y, 0.01], [w, h, 0.02]);
    // Rückseite: "Bitte wenden"
    const back = group(sheet, [0, 0, -0.07]);
    back.rotation.y = Math.PI;
    add(back, GEO.box, paperB, [0, 0, 0], [2.0, 2.7, 0.04]);
    for (let i = 0; i < 8; i++) add(back, GEO.box, blue, [0.12, -0.2 - i * 0.26, 0.025], [1.6, 0.012, 0.01]);
    add(back, GEO.box, red, [-0.72, 0, 0.026], [0.025, 2.6, 0.01]);
    for (const s of [-1, 1]) rig.eye(back, [s * 0.4, 0.85, 0.04], 0.24, 0xe8453a);
    add(back, GEO.box, ink, [0, 0.45, 0.04], [0.8, 0.08, 0.02], [0, 0, 0.1]);
    add(back, GEO.box, redD, [0, 1.2, 0.03], [1.5, 0.28, 0.02]);
    for (let i = 0; i < 4; i++) add(back, GEO.box, paper, [-0.45 + i * 0.3, 1.2, 0.045], [0.2, 0.1, 0.01]);
    // Beine: Stiftstummel
    for (const s of [-1, 1]) {
      add(body, GEO.cyl, M(0xf0c430), [s * 0.55, 0.19, 0.0], [0.13, 0.38, 0.13]);
      add(body, GEO.cone, pencilWood, [s * 0.55, 0.0, 0.0], [0.13, 0.1, 0.13], [Math.PI, 0, 0]);
    }
    // Rotstift: schwebt rechts neben dem Bogen und schreibt Korrekturen, die Spitze ist der Schwachpunkt
    const pen = group(body, [1.75, 2.0, 0.55]);
    pen.scale.setScalar(0.75);
    const penTilt = group(pen);
    penTilt.rotation.z = 0.7;
    add(penTilt, GEO.cyl, pencilBody, [0, 0.5, 0], [0.12, 1.5, 0.12]);
    add(penTilt, GEO.cyl, ferrule, [0, 1.3, 0], [0.13, 0.14, 0.13]);
    add(penTilt, GEO.cyl, rubber, [0, 1.46, 0], [0.12, 0.22, 0.12]);
    add(penTilt, GEO.cone, pencilWood, [0, -0.45, 0], [0.12, 0.42, 0.12], [Math.PI, 0, 0]);
    const tip = add(penTilt, GEO.cone, tipM, [0, -0.6, 0], [0.05, 0.18, 0.05], [Math.PI, 0, 0]);
    void tip;
    const hl = add(penTilt, GEO.sph, halo.m, [0, -0.7, 0], 0.4);
    hl.castShadow = false;
    // der Schwachpunkt liegt an der Spitze (im Stift-Raum), das Licht zeigt zum Betrachter
    const wp = group(penTilt, [0, -0.72, 0.1]);
    rig.weakSpot(wp, [0, 0, 0], [0, 0, 1], 0.35);
    rig.lightGain = 0.7;
    // Korrektur-Striche, die der Stift in die Luft schreibt
    const marks = [0, 1, 2].map((i) => ({ m: add(body, GEO.box, red, [0, 0, 0], [0.5, 0.04, 0.02]), off: i / 3 }));
    marks.forEach((f) => (f.m.castShadow = false));
    rig.plaster(front, [-0.55, 1.1, 0.07], [-0.3, 0.3, 1], 0.4, 0.4, 0.5, true);
    rig.crack(front, [0.3, -0.2, 0.065], [0.2, 0.1, 1], 0.3, 0.6, 0.3);
    rig.addStars(sheet, [0, 1.65, 0], 0.55);
    let flip = 0;
    rig.custom = (s) => {
      // zweite Phase: der Bogen dreht sich um ("Bitte wenden")
      flip = damp(flip, s.phase2 ? 1 : 0, 3, s.dt);
      sheet.rotation.y = Math.PI * flip + Math.sin(s.ph * 0.9) * 0.12;
      sheet.rotation.z = Math.sin(s.ph * 1.2) * 0.03;
      rig.lift = 0.06 + 0.05 * Math.sin(s.ph * 1.7);
      // Stift schreibt; im Schwachpunkt-Fenster hebt er ab und blitzt auf
      const w = s.weakK;
      pen.position.set(1.75 + Math.sin(s.ph * 2.3) * 0.12 * (1 - w), 2.0 + 0.7 * w + Math.sin(s.ph * 4.6) * 0.08 * (1 - w), 0.55 + 0.25 * w);
      penTilt.rotation.z = 0.7 - 0.5 * w + Math.sin(s.ph * 4.6) * 0.1 * (1 - w);
      halo.op = 0.3 * w * (0.7 + 0.3 * s.pulse);
      marks.forEach((f) => {
        const u = ((s.t * 0.35 + f.off) % 1 + 1) % 1;
        f.m.visible = w < 0.1;
        f.m.position.set(1.0 + u * 0.7, 1.2 + Math.sin(u * 5) * 0.12 + f.off * 0.5, 0.5);
        f.m.rotation.z = -0.3 + f.off;
        f.m.scale.set(0.5 * Math.sin(u * Math.PI), 0.04, 0.02);
      });
    };
  },
];

// ---------------------------------------------------------------------------------------------- Beute
// Farbe null = Seltenheitsfarbe (t = Zierde, g = leuchtet ab episch, x = nur legendär).
const beute = [
  // Radier-Rudi: Radiergummi
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W, WOOD } = k;
    const PINK = 0xf08aa8, PINK_D = 0xd0688a, BL = 0x3a6ad8;
    return {
      nick: ['Radiergummi-Keule', 'Radier-Kappe', 'Krümel-Weste', 'Mini-Radierer'],
      waffe: W([p(GEO.cyl, WOOD, [0, 0.3, 0], [0.04, 0.6, 0.04]), p(GEO.box, PINK, [0, 0.8, 0], [0.34, 0.4, 0.22]), p(GEO.box, BL, [0, 0.68, 0], [0.37, 0.18, 0.24]), p(GEO.sph, 0x8a8090, [0.1, 1.0, 0.04], [0.09, 0.03, 0.08]), p(GEO.box, null, [0, 0.55, 0], [0.4, 0.04, 0.26], [0, 0, 0], 't'), p(GEO.sph, null, [0, 0.82, 0.12], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.2, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x')], 0.85),
      helm: ({ cap: c }) => ({ parts: [dome(PINK, c), p(GEO.cyl, BL, [0, 0.12, 0], [K * 1.03, 0.26, K * 1.03]), p(GEO.box, 0xffffff, [0, 0.14, K * 1.03], [0.7, 0.04, 0.02]), p(GEO.sph, 0x8a8090, [0.35, topOf(c) * 0.9, 0.2], [0.25, 0.06, 0.2]), p(GEO.torus, null, [0, 0.02, 0], [K, K, 0.8], FLAT, 't'), p(GEO.sph, null, [0, topOf(c) * 0.95, 0], 0.07, [0, 0, 0], 'g')], lift: 0, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), PINK), p(tube((1 + (t - 1) * 0.5) * 1.07, 1.1, h * 0.5), BL), p(GEO.box, 0xffffff, [0, h * 0.28, 1.12], [0.7, 0.06, 0.03]), ...around(6, (a, i) => p(GEO.cyl, PINK_D, [Math.sin(a) * 1.15, h * (0.6 + 0.1 * (i % 3)), Math.cos(a) * 1.15], [0.06, 0.04, 0.05], [0, a, 0])), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't'), p(GEO.sph, null, [0, h * 0.7, (1 + t) * 0.52], 0.06, [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.box, PINK, [0, 0, 0], [0.5, 0.3, 0.26]), p(GEO.box, BL, [0, -0.04, 0], [0.54, 0.2, 0.29]), p(GEO.sph, 0x8a8090, [0.15, 0.16, 0], [0.1, 0.03, 0.08]), p(GEO.sph, null, [0, 0.02, 0.15], 0.05, [0, 0, 0], 'g'), p(GEO.torus, null, [0, 0.3, 0], [0.07, 0.07, 0.4], [0, 0, 0], 't')],
    };
  },
  // Klecks-Karin: Tinte und Feder
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W } = k;
    const INK = 0x1c2a6a, INK_L = 0x3a56c0, CREAM = 0xfff8ec, NIB = 0xc8b060;
    return {
      nick: ['Federkiel', 'Klecks-Kappe', 'Tinten-Kittel', 'Tintenfässchen'],
      waffe: W([p(GEO.cyl, CREAM, [0, 0.4, 0], [0.025, 0.8, 0.025]), p(GEO.sph, 0xe8f0ff, [0.04, 0.8, 0], [0.12, 0.34, 0.02]), p(GEO.cone, NIB, [0, -0.05, 0], [0.04, 0.18, 0.04], [Math.PI, 0, 0]), p(GEO.sph, INK, [0, -0.2, 0], 0.045), p(GEO.cyl, null, [0, 0.2, 0], [0.04, 0.1, 0.04], [0, 0, 0], 't'), p(GEO.sph, null, [0.04, 0.8, 0.03], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0.05, 1.1, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x')], 0.7),
      helm: ({ cap: c }) => ({ parts: [dome(INK, c), p(GEO.sph, INK_L, [-0.35, topOf(c) * 0.75, 0.4], [0.2, 0.12, 0.1]), ...around(5, (a) => p(GEO.cone, INK, [Math.sin(a) * K * 0.98, -0.18, Math.cos(a) * K * 0.98], [0.07, 0.4, 0.07], [Math.PI, 0, 0]), 0.5), p(GEO.cyl, CREAM, [0.3, topOf(c) + 0.2, 0], [0.025, 0.7, 0.025], [0, 0, -0.3]), p(GEO.sph, 0xe8f0ff, [0.5, topOf(c) + 0.5, 0], [0.1, 0.3, 0.02], [0, 0, -0.3]), p(GEO.torus, null, [0, 0.03, 0], [K, K, 0.8], FLAT, 't'), p(GEO.sph, null, [0.5, topOf(c) + 0.5, 0.03], 0.05, [0, 0, 0], 'g')], lift: 0.05, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), INK), ...around(9, (a, i) => p(GEO.cone, INK, [Math.sin(a) * 1.08, -0.05 - (i % 3) * 0.06, Math.cos(a) * 1.08], [0.07, 0.35 + (i % 3) * 0.1, 0.07], [Math.PI, 0, 0])), p(GEO.sph, INK_L, [-0.3, h * 0.7, (1 + t) * 0.52], [0.2, 0.14, 0.05]), p(GEO.sph, 0x5a78e0, [0.35, h * 0.4, (1 + t) * 0.52], [0.12, 0.1, 0.04]), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't'), p(GEO.sph, null, [0, h * 0.5, (1 + t) * 0.55], 0.06, [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.cyl, INK, [0, -0.08, 0], [0.18, 0.28, 0.18]), p(GEO.cyl, 0x3a3a5a, [0, 0.12, 0], [0.08, 0.1, 0.08]), p(GEO.cyl, 0xe8e0c8, [0, 0.22, 0], [0.1, 0.06, 0.1]), p(GEO.sph, INK_L, [0.07, -0.05, 0.16], [0.04, 0.1, 0.02]), p(GEO.sph, null, [0, 0.1, 0.1], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 0.38, 0], [0.05, 0.09, 0.05], [0, 0, 0], 't')],
    };
  },
  // Abgabe-Alex: Lineal, Hefte, Wecker
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W } = k;
    const RULER = 0xf0d890, INK = 0x3a3a5a, REDC = 0xe0352b;
    const cols = [0x5aa0e8, 0xe8453a, 0xffd23d];
    return {
      nick: ['Lineal-Schwert', 'Hefte-Helm', 'Stapel-Panzer', 'Abgabe-Uhr'],
      waffe: W([p(GEO.box, RULER, [0, 0.55, 0], [0.16, 1.0, 0.03]), ...[0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8].map((y, i) => p(GEO.box, INK, [-0.04, y + 0.1, 0.02], [i % 2 ? 0.04 : 0.07, 0.012, 0.01])), p(GEO.box, 0x8a6a3a, [0, 0.04, 0], [0.18, 0.1, 0.06]), p(GEO.box, null, [0, 0.12, 0], [0.24, 0.04, 0.06], [0, 0, 0], 't'), p(GEO.sph, null, [0, 0.6, 0.03], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.12, 0], [0.04, 0.07, 0.03], [0, 0, 0], 'x')], 0.8),
      helm: ({ cap: c }) => ({ parts: [dome(0x6a6a9a, c), ...cols.map((cl, i) => p(GEO.box, cl, [0, topOf(c) + 0.05 + i * 0.16, 0], [1.3 - i * 0.12, 0.14, 0.9], [0, 0.3 * i, 0])), p(GEO.cyl, REDC, [0, topOf(c) + 0.62, 0], [0.18, 0.12, 0.18], [HP, 0, 0]), p(GEO.torus, null, [0, 0.03, 0], [K, K, 0.8], FLAT, 't'), p(GEO.sph, null, [0, topOf(c) + 0.62, 0.1], 0.05, [0, 0, 0], 'g')], lift: 0.4, spark: { c: [0, c * 0.7, 0], r: 1.5 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), 0xfffdf4), ...[0.18, 0.46, 0.74].map((f, i) => p(GEO.box, cols[i], [0, h * f, (1 + (t - 1) * f) * 1.05], [1.3 + (t - 1) * f * 0.4, h * 0.24, 0.1])), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't'), p(GEO.sph, null, [0.3, h * 0.46, (1 + t) * 0.58], 0.06, [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.cyl, REDC, [0, 0, 0], [0.26, 0.12, 0.26], [HP, 0, 0]), p(GEO.cyl, 0xfffdf4, [0, 0, 0.06], [0.2, 0.02, 0.2], [HP, 0, 0]), p(GEO.box, INK, [0, 0.06, 0.08], [0.025, 0.12, 0.01]), p(GEO.box, INK, [0.04, 0.0, 0.08], [0.08, 0.025, 0.01]), ...[-1, 1].map((s) => p(GEO.half, 0xf2c230, [s * 0.17, 0.24, 0], [0.09, 0.08, 0.09], [0, 0, -s * 0.5])), p(GEO.sph, null, [0, 0, 0.1], 0.04, [0, 0, 0], 'g'), p(GEO.torus, null, [0, 0.36, 0], [0.06, 0.06, 0.4], [0, 0, 0], 't')],
    };
  },
  // Die Klassenarbeit: Rotstift, Doktorhut, Prüfungsbogen, Sechser-Stempel
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W } = k;
    const PAPER = 0xfffdf4, REDC = 0xe8453a, INK = 0x3a3a5a;
    return {
      nick: ['Rotstift', 'Doktorhut', 'Prüfungsbogen', 'Sechser-Stempel'],
      waffe: W([p(GEO.cyl, 0xe0352b, [0, 0.45, 0], [0.06, 0.9, 0.06]), p(GEO.cyl, 0xc8d0dc, [0, 0.9, 0], [0.065, 0.08, 0.065]), p(GEO.cyl, 0xf08aa8, [0, 0.98, 0], [0.06, 0.1, 0.06]), p(GEO.cone, 0xe8c890, [0, -0.12, 0], [0.06, 0.24, 0.06], [Math.PI, 0, 0]), p(GEO.cone, INK, [0, -0.24, 0], [0.025, 0.07, 0.025], [Math.PI, 0, 0]), p(GEO.cyl, null, [0, 0.2, 0], [0.07, 0.08, 0.07], [0, 0, 0], 't'), p(GEO.sph, null, [0, -0.26, 0], 0.045, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.15, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x')], 0.55),
      helm: ({ cap: c }) => ({ parts: [dome(INK, c), p(GEO.cyl, INK, [0, 0.0, 0], [K, 0.2, K]), p(GEO.box, INK, [0, topOf(c) + 0.06, 0], [1.9, 0.07, 1.9], [0, Math.PI / 4, 0]), p(GEO.sph, 0xffd23d, [0, topOf(c) + 0.1, 0], 0.09), p(GEO.cyl, 0xffd23d, [0.9, topOf(c) - 0.1, 0.9], [0.015, 0.4, 0.015]), p(GEO.sph, 0xffd23d, [0.9, topOf(c) - 0.32, 0.9], [0.07, 0.12, 0.07]), p(GEO.torus, null, [0, 0.03, 0], [K, K, 0.8], FLAT, 't'), p(GEO.octa, null, [0, topOf(c) + 0.2, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'g')], lift: 0.12, spark: { c: [0, c * 0.7, 0], r: 1.5 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), PAPER), p(GEO.box, REDC, [-0.5, h * 0.5, (1 + t) * 0.54], [0.03, h * 0.9, 0.03]), ...[0.2, 0.4, 0.6, 0.8].map((f) => p(GEO.box, 0x8ab4e8, [0.15, h * f, (1 + (t - 1) * f) * 1.06], [0.9, 0.02, 0.02])), p(GEO.torus, REDC, [0.35, h * 0.3, (1 + t) * 0.56], [0.2, 0.2, 0.3], [0, 0, 0]), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't'), p(GEO.sph, null, [0.35, h * 0.3, (1 + t) * 0.58], 0.05, [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.cyl, 0x8a6a3a, [0, 0.2, 0], [0.07, 0.3, 0.07]), p(GEO.cyl, 0x8a6a3a, [0, 0.06, 0], [0.2, 0.06, 0.2]), p(GEO.cyl, REDC, [0, -0.04, 0], [0.26, 0.05, 0.26]), p(GEO.box, 0xffffff, [0, -0.07, 0.0], [0.12, 0.02, 0.2], [0, 0, 0], 'm'), p(GEO.sph, null, [0, -0.1, 0], [0.1, 0.03, 0.1], [0, 0, 0], 'g'), p(GEO.octa, null, [0, 0.42, 0], [0.05, 0.08, 0.05], [0, 0, 0], 't')],
    };
  },
];

const insel = { top: 0xf4efe0, side: 0xb89a64, path: 0x5aa0e8, water: 0x3a70c8, gem: 0xe8453a };
const stimmung = [['blatt', 26, [0xffffff, 0xf6f1e4, 0xbfdcff, 0xe8453a]], ['staub', 36, [0xf6f1e4, 0xffffff, 0xd8e4f4]]];

export default { look, farben, boden, build, arten, natur, ferne, effekte, staub: 0xe8e0c8, karte, bosse, beute, insel, stimmung };
