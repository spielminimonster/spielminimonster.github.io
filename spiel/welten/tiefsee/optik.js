// Welt 6: Tiefsee, Spielbild. Meeresgrund, Krawalls Heimspiel: Mitternachtsblau, Türkis, Quallen-Rosa.
// Format: notizen/welten-format.md. Kein Import von three, scenery.js usw.: Werkzeuge kommen als Argument (kit).
const TAU = Math.PI * 2;
const HPI = Math.PI / 2;

// ---------------------------------------------------------------------------------------------- Himmel und Licht
// Wasseroberfläche von unten: oben türkiser Schimmer, nach unten tiefes Blau; nachts fast schwarz mit Leuchtpunkten.
const look = {
  sky: { day: [0x25b8c4, 0x0f7aa6, 0x0a4a88, 0x082c62], night: [0x01040e, 0x03102a, 0x06204a, 0x0a3060], dusk: 0xff5cb8 },
  fog: { day: 0x0a4a80, night: 0x04143a, near: 12, far: 54 },
  sun: { day: [0xc8fff0, 2.0], night: [0x8fb4ff, 1.9] },
  hemi: { day: [0x7fe4ff, 0x14507a, 1.1], night: [0x7a94ff, 0x0e3060, 1.1] },
  rim: { day: [0xff8ad8, 0.95], night: [0x4fffe0, 1.25] },
  cloud: { day: [0x8ff0ff, 0x1a7aa8, 0.22], night: [0x5a78d8, 0x16306a, 0.35], amount: 0.5 },
  tint: [0x0f6a8a, 0.5], stars: 1.6,
  // Luftblasen steigen auf
  weather: { color: 0xcff8ff, k: 1.7, size: 0.1, vy: 0.55, vx: 0.04, sway: 0.7, amount: 0.65 },
};

// Farben von Natur, Felsen und Inseln (dunkel nach hell). Seetang türkisgrün, Korallen rosa, Quallenhüte bunt.
const farben = {
  haupt: 0x1fb8a8, akzent: 0xff5cb8, schatten: 0x0a1f4a,
  nacht: { haupt: 0x1480a0, akzent: 0xff8ad0, schatten: 0x040c28, rand: 0x7ff2ff },
  laub: [0x053a48, 0x0d7a78, 0x1fb89a, 0x7af0c0], laub2: [0x3a1a6a, 0x9a3ab0, 0xff5cb8, 0xffb8e4],
  bluete: [0xa0206a, 0xff5cb8, 0xff9ad0, 0xffe0f0], weide: [0x0a4a3a, 0x1f9a6a, 0x6fdc8a, 0xc8ffb0],
  hut: [[0xa02070, 0xff5cb8, 0xffc8ec], [0x1a7aa8, 0x3fd0e8, 0xbff8ff], [0x5a2ab0, 0x9a6aff, 0xdcc8ff], [0x1f9a8a, 0x5fffd0, 0xc8fff0]],
  stiel: [0x1a3a7a, 0x4a8ad0, 0xa8e0ff], lamelle: [0xbff8ff, 0xfff0fa], tupfen: 0xfff0fa,
  stamm: [0x2a1a3a, 0x6a3a6a, 0xb06a9a], birke: [0xb8d0f0, 0xf0f8ff], holz: [0x2a3a62, 0x7a8ab8],
  fels: [0x142a5a, 0x34609a, 0x7ab0e0], kappe: [0x1a6a8a, 0x4fd0d0], kappeLage: 'moos',
  gras: [0x064a52, 0x1fb09a, 0x8ffff0], blumen: [0xff5cb8, 0xffb0e0, 0x7ff2dc, 0xffd07a], blumenGlut: 1.0,
  frucht: 0xffb0e0, glut: 0x7ff2ff, kristall: [0x1f8ad8, 0xa0f0ff], stoff: [0xff5cb8, 0x1fd1b8, 0xffcf3a],
  wasser: [0x0a3a7a, 0x3fd0e8], rand: 0x9ffff0, teilchen: [0xcff8ff, 0xffffff, 0x8fe8ff],
};

// Dunkler Sand mit Wellenrippen (kurze helle Striche) und Leuchtkoralle-Tupfen.
const boden = {
  basis: 0x12385a,
  flecken: [[0x2a6a8a, 0.32, 140, 30, 110], [0x081c3a, 0.4, 120, 30, 120], [0x1fd1b8, 0.12, 40, 30, 90], [0xff5cb8, 0.16, 26, 20, 60]],
  halme: [[0x4aa8c8, 0.42], [0x0a2a4a, 0.4], [0x8ae8f0, 0.28]],
  tupfen: [0xff7ac8, 0x7ff2ff, 0xc8b0ff], nTupfen: 180, leuchtTupfen: 0.9,
};

