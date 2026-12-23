// Kleinteile der fünf Bauwerke, der Zierbauwerke und der Bauten am Inselrand (nur Nahansicht, S.fein).
// islands.js ruft diese Funktionen nach den Grundformen auf; die Maße hier gehören zu den Grundformen dort.
import * as D from './detail.js';

const TAU = Math.PI * 2;
const HOLZ = 0xb9824f, HOLZD = 0x8a5a36, STEIN = 0xa3a1ba, STEIND = 0x7c7a94, CREME = 0xf4e6c4, ROT = 0xe2504a, BLAU = 0x4d7fe0,
  LILA = 0x7a5cd6, GOLD = 0xffcf3a, EISEN = 0x4a4860, STROH = 0xe8c860, SAND = 0xe6cf9a, SCHIEFER = 0x4a4660, WARM = 0xffd98a, TUSCHE = 0x0d0b1e;

/** Um eine Wand herum: zeichnen(x, y, z) in deren eigenem Raum, +z zeigt von der Wand weg. */
const seite = (S, x, z, dreh, zeichnen) => { S.push([x, 0, z], 1, [0, dreh, 0]); zeichnen(); S.pop(); };

// ---------------------------------------------------------------- Bauplatz (Stufe 0)

export function bauplatzFein(S, col) {
  for (const [x, z] of [[-0.36, -0.28], [0.36, -0.28], [0.36, 0.28], [-0.36, 0.28]]) {
    S.add('cone', HOLZ, [x, 0.265, z], [0.036, 0.055, 0.036]);
    S.add('box', col, [x, 0.215, z], [0.062, 0.028, 0.062]);
    D.kiesel(S, x + 0.04, z + 0.03, 0.026);
  }
  // Schild mit Rahmen und Nägeln, darauf ein kleiner Bauplan
  for (const s of [-1, 1]) {
    S.add('box', HOLZD, [s * 0.128, 0.33, 0.018], [0.018, 0.19, 0.034]);
    S.add('box', HOLZD, [0, 0.33 + s * 0.089, 0.018], [0.27, 0.018, 0.034]);
  }
  S.add('box', CREME, [0, 0.33, 0.03], [0.14, 0.095, 0.006]);
  for (const [y, w] of [[0.353, 0.09], [0.33, 0.11], [0.308, 0.07]]) S.add('box', BLAU, [0, y, 0.035], [w, 0.008, 0.004]);
  // Bretterstapel, Steine, Schaufel, Eimer mit Nägeln, Grasbüschel
  for (let i = 0; i < 3; i++) {
    S.add('box', HOLZ, [0.17, 0.02 + i * 0.033, 0.13], [0.3 - i * 0.02, 0.03, 0.09], [0, -0.12 + i * 0.09, 0], 1.08 - i * 0.07);
    S.add('box', HOLZD, [0.02 + i * 0.02, 0.02 + i * 0.033, 0.13 - i * 0.002], [0.008, 0.028, 0.092], [0, -0.12 + i * 0.09, 0]);
  }
  for (const [x, z, r] of [[-0.19, -0.13, 0.065], [-0.08, -0.17, 0.052], [-0.14, -0.09, 0.045]]) S.add('ico', STEIN, [x, r * 0.55, z], [r, r * 0.7, r], [0, x * 20, 0], 1.05);
  D.werkzeug(S, 'schaufel', -0.27, 0, 0.14, 0.3, 0.8);
  D.kiste(S, 0.19, 0, -0.15, 0.13, 0.3);
  for (const [x, z] of [[-0.42, 0.08], [0.43, -0.06], [-0.05, 0.36], [0.28, -0.3]]) D.grasbueschel(S, x, z);
}

// ---------------------------------------------------------------- Futterlager

