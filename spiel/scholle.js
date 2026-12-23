// Etappe 3: die neuen Teile der Scholle (Haus, Anleger, Mine, freie Plätze, Berufs-Ecke, Neben-Schollen) und die
// Schilder mit Name und Stufe. Gezeichnet wird in den Baukasten von islands.js (ein festes Netz je Insel).
// Echte Spieler haben immer `ausbau` (auch leer: freie Plätze mit Chatwort). Ohne (Platzhalter) nur die Gebäude-Schilder.
import * as THREE from 'three';
import * as D from './detail.js';

const TAU = Math.PI * 2;
// Auf der Hauptscholle: Monster, Haus, Futterlager, Wachturm (und Anleger am Rand). Alles andere hat eine eigene
// Scholle mit Brücke. Plätze als Anteil von Radius (x) und Tiefe (z).
export const ORTE = { haus: [0, -0.56], ecke: [-0.52, -0.4] };
export const ORTE_HAUPT = { futter: [-0.6, 0.2], turm: [0.56, 0.24] };
export const ORTE_TIERE = { pet: [0.08, 0.64], visitor: [0.38, 0.62] };
/** Winkel des Anlegers am Rand (ohne eigene Schollen steht dort der Steg). */
export const ANLEGER_A = 0.92;
export const ANLEGER_NEU = 0.66; // vorn rechts, frei sichtbar; der Platz daneben rückt etwas nach hinten
/** Die Hauptscholle ist so groß, dass nichts aufeinander steht, und nicht größer, damit die Neben-Schollen ins Bild passen. */
export const radiusHaupt = (a, stufen) => 5.2 + Math.min(12, a?.haus || 0) * 0.11 + Math.min(0.6, stufen / 150);
/**
 * Die Neben-Schollen, jedes Zusatzgebäude auf seiner eigenen. Drei Höhen: hinten geht es die Treppe hoch, seitlich
 * eben, vorn hinunter. `von` = Winkel der Brücke am Rand der Hauptscholle (0 = vorn). `bau` = Gebäude-Nummer.
 * Der Beruf bekommt seine Scholle erst, wenn er gewählt ist.
 */
export function inseln(L, a = null) {
  const { R, rz } = L;
  const hinten = -rz - 3.4, seite = R + 3.4, vorn = rz * 0.2 + 1.2, mitte = -rz * 0.45;
  const liste = [
    { art: 'schmiede', bau: 2, x: -R * 1.05, y: 2.4, z: hinten, von: -2.5 },
    { art: 'brut', bau: 4, x: R * 1.05, y: 2.4, z: hinten, von: 2.5 },
    { art: 'mine', x: -seite, y: 0, z: mitte, von: -1.85 },
    { art: 'platz2', x: R + 2.9, y: 0.2, z: -rz * 1.02, von: 2.18 }, // hinten rechts
    { art: 'training', bau: 1, x: -R - 2.9, y: -1.0, z: vorn, von: -0.86 },
    { art: 'platz1', x: R + 3.4, y: -0.8, z: rz * 0.1, von: 1.5 }, // rechts, neben dem Anleger
  ];
  if (a?.beruf) liste.push({ art: 'beruf', x: 0, y: 3.6, z: -rz - 4.6, von: Math.PI });
  return liste;
}
/** Größe einer Neben-Scholle: wächst mit den Stufen darauf. */
export const groesse = (stufen) => 1.3 + Math.min(1.0, Math.sqrt(Math.max(0, stufen)) * 0.3);
/** Winkel des Wasserfalls, wenn es Neben-Schollen gibt: vorn in der Mitte, damit keine Scholle darin hängt. */
export const FALL_NEU = -0.34;

const NAMEN = {
  markt: 'Markt', muehle: 'Mühle', brunnen: 'Brunnen',
  schuerfer: 'Schürfer', gaertner: 'Gärtner', kapitaen: 'Kapitän', zaehmer: 'Zähmer',
  gebaeude: ['Futterlager', 'Trainingsplatz', 'Schmiede', 'Wachturm', 'Brutkammer'],
  schollen: ['Tiergehege', 'Aussichtsturm', 'Festplatz'],
};
const EISEN = 0x4a4860;
const HOLZ = 0xb9824f, HOLZD = 0x8a5a36, STEIN = 0xa3a1ba, STEIND = 0x7c7a94, CREME = 0xf4e6c4, ROT = 0xe2504a,
  BLAU = 0x4d7fe0, LILA = 0x7a5cd6, GOLD = 0xffcf3a, STROH = 0xe8c860, WARM = 0xffd98a, WEISS = 0xffffff;

export const hatAusbau = (a) => !!a;
/** Schlüssel für den Zwischenspeicher der Netze. */
export const ausbauKey = (a) => (hatAusbau(a) ? [a.haus, a.hafen, a.stollen, a.markt, a.muehle, a.brunnen, a.scholle, a.beruf, (a.plaetze || []).join('+')].map((x) => x || 0).join('.') : '');
const stufe = (a, k, max) => Math.max(0, Math.min(max, Math.floor(a?.[k] || 0)));
const plaetze = (a) => (a?.plaetze || []).filter((p) => stufe(a, p, 5) > 0).slice(0, 2);
const ort = (L, [x, z]) => [x * L.R, z * L.rz];
/** Kreise, in denen keine Pflanzen stehen dürfen. */
export function sperren(L, a) {
  if (!hatAusbau(a)) return [];
  return [[...ort(L, ORTE.haus), 1.2], [...ort(L, ORTE.ecke), 0.9]];
}

// ---------------------------------------------------------------- Bauteile
const block = (S, col, x, y, z, w, h, d, k = 1) => S.add('box', col, [x, y + h / 2, z], [w, h, d], null, k);
function dach(S, col, x, y, z, w, h, d, k = 1) {
  S.push([x, y, z], [w / 1.414, h, d / 1.414]);
  S.add('roof', col, [0, 0.5, 0], 1, [0, Math.PI / 4, 0], k);
  S.pop();
}
/** Dach mit Traufe und Knauf: wirkt gleich viel weniger wie ein Klotz. */
function haube(S, col, x, y, z, w, h, d, knauf = GOLD) {
  block(S, col, x, y - 0.02, z, w + 0.06, 0.09, d + 0.06, 0.7);
  dach(S, col, x, y + 0.04, z, w, h, d, 1.08);
  S.glow('sph', knauf, 1.1, [x, y + 0.04 + h, z], 0.06);
  if (S.fein) D.ziegel(S, col, x, y + 0.04, z, w, h, d, { k: 1.08, knauf: null, breit: w > 0.9 ? 0.13 : 0.1 });
}
const licht = (S, x, y, z) => S.glow('box', WARM, 1.2, [x, y, z], [0.13, 0.17, 0.03]);
/** Fenster mit Rahmen, Sprosse und (auf Wunsch) Blumenkasten. */
function fenster(S, x, y, z, blumen = false) {
  block(S, WEISS, x, y - 0.13, z, 0.21, 0.26, 0.03);
  licht(S, x, y, z + 0.015);
  block(S, HOLZD, x, y - 0.11, z + 0.03, 0.025, 0.22, 0.01);
  if (S.fein) D.fensterRahmen(S, x, y, z + 0.016, 0.13, 0.17, { scheibe: false });
  if (!blumen) return;
  block(S, HOLZD, x, y - 0.2, z + 0.05, 0.26, 0.07, 0.1);
  for (const [dx, c] of [[-0.08, ROT], [0, GOLD], [0.08, 0xff7ab0]]) S.add('sph', c, [x + dx, y - 0.12, z + 0.08], 0.05);
  if (S.fein) for (const dx of [-0.11, -0.04, 0.04, 0.11]) S.add('ico', 0x58c466, [x + dx, y - 0.135, z + 0.09], [0.028, 0.02, 0.028]);
}
function tuer(S, x, y, z) {
  block(S, CREME, x, y, z, 0.3, 0.4, 0.03);
  block(S, HOLZD, x, y, z + 0.02, 0.22, 0.34, 0.03);
  S.add('disc', HOLZD, [x, y + 0.34, z + 0.02], [0.11, 0.03, 0.11], [Math.PI / 2, 0, 0]);
  S.glow('sph', GOLD, 1.2, [x + 0.06, y + 0.17, z + 0.05], 0.028);
  block(S, STEIN, x, y, z + 0.12, 0.36, 0.05, 0.18);
  if (S.fein) {
    D.tuerBeschlag(S, x, y, z + 0.036, 0.22, 0.34, { knauf: false });
    block(S, STEIND, x, y, z + 0.23, 0.28, 0.025, 0.07);
  }
}
function fahne(S, col, x, y, z, h = 0.45) {
  block(S, HOLZD, x, y, z, 0.035, h, 0.035);
  S.add('box', col, [x + 0.14, y + h - 0.09, z], [0.26, 0.15, 0.025]);
  S.glow('sph', GOLD, 1.1, [x, y + h + 0.02, z], 0.035);
  if (S.fein) {
    S.add('roof', col, [x + 0.31, y + h - 0.09, z], [0.075, 0.09, 0.008], [0, Math.PI / 4, -Math.PI / 2]);
    for (const s of [-1, 1]) S.add('box', GOLD, [x + 0.14, y + h - 0.09 + s * 0.07, z], [0.26, 0.016, 0.032]);
    S.add('octa', GOLD, [x + 0.13, y + h - 0.09, z + 0.016], [0.035, 0.045, 0.01]);
  }
}
function kamin(S, x, y, z) {
  block(S, ROT, x, y, z, 0.16, 0.45, 0.16, 0.75);
  block(S, STEIND, x, y + 0.45, z, 0.21, 0.07, 0.21);
  for (let i = 0; i < 3; i++) S.add('sph', WEISS, [x + i * 0.07, y + 0.66 + i * 0.2, z], 0.08 + i * 0.035);
  if (S.fein) {
    D.steine(S, 0xb0584a, x, y, z + 0.08, 0.16, 0.45);
    for (const dx of [-0.045, 0.045]) block(S, 0xb0584a, x + dx, y + 0.52, z, 0.055, 0.08, 0.055);
  }
}
function busch(S, x, z, blume) {
  S.add('ico', 0x3fa04c, [x, 0.13, z], [0.17, 0.15, 0.17]);
  if (blume) for (const [dx, dy, dz] of [[-0.07, 0.24, 0.07], [0.09, 0.2, 0.09], [0, 0.28, -0.03]]) S.add('sph', blume, [x + dx, dy, z + dz], 0.045);
  if (S.fein) {
    for (let i = 0; i < 7; i++) { const a = i * 2.4; S.add('ico', 0x58c466, [x + Math.cos(a) * 0.13, 0.15 + (i % 3) * 0.05, z + Math.sin(a) * 0.13], [0.065, 0.045, 0.065], [a, a, 0], 1.08); }
    D.grasbueschel(S, x + 0.17, z + 0.12);
  }
}
function zaun(S, col, w, z) {
  for (let x = -w / 2; x <= w / 2 + 0.001; x += w / 8) if (Math.abs(x) > 0.2) block(S, col, x, 0, z, 0.05, 0.22, 0.05);
  for (const s of [-1, 1]) block(S, col, s * (w / 4 + 0.1), 0.13, z, w / 2 - 0.2, 0.04, 0.03);
  if (!S.fein) return;
  for (let x = -w / 2; x <= w / 2 + 0.001; x += w / 8) if (Math.abs(x) > 0.2) S.add('roof', col, [x, 0.245, z], [0.035, 0.05, 0.035], [0, Math.PI / 4, 0]);
  for (const s of [-1, 1]) block(S, col, s * (w / 4 + 0.1), 0.06, z, w / 2 - 0.2, 0.028, 0.022);
}
function laterne(S, x, z) {
  block(S, STEIND, x, 0, z, 0.05, 0.42, 0.05);
  S.glow('sph', WARM, 1.5, [x, 0.47, z], 0.075);
  if (S.fein) {
    block(S, STEIN, x, 0, z, 0.11, 0.05, 0.11);
    S.add('cone', STEIND, [x, 0.575, z], [0.095, 0.07, 0.095]);
    S.add('disc', STEIND, [x, 0.4, z], [0.07, 0.022, 0.07]);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.78; S.add('box', STEIND, [x + Math.cos(a) * 0.073, 0.475, z + Math.sin(a) * 0.073], [0.01, 0.14, 0.01]); }
  }
}
function turm(S, wand, kappe, x, y, z, r, h, mitFahne) {
  S.add('cyl', wand, [x, y + h / 2, z], [r, h, r]);
  S.add('disc', wand, [x, y + 0.06, z], [r * 1.2, 0.12, r * 1.2], null, 0.8);
  S.add('disc', WEISS, [x, y + h, z], [r * 1.22, 0.1, r * 1.22]);
  S.add('cone', kappe, [x, y + h + r * 1.2, z], [r * 1.35, r * 2.3, r * 1.35]);
  licht(S, x, y + h * 0.62, z + r);
  if (mitFahne) fahne(S, mitFahne, x, y + h + r * 2.3, z, 0.34);
  else S.glow('sph', GOLD, 1.2, [x, y + h + r * 2.4, z], 0.05);
  if (S.fein) {
    D.steinRing(S, wand, x, z, r, y + 0.12, y + h - 0.05, { reihe: 0.17, aussparen: (a, py) => Math.abs(a) < 0.5 && Math.abs(py - y - h * 0.62) < 0.15 });
    D.kegelZiegel(S, kappe, x, y + h + r * 0.05, z, r * 1.35, r * 2.3);
    D.fensterRahmen(S, x, y + h * 0.62, z + r + 0.012, 0.12, 0.16, { scheibe: false });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; block(S, wand, x + Math.sin(a) * r * 1.15, y + h + 0.05, z + Math.cos(a) * r * 1.15, r * 0.3, 0.07, r * 0.3, 0.92); }
  }
}
function wolke(S, x, y, z, s) {
  for (const [dx, k] of [[-0.6, 0.7], [0, 1], [0.6, 0.75]]) S.add('sph', WEISS, [x + dx * s, y, z], [s * 0.55 * k, s * 0.35 * k, s * 0.45 * k]);
  if (S.fein) for (const [dx, dy, dz, k] of [[-0.3, 0.2, 0.1, 0.6], [0.32, 0.18, 0.12, 0.55], [0, -0.02, 0.32, 0.5]]) S.add('sph', WEISS, [x + dx * s, y + dy * s, z + dz * s], [s * 0.42 * k, s * 0.32 * k, s * 0.36 * k]);
}
const stern = (S, x, y, z, r, col = GOLD) => S.glow('octa', col, 1.35, [x, y, z], [r, r * 1.5, r * 0.6]);
/** Säulen, Geländer und Dach eines Balkons bzw. Vorbaus. */
function vorbau(S, col, y, z, w, h) {
  for (const s of [-1, -0.34, 0.34, 1]) block(S, col, (s * w) / 2, y, z, 0.07, h, 0.07);
  block(S, col, 0, y + h, z - 0.05, w + 0.14, 0.08, 0.24);
  if (S.fein) for (const s of [-1, -0.34, 0.34, 1]) {
    block(S, col, (s * w) / 2, y, z, 0.11, 0.045, 0.11, 0.9);
    block(S, col, (s * w) / 2, y + h - 0.04, z, 0.11, 0.04, 0.11, 0.9);
  }
}

