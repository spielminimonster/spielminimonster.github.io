// Oberflächen für die Natur der Mini-Monster-Welt: Farben je Region, im Code erzeugte Texturen
// (keine Bilddateien) und die Materialien, die Struktur, Wind, Glühen und Randlicht liefern.
//
// Schnittstelle
//   FARBEN[region]            Palette der Region: haupt, akzent, schatten, nacht {…}, dazu Laub-, Stamm-,
//                             Fels-, Boden- und Leuchtfarben (Reihen laufen von dunkel/unten nach hell/oben)
//   LAGE                      Namen der Struktur-Lagen (glatt, laub, rinde, stein, holz, schnee, stoff, moos,
//                             kristall, kruste, pilz, gold) – Wert für das Attribut aFx.y
//   naturMaterial()           EIN Material für alle Natur-Modelle: Eckenfarben, Struktur-Lage (dreiseitig
//                             aufgelegt, mit Relief), Wind, Glühen, Schnee-Glitzern, Randlicht
//   naturTiefe()              passendes Schatten-Material (derselbe Wind)
//   fluessigMaterial(art, o)  'teich' | 'fall' | 'lava' – bewegte Oberfläche, braucht UVs
//   teilchenMaterial(art, o)  schwebende Teilchen (Blätter, Blüten, Schnee, Funken, Sporen, Glühwürmchen)
//   bodenTextur(region)       { map, emissiveMap } 1024er Kachel für die Inselfläche
//   bodenMaterial(region)     fertiges Boden-Material dazu
//   textur(art, dunkel, hell) farbige Kachel: 'gras' | 'erde' | 'stein' | 'holz' | 'rinde' | 'schnee' |
//                             'lava' | 'wasser' | 'stoff' | 'laub' | 'moos' | 'kristall' | 'pilz'
//   verlauf(geo, unten, oben) Farbverlauf über die Höhe als Eckenfarben auf eine beliebige Geometrie
//   takt(t, env)              einmal je Bild: Zeit, Wind, Nacht (env = { night, wind, region })
//   entsorgeOberflaechen()    gibt alle Texturen und Materialien frei

import * as THREE from 'three';
import { FESTE_WELTEN, WELTEN, optikOf, warnOnce, weltGueltig } from './welten/zugriff.js';

export const REGION_NAMEN = ['Brutwiese', 'Pilzwald', 'Sumpf', 'Vulkan', 'Eiswüste', 'Himmelsinseln', ...WELTEN.map((w) => w.name)];

/**
 * Farben je Region. Reihen gehen von dunkel (unten, Schatten) nach hell (oben, Licht).
 * Das Laub bleibt etwas gedeckter als die Figuren (PAL.pink, PAL.teal, PAL.gold); nur Spitzen,
 * Blüten und Leuchtpunkte gehen in die volle Sättigung.
 */
const FARBEN_FEST = [
  { // 0 Brutwiese – sattes Grün mit Türkis-Schatten, Rosa und Gold als Akzent
    name: 'Brutwiese', haupt: 0x35b46a, akzent: 0xff7fb0, schatten: 0x1b5e5a,
    nacht: { haupt: 0x1f7f86, akzent: 0xffb0d0, schatten: 0x141a52, rand: 0x4fe6ff },
    laub: [0x0e4f48, 0x1a8552, 0x38b04c, 0x86d455], laub2: [0x1f6a3c, 0x44a23a, 0x86c440, 0xd2e05e],
    bluete: [0xa02664, 0xe0508f, 0xff86b6, 0xffc2d8], weide: [0x2f7a40, 0x66b044, 0xa8d458, 0xdcf07a],
    stamm: [0x4a3040, 0x8a5a48, 0xb88860], birke: [0xd9d2e6, 0xfaf4ea], holz: [0x6b4638, 0xb98a5c],
    fels: [0x55507e, 0x8d86b4, 0xbdb6dc], kappe: [0x3f9a46, 0x8fd65a], kappeLage: 'moos',
    gras: [0x1f8a52, 0x4cc25a, 0xa8e670], blumen: [0xffcf3a, 0xff7ab0, 0xfff6e0, 0x9fe8ff, 0xb38cff], blumenGlut: 0,
    frucht: 0xff4b4b, glut: 0xffe08a, kristall: [0x1fa0a8, 0x6ff0e0], stoff: [0xff3d81, 0xffcf3a, 0x1fd1b8],
    wasser: [0x1c6fb0, 0x6fd8e8], rand: 0xbff0ff, teilchen: [0xffb8d4, 0xfff0f6, 0xbfe86a],
  },
  { // 1 Pilzwald – Blaugrün und Violett, Hüte in Türkis, Magenta, Lila und Orange
    name: 'Pilzwald', haupt: 0x1f9aa0, akzent: 0xff5c9a, schatten: 0x1a1c5a,
    nacht: { haupt: 0x1a6a90, akzent: 0xff8ac4, schatten: 0x0e0c36, rand: 0x4fffd8 },
    laub: [0x123e62, 0x1b7a86, 0x2fb89a, 0x8ae8b8], laub2: [0x3a2a7a, 0x6a4ad0, 0xa884f0, 0xe2ccff],
    hut: [[0x0f7f8c, 0x1fc4b4, 0x7ff2dc], [0x9a2470, 0xe8509c, 0xffa2cc], [0x4a34b4, 0x8a66ee, 0xc8b0ff], [0xc2501e, 0xf58a36, 0xffd07a]],
    stiel: [0x8f7fb4, 0xd9cbe6, 0xfff4e6], lamelle: [0xbff8ec, 0xfffbe8], tupfen: 0xfff6e0,
    stamm: [0x3a2c5a, 0x7a66a4, 0xb8a6d8], holz: [0x54407a, 0xa48cc8],
    fels: [0x30306a, 0x5a62a8, 0x8f9ad8], kappe: [0x1b8a86, 0x55e0b8], kappeLage: 'moos',
    gras: [0x12566a, 0x1fa094, 0x74ecc0], blumen: [0x7ff2dc, 0xff8ac4, 0xc8b0ff, 0xffd07a], blumenGlut: 0.9,
    frucht: 0xff8ac4, glut: 0x9ffff0, kristall: [0x8a4ae0, 0xe0a8ff], stoff: [0xff5c9a, 0x35d0c0, 0xffcf3a],
    wasser: [0x143a7a, 0x3fd0c8], rand: 0x7fffe6, teilchen: [0x9ffff0, 0xffa2cc, 0xc8b0ff],
  },
  { // 2 Sumpf – Oliv und Moosgold, tiefes Flaschengrün, Orchideen-Lila als Akzent
    name: 'Sumpf', haupt: 0x5d7a3a, akzent: 0xb06ad8, schatten: 0x1c2e2a,
    nacht: { haupt: 0x2f5a4a, akzent: 0xd8ff6a, schatten: 0x0c1a1c, rand: 0xa8ff6a },
    laub: [0x10302e, 0x1f5240, 0x3a7c40, 0x86aa48], laub2: [0x263e22, 0x4a6a2c, 0x869a36, 0xcfca5a],
    moos: [0x566a26, 0x94a83a, 0xd6dc6a], stamm: [0x2a2428, 0x574a40, 0x8a765c], holz: [0x4a3a30, 0x8a7052],
    fels: [0x36423e, 0x64756a, 0x9aac96], kappe: [0x587a34, 0xa8c24a], kappeLage: 'moos',
    gras: [0x2c4a2e, 0x5f8438, 0xb4c456], blumen: [0xb06ad8, 0xffd86a, 0xe8f0c0, 0xff8ab0], blumenGlut: 0.5,
    frucht: 0xd8ff6a, glut: 0xd8ff6a, kristall: [0x4a8a3a, 0xc8ff7a], stoff: [0xb06ad8, 0xd8c84a, 0x4aa88a],
    wasser: [0x16302c, 0x5a9a6a], rand: 0xd0f08a, teilchen: [0xc8d86a, 0x8aa84a, 0xe8f0a0],
  },
  { // 3 Vulkan – Kohle und Asche, Laub wie Flammen: Dunkelrot über Orange nach Gelb
    name: 'Vulkan', haupt: 0xd8442a, akzent: 0xffc23d, schatten: 0x1c1218,
    nacht: { haupt: 0xa82a1e, akzent: 0xff8a3a, schatten: 0x0c0508, rand: 0xff5a2a },
    laub: [0x6e1420, 0xc42c26, 0xf5702a, 0xffc94a], laub2: [0x4a1a2c, 0x8a2a3a, 0xd85a3a, 0xffa25a],
    stamm: [0x16101a, 0x33242e, 0x5a4048], holz: [0x2c2028, 0x6a4a48],
    fels: [0x1f1820, 0x44353e, 0x7a626a], kappe: [0x4a3c44, 0x8a747a], kappeLage: 'stein',
    gras: [0x33262c, 0x6a4a44, 0xc8703a], blumen: [0xff6a1a, 0xffc23d, 0xff3d3d], blumenGlut: 1.4,
    frucht: 0xffc23d, glut: 0xff6a1a, kristall: [0xc42c26, 0xffa25a], stoff: [0xd8342a, 0xffc23d, 0x4a3038],
    wasser: [0x8a1a10, 0xffb03a], rand: 0xff8a4a, teilchen: [0xff8a3a, 0xffd24a, 0xff4a2a],
  },
  { // 4 Eiswüste – Tannengrün unter Schnee, Eisblau, ein Hauch Rosa
    name: 'Eiswüste', haupt: 0x1f7a80, akzent: 0xff9ac8, schatten: 0x2a3f86,
    nacht: { haupt: 0x15506a, akzent: 0xb8a0ff, schatten: 0x0c1440, rand: 0x7fd4ff },
    laub: [0x0f3f52, 0x1a6f78, 0x35a392, 0x92dcc8], laub2: [0x1c3a6a, 0x2f6a9a, 0x5aa6c8, 0xb0e0ec],
    schnee: [0x9fbdf0, 0xdcebff, 0xffffff], eis: [0x3a6ed0, 0x74bcf5, 0xcff2ff],
    stamm: [0x34293f, 0x6a5a74, 0x9a8aa4], birke: [0xb9c8ec, 0xf4f8ff], holz: [0x4a3c54, 0x8a7a94],
    fels: [0x3f4e82, 0x7890c8, 0xb4cdf0], kappe: [0xcfe2ff, 0xffffff], kappeLage: 'schnee',
    gras: [0x5a86c0, 0xa4c8ee, 0xf0f8ff], blumen: [0xff9ac8, 0xcff2ff, 0xb8a0ff], blumenGlut: 0.4,
    frucht: 0xff5c8a, glut: 0x8fe0ff, kristall: [0x4a8ae8, 0xbfeaff], stoff: [0xff5c8a, 0x4da3ff, 0xfff6e0],
    wasser: [0x2a5ab0, 0xa8e4ff], rand: 0xcfeaff, teilchen: [0xffffff, 0xdcebff, 0xcff2ff],
  },
  { // 5 Himmelsinseln – Goldlaub, Marmor, Rosa und Flieder
    name: 'Himmelsinseln', haupt: 0xf0a83a, akzent: 0xd88ae0, schatten: 0x6a4aa8,
    nacht: { haupt: 0xc8862a, akzent: 0xc9a8ff, schatten: 0x2c1a66, rand: 0xc9a8ff },
    laub: [0x7a3a1e, 0xc86a1e, 0xf5a428, 0xffd95a], laub2: [0x7a50c0, 0xc880e0, 0xffb0dc, 0xffd4ec],
    stamm: [0x9a82b8, 0xd8c8e0, 0xf8eedc], birke: [0xe0d2ec, 0xfff8ea], holz: [0xa890c0, 0xf0e2c8],
    fels: [0x7c6ab4, 0xbba8dc, 0xf4e8dc], kappe: [0xe0b24a, 0xffe890], kappeLage: 'moos',
    gras: [0xb88a3a, 0xe8c45a, 0xfff0a0], blumen: [0xff9ad0, 0xc9a8ff, 0x9fe8ff, 0xfff6e0], blumenGlut: 0.5,
    frucht: 0xffe08a, glut: 0xffe08a, kristall: [0xd88ae0, 0xffe0fa], stoff: [0xd88ae0, 0xffd65a, 0x9fe8ff],
    wasser: [0x5a7ae0, 0xcff2ff], rand: 0xffe8b0, teilchen: [0xffe08a, 0xfff6d0, 0xffb0dc],
  },
];