export function futterFein(S, st, bushes) {
  for (const [x, y, z, r] of bushes) { // Blätter und Beeren auf jedem Strauch
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4, e = 0.15 + ((i * 0.37) % 1) * 1.1;
      const px = x + Math.sin(a) * Math.cos(e) * r * 0.97, py = y + Math.sin(e) * r * 0.85, pz = z + Math.cos(a) * Math.cos(e) * r * 0.97;
      if (i % 2) S.add('ico', 0x58c466, [px, py, pz], [r * 0.2, r * 0.13, r * 0.2], [a, a * 2, 0], 1.12);
      else {
        S.add('ico', i % 4 ? 0xff4b7a : 0xb36bff, [px, py, pz], r * 0.14);
        S.add('ico', 0x358f43, [px, py + r * 0.14, pz], [r * 0.09, r * 0.04, r * 0.09]);
      }
    }
  }
  if (st === 1) {
    D.bretterKasten(S, HOLZ, -0.16, 0.01, -0.08, 0.56, 0.42, 0.5);
    S.add('box', HOLZD, [-0.16, 0.22, -0.08], [0.595, 0.07, 0.535]);
    for (const s of [-1, 1]) S.add('box', EISEN, [-0.16 + s * 0.285, 0.22, 0.19], [0.05, 0.09, 0.014], null, 1.4);
    for (let i = 0; i < 4; i++) S.add('box', HOLZ, [-0.37 + i * 0.14, 0.508, -0.16], [0.12, 0.014, 0.5], [-0.3, 0, 0], i % 2 ? 1.12 : 0.95);
    [0xff5c8a, 0xffa23d, 0xb36bff, 0xffd23d, 0xff5c8a].forEach((c, i) => S.add('sph', c, [-0.34 + i * 0.085, 0.47 + (i % 2) * 0.03, 0.1 - (i % 3) * 0.04], 0.048));
    for (let i = 0; i < 4; i++) S.add('ico', 0x58c466, [-0.33 + i * 0.11, 0.53, 0.03 + (i % 2) * 0.05], [0.05, 0.012, 0.026], [0.4, i * 2, 0.3], 1.1);
    D.kiste(S, -0.52, 0, 0.26, 0.27, 0.4);
    S.add('sph', 0xffa23d, [-0.54, 0.31, 0.26], 0.055); S.add('sph', 0xff5c8a, [-0.47, 0.3, 0.3], 0.045);
    D.sackDetail(S, 0.02, 0, 0.36, 1.12);
    D.korb(S, 0.29, 0, 0.4, 0.11);
    D.werkzeug(S, 'schaufel', -0.48, 0, -0.14, -0.2, 0.9);
    for (const [x, z] of [[-0.3, 0.45], [0.55, 0.4], [-0.66, 0.05], [0.2, -0.45]]) D.grasbueschel(S, x, z);
    D.blume(S, -0.12, 0.52, 0xff7ab0); D.blume(S, 0.52, 0.34, GOLD);
    D.kiesel(S, -0.62, 0.42);
  } else if (st === 2) {
    // Bretterwände (Tür bleibt frei), Steinsockel
    for (const [x, w] of [[-0.32, 0.27], [0.21, 0.29]]) D.bretter(S, HOLZ, x, 0.08, 0.16, w, 0.4, 3);
    D.bretter(S, HOLZ, -0.06, 0.37, 0.16, 0.24, 0.12, 2, { nagel: false });
    for (const s of [-1, 1]) seite(S, -0.06 + s * 0.4, -0.12, (s * Math.PI) / 2, () => D.bretter(S, HOLZ, 0, 0.08, 0, 0.56, 0.42, 4));
    D.steine(S, STEIN, -0.32, 0, 0.17, 0.28, 0.09);
    D.steine(S, STEIN, 0.21, 0, 0.17, 0.3, 0.09);
    for (const s of [-1, 1]) {
      S.add('box', HOLZD, [-0.06 + s * 0.135, 0.18, 0.18], [0.035, 0.37, 0.03]);
      S.add('box', HOLZD, [-0.06 + s * 0.4, 0.25, 0.16], [0.05, 0.5, 0.05], null, 0.8);
      S.add('box', HOLZD, [-0.06 + s * 0.41, 0.23, 0.31], [0.035, 0.46, 0.035]); // Stützen der Markise
    }
    S.add('box', HOLZD, [-0.06, 0.36, 0.18], [0.31, 0.04, 0.035]);
    S.add('box', HOLZ, [-0.135, 0.17, 0.18], [0.09, 0.33, 0.016], null, 0.95); // halb offene Tür
    S.add('sph', GOLD, [-0.105, 0.17, 0.195], 0.015);
    D.fensterRahmen(S, 0.22, 0.27, 0.166, 0.13, 0.13, { laden: ROT });
    for (let i = 0; i < 5; i++) { // Zackenborte und Dachleisten
      S.add('roof', i % 2 ? CREME : ROT, [-0.43 + i * 0.185, 0.445, 0.31], [0.09, 0.06, 0.012], [Math.PI, Math.PI / 4, 0]);
      for (const s of [-1, 1]) S.add('box', i % 2 ? CREME : ROT, [-0.43 + i * 0.185 + s * 0.045, 0.612, -0.08], [0.012, 0.018, 0.8], [0.24, 0, 0], 0.82);
    }
    D.stab(S, HOLZD, [-0.53, 0.695, -0.47], [0.41, 0.695, -0.47], 0.04);
    for (const [x, c] of [[-0.33, 0xff4b7a], [0.11, 0xffa23d]]) {
      D.stab(S, HOLZD, [x, 0.47, 0.27], [x, 0.4, 0.27], 0.008);
      for (let i = 0; i < 4; i++) S.add('ico', c, [x + (i % 2 ? 0.02 : -0.02), 0.39 - i * 0.022, 0.27 + (i % 3) * 0.012], 0.027);
    }
    D.sackDetail(S, 0.2, 0, 0.3, 1.02);
    D.sackDetail(S, 0.36, 0, 0.35, 0.82);
    D.fass(S, -0.42, 0, 0.29, 0.085, 0.2, { inhalt: 0xff4b7a });
    D.korb(S, -0.23, 0, 0.42, 0.095);
    D.kiste(S, -0.62, 0, 0.0, 0.17, 0.2);
    D.werkzeug(S, 'gabel', 0.43, 0, 0.18, 0.18, 0.95);
    for (const [x, z] of [[0.06, 0.46], [-0.42, 0.48], [0.5, 0.36]]) D.grasbueschel(S, x, z);
    D.blume(S, 0.46, 0.44, 0xffffff); D.kiesel(S, -0.04, 0.52);
  } else {
    const big = st >= 4;
    const w = big ? 1.1 : 0.95, bh = big ? 0.66 : 0.58, dp = big ? 0.74 : 0.66, bx = -0.12, bz = -0.14, fz = bz + dp / 2;
    const rot = 0xc45a48, flanke = w / 2 - 0.17;
    for (const s of [-1, 1]) {
      const x = bx + s * (0.17 + flanke / 2);
      D.bretter(S, rot, x, 0.09, fz, flanke - 0.03, bh - 0.15, 3);
      D.steine(S, STEIN, x, 0, fz + 0.012, flanke, 0.09);
      D.fensterRahmen(S, x, 0.29, fz + 0.014, 0.11, 0.12, { rahmen: CREME, laden: HOLZD, kasten: big });
      seite(S, bx + (s * w) / 2, bz, (s * Math.PI) / 2, () => {
        D.bretter(S, rot, 0, 0.09, 0, dp, bh - 0.12, 5, { nagel: false });
        D.steine(S, STEIN, 0, 0, 0.01, dp, 0.09);
        D.fensterRahmen(S, 0, 0.32, 0.012, 0.12, 0.12, { rahmen: CREME });
      });
    }
    // Scheunentor: Rahmen, Schiene, Beschläge
    for (const s of [-1, 1]) {
      S.add('box', rot, [bx + s * 0.168, 0.19, fz + 0.022], [0.026, 0.39, 0.012]);
      for (const y of [0.1, 0.29]) S.add('box', EISEN, [bx + s * 0.12, y, fz + 0.03], [0.07, 0.018, 0.01], null, 1.3);
    }
    S.add('box', rot, [bx, 0.385, fz + 0.022], [0.36, 0.028, 0.012]);
    S.add('box', rot, [bx, 0.19, fz + 0.022], [0.016, 0.38, 0.012]);
    S.add('box', EISEN, [bx, 0.415, fz + 0.03], [0.46, 0.02, 0.02], null, 1.2);
    // Heuboden-Luke
    const ly = bh - 0.085;
    S.add('box', TUSCHE, [bx, ly, fz + 0.012], [0.14, 0.09, 0.012], null, 3);
    for (let i = 0; i < 9; i++) S.add('box', STROH, [bx - 0.055 + i * 0.014, ly - 0.03 + (i % 3) * 0.008, fz + 0.024], [0.008, 0.05, 0.006], [0, 0, (i - 4) * 0.22], 1.1);
    for (const s of [-1, 1]) { S.add('box', CREME, [bx + s * 0.077, ly, fz + 0.022], [0.018, 0.11, 0.018]); S.add('box', CREME, [bx, ly + s * 0.052, fz + 0.022], [0.17, 0.018, 0.018]); }
    D.ziegel(S, big ? ROT : 0x8a4038, bx, bh, bz, w + 0.14, big ? 0.52 : 0.42, dp + 0.14, { grat: CREME, knauf: big ? null : GOLD });
    // Silo: Reifen, Leiter, Luke, Kuppelrippen
    const sx = 0.52, sh = big ? 1.15 : 0.85, sr = big ? 0.24 : 0.2;
    for (const f of [0.08, 0.3, 0.72, 0.94]) S.add('torus', EISEN, [sx, sh * f, -0.24], [sr * 1.02, sr * 1.02, sr * 0.6], [Math.PI / 2, 0, 0], 1.5);
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; S.add('box', 0xd8c8a4, [sx + Math.sin(a) * sr, sh / 2, -0.24 + Math.cos(a) * sr], [0.008, sh, 0.006], [0, a, 0]); }
    for (const s of [-1, 1]) S.add('box', HOLZD, [sx + s * 0.055, sh / 2, -0.24 + sr + 0.02], [0.018, sh * 0.96, 0.018]);
    for (let y = 0.09; y < sh - 0.05; y += 0.095) S.add('box', HOLZ, [sx, y, -0.24 + sr + 0.02], [0.11, 0.015, 0.015]);
    for (let i = 0; i < 4; i++) S.add('torus', big ? 0x3560b0 : 0xb03c38, [sx, sh, -0.24], [sr * 1.05, sr * 0.83, sr * 0.3], [0, (i * Math.PI) / 4, 0]);
    S.add('sph', GOLD, [sx, sh + sr * 0.82, -0.24], 0.032);
    D.heuballen(S, -0.45, 0, fz + 0.18, 0.3);
    if (big) { D.heuballen(S, -0.47, 0.165, fz + 0.18, -0.2, 0.85); D.kiste(S, -0.68, 0, fz - 0.06, 0.16, 0.2); }
    D.werkzeug(S, 'gabel', bx + 0.25, 0, fz + 0.09, -0.16);
    D.fass(S, 0.36, 0, fz + 0.14, 0.085, 0.2);
    D.korb(S, bx + 0.2, 0, fz + 0.26, 0.085);
    D.sackDetail(S, -0.3, 0, 0.42, 0.88);
    for (let i = 0; i < 4; i++) S.add('box', HOLZ, [0.3 + i * 0.13, 0.08, 0.55 - i * 0.03], [0.028, 0.16, 0.028]);
    D.stab(S, HOLZD, [0.29, 0.12, 0.552], [0.71, 0.12, 0.455], 0.018);
    for (const [x, z] of [[-0.62, 0.55], [0.02, 0.56], [0.72, 0.32], [-0.82, -0.2]]) D.grasbueschel(S, x, z);
    D.blume(S, 0.62, 0.5, 0xffffff); D.blume(S, -0.14, 0.55, 0xff7ab0);
  }
}

// ---------------------------------------------------------------- Trainingsplatz

/** Nähte, Gürtel und Stroh an der Übungspuppe (M ist ihr bewegtes Teil). */
export function puppeFein(M, helm) {
  M.add('torus', HOLZD, [0, 0.4, 0], [0.142, 0.118, 0.14], [Math.PI / 2, 0, 0]);
  M.add('box', GOLD, [0, 0.4, 0.12], [0.045, 0.034, 0.012]);
  for (let i = 0; i < 5; i++) M.add('box', HOLZD, [0, 0.55 + i * 0.022, 0.127 - i * i * 0.0012], [0.028, 0.006, 0.004]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    M.add('box', STROH, [Math.cos(a) * 0.1, 0.34, Math.sin(a) * 0.08], [0.012, 0.08, 0.012], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], 1.12);
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) M.add('box', STROH, [s * 0.265, 0.585 + i * 0.015, 0], [0.06, 0.008, 0.008], [0, i * 0.5, s * (i - 1) * 0.35], 1.15);
    M.add('torus', HOLZD, [s * 0.19, 0.6, 0], [0.043, 0.043, 0.09], [0, Math.PI / 2, 0]);
  }
  M.add('torus', HOLZD, [0, 0.715, 0], [0.066, 0.066, 0.14], [Math.PI / 2, 0, 0]);
  for (let i = -2; i <= 2; i++) M.add('box', TUSCHE, [i * 0.018, 0.778 + Math.abs(i) * 0.004, 0.108], [0.006, 0.022, 0.004]);
  if (helm) {
    M.add('torus', GOLD, [0, 0.855, 0], [0.128, 0.128, 0.12], [Math.PI / 2, 0, 0]);
    for (const a of [-0.9, 0, 0.9]) M.add('sph', GOLD, [Math.sin(a) * 0.122, 0.855, Math.cos(a) * 0.122], 0.016);
    for (let i = 0; i < 5; i++) M.add('sph', ROT, [0, 1.02 - i * i * 0.006, -i * 0.035], 0.03 - i * 0.003);
  } else M.add('cone', STROH, [0, 0.945, 0], [0.04, 0.06, 0.04]);
}

const schild = (S, x, y, z, col) => {
  S.add('disc', col, [x, y, z], [0.085, 0.022, 0.085], [Math.PI / 2, 0, 0]);
  S.add('torus', GOLD, [x, y, z + 0.012], [0.084, 0.084, 0.18]);
  S.add('sph', GOLD, [x, y, z + 0.018], [0.028, 0.028, 0.016]);
};
function gestell(S, x, z, dreh) {
  S.push([x, 0, z], 1, [0, dreh, 0]);
  for (const s of [-1, 1]) { S.add('box', HOLZD, [s * 0.15, 0.19, 0], [0.034, 0.38, 0.034]); S.add('box', HOLZD, [s * 0.15, 0.015, 0], [0.05, 0.03, 0.14]); S.add('sph', GOLD, [s * 0.15, 0.39, 0], 0.024); }
  S.add('box', HOLZ, [0, 0.29, 0], [0.34, 0.032, 0.04]);
  S.add('box', HOLZ, [0, 0.09, 0], [0.32, 0.028, 0.04]);
  for (const x2 of [-0.08, 0.03]) D.werkzeug(S, 'schwert', x2, 0.02, 0.03, 0.04, 0.95);
  schild(S, 0.11, 0.14, 0.035, BLAU);
  S.pop();
}