/** Haus, Stufe 1 (Zelt) bis 12 (Wolkenpalast). Jede Stufe hat eine eigene Silhouette und etwas Neues. */
const hausHoehen = new Map();
/** Wie hoch das Haus der Stufe n ragt (gemessen am Bauplan), damit sein Schild darüber steht. */
export function hausHoehe(Sculpt, n) {
  if (!hausHoehen.has(n)) {
    const S = new Sculpt();
    S.push([0, 0, 0], 1.2);
    haus(S, n);
    S.pop();
    let h = 0;
    for (const g of Object.values(S.geos())) if (g) { g.computeBoundingBox(); h = Math.max(h, g.boundingBox.max.y); g.dispose(); }
    hausHoehen.set(n, h);
  }
  return hausHoehen.get(n);
}

export function haus(S, n) {
  S.push([0, 0, 0], 1 + Math.min(n, 9) * 0.025);
  if (n === 1) {
    S.add('cone', ROT, [-0.1, 0.5, 0], [0.62, 1.0, 0.62]);
    S.add('cone', CREME, [-0.1, 0.74, 0], [0.34, 0.54, 0.34]);
    S.add('cone', 0x3a2030, [-0.1, 0.24, 0.47], [0.2, 0.48, 0.1]);
    fahne(S, GOLD, -0.1, 0.9, 0, 0.4);
    for (const w of [0, 2.1, 4.2]) S.add('box', HOLZD, [0.66 + Math.cos(w) * 0.08, 0.05, 0.35 + Math.sin(w) * 0.08], [0.3, 0.07, 0.07], [0, w, 0]);
    S.glow('cone', 0xff8a2a, 1.6, [0.66, 0.2, 0.35], [0.1, 0.28, 0.1]);
    if (S.fein) { // Zeltbahnen, Heringe mit Schnüren, Eingangsklappen, Feuerstelle, Gepäck
      for (let i = 0; i < 10; i++) { const w = (i / 10) * TAU + 0.31; D.stab(S, i % 2 ? CREME : 0xb83a36, [-0.1 + Math.sin(w) * 0.625, 0.012, Math.cos(w) * 0.625], [-0.1, 1.012, 0], 0.016); }
      for (let i = 0; i < 6; i++) { const w = (i / 6) * TAU + 0.9; const fx = -0.1 + Math.sin(w) * 0.86, fz = Math.cos(w) * 0.86; D.stab(S, STROH, [-0.1 + Math.sin(w) * 0.38, 0.4, Math.cos(w) * 0.38], [fx, 0.05, fz], 0.01); S.add('cone', HOLZ, [fx, 0.045, fz], [0.025, 0.09, 0.025]); }
      for (const s of [-1, 1]) D.stab(S, CREME, [-0.1 + s * 0.19, 0.02, 0.6], [-0.1, 0.47, 0.42], 0.04);
      D.stab(S, HOLZD, [-0.1, 0.9, 0], [-0.1, 1.05, 0], 0.05);
      for (let i = 0; i < 8; i++) { const w = (i / 8) * TAU; S.add('ico', i % 2 ? STEIN : STEIND, [0.66 + Math.cos(w) * 0.17, 0.035, 0.35 + Math.sin(w) * 0.17], [0.055, 0.04, 0.05], [0, w, 0]); }
      S.add('cyl', ROT, [-0.66, 0.08, 0.42], [0.08, 0.3, 0.08], [0, 0.5, Math.PI / 2], 0.8);
      for (const dx of [-0.07, 0.07]) S.add('torus', CREME, [-0.66 + dx * 0.88, 0.08, 0.42 - dx * 0.48], [0.084, 0.084, 0.14], [0, 0.5 + Math.PI / 2, 0]);
      D.kiste(S, 0.62, 0, -0.15, 0.17, 0.4); D.sackDetail(S, 0.45, 0, -0.42, 0.95);
      for (const [x, z] of [[-0.8, -0.15], [0.3, 0.72], [0.92, 0.1], [-0.45, 0.72]]) D.grasbueschel(S, x, z);
    }
  } else if (n === 2 || n === 3) {
    const h = n === 2 ? 0.52 : 0.66, w = n === 2 ? 0.95 : 1.15;
    block(S, n === 2 ? HOLZ : HOLZD, 0, 0, 0, w, h, 0.72);
    for (let y = 0.1; y < h; y += 0.14) block(S, n === 2 ? HOLZD : HOLZ, 0, y, 0, w + 0.05, 0.045, 0.76);
    haube(S, n === 2 ? STROH : ROT, 0, h, 0, w + 0.2, 0.6, 0.96);
    tuer(S, -0.16, 0, 0.37);
    fenster(S, 0.27, h * 0.6, 0.38, n === 3);
    if (S.fein) {
      for (const s of [-1, 1]) for (const z of [-0.36, 0.36]) for (let y = 0.05; y < h - 0.03; y += 0.14) S.add('cyl', HOLZD, [s * (w / 2 + 0.01), y + 0.022, z], [0.045, 0.075, 0.045], [0, 0, Math.PI / 2], 1.05);
      for (const s of [-1, 1]) { S.push([s * (w / 2 + 0.028), 0, 0], 1, [0, (s * Math.PI) / 2, 0]); D.fensterRahmen(S, 0, h * 0.55, 0, 0.13, 0.15); S.pop(); }
      D.steine(S, STEIN, -0.46, 0, 0.385, 0.2, 0.09); D.steine(S, STEIN, w / 2 - 0.15, 0, 0.385, 0.3, 0.09);
      D.fass(S, -w / 2 - 0.1, 0, 0.3, 0.08, 0.19);
      D.holzstapel(S, w / 2 + 0.2, 0, 0.3, 0.05, 0.22);
      for (const [x, z] of [[0.34, 0.56], [-0.46, 0.52], [w / 2 + 0.3, -0.3]]) D.grasbueschel(S, x, z);
      D.blume(S, 0.48, 0.5, 0xff7ab0); D.blume(S, 0.12, 0.62, WEISS);
    }
    for (let i = 0; i < 6; i++) S.add('cyl', HOLZ, [w / 2 + 0.2, 0.07 + Math.floor(i / 3) * 0.12, -0.2 + (i % 3) * 0.14], [0.065, 0.3, 0.065], [0, 0, Math.PI / 2]);
    if (n === 3) { kamin(S, 0.32, h + 0.15, -0.1); laterne(S, -0.75, 0.5); busch(S, -0.68, 0.1, ROT); }
  } else if (n <= 5) {
    const wand = n === 4 ? STEIN : CREME, h = n === 4 ? 0.74 : 0.96;
    block(S, STEIND, 0, 0, 0, 1.3, 0.14, 0.84);
    block(S, wand, 0, 0.12, 0, 1.18, h, 0.74);
    if (n === 5) {
      for (const y of [0.14, 0.52, h + 0.06]) block(S, HOLZD, 0, y, 0, 1.22, 0.065, 0.78);
      for (const x of [-0.58, -0.2, 0.2, 0.58]) block(S, HOLZD, x, 0.14, 0.37, 0.065, h - 0.04, 0.03);
      for (const s of [-1, 1]) S.add('box', HOLZD, [s * 0.39, 0.33, 0.38], [0.46, 0.05, 0.02], [0, 0, s * 0.68]);
    } else for (const [x, y] of [[-0.52, 0.2], [0.5, 0.52], [-0.44, 0.66], [0.38, 0.2]]) block(S, STEIND, x, y, 0.37, 0.16, 0.09, 0.02);
    haube(S, n === 4 ? BLAU : ROT, 0, h + 0.12, 0, 1.42, 0.68, 0.98);
    tuer(S, 0, 0.12, 0.38);
    for (const x of [-0.36, 0.36]) fenster(S, x, 0.42, 0.39, true);
    if (n === 5) { for (const x of [-0.36, 0.36]) fenster(S, x, 0.82, 0.39); block(S, CREME, 0, h + 0.28, 0.36, 0.3, 0.26, 0.2); haube(S, ROT, 0, h + 0.54, 0.36, 0.38, 0.24, 0.3); licht(S, 0, h + 0.4, 0.47); }
    if (S.fein) {
      for (const s of [-1, 1]) { S.push([s * 0.59, 0, 0], 1, [0, (s * Math.PI) / 2, 0]); if (n === 4) D.steine(S, STEIN, 0, 0.12, 0, 0.74, h, (px, py) => Math.abs(px) < 0.12 && Math.abs(py - 0.52) < 0.14); D.fensterRahmen(S, 0, 0.52, 0.01, 0.14, 0.17, { laden: n === 4 ? BLAU : ROT }); S.pop(); }
      if (n === 4) D.steine(S, STEIN, 0, 0.14, 0.37, 1.18, h - 0.06, (px, py) => (Math.abs(px) < 0.2 && py < 0.66) || (Math.abs(Math.abs(px) - 0.36) < 0.15 && Math.abs(py - 0.42) < 0.18));
      D.steine(S, STEIN, -0.45, 0, 0.42, 0.4, 0.13); D.steine(S, STEIN, 0.45, 0, 0.42, 0.4, 0.13);
      D.fass(S, -0.68, 0, 0.1, 0.085, 0.2); D.kiste(S, 0.7, 0, 0.05, 0.17, 0.3);
      for (let i = 0; i < 5; i++) D.kiesel(S, (i % 2) * 0.09 - 0.05, 0.62 + i * 0.09, 0.03);
      for (const x of [-0.5, -0.28, 0.3, 0.55]) D.blume(S, x, 0.56, x < 0 ? GOLD : 0xff7ab0);
    }
    kamin(S, 0.4, h + 0.3, -0.12);
    zaun(S, n === 4 ? HOLZ : WEISS, 1.7, 0.72);
    busch(S, -0.82, 0.3, 0xff7ab0); busch(S, 0.82, 0.3, n === 5 ? GOLD : 0);
  } else if (n <= 8) {
    if (n === 8) { // Villa: weiß, zwei Stockwerke, Säulen, Balkon, Brunnen
      block(S, STEIN, 0, 0, 0, 1.75, 0.12, 0.95);
      block(S, 0xfff3dc, 0, 0.12, -0.04, 1.55, 1.05, 0.72);
      block(S, GOLD, 0, 0.64, -0.04, 1.6, 0.05, 0.76);
      haube(S, BLAU, 0, 1.17, -0.04, 1.75, 0.6, 0.96);
      block(S, 0xfff3dc, 0, 1.1, 0.2, 0.6, 0.34, 0.34); haube(S, BLAU, 0, 1.44, 0.2, 0.72, 0.42, 0.5); licht(S, 0, 1.28, 0.38);
      vorbau(S, WEISS, 0.12, 0.5, 1.0, 0.5);
      for (let x = -0.5; x <= 0.5; x += 0.125) block(S, WEISS, x, 0.69, 0.55, 0.025, 0.14, 0.025);
      block(S, WEISS, 0, 0.83, 0.55, 1.06, 0.035, 0.05);
      tuer(S, 0, 0.12, 0.33);
      for (const x of [-0.55, 0.55]) { fenster(S, x, 0.4, 0.33, true); fenster(S, x, 0.92, 0.33); }
      for (const s of [-1, 1]) { busch(S, s * 0.98, 0.4, 0xff7ab0); busch(S, s * 0.98, 0.02, 0); kamin(S, s * 0.55, 1.4, -0.2); }
      if (S.fein) {
        for (const s of [-1, 1]) { S.push([s * 0.775, 0, -0.04], 1, [0, (s * Math.PI) / 2, 0]); for (const y of [0.4, 0.92]) for (const x of [-0.18, 0.18]) D.fensterRahmen(S, x, y, 0.01, 0.13, 0.17); S.pop(); }
        for (let x = -0.7; x <= 0.7; x += 0.1) if (Math.abs(x) > 0.12) block(S, 0xfff3dc, x, 1.1, 0.33, 0.05, 0.05, 0.03, 0.85);
        D.steine(S, STEIN, -0.6, 0, 0.475, 0.5, 0.12); D.steine(S, STEIN, 0.6, 0, 0.475, 0.5, 0.12);
        for (const y of [0.04, 0.075]) block(S, STEIN, 0, y - 0.04, 0.66 - y * 1.6, 0.5, 0.04, 0.09, 1.1 - y);
        D.steinRing(S, STEIN, -0.62, 0.82, 0.2, 0.01, 0.15, { reihe: 0.07 });
        for (let i = 0; i < 6; i++) D.blume(S, 0.3 + i * 0.09, 0.8 + (i % 2) * 0.07, [ROT, GOLD, 0xff7ab0][i % 3]);
      }
      S.add('cyl', STEIN, [-0.62, 0.08, 0.82], [0.2, 0.14, 0.2]); S.glow('disc', 0x7fd4ff, 1, [-0.62, 0.16, 0.82], [0.16, 0.02, 0.16]); S.glow('sph', 0xbfefff, 1.2, [-0.62, 0.34, 0.82], [0.04, 0.12, 0.04]);
    } else {
      const deckel = n === 6 ? ROT : 0xa0522d;
      block(S, STEIND, 0.2, 0, 0, 1.15, 0.12, 0.84);
      block(S, CREME, 0.2, 0.12, 0, 1.05, 0.72, 0.74);
      haube(S, deckel, 0.2, 0.84, 0, 1.28, 0.64, 0.98);
      tuer(S, 0.2, 0.12, 0.38);
      for (const x of [-0.13, 0.53]) fenster(S, x, 0.46, 0.39, true);
      turm(S, STEIN, n === 6 ? LILA : ROT, -0.55, 0, 0.12, 0.27, 1.32, n === 6 ? GOLD : ROT);
      if (S.fein) {
        S.push([0.725, 0, 0], 1, [0, Math.PI / 2, 0]); D.fensterRahmen(S, 0, 0.48, 0.01, 0.14, 0.18, { laden: deckel }); S.pop();
        for (const y of [0.14, 0.8]) block(S, HOLZD, 0.2, y, 0, 1.08, 0.045, 0.77);
        for (const x of [-0.31, 0.71]) block(S, HOLZD, x, 0.16, 0.37, 0.05, 0.66, 0.035);
        D.steine(S, STEIN, -0.08, 0, 0.42, 0.25, 0.11); D.steine(S, STEIN, 0.55, 0, 0.42, 0.3, 0.11);
        D.fass(S, -0.14, 0, 0.56, 0.08, 0.19); D.kiste(S, 0.56, 0, 0.56, 0.16, 0.4);
        for (const [x, z] of [[-0.9, 0.3], [0.9, -0.35], [0.0, 0.7]]) D.grasbueschel(S, x, z);
      }
      kamin(S, 0.55, 1.0, -0.12);
      if (n === 6) { busch(S, 0.92, 0.3, GOLD); laterne(S, 0.82, 0.62); }
      else { // Gutshof: Scheune, Heuballen, Zaun, Brunnen
        block(S, ROT, 0.98, 0, 0.1, 0.5, 0.46, 0.56, 0.9); haube(S, HOLZD, 0.98, 0.46, 0.1, 0.62, 0.36, 0.72);
        block(S, WEISS, 0.98, 0, 0.39, 0.24, 0.3, 0.02); block(S, ROT, 0.98, 0, 0.4, 0.18, 0.26, 0.02);
        for (const [x, z] of [[-0.95, 0.55], [-0.72, 0.68]]) S.add('cyl', STROH, [x, 0.13, z], [0.14, 0.2, 0.14], [0, 0, Math.PI / 2]);
        zaun(S, HOLZ, 2.2, 0.9);
        if (S.fein) {
          D.bretter(S, ROT, 0.98, 0.02, 0.38, 0.48, 0.43, 5);
          block(S, WEISS, 0.98, 0, 0.405, 0.24, 0.3, 0.01); block(S, ROT, 0.98, 0.02, 0.415, 0.19, 0.26, 0.008);
          for (const s of [-1, 1]) S.add('box', WEISS, [0.98, 0.15, 0.425], [0.3, 0.022, 0.008], [0, 0, s * 0.95]);
          D.heuballen(S, -0.75, 0, 0.35, 0.5); D.werkzeug(S, 'gabel', 0.66, 0, 0.5, 0.16);
        }
      }
    }
  } else {
    const [wand, deckel, zier] = [[0xfff3dc, BLAU, GOLD], [0x8e90d8, LILA, 0x7ef0ff], [0xeef6ff, 0x52b4ff, WEISS], [0xfff6d8, GOLD, 0xff7ab0]][n - 9];
    block(S, STEIN, 0, 0, 0, 1.8, 0.14, 1.0);
    block(S, wand, 0, 0.14, -0.05, 1.05, 0.82, 0.68);
    block(S, zier, 0, 0.56, -0.05, 1.09, 0.05, 0.72);
    for (const s of [-1, 1]) turm(S, wand, deckel, s * 0.7, 0.1, 0.14, 0.23, n >= 11 ? 1.25 : 1.05, s < 0 ? ROT : zier);
    turm(S, wand, deckel, 0, 0.86, -0.12, 0.26, n >= 11 ? 1.0 : 0.82, n === 9 ? BLAU : null);
    for (let x = -0.45; x <= 0.45; x += 0.18) block(S, wand, x, 0.96, 0.27, 0.09, 0.12, 0.09);
    tuer(S, 0, 0.14, 0.31);
    for (const x of [-0.33, 0.33]) { fenster(S, x, 0.38, 0.31); fenster(S, x, 0.78, 0.31); S.add('box', deckel, [x * 1.3, 0.62, 0.33], [0.1, 0.34, 0.02]); }
    for (const s of [-1, 1]) busch(S, s * 0.55, 0.62, zier === WEISS ? 0x7fd4ff : zier);
    if (S.fein) { // Schlossmauer, Eckquader, Banner, Freitreppe
      D.steine(S, STEIN, 0, 0, 0.5, 1.8, 0.14, (px) => Math.abs(px) < 0.2);
      for (const s of [-1, 1]) {
        S.push([s * 0.9, 0, 0], 1, [0, (s * Math.PI) / 2, 0]); D.steine(S, STEIN, 0, 0, 0, 1.0, 0.14); S.pop();
        S.push([s * 0.525, 0, -0.05], 1, [0, (s * Math.PI) / 2, 0]); D.steine(S, wand, 0, 0.14, 0, 0.66, 0.8); S.pop();
        for (let i = 0; i < 4; i++) S.add('octa', zier, [s * 0.429, 0.51 + i * 0.075, 0.345], [0.02, 0.028, 0.008]);
      }
      for (let x = -0.45; x <= 0.45; x += 0.18) block(S, zier, x, 1.08, 0.27, 0.105, 0.028, 0.105);
      for (let i = 0; i < 3; i++) block(S, wand, 0, 0, 0.64 - i * 0.07, 0.5 - i * 0.06, 0.045 * (i + 1), 0.07, 0.95 - i * 0.04);
      S.add('torus', GOLD, [0, 0.74, 0.3], [0.09, 0.09, 0.25]); S.glow('disc', 0x7fd4ff, 1.2, [0, 0.74, 0.295], [0.075, 0.015, 0.075], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 4; i++) S.add('box', GOLD, [0, 0.74, 0.305], [0.15, 0.01, 0.008], [0, 0, (i * Math.PI) / 4]);
    }
    if (n === 9) { zaun(S, GOLD, 2.0, 0.82); wolke(S, -0.9, 0.1, 0.55, 0.32); }
    if (n >= 10) { for (const s of [-1, 1]) { turm(S, wand, deckel, s * 0.42, 0.2, -0.42, 0.17, 1.35, null); laterne(S, s * 0.3, 0.75); } }
    if (n === 10) for (const [x, y, r] of [[0, 2.85, 0.14], [-0.55, 2.35, 0.08], [0.6, 2.2, 0.09], [0.95, 1.95, 0.06]]) stern(S, x, y, 0, r);
    if (n >= 11) {
      for (const [x, z, s] of [[-0.85, 0.45, 0.45], [0.85, 0.45, 0.45], [0, 0.68, 0.38], [-0.9, -0.3, 0.4], [0.9, -0.3, 0.4]]) wolke(S, x, 0.09, z, s);
      for (const [r, c] of [[1.3, ROT], [1.2, GOLD], [1.1, 0x6fe06f], [1.0, BLAU]]) S.glow('torus', c, 0.85, [0, 0.5, -0.55], [r, r, 0.9]);
    }
    if (n === 11) stern(S, 0, 2.9, -0.12, 0.13, 0x7fd4ff);
    if (n === 12) {
      S.add('half', GOLD, [0, 0.98, 0.1], [0.36, 0.42, 0.36]);
      S.glow('torus', GOLD, 1.5, [0, 3.0, -0.12], [0.42, 0.42, 0.7], [Math.PI / 2 - 0.35, 0, 0]);
      stern(S, 0, 3.0, -0.12, 0.17);
      for (const s of [-1, 1]) { stern(S, s * 1.15, 1.7, 0.1, 0.09, 0xff8ad0); stern(S, s * 0.95, 0.5, 0.75, 0.1, 0x7fd4ff); }
    }
  }
  S.pop();
}