/** Entsättigt eine Hex-Farbe zu Grau (k = Anteil Grau, 0 bis 1). */
function entsaettigt(hex, k) {
  const r = (hex >> 16) & 255, g = (hex >> 8) & 255, b = hex & 255;
  const y = 0.3 * r + 0.59 * g + 0.11 * b;
  const m = (v) => Math.round(v + (y - v) * k);
  return (m(r) << 16) | (m(g) << 8) | m(b);
}
const blassOf = (v, k) => (typeof v === 'number' ? entsaettigt(v, k) : Array.isArray(v) ? v.map((x) => blassOf(x, k)) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([n, x]) => [n, n === 'name' ? x : blassOf(x, k)])) : v);
/** Neutrale Standard-Palette (die Brutwiese ohne Farbe) für Welten ohne eigene `farben` und für unbekannte Nummern. */
export const FARBEN_STANDARD = { ...blassOf(FARBEN_FEST[0], 0.82), name: 'Standard', blumenGlut: 0 };

/**
 * Paletten je Welt-Nummer, lückenlos bis zur letzten Welt: die festen aus der Tabelle, die übrigen aus optik.farben
 * der Welt (sonst FARBEN_STANDARD). Fehlende Felder einer Welt-Palette ergänzt die Standard-Palette.
 */
export const FARBEN = [
  ...FARBEN_FEST,
  ...WELTEN.map((w, i) => {
    const f = optikOf(FESTE_WELTEN + i).farben;
    return f && typeof f === 'object' ? { ...FARBEN_STANDARD, ...f, name: w.name } : { ...FARBEN_STANDARD, name: w.name };
  }),
];
/** Palette der Welt `region`; unbekannte Nummern bekommen die Standard-Palette (nie die einer anderen Welt). */
export function farbenOf(region) {
  if (weltGueltig(region)) return FARBEN[region];
  warnOnce('farben' + region, `unbekannte Welt ${region}: Standard-Palette`);
  return FARBEN_STANDARD;
}

/** Struktur-Lagen des Natur-Materials (Wert für aFx.y). */
export const LAGE = { glatt: 0, laub: 1, rinde: 2, stein: 3, holz: 4, schnee: 5, stoff: 6, moos: 7, kristall: 8, kruste: 9, pilz: 10, gold: 11 };
const LAGEN = Object.keys(LAGE);
// je Lage: Wiederholungen je Einheit, Relief, Kontrast der Zeichnung, Rauheit, Glitzern, Glut-Risse
const L_SKALA = [1.0, 2.1, 1.7, 1.1, 2.4, 1.3, 5.0, 2.6, 1.1, 0.9, 1.8, 1.0];
const L_RELIEF = [0.0, 1.0, 1.3, 1.1, 0.8, 0.5, 0.6, 0.9, 0.5, 1.3, 0.35, 0.0];
const L_KONTRAST = [0.1, 0.34, 0.55, 0.45, 0.45, 0.16, 0.28, 0.42, 0.3, 0.5, 0.22, 0.08];
const L_RAU = [0.5, 0.62, 0.82, 0.78, 0.62, 0.5, 0.85, 0.92, 0.16, 0.72, 0.34, 0.3];
const L_GLITZER = [0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0.35];
const L_RISSE = [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0];