export function trainingFein(S, st) {
  const r = 0.5 + st * 0.045;
  if (st <= 2) {
    for (let i = 0; i < 26; i++) { // Steinrand um den Sand
      const a = (i / 26) * TAU;
      S.add('ico', i % 3 ? STEIN : STEIND, [Math.sin(a) * r, 0.022, Math.cos(a) * r * 0.86], [0.046, 0.028, 0.038], [0, a + i, 0], 1.05);
    }
    for (let i = 0; i < 14; i++) S.add('box', STROH, [Math.sin(i * 2.4) * r * (0.3 + (i % 4) * 0.13), 0.028, Math.cos(i * 2.4) * r * (0.28 + (i % 3) * 0.16)], [0.055, 0.005, 0.008], [0, i * 1.7, 0], 0.95);
    const dx = st === 2 ? -0.14 : 0;
    for (const d of [0.78, -0.78]) { S.add('box', HOLZD, [dx, 0.035, 0], [0.34, 0.04, 0.05], [0, d, 0]); S.add('box', HOLZ, [dx, 0.085, 0], [0.19, 0.028, 0.028], [0, d, 0.72]); }
    gestell(S, st === 2 ? -0.4 : -0.34, st === 2 ? -0.27 : -0.25, 0.5);
    D.eimer(S, st === 2 ? -0.4 : 0.36, 0, 0.24, 0.06);
    if (st === 1) {
      D.sackDetail(S, 0.38, 0, -0.14, 0.85, STROH);
      D.kiste(S, -0.45, 0, 0.14, 0.13, 0.5);
    } else {
      for (const [dx2, dy2, a] of [[-0.05, 0.03, 0.4], [0.07, -0.05, -0.3]]) { // Pfeile in der Scheibe
        D.stab(S, HOLZ, [0.36 + dx2, 0.42 + dy2, -0.19], [0.36 + dx2 * 1.5, 0.44 + dy2, -0.05], 0.011);
        for (const q of [0, Math.PI / 2]) S.add('box', a > 0 ? ROT : BLAU, [0.36 + dx2 * 1.45, 0.438 + dy2, -0.065], [0.036, 0.003, 0.04], [0, 0, q]);
      }
      D.fass(S, 0.5, 0, 0.02, 0.07, 0.17);
      D.werkzeug(S, 'schwert', 0.5, 0.17, 0.02, 0.1, 0.8);
      D.wimpelKette(S, [-0.56, 0.5, -0.2], [0.02, 0.56, -0.42], 6);
      for (const [x, y, z] of [[-0.56, 0.5, -0.2], [0.02, 0.56, -0.42]]) S.add('box', HOLZD, [x, y / 2, z], [0.028, y, 0.028]);
    }
    for (const [x, z] of [[-0.56, 0.32], [0.55, -0.34], [0.12, 0.55], [-0.6, -0.14]]) D.grasbueschel(S, x, z);
    return;
  }
  const big = st >= 4, y = big ? 0.14 : 0, q = big ? 0.5 : 0.46;
  // Matte mit Fugen, Ringmitte und Kantenbrettern
  for (let i = -3; i <= 3; i++) S.add('box', 0xcdb581, [i * q * 0.28, y + 0.042, 0], [0.008, 0.003, q * 2.02]);
  S.add('torus', ROT, [0, y + 0.044, 0], [0.22, 0.22, 0.14], [Math.PI / 2, 0, 0]);
  for (let s = 0; s < 4; s++) seite(S, 0, 0, (s * Math.PI) / 2, () => {
    S.add('box', s % 2 ? BLAU : ROT, [0, y + 0.012, q * 1.065], [q * 2.16, 0.05, 0.035]);
    for (let i = 0; i < 7; i++) S.add('ico', GOLD, [-q + (i * q) / 3, y + 0.014, q * 1.09], 0.012);
    S.add('box', big ? ROT : CREME, [0, y + 0.3, q], [q * 2, 0.018, 0.018]); // drittes Seil
    for (const x of [-q * 0.34, q * 0.34]) S.add('box', big ? GOLD : ROT, [x, y + 0.3, q], [0.022, 0.23, 0.022]);
  });
  const pts = [[-q, -q], [q, -q], [q, q], [-q, q]];
  pts.forEach(([x, z], i) => {
    for (const f of [0.2, 0.3, 0.4]) S.add('cyl', i % 2 ? BLAU : ROT, [x * 0.97, y + f, z * 0.97], [0.048, 0.075, 0.048], null, 1.1);
    S.add('box', EISEN, [x, y + 0.06, z], [0.11, 0.045, 0.11], null, 1.3);
    S.add('torus', GOLD, [x, y + 0.515, z], [0.052, 0.052, 0.09], [Math.PI / 2, 0, 0]);
  });
  // Trittstufen vorn
  for (let i = 0; i < (big ? 2 : 1); i++) S.add('box', big ? STEIN : HOLZ, [0, big ? 0.04 + i * 0.05 : 0.02, (big ? 0.82 : 0.6) - i * 0.08], [0.34 - i * 0.04, 0.045, 0.13], null, 1.1 - i * 0.1);
  if (big) {
    for (let i = 0; i < 28; i++) { // Quader am Podest
      const a = (i / 28) * TAU;
      S.add('box', STEIN, [Math.sin(a) * 0.782, 0.058, Math.cos(a) * 0.702], [0.14, 0.085, 0.03], [0, Math.atan2(Math.sin(a) * 0.78, Math.cos(a) * 0.87), 0], [1.12, 0.9, 1.0, 0.82][i % 4]);
      if (i % 4 === 0) S.add('octa', ROT, [Math.sin(a) * 0.81, 0.062, Math.cos(a) * 0.725], [0.026, 0.034, 0.016], [0, a, 0]);
    }
    D.wimpelKette(S, [-q - 0.12, y + 1.16, -q - 0.1], [q + 0.12, y + 1.16, -q - 0.1], 11);
    for (const s of [-1, 1]) S.add('sph', GOLD, [s * (q + 0.12), y + 1.21, -q - 0.1], 0.035);
    const px = -q - 0.24; // Pokal: Henkel, Fuß, Sockelplatte
    for (const s of [-1, 1]) S.add('torus', GOLD, [px + s * 0.085, 0.36, 0.3], [0.045, 0.05, 0.14]);
    S.add('disc', GOLD, [px, 0.25, 0.3], [0.075, 0.022, 0.075]);
    S.add('box', CREME, [px, 0.12, 0.403], [0.13, 0.08, 0.008]);
    S.add('box', STEIND, [px, 0.02, 0.3], [0.25, 0.04, 0.25]);
  }
  gestell(S, big ? q + 0.16 : -q - 0.2, big ? -0.02 : 0.02, big ? -1.2 : 1.35);
  D.eimer(S, big ? -q - 0.12 : q + 0.2, 0, big ? -0.2 : -0.08, 0.065);
  D.sackDetail(S, big ? -q - 0.28 : -q - 0.12, 0, big ? 0.0 : 0.45, 0.85, STROH);
  D.fass(S, q + 0.24, 0, big ? 0.18 : 0.12, 0.08, 0.18);
  for (const [x, z] of [[-0.74, 0.42], [0.72, 0.5], [0.3, 0.72], [-0.34, 0.74]]) D.grasbueschel(S, x, z);
}

// ---------------------------------------------------------------- Schmiede

const barren = (S, x, z, n) => {
  for (let i = 0; i < n; i++) S.add('box', i === n - 1 ? GOLD : 0xc4c2da, [x + (i === 2 ? 0.035 : (i % 2) * 0.075), 0.022 + (i === 2 ? 0.038 : 0), z], [0.065, 0.034, 0.12], [0, (i === 2 ? 0.12 : 0), 0], 1.05);
};
const kohle = (S, x, z, r) => {
  for (let i = 0; i < 9; i++) S.add('ico', 0x2c2a3c, [x + Math.cos(i * 2.4) * r * (i % 4) * 0.33, r * 0.3 + (i < 3 ? r * 0.35 : 0), z + Math.sin(i * 2.4) * r * (i % 4) * 0.33], r * 0.45, [i, i * 2, 0], i % 3 ? 1 : 1.5);
};
function blasebalg(S, x, z, dreh) {
  S.push([x, 0, z], 1, [0, dreh, 0]);
  S.add('box', HOLZD, [0, 0.05, 0], [0.16, 0.02, 0.2]);
  for (let i = 0; i < 3; i++) S.add('box', 0x9a4a3a, [0, 0.072 + i * 0.022, -0.008 * i], [0.14 - i * 0.012, 0.02, 0.17 - i * 0.02], null, i % 2 ? 0.8 : 1);
  S.add('box', HOLZ, [0, 0.142, -0.02], [0.15, 0.022, 0.18], [0.12, 0, 0]);
  S.add('cone', EISEN, [0, 0.062, 0.14], [0.032, 0.09, 0.032], [Math.PI / 2, 0, 0], 1.5);
  S.add('box', HOLZD, [0, 0.16, -0.14], [0.03, 0.022, 0.1]);
  S.pop();
}
const amboss = (S, x, z, s) => { // Zutaten rund um den Amboss aus islands.js
  S.add('torus', EISEN, [x, 0.035 * s, z], [0.114 * s, 0.114 * s, 0.11 * s], [Math.PI / 2, 0, 0], 1.3);
  S.add('torus', EISEN, [x, 0.11 * s, z], [0.114 * s, 0.114 * s, 0.11 * s], [Math.PI / 2, 0, 0], 1.3);
  S.add('box', HOLZ, [x - 0.02 * s, 0.318 * s, z], [0.17 * s, 0.018 * s, 0.018 * s], [0, 0.35, 0]);
  S.add('box', EISEN, [x - 0.1 * s, 0.33 * s, z + 0.033 * s], [0.05 * s, 0.042 * s, 0.08 * s], [0, 0.35, 0], 1.9);
  S.glow('box', 0xff8a2a, 1.3, [x + 0.06 * s, 0.31 * s, z + 0.01 * s], [0.09 * s, 0.012 * s, 0.035 * s]);
};