function schiff(S, x, y, z, s, segel = ROT) {
  S.push([x, y, z], s);
  S.add('sph', CREME, [0, 0.62, 0], [0.66, 0.32, 0.32]);
  for (const [dx, k] of [[-0.3, 0.9], [0.05, 1.01], [0.4, 0.82]]) S.add('sph', segel, [dx, 0.62, 0], [0.07, 0.325 * k, 0.325 * k]);
  S.add('box', segel, [-0.7, 0.62, 0], [0.22, 0.42, 0.05]);
  S.add('box', GOLD, [-0.66, 0.62, 0], [0.18, 0.06, 0.3]);
  for (const sx of [-1, 1]) S.add('box', HOLZD, [sx * 0.22, 0.27, 0], [0.03, 0.34, 0.03]);
  block(S, HOLZ, 0, -0.04, 0, 0.62, 0.18, 0.28);
  block(S, HOLZD, 0, 0.11, 0, 0.68, 0.05, 0.32);
  for (const sx of [-0.18, 0, 0.18]) licht(S, sx, 0.04, 0.145);
  if (S.fein) {
    for (const [dx, k] of [[-0.14, 0.99], [0.22, 0.93]]) S.add('torus', HOLZD, [dx, 0.62, 0], [0.322 * k, 0.322 * k, 0.22], [0, Math.PI / 2, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) D.stab(S, STROH, [sx * 0.3, 0.14, sz * 0.14], [sx * 0.36, 0.48, sz * 0.2], 0.016);
    for (let i = 0; i < 8; i++) block(S, HOLZD, -0.3 + i * 0.086, 0.14, 0.15, 0.022, 0.1, 0.022);
    block(S, HOLZ, 0, 0.235, 0.15, 0.66, 0.022, 0.028);
    S.add('torus', HOLZ, [0.74, 0.62, 0], [0.13, 0.13, 0.4], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 3; i++) S.add('box', CREME, [0.74, 0.62, 0], [0.02, 0.26, 0.035], [(i * Math.PI) / 3, 0, 0]);
  }
  S.glow('octa', WARM, 1.3, [0.36, 0.06, 0], 0.07);
  S.pop();
}
const fass = (S, x, z, y = 0) => { if (S.fein) return D.fass(S, x, y, z, 0.1, 0.24); S.add('cyl', HOLZ, [x, y + 0.13, z], [0.1, 0.24, 0.1]); for (const dy of [0.06, 0.2]) S.add('disc', STEIND, [x, y + dy, z], [0.108, 0.025, 0.108]); };
const kiste = (S, x, z, y = 0) => { if (S.fein) return D.kiste(S, x, y, z, 0.2, 0, STROH); block(S, STROH, x, y, z, 0.2, 0.18, 0.2); block(S, HOLZD, x, y + 0.075, z, 0.215, 0.03, 0.215); };
/** Anleger, Stufe 1 (Holzsteg) bis 8 (Luftschiff-Werft); zeigt nach außen (+z). */
export function anleger(S, n) {
  const stein = n >= 6, lang = n >= 6 ? 8 : 6, ende = lang * 0.2 - 0.2;
  for (let i = 0; i < lang; i++) S.add('box', i % 2 ? (stein ? STEIN : HOLZ) : (stein ? 0xc4c2da : HOLZD), [0, -0.02, i * 0.2], [1.0, 0.09, 0.18]);
  for (const x of [-0.47, 0.47]) for (let z = 0.2; z <= ende; z += 0.45) { block(S, HOLZD, x, -0.35, z, 0.09, 0.62, 0.09); S.add('sph', stein ? GOLD : STROH, [x, 0.3, z], 0.06); }
  fass(S, -0.3, 0.3);
  if (S.fein) { // Nägel, Taue, Poller, Querbalken, Rettungsring
    for (let i = 0; i < lang; i++) for (const x of [-0.42, 0.42]) S.add('ico', STEIND, [x, 0.028, i * 0.2], 0.018);
    for (const x of [-0.47, 0.47]) {
      for (let z = 0.2; z <= ende; z += 0.45) {
        S.add('torus', stein ? GOLD : STROH, [x, 0.2, z], [0.065, 0.065, 0.16], [Math.PI / 2, 0, 0]);
        if (z + 0.45 <= ende) { D.stab(S, STROH, [x, 0.22, z], [x, 0.13, z + 0.225], 0.02); D.stab(S, STROH, [x, 0.13, z + 0.225], [x, 0.22, z + 0.45], 0.02); }
      }
      D.stab(S, HOLZD, [x, -0.14, 0], [x, -0.14, ende], 0.06);
    }
    S.add('torus', ROT, [0.53, 0.1, 0.42], [0.1, 0.1, 0.5], [0, Math.PI / 2, 0]);
    for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; S.add('box', WEISS, [0.53, 0.1 + Math.sin(a) * 0.1, 0.42 + Math.cos(a) * 0.1], [0.06, 0.045, 0.045]); }
    S.add('torus', STROH, [0.28, 0.045, 0.14], [0.085, 0.085, 0.26], [Math.PI / 2, 0, 0]);
    S.add('torus', STROH, [0.28, 0.075, 0.14], [0.07, 0.07, 0.26], [Math.PI / 2, 0, 0]);
  }
  if (n >= 2) { // Beiboot mit Ruder
    S.add('half', ROT, [0.78, 0.02, 0.6], [0.22, 0.2, 0.46], [Math.PI, 0, 0]); block(S, CREME, 0.78, 0, 0.6, 0.36, 0.04, 0.8);
    S.add('box', HOLZD, [0.78, 0.09, 0.6], [0.5, 0.03, 0.05], [0, 0.5, 0]); kiste(S, -0.3, 0.6); kiste(S, -0.3, 0.6, 0.18);
  }
  if (n >= 3) { block(S, HOLZD, 0.78, 0, 0.7, 0.05, 1.05, 0.05); S.add('roof', CREME, [0.98, 0.68, 0.7], [0.03, 0.85, 0.52], [0, 0, -0.12]); S.add('box', ROT, [0.99, 0.55, 0.7], [0.05, 0.12, 0.36]); laterne(S, -0.5, ende); fahne(S, ROT, 0.78, 1.0, 0.7, 0.2); }
  if (n >= 4) { // Ballonmast
    block(S, HOLZD, -0.46, 0, 1.0, 0.1, 1.55, 0.1); S.add('sph', ROT, [-0.46, 1.86, 1.0], [0.28, 0.34, 0.28]); S.add('torus', CREME, [-0.46, 1.86, 1.0], [0.28, 0.28, 0.4], [Math.PI / 2, 0, 0]); block(S, HOLZ, -0.46, 1.44, 1.0, 0.16, 0.12, 0.16);
  }
  if (n >= 5) schiff(S, 0.05, n >= 8 ? 0.75 : 0.5, lang * 0.2 + 0.35, n >= 8 ? 1.3 : n >= 7 ? 1.05 : 0.9);
  if (n >= 6) { // Hafenhaus mit Kran
    block(S, CREME, -0.82, -0.02, 0.4, 0.56, 0.5, 0.56); block(S, HOLZD, -0.82, 0, 0.4, 0.6, 0.06, 0.6); haube(S, BLAU, -0.82, 0.48, 0.4, 0.7, 0.42, 0.7); fenster(S, -0.82, 0.24, 0.69);
    if (S.fein) { D.steine(S, CREME, -0.82, 0.06, 0.68, 0.56, 0.4, (px, py) => Math.abs(px + 0.82) < 0.14 && Math.abs(py - 0.24) < 0.15); for (const x of [-1.08, -0.56]) block(S, HOLZD, x, 0.04, 0.68, 0.05, 0.44, 0.035); D.stab(S, HOLZD, [0.46, 0.45, 0.25], [0.2, 0.78, 0.25], 0.04); S.add('torus', STEIND, [-0.08, 0.79, 0.25], [0.05, 0.05, 0.4]); }
    block(S, STEIND, 0.46, 0, 0.25, 0.08, 0.8, 0.08); S.add('box', HOLZ, [0.2, 0.8, 0.25], [0.66, 0.07, 0.07]); block(S, STEIND, -0.08, 0.5, 0.25, 0.015, 0.3, 0.015); kiste(S, -0.08, 0.25, 0.36);
  }
  if (n >= 7) { for (let i = 1; i < 4; i++) for (const x of [-0.5, 0.5]) laterne(S, x, i * 0.42); fahne(S, BLAU, -0.82, 0.9, 0.4, 0.4); schiff(S, 1.15, 1.15, 0.2, 0.55, BLAU); }
  if (n >= 8) { // Werft: goldene Portale und Zahnrad
    for (const z of [1.25, 1.75]) { for (const x of [-0.62, 0.66]) block(S, GOLD, x, 0, z, 0.11, 2.3, 0.11); S.add('box', GOLD, [0.02, 2.3, z], [1.45, 0.12, 0.12]); }
    S.add('box', GOLD, [0.02, 2.3, 1.5], [0.1, 0.09, 0.6]);
    if (S.fein) for (const z of [1.25, 1.75]) {
      for (const x of [-0.62, 0.66]) { block(S, STEIN, x, 0, z, 0.2, 0.09, 0.2); for (const y of [0.6, 1.2, 1.8]) block(S, CREME, x, y, z, 0.135, 0.05, 0.135); }
      D.stab(S, GOLD, [-0.62, 1.95, z], [-0.3, 2.28, z], 0.045); D.stab(S, GOLD, [0.66, 1.95, z], [0.34, 2.28, z], 0.045);
      D.wimpelKette(S, [-0.6, 2.22, z], [0.64, 2.22, z], 8);
    }
    S.glow('torus', GOLD, 1.3, [0.02, 2.62, 1.5], [0.24, 0.24, 1.2]); stern(S, 0.02, 2.62, 1.5, 0.11, 0x7fd4ff);
  }
}