function rng(seed) {
  let a = (seed * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ Kacheln malen

function leinwand(S) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  return [c, c.getContext('2d', { willReadFrequently: true })];
}
const grau = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;
/** Zeichnet 9-fach versetzt, damit die Kachel nahtlos wird. */
function rundum(g, S, fn) {
  for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
    g.save();
    g.translate(dx, dy);
    fn();
    g.restore();
  }
}
function flecken(g, S, R, n, r0, r1, v0, v1, a) {
  for (let i = 0; i < n; i++) {
    const x = R() * S, y = R() * S, r = r0 + R() * (r1 - r0), v = v0 + R() * (v1 - v0);
    rundum(g, S, () => {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, grau(v, a));
      gr.addColorStop(1, grau(v, 0));
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    });
  }
}
function striche(g, S, R, n, len, breite, v0, v1, a, winkel = null, streu = 0.4) {
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = R() * S, y = R() * S, w = (winkel ?? R() * 6.283) + (R() - 0.5) * streu, l = len * (0.5 + R());
    g.strokeStyle = grau(v0 + R() * (v1 - v0), a);
    g.lineWidth = breite * (0.6 + R() * 0.8);
    rundum(g, S, () => {
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(w) * l, y + Math.sin(w) * l);
      g.stroke();
    });
  }
}
function risse(g, S, R, n, schritte, breite, farbe) {
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.strokeStyle = farbe;
  for (let i = 0; i < n; i++) {
    let x = R() * S, y = R() * S, w = R() * 6.283;
    const pts = [[x, y]];
    for (let k = 0; k < schritte; k++) {
      w += (R() - 0.5) * 1.5;
      x += Math.cos(w) * (6 + R() * 12);
      y += Math.sin(w) * (6 + R() * 12);
      pts.push([x, y]);
    }
    g.lineWidth = breite * (0.5 + R());
    rundum(g, S, () => {
      g.beginPath();
      pts.forEach(([px, py], k) => g[k ? 'lineTo' : 'moveTo'](px, py));
      g.stroke();
    });
  }
}

/** Maler je Lage: füllen Helligkeit (128 = neutral) und – wo nötig – eine Maske (Glitzern, Glut-Risse). */
const MALER = {
  glatt(g, S, R) {
    g.fillStyle = grau(128); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 30, 20, 60, 110, 146, 0.35);
  },
  laub(g, S, R) { // überlappende Blattschuppen
    g.fillStyle = grau(96); g.fillRect(0, 0, S, S);
    const cols = 6, rows = 8, w = S / cols, h = S / rows;
    for (let r = rows; r >= -1; r--) for (let c = 0; c < cols; c++) {
      const x = (c + (r % 2 ? 0.5 : 0)) * w + (R() - 0.5) * 6, y = r * h + (R() - 0.5) * 5, v = 122 + R() * 46;
      rundum(g, S, () => {
        const gr = g.createLinearGradient(x, y - h * 0.2, x, y + h * 1.5);
        gr.addColorStop(0, grau(v - 46));
        gr.addColorStop(0.55, grau(v));
        gr.addColorStop(1, grau(v + 34));
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(x - w * 0.56, y);
        g.quadraticCurveTo(x - w * 0.56, y + h * 1.25, x, y + h * 1.62);
        g.quadraticCurveTo(x + w * 0.56, y + h * 1.25, x + w * 0.56, y);
        g.closePath();
        g.fill();
        g.strokeStyle = grau(70, 0.32);
        g.lineWidth = 2;
        g.stroke();
        g.strokeStyle = grau(v + 40, 0.35);
        g.lineWidth = 1.5;
        g.beginPath(); g.moveTo(x, y + h * 0.3); g.lineTo(x, y + h * 1.45); g.stroke();
      });
    }
  },
  rinde(g, S, R) { // senkrechte Furchen
    g.fillStyle = grau(132); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 26; i++) {
      const x0 = R() * S, a = 3 + R() * 7, k = 1 + Math.floor(R() * 3), ph = R() * 6.283, dark = R() < 0.6;
      g.strokeStyle = dark ? grau(62 + R() * 30, 0.8) : grau(170 + R() * 30, 0.55);
      g.lineWidth = dark ? 3 + R() * 5 : 2 + R() * 3;
      rundum(g, S, () => {
        g.beginPath();
        for (let y = 0; y <= S; y += 8) g[y ? 'lineTo' : 'moveTo'](x0 + a * Math.sin((y / S) * 6.283 * k + ph), y);
        g.stroke();
      });
    }
    striche(g, S, R, 60, 10, 2, 70, 100, 0.5, 0, 0.5);
  },
  stein(g, S, R) {
    g.fillStyle = grau(128); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 40, 14, 50, 92, 164, 0.45);
    for (let i = 0; i < 500; i++) { g.fillStyle = grau(R() < 0.5 ? 86 : 176, 0.5); g.fillRect(R() * S, R() * S, 1.5 + R() * 2, 1.5 + R() * 2); }
    risse(g, S, R, 7, 7, 2.2, grau(54, 0.75));
  },
  holz(g, S, R) { // Maserung längs
    g.fillStyle = grau(130); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 46; i++) {
      const x0 = R() * S, a = 2 + R() * 4, ph = R() * 6.283;
      g.strokeStyle = R() < 0.5 ? grau(88 + R() * 20, 0.6) : grau(160 + R() * 24, 0.5);
      g.lineWidth = 1 + R() * 2.4;
      rundum(g, S, () => {
        g.beginPath();
        for (let y = 0; y <= S; y += 8) g[y ? 'lineTo' : 'moveTo'](x0 + a * Math.sin((y / S) * 6.283 + ph), y);
        g.stroke();
      });
    }
    for (let i = 0; i < 3; i++) {
      const x = R() * S, y = R() * S;
      rundum(g, S, () => {
        for (let k = 3; k > 0; k--) { g.strokeStyle = grau(70 + k * 10, 0.7); g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, k * 3.5, k * 6, 0, 0, 6.283); g.stroke(); }
      });
    }
  },
  schnee(g, S, R, m) {
    g.fillStyle = grau(136); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 46, 12, 44, 112, 160, 0.4);
    for (let i = 0; i < 150; i++) { m.fillStyle = grau(120 + R() * 135); m.beginPath(); m.arc(R() * S, R() * S, 0.8 + R() * 1.3, 0, 6.283); m.fill(); }
  },
  stoff(g, S, R) { // Gewebe
    g.fillStyle = grau(128); g.fillRect(0, 0, S, S);
    for (let i = 0; i < S; i += 8) {
      g.fillStyle = grau(i % 16 ? 150 : 104, 0.6); g.fillRect(i, 0, 4, S);
      g.fillStyle = grau(i % 16 ? 100 : 154, 0.45); g.fillRect(0, i + 2, S, 3);
    }
    flecken(g, S, R, 14, 30, 70, 110, 146, 0.3);
  },
  moos(g, S, R) { // kurzer Flor
    g.fillStyle = grau(120); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 30, 14, 40, 96, 156, 0.5);
    striche(g, S, R, 900, 7, 2, 66, 104, 0.6, -1.57, 1.2);
    striche(g, S, R, 900, 7, 1.8, 150, 196, 0.6, -1.57, 1.2);
  },
  kristall(g, S, R, m) { // schräge Schliff-Bahnen
    g.fillStyle = grau(126); g.fillRect(0, 0, S, S);
    striche(g, S, R, 26, 120, 14, 100, 168, 0.35, 1.1, 0.25);
    striche(g, S, R, 30, 90, 1.6, 180, 230, 0.6, 1.1, 0.25);
    for (let i = 0; i < 70; i++) { m.fillStyle = grau(140 + R() * 115); m.beginPath(); m.arc(R() * S, R() * S, 1 + R() * 1.8, 0, 6.283); m.fill(); }
  },
  kruste(g, S, R, m) { // Schollen mit Rissen (Maske = Glut in den Rissen)
    g.fillStyle = grau(132); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 40, 12, 46, 96, 168, 0.5);
    risse(g, S, R, 13, 8, 5, grau(58, 0.9));
    const R2 = rng(77);
    m.filter = 'blur(1.2px)';
    risse(m, S, R2, 11, 8, 3.2, grau(255, 0.95));
    m.filter = 'none';
    for (let i = 0; i < 300; i++) { g.fillStyle = grau(R() < 0.5 ? 80 : 170, 0.5); g.fillRect(R() * S, R() * S, 2, 2); }
  },
  pilz(g, S, R) { // feine Sprenkel, weiche Wolken
    g.fillStyle = grau(128); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 36, 10, 36, 104, 154, 0.4);
    for (let i = 0; i < 700; i++) { g.fillStyle = grau(R() < 0.5 ? 100 : 160, 0.45); g.beginPath(); g.arc(R() * S, R() * S, 0.8 + R() * 1.2, 0, 6.283); g.fill(); }
  },
  gold(g, S, R, m) {
    g.fillStyle = grau(128); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 20, 20, 60, 116, 142, 0.3);
    for (let i = 0; i < 40; i++) { m.fillStyle = grau(120 + R() * 135); m.beginPath(); m.arc(R() * S, R() * S, 1 + R() * 1.2, 0, 6.283); m.fill(); }
  },
  // nur als farbige Kachel (textur()), nicht als Lage
  erde(g, S, R) {
    g.fillStyle = grau(120); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 50, 10, 46, 86, 160, 0.5);
    for (let i = 0; i < 60; i++) {
      const x = R() * S, y = R() * S, r = 3 + R() * 7, v = 140 + R() * 60;
      rundum(g, S, () => { g.fillStyle = grau(v, 0.8); g.beginPath(); g.ellipse(x, y, r, r * 0.7, R() * 3, 0, 6.283); g.fill(); g.strokeStyle = grau(60, 0.5); g.lineWidth = 1.5; g.stroke(); });
    }
    striche(g, S, R, 200, 5, 1.5, 60, 90, 0.5);
  },
  wasser(g, S, R) {
    g.fillStyle = grau(96); g.fillRect(0, 0, S, S);
    flecken(g, S, R, 30, 20, 60, 70, 130, 0.5);
    g.filter = 'blur(0.8px)';
    risse(g, S, R, 16, 9, 3, grau(230, 0.7));
    g.filter = 'none';
  },
};
MALER.gras = MALER.moos;
MALER.lava = MALER.kruste;