export function schmiedeFein(S, st) {
  if (st === 1) {
    amboss(S, 0.24, 0.1, 1.5);
    for (let i = 0; i < 10; i++) S.glow('ico', i % 2 ? 0xff5a1a : 0xff8a2a, 1.3, [-0.26 + Math.cos(i * 2.4) * 0.11, 0.035, 0.06 + Math.sin(i * 2.4) * 0.11], 0.026);
    for (const [dx, a] of [[-0.19, -0.3], [0.19, 0.3]]) D.stab(S, EISEN, [-0.26 + dx, 0, 0.06], [-0.26 + dx * 0.3, 0.52, 0.06 + a * 0.02], 0.022, 1.3);
    D.stab(S, EISEN, [-0.34, 0.46, 0.06], [-0.18, 0.46, 0.06], 0.018, 1.3);
    // Ständer mit Dachleiste und mehr Werkzeug
    S.add('box', HOLZD, [0.05, 0.55, -0.34], [0.72, 0.035, 0.11], [0.2, 0, 0]);
    S.add('box', HOLZ, [0.05, 0.14, -0.34], [0.54, 0.035, 0.05]);
    for (const x of [-0.06, 0.16]) S.add('ico', EISEN, [x, 0.48, -0.31], 0.016, null, 2);
    D.werkzeug(S, 'saege', 0.34, 0.0, -0.33, 0.06, 0.8);
    D.holzstapel(S, -0.49, 0, -0.3, 0.043, 0.2);
    blasebalg(S, -0.56, 0.16, 1.9);
    D.eimer(S, 0.5, 0, -0.06, 0.07);
    barren(S, -0.06, 0.4, 3);
    kohle(S, 0.04, -0.1, 0.07);
    for (const [x, z] of [[0.5, 0.36], [-0.54, 0.42], [0.45, -0.4]]) D.grasbueschel(S, x, z);
    D.kiesel(S, -0.08, -0.5);
  } else if (st === 2) {
    D.steine(S, STEIN, -0.16, 0.0, 0.07, 0.52, 0.4, (x, y) => Math.abs(x + 0.16) < 0.16 && y < 0.34);
    for (const s of [-1, 1]) seite(S, -0.16 + s * 0.26, -0.14, (s * Math.PI) / 2, () => D.steine(S, STEIN, 0, 0, 0, 0.42, 0.4));
    for (let i = 0; i <= 6; i++) { // Bogen über der Glut
      const a = (i / 6) * Math.PI;
      S.add('box', STEIND, [-0.16 - Math.cos(a) * 0.165, 0.2 + Math.sin(a) * 0.14, 0.092], [0.075, 0.05, 0.03], [0, 0, Math.PI / 2 - a], i % 2 ? 0.95 : 1.2);
    }
    for (let i = 0; i < 6; i++) S.glow('ico', i % 2 ? 0xff5a1a : 0xffb03a, 1.3, [-0.26 + i * 0.04, 0.11 + (i % 2) * 0.012, 0.085], 0.022);
    D.steinRing(S, STEIND, -0.16, -0.14, 0.135, 0.46, 1.22, { r1: 0.092, reihe: 0.13 });
    S.add('torus', EISEN, [-0.16, 1.26, -0.14], [0.09, 0.09, 0.2], [Math.PI / 2, 0, 0], 1.4);
    D.ziegel(S, HOLZ, -0.01, 0.72, -0.03, 1.2, 0.3, 0.95, { breit: 0.12 });
    for (const [x, z] of [[-0.52, -0.42], [0.5, -0.42], [0.5, 0.36], [-0.52, 0.36]]) {
      S.add('box', STEIN, [x, 0.035, z], [0.11, 0.07, 0.11]);
      const sx = x < 0 ? 1 : -1;
      D.stab(S, HOLZD, [x, 0.55, z], [x + sx * 0.16, 0.71, z], 0.03);
    }
    for (const z of [-0.42, 0.36]) S.add('box', HOLZD, [-0.01, 0.7, z], [1.06, 0.045, 0.045]);
    // Werkzeugwand hinten rechts
    S.add('box', HOLZD, [0.27, 0.5, -0.43], [0.44, 0.04, 0.03]);
    D.werkzeug(S, 'hammer', 0.15, 0.0, -0.4, 0.04);
    D.werkzeug(S, 'saege', 0.29, 0.02, -0.4, -0.03, 0.95);
    D.werkzeug(S, 'gabel', 0.42, 0.0, -0.4, -0.05, 0.95);
    amboss(S, 0.26, 0.14, 1);
    D.fass(S, -0.42, 0, 0.22, 0.09, 0.2, { inhalt: 0x7fd4ff });
    blasebalg(S, -0.56, -0.08, 1.57);
    D.kiste(S, 0.42, 0, -0.14, 0.17, 0.1);
    kohle(S, 0.42, -0.14, 0.06);
    S.add('ico', 0x2c2a3c, [0.42, 0.19, -0.14], 0.06);
    barren(S, 0.02, 0.36, 3);
    D.werkzeug(S, 'schwert', 0.52, 0.0, 0.2, 0.2, 0.9);
    D.laterneKaefig(S, -0.44, 0.56, 0.36, 0.04);
    for (const [x, z] of [[-0.66, 0.3], [0.64, -0.2], [0.14, 0.52]]) D.grasbueschel(S, x, z);
  } else {
    const big = st >= 4;
    const w = big ? 1.06 : 0.92, bh = big ? 0.64 : 0.56, dp = big ? 0.8 : 0.7, bz = -0.12, fz = bz + dp / 2;
    const wx = -w * 0.32;
    D.steine(S, STEIN, 0, 0, fz, w, bh - 0.03, (x, y) => (Math.abs(x - 0.06) < 0.23 && y < 0.5) || (Math.abs(x - wx) < 0.12 && Math.abs(y - 0.36) < 0.12));
    for (const s of [-1, 1]) seite(S, (s * w) / 2, bz, (s * Math.PI) / 2, () => {
      D.steine(S, STEIN, 0, 0, 0, dp, bh - 0.03, (x, y) => Math.abs(x) < 0.11 && Math.abs(y - 0.34) < 0.11);
      D.fensterRahmen(S, 0, 0.34, 0.006, 0.12, 0.13);
    });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let i = 0; i < 5; i++) { // Eckquader
      S.add('box', CREME, [sx * w / 2, 0.06 + i * (bh - 0.08) / 5, bz + (sz * dp) / 2], [i % 2 ? 0.1 : 0.075, (bh - 0.14) / 5, i % 2 ? 0.075 : 0.1], null, 0.82);
    }
    D.fensterRahmen(S, wx, 0.36, fz + 0.012, 0.13, 0.13, { scheibe: false, laden: HOLZD, rahmen: HOLZ });
    // Torbogen und halb offene Flügel
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) S.add('box', CREME, [0.06 + s * 0.19, 0.05 + i * 0.095, fz + 0.02], [0.065 + (i % 2) * 0.012, 0.085, 0.04], null, i % 2 ? 0.82 : 0.95);
      S.add('box', HOLZD, [0.06 + s * 0.135, 0.18, fz + 0.04], [0.05, 0.34, 0.016]);
      for (const y of [0.09, 0.27]) S.add('box', EISEN, [0.06 + s * 0.135, y, fz + 0.052], [0.052, 0.018, 0.008], null, 1.6);
    }
    for (let i = 0; i <= 6; i++) {
      const a = (i / 6) * Math.PI;
      S.add('box', CREME, [0.06 - Math.cos(a) * 0.19, 0.39 + Math.sin(a) * 0.09, fz + 0.022], [0.085, 0.06, 0.042], [0, 0, Math.PI / 2 - a], i % 2 ? 0.82 : 0.95);
    }
    D.ziegel(S, SCHIEFER, 0, bh, bz, w + 0.16, big ? 0.5 : 0.42, dp + 0.16, { k: 1.3, grat: STEIND, knauf: big ? null : GOLD });
    const ch = big ? 1.5 : 1.25, cz = bz - dp * 0.25;
    const schlot = (x, b, h) => {
      for (const [dreh, dx, dz] of [[0, 0, 1], [Math.PI / 2, 1, 0], [-Math.PI / 2, -1, 0]]) seite(S, x + (dx * b) / 2, cz + (dz * b) / 2, dreh, () => D.steine(S, STEIN, 0, bh + 0.08, 0, b, h - bh - 0.12));
      S.add('cyl', EISEN, [x - 0.04, h + 0.08, cz], [0.035, 0.09, 0.035], null, 1.2);
      S.add('cyl', EISEN, [x + 0.05, h + 0.065, cz], [0.028, 0.06, 0.028], null, 1.4);
    };
    schlot(-w * 0.33, 0.2, ch);
    if (big) schlot(w * 0.33, 0.18, 1.2);
    // Fass-Reifen, Kohle, Holz, Waffenständer, Barren, Schild an der Seite
    const wfx = -w / 2 - 0.12;
    for (const y of [0.05, 0.19]) S.add('torus', EISEN, [wfx, y, 0.3], [0.103, 0.103, 0.1], [Math.PI / 2, 0, 0], 1.4);
    kohle(S, wfx - 0.02, 0.06, 0.08);
    D.holzstapel(S, -w / 2 - 0.12, 0, -0.26, 0.045, 0.24);
    D.stab(S, HOLZ, [w / 2 + 0.03, 0.27, -0.34], [w / 2 + 0.03, 0.27, 0.08], 0.03);
    for (const z of [-0.26, -0.14]) D.werkzeug(S, 'schwert', w / 2 + 0.06, 0.0, z, 0.02);
    seite(S, w / 2 + 0.03, 0.0, Math.PI / 2, () => schild(S, 0, 0.2, 0.03, ROT));
    barren(S, -w * 0.34, fz + 0.14, big ? 4 : 3);
    D.kiste(S, w / 2 + 0.16, 0, 0.1, 0.14, 0.3);
    D.laterneKaefig(S, 0.3, 0.44, fz + 0.07, 0.042);
    D.stab(S, EISEN, [0.3, 0.53, fz], [0.3, 0.53, fz + 0.09], 0.016, 1.3);
    if (big) {
      for (let i = 0; i < 7; i++) S.add('box', STEIN, [-0.21 + i * 0.09, 0.072, fz + 0.36], [0.082, 0.05, 0.03], null, i % 2 ? 0.9 : 1.15);
      for (const s of [-1, 1]) { S.add('box', EISEN, [0.06 + s * 0.34, 0.13, fz + 0.27], [0.04, 0.26, 0.04], null, 1.2); S.glow('cone', 0xff8a2a, 1.6, [0.06 + s * 0.34, 0.33, fz + 0.27], [0.04, 0.12, 0.04]); S.add('disc', EISEN, [0.06 + s * 0.34, 0.265, fz + 0.27], [0.055, 0.03, 0.055], null, 1.4); }
    }
    for (const [x, z] of [[-0.74, 0.42], [0.7, 0.46], [-0.3, 0.64], [0.72, -0.34]]) D.grasbueschel(S, x, z);
  }
}