const sack = (S, x, z) => { if (S.fein) return D.sackDetail(S, x, 0, z, 1.08); S.add('sph', CREME, [x, 0.13, z], [0.13, 0.16, 0.12]); S.add('sph', HOLZD, [x, 0.29, z], 0.04); };
function stand(S, x, z, a, b) {
  for (const dx of [-0.34, 0.34]) block(S, HOLZD, x + dx, 0, z, 0.06, 0.72, 0.06);
  block(S, HOLZ, x, 0.18, z + 0.08, 0.76, 0.18, 0.38);
  for (let k = 0; k < 5; k++) { S.add('box', k % 2 ? b : a, [x - 0.32 + k * 0.16, 0.8, z + 0.04], [0.16, 0.06, 0.62], [0.28, 0, 0]); S.add('sph', k % 2 ? b : a, [x - 0.32 + k * 0.16, 0.7, z + 0.34], [0.08, 0.07, 0.03]); }
  for (let k = 0; k < 4; k++) S.add('sph', [ROT, GOLD, 0x6fcf5a, 0xff9a3d][k], [x - 0.24 + k * 0.16, 0.42, z + 0.16], 0.08);
  if (!S.fein) return;
  D.bretter(S, HOLZ, x, 0.18, z + 0.27, 0.74, 0.17, 6);
  block(S, HOLZD, x, 0.355, z + 0.08, 0.8, 0.025, 0.42);
  for (let k = 0; k < 4; k++) { // Kistchen voller Ware
    const cx = x - 0.24 + k * 0.16, c = [ROT, GOLD, 0x6fcf5a, 0xff9a3d][k];
    block(S, HOLZ, cx, 0.36, z + 0.245, 0.15, 0.05, 0.016);
    for (const [dx, dz] of [[-0.045, 0.1], [0.045, 0.11], [0, 0.04]]) S.add('sph', c, [cx + dx, 0.41, z + dz], 0.035);
    S.add('box', HOLZD, [cx + 0.08, 0.39, z + 0.14], [0.012, 0.06, 0.2]);
  }
  for (const dx of [-0.34, 0.34]) { block(S, HOLZD, x + dx, 0, z - 0.14, 0.045, 0.82, 0.045); D.stab(S, HOLZD, [x + dx, 0.55, z - 0.14], [x + dx, 0.72, z], 0.025); }
  for (let k = 0; k < 3; k++) block(S, HOLZ, x, 0.22 + k * 0.13, z - 0.15, 0.7, 0.09, 0.02, k % 2 ? 0.85 : 0.72);
  block(S, CREME, x, 0.57, z - 0.13, 0.26, 0.12, 0.016); for (const dy of [0.6, 0.64]) block(S, HOLZD, x, dy, z - 0.12, 0.17, 0.012, 0.006);
}
/** Gebäude auf einem freien Platz, 1 bis 5 Sterne: jeder Stern bringt etwas Neues dazu. */
export function platzBau(S, art, n) {
  S.push([0, 0, 0], 0.9 + n * 0.05);
  if (art === 'muehle') {
    const h = 1.0 + n * 0.14;
    S.add('disc', STEIND, [0, 0.07, 0], [0.55, 0.14, 0.55]);
    S.add('cyl', n >= 4 ? 0xfff3dc : CREME, [0, h / 2 + 0.1, 0], [0.34, h, 0.34]);
    S.add('disc', HOLZD, [0, h * 0.55, 0], [0.37, 0.07, 0.37]);
    S.add('cone', n >= 5 ? GOLD : ROT, [0, h + 0.34, 0], [0.46, 0.52, 0.46]);
    tuer(S, 0, 0.12, 0.33); licht(S, 0, h * 0.72, 0.34);
    for (let k = 0; k < 4; k++) {
      const w = (k * Math.PI) / 2 + 0.6, c = Math.cos(w), s = Math.sin(w);
      S.add('box', HOLZD, [c * 0.4, h * 0.88 + s * 0.4, 0.44], [0.8, 0.05, 0.04], [0, 0, w]);
      S.add('box', n >= 3 ? WEISS : STROH, [c * 0.52 - s * 0.09, h * 0.88 + s * 0.52 + c * 0.09, 0.43], [0.54, 0.16, 0.025], [0, 0, w]);
    }
    S.glow('sph', GOLD, 1.1, [0, h * 0.88, 0.48], 0.09);
    if (S.fein) {
      D.steinRing(S, n >= 4 ? 0xfff3dc : CREME, 0, 0, 0.34, 0.14, h + 0.06, { reihe: 0.16, aussparen: (a, py) => (Math.abs(a) < 0.55 && py < 0.62) || (Math.abs(a) < 0.3 && Math.abs(py - h * 0.72) < 0.14) || Math.abs(py - h * 0.55) < 0.07 });
      D.steinRing(S, STEIND, 0, 0, 0.555, 0.0, 0.14, { reihe: 0.07 });
      D.kegelZiegel(S, n >= 5 ? GOLD : ROT, 0, h + 0.09, 0, 0.465, 0.52);
      D.fensterRahmen(S, 0, h * 0.72, 0.352, 0.11, 0.15, { scheibe: false });
      for (let k = 0; k < 4; k++) {
        const w = (k * Math.PI) / 2 + 0.6, c = Math.cos(w), s = Math.sin(w);
        for (const f of [0.3, 0.45, 0.6, 0.75]) S.add('box', HOLZD, [c * f - s * 0.09, h * 0.88 + s * f + c * 0.09, 0.449], [0.018, 0.17, 0.016], [0, 0, w]);
        S.add('box', HOLZD, [c * 0.52 - s * 0.17, h * 0.88 + s * 0.52 + c * 0.17, 0.447], [0.54, 0.018, 0.016], [0, 0, w]);
      }
      S.add('torus', HOLZD, [0, h * 0.88, 0.47], [0.12, 0.12, 0.3]);
      D.kiste(S, 0.5, 0, -0.2, 0.17, 0.3); D.fass(S, -0.44, 0, 0.1, 0.075, 0.18, { inhalt: CREME });
      for (const [x, z] of [[-0.3, 0.62], [0.32, 0.6], [0.6, -0.4], [-0.56, -0.34]]) D.grasbueschel(S, x, z);
    }
    if (n >= 2) { sack(S, -0.56, 0.3); sack(S, -0.42, 0.45); }
    if (n >= 3) for (let i = 0; i < 12; i++) { const x = 0.48 + (i % 3) * 0.14, z = 0.05 + Math.floor(i / 3) * 0.13; block(S, STROH, x, 0, z, 0.03, 0.22, 0.03); S.add('sph', GOLD, [x, 0.26, z], [0.04, 0.08, 0.04]); }
    if (n >= 4) { block(S, CREME, -0.62, 0, -0.15, 0.4, 0.38, 0.44); haube(S, ROT, -0.62, 0.38, -0.15, 0.5, 0.3, 0.56); fenster(S, -0.62, 0.2, 0.08); }
    if (n >= 5) { fahne(S, ROT, 0, h + 0.6, 0, 0.3); for (const s of [-1, 1]) stern(S, s * 0.62, h + 0.35, 0, 0.09); }
  } else if (art === 'markt') {
    stand(S, 0, 0, ROT, CREME);
    if (S.fein) {
      for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) block(S, i % 2 ? STEIN : STEIND, -0.3 + i * 0.15 + j * 0.05, -0.012, 0.44 + j * 0.13, 0.13, 0.025, 0.11, 1.15);
      D.korb(S, 0.46, 0, 0.42, 0.085); D.sackDetail(S, -0.44, 0, 0.45, 0.8);
      D.laterneKaefig(S, 0.34, 0.66, 0.34, 0.04);
      for (const [x, z] of [[-0.66, 0.5], [0.68, 0.46], [0.6, -0.5]]) D.grasbueschel(S, x, z);
    }
    if (n >= 2) { kiste(S, -0.55, 0.3); fass(S, 0.55, 0.3); kiste(S, -0.55, 0.3, 0.18); }
    if (n >= 3) stand(S, -0.82, -0.3, BLAU, CREME);
    if (n >= 4) { stand(S, 0.82, -0.3, 0x3fbf6a, CREME); for (let i = 0; i < 9; i++) S.glow('sph', [ROT, GOLD, 0x7fd4ff][i % 3], 1.3, [-0.8 + i * 0.2, 1.22 - Math.sin((i / 8) * Math.PI) * 0.14, 0.05], 0.055); for (const x of [-0.9, 0.9]) block(S, HOLZD, x, 0, 0.05, 0.05, 1.24, 0.05); }
    if (n >= 5) { block(S, STEIN, 0, 0, -0.55, 0.3, 1.2, 0.3); haube(S, GOLD, 0, 1.2, -0.55, 0.5, 0.5, 0.5); S.glow('disc', WEISS, 1, [0, 1.0, -0.39], [0.1, 0.02, 0.1], [Math.PI / 2, 0, 0]); fahne(S, ROT, 0, 1.72, -0.55, 0.3); }
  } else {
    const wasser = 0x7fd4ff;
    S.add('disc', STEIND, [0, 0.05, 0], [0.7, 0.1, 0.7]);
    S.add('cyl', n >= 4 ? 0xfff3dc : STEIN, [0, 0.22, 0], [0.55, 0.28, 0.55]);
    S.add('torus', n >= 3 ? GOLD : STEIND, [0, 0.37, 0], [0.55, 0.55, 1.6], [Math.PI / 2, 0, 0]);
    S.glow('disc', wasser, 0.95, [0, 0.37, 0], [0.47, 0.03, 0.47]);
    if (S.fein) {
      D.steinRing(S, n >= 4 ? 0xfff3dc : STEIN, 0, 0, 0.552, 0.09, 0.34, { reihe: 0.12 });
      D.steinRing(S, STEIND, 0, 0, 0.71, 0.0, 0.1, { reihe: 0.1 });
      for (let i = 0; i < 18; i++) { const w = (i / 18) * TAU; S.add('box', CREME, [Math.sin(w) * 0.55, 0.385, Math.cos(w) * 0.55], [0.165, 0.045, 0.11], [0, w, 0], i % 2 ? 0.98 : 0.84); }
      for (const r of [0.2, 0.35]) S.glow('torus', 0xdff6ff, 1.05, [0, 0.39, 0], [r, r, 0.12], [Math.PI / 2, 0, 0]);
      for (const [x, z, c] of [[-0.25, 0.22, 0xff7ab0], [0.28, -0.1, GOLD]]) { S.add('disc', 0x58c466, [x, 0.395, z], [0.07, 0.012, 0.07]); for (let k = 0; k < 5; k++) { const w = (k / 5) * TAU; S.add('ico', c, [x + Math.cos(w) * 0.028, 0.415, z + Math.sin(w) * 0.028], [0.025, 0.016, 0.025]); } }
      if (n <= 2) {
        S.add('cyl', HOLZ, [0, 0.82, 0.03], [0.07, 0.5, 0.07], [0, 0, Math.PI / 2], 0.85);
        for (let i = 0; i < 6; i++) S.add('torus', STROH, [-0.09 + i * 0.036, 0.82, 0.03], [0.072, 0.072, 0.14], [0, Math.PI / 2, 0]);
        block(S, STROH, 0, 0.6, 0.1, 0.012, 0.2, 0.012); D.eimer(S, 0, 0.47, 0.1, 0.07);
        D.stab(S, EISEN, [0.48, 0.82, 0.04], [0.62, 0.82, 0.04], 0.022, 1.5); D.stab(S, EISEN, [0.62, 0.82, 0.04], [0.62, 0.72, 0.04], 0.022, 1.5);
        for (const x of [-0.48, 0.48]) D.stab(S, HOLZD, [x, 0.9, 0], [x + (x < 0 ? 0.14 : -0.14), 1.03, 0], 0.035);
      } else {
        for (let i = 0; i < 8; i++) { const w = (i / 8) * TAU; S.add('ico', GOLD, [Math.sin(w) * 0.29, 0.89, Math.cos(w) * 0.29], 0.03); S.add('box', STEIND, [Math.sin(w) * 0.103, 0.6, Math.cos(w) * 0.103], [0.022, 0.42, 0.02], [0, w, 0]); }
      }
      for (const [x, z] of [[-0.5, 0.64], [0.46, 0.66], [0.78, -0.2], [-0.76, -0.22]]) D.grasbueschel(S, x, z);
    }
    if (n <= 2) { for (const x of [-0.48, 0.48]) block(S, HOLZD, x, 0.3, 0, 0.08, 0.75, 0.08); haube(S, BLAU, 0, 1.05, 0, 1.2, 0.48, 0.8); block(S, HOLZ, 0, 0.82, 0, 0.9, 0.06, 0.06); if (n === 2) { fass(S, 0.7, 0.3); busch(S, -0.72, 0.2, 0xff7ab0); } }
    else {
      S.add('cyl', STEIN, [0, 0.6, 0], [0.1, 0.55, 0.1]);
      S.add('cyl', CREME, [0, 0.9, 0], [0.3, 0.09, 0.3]); S.glow('disc', wasser, 1, [0, 0.96, 0], [0.26, 0.02, 0.26]);
      if (n >= 4) { S.add('cyl', STEIN, [0, 1.15, 0], [0.07, 0.4, 0.07]); S.add('cyl', CREME, [0, 1.34, 0], [0.17, 0.07, 0.17]); }
      const top = n >= 4 ? 1.55 : 1.15;
      S.glow('sph', 0xbfefff, 1.3, [0, top, 0], [0.07, 0.2, 0.07]);
      for (let i = 0; i < 6; i++) { const w = (i / 6) * TAU; S.glow('sph', 0xbfefff, 1.1, [Math.cos(w) * 0.26, top - 0.12, Math.sin(w) * 0.26], 0.045); S.glow('sph', wasser, 1.1, [Math.cos(w) * 0.38, top - 0.42, Math.sin(w) * 0.38], 0.035); }
      for (const s of [-1, 1]) busch(S, s * 0.78, 0.3, 0xff7ab0);
      if (n >= 5) { stern(S, 0, top + 0.45, 0, 0.14); for (let i = 0; i < 4; i++) { const w = (i / 4) * TAU + 0.78; laterne(S, Math.cos(w) * 0.82, Math.sin(w) * 0.66); } }
    }
  }
  for (let i = 0; i < n; i++) stern(S, (i - (n - 1) / 2) * 0.17, 0.09, 0.82, 0.055);
  S.pop();
}