const kacheln = new Map();
/** Graustufen-Kachel einer Lage: { lum: Canvas, maske: Canvas }. */
function kachel(art, S = 256) {
  const key = art + S;
  let k = kacheln.get(key);
  if (!k) {
    const [c, g] = leinwand(S);
    const [mc, m] = leinwand(S);
    m.fillStyle = '#000';
    m.fillRect(0, 0, S, S);
    (MALER[art] ?? MALER.glatt)(g, S, rng(11 + art.length * 7 + art.charCodeAt(0)), m);
    k = { lum: c, maske: mc, g, m };
    kacheln.set(key, k);
  }
  return k;
}

const frei = new Set(); // alles, was entsorgeOberflaechen() freigeben muss

let detailTex = null;
/** Alle Lagen als Schicht-Textur (sampler2DArray): R = Helligkeit/Relief, G = Maske. */
function detail() {
  if (detailTex) return detailTex;
  const S = 256;
  const data = new Uint8Array(S * S * 4 * LAGEN.length);
  LAGEN.forEach((name, i) => {
    const k = kachel(name, S);
    const a = k.g.getImageData(0, 0, S, S).data;
    const b = k.m.getImageData(0, 0, S, S).data;
    const o = i * S * S * 4;
    for (let p = 0; p < S * S; p++) {
      data[o + p * 4] = a[p * 4];
      data[o + p * 4 + 1] = b[p * 4];
      data[o + p * 4 + 3] = 255;
    }
  });
  detailTex = new THREE.DataArrayTexture(data, S, S, LAGEN.length);
  detailTex.format = THREE.RGBAFormat;
  detailTex.wrapS = detailTex.wrapT = THREE.RepeatWrapping;
  detailTex.minFilter = THREE.LinearMipmapLinearFilter;
  detailTex.magFilter = THREE.LinearFilter;
  detailTex.generateMipmaps = true;
  detailTex.needsUpdate = true;
  frei.add(detailTex);
  return detailTex;
}