// ---------------------------------------------------------------- Wachturm

const ECKEN = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function fackel(S, x, y, z) {
  D.stab(S, HOLZD, [x, y - 0.14, z - 0.015], [x, y, z + 0.015], 0.022);
  S.add('torus', EISEN, [x, y - 0.015, z + 0.012], [0.028, 0.028, 0.14], [Math.PI / 2, 0, 0], 1.5);
  S.glow('cone', 0xff8a2a, 1.6, [x, y + 0.055, z + 0.018], [0.028, 0.095, 0.028]);
  S.glow('cone', 0xffe07a, 1.7, [x, y + 0.035, z + 0.028], [0.014, 0.05, 0.014]);
}
function banner(S, x, y, z, col) {
  S.add('box', HOLZD, [x, y, z + 0.012], [0.17, 0.022, 0.022]);
  S.add('box', col, [x, y - 0.14, z + 0.012], [0.13, 0.26, 0.012]);
  S.add('roof', col, [x, y - 0.3, z + 0.012], [0.09, 0.07, 0.008], [Math.PI, Math.PI / 4, 0]);
  S.add('octa', GOLD, [x, y - 0.13, z + 0.022], [0.038, 0.052, 0.012]);
  for (const s of [-1, 1]) S.add('box', GOLD, [x + s * 0.058, y - 0.14, z + 0.021], [0.012, 0.26, 0.006]);
}

export function turmFein(S, st) {
  if (st === 1) {
    // Kreuzstreben, Bodenbretter, Geländerpfosten
    for (const [dreh] of [[0], [Math.PI / 2], [-Math.PI / 2], [Math.PI]]) seite(S, 0, 0, dreh, () => {
      if (dreh !== 0) { D.stab(S, HOLZD, [-0.29, 0.14, 0.29], [0.27, 0.8, 0.27], 0.026); D.stab(S, HOLZD, [0.29, 0.14, 0.295], [-0.27, 0.8, 0.275], 0.026); }
      S.add('box', HOLZD, [0, 0.885, 0.325], [0.68, 0.04, 0.03]);
      S.add('box', HOLZ, [0, 1.04, 0.3], [0.52, 0.022, 0.022]);
      for (const x of [-0.17, 0, 0.17]) if (dreh !== 0 || x !== 0) S.add('box', HOLZ, [x, 1.06, 0.295], [0.024, 0.2, 0.024]);
    });
    for (let i = 0; i < 6; i++) S.add('box', HOLZD, [-0.27 + i * 0.108, 0.963, 0], [0.008, 0.006, 0.65]);
    for (const [sx, sz] of ECKEN) {
      S.add('sph', HOLZ, [sx * 0.29, 1.22, sz * 0.29], 0.036);
      S.add('box', STEIN, [sx * 0.33, 0.035, sz * 0.33], [0.11, 0.07, 0.11]);
      S.add('torus', STROH, [sx * 0.29, 0.93, sz * 0.29], [0.048, 0.048, 0.18], [Math.PI / 2, 0, 0]);
    }
    S.add('box', ROT, [0.42, 1.73, -0.29], [0.24, 0.13, 0.014]);
    S.add('roof', ROT, [0.57, 1.73, -0.29], [0.065, 0.08, 0.008], [0, Math.PI / 4, -Math.PI / 2]);
    D.laterneKaefig(S, -0.29, 1.34, 0.29, 0.045);
    D.stab(S, HOLZD, [-0.29, 1.2, 0.29], [-0.29, 1.3, 0.29], 0.03);
    D.kiste(S, -0.08, 0, -0.08, 0.2, 0.3);
    D.kiste(S, -0.06, 0.2, -0.08, 0.13, 0.7);
    D.sackDetail(S, 0.15, 0, -0.04, 0.95);
    D.fass(S, -0.44, 0, 0.06, 0.075, 0.18);
    S.add('torus', STROH, [0.22, 0.975, 0.1], [0.085, 0.085, 0.26], [Math.PI / 2, 0, 0]);
    S.add('cyl', EISEN, [-0.17, 1.0, -0.14], [0.05, 0.07, 0.05], null, 1.4);
    for (const [x, z] of [[-0.45, 0.42], [0.44, 0.3], [0.4, -0.42], [-0.42, -0.34]]) D.grasbueschel(S, x, z);
    D.kiesel(S, 0.3, 0.46);
  } else if (st === 2) {
    const rad = (y) => 0.37 * (1 - 0.38 * (y / 1.3));
    for (let i = 0; i < 16; i++) { // senkrechte Bohlen
      const a = ((i + 0.5) / 16) * TAU;
      D.stab(S, i % 2 ? 0xc48d58 : 0xa97444, [Math.sin(a) * rad(0.02), 0.02, Math.cos(a) * rad(0.02)], [Math.sin(a) * rad(1.29), 1.29, Math.cos(a) * rad(1.29)], 0.022);
    }
    for (const y of [0.3, 0.75, 1.15]) for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; S.add('ico', EISEN, [Math.sin(a) * (rad(y) + 0.02), y, Math.cos(a) * (rad(y) + 0.02)], 0.016, null, 1.8); }
    D.steinRing(S, STEIN, 0, 0, 0.375, 0.0, 0.11, { r1: 0.363, reihe: 0.1, aussparen: (a) => Math.abs(a) < 0.3 });
    D.tuerBeschlag(S, 0, 0.01, 0.352, 0.16, 0.29, { bogen: true });
    D.fensterRahmen(S, 0, 0.62, rad(0.62) + 0.014, 0.1, 0.12, { laden: ROT });
    for (const s of [-1, 1]) seite(S, s * rad(0.95), 0, (s * Math.PI) / 2, () => D.fensterRahmen(S, 0, 0.95, 0.01, 0.075, 0.1));
    for (const [sx, sz] of ECKEN) D.stab(S, HOLZD, [sx * 0.2, 1.12, sz * 0.2], [sx * 0.37, 1.3, sz * 0.37], 0.032);
    for (let s = 0; s < 4; s++) seite(S, 0, 0, (s * Math.PI) / 2, () => {
      S.add('box', HOLZD, [0, 1.33, 0.405], [0.82, 0.085, 0.022]);
      for (const x of [-0.2, -0.07, 0.07, 0.2]) S.add('box', HOLZ, [x, 1.45, 0.345], [0.026, 0.16, 0.026]);
      for (let i = 0; i < 5; i++) S.add('box', HOLZD, [-0.28 + i * 0.14, 1.368, 0.25], [0.008, 0.006, 0.28]);
    });
    D.ziegel(S, ROT, 0, 1.78, 0, 0.98, 0.4, 0.98, { knauf: null });
    D.wimpelKette(S, [-0.34, 1.77, 0.37], [0.34, 1.77, 0.37], 7);
    D.laterneKaefig(S, 0.42, 1.66, 0.42, 0.045);
    D.fass(S, -0.45, 0, 0.14, 0.08, 0.19);
    D.kiste(S, 0.46, 0, 0.08, 0.17, 0.35);
    D.werkzeug(S, 'gabel', 0.42, 0, -0.16, 0.14);
    for (const [x, z] of [[-0.42, 0.4], [0.34, 0.42], [-0.45, -0.2]]) D.grasbueschel(S, x, z);
    D.kiesel(S, 0.16, 0.46); D.kiesel(S, -0.22, 0.48, 0.028);
  } else {
    const big = st >= 4, r = big ? 0.4 : 0.36, bh = big ? 2.2 : 1.7;
    const fenster = big ? [0.85, 1.9] : [0.8, 1.3];
    D.steinRing(S, STEIN, 0, 0, r, 0.16, bh - 0.02, {
      aussparen: (a, y) => (Math.abs(a) < 0.4 && y < 0.5) || (Math.abs(a) < 0.25 && fenster.some((f) => Math.abs(y - f) < 0.17)) || (big && Math.abs(y - 1.42) < 0.06),
    });
    D.steinRing(S, STEIN, 0, 0, r + 0.092, 0.0, 0.16, { reihe: 0.08, aussparen: (a) => Math.abs(a) < 0.3 });
    for (const y of fenster) D.fensterRahmen(S, 0, y, r + 0.008, 0.09, 0.17, { scheibe: false, rahmen: CREME });
    for (const s of [-1, 1]) seite(S, s * r, 0, (s * Math.PI) / 2, () => { // Schießscharten an den Seiten
      for (const y of [0.55, fenster[1] - 0.2]) { S.add('box', TUSCHE, [0, y, 0.018], [0.028, 0.14, 0.012], null, 3); for (const sx of [-1, 1]) S.add('box', STEIND, [sx * 0.03, y, 0.02], [0.022, 0.17, 0.016]); }
    });
    D.tuerBeschlag(S, 0, 0.01, r + 0.015, 0.17, 0.3, { stein: CREME });
    for (let i = 0; i < 2; i++) S.add('box', STEIN, [0, 0.025 + i * 0.035, r + 0.13 - i * 0.04], [0.3 - i * 0.04, 0.04, 0.09], null, 1.1 - i * 0.1);
    for (const s of [-1, 1]) fackel(S, s * 0.2, 0.42, r * 0.93 + 0.01);
    const cr = r + 0.1, nm = big ? 10 : 8;
    for (let i = 0; i < nm; i++) { // Zinnenkappen und Kragsteine
      const a = (i / nm) * TAU;
      S.add('box', CREME, [Math.sin(a) * (cr - 0.04), bh + 0.375, Math.cos(a) * (cr - 0.04)], [0.15, 0.028, 0.115], [0, a, 0], 0.9);
      const b = a + Math.PI / nm;
      S.add('box', STEIND, [Math.sin(b) * (r + 0.05), bh - 0.05, Math.cos(b) * (r + 0.05)], [0.055, 0.09, 0.09], [0, b, 0], 1.1);
    }
    S.add('torus', STEIND, [0, bh + 0.215, 0], [cr, cr, 0.3], [Math.PI / 2, 0, 0]);
    const tr = r - 0.1, th = big ? 0.42 : 0.3, rh = big ? 0.72 : 0.6;
    D.kegelZiegel(S, big ? LILA : BLAU, 0, bh + 0.22 + th, 0, tr + 0.12, rh);
    S.add('torus', GOLD, [0, bh + 0.22 + th + rh * 0.86, 0], [(tr + 0.12) * 0.16, (tr + 0.12) * 0.16, 0.2], [Math.PI / 2, 0, 0]);
    banner(S, 0, bh + 0.11, cr + 0.004, big ? ROT : BLAU);
    if (big) {
      for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU; S.add('box', HOLZ, [Math.sin(a) * (r + 0.1), 1.462, Math.cos(a) * (r + 0.1)], [0.1, 0.018, 0.17], [0, a, 0], i % 2 ? 1.08 : 0.9); }
      for (let i = 0; i < 16; i++) { const a = ((i + 0.5) / 16) * TAU; S.add('cyl', HOLZ, [Math.sin(a) * (r + 0.16), 1.53, Math.cos(a) * (r + 0.16)], [0.012, 0.15, 0.012]); }
      for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; D.stab(S, HOLZD, [Math.sin(a) * r, 1.24, Math.cos(a) * r], [Math.sin(a) * (r + 0.15), 1.4, Math.cos(a) * (r + 0.15)], 0.03); }
      for (const s of [-1, 1]) seite(S, s * (r + 0.005), 0.0, s * 1.0, () => banner(S, 0, 1.2, 0, LILA));
    }
    D.fass(S, -r - 0.12, 0, 0.18, 0.075, 0.18);
    D.kiste(S, r + 0.15, 0, 0.1, 0.16, 0.4);
    D.werkzeug(S, 'schwert', r + 0.13, 0, 0.27, 0.16);
    for (const [x, z] of [[-0.54, 0.4], [0.42, 0.48], [0.56, -0.2], [-0.5, -0.3]]) D.grasbueschel(S, x, z);
  }
}