/** Berufs-Ecke links: man sieht von Weitem, was der Spieler ist. */
export function ecke(S, beruf, gem) {
  if (S.fein) {
    if (beruf === 'schuerfer') { for (let i = 0; i < 9; i++) { const a = i * 0.7; S.add('ico', STEIND, [Math.cos(a) * 0.46, 0.05, Math.sin(a) * 0.24], [0.09, 0.06, 0.08], [0, a, 0], 1.1); } for (const [x, z] of [[-0.18, 0.22], [0.2, 0.2], [0.5, 0.05]]) S.glow('octa', gem, 1.2, [x, 0.1, z], [0.05, 0.12, 0.05]); D.werkzeug(S, 'hammer', -0.55, 0, 0.18, -0.25); D.kiste(S, 0.5, 0, 0.24, 0.16, 0.3); }
    else if (beruf === 'gaertner') { for (const [x, z] of [[-0.4, 0], [0.05, -0.2], [0.42, 0.08]]) { for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; S.add('sph', 0xffb0d0, [x + Math.cos(a) * 0.11, 0.4, z + 0.05 + Math.sin(a) * 0.11], [0.065, 0.028, 0.065]); } S.add('sph', GOLD, [x, 0.5, z + 0.05], 0.045); S.add('octa', 0x58c466, [x + 0.14, 0.3, z + 0.12], [0.09, 0.015, 0.045], [0, 0.5, 0.3]); } D.eimer(S, -0.2, 0.26, 0.24, 0.07); }
    else if (beruf === 'kapitaen') { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; S.add('box', HOLZ, [Math.cos(a) * 0.19, 0.45 + Math.sin(a) * 0.19, 0.11], [0.36, 0.03, 0.03], [0, 0, a]); S.add('sph', HOLZD, [Math.cos(a) * 0.4, 0.45 + Math.sin(a) * 0.4, 0.11], 0.038); } S.add('sph', GOLD, [0, 0.45, 0.14], 0.055); block(S, STEIND, 0, 0, 0, 0.24, 0.09, 0.24); S.add('sph', GOLD, [0, 1.33, 0], 0.05); S.add('disc', WEISS, [0.32, 1.1, 0.03], [0.09, 0.012, 0.09], [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) S.add('box', GOLD, [0.32, 1.1 + s * 0.18, 0], [0.62, 0.024, 0.055]); D.fass(S, -0.38, 0, 0.1, 0.1, 0.22); D.kiste(S, 0.46, 0, 0.14, 0.18, 0.3); S.add('torus', STROH, [0.28, 0.04, 0.3], [0.1, 0.1, 0.26], [Math.PI / 2, 0, 0]); }
    else if (beruf === 'zaehmer') { for (let i = 0; i < 10; i++) { const w = (i / 10) * TAU, v = ((i + 1) / 10) * TAU; if (i !== 2) for (const y of [0.13, 0.26]) D.stab(S, HOLZ, [Math.cos(w) * 0.6, y, Math.sin(w) * 0.45], [Math.cos(v) * 0.6, y, Math.sin(v) * 0.45], 0.032); S.add('sph', HOLZ, [Math.cos(w) * 0.6, 0.355, Math.sin(w) * 0.45], 0.048); } for (const s of [-1, 1]) { S.add('sph', WEISS, [s * 0.09, 0.29, 0.2], [0.055, 0.06, 0.03]); S.add('sph', 0x14102a, [s * 0.085, 0.285, 0.228], 0.028); S.add('sph', 0xf2a65a, [s * 0.12, 0.05, 0.14], [0.08, 0.05, 0.1]); } S.add('sph', ROT, [0, 0.22, 0.225], [0.03, 0.022, 0.02]); D.eimer(S, 0.34, 0, 0.12, 0.065); for (let i = 0; i < 10; i++) S.add('box', STROH, [-0.3 + (i % 5) * 0.14, 0.012, -0.16 + (i % 3) * 0.12], [0.1, 0.008, 0.014], [0, i * 1.3, 0]); }
  }
  if (beruf === 'schuerfer') for (const [x, h] of [[-0.35, 0.45], [0, 0.75], [0.35, 0.4]]) S.glow('octa', gem, 1.25, [x, h * 0.6, 0], [0.17, h * 0.65, 0.17]);
  else if (beruf === 'gaertner') { // Wolkengarten
    for (const [x, z] of [[-0.4, 0], [0.05, -0.2], [0.42, 0.08]]) { wolke(S, x, 0.14, z, 0.42); S.add('sph', 0xff7ab0, [x, 0.38, z + 0.05], 0.13); }
  } else if (beruf === 'kapitaen') {
    block(S, HOLZD, 0, 0, 0, 0.09, 1.3, 0.09);
    S.add('box', BLAU, [0.32, 1.1, 0], [0.6, 0.34, 0.04]);
    S.add('torus', HOLZ, [0, 0.45, 0.1], [0.32, 0.32, 0.6]);
  } else if (beruf === 'zaehmer') {
    for (let i = 0; i < 10; i++) { const w = (i / 10) * TAU; block(S, HOLZD, Math.cos(w) * 0.6, 0, Math.sin(w) * 0.45, 0.08, 0.34, 0.08); }
    S.add('sph', 0xf2a65a, [0, 0.24, 0], [0.24, 0.22, 0.22]);
    for (const s of [-1, 1]) S.add('cone', 0xf2a65a, [s * 0.14, 0.48, 0], [0.08, 0.18, 0.08]);
  }
}