const farbKacheln = new Map();
/** Farbige, nahtlose Kachel (CanvasTexture, sRGB) – z. B. für eigene MeshStandardMaterial-Flächen. */
export function textur(art, dunkel = 0x333333, hell = 0xffffff, S = 256) {
  const key = `${art}|${dunkel}|${hell}|${S}`;
  let t = farbKacheln.get(key);
  if (!t) {
    const k = kachel(art, S);
    const src = k.g.getImageData(0, 0, S, S);
    const [c, g] = leinwand(S);
    const out = g.createImageData(S, S);
    const d = [(dunkel >> 16) & 255, (dunkel >> 8) & 255, dunkel & 255];
    const h = [(hell >> 16) & 255, (hell >> 8) & 255, hell & 255];
    for (let p = 0; p < S * S; p++) {
      const v = Math.min(1, Math.max(0, (src.data[p * 4] - 50) / 150));
      for (let q = 0; q < 3; q++) out.data[p * 4 + q] = d[q] + (h[q] - d[q]) * v;
      out.data[p * 4 + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    farbKacheln.set(key, t);
    frei.add(t);
  }
  return t;
}

// ------------------------------------------------------------------ Boden je Region

const css = (hex, a = 1) => `rgba(${(hex >> 16) & 255},${(hex >> 8) & 255},${hex & 255},${a})`;
// Rezepte: Grundton, Farbflecken [Farbe, Deckkraft, Anzahl, r0, r1], Halme, Tupfen, Leuchten
const BODEN_FEST = [
  { basis: 0x3aa658, flecken: [[0x78dc6e, 0.3, 150, 30, 110], [0x1e7850, 0.3, 130, 30, 120], [0xc8e05a, 0.22, 46, 40, 120], [0x1fa0a0, 0.2, 40, 50, 130], [0xa08a52, 0.16, 14, 30, 70]],
    halme: [[0x96eb78, 0.5], [0x196946, 0.45], [0xd8f07a, 0.35]], tupfen: [0xfff6e0, 0xffcf3a, 0xff7fb0, 0x9fe8ff], nTupfen: 260 },
  { basis: 0x1f7474, flecken: [[0x3fc0a4, 0.3, 140, 30, 110], [0x162f66, 0.34, 120, 30, 120], [0x6a4ad0, 0.2, 50, 40, 120], [0x7ff2dc, 0.16, 40, 20, 60]],
    halme: [[0x74ecc0, 0.42], [0x12365a, 0.45], [0xa884f0, 0.3]], tupfen: [0x9ffff0, 0xff8ac4, 0xc8b0ff], nTupfen: 200, leuchtTupfen: 0.8 },
  { basis: 0x4c5c34, flecken: [[0x7e9040, 0.32, 140, 30, 110], [0x26362a, 0.36, 120, 30, 120], [0x4a3a2a, 0.3, 50, 30, 90], [0xb4b84e, 0.2, 40, 30, 90], [0x1e3a34, 0.4, 16, 30, 70]],
    halme: [[0xb4c456, 0.4], [0x23331f, 0.45]], tupfen: [0xb06ad8, 0xffd86a, 0xe8f0c0], nTupfen: 110 },
  { basis: 0x3a2c34, flecken: [[0x5c4650, 0.34, 130, 30, 110], [0x1c141a, 0.4, 120, 30, 120], [0x7a4a3a, 0.2, 40, 30, 90], [0x8a747a, 0.16, 40, 20, 70]],
    halme: null, tupfen: [0x1a1216, 0x8a747a], nTupfen: 500, risse: [0xff6a1a, 0xffd24a], asche: true },
  { basis: 0xdcecff, flecken: [[0xffffff, 0.5, 150, 30, 110], [0xa9c9ee, 0.4, 120, 30, 120], [0x8fb0f0, 0.22, 40, 40, 120], [0xffd9ec, 0.14, 30, 40, 100]],
    halme: null, tupfen: [0xffffff], nTupfen: 300, wehen: true, glitzer: true },
  { basis: 0xf0dca4, flecken: [[0xfff6cc, 0.4, 140, 30, 110], [0xd8b070, 0.26, 110, 30, 120], [0xffc0e0, 0.26, 60, 40, 130], [0xcdb4ff, 0.26, 60, 40, 130]],
    halme: [[0xfff6c0, 0.45], [0xb8823a, 0.4], [0xffc0e0, 0.3]], tupfen: [0xff9ad0, 0xc9a8ff, 0xfff6e0, 0x9fe8ff], nTupfen: 260, glitzer: true },
];
/** Neutraler Standard-Boden: graue Kachel mit hellen und dunklen Flecken. */
const BODEN_STANDARD = { basis: 0x7a7888, flecken: [[0x9a98aa, 0.3, 140, 30, 110], [0x5a586a, 0.32, 120, 30, 120], [0xb4b2c4, 0.16, 40, 40, 120]], halme: null, tupfen: [0xd0d0dc], nTupfen: 120 };
/** Boden-Rezepte je Welt-Nummer: feste aus der Tabelle, die übrigen aus optik.boden (sonst Standard). */
const BODEN = [...BODEN_FEST, ...WELTEN.map((w, i) => { const b = optikOf(FESTE_WELTEN + i).boden; return b && typeof b === 'object' && b.basis !== undefined && Array.isArray(b.flecken) ? b : BODEN_STANDARD; })];
function bodenOf(region) {
  if (weltGueltig(region)) return BODEN[region];
  warnOnce('boden' + region, `unbekannte Welt ${region}: Standard-Boden`);
  return BODEN_STANDARD;
}

const boeden = new Map();
/** Bodenfläche der Region: { map, emissiveMap | null }. 1024er Kachel, nahtlos. */
export function bodenTextur(region, S = 1024) {
  const key = region + '|' + S;
  let b = boeden.get(key);
  if (b) return b;
  const rz = bodenOf(region);
  const R = rng(7 + region * 13);
  const [c, g] = leinwand(S);
  g.fillStyle = css(rz.basis);
  g.fillRect(0, 0, S, S);
  for (const [farbe, a, n, r0, r1] of rz.flecken) {
    for (let i = 0; i < n; i++) {
      const x = R() * S, y = R() * S, r = (r0 + R() * (r1 - r0)) * (S / 1024);
      rundum(g, S, () => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, css(farbe, a));
        gr.addColorStop(1, css(farbe, 0));
        g.fillStyle = gr;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      });
    }
  }
  g.lineCap = 'round';
  if (rz.halme) {
    for (let i = 0; i < 6400; i++) {
      const x = R() * S, y = R() * S, [farbe, a] = rz.halme[Math.floor(R() * rz.halme.length)];
      g.strokeStyle = css(farbe, a);
      g.lineWidth = 1.4 + R() * 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (R() - 0.5) * 5, y - 5, x + (R() - 0.5) * 9, y - 6 - R() * 10);
      g.stroke();
    }
  }
  if (rz.wehen) { // Schneewehen: lange, weiche Bahnen
    for (let i = 0; i < 90; i++) {
      const x = R() * S, y = R() * S, l = 60 + R() * 160;
      g.strokeStyle = R() < 0.5 ? 'rgba(255,255,255,.4)' : 'rgba(150,185,235,.3)';
      g.lineWidth = 3 + R() * 7;
      rundum(g, S, () => { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 10 + R() * 20, x + l, y + (R() - 0.5) * 16); g.stroke(); });
    }
  }
  if (rz.asche) risse(g, S, R, 26, 9, 5, 'rgba(18,12,16,.85)');
  for (let i = 0; i < rz.nTupfen; i++) {
    g.fillStyle = css(rz.tupfen[Math.floor(R() * rz.tupfen.length)], rz.asche ? 0.5 : 1);
    g.beginPath();
    g.arc(R() * S, R() * S, 2 + R() * 2.6, 0, 7);
    g.fill();
  }
  let em = null;
  if (rz.risse || rz.glitzer || rz.leuchtTupfen) {
    const [ec, e] = leinwand(S);
    e.fillStyle = '#000';
    e.fillRect(0, 0, S, S);
    const R2 = rng(99 + region);
    if (rz.risse) {
      e.filter = 'blur(5px)';
      const R3 = rng(41);
      risse(e, S, R3, 22, 9, 9, css(rz.risse[0], 0.6));
      e.filter = 'none';
      const R4 = rng(41);
      risse(e, S, R4, 22, 9, 3, css(rz.risse[1], 0.95));
      // dieselben Risse dunkel in die Farbkarte, damit sie auch bei Tag als Spalt zu lesen sind
      const R5 = rng(41);
      risse(g, S, R5, 22, 9, 7, 'rgba(20,10,10,.8)');
      const R6 = rng(41);
      risse(g, S, R6, 22, 9, 2.5, css(rz.risse[0], 0.9));
    }
    if (rz.glitzer) for (let i = 0; i < 900; i++) { e.fillStyle = grau(110 + R2() * 145); e.beginPath(); e.arc(R2() * S, R2() * S, 0.9 + R2() * 1.4, 0, 7); e.fill(); }
    if (rz.leuchtTupfen) for (let i = 0; i < 160; i++) {
      const x = R2() * S, y = R2() * S, r = 4 + R2() * 7;
      const gr = e.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, css(rz.tupfen[Math.floor(R2() * 3)], 0.9));
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      e.fillStyle = gr;
      e.fillRect(x - r, y - r, r * 2, r * 2);
    }
    em = new THREE.CanvasTexture(ec);
    em.colorSpace = THREE.SRGBColorSpace;
    em.wrapS = em.wrapT = THREE.RepeatWrapping;
    em.anisotropy = 4;
    frei.add(em);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  frei.add(map);
  b = { map, emissiveMap: em };
  boeden.set(key, b);
  return b;
}

const bodenMats = new Map();
/** Fertiges Material für die Inselfläche einer Region (nimmt Schatten an, leuchtet wo nötig). */
export function bodenMaterial(region) {
  let m = bodenMats.get(region);
  if (!m) {
    const t = bodenTextur(region);
    m = new THREE.MeshStandardMaterial({ map: t.map, roughness: region === 4 ? 0.7 : 0.95 });
    if (t.emissiveMap) {
      m.emissiveMap = t.emissiveMap;
      m.emissive = new THREE.Color(0xffffff);
      m.emissiveIntensity = region === 3 ? 1.5 : region === 1 ? 0.9 : 0.5;
    }
    bodenMats.set(region, m);
    frei.add(m);
  }
  return m;
}

// ------------------------------------------------------------------ Natur-Material