// ---------------------------------------------------------------- Brutkammer

function zweige(S, x, z, r, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, b = a + 0.45 + (i % 3) * 0.12, f = r * (0.94 + (i % 4) * 0.045), y = r * (0.07 + ((i * 0.37) % 1) * 0.24);
    D.stab(S, i % 3 === 0 ? HOLZ : i % 3 === 1 ? STROH : HOLZD, [x + Math.sin(a) * f, y, z + Math.cos(a) * f], [x + Math.sin(b) * f, y + ((i % 2) - 0.5) * r * 0.16, z + Math.cos(b) * f], 0.018);
  }
}
const feder = (S, x, y, z, col, dreh) => {
  S.add('octa', col, [x, y, z], [0.028, 0.008, 0.085], [0, dreh, 0.2]);
  S.add('box', 0xffffff, [x, y + 0.008, z], [0.006, 0.004, 0.16], [0, dreh, 0]);
};
const schale = (S, x, z, s, dreh) => {
  S.add('half', CREME, [x, s * 0.7, z], [s, s * 0.7, s], [Math.PI, dreh, 0.25]);
  for (let i = 0; i < 5; i++) { const a = dreh + i * 1.26; S.add('cone', CREME, [x + Math.cos(a) * s * 0.85, s * 0.78, z + Math.sin(a) * s * 0.85], [s * 0.2, s * 0.4, s * 0.1]); }
};