const ETAGEN = [0x9be36b, 0x7fd4ff, 0xff8ad0, GOLD];
/** Kristallmine auf ihrer Scholle: je Stockwerk mehr und höhere Kristalle und ein Stollen-Eingang. */
export function mine(S, n, fels) {
  for (const [x, z, s] of [[-0.35, -0.35, 0.75], [0.3, -0.45, 0.95], [0.05, -0.2, 0.55]]) S.add('rock', fels, [x, s * 0.45, z], [s * 0.6, s, s * 0.5], [0, x * 7, 0], 1.3);
  S.add('box', 0x241a30, [0, 0.3, 0.12], [0.46, 0.55, 0.12]);
  for (const x of [-0.29, 0.29]) block(S, HOLZD, x, 0, 0.2, 0.1, 0.66, 0.1);
  block(S, HOLZ, 0, 0.62, 0.2, 0.74, 0.11, 0.13);
  for (let i = 0; i < 4; i++) block(S, i % 2 ? STEIND : HOLZD, 0, 0, 0.34 + i * 0.17, 0.42, 0.03, 0.07);
  block(S, STEIND, 0.05, 0.05, 0.72, 0.34, 0.22, 0.28);
  if (S.fein) { // Lore, Balken, Laterne, Werkzeug, Geröll
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) S.add('disc', EISEN, [0.05 + sx * 0.185, 0.07, 0.72 + sz * 0.09], [0.055, 0.03, 0.055], [0, 0, Math.PI / 2], 1.3);
      block(S, EISEN, sx * 0.13, 0.03, 0.6, 0.028, 0.022, 0.72, 1.6);
      block(S, EISEN, 0.05 + sx * 0.17, 0.05, 0.72, 0.022, 0.23, 0.29, 1.2);
      D.stab(S, HOLZD, [sx * 0.29, 0.45, 0.23], [sx * 0.14, 0.62, 0.23], 0.05);
    }
    block(S, HOLZ, 0.05, 0.255, 0.72, 0.38, 0.03, 0.32);
    for (let i = 0; i < 7; i++) S.add('ico', STEIN, [-0.06 + (i % 4) * 0.075, 0.29, 0.66 + (i % 3) * 0.05], 0.045, [i, i * 2, 0], i % 2 ? 1.1 : 0.85);
    block(S, HOLZ, 0, 0.745, 0.21, 0.34, 0.13, 0.05); for (const a of [0.8, -0.8]) S.add('box', STEIN, [0, 0.81, 0.245], [0.2, 0.022, 0.012], [0, 0, a]);
    D.laterneKaefig(S, -0.36, 0.5, 0.3, 0.05);
    D.werkzeug(S, 'schaufel', 0.42, 0, 0.3, 0.2); D.werkzeug(S, 'hammer', 0.52, 0, 0.2, 0.3, 0.9);
    D.kiste(S, -0.5, 0, 0.36, 0.18, 0.3); D.fass(S, -0.55, 0, 0.62, 0.07, 0.16);
    for (const [x, z] of [[0.36, 0.56], [0.5, 0.72], [-0.3, 0.8], [0.62, 0.45]]) D.kiesel(S, x, z, 0.045);
  }
  if (n > 0) S.glow('octa', ETAGEN[n - 1], 1.3, [0.05, 0.36, 0.72], [0.12, 0.16, 0.12]);
  for (let i = 0; i < n; i++) for (const [x, z] of [[[-0.85, 0.2]], [[0.82, 0.05]], [[-0.55, -0.65], [0.6, -0.65]], [[0, -0.55]]][i]) {
    const h = 0.34 + i * 0.16, y = i === 3 ? 1.35 : 0;
    S.glow('octa', ETAGEN[i], 1.3, [x, y + h * 0.7, z], [0.16, h, 0.16]);
    S.glow('octa', ETAGEN[i], 1.15, [x + 0.17, y + h * 0.35, z + 0.08], [0.09, h * 0.5, 0.09]);
  }
}

/** Scholle mit Rasen, Rand, Fels und etwas Grün; bei größeren Stufen Zaun und Laternen. */
function scholleBoden(S, r, P, zier, saat) {
  S.add('disc', P.top, [0, -0.09, 0], [r, 0.18, r * 0.92]);
  S.add('disc', P.top, [0, -0.28, 0], [r * 1.05, 0.2, r * 0.97], null, 0.68);
  S.lift = 1.25;
  S.add('rock', P.side, [0, -0.35 - r * 0.6, 0], [r * 0.95, r * 1.2, r * 0.85], [Math.PI, saat, 0], 1.2);
  S.add('rock', P.side, [r * 0.3, -0.35 - r * 0.75, 0.1], [r * 0.4, r * 1.1, r * 0.4], [Math.PI, saat * 2, 0], 1.0);
  S.lift = 0;
  S.glow('octa', P.gem, 1.3, [-r * 0.35, -r * 1.05, r * 0.5], [0.11, 0.3, 0.11]);
  if (zier >= 1.75) for (const w of [-1.15, 1.15]) laterne(S, Math.sin(w) * r * 0.86, Math.cos(w) * r * 0.8);
  if (zier >= 2.0) for (let i = 0; i < 9; i++) { const w = 2.0 + i * 0.29; block(S, HOLZ, Math.sin(w) * r * 0.93, 0, Math.cos(w) * r * 0.86, 0.07, 0.24, 0.07); }
}

/**
 * Jede Brücke beginnt und endet knapp außerhalb der Ränder (a, b), damit ihr Gefälle nie durch eine Scholle schneidet;
 * auf dem Rasen liegt je ein flacher Steg bis dorthin (a0, b0). radien: Größe der Neben-Schollen.
 */
export function bruecken(L, a, rim, radien = []) {
  return inseln(L, a).map((n, i) => {
    const [ax, az] = rim(L, n.von, 1.05), [ix, iz] = rim(L, n.von, 0.92);
    const dx = ax - n.x, dz = az - n.z, d = Math.hypot(dx, dz) || 1, ux = dx / d, uz = dz / d;
    const r = radien[i] ?? 1.3, kante = 1 / Math.hypot(ux / (r * 1.07), uz / (r * 0.99)); // Rand samt dunklem Saum
    const y = n.y + 0.03;
    return {
      a: [ax, 0.03, az], b: [n.x + ux * kante, y, n.z + uz * kante],
      a0: [ix, 0.03, iz], b0: [n.x + ux * (kante - 0.4), y, n.z + uz * (kante - 0.4)],
    };
  });
}
/** Punkt auf der Brücke: hängt in der Mitte durch. */
export function aufBruecke(br, u, out = [0, 0, 0]) {
  for (let k = 0; k < 3; k++) out[k] = br.a[k] + (br.b[k] - br.a[k]) * u;
  out[1] -= Math.sin(u * Math.PI) * 0.28;
  return out;
}
/** Flacher Steg auf dem Rasen (waagrecht von p nach q). */
export function stegBauen(S, p, q) {
  const dx = q[0] - p[0], dz = q[2] - p[2], lang = Math.hypot(dx, dz), n = Math.max(2, Math.round(lang / 0.2));
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; S.add('box', i % 2 ? HOLZ : HOLZD, [p[0] + dx * u, p[1] - 0.04, p[2] + dz * u], [0.66, 0.07, (lang / n) * 0.9], [0, Math.atan2(dx, dz), 0], 1.1); }
}
export function brueckeBauen(S, br) {
  const dx = br.b[0] - br.a[0], dz = br.b[2] - br.a[2], lang = Math.hypot(dx, br.b[1] - br.a[1], dz);
  const dreh = Math.atan2(dx, dz), flach = Math.hypot(dx, dz) || 1, qx = (dz / flach) * 0.34, qz = (-dx / flach) * 0.34;
  const n = Math.max(6, Math.round(lang / 0.24));
  let vor = null;
  for (let i = 0; i <= n; i++) {
    const [x, y, z] = aufBruecke(br, i / n);
    S.add('box', i % 2 ? HOLZ : HOLZD, [x, y - 0.04, z], [0.66, 0.07, (lang / n) * 0.86], [0, dreh, 0], 1.1);
    if (i % 3 === 0 || i === n) for (const s of [-1, 1]) block(S, HOLZD, x + qx * s, y - 0.05, z + qz * s, 0.07, 0.42, 0.07);
    if (vor) for (const s of [-1, 1]) S.add('box', STROH, [(x + vor[0]) / 2 + qx * s, (y + vor[1]) / 2 + 0.33, (z + vor[2]) / 2 + qz * s], [0.035, 0.035, lang / n], [Math.atan2(vor[1] - y, flach / n), dreh, 0]);
    vor = [x, y, z];
  }
}