/** Gemeinsame Stellgrößen aller Natur-Materialien; takt() schreibt sie einmal je Bild. */
export const TAKT = {
  uZeit: { value: 0 },
  uWind: { value: 1 },
  uNacht: { value: 0 },
  uGlut: { value: 1 },
  uRand: { value: new THREE.Color(0xbff0ff) },
  uRandK: { value: 0.3 },
  uLicht: { value: new THREE.Color(1, 1, 1) },
  uDetail: { value: null },
};

const arr = (a) => `float[${a.length}](${a.map((v) => v.toFixed(2)).join(',')})`;

const VS_KOPF = /* glsl */ `
attribute vec3 aWind;
attribute vec2 aFx;
uniform float uZeit;
uniform float uWind;
varying vec3 vNatP;
varying vec3 vNatN;
varying vec3 vNatF;
`;
const VS_WIND = /* glsl */ `
{
  #ifdef USE_INSTANCING
    float nph = instanceMatrix[3].x * 1.7 + instanceMatrix[3].z * 2.3;
  #else
    float nph = 0.0;
  #endif
  float ph = aWind.y + nph;
  float boe = 0.62 + 0.38 * sin(uZeit * 0.31 + nph * 0.13);
  float w = aWind.x * uWind * boe;
  float s1 = sin(uZeit * 1.15 + ph);
  float s2 = sin(uZeit * 2.6 + ph * 1.7 + position.y * 1.6);
  transformed.x += (s1 * 0.75 + s2 * 0.25) * w * 0.075;
  transformed.z += (cos(uZeit * 0.93 + ph * 0.8) * 0.8 + s2 * 0.2) * w * 0.05;
  transformed.y += aWind.z * sin(uZeit * 0.9 + nph + aWind.y * 0.05) - abs(s1) * w * 0.012;
}
`;
const FS_KOPF = /* glsl */ `
uniform sampler2DArray uDetail;
uniform float uZeit;
uniform float uNacht;
uniform float uGlut;
uniform float uRandK;
uniform vec3 uRand;
varying vec3 vNatP;
varying vec3 vNatN;
varying vec3 vNatF;
const float NAT_SK[12] = ${arr(L_SKALA)};
const float NAT_RE[12] = ${arr(L_RELIEF)};
const float NAT_KO[12] = ${arr(L_KONTRAST)};
const float NAT_RA[12] = ${arr(L_RAU)};
const float NAT_GL[12] = ${arr(L_GLITZER)};
const float NAT_RI[12] = ${arr(L_RISSE)};
vec4 natTx;
int natI;
vec3 natRelief(vec3 pos, vec3 nor, vec2 dH, float seite) {
  vec3 sx = normalize(dFdx(pos));
  vec3 sy = normalize(dFdy(pos));
  vec3 r1 = cross(sy, nor);
  vec3 r2 = cross(nor, sx);
  float det = dot(sx, r1) * seite;
  vec3 grad = sign(det) * (dH.x * r1 + dH.y * r2);
  return normalize(abs(det) * nor - grad);
}
`;
const FS_FARBE = /* glsl */ `
{
  natI = int(vNatF.y + 0.5);
  vec3 bw = pow(abs(normalize(vNatN)), vec3(4.0));
  bw /= (bw.x + bw.y + bw.z);
  vec3 q = vNatP * NAT_SK[natI];
  float lage = float(natI);
  natTx = texture(uDetail, vec3(q.zy, lage)) * bw.x + texture(uDetail, vec3(q.xz, lage)) * bw.y + texture(uDetail, vec3(q.xy, lage)) * bw.z;
  diffuseColor.rgb *= 1.0 + (natTx.r - 0.5) * 2.0 * NAT_KO[natI];
}
`;
const FS_RAU = /* glsl */ `
roughnessFactor = clamp(NAT_RA[natI] + (0.5 - natTx.r) * 0.25, 0.08, 1.0);
`;
const FS_RELIEF = /* glsl */ `
normal = natRelief(-vViewPosition, normal, vec2(dFdx(natTx.r), dFdy(natTx.r)) * NAT_RE[natI] * 5.0, faceDirection);
`;
const FS_GLUT = /* glsl */ `
{
  float puls = 0.86 + 0.14 * sin(uZeit * 1.7 + vNatF.z);
  float g = vNatF.x * (0.6 + 0.7 * uNacht) * uGlut * puls;
  float ri = NAT_RI[natI];
  totalEmissiveRadiance += mix(diffuseColor.rgb * g, vec3(1.0, 0.4, 0.1) * natTx.g * g * 3.2, ri);
  float fu = sin(uZeit * 2.3 + dot(vNatP, vec3(37.0, 17.0, 29.0)));
  totalEmissiveRadiance += vec3(0.9, 0.96, 1.0) * natTx.g * NAT_GL[natI] * smoothstep(0.2, 1.0, fu) * (1.6 - 0.7 * uNacht);
}
`;
const FS_RAND = /* glsl */ `
{
  float fr = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6);
  outgoingLight += (diffuseColor.rgb * 0.7 + 0.06) * uRand * fr * uRandK;
}
`;

function verdrahte(sh) {
  Object.assign(sh.uniforms, TAKT);
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', VS_KOPF + '#include <common>')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VS_WIND + '\nvNatP = position; vNatN = normal; vNatF = vec3(aFx, aWind.y);');
}

let natMat = null;
let natTief = null;
/** Das eine Material aller Natur-Modelle (Eckenfarben + Attribute aWind, aFx). */
export function naturMaterial() {
  if (natMat) return natMat;
  TAKT.uDetail.value = detail();
  natMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0 });
  natMat.onBeforeCompile = (sh) => {
    verdrahte(sh);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', FS_KOPF + '#include <common>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FS_FARBE)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + FS_RAU)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + FS_RELIEF)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FS_GLUT)
      .replace('#include <opaque_fragment>', FS_RAND + '\n#include <opaque_fragment>');
  };
  natMat.customProgramCacheKey = () => 'mm-natur';
  frei.add(natMat);
  return natMat;
}
/** Schatten-Material mit demselben Wind (als mesh.customDepthMaterial setzen). */
export function naturTiefe() {
  if (natTief) return natTief;
  natTief = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  natTief.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, TAKT);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', 'attribute vec3 aWind;\nuniform float uZeit;\nuniform float uWind;\n#include <common>')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + VS_WIND);
  };
  natTief.customProgramCacheKey = () => 'mm-natur-tiefe';
  frei.add(natTief);
  return natTief;
}

// ------------------------------------------------------------------ Wasser, Wasserfall, Lava