// ---------------------------------------------------------------------------------------------- Kulisse
function build(B, kit) {
  const { THREE, SPOT } = kit;
  const S0 = { nl: 0xe0607e, nr: 0xf08a5a, ml: 0xc85a9a, mr: 0xe0607e, far: 0xd8708a };
  const SIDE = 0x3a2a6a;
  const SAND = 0x2a6a8a;
  const PINK = 0xff5cb8;
  const TEAL = 0x1fd1b8;
  const SHELL = 0xf4cfe0;

  // Muschel: Fächer aus Rippen, steht aufrecht
  const muschel = (S, x, z, s, c = SHELL) => {
    S.push([x, 0, z], s);
    S.add('half', c, [0, 0.05, 0], [0.5, 0.18, 0.4]);
    for (let i = 0; i < 7; i++) {
      const a = -1.05 + (i / 6) * 2.1;
      S.add('box', i % 2 ? 0xe8a8c8 : c, [Math.sin(a) * 0.3, 0.36 + Math.cos(a) * 0.12, 0], [0.12, 0.55, 0.06], [0, 0, -a]);
    }
    S.glow('sph', 0xfff0fa, 1.5, [0, 0.13, 0.08], 0.07);
    S.pop();
  };
  // Qualle (leuchtend, schwebt): Schirm als Glühkörper plus Fäden
  const qualle = (S, c, k) => {
    S.glow('half', c, k, [0, 0, 0], [0.5, 0.4, 0.5]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      S.glow('cyl', c, k * 0.7, [Math.cos(a) * 0.3, -0.45, Math.sin(a) * 0.3], [0.025, 0.8, 0.025]);
    }
  };

  // nah links: Muschelfelsen, Seetang, Wrack-Ente
  const a = B.isle(...SPOT.nl, 1.9, S0.nl, SIDE);
  kit.tree(a.S, -1.05, -0.5, 0.95, 0);
  kit.tree(a.S, 1.1, -0.55, 0.8, 1);
  muschel(a.S, 0.1, 0.3, 1.5);
  a.S.add('sph', 0xffd428, [-0.85, 0.2, 0.7], [0.3, 0.28, 0.3]); // verlorene Gummiente
  a.S.add('sph', 0xffd428, [-0.85, 0.42, 0.82], 0.17);
  a.S.add('cone', 0xff8a1e, [-0.85, 0.42, 1.0], [0.07, 0.13, 0.07], [HPI, 0, 0]);
  const taNl = B.part(a, [-1.4, 0, 0.1], (S) => { // schwankender Tang
    for (let i = 0; i < 4; i++) S.add('cyl', i % 2 ? 0x1f9a6a : 0x0d7a78, [i * 0.09, 0.75, (i % 2) * 0.1], [0.045, 1.5 - i * 0.22, 0.045], [0, 0, (i - 1.5) * 0.08]);
    S.glow('sph', 0xc8ffb0, 1.4, [0.1, 1.5, 0], 0.07);
  });
  // nah rechts: Fächerkoralle, Leuchtanemone
  const b = B.isle(...SPOT.nr, 2.0, S0.nr, SIDE);
  kit.tree(b.S, -1.2, -0.4, 1.0, 1);
  kit.tree(b.S, 1.3, -0.5, 0.75, 0);
  for (let i = 0; i < 7; i++) { // große Fächerkoralle (flach, steht nach vorn)
    const an = -1.1 + (i / 6) * 2.2;
    b.S.add('cyl', i % 2 ? 0xff5cb8 : 0xe0408e, [Math.sin(an) * 0.4, 0.5 + Math.cos(an) * 0.28, -0.1], [0.04, 0.95, 0.04], [0, 0, -an]);
    b.S.glow('octa', 0xff9ad0, 1.5, [Math.sin(an) * 0.78, 0.5 + Math.cos(an) * 0.78, -0.1], [0.06, 0.09, 0.06]);
  }
  b.S.add('cyl', 0xc83a82, [0, 0.1, -0.1], [0.16, 0.25, 0.1]);
  muschel(b.S, 0.7, 0.55, 0.8, 0xe8c8f0);
  // Quallen schweben über der rechten Scholle
  const q1 = B.part(b, [-0.2, 2.3, 0.2], (S) => qualle(S, PINK, 1.6));
  // Mitte links: Wrack (Schiffsbug) mit Bullauge
  const c = B.isle(...SPOT.ml, 2.4, S0.ml, SIDE, { bob: 0.2 });
  c.S.push([0.1, 0.05, -0.2], 1, [0, 0.35, 0.18]);
  c.S.add('box', 0x5a3a2a, [0, 0.5, 0], [2.1, 0.8, 0.9]);
  c.S.add('cone', 0x5a3a2a, [1.35, 0.5, 0], [0.45, 0.9, 0.45], [0, 0, -HPI]);
  c.S.add('cyl', 0x3a2a1a, [-0.3, 1.5, 0], [0.06, 1.7, 0.06], [0, 0, -0.25]);
  c.S.add('box', 0x8a6a4a, [0, 0.95, 0.46], [1.8, 0.07, 0.07]);
  c.S.glow('sph', 0xffe27a, 1.7, [0.1, 0.55, 0.46], 0.14);
  c.S.glow('sph', 0xffe27a, 1.7, [-0.55, 0.55, 0.46], 0.14);
  c.S.pop();
  kit.tree(c.S, -1.6, 0.4, 1.1, 0);
  kit.tree(c.S, 1.7, 0.5, 0.9, 1);
  muschel(c.S, 0.6, 1.0, 0.9);
  // Mitte rechts: Quallenwiese
  const d = B.isle(...SPOT.mr, 2.2, S0.mr, SIDE);
  kit.tree(d.S, -1.1, -0.5, 1.2, 1);
  kit.tree(d.S, 1.0, -0.6, 1.0, 0);
  kit.tree(d.S, 0.1, -0.9, 0.8, 2);
  d.S.glow('disc', TEAL, 0.9, [0.1, 0.03, 0.7], [0.8, 0.04, 0.4]); // leuchtende Algenmatte
  const q2 = B.part(d, [0.9, 2.6, 0.3], (S) => qualle(S, 0x7ff2ff, 1.5));
  const q3 = B.part(d, [-1.0, 2.0, 0.5], (S) => qualle(S, 0xc8b0ff, 1.5));
  // fern: großes Riff mit Bogen und Leuchtturm-Ruine
  const f = B.isle(...SPOT.far, 6.0, S0.far, SIDE, { sx: 1.25, bob: 0.25 });
  for (const sx of [-1, 1]) { // Korallenbogen
    f.S.add('cyl', 0xd8508a, [sx * 2.6, 1.6, -0.5], [0.5, 3.2, 0.5]);
    f.S.add('sph', 0xe8689a, [sx * 2.6, 3.3, -0.5], [0.62, 0.5, 0.55]);
  }
  f.S.add('box', 0xd8508a, [0, 3.65, -0.5], [5.8, 0.55, 0.9]);
  f.S.glow('sph', 0xfff0fa, 1.8, [0, 4.3, -0.5], 0.4); // Perle über dem Bogen
  f.S.push([4.2, 0, -1.8]); // Leuchtturm-Ruine
  f.S.add('cyl', 0xe8e0d4, [0, 1.2, 0], [0.7, 2.4, 0.7]);
  f.S.add('cyl', 0xb83a4a, [0, 2.0, 0], [0.74, 0.6, 0.74]);
  f.S.add('cyl', 0x34609a, [0, 2.75, 0], [0.55, 0.3, 0.55]);
  f.S.glow('sph', 0x7ff2ff, 1.9, [0, 3.1, 0], 0.38);
  f.S.pop();
  kit.tree(f.S, -5.2, 0.2, 2.0, 1);
  kit.tree(f.S, 5.4, 0.6, 1.8, 0);
  kit.tree(f.S, -3.0, 1.5, 1.4, 2);
  muschel(f.S, -1.2, 1.8, 2.6);
  const q4 = B.part(f, [-4.2, 5.2, 0.5], (S) => qualle(S, PINK, 1.5));
  // vorn unten zwei kleine Brocken
  const g1 = B.isle(...SPOT.fl, 0.75, S0.nl, SIDE);
  muschel(g1.S, 0, 0, 0.6);
  const g2 = B.isle(...SPOT.fr, 0.7, S0.nr, SIDE);
  g2.S.glow('octa', 0x7ff2ff, 1.6, [0, 0.4, 0], [0.12, 0.34, 0.12]);
  void SAND;

  // Lichtbalken von der Wasseroberfläche (additiv, nur zwei Zeichenaufrufe)
  const beam = (px, py, w, h, rz, op) => {
    const m = new THREE.MeshBasicMaterial({ map: B.sh.ray, color: 0x7ff2e0, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    B.bag.push(m);
    B.fades.push({ m, o: op });
    const mesh = new THREE.Mesh(B.sh.plane, m);
    mesh.position.set(f.base.x + px, f.base.y + py, f.base.z + 2);
    mesh.scale.set(w, h, 1);
    mesh.rotation.z = rz;
    B.group.add(mesh);
    return mesh;
  };
  const beams = [beam(-9, 8, 7, 22, -0.28, 0.2), beam(10, 8, 9, 24, -0.22, 0.16)];

  // Luftblasen steigen auf
  const N = 52;
  const bs = [];
  for (let i = 0; i < N; i++) {
    const k = B.R();
    bs.push({ x: f.base.x - 22 + B.R() * 44, y0: f.base.y - 6 + B.R() * 6, z: f.base.z + (B.R() - 0.2) * 26, sp: 0.5 + B.R() * 0.7, ph: B.R() * 6, sw: 0.2 + B.R() * 0.4, k });
  }
  const bc = kit.hdrCol(0xcff8ff, 1.5);
  const bc2 = kit.hdrCol(0x7ff2ff, 1.5);
  B.motes(N, 0.4, (i, t, dt, pos, col, boost) => {
    const s = bs[i];
    const u = ((t * s.sp * 0.22 + s.ph) % 1 + 1) % 1;
    pos[i * 3] = s.x + Math.sin(t * 0.8 + s.ph) * s.sw * 2;
    pos[i * 3 + 1] = s.y0 + u * 30;
    pos[i * 3 + 2] = s.z;
    const f0 = Math.sin(u * Math.PI) * (0.7 + boost * 0.4);
    const c = s.k > 0.5 ? bc : bc2;
    col[i * 3] = c[0] * f0; col[i * 3 + 1] = c[1] * f0; col[i * 3 + 2] = c[2] * f0;
  });

  B.ticks.push((t, dt, env, boost) => {
    taNl.rotation.z = Math.sin(t * 0.9) * 0.1;
    [[q1, 0], [q2, 1.7], [q3, 3.1], [q4, 4.4]].forEach(([q, ph]) => {
      const p = Math.sin(t * 1.6 + ph);
      q.scale.set(1 + 0.08 * p, 1 - 0.12 * p, 1 + 0.08 * p);
    });
    beams.forEach((m, i) => { m.rotation.z = (i ? -0.22 : -0.28) + Math.sin(t * 0.15 + i * 2) * 0.03; });
  });
}

// ---------------------------------------------------------------------------------------------- Natur
function natur(kit) {
  const { plan, rohr, band, kugel, okta, v3, LAGE, dreh, prisma, brocken, fahneHaeng, haengeLicht, pilz } = kit;

  // Seetang: lange Bänder, die im Strom schwanken, mit Schwimmblasen
  const seetang = (B, F, o, gross) => {
    const R = B.R;
    const n = B.fern ? (gross ? 5 : 3) : gross ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const a = R() * TAU, d = 0.03 + R() * (gross ? 0.5 : 0.28);
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      const h = (gross ? 2.6 : 1.4) + R() * (gross ? 1.3 : 0.8), sw = 0.2 + R() * 0.28, az = R() * TAU;
      const cs = Math.cos(az), sn = Math.sin(az);
      const pts = [v3(x, 0, z), v3(x + cs * sw * 0.6, h * 0.35, z + sn * sw * 0.6), v3(x - cs * sw * 0.4, h * 0.7, z - sn * sw * 0.4), v3(x + cs * sw * 0.3, h, z + sn * sw * 0.3)];
      const ph = B.ph0 + i * 0.7;
      B.teil(band(pts, (t) => 0.2 * (1 - t * 0.7) * (0.78 + 0.22 * Math.sin(t * 9 + i)), { ringe: B.fern ? 4 : 7, seite: v3(Math.cos(az + 1.57), 0, Math.sin(az + 1.57)) }), { c: o.variante % 2 ? F.laub : F.weide, gy: [0, h], lage: LAGE.laub, wind: 1.2, phase: ph, himmel: 0.1, glow: [0, 0.18] });
      if (!B.fern && i % 2 === 0) B.teil(kugel(1), { p: [pts[3].x, pts[3].y + 0.04, pts[3].z], s: 0.055, c: 0xc8ffb0, glow: 1.0, wind: 1.2, phase: ph, himmel: 0 });
    }
  };
  plan('tiefsee-seetang', { art: 'baum', varianten: 2 }, (B, F, o) => seetang(B, F, o, false));
  plan('tiefsee-prachtseetang', { art: 'pracht', varianten: 1 }, (B, F, o) => seetang(B, F, o, true));

  // Fächerkoralle: flacher Fächer aus gabelnden Ästen, Spitzen leuchten
  const faecher = (B, F, o, gross) => {
    const R = B.R, k = gross ? 2.1 : 1;
    B.push(null, 1, [0, R() * TAU, 0]);
    const farbe = o.variante % 2 ? [0x7a2a2a, 0xe05a3a, 0xff9a5a, 0xffd09a] : F.laub2;
    const spitze = o.variante % 2 ? 0xffc08a : F.blumen[1];
    B.teil(rohr([v3(0, -0.05, 0), v3(0.02, 0.2 * k, 0)], [0.09 * k, 0.065 * k], 5, { ringe: 2 }), { c: farbe, gy: [0, 1.5 * k], lage: LAGE.rinde, wind: 0.3 });
    const n = B.fern ? 5 : gross ? 11 : 7;
    for (let i = 0; i < n; i++) {
      const th = -1.15 + (2.3 * i) / (n - 1) + (R() - 0.5) * 0.15;
      const L = (0.62 + 0.3 * Math.cos(th * 1.1)) * k * (0.85 + 0.3 * R());
      const s = Math.sin(th), c = Math.cos(th);
      const base = v3(0, 0.2 * k, 0), mid = v3(s * L * 0.5, 0.2 * k + c * L * 0.5, (R() - 0.5) * 0.06), end = v3(s * L, 0.2 * k + c * L, (R() - 0.5) * 0.08);
      B.teil(rohr([base, mid, end], [0.036 * k, 0.013 * k], 4, { ringe: 3 }), { c: farbe, gy: [0, 1.5 * k], lage: LAGE.rinde, wind: 0.5, phase: B.ph0 });
      if (!B.fern) {
        for (const sg of [-1, 1]) {
          const th2 = th + sg * 0.5, e2 = v3(mid.x + Math.sin(th2) * L * 0.4, mid.y + Math.cos(th2) * L * 0.4, mid.z);
          B.teil(rohr([mid, e2], [0.02 * k, 0.009 * k], 3, { ringe: 1 }), { c: farbe, gy: [0, 1.5 * k], lage: LAGE.rinde, wind: 0.6, phase: B.ph0 });
          B.teil(okta(), { p: [e2.x, e2.y, e2.z], s: 0.04 * k, c: spitze, glow: 1.3, wind: 0.6, phase: B.ph0, himmel: 0 });
        }
      }
      B.teil(okta(), { p: [end.x, end.y, end.z], s: 0.05 * k, c: spitze, glow: 1.5, wind: 0.5, phase: B.ph0, himmel: 0 });
    }
    B.pop();
  };
  plan('tiefsee-faecherkoralle', { art: 'baum', varianten: 2 }, (B, F, o) => faecher(B, F, o, false));
  plan('tiefsee-prachtkoralle', { art: 'pracht', varianten: 1 }, (B, F, o) => faecher(B, F, o, true));

  // Quallenpilz: Glockenschirm auf kurzem Stiel, Leuchtperlen am Rand, wehende Fäden
  const qualle = (B, F, o, gross) => {
    const R = B.R, k = gross ? 1.9 : 1;
    const v = (o.variante + (gross ? 1 : 0)) % F.hut.length;
    const h = (1.05 + R() * 0.35) * k, r = 0.5 * k;
    const m = pilz(B, F, { h, r, rs: 0.05 * k, form: 'glocke', hh: 1.1, hut: F.hut[v], tupfen: B.fern ? 0 : 5, perlen: B.fern ? 0 : 9, glut: 1.1, kragen: false, neig: [(R() - 0.5) * 0.3 * k, (R() - 0.5) * 0.3 * k], stiel: [0x1a3a7a, 0x4a8ad0, 0xa8e0ff], seg: B.fern ? 8 : 14 });
    const nF = B.fern ? 3 : gross ? 9 : 6;
    for (let i = 0; i < nF; i++) {
      const a = (i / nF) * TAU + R() * 0.4;
      fahneHaeng(B, v3(m.top.x + Math.cos(a) * r * 0.88, m.top.y - 0.11 * r, m.top.z + Math.sin(a) * r * 0.88), (0.5 + R() * 0.55) * k, [F.hut[v][1], F.hut[v][2]], { lage: LAGE.pilz, glow: 0.6, breite: 0.07 * k });
    }
    if (gross) for (let i = 0; i < 6; i++) haengeLicht(B, v3(m.top.x + Math.cos(i * 1.2) * r * 0.7, m.top.y - 0.05, m.top.z + Math.sin(i * 1.2) * r * 0.7), 0.4 + (i % 3) * 0.2, F.hut[(v + i) % 4][2], { wind: 0.8, k: 1.4 });
  };
  plan('tiefsee-qualle', { art: 'baum', varianten: 4 }, (B, F, o) => qualle(B, F, o, false));
  plan('tiefsee-prachtqualle', { art: 'pracht', varianten: 1 }, (B, F, o) => qualle(B, F, o, true));

  // Anemone: Kranz aus leuchtenden Tentakeln
  plan('tiefsee-anemone', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
    const R = B.R, n = B.fern ? 6 : 12;
    B.teil(dreh([[0.15, 0], [0.13, 0.08], [0, 0.1]], 8), { c: F.laub2[0], lage: LAGE.laub, himmel: 0.1 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + R() * 0.2, cs = Math.cos(a), sn = Math.sin(a), h = 0.24 + (i % 3) * 0.05;
      B.teil(rohr([v3(cs * 0.05, 0.02, sn * 0.05), v3(cs * 0.14, h * 0.6, sn * 0.14), v3(cs * 0.22, h, sn * 0.22)], [0.024, 0.009], 4, { ringe: 3 }), { c: o.variante % 2 ? [F.laub[1], F.laub[2], F.laub[3]] : [F.laub2[1], F.laub2[2], F.laub2[3]], wind: 0.9, phase: B.ph0 + a, gy: [0, 0.3] });
      B.teil(okta(), { p: [cs * 0.22, h + 0.01, sn * 0.22], s: 0.03, c: F.blumen[i % F.blumen.length], glow: 1.6, wind: 0.9, phase: B.ph0 + a, himmel: 0 });
    }
  });

  // Muschelfels: aufrechter Rippenfächer auf Felsbrocken
  plan('tiefsee-muschel', { art: 'fels', schatten: false, varianten: 2 }, (B, F, o) => {
    B.teil(brocken(o.variante), { p: [0, -0.02, 0], s: [0.34, 0.14, 0.28], c: F.fels, lage: LAGE.stein });
    for (let i = 0; i < 7; i++) {
      const a = -1.05 + (i / 6) * 2.1;
      B.teil(prisma(4, 0.5, 0.2), { p: [Math.sin(a) * 0.22, 0.08, 0], r: [0, 0, -a], s: [0.07, 0.42 - Math.abs(a) * 0.08, 0.05], c: i % 2 ? [0xd89ab8, 0xf8d8e8] : [0xe8b8d0, 0xfff0f6], lage: LAGE.glatt, himmel: 0.1 });
    }
    B.teil(okta(), { p: [0, 0.14, 0.05], s: 0.04, c: 0xfff0fa, glow: 1.6, himmel: 0 });
  });
}

const arten = {
  baeume: [['tiefsee-seetang', 4], ['tiefsee-faecherkoralle', 3], ['tiefsee-qualle', 3]],
  pracht: ['tiefsee-prachtkoralle', 'tiefsee-prachtqualle', 'tiefsee-prachtseetang'],
  pflanzen: [['tiefsee-anemone', 4], ['gras', 5], ['hochgras', 2], ['leuchtblume', 2.5], ['blumen', 1.5], ['busch', 1.5]],
  wasser: [],
  felsen: [['tiefsee-muschel', 2.5], ['fels', 3], ['kristall', 1.5], ['kiesel', 2], ['felsgruppe', 1]],
};

// ---------------------------------------------------------------------------------------------- Ferne
// Meeresgrund im Dunkel: Kämme, ein Wal, ein Wrack, Tangwälder, Leuchtplankton, Lichtbalken von oben.
function ferne(N, A, kit) {
  const { C, rng, kreis, dreh: drehen } = kit;
  const r = rng(61);
  N.kamm(185, (x) => 470 - 26 * Math.sin(x / 230 + 0.5) - 10 * Math.sin(x / 61), { oben: C(0x16508a), unten: C(0x0e3a72), dunst: 0.84, a: 0.9, tief: 320 });
  // Wal im Blau (nur Umriss)
  const wal = (cx, cy, s, d, hell) => {
    const koerper = kreis(cx, cy, 250 * s, 66 * s, 24);
    N.eck(d, koerper, { oben: hell, unten: C(0x0c3a74), dunst: 0.88, a: 0.85 });
    N.eck(d, drehen([[cx - 230 * s, cy - 6 * s], [cx - 340 * s, cy - 90 * s], [cx - 320 * s, cy - 8 * s], [cx - 350 * s, cy + 66 * s]], cx, cy, 0), { oben: hell, unten: C(0x0c3a74), dunst: 0.88, a: 0.85 });
    N.eck(d, [[cx + 40 * s, cy + 40 * s], [cx + 20 * s, cy + 110 * s], [cx + 110 * s, cy + 56 * s]], { oben: hell, dunst: 0.88, a: 0.85 });
  };
  wal(760, 300, 0.9, 178, C(0x1a5a9a));
  // Tangwald, Wrack und Korallentürme im mittleren Kamm
  N.kamm(140, (x) => 590 - 24 * Math.sin(x / 170 + 2), { oben: C(0x0e4a78), unten: C(0x0a3a68), dunst: 0.66, a: 0.92, tief: 300 });
  for (const x of [-240, 60, 380, 700, 1010, 1310]) {
    const h = 200 + r() * 200, w = 22 + r() * 14, base = 600;
    const pts = [[x - w, base]];
    for (let i = 1; i <= 6; i++) pts.push([x - w * (1 - i / 7) + Math.sin(i * 1.3 + x) * 22, base - (h * i) / 6]);
    for (let i = 6; i >= 1; i--) pts.push([x + w * (1 - i / 7) + Math.sin(i * 1.3 + x) * 22, base - (h * i) / 6]);
    pts.push([x + w, base]);
    N.eck(137, pts, { oben: C(0x0f6a68), unten: C(0x0a4a5a), dunst: 0.62, fuss: 0.12 });
  }
  // Wrack: schiefer Rumpf mit Mast
  N.eck(136, [[430, 650], [470, 560], [660, 540], [720, 580], [700, 640]], { oben: C(0x16385a), unten: C(0x0e2a48), dunst: 0.6 });
  N.eck(136, [[560, 548], [572, 548], [586, 380], [574, 380]], { oben: C(0x16385a), dunst: 0.6 });
  // vorderer Kamm mit leuchtenden Korallenfeldern
  const h = (x) => 700 - 18 * Math.sin(x / 130 + 1) - 8 * Math.sin(x / 41);
  N.kamm(104, h, { oben: C(0x0a3a60), unten: C(0x0a3058), dunst: 0.46, a: 0.95, tief: 300 });
  for (let i = 0; i < 24; i++) {
    const x = -300 + r() * 1700;
    A.tupfer(103, x, h(x) - 6, 7 + r() * 7, 7 + r() * 7, C(r() < 0.5 ? 0xff5cb8 : 0x1fd1b8).multiplyScalar(0.8), { a: 0.55, glow: 1, ph: r(), nacht: 0.2 });
  }
  // Lichtbalken von der Wasseroberfläche
  for (const [x, w0, w1, len, a, ph] of [[120, 26, 200, 1500, 0.07, 0], [520, 22, 170, 1400, 0.055, 2], [900, 30, 220, 1550, 0.06, 4]]) {
    const q = drehen([[x - w0, -260], [x + w0, -260], [x + w1, -260 + len], [x - w1, -260 + len]], x, -260, -0.18);
    A.viereck(96, q, C(0x7ff2e0).multiplyScalar(0.8), { kind: 4, a, glow: 1, tag: 1, nacht: 0.35, ph });
  }
  // Leuchtplankton treibt nach oben
  for (let i = 0; i < 30; i++) A.tupfer(120, -300 + r() * 1700, 380 + r() * 380, 5, 5, C(r() < 0.5 ? 0x9ffff0 : 0xff9ad8).multiplyScalar(0.7), { a: 0.5, glow: 1, mx: (r() - 0.5) * 90, my: -150 - r() * 150, tempo: 0.03 + r() * 0.03, ph: r(), nacht: 0.4 });
}

const effekte = { kristall: 0xff7ad0, fels: 0x2a4a7a, staub: 0x9fe8f0, gischt: 0xcff8ff, falter: [0, [0xffffff]], vogel: [0, 0x102040], licht: [10, 0x9ffff0] };

// ---------------------------------------------------------------------------------------------- Weltkarte
const karte = {
  look: { tile: [0x12507a, 0x1a6a8e], glow: 0x1fd1b8, css: '#5ff0d8' },
  features: [
    // Fächerkoralle
    [['cone', 1, 0xff5cb8, 1.2, -0.15, 0.3, 0, 0.07, 0.6, 0.07], ['cone', 1, 0xff5cb8, 1.2, 0.05, 0.3, 0, 0.07, 0.6, 0.07], ['cone', 1, 0xff9ad0, 1.2, 0.25, 0.26, 0, 0.06, 0.5, 0.06], ['sph', 0, 0xc83a82, 1, 0, 0.05, 0, 0.2, 0.1, 0.12]],
    // Qualle
    [['half', 1, 0xff7ac8, 1.5, 0, 0.42, 0, 0.26, 0.2, 0.26], ['cyl', 1, 0xff9ad0, 1.2, -0.1, 0.24, 0, 0.02, 0.32, 0.02], ['cyl', 1, 0xff9ad0, 1.2, 0.1, 0.24, 0.05, 0.02, 0.32, 0.02]],
    // Seetang
    [['cone', 0, 0x1f9a6a, 1, -0.2, 0.28, 0, 0.06, 0.56, 0.06], ['cone', 0, 0x0d7a78, 1, 0.02, 0.35, 0.1, 0.07, 0.7, 0.07], ['cone', 0, 0x1f9a6a, 1, 0.25, 0.25, -0.1, 0.06, 0.5, 0.06]],
    // Muschel und Perle
    [['half', 0, 0xf4cfe0, 1, 0, 0, 0, 0.34, 0.2, 0.28], ['sph', 1, 0xfff0fa, 1.6, 0, 0.1, 0.06, 0.07, 0.07, 0.07]],
    [],
  ],
  wahrzeichen: {
    // Der Leuchtturm steht schon fest in worldmap.js (LANDMARKS gewinnt vor optik.karte); dieses Modell greift nur, wenn das einmal wegfällt.
    Leuchtturm(g, kit) {
      const { GEO, mat, glow, add, PAL } = kit;
      add(g, GEO.cyl, mat(0xe8e0d4), [0, 0.3, 0], [0.28, 0.6, 0.28]);
      add(g, GEO.cyl, mat(0xb83a4a), [0, 0.7, 0], [0.24, 0.3, 0.24]);
      add(g, GEO.cyl, mat(0xe8e0d4), [0, 0.98, 0], [0.2, 0.28, 0.2]);
      const lamp = add(g, GEO.sph, glow(0x7ff2ff, 2.4), [0, 1.24, 0], 0.16);
      lamp.castShadow = false;
      add(g, GEO.cone, mat(PAL.red), [0, 1.48, 0], [0.24, 0.24, 0.24]);
      g.userData.tick = (t) => lamp.scale.setScalar(0.16 + Math.sin(t * 3) * 0.025);
    },
  },
};

// ---------------------------------------------------------------------------------------------- Bosse
const bosse = [
  // 24 Admiral Quietsch: Gummiente als Badewannenkreuzer mit Admiralshut und Luftkissen-Ring
  (rig, K) => {
    const { GEO, add, group, lerp } = K;
    const { body, M } = rig;
    const yel = M(0xffd428, { roughness: 0.25 });
    const yelD = M(0xe8a818, { roughness: 0.35 });
    const org = M(0xff8a1e, { roughness: 0.35 });
    const navy = M(0x1d2f7a, { roughness: 0.45 });
    const cap = M(0xf4f6ff, { roughness: 0.5 });
    const gold = rig.metalM(0xffcf3a, 0.15);
    const pink = M(0xff5c8a, { roughness: 0.3 });
    const white = M(0xfff6f0, { roughness: 0.3 });
    const star = rig.glowM(0xffcf3a, 0.8);

    // Luftkissen-Hülle: dicker Schwimmring um den Bauch (Schild)
    const ring = group(body, [0, 0.62, 0]);
    add(ring, GEO.torus, pink, [0, 0, 0], [1.28, 1.28, 2.7], [HPI, 0, 0]);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      add(ring, GEO.sph, white, [Math.cos(a) * 1.28, 0, Math.sin(a) * 1.28], [0.2, 0.2, 0.3], [0, -a, 0]);
    }
    // Ente
    add(body, GEO.sph, yel, [0, 1.15, 0], [1.0, 0.92, 1.1]);
    add(body, GEO.sph, yelD, [0, 1.1, -1.0], [0.4, 0.3, 0.4]);
    add(body, GEO.cone, yel, [0, 1.35, -1.15], [0.28, 0.5, 0.2], [-1.2, 0, 0]);
    for (const s of [-1, 1]) add(body, GEO.sph, yelD, [s * 0.96, 1.15, -0.1], [0.2, 0.42, 0.6], [0, 0, s * 0.3]);
    const head = group(body, [0, 2.05, 0.4]);
    add(head, GEO.sph, yel, [0, 0, 0], 0.66);
    const beakUp = group(head, [0, -0.06, 0.55]);
    add(beakUp, GEO.sph, org, [0, 0.04, 0.2], [0.44, 0.13, 0.34]);
    const beakLo = group(head, [0, -0.2, 0.52]);
    add(beakLo, GEO.sph, org, [0, 0, 0.18], [0.38, 0.09, 0.28]);
    for (const s of [-1, 1]) rig.eye(head, [s * 0.28, 0.14, 0.5], 0.16, 0x1d1d60);
    // Admiralshut
    add(head, GEO.cyl, navy, [0, 0.62, -0.02], [0.66, 0.34, 0.66]);
    add(head, GEO.cyl, cap, [0, 0.82, -0.02], [0.7, 0.05, 0.7]);
    add(head, GEO.cyl, gold, [0, 0.5, -0.02], [0.68, 0.06, 0.68]);
    add(head, GEO.box, navy, [0, 0.46, 0.62], [0.62, 0.05, 0.36]);
    add(head, GEO.octa, star, [0, 0.64, 0.7], [0.1, 0.13, 0.05]);
    // Schulterstücke und Orden
    for (const s of [-1, 1]) {
      add(body, GEO.sph, gold, [s * 0.74, 1.72, 0.1], [0.24, 0.12, 0.24]);
      for (let i = 0; i < 4; i++) add(body, GEO.cone, gold, [s * 0.74 + (i - 1.5) * 0.09, 1.55, 0.12], [0.03, 0.18, 0.03], [Math.PI, 0, 0]);
    }
    add(body, GEO.octa, star, [0.4, 1.42, 1.0], [0.1, 0.13, 0.04]);
    rig.plaster(head, [-0.35, 0.4, 0.5], [-0.5, 0.6, 0.6], 0.4, 0.3, 0.5, true);
    rig.crack(body, [0.25, 1.0, 1.04], [0.3, 0.1, 1], 0.2, 0.5, 0.4);
    rig.addStars(body, [0, 3.3, 0.4], 0.5);
    rig.custom = (s) => {
      const sq = Math.sin(s.ph * 4.4);
      rig.sy = 1 + 0.035 * sq;
      rig.lift = Math.abs(Math.sin(s.ph * 2.2)) * (0.06 + 0.08 * s.rageK);
      const q = Math.max(0, Math.sin(s.ph * 6));
      beakUp.rotation.x = -0.16 * q;
      beakLo.rotation.x = 0.16 * q;
      head.rotation.z = Math.sin(s.ph * 1.1) * 0.06;
      ring.scale.setScalar(1 + 0.03 * sq + 0.1 * s.shield);
      ring.rotation.y = s.ph * 0.2;
    };
  },

  // 25 Wabbel-Wanda: Qualle mit wabbelndem Schirm, langen Fäden und Leuchtpunkten (Nesselschlag nur gemeinsam)
  (rig, K) => {
    const { GEO, add, group, hose, rng } = K;
    const { body, M } = rig;
    const rnd = rng(2525);
    const bellM = M(0xff7ac8, { roughness: 0.15, transparent: true, opacity: 0.86 });
    const rimM = M(0xffb0e0, { roughness: 0.3 });
    const tent = M(0xff9ad0, { roughness: 0.3, transparent: true, opacity: 0.9 });
    const arm = M(0xffd0ec, { roughness: 0.35 });
    const dot = rig.glowM(0xfff0a0, 1.2);
    const organ = rig.glowM(0xff4fa8, 0.9);
    const ink = M(0x2a1040, { roughness: 0.4 });
    const bell = group(body, [0, 2.0, 0]);
    add(bell, GEO.half, bellM, [0, 0, 0], [1.3, 1.0, 1.3]);
    add(bell, GEO.torus, rimM, [0, -0.02, 0], [1.28, 1.28, 2.2], [HPI, 0, 0]);
    for (let i = 0; i < 4; i++) add(bell, GEO.sph, organ, [Math.cos(i * 1.7) * 0.4, 0.3 + (i % 2) * 0.15, Math.sin(i * 1.7) * 0.4], 0.14);
    for (let i = 0; i < 9; i++) { // Leuchtpunkte auf dem Schirm
      const th = i * 2.4, ph = 0.35 + (i % 3) * 0.3;
      add(bell, GEO.sph, dot, [1.3 * Math.sin(ph) * Math.sin(th), Math.cos(ph) * 1.0, 1.3 * Math.sin(ph) * Math.cos(th)], 0.07);
    }
    for (const s of [-1, 1]) rig.eye(bell, [s * 0.42, 0.34, 1.0], 0.23, 0x8a2ab0);
    hose(bell, ink, [[-0.2, 0.0, 1.22], [0, -0.07, 1.25], [0.2, 0.0, 1.22]], 0.03, 8);
    for (const s of [-1, 1]) add(bell, GEO.sph, M(0xff4f9a, { roughness: 0.5 }), [s * 0.72, 0.08, 0.98], [0.15, 0.09, 0.05]);
    // lange Fäden (Nesselfäden) und Mundarme
    const tents = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.15;
      const g = group(bell, [Math.cos(a) * 1.15, -0.04, Math.sin(a) * 1.15]);
      const L = 1.55 + rnd() * 0.4;
      hose(g, tent, [[0, 0, 0], [0.06, -L * 0.33, 0.04], [-0.06, -L * 0.66, -0.03], [0.04, -L, 0.02]], 0.04, 12);
      add(g, GEO.sph, dot, [0.04, -L, 0.02], 0.05);
      tents.push({ g, a, ph: rnd() * 6 });
    }
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      const g = group(bell, [Math.cos(a) * 0.3, -0.05, Math.sin(a) * 0.3]);
      hose(g, arm, [[0, 0, 0], [0.1, -0.5, 0], [-0.1, -1.0, 0.05]], 0.09, 10);
      tents.push({ g, a, ph: i, arm: true });
    }
    rig.plaster(bell, [-0.5, 0.75, 0.7], [-0.5, 0.8, 0.7], 0.4, 0.34, 0.5, true);
    rig.crack(bell, [0.6, 0.5, 1.0], [0.5, 0.3, 1], 0.2, 0.45, 0.35);
    rig.addStars(bell, [0, 1.5, 0], 0.55);
    rig.custom = (s) => {
      const p = Math.sin(s.ph * 2.2);
      bell.scale.set(1 + 0.08 * p, 1 - 0.13 * p, 1 + 0.08 * p);
      rig.lift = 0.12 + 0.1 * p + 0.04 * s.rageK;
      for (const t of tents) {
        t.g.rotation.z = Math.sin(s.ph * 1.6 + t.ph) * 0.2 * (t.arm ? 0.6 : 1) + p * 0.1 * Math.cos(t.a);
        t.g.rotation.x = Math.cos(s.ph * 1.3 + t.ph * 1.7) * 0.18;
      }
    };
  },

  // 26 Tropf-Tom: undichter Wasserhahn mit Tropfen-Augen und Rohrschwanz
  (rig, K) => {
    const { GEO, add, group, hose, fract } = K;
    const { body, M } = rig;
    const chrome = rig.metalM(0xd4dae2);
    const chromeD = rig.metalM(0x8d97a6);
    const brass = rig.metalM(0xe0a83a, 0.05);
    const red = M(0xe0352b, { roughness: 0.35 });
    const water = rig.fx(0x5cb8ee, 0.75, 0.5);
    const waterG = rig.glowM(0xb4e0fa, 0.7);
    const rust = M(0xa86a3a, { roughness: 0.8 });
    // Flansch und Standrohr
    add(body, GEO.cyl, chromeD, [0, 0.14, 0], [0.8, 0.28, 0.8]);
    add(body, GEO.cyl, chrome, [0, 1.0, 0], [0.5, 1.5, 0.5]);
    add(body, GEO.torus, brass, [0, 0.3, 0], [0.52, 0.52, 1.3], [HPI, 0, 0]);
    add(body, GEO.torus, brass, [0, 1.62, 0], [0.52, 0.52, 1.3], [HPI, 0, 0]);
    add(body, GEO.sph, chrome, [0, 1.8, 0], [0.58, 0.5, 0.58]);
    for (const [x, y, z, s] of [[0.3, 0.55, 0.38, 0.1], [-0.28, 1.2, 0.4, 0.08]]) add(body, GEO.sph, rust, [x, y, z], [s * 1.4, s, s * 0.6]);
    // Auslauf nach vorn, die Düse zeigt nach unten
    hose(body, chrome, [[0, 1.9, 0], [0, 2.25, 0.5], [0, 2.1, 1.0], [0, 1.78, 1.2]], 0.28, 14);
    add(body, GEO.cyl, chromeD, [0, 1.62, 1.2], [0.24, 0.3, 0.24]);
    add(body, GEO.cyl, chrome, [0, 1.45, 1.2], [0.32, 0.12, 0.32]);
    // Ventilrad oben
    const wheel = group(body, [0, 2.25, -0.1]);
    add(wheel, GEO.cyl, chromeD, [0, 0.1, 0], [0.09, 0.3, 0.09]);
    add(wheel, GEO.torus, red, [0, 0.28, 0], [0.4, 0.4, 1.2], [HPI, 0, 0]);
    for (let i = 0; i < 3; i++) add(wheel, GEO.box, red, [0, 0.28, 0], [0.76, 0.05, 0.07], [0, (i * Math.PI) / 3, 0]);
    // Tropfen-Augen auf dem Standrohr
    for (const s of [-1, 1]) {
      rig.eye(body, [s * 0.2, 1.3, 0.46], 0.2, 0x3a8ad8);
      add(body, GEO.sph, waterG, [s * 0.2, 1.65, 0.38], [0.07, 0.11, 0.06]);
    }
    hose(body, M(0x1c1a22), [[-0.16, 0.96, 0.48], [0, 0.9, 0.5], [0.16, 0.96, 0.48]], 0.03, 8);
    // Rohrschwanz hinten
    hose(body, chromeD, [[0, 0.5, -0.4], [0, 0.35, -1.0], [0.3, 0.3, -1.6], [0.8, 0.5, -1.9]], 0.2, 16);
    add(body, GEO.cyl, brass, [0.75, 0.52, -1.88], [0.3, 0.14, 0.3], [HPI, 0, 0.5]);
    // Tropfen und Pfütze
    const puddle = add(body, GEO.cyl, water.m, [0, 0.015, 1.2], [0.5, 0.02, 0.5]);
    puddle.castShadow = false;
    const stream = add(body, GEO.cyl, water.m, [0, 0.8, 1.2], [0.08, 1.4, 0.08]);
    stream.castShadow = false;
    const drops = [0, 1, 2].map((i) => ({ m: add(body, GEO.sph, waterG, [0, 1.3, 1.2], [0.1, 0.16, 0.1]), off: i / 3 }));
    drops.forEach((d) => (d.m.castShadow = false));
    rig.hurtAt(0.6, add(body, GEO.cyl, water.m, [0.5, 0.9, 0.3], [0.04, 0.5, 0.04]));
    rig.plaster(body, [-0.3, 1.0, 0.45], [-0.5, 0.2, 1], 0.5, 0.3, 0.5, true);
    rig.addStars(body, [0, 2.95, 0], 0.45);
    rig.custom = (s) => {
      const leak = 0.45 + 0.55 * s.rageK; // am Anfang tropft es, hinten raus schießt es
      drops.forEach((d) => {
        const u = fract(s.ph * (0.5 + 0.7 * s.rageK) + d.off);
        d.m.visible = s.rageK < 0.5;
        d.m.position.set(0, 1.3 - u * u * 1.28, 1.2);
        d.m.scale.set(0.1, 0.16 * (0.6 + u), 0.1);
      });
      stream.visible = s.rageK > 0.5;
      stream.scale.set(0.08 + 0.03 * Math.sin(s.t * 30), 1.4, 0.08);
      water.op = 0.75;
      puddle.scale.set(0.5 + 0.9 * leak + 0.05 * Math.sin(s.ph * 3), 0.02, 0.5 + 0.9 * leak);
      wheel.rotation.y = s.ph * (0.4 + 2.5 * s.rageK);
      rig.sy = 1 + 0.02 * Math.sin(s.ph * 3);
    };
  },

  // 27 Lampenfieber (Endboss): Anglerfisch, die Köderlampe ist der Schwachpunkt
  (rig, K) => {
    const { GEO, add, group, hose, spike, rng } = K;
    const { body, M } = rig;
    const rnd = rng(2727);
    const skin = M(0x23357a, { roughness: 0.4 });
    const skinL = M(0x3a56b0, { roughness: 0.45 });
    const belly = M(0x6a86d0, { roughness: 0.5 });
    const fin = M(0x7a3ab0, { roughness: 0.5 });
    const mouthM = M(0x4a0a2a, { roughness: 0.7 });
    const tooth = M(0xfff6e0, { roughness: 0.2 });
    const stalk = M(0x1a2660, { roughness: 0.5 });
    const bulb = rig.weakM(0xbff8ff, 0.8);
    const aura = rig.fx(0x7ff2ff, 0.3, 1.2);
    const halo = rig.fx(0xfff0a0, 0.0, 1.5);
    add(body, GEO.sph, skin, [0, 1.35, -0.1], [1.1, 1.05, 1.2]);
    add(body, GEO.sph, belly, [0, 0.95, 0.5], [0.8, 0.5, 0.7]);
    for (let i = 0; i < 6; i++) add(body, GEO.sph, skinL, [(i % 3 - 1) * 0.55, 1.9 + (i % 2) * 0.05, -0.1 - Math.floor(i / 3) * 0.5], [0.2, 0.1, 0.2]);
    // Maul: offener Unterkiefer und Oberkiefer mit Zähnen
    const jaw = group(body, [0, 0.9, 0.35]);
    add(jaw, GEO.half, skin, [0, 0.0, 0.3], [0.85, 0.4, 0.8], [Math.PI, 0, 0]);
    add(jaw, GEO.cyl, mouthM, [0, 0.0, 0.3], [0.8, 0.03, 0.75]);
    const N = 9;
    for (let i = 0; i < N; i++) {
      const a = -1.2 + (2.4 * i) / (N - 1), h = 0.22 + 0.14 * rnd();
      spike(jaw, tooth, [Math.sin(a) * 0.74, h / 2, 0.3 + Math.cos(a) * 0.7], [0, 1, 0], 0.06, h);
    }
    add(body, GEO.cyl, mouthM, [0, 1.22, 0.9], [0.7, 0.05, 0.4], [0.35, 0, 0]);
    for (let i = 0; i < N; i++) {
      const a = -1.2 + (2.4 * i) / (N - 1), h = 0.2 + 0.12 * rnd();
      spike(body, tooth, [Math.sin(a) * 0.82, 1.18 - h / 2, 0.55 + Math.cos(a) * 0.58], [0, -1, 0.2], 0.055, h);
    }
    for (const s of [-1, 1]) rig.eye(body, [s * 0.5, 1.82, 0.78], 0.24, 0xffcf3a);
    // Flossen und Schwanz
    for (const s of [-1, 1]) add(body, GEO.cone, fin, [s * 1.15, 1.0, 0.0], [0.3, 0.9, 0.12], [0, 0, -s * 1.35]);
    add(body, GEO.cone, fin, [0, 1.5, -1.5], [0.12, 1.2, 0.7], [-1.1, 0, 0]);
    add(body, GEO.cone, fin, [0, 1.5, -1.5], [0.12, 1.2, 0.7], [-2.1, 0, 0]);
    // Köder-Angel: Stiel über den Kopf nach vorn, Lampe am Ende
    hose(body, stalk, [[0, 2.2, 0.0], [0, 3.1, 0.2], [0, 3.2, 0.9], [0, 2.75, 1.45]], 0.05, 16);
    const lamp = group(body, [0, 2.6, 1.5]);
    add(lamp, GEO.sph, bulb, [0, 0, 0], 0.22);
    add(lamp, GEO.sph, aura.m, [0, 0, 0], 0.42).castShadow = false;
    const hl = add(lamp, GEO.sph, halo.m, [0, 0, 0], 0.7);
    hl.castShadow = false;
    rig.weakSpot(body, [0, 2.6, 1.7], [0, 0, 1], 0.4);
    rig.lightGain = 0.7;
    rig.plaster(body, [-0.7, 1.55, 0.7], [-0.7, 0.3, 0.7], 0.4, 0.34, 0.5, true);
    rig.crack(body, [0.5, 1.2, 1.0], [0.5, 0.2, 1], 0.3, 0.5, 0.35);
    rig.addStars(body, [0, 3.7, 0.2], 0.55);
    rig.custom = (s) => {
      const flick = 0.5 + 0.5 * Math.sin(s.ph * 7) * Math.sin(s.ph * 2.3 + 1);
      aura.op = (0.14 + 0.2 * flick) * (1 - s.weakK) + 0.4 * s.weakK;
      halo.op = 0.28 * s.weakK * (0.7 + 0.3 * s.pulse);
      lamp.position.set(Math.sin(s.ph * 1.3) * 0.12, 2.6 + Math.sin(s.ph * 2) * 0.1, 1.5);
      lamp.scale.setScalar(1 + 0.35 * s.weakK);
      jaw.rotation.x = 0.1 * Math.sin(s.ph * 1.6) + 0.18 * s.rageK * Math.abs(Math.sin(s.t * 9));
      rig.sy = 1 + 0.02 * Math.sin(s.ph * 2.5);
      rig.lift = 0.05 + 0.05 * Math.sin(s.ph * 1.4);
    };
  },
];