export function brutFein(S, st) {
  if (st === 1) {
    zweige(S, 0, 0, 0.42, 34);
    for (let i = 0; i < 16; i++) S.add('box', STROH, [Math.sin(i * 2.4) * (0.1 + (i % 3) * 0.08), 0.06, Math.cos(i * 2.4) * (0.1 + (i % 3) * 0.08)], [0.13, 0.008, 0.012], [0, i * 1.3, (i % 3) * 0.1], 1.1);
    feder(S, 0.3, 0.14, 0.24, 0xff7ab0, 0.6);
    feder(S, -0.34, 0.13, 0.2, 0xbfe9ff, -0.8);
    schale(S, 0.46, 0.3, 0.085, 0.5);
    // Schild mit Rahmen und gemaltem Ei
    for (const s of [-1, 1]) S.add('box', HOLZD, [-0.5, 0.4 + s * 0.078, -0.075], [0.23, 0.018, 0.02]);
    S.add('sph', CREME, [-0.5, 0.4, -0.07], [0.038, 0.052, 0.008]);
    S.add('cone', HOLZD, [-0.5, 0.5, -0.1], [0.032, 0.045, 0.032]);
    D.sackDetail(S, -0.46, 0, 0.18, 0.8, STROH);
    D.eimer(S, 0.3, 0, -0.34, 0.06);
    for (const [x, z] of [[0.5, -0.06], [-0.38, 0.42], [0.1, -0.5], [-0.3, -0.42]]) D.grasbueschel(S, x, z);
    D.blume(S, 0.18, 0.5, 0xffffff); D.blume(S, 0.55, -0.24, 0xb36bff); D.kiesel(S, -0.1, 0.52);
  } else if (st === 2) {
    zweige(S, 0, 0.08, 0.36, 30);
    for (const col of [[0, 0xb864bc], [1, 0xb864bc], [-1, 0xb864bc], [2, 0xb864bc], [-2, 0xb864bc]]) { // Rippen am Windschutz
      const az = col[0] * 0.6;
      let vor = null;
      for (let i = 0; i <= 6; i++) {
        const e = (i / 6) * (Math.PI / 2);
        const p = [Math.sin(az) * Math.cos(e) * 0.485, Math.sin(e) * 0.625, -0.2 + Math.cos(az) * Math.cos(e) * 0.305];
        if (vor) D.stab(S, col[1], vor, p, 0.02);
        vor = p;
      }
    }
    for (let i = 0; i < 12; i++) { // Randbogen (nur oberhalb des Bodens)
      const a = (i / 12) * Math.PI, b = ((i + 1) / 12) * Math.PI;
      D.stab(S, CREME, [Math.cos(a) * 0.485, Math.sin(a) * 0.625, -0.2], [Math.cos(b) * 0.485, Math.sin(b) * 0.625, -0.2], 0.036);
    }
    S.add('sph', GOLD, [0, 0.64, -0.2], 0.045);
    // Lampe mit Arm und Käfig
    D.stab(S, HOLZD, [0.48, 0.55, 0.02], [0.48, 0.73, 0.02], 0.022);
    D.stab(S, HOLZD, [0.48, 0.72, 0.02], [0.36, 0.72, 0.05], 0.022);
    D.laterneKaefig(S, 0.48, 0.6, 0.02, 0.085);
    S.add('disc', STEIND, [0.48, 0.02, 0.02], [0.08, 0.04, 0.08]);
    // Kissen, Korb, Futter
    S.add('sph', 0xff7ab0, [-0.45, 0.05, 0.1], [0.13, 0.055, 0.11]);
    S.add('torus', CREME, [-0.45, 0.05, 0.1], [0.128, 0.108, 0.09], [Math.PI / 2, 0, 0]);
    D.korb(S, -0.36, 0, 0.36, 0.085);
    feder(S, 0.3, 0.1, 0.36, 0xff7ab0, -0.5);
    feder(S, -0.14, 0.12, 0.4, CREME, 1.1);
    schale(S, 0.42, 0.34, 0.08, 1.7);
    D.fass(S, 0.5, 0, -0.26, 0.075, 0.17, { inhalt: 0xfff6e0 });
    for (const [x, z] of [[-0.55, -0.18], [0.1, 0.52], [0.56, 0.18], [-0.2, 0.5]]) D.grasbueschel(S, x, z);
    D.blume(S, -0.54, 0.26, GOLD); D.blume(S, 0.56, 0.4, 0xffffff);
  } else {
    const big = st >= 4, r = big ? 0.62 : 0.52, bz = -0.12, ys = r * (big ? 1 : 0.95);
    D.steinRing(S, CREME, 0, bz, r, 0.01, 0.23, { reihe: 0.105, aussparen: (a) => Math.abs(a) < 0.42 });
    // Schuppen auf der Kuppel (vorn die Tür frei)
    const reihen = big ? 5 : 4;
    for (let j = 0; j < reihen; j++) {
      const e = 0.2 + (j / reihen) * 1.12;
      const n = Math.max(7, Math.round((TAU * r * Math.cos(e)) / 0.19));
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) * 0.5) / n) * TAU;
        if (j < 2 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.45) continue;
        S.push([0, 0.24 + Math.sin(e) * ys * 1.005, bz], 1, [0, a, 0]);
        S.add('octa', (i + j) % 3 ? 0xc579c8 : 0xe39fe4, [0, 0, Math.cos(e) * r * 1.005], [0.062, 0.078, 0.022], [-e, 0, 0]);
        S.pop();
      }
    }
    // Torbogen aus Steinen, Türfugen, Laternen
    for (let i = 0; i <= 8; i++) {
      const a = -0.25 + (i / 8) * (Math.PI + 0.5);
      S.add('box', CREME, [-Math.cos(a) * 0.23, 0.2 + Math.sin(a) * 0.29, bz + r + 0.012], [0.085, 0.052, 0.06], [0, 0, Math.PI / 2 - a], i % 2 ? 0.86 : 1.04);
    }
    for (const x of [-0.07, 0, 0.07]) S.add('box', HOLZD, [x, 0.19, bz + r + 0.047], [0.012, 0.34 - Math.abs(x), 0.008]);
    for (const s of [-1, 1]) {
      D.stab(S, HOLZD, [s * 0.34, 0, bz + r + 0.06], [s * 0.34, 0.3, bz + r + 0.06], 0.028);
      D.laterneKaefig(S, s * 0.34, 0.36, bz + r + 0.06, 0.045);
      // runde Fenster an den Seiten
      S.push([0, 0, bz], 1, [0, s * 0.95, 0]);
      S.glow('disc', WARM, 1.15, [0, 0.13, r + 0.016], [0.062, 0.016, 0.062], [Math.PI / 2, 0, 0]);
      S.add('torus', big ? GOLD : HOLZD, [0, 0.13, r + 0.028], [0.066, 0.066, 0.2]);
      S.add('box', HOLZD, [0, 0.13, r + 0.028], [0.12, 0.012, 0.01]);
      S.add('box', HOLZD, [0, 0.13, r + 0.028], [0.012, 0.12, 0.01]);
      S.pop();
    }
    S.add('torus', big ? GOLD : HOLZD, [0, 0.015, bz], [r + 0.022, r + 0.022, 0.4], [Math.PI / 2, 0, 0]);
    for (let i = 0; i < 6; i++) S.add('box', HOLZ, [-0.14 + i * 0.056, 0.043, bz + r + 0.06], [0.048, 0.008, 0.138], null, i % 2 ? 1.1 : 0.92);
    if (big) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; S.add('cone', GOLD, [Math.sin(a) * 0.13, 0.24 + r + 0.02, bz + Math.cos(a) * 0.13], [0.028, 0.11, 0.028], [Math.cos(a) * 0.35, 0, -Math.sin(a) * 0.35]); }
      for (const s of [-1, 1]) {
        const x = s * (r + 0.12);
        S.add('torus', GOLD, [x, 0.01, bz - 0.05], [0.265, 0.265, 0.4], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 8; i++) { // Rippen der Nebenkuppel
          const a = (i / 8) * TAU;
          let vor = null;
          for (let j = 0; j <= 5; j++) {
            const e = (j / 5) * (Math.PI / 2), p = [x + Math.sin(a) * Math.cos(e) * 0.263, Math.sin(e) * 0.303, bz - 0.05 + Math.cos(a) * Math.cos(e) * 0.263];
            if (vor) D.stab(S, 0xe39fe4, vor, p, 0.018);
            vor = p;
          }
        }
        S.add('sph', GOLD, [x, 0.315, bz - 0.05], 0.04);
      }
    }
    zweige(S, 0.06, bz + r + 0.3, 0.25, 22);
    zweige(S, 0.4, bz + r + 0.12, 0.14, 12);
    schale(S, -0.46, bz + r + 0.02, 0.07, 2.4);
    feder(S, 0.34, 0.07, bz + r + 0.4, 0xbfe9ff, 0.7);
    D.korb(S, -0.55, 0, 0.36, 0.085);
    for (const [x, z] of [[-0.74, 0.12], [0.72, 0.18], [-0.26, bz + r + 0.42], [0.52, bz + r + 0.28]]) D.grasbueschel(S, x, z);
    D.blume(S, 0.66, 0.36, 0xff7ab0); D.blume(S, -0.7, 0.28, 0xffffff); D.blume(S, -0.62, 0.48, GOLD);
  }
}

// ---------------------------------------------------------------- Prachtstufen (ab Stufe 5 der Zählung 0–9)

export function prachtFein(S, stage, stars, farbe, top) {
  if (stage >= 5) {
    for (let i = 0; i < 34; i++) { // Randplatten und Edelsteine am Goldsockel
      const a = (i / 34) * TAU;
      S.add('box', GOLD, [Math.sin(a) * 0.905, 0.028, Math.cos(a) * 0.766], [0.13, 0.026, 0.04], [0, Math.atan2(Math.sin(a) * 0.78, Math.cos(a) * 0.92), 0], i % 2 ? 0.8 : 1.12);
      if (i % 3 === 0) S.add('octa', farbe, [Math.sin(a) * 0.905, 0.05, Math.cos(a) * 0.766], [0.024, 0.02, 0.024]);
    }
    S.add('disc', STEIN, [0.62, 0.035, 0.5], [0.065, 0.07, 0.065]);
    S.add('sph', GOLD, [0.62, 0.815, 0.5], 0.042);
    S.add('roof', farbe, [0.89, 0.7, 0.5], [0.056, 0.09, 0.008], [0, Math.PI / 4, -Math.PI / 2]);
    for (const s of [-1, 1]) S.add('box', GOLD, [0.74, 0.7 + s * 0.082, 0.5], [0.23, 0.016, 0.028]);
    S.add('octa', GOLD, [0.73, 0.7, 0.514], [0.04, 0.05, 0.01]);
  }
  if (stage >= 6) for (const sx of [-1, 1]) {
    const x = sx * 0.55;
    S.add('disc', STEIN, [x, 0.035, 0.7], [0.06, 0.07, 0.06]);
    S.add('cone', EISEN, [x, 0.635, 0.7], [0.09, 0.07, 0.09], null, 1.2);
    S.add('sph', GOLD, [x, 0.68, 0.7], 0.022);
    S.add('disc', EISEN, [x, 0.468, 0.7], [0.066, 0.02, 0.066], null, 1.2);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; S.add('box', EISEN, [x + Math.cos(a) * 0.068, 0.54, 0.7 + Math.sin(a) * 0.068], [0.009, 0.13, 0.009]); }
  }
  if (stage >= 7) for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.78;
    S.glow('cone', GOLD, 1.3, [Math.cos(a) * 0.09, top + 0.13, Math.sin(a) * 0.09], [0.022, 0.13, 0.022], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5]);
  }
  if (stage >= 8) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; S.glow('octa', farbe, 1.5, [Math.cos(a) * 0.262, top + 0.28, Math.sin(a) * 0.262], 0.028); }
  if (stage >= 9) for (const [x, z] of [[-0.78, -0.6], [0.78, -0.6], [-0.78, 0.6], [0.78, 0.6]]) {
    S.add('box', STEIN, [x, 0.035, z], [0.17, 0.07, 0.17]);
    for (const y of [0.11, 0.54]) S.add('box', CREME, [x, y, z], [0.128, 0.028, 0.128], null, 0.95);
    for (const y of [0.22, 0.33, 0.44]) S.glow('octa', farbe, 1.25, [x, y, z + 0.052], [0.018, 0.034, 0.008]);
  }
  for (let i = 0; i < stars; i++) S.add('disc', STEIND, [(i - (stars - 1) / 2) * 0.17, 0.028, 0.84], [0.052, 0.03, 0.052]);
}

// ---------------------------------------------------------------- Zierbauwerke (art 0–4)