const FL_KOPF = /* glsl */ `
uniform float uZeit;
uniform float uNacht;
uniform vec3 uTief;
uniform vec3 uFlach;
uniform vec3 uSchaum;
uniform float uSkala;
uniform float uLeucht;
float flWellen(vec2 p, float t) {
  vec2 q = p;
  float c = 0.0;
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    q += vec2(sin(q.y * 1.9 + t * 0.9 + f * 1.7), cos(q.x * 1.7 - t * 0.7 + f * 2.3)) * 0.45;
    c += abs(sin(q.x * 1.3) * cos(q.y * 1.3));
  }
  return 1.0 - c / 3.0;
}
float flC;
`;
const FL_FARBE = {
  teich: /* glsl */ `
{
  vec2 p = vUv * uSkala;
  float c = flWellen(p, uZeit);
  flC = pow(c, 3.0);
  float rand = length(vUv - 0.5) * 2.0;
  float tiefe = smoothstep(1.0, 0.2, rand);
  vec3 col = mix(uFlach, uTief, tiefe * 0.85);
  col = mix(col, uFlach * 1.25, flC * 0.75);
  float sch = smoothstep(0.86, 0.97, rand + 0.035 * sin(atan(vUv.y - 0.5, vUv.x - 0.5) * 9.0 + uZeit * 1.3) + flC * 0.06);
  diffuseColor.rgb = mix(col, uSchaum, sch * 0.9);
}`,
  fall: /* glsl */ `
{
  vec2 p = vec2(vUv.x * uSkala * 2.2, vUv.y * uSkala * 0.55 + uZeit * 1.25);
  float c = flWellen(p, uZeit * 0.4);
  float bahn = 0.5 + 0.5 * sin(vUv.x * 38.0 + sin(vUv.y * 9.0 + uZeit * 3.0) * 0.9);
  flC = pow(c, 2.0) * 0.7 + bahn * 0.3;
  vec3 col = mix(uTief, uFlach, flC);
  float sch = smoothstep(0.16, 0.0, vUv.y) + smoothstep(0.42, 0.5, abs(vUv.x - 0.5)) * 0.8 + pow(flC, 4.0) * 0.5;
  diffuseColor.rgb = mix(col, uSchaum, saturate(sch));
}`,
  lava: /* glsl */ `
{
  vec2 p = vUv * uSkala;
  float c = flWellen(p, uZeit * 0.35);
  flC = pow(c, 2.2);
  float rand = length(vUv - 0.5) * 2.0;
  flC *= smoothstep(1.02, 0.7, rand);
  diffuseColor.rgb = mix(uTief * 0.25, uTief, flC);
}`,
};
const FL_GLUT = {
  teich: 'totalEmissiveRadiance += vec3(0.9, 0.97, 1.0) * pow(flC, 5.0) * (0.5 - 0.25 * uNacht);',
  fall: 'totalEmissiveRadiance += uSchaum * pow(flC, 6.0) * 0.35;',
  lava: 'totalEmissiveRadiance += mix(uTief, uFlach, flC) * (0.25 + flC * 2.6) * (0.85 + 0.15 * sin(uZeit * 1.3));',
};

/**
 * Bewegte Flüssigkeit. art: 'teich' | 'fall' | 'lava'. o: { tief, flach, schaum, skala }.
 * Die Geometrie braucht UVs: Teich/Lava 0..1 über die Scheibe (Mitte 0.5/0.5), Fall u quer, v von unten nach oben.
 */
export function fluessigMaterial(art, o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: art === 'lava' ? 0.6 : 0.12, metalness: 0 });
  m.defines = { USE_UV: '' };
  const u = {
    uTief: { value: new THREE.Color(o.tief ?? 0x1c6fb0) },
    uFlach: { value: new THREE.Color(o.flach ?? 0x6fd8e8) },
    uSchaum: { value: new THREE.Color(o.schaum ?? 0xffffff) },
    uSkala: { value: o.skala ?? 7 },
    uLeucht: { value: o.leucht ?? 0 },
  };
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uZeit = TAKT.uZeit;
    sh.uniforms.uNacht = TAKT.uNacht;
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', FL_KOPF + '#include <common>')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + FL_FARBE[art])
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + FL_GLUT[art] + '\ntotalEmissiveRadiance += diffuseColor.rgb * uLeucht;');
  };
  m.customProgramCacheKey = () => 'mm-fluessig-' + art;
  m.userData.u = u;
  frei.add(m);
  return m;
}

// ------------------------------------------------------------------ Schwebende Teilchen

// Verhalten je Art: fallen (Blätter, Blüten, Schnee), steigen (Funken, Sporen), wandern (Glühwürmchen)
const TEILCHEN = {
  blatt: { modus: 0, form: 0, tempo: 0.05, groesse: 0.085, leucht: 0 },
  bluete: { modus: 0, form: 1, tempo: 0.04, groesse: 0.06, leucht: 0 },
  schnee: { modus: 0, form: 2, tempo: 0.045, groesse: 0.04, leucht: 0 },
  funke: { modus: 1, form: 2, tempo: 0.09, groesse: 0.035, leucht: 3.2 },
  spore: { modus: 1, form: 2, tempo: 0.03, groesse: 0.04, leucht: 2.2 },
  staub: { modus: 1, form: 2, tempo: 0.02, groesse: 0.035, leucht: 2.0 },
  gluehwurm: { modus: 2, form: 2, tempo: 1, groesse: 0.05, leucht: 4.0, nurNacht: 1 },
};
const T_VS = /* glsl */ `
attribute vec4 aSaat;
uniform float uZeit;
uniform float uNacht;
uniform vec3 uMin;
uniform vec3 uMax;
uniform float uGroesse;
uniform float uTempo;
uniform float uNurNacht;
varying vec2 vP;
varying float vW;
varying float vA;
void main() {
  float ph = aSaat.w * 6.2832;
  vec3 p = mix(uMin, uMax, aSaat.xyz);
  float a = 1.0;
  float dreh = 0.0;
  float kipp = 1.0;
  #if MODUS == 0
    float f = fract(aSaat.y - uZeit * uTempo * (0.6 + 0.8 * aSaat.w));
    p.y = mix(uMin.y, uMax.y, f);
    p.x += sin(uZeit * 0.8 + ph) * 0.35 + sin(uZeit * 0.23 + ph * 2.0) * 0.5;
    p.z += cos(uZeit * 0.6 + ph * 1.3) * 0.3;
    a = smoothstep(0.0, 0.06, f) * smoothstep(1.0, 0.9, f);
    dreh = uZeit * (0.8 + aSaat.w) + ph;
    kipp = 0.35 + 0.65 * abs(sin(uZeit * (1.3 + aSaat.x) + ph));
  #elif MODUS == 1
    float f = fract(aSaat.y + uZeit * uTempo * (0.5 + aSaat.w));
    p.y = mix(uMin.y, uMax.y, f);
    p.x += sin(uZeit * 0.7 + ph) * 0.25 * (0.4 + f);
    p.z += cos(uZeit * 0.5 + ph * 1.7) * 0.25 * (0.4 + f);
    a = smoothstep(0.0, 0.1, f) * smoothstep(1.0, 0.6, f) * (0.6 + 0.4 * sin(uZeit * 3.0 + ph * 3.0));
  #else
    p += vec3(sin(uZeit * 0.31 + ph) * 0.9 + sin(uZeit * 0.83 + ph * 2.0) * 0.3, sin(uZeit * 0.47 + ph * 1.7) * 0.3, cos(uZeit * 0.37 + ph * 1.1) * 0.9);
    a = smoothstep(0.1, 0.9, 0.5 + 0.5 * sin(uZeit * (0.9 + aSaat.w * 1.6) + ph * 5.0));
  #endif
  a *= mix(1.0, smoothstep(0.25, 0.75, uNacht), uNurNacht);
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float cs = cos(dreh), sn = sin(dreh);
  vec2 q = vec2(position.x * kipp, position.y);
  q = vec2(q.x * cs - q.y * sn, q.x * sn + q.y * cs);
  mv.xy += q * uGroesse * (0.7 + 0.6 * aSaat.w) * step(0.001, a);
  gl_Position = projectionMatrix * mv;
  vP = position.xy * 2.0;
  vW = aSaat.w;
  vA = a;
}
`;
const T_FS = /* glsl */ `
uniform vec3 uF0;
uniform vec3 uF1;
uniform vec3 uF2;
uniform vec3 uLicht;
uniform float uLeucht;
varying vec2 vP;
varying float vW;
varying float vA;
void main() {
  float d;
  #if FORM == 0
    d = abs(vP.x) * 1.7 + vP.y * vP.y; // spitzes Blatt
  #elif FORM == 1
    d = dot(vP, vP) + max(0.0, -vP.y) * 0.5; // Blütenblatt
  #else
    d = dot(vP, vP);
  #endif
  vec3 c = vW < 0.34 ? uF0 : (vW < 0.67 ? uF1 : uF2);
  #if LEUCHTEND == 1
    float k = smoothstep(1.0, 0.0, d);
    gl_FragColor = vec4(c * uLeucht * k * k * vA, 1.0);
  #else
    if (d > 1.0 || vA < 0.5) discard;
    gl_FragColor = vec4(c * uLicht * (0.75 + 0.35 * vP.y), 1.0);
  #endif
}
`;
/**
 * Material für schwebende Teilchen. art: 'blatt' | 'bluete' | 'schnee' | 'funke' | 'spore' | 'staub' | 'gluehwurm'.
 * o: { farben: [hex, hex, hex], bereich: [x0, y0, z0, x1, y1, z1], groesse, tempo }.
 * Die Geometrie braucht das Instanz-Attribut aSaat (vec4, Zufall 0..1); die Bewegung rechnet allein der Shader.
 */