// ---------------------------------------------------------------------------------------------- Beute
// Vier Sets: Waffe, Helm, Rüstung, Talisman. Farbe null = Seltenheitsfarbe (t = Zierde, g = leuchtet ab episch, x = nur legendär).
const beute = [
  // Admiral Quietsch: Quietscheente, Schwimmring, Admiralsmütze
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W, WOOD } = k;
    const YEL = 0xffd428, ORG = 0xff8a1e, NAVY = 0x1d2f7a;
    return {
      nick: ['Quietsch-Entenspeer', 'Admiralshut', 'Schwimmring-Weste', 'Mini-Ente'],
      waffe: W([p(GEO.cyl, WOOD, [0, 0.4, 0], [0.035, 0.8, 0.035]), p(GEO.sph, YEL, [0, 0.88, 0], [0.18, 0.15, 0.2]), p(GEO.sph, YEL, [0, 1.04, 0.07], 0.1), p(GEO.sph, ORG, [0, 1.02, 0.17], [0.06, 0.03, 0.07]), p(GEO.cone, ORG, [0.03, 0.0, 0], [0.04, 0.2, 0.04], [Math.PI, 0, 0]), p(GEO.torus, null, [0, 0.56, 0], [0.09, 0.09, 0.6], FLAT, 't'), p(GEO.sph, null, [0, 0.88, 0.12], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.2, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x')], 0.85),
      helm: ({ cap: c }) => ({ parts: [dome(NAVY, c), p(GEO.cyl, 0xf4f6ff, [0, topOf(c) * 0.92, 0], [1.1, 0.1, 1.1]), p(GEO.torus, null, [0, 0.06, 0], [K, K, 0.8], FLAT, 't'), p(GEO.box, NAVY, [0, 0.0, K], [0.9, 0.06, 0.5]), p(GEO.octa, null, [0, topOf(c) * 0.45, K + 0.04], [0.14, 0.18, 0.06], [0, 0, 0], 'g')], lift: 0.05, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), YEL), p(GEO.torus, 0xff5c8a, [0, h * 0.45, 0], [1.08 + (t - 1) * 0.45, 1.08 + (t - 1) * 0.45, 2.4], FLAT), ...around(8, (a) => p(GEO.sph, 0xfff6f0, [Math.sin(a) * (1.1 + (t - 1) * 0.45), h * 0.45, Math.cos(a) * (1.1 + (t - 1) * 0.45)], [0.14, 0.12, 0.2], [0, a, 0])), p(GEO.octa, null, [0.3, h * 0.78, (1 + t) * 0.52], [0.08, 0.1, 0.04], [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.sph, YEL, [0, -0.02, 0], [0.3, 0.26, 0.3]), p(GEO.sph, YEL, [0, 0.22, 0.06], 0.17), p(GEO.sph, ORG, [0, 0.2, 0.2], [0.1, 0.05, 0.1]), p(GEO.torus, 0xff5c8a, [0, -0.12, 0], [0.3, 0.3, 0.5], [HP, 0, 0], 't'), p(GEO.sph, null, [0.08, 0.26, 0.16], 0.04, [0, 0, 0], 'g')],
    };
  },
  // Wabbel-Wanda: Qualle
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W, WOOD } = k;
    const PINK = 0xff7ac8, PINK_L = 0xffb0e0, CYAN = 0x7ff2ff;
    return {
      nick: ['Nesselwedel', 'Glibber-Hut', 'Fransen-Panzer', 'Mini-Qualle'],
      waffe: W([p(GEO.cyl, WOOD, [0, 0.35, 0], [0.035, 0.7, 0.035]), p(GEO.half, PINK, [0, 0.74, 0], [0.22, 0.17, 0.22]), ...around(5, (a) => p(GEO.cyl, PINK_L, [Math.sin(a) * 0.14, 0.56, Math.cos(a) * 0.14], [0.012, 0.3, 0.012])), p(GEO.torus, null, [0, 0.6, 0], [0.12, 0.12, 0.5], FLAT, 't'), p(GEO.sph, null, [0, 0.82, 0.1], 0.04, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.04, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x')], 0.8),
      helm: ({ cap: c }) => ({ parts: [dome(PINK, c), ...around(8, (a) => p(GEO.cyl, PINK_L, [Math.sin(a) * K * 0.98, -0.2, Math.cos(a) * K * 0.98], [0.03, 0.5, 0.03])), p(GEO.torus, null, [0, 0.03, 0], [K, K, 0.8], FLAT, 't'), ...around(5, (a, i) => p(GEO.sph, CYAN, [Math.sin(a) * K * 0.7, topOf(c) * 0.7, Math.cos(a) * K * 0.7], 0.07, [0, 0, 0], 'g'), 0.4)], lift: 0.02, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), PINK), ...around(12, (a) => p(GEO.cone, PINK_L, [Math.sin(a) * 1.08, -0.08, Math.cos(a) * 1.08], [0.07, 0.45, 0.07], [Math.PI, 0, 0])), ...around(6, (a, i) => p(GEO.sph, CYAN, [Math.sin(a) * (1.1 + (t - 1) * 0.5), h * (0.3 + 0.12 * (i % 3)), Math.cos(a) * (1.1 + (t - 1) * 0.5)], 0.05, [0, 0, 0], 'g')), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't')] }),
      talisman: () => [p(GEO.half, PINK, [0, 0.05, 0], [0.3, 0.26, 0.3]), ...[-0.14, 0, 0.14].map((x) => p(GEO.cyl, PINK_L, [x, -0.18, 0], [0.018, 0.34, 0.018])), p(GEO.sph, null, [0, 0.12, 0.2], 0.05, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 0.4, 0], [0.04, 0.06, 0.04], [0, 0, 0], 't')],
    };
  },
  // Tropf-Tom: Wasserhahn und Rohre
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W, WOOD, STEEL, STEEL_D } = k;
    const WATER = 0x5cb8ee, BRASS = 0xe0a83a, REDV = 0xe0352b;
    return {
      nick: ['Rohrzange', 'Hahn-Helm', 'Rohrpanzer', 'Wassertropfen'],
      waffe: W([p(GEO.cyl, REDV, [0, 0.3, 0], [0.05, 0.6, 0.05]), p(GEO.cyl, STEEL, [0, 0.74, 0], [0.04, 0.3, 0.04]), p(GEO.box, STEEL, [0.07, 0.95, 0], [0.18, 0.1, 0.06]), p(GEO.box, STEEL_D, [-0.04, 0.98, 0], [0.07, 0.2, 0.06]), p(GEO.sph, WATER, [0.2, 0.7, 0.03], [0.04, 0.07, 0.04]), p(GEO.cyl, null, [0, 0.12, 0], [0.065, 0.2, 0.065], [0, 0, 0], 't'), p(GEO.sph, null, [0.2, 0.7, 0.05], 0.035, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 1.18, 0], [0.04, 0.07, 0.04], [0, 0, 0], 'x')], 0.8),
      helm: ({ cap: c }) => ({ parts: [dome(STEEL, c), p(GEO.torus, BRASS, [0, 0.04, 0], [K, K, 0.9], FLAT), p(GEO.cyl, STEEL_D, [0, topOf(c) + 0.1, 0], [0.26, 0.22, 0.26]), p(GEO.cyl, STEEL, [0, topOf(c) + 0.24, 0.2], [0.14, 0.5, 0.14], [HP, 0, 0]), p(GEO.torus, REDV, [0, topOf(c) + 0.36, -0.05], [0.24, 0.24, 0.5], FLAT, 't'), p(GEO.sph, null, [0, topOf(c) - 0.02, 0.5], [0.06, 0.1, 0.06], [0, 0, 0], 'g')], lift: 0.28, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), STEEL_D), ...[0.2, 0.7].map((f) => p(GEO.torus, BRASS, [0, h * f, 0], [1 + (t - 1) * f + 0.08, 1 + (t - 1) * f + 0.08, 1.5], FLAT)), p(GEO.torus, REDV, [0, h * 0.5, (1 + t) * 0.55], [0.3, 0.3, 0.6], [0, 0, 0]), ...[0, 1, 2].map((i) => p(GEO.box, REDV, [0, h * 0.5, (1 + t) * 0.55 + 0.04], [0.5, 0.04, 0.05], [0, 0, (i * Math.PI) / 3])), p(GEO.sph, null, [-0.4, h * 0.3, (1 + t) * 0.52], 0.06, [0, 0, 0], 'g')] }),
      talisman: () => [p(GEO.sph, WATER, [0, -0.06, 0], [0.24, 0.3, 0.2]), p(GEO.cone, WATER, [0, 0.26, 0], [0.18, 0.34, 0.15]), p(GEO.sph, 0xd8f0ff, [-0.08, 0, 0.14], [0.06, 0.1, 0.03]), p(GEO.sph, null, [0, 0.0, 0.15], 0.05, [0, 0, 0], 'g'), p(GEO.torus, null, [0, 0.45, 0], [0.06, 0.06, 0.4], [0, 0, 0], 't')],
    };
  },
  // Lampenfieber: Anglerfisch mit Köderlampe
  (k) => {
    const { GEO, p, around, tube, dome, topOf, K, FLAT, HP, W, WOOD } = k;
    const BLUE = 0x23357a, BLUE_L = 0x3a56b0, TOOTH = 0xfff6e0, LAMP = 0xbff8ff;
    return {
      nick: ['Köderlampen-Angel', 'Anglerkopf', 'Schuppen-Panzer', 'Lampenfieber-Laterne'],
      waffe: W([p(GEO.cyl, BLUE, [0, 0.3, 0], [0.035, 0.6, 0.035]), p(GEO.cyl, BLUE_L, [0.06, 0.82, 0], [0.025, 0.4, 0.025], [0, 0, -0.5]), p(GEO.sph, LAMP, [0.22, 1.0, 0], 0.07), p(GEO.cyl, null, [0, 0.14, 0], [0.055, 0.22, 0.055], [0, 0, 0], 't'), p(GEO.sph, null, [0.22, 1.0, 0.05], 0.09, [0, 0, 0], 'g'), p(GEO.octa, null, [0.22, 1.0, 0], [0.12, 0.16, 0.12], [0, 0, 0], 'x')], 0.9),
      helm: ({ cap: c }) => ({ parts: [dome(BLUE, c), ...around(7, (a) => p(GEO.cone, TOOTH, [Math.sin(a) * K * 0.5, 0.1, Math.cos(a) * K * 0.5 + K * 0.55], [0.06, 0.2, 0.06], [Math.PI, 0, 0]), 2.2).slice(0, 5), p(GEO.cyl, BLUE_L, [0, topOf(c) + 0.2, 0.5], [0.03, 0.6, 0.03], [0.9, 0, 0]), p(GEO.sph, LAMP, [0, topOf(c) + 0.46, 0.88], 0.1), p(GEO.torus, null, [0, 0.03, 0], [K, K, 0.8], FLAT, 't'), p(GEO.sph, null, [0, topOf(c) + 0.46, 0.9], 0.13, [0, 0, 0], 'g')], lift: 0.1, spark: { c: [0, c * 0.7, 0], r: 1.45 } }),
      ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.04, 1.06, h), BLUE), ...[0.15, 0.4, 0.65].flatMap((f, j) => around(9, (a) => p(GEO.sph, j % 2 ? BLUE_L : 0x2a4590, [Math.sin(a) * (1.08 + (t - 1) * f), h * f, Math.cos(a) * (1.08 + (t - 1) * f)], [0.2, 0.14, 0.05], [-0.2, a, 0]), j * 0.35)), ...around(5, (a) => p(GEO.sph, null, [Math.sin(a) * 1.1, h * 0.28, Math.cos(a) * 1.1], 0.05, [0, 0, 0], 'g'), 5.2), p(GEO.torus, null, [0, h, 0], [t * 1.06, t * 1.06, 1.3], FLAT, 't')] }),
      talisman: () => [p(GEO.cyl, 0x34609a, [0, -0.2, 0], [0.12, 0.08, 0.12]), p(GEO.sph, LAMP, [0, 0.06, 0], [0.2, 0.26, 0.2]), p(GEO.torus, 0x34609a, [0, 0.06, 0], [0.22, 0.28, 0.5], [0, 0, 0]), p(GEO.torus, null, [0, 0.38, 0], [0.08, 0.08, 0.4], [0, 0, 0], 't'), p(GEO.sph, null, [0, 0.06, 0.05], 0.14, [0, 0, 0], 'g'), p(GEO.octa, null, [0, 0.06, 0], [0.22, 0.3, 0.22], [0, 0, 0], 'x')],
    };
  },
];

const insel = { top: 0x2d8a9a, side: 0x143a64, path: 0x7ac8c8, water: 0x7ff2ff, gem: 0xff5cb8 };
const stimmung = [['schnee', 60, [0xcff8ff, 0xffffff, 0x8fe8ff]], ['gluehwurm', 30, [0xff8ad0, 0x7ff2ff, 0xc8b0ff]]];

export default { look, farben, boden, build, arten, natur, ferne, effekte, staub: 0x9fd8e8, karte, bosse, beute, insel, stimmung };