export function paketFein(S, art, st, tuerme) {
  if (art === 0) { // Rosen: Steinfassung, Blätter, Blütenkränze
    for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU; S.add('ico', i % 2 ? STEIN : STEIND, [Math.cos(a) * 0.5, 0.05, Math.sin(a) * 0.4], [0.055, 0.04, 0.05], [0, a, 0], 1.08); }
    for (let i = 0; i < [0, 3, 7, 11, 14][st]; i++) {
      const a = i * 2.4, f = 0.08 + 0.026 * i, x = Math.cos(a) * f, z = Math.sin(a) * f * 0.8;
      for (const s of [-1, 1]) S.add('octa', 0x58c466, [x + s * 0.035, 0.15, z], [0.04, 0.01, 0.022], [0, a, s * 0.5]);
      for (let k = 0; k < 5; k++) { const w = (k / 5) * TAU + a; S.add('ico', 0xc0164a, [x + Math.cos(w) * 0.07, 0.295, z + Math.sin(w) * 0.07], [0.038, 0.022, 0.038], [0, -w, 0.3]); }
    }
    if (st >= 3) for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; const x = -Math.cos(a) * 0.5, y = 0.1 + Math.sin(a) * 0.75; S.add('ico', i % 2 ? 0x58c466 : 0xff2a5a, [x, y, 0.04], 0.045); }
    if (st >= 4) for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU; S.glow('sph', 0xff5a8a, 1.1, [Math.cos(a) * 0.24, 1.06, Math.sin(a) * 0.2], [0.11, 0.07, 0.1]); }
  } else if (art === 1) { // Brunnen: Randsteine und Zierrinnen
    D.steinRing(S, STEIN, 0, 0, 0.43, 0.0, 0.2, { reihe: 0.1 });
    for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; S.add('box', CREME, [Math.sin(a) * 0.41, 0.215, Math.cos(a) * 0.38], [0.17, 0.035, 0.085], [0, a, 0], i % 2 ? 0.95 : 0.82); }
    for (let k = 1; k < Math.min(3, st); k++) { const r = 0.26 - k * 0.06; S.add('torus', GOLD, [0, 0.45 + k * 0.3, 0], [r, r * 0.92, 0.2], [Math.PI / 2, 0, 0]); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; S.glow('box', 0xbfeaff, 1.1, [Math.cos(a) * r, 0.33 + k * 0.3, Math.sin(a) * r * 0.9], [0.018, 0.17, 0.018]); } }
  } else if (art === 2) { // Achterbahn: Schwellen, Stützen, Wagen
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; S.add('box', CREME, [Math.cos(a) * 0.9, 1.25 + Math.sin(a) * 0.9, 0], [0.04, 0.02, 0.26], [0, 0, a + Math.PI / 2]); }
    for (const s of [-0.7, 0, 0.7]) { S.add('box', STEIND, [s, 0.04, 0], [0.18, 0.08, 0.18]); D.stab(S, EISEN, [s - 0.14, 0.02, 0.08], [s, 0.45, 0], 0.025, 1.4); D.stab(S, EISEN, [s + 0.14, 0.02, 0.08], [s, 0.45, 0], 0.025, 1.4); }
    S.push([0.36, 0.44, 0], 1, [0, 0, 0.42]);
    S.add('box', BLAU, [0, 0.07, 0], [0.3, 0.13, 0.2]);
    S.add('box', GOLD, [0, 0.14, 0], [0.32, 0.022, 0.22]);
    for (const x of [-0.07, 0.07]) { S.add('sph', 0xf2a65a, [x, 0.19, 0], 0.055); for (const sz of [-1, 1]) S.add('disc', EISEN, [x * 1.4, 0, sz * 0.1], [0.04, 0.03, 0.04], [Math.PI / 2, 0, 0]); }
    S.pop();
  } else if (art === 3) { // Drachenhort: Münzen, Truhe, Gesicht und Pranken
    for (let i = 0; i < 26; i++) { const a = i * 2.4, f = 0.2 + (i % 7) * 0.065; S.add('disc', GOLD, [Math.cos(a) * f, 0.015 + (0.62 - f) * 0.42, Math.sin(a) * f * 0.88], [0.04, 0.01, 0.04], [(i % 3) * 0.3, i, 0.3], i % 2 ? 1.1 : 0.85); }
    D.kiste(S, 0.52, 0, 0.34, 0.17, 0.4, HOLZD);
    S.add('box', GOLD, [0.52, 0.18, 0.34], [0.14, 0.03, 0.14], [0, 0.4, 0]);
    for (const s of [-1, 1]) {
      S.add('sph', TUSCHE, [-0.18 + s * 0.07, 1.05, 0.285], 0.016);
      S.add('cone', CREME, [-0.18 + s * 0.09, 1.19, 0.06], [0.032, 0.11, 0.032], [0, 0, -s * 0.4]);
      S.add('sph', 0x3a9a48, [s * 0.16 - 0.04, 0.55, 0.2], [0.08, 0.055, 0.09]);
      for (const k of [-1, 0, 1]) S.add('cone', CREME, [s * 0.16 - 0.04 + k * 0.035, 0.545, 0.29], [0.012, 0.045, 0.012], [Math.PI / 2, 0, 0]);
    }
    for (let i = 0; i < 5; i++) S.add('cone', 0xffcf3a, [0.06 + i * 0.06, 0.93 - i * 0.085, -0.16 - i * 0.03], [0.035, 0.085, 0.035]);
    for (let i = 0; i < 6; i++) S.add('sph', 0x4cbf5a, [0.24 + i * 0.07, 0.62 - i * 0.07, -0.08 + i * 0.05], 0.09 - i * 0.012);
  } else { // Kristallpalast: Wolkenfuß, Goldfassung, Fenster
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; S.add('sph', 0xffffff, [Math.cos(a) * 0.55, -0.1, Math.sin(a) * 0.46], [0.23, 0.13, 0.2], null, 1.25); }
    S.add('torus', GOLD, [0, 0.07, 0], [0.69, 0.59, 0.5], [Math.PI / 2, 0, 0]);
    for (const [dx, h] of tuerme) {
      S.add('torus', GOLD, [dx, 0.16, 0], [0.13, 0.13, 0.28], [Math.PI / 2, 0, 0]);
      for (const f of [0.34, 0.66]) S.glow('box', 0xffffff, 1.3, [dx, h * f, 0.14 - Math.abs(f - 0.5) * 0.1], [0.035, 0.07, 0.02]);
    }
  }
}

// ---------------------------------------------------------------- Häuschen am Rand und Bauten der hohen Inselstufen

export function hausKleinFein(S, dach) {
  S.add('box', STEIND, [0, 0.018, 0], [0.37, 0.036, 0.33]);
  S.add('box', HOLZD, [0.11, 0.09, 0.154], [0.075, 0.17, 0.012]);
  for (const s of [-1, 1]) {
    S.add('box', HOLZD, [s * 0.056, 0.14, 0.163], [0.014, 0.16, 0.012]);
    S.add('box', HOLZD, [0, 0.14 + s * 0.073, 0.163], [0.12, 0.014, 0.012]);
    S.add('box', HOLZD, [s * 0.168, 0.16, 0.148], [0.022, 0.32, 0.022]);
  }
  S.add('box', HOLZD, [0, 0.14, 0.165], [0.008, 0.14, 0.006]);
  S.add('box', dach, [0, 0.318, 0], [0.37, 0.022, 0.33], null, 0.72);
  S.add('box', STEIND, [-0.09, 0.46, -0.04], [0.05, 0.14, 0.05]);
  S.add('sph', 0xffcf3a, [0, 0.575, 0], 0.022);
}

export function ausbauFein(S, gold, at) {
  if (gold >= 4) for (const a of [2.85, TAU - 2.85]) { // Wehrtürme: Quader und Zinnen
    const [x, z] = at(a, 0.95);
    D.steinRing(S, STEIN, x, z, 0.34, 0.0, 1.38, { reihe: 0.23 });
    for (let i = 0; i < 8; i++) { const b = (i / 8) * TAU; S.add('box', STEIN, [x + Math.sin(b) * 0.36, 1.59, z + Math.cos(b) * 0.36], [0.11, 0.13, 0.08], [0, b, 0]); }
    S.add('sph', GOLD, [x, 2.23, z], 0.05);
  }
  if (gold >= 6) { // Windmühle: Sprossen an den Flügeln, Tür
    const [x, z] = at(-2.55, 1.0);
    for (let k = 0; k < 4; k++) { const w = (k * Math.PI) / 2 + 0.4; for (const f of [0.32, 0.5, 0.68]) S.add('box', CREME, [x + Math.cos(w) * f - Math.sin(w) * 0.1, 1.05 + Math.sin(w) * f + Math.cos(w) * 0.1, z + 0.3], [0.03, 0.2, 0.025], [0, 0, w]); }
    D.tuerBeschlag(S, x, 0.0, z + 0.262, 0.14, 0.26);
    S.add('box', HOLZD, [x, 0.14, z + 0.258], [0.14, 0.27, 0.01]);
  }
  if (gold >= 8) { // Leuchtturm: Galerie
    const [x, z] = at(1.2, 1.03);
    S.add('disc', STEIND, [x, 1.81, z], [0.25, 0.035, 0.25]);
    for (let i = 0; i < 10; i++) { const b = (i / 10) * TAU; S.add('box', EISEN, [x + Math.sin(b) * 0.23, 1.89, z + Math.cos(b) * 0.23], [0.018, 0.13, 0.018]); }
    S.add('torus', EISEN, [x, 1.955, z], [0.23, 0.23, 0.14], [Math.PI / 2, 0, 0]);
    S.add('sph', GOLD, [x, 2.43, z], 0.04);
  }
  if (gold >= 11) { // Sternwarte: Quader, Kuppelrippen
    const [x, z] = at(2.05, 1.0);
    D.steinRing(S, STEIN, x, z, 0.42, 0.0, 0.58, { reihe: 0.19 });
    for (let i = 0; i < 4; i++) S.add('torus', GOLD, [x, 0.6, z], [0.425, 0.425, 0.14], [0, (i * Math.PI) / 4, 0]);
    S.add('torus', GOLD, [x, 0.6, z], [0.43, 0.43, 0.4], [Math.PI / 2, 0, 0]);
  }
}