/** Was auf der Hauptscholle steht (Haus und Anleger). rim(L, a, f) wie in islands.js. */
export function zeichneScholle(S, L, a, P, rim) {
  if (!hatAusbau(a)) return;
  const warp = S.warp;
  S.warp = null;
  const [hx, hz] = ort(L, ORTE.haus);
  S.add('disc', P.path, [hx, 0.012, hz], [1.0, 0.02, 0.86]);
  const h = stufe(a, 'haus', 12);
  if (h) { S.push([hx, 0, hz], 1.2); haus(S, h); S.pop(); }
  const hf = stufe(a, 'hafen', 8);
  if (hf) { const [x, z] = rim(L, ANLEGER_NEU, 0.92); S.push([x, 0, z], 1.1, [0, ANLEGER_NEU, 0]); anleger(S, hf); S.pop(); }
  S.warp = warp;
}

/**
 * Eine Neben-Scholle um ihren eigenen Ursprung in den Baukasten S (schon an ihrem Platz). Gibt den Radius zurück;
 * Rasen und Pflanzen legt islands.js darauf. stufen = Summe der fünf Gebäudestufen.
 */
export function zeichneInsel(S, n, i, a, P, stufen) {
  const schollen = stufe(a, 'scholle', 3), belegt = plaetze(a), lv = Math.floor(stufen / 5);
  const k = n.art === 'platz1' ? belegt[0] : n.art === 'platz2' ? belegt[1] : null;
  const wert = k ? stufe(a, k, 5) * 2 : n.art === 'mine' ? stufe(a, 'stollen', 4) * 3 : n.bau != null ? lv : 1;
  const r = groesse(wert);
  S.push([n.x, n.y, n.z]);
  scholleBoden(S, r, P, wert >= 6 ? 2.0 : wert >= 4 ? 1.8 : 1, i * 2.1);
  if (n.art === 'platz1' || n.art === 'platz2') {
    S.add('disc', P.path, [0, 0.012, 0.1], [0.66, 0.02, 0.6]);
    if (k) { S.push([0, 0, 0.1], 1.1); platzBau(S, k, stufe(a, k, 5)); S.pop(); }
    else for (const [w, d] of [[0.55, 0.13], [0.13, 0.55]]) S.add('box', WEISS, [0, 0.05, 0.1], [w, 0.03, d]);
  } else if (n.art === 'mine') mine(S, stufe(a, 'stollen', 4), P.side);
  else if (n.art === 'beruf') ecke(S, a.beruf, P.gem);
  // Gekaufte „Schollen“-Extras schmücken die Neben-Schollen: Tiergehege, Aussichtsturm, Festplatz.
  if (n.art === 'brut' && schollen >= 1) { S.push([r * 0.55, 0, -r * 0.3], 0.75); if (S.fein) { for (let j = 0; j < 10; j++) { const w = (j / 10) * TAU, v = ((j + 1) / 10) * TAU; for (const y of [0.11, 0.23]) D.stab(S, HOLZ, [Math.cos(w) * 0.65, y, Math.sin(w) * 0.52], [Math.cos(v) * 0.65, y, Math.sin(v) * 0.52], 0.03); S.add('sph', HOLZ, [Math.cos(w) * 0.65, 0.31, Math.sin(w) * 0.52], 0.045); } for (const [x, y, z] of [[-0.2, 0.26, 0.18], [0.25, 0.23, 0.26]]) for (const s of [-1, 1]) S.add('sph', 0x14102a, [x + s * 0.06, y, z], 0.026); D.heuballen(S, 0.05, 0, -0.26, 0.4); D.eimer(S, -0.32, 0, 0.22, 0.06); } for (let j = 0; j < 10; j++) { const w = (j / 10) * TAU; block(S, HOLZD, Math.cos(w) * 0.65, 0, Math.sin(w) * 0.52, 0.08, 0.3, 0.08); } S.add('sph', CREME, [-0.2, 0.2, 0], 0.2); S.add('sph', 0xf2a65a, [0.25, 0.18, 0.1], 0.18); S.pop(); }
  if (n.art === 'schmiede' && schollen >= 2) turm(S, STEIN, BLAU, -r * 0.66, 0, -r * 0.3, 0.2, 1.1, ROT);
  if (n.art === 'training' && schollen >= 3) for (const [x, c] of [[-0.66, ROT], [0, GOLD], [0.66, BLAU]]) fahne(S, c, x * r, 0, -r * 0.55, 0.9);
  if (S.fein && n.art === 'training' && schollen >= 3) { D.wimpelKette(S, [-0.66 * r, 0.8, -r * 0.55], [0, 0.8, -r * 0.55], 7); D.wimpelKette(S, [0, 0.8, -r * 0.55], [0.66 * r, 0.8, -r * 0.55], 7); for (const x of [-0.66, 0, 0.66]) block(S, STEIN, x * r, 0, -r * 0.55, 0.1, 0.07, 0.1); }
  S.pop();
  return r;
}

/** Sanftes Auf und Ab je Neben-Scholle (t in Sekunden). */
export const hubVon = (i, t) => Math.sin(t * 0.75 + i * 1.9) * 0.2;