export function teilchenMaterial(art, o = {}) {
  const T = TEILCHEN[art] ?? TEILCHEN.blatt;
  const f = o.farben ?? [0xffffff, 0xffffff, 0xffffff];
  const b = o.bereich ?? [-4, 0.2, -4, 4, 4, 4];
  const m = new THREE.ShaderMaterial({
    defines: { MODUS: T.modus, FORM: T.form, LEUCHTEND: T.leucht > 0 ? 1 : 0 },
    uniforms: {
      uZeit: TAKT.uZeit, uNacht: TAKT.uNacht, uLicht: TAKT.uLicht,
      uMin: { value: new THREE.Vector3(b[0], b[1], b[2]) }, uMax: { value: new THREE.Vector3(b[3], b[4], b[5]) },
      uGroesse: { value: o.groesse ?? T.groesse }, uTempo: { value: o.tempo ?? T.tempo }, uNurNacht: { value: T.nurNacht ?? 0 },
      uF0: { value: new THREE.Color(f[0]) }, uF1: { value: new THREE.Color(f[1] ?? f[0]) }, uF2: { value: new THREE.Color(f[2] ?? f[0]) },
      uLeucht: { value: o.leucht ?? T.leucht },
    },
    vertexShader: T_VS,
    fragmentShader: T_FS,
    side: THREE.DoubleSide,
  });
  if (T.leucht > 0) {
    m.transparent = true;
    m.blending = THREE.AdditiveBlending;
    m.depthWrite = false;
  }
  frei.add(m);
  return m;
}

// ------------------------------------------------------------------ Kleine Helfer

const _a = new THREE.Color();
const _b = new THREE.Color();
/** Legt einen Farbverlauf über die Höhe als Eckenfarben auf eine beliebige Geometrie (unten → oben). */
export function verlauf(geo, unten, oben, kraft = 1) {
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const pos = geo.attributes.position;
  const col = new Float32Array(pos.count * 3);
  _a.set(unten);
  _b.set(oben);
  for (let i = 0; i < pos.count; i++) {
    const t = Math.pow((pos.getY(i) - min.y) / Math.max(1e-6, max.y - min.y), kraft);
    col[i * 3] = _a.r + (_b.r - _a.r) * t;
    col[i * 3 + 1] = _a.g + (_b.g - _a.g) * t;
    col[i * 3 + 2] = _a.b + (_b.b - _a.b) * t;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return geo;
}

const _tag = new THREE.Color();
const _nacht = new THREE.Color();
const C_NACHTLICHT = new THREE.Color(0.5, 0.56, 0.9);
const C_ABEND = new THREE.Color(0xff9a5a);
/**
 * Einmal je Bild aufrufen. env: { night: 0..1, dusk: 0..1 (Abendrot), wind: 0..2 (1 = sanft), region: 0..5, glut: Faktor }.
 * Setzt Zeit, Wind, Nacht-Glühen und die Randlicht-Farbe der Region.
 */
export function takt(t, env = {}) {
  const n = env.night ?? 0;
  TAKT.uZeit.value = t;
  TAKT.uNacht.value = n;
  TAKT.uWind.value = env.wind ?? 1;
  TAKT.uGlut.value = env.glut ?? 1;
  const F = farbenOf(env.region ?? 0);
  const d = env.dusk ?? 0;
  TAKT.uRand.value.copy(_tag.set(F.rand)).lerp(_nacht.set(F.nacht.rand), n).lerp(C_ABEND, d * 0.75);
  TAKT.uRandK.value = 0.26 + 0.22 * n + 0.5 * d;
  TAKT.uLicht.value.setRGB(1, 1, 1).lerp(C_NACHTLICHT, n);
}

/**
 * Wolken-Schliff für ein vorhandenes MeshStandardMaterial (auch InstancedMesh, auch mit eigenem onBeforeCompile,
 * z. B. dem Dunst der Kulisse – der bleibt erhalten): Unterseite dunkler, Oberseite heller, weiche Buckel und
 * ein Randlicht in der Farbe der Tageszeit (abends warm). Farbe/Leuchten des Materials bleiben frei steuerbar.
 * o: { unten = 0.62, oben = 1.14, rand = 0.8, buckel = 0.1 }.  Kostet keinen Zeichenaufruf.
 */
export function wolkenSchliff(mat, o = {}) {
  const unten = (o.unten ?? 0.62).toFixed(3), oben = (o.oben ?? 1.14).toFixed(3), rand = (o.rand ?? 0.8).toFixed(3), buckel = (o.buckel ?? 0.1).toFixed(3);
  const vorher = mat.onBeforeCompile, schluessel = mat.customProgramCacheKey;
  mat.onBeforeCompile = (sh, renderer) => {
    if (vorher) vorher(sh, renderer);
    sh.uniforms.uRand = TAKT.uRand;
    sh.uniforms.uRandK = TAKT.uRandK;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWolkeN;\nvarying vec3 vWolkeP;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  {
    vec3 wn = objectNormal;
    #ifdef USE_INSTANCING
      wn = mat3(instanceMatrix) * wn;
    #endif
    // Flacker-Fix: Länge nie 0 (Kugel mit Maßstab 0 ergab NaN)
    vec3 wm = mat3(modelMatrix) * wn;
    vWolkeN = wm / max(length(wm), 1e-6);
    vWolkeP = position * 3.1;
  }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWolkeN;\nvarying vec3 vWolkeP;\nuniform vec3 uRand;\nuniform float uRandK;')
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    float wb = sin(vWolkeP.x + sin(vWolkeP.z * 1.7)) * sin(vWolkeP.y * 1.3 + 0.7) * sin(vWolkeP.z + sin(vWolkeP.x * 1.3));
    float wny = vWolkeN.y / max(length(vWolkeN), 1e-6);
    float wh = clamp(wny * 0.5 + 0.5 + wb * ${buckel}, 0.0, 1.0);
    diffuseColor.rgb *= mix(${unten}, ${oben}, smoothstep(0.12, 0.88, wh));
  }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {
    // Flacker-Fix: |dot| wird durch Rundung minimal > 1 -> pow(negativ) = NaN -> Bloom machte daraus schwarze Rechtecke
    float wr = pow(clamp(1.0 - abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 2.6);
    float wo = smoothstep(-0.2, 0.7, vWolkeN.y / max(length(vWolkeN), 1e-6));
    totalEmissiveRadiance += uRand * (uRandK * ${rand} * wr * wo);
    totalEmissiveRadiance *= mix(0.72, 1.0, wo);
  }`);
  };
  mat.customProgramCacheKey = () => (schluessel ? schluessel.call(mat) : '') + `|wolke${unten}${oben}${rand}${buckel}`;
  mat.needsUpdate = true;
  return mat;
}

/** Gibt alle erzeugten Texturen und Materialien frei (danach baut der nächste Aufruf sie neu). */
export function entsorgeOberflaechen() {
  for (const x of frei) x.dispose();
  frei.clear();
  kacheln.clear();
  farbKacheln.clear();
  boeden.clear();
  bodenMats.clear();
  detailTex = natMat = natTief = null;
  TAKT.uDetail.value = null;
}