/** Kleine Monster, die auf den Brücken hin und her laufen: ein Netz für alle (InstancedMesh), nur Bild. */
export function createLaeufer(br, Sculpt, material, farbe) {
  const S = new Sculpt();
  S.add('sph', farbe, [0, 0.17, 0], [0.16, 0.17, 0.15]);
  for (const s of [-1, 1]) {
    S.add('sph', WEISS, [s * 0.065, 0.22, 0.125], 0.047);
    S.add('sph', 0x14102a, [s * 0.065, 0.22, 0.168], 0.023);
    S.add('cone', CREME, [s * 0.09, 0.36, 0], [0.035, 0.09, 0.035]);
    S.add('sph', farbe, [s * 0.08, 0.025, 0.03], [0.055, 0.035, 0.08], null, 0.7);
  }
  const geo = S.geos().solid;
  const zahl = br.length * 2;
  const mesh = new THREE.InstancedMesh(geo, material, zahl);
  mesh.frustumCulled = false;
  const o = new THREE.Object3D(), p = [0, 0, 0];
  return {
    group: mesh,
    update(t, hub) {
      for (let i = 0; i < zahl; i++) {
        const b = br[i >> 1];
        const u = (t * 0.11 + i * 0.37) % 2, hin = u < 1; // hin und zurück
        aufBruecke(b, hin ? u : 2 - u, p);
        o.position.set(p[0], p[1] + (hub ? hub[i >> 1] * (hin ? u : 2 - u) : 0) + Math.abs(Math.sin(t * 7 + i * 2)) * 0.07, p[2]);
        o.rotation.set(0, Math.atan2(b.b[0] - b.a[0], b.b[2] - b.a[2]) + (hin ? 0 : Math.PI), Math.sin(t * 7 + i * 2) * 0.12);
        o.updateMatrix();
        mesh.setMatrixAt(i, o.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() { geo.dispose(); mesh.dispose(); },
  };
}

// ---------------------------------------------------------------- Schilder
/** Was man schreibt, samt Preis; '' wenn fertig. */
const schreib = (wort, preis) => (preis == null ? '' : `✍ ${wort} · ${preis} Taler`);
const WORT = { markt: 'markt', muehle: 'mühle', brunnen: 'brunnen' };

/**
 * Die Schilder der Insel: { name, sub, worte, chip, x, y, z }. `worte` = was man dafür schreiben kann (die Karte zeigt
 * eines davon), `chip` = trägt ein kleines Namensschild (noch nicht Gebautes erscheint nur als Karte, sonst wird es zu voll).
 * „bauen“ steht nur an dem Gebäude, das als nächstes wächst (wie buildingLevel in rules.ts: reihum).
 */
export function schilderListe(L, buildings, a, rim, frei, hausOben = 2) {
  const out = [];
  const neu = (name, sub, worte, x, y, z, chip = true, insel = -1) => out.push({ name, sub, worte: worte.filter(Boolean), chip, x, y, z, insel });
  const schollen = a ? inseln(L, a) : [];
  const aufScholle = (i) => schollen.findIndex((n) => n.bau === i);
  const dran = buildings.reduce((s, n) => s + n, 0) % 5;
  const hoch = (i) => (L.hoch ? L.hoch[i] : 0);
  buildings.forEach((lv, i) => {
    const worte = [a && i === dran ? '✍ bauen' : '', a && i === 1 ? '✍ trainieren' : ''].filter(Boolean);
    if (lv <= 0 && !worte.length) return;
    neu(NAMEN.gebaeude[i], lv > 0 ? `Stufe ${lv}` : 'noch leer', worte, L.plots[i][0], hoch(i) + 0.05, L.plots[i][1] + frei * 0.6, lv > 0, aufScholle(i));
  });
  if (!a) return out;
  const preise = a.preise || {};
  const stand = (n) => (n ? `Stufe ${n}` : 'noch leer');
  const h = stufe(a, 'haus', 12);
  const [hx, hz] = ort(L, ORTE.haus);
  neu('Haus', stand(h), [schreib('haus', preise.haus)], hx, h ? hausOben + 0.1 : 0.6, hz, h > 0);
  out[out.length - 1].oben = true; // über dem Dach: davor steht das Monster
  const inselListe = inseln(L, a), von = (art) => inselListe.find((n) => n.art === art);
  const belegt = plaetze(a);
  const offen = Object.keys(WORT).filter((k) => !belegt.includes(k));
  [0, 1].forEach((i) => {
    const n = von(`platz${i + 1}`), k = belegt[i];
    if (k) neu(NAMEN[k], `Stufe ${stufe(a, k, 5)}`, [schreib(WORT[k], preise[k])], n.x, n.y, n.z + 0.9, true, inselListe.indexOf(n));
    else { // freier Platz: ein Schild wie die anderen, mit den möglichen Gebäuden und dem Stift statt der Stufe
      neu(offen.map((w) => NAMEN[w]).join(' · '), '✍', [], n.x, n.y + 0.15, n.z + 0.1, true, inselListe.indexOf(n));
      Object.assign(out[out.length - 1], { art: 'platz', oben: true });
    }
  });
  if (a.beruf) { const n = von('beruf'); neu(NAMEN[a.beruf], 'Beruf', [], n.x, n.y, n.z + 0.9, true, inselListe.indexOf(n)); }
  else if (buildings.reduce((s, n) => s + n, 0) >= 20) { const [x, z] = ort(L, ORTE.ecke); neu('Beruf', 'noch frei', ['✍ beruf'], x, 0.05, z + 0.6, false); }
  const hafen = stufe(a, 'hafen', 8);
  const [ax, az] = rim(L, ANLEGER_NEU, 1.2);
  neu('Anleger', stand(hafen), [schreib('hafen', preise.hafen)], ax, 0.6, az, hafen > 0);
  const m = stufe(a, 'stollen', 4), mineIsel = von('mine');
  neu('Mine', stand(m), ['✍ schürfen', schreib('stollen', preise.stollen)], mineIsel.x, mineIsel.y, mineIsel.z + 0.9, m > 0, inselListe.indexOf(mineIsel));
  if (a.haus && preise.scholle != null) neu(NAMEN.schollen[stufe(a, 'scholle', 3)], 'noch leer', [schreib('scholle', preise.scholle)], von('brut').x, von('brut').y - 0.6, von('brut').z, false, inselListe.indexOf(von('brut')));
  return out;
}

/**
 * Rückt Schilder, die sich überdecken, so wenig wie möglich (seitlich oder nach oben/unten), damit jedes bei seinem
 * Gebäude bleibt. Kästen {x, y, w, h, vor?} in Bildpunkten; setzt dx/dy. `vor` = letzte Verschiebung: bleibt sie frei
 * und ist kaum weiter, bleibt das Schild dort (kein Springen beim Kameraschwenk).
 */
export function entzerren(kaesten, breit = 1080, unten = Infinity) {
  const gesetzt = [];
  const rang = (k) => (k.fest ? 2 : k.zuerst ? 1 : 0);
  for (const k of [...kaesten].sort((p, q) => rang(q) - rang(p) || p.y - q.y)) {
    if (k.fest) { gesetzt.push({ x: k.x, y: k.y, w: k.w, h: k.h }); continue; }
    const frei = ([x, y]) => gesetzt.every((g) => Math.abs(g.x - x) >= (g.w + k.w) / 2 || Math.abs(g.y - y) >= (g.h + k.h) / 2);
    const weg = ([x, y]) => Math.abs(x - k.x) + 1.3 * Math.abs(y - k.y);
    const imBild = (x) => Math.max(k.w / 2 + 8, Math.min(breit - k.w / 2 - 8, x));
    const hoch = (y) => Math.min(unten - k.h / 2, y);
    let best = [imBild(k.x), hoch(k.y)];
    if (!frei(best)) {
      const xs = [best[0]], ys = [best[1]];
      for (const g of gesetzt) {
        const a = (g.w + k.w) / 2 + 1, b = (g.h + k.h) / 2 + 1;
        xs.push(imBild(g.x - a), imBild(g.x + a));
        ys.push(hoch(g.y - b), hoch(g.y + b));
      }
      let min = Infinity;
      for (const x of xs) for (const y of ys) {
        const d = weg([x, y]);
        if (d < min && frei([x, y])) { min = d; best = [x, y]; }
      }
      if (k.vor) { const alt = [k.x + k.vor[0], k.y + k.vor[1]]; if (frei(alt) && weg(alt) < min + 30) best = alt; }
    }
    k.dx = best[0] - k.x;
    k.dy = best[1] - k.y;
    gesetzt.push({ x: best[0], y: best[1], w: k.w, h: k.h });
  }
  return kaesten;
}

/** Höhe im Bild (1920 hoch) in Bildpunkten: kleines Namensschild; mit der Schreib-Zeile darunter. */
export const CHIP_PX = 32;
export const KARTE_PX = CHIP_PX * 2 + 3;
/** So lange bleibt eine Karte offen, dann ist das nächste Gebäude dran. */
export const KARTE_MS = 3200;
/** Tiefer dürfen Schilder nicht: darunter liegen Namensplakette, Tipp und „Gleich dran“. */
export const UNTEN_PX = 1300;
const _v = new THREE.Vector3();

function leinwand(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}
function fertig(c) {
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { tex, w: c.width, h: c.height };
}
function kasten(g, x, y, w, h, r, farbe) { g.fillStyle = farbe; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
const zahl = (sub) => (/^Stufe (\d+)$/.exec(sub) || [])[1];

/** Kleines Schild: Name und die Stufe als goldene Marke. */
function maleChip(name, sub) {
  if (typeof document === 'undefined') return null; // Tests in Node
  const marke = zahl(sub) ?? '';
  const schrift = '800 21px system-ui, sans-serif';
  let g = leinwand(1, 1)[1];
  g.font = schrift;
  const tw = g.measureText(name).width;
  const w = Math.ceil(tw + 20 + (marke ? 32 : 0));
  let c;
  [c, g] = leinwand(w, CHIP_PX);
  kasten(g, 0, 0, w, CHIP_PX, 16, 'rgba(30,24,48,0.72)');
  g.font = schrift; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#ffffff'; g.fillText(name, 10, 17);
  if (marke) {
    kasten(g, w - 32, 3, 29, 26, 13, '#ffcf3a');
    g.textAlign = 'center'; g.fillStyle = '#14102a'; g.fillText(marke, w - 17.5, 17);
  }
  return fertig(c);
}
/** Schild am freien Bauplatz: die möglichen Gebäude, ein Stift zum Abschreiben und ein Zeiger auf den Platz. */
function malePlatz(name) {
  if (typeof document === 'undefined') return null;
  const schrift = '800 21px system-ui, sans-serif';
  let g = leinwand(1, 1)[1];
  g.font = schrift;
  const w = Math.ceil(g.measureText(name).width + 62), h = CHIP_PX + 18;
  let c;
  [c, g] = leinwand(w, h);
  kasten(g, 0, 0, w, CHIP_PX + 2, 17, 'rgba(30,24,48,0.72)');
  g.fillStyle = 'rgba(30,24,48,0.72)';
  g.beginPath(); g.moveTo(w / 2 - 11, CHIP_PX + 2); g.lineTo(w / 2 + 11, CHIP_PX + 2); g.lineTo(w / 2, h); g.closePath(); g.fill();
  g.font = schrift; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillStyle = '#ffffff'; g.fillText(name, 11, 18);
  // tiefblauer Kreis mit weißem Rand: darauf hebt sich die gelbe Hand klar ab
  const x = w - 19, y = 17;
  g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fillStyle = '#ffffff'; g.fill();
  g.beginPath(); g.arc(x, y, 13.5, 0, Math.PI * 2); g.fillStyle = '#1b2a8a'; g.fill();
  g.font = '18px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('✍️', x, y + 1);
  return fertig(c);
}
/** Aufgeklappte Karte: oben klein Name und Stufe, darunter was man in den Chat schreibt. */
function maleKarte(name, sub, wort) {
  if (typeof document === 'undefined') return null;
  const oben = maleChip(name, sub).tex.image;
  const schrift = '800 21px system-ui, sans-serif';
  const text = wort.replace(/^✍\s*/, '✍️ schreib ');
  let g = leinwand(1, 1)[1];
  g.font = schrift;
  const unten = Math.ceil(g.measureText(text).width + 20);
  const w = Math.max(oben.width, unten);
  let c;
  [c, g] = leinwand(w, KARTE_PX);
  g.drawImage(oben, (w - oben.width) / 2, 0);
  kasten(g, (w - unten) / 2, CHIP_PX + 3, unten, CHIP_PX, 16, '#7ef0d0');
  g.font = schrift; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#14102a'; g.fillText(text, w / 2, CHIP_PX + 20);
  return fertig(c);
}

/**
 * Die Schilder als Sprites: immer gleich groß im Bild, immer vor den Bauten. Alle tragen ein kleines Namensschild;
 * reihum bekommt genau eines darunter eine kleine Zeile „✍️ schreib …“. fov: senkrechter Öffnungswinkel der Spielkamera.
 */
export function createSchilder(liste, fov = 40, monster = null) {
  const group = new THREE.Group();
  const einheit = (2 * Math.tan((fov * Math.PI) / 360)) / 1920; // Bildpunkt → Sprite-Maß ohne Größenabnahme
  const eintraege = liste.map((e) => {
    const chip = e.chip ? ((e.art === 'platz' ? malePlatz(e.name) : maleChip(e.name, e.sub)) ?? { tex: null, w: 110, h: CHIP_PX }) : null;
    const karten = e.worte.map((w) => maleKarte(e.name, e.sub, w) ?? { tex: null, w: 240, h: KARTE_PX });
    const mat = new THREE.SpriteMaterial({ map: chip?.tex ?? karten[0]?.tex ?? null, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, sizeAttenuation: false, fog: false });
    const s = new THREE.Sprite(mat);
    s.position.set(e.x, e.y, e.z);
    s.name = [e.name, e.sub, ...e.worte].join(' · ');
    group.add(s);
    return { s, chip, karten, vor: null, y: e.y, insel: e.insel ?? -1, oben: !!e.oben };
  });
  // Reihum je Karte ein Wort; wer mehrere hat (freier Platz, Mine), kommt entsprechend öfter dran.
  const reihum = [];
  for (let k = 0; k < 3; k++) for (const e of eintraege) if (e.karten[k]) reihum.push([e, e.karten[k]]);
  const zeige = (e, b, gross) => {
    e.jetzt = b;
    e.s.material.opacity = b ? 1 : 0;
    if (!b) return;
    e.s.material.map = b.tex;
    e.s.scale.set(b.w * einheit, b.h * einheit, 1);
    e.s.renderOrder = gross ? 22 : 20;
  };
  // Ohne kleines Schild: durchsichtig, bis seine Karte dran ist (nicht unsichtbar, sonst bekäme es die nächste Größe nicht).
  eintraege.forEach((e) => { zeige(e, e.chip, false); if (!e.chip) { e.s.visible = true; e.s.material.opacity = 0; e.s.scale.setScalar(0.0001); } });
  // Einmal je Bild vor dem Zeichnen entzerren: läuft an einem unsichtbaren Hilfsnetz mit niedrigerer renderOrder.
  const wache = new THREE.Sprite(new THREE.SpriteMaterial({ opacity: 0, transparent: true, depthWrite: false }));
  wache.frustumCulled = false;
  wache.renderOrder = 19;
  wache.scale.setScalar(0.001);
  let start = null;
  wache.onBeforeRender = (_r, _s, camera) => {
    const jetzt = performance.now();
    start ??= jetzt;
    const offen = reihum.length ? reihum[Math.floor((jetzt - start) / KARTE_MS) % reihum.length] : null;
    const breit = 1920 * camera.aspect;
    for (const e of eintraege) {
      const auf = offen && offen[0] === e;
      zeige(e, auf ? offen[1] : e.chip, auf);
    }
    const kaesten = eintraege.filter((e) => e.jetzt).map((e) => {
      e.s.getWorldPosition(_v).project(camera);
      const { w, h } = e.jetzt;
      // Die offene Karte steht zuerst fest (vorn), die kleinen Schilder rücken um sie herum.
      return { e, vor: e.vor, zuerst: !!offen && offen[0] === e, x: ((_v.x + 1) / 2) * breit, y: ((1 - _v.y) / 2) * 1920 + (e.oben ? -h / 2 : h / 2), w, h };
    });
    if (monster && group.parent) { // das Monster bleibt frei
      const bild = (x, y, z) => { group.parent.localToWorld(_v.set(x, y, z)).project(camera); return [((_v.x + 1) / 2) * breit, ((1 - _v.y) / 2) * 1920]; };
      const fuss = bild(monster.x, 0, monster.z), kopf = bild(monster.x, monster.h, monster.z), seite = bild(monster.x + monster.r, 0, monster.z);
      kaesten.push({ fest: true, x: fuss[0], y: (fuss[1] + kopf[1]) / 2, w: Math.abs(seite[0] - fuss[0]) * 2, h: Math.abs(fuss[1] - kopf[1]) });
    }
    for (const k of entzerren(kaesten, breit, UNTEN_PX)) {
      if (k.fest) continue;
      k.e.vor = [k.dx, k.dy];
      k.e.s.center.set(0.5 - k.dx / k.w, (k.e.oben ? 0 : 1) + k.dy / k.h);
    }
  };
  if (eintraege.length) group.add(wache);
  return {
    group,
    /** Schilder schweben mit ihrer Scholle. */
    hub(h) { for (const e of eintraege) if (e.insel >= 0) e.s.position.y = e.y + (h[e.insel] || 0); },
    dispose() {
      for (const e of eintraege) { e.chip?.tex?.dispose(); for (const k of e.karten) k.tex?.dispose(); e.s.material.dispose(); }
      wache.material.dispose();
    },
  };
}
