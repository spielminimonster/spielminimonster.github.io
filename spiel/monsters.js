// Spieler-Monster in 3D: Ei, fünf Grundformen, fünf Entwicklungsstufen, Ausrüstung, Schmuck, Sockel.
// Schnittstelle:
// Ausrüstung kommt aus items.js (20 Boss-Gegenstände) und wird an festen Ankerpunkten je Grundform angebracht.
//   monsterSignature(view) -> String; ändert er sich, muss die Figur neu gebaut werden.
//   createMonster(view)    -> { group, update(t, dt, state), lunge() }
// Aufbau einer Figur (damit bis zu 24 Stück flüssig laufen, höchstens ca. 36 Meshes):
//   group ─ Sockel (steht still)
//         ─ rig (Sprung und Größe je Stufe) ─ Füße
//                                           ─ body (wippt, staucht, lehnt sich) ─ Körper, Gesicht, Arme, Kopfschmuck …
//         ─ Wiedergeburts-Evolution (Juwelenkranz, Bodenglühen, Funken, Lichtflügel, Krone … je nach Zahl der Wiedergeburten)
// Wiedergeburten 1–50 (Konzept notizen/evolution.md): je fünf eine Glanzfarbe, dazu Stück für Stück neue Effekte.
// Wiedergeburten 51–100 (Stufe 2 der Evolution): zehn weitere Glanzstufen und die "Krass"-Meilensteine 51/55/60/65/70/75/80/85/90/95/100
// (Schulterpanzer, Rückenstacheln, Dämonenhörner, Herzkristall, zweites Flügelpaar, Strahlenkranz, Klingenring, Königskrone,
// Lichtsäule, Kreiselringe, Endform). Je Monster höchstens 11 Meshes mehr, alle Formen geteilt (cached/merged).
// Alle Effekte sind billig: Leuchtfarbe (emissive), additive Hüllen, EIN Punktwolken-Objekt; höchstens 12 Meshes mehr.
// Paarige Teile (Augen, Füße, Hörner …) werden je Grundform zu EINER Form verschmolzen und gemerkt.

import { THREE, PAL, GEO, mat, glow, add, group, monsterFarbe } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createItem, BOSSES, namedWeaponModel, namedGearModel } from './items.js';
import { createHeld } from './helden.js';

/**
 * Schalter für die neuen Spieler-Monster (helden.js). true = neue Monster, false = die alten Figuren aus dieser Datei.
 * In der Adresse übersteuerbar: ?monsterneu=0 holt die alten zurück, ?monsterneu=1 erzwingt die neuen.
 */
export const MONSTER_NEU = true;
const monsterNeuAn = (() => {
  try {
    const v = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('monsterneu') : null;
    if (v === '0') return false;
    if (v === '1') return true;
  } catch { /* ohne Adresse (Test) gilt die Konstante */ }
  return MONSTER_NEU;
})();
/** true, wenn gerade die neuen Monster gebaut werden. */
export const monsterNeu = () => monsterNeuAn;

const STONE = 0x8d89a0;
const MARBLE = 0xdcd8ea;

/** Größe je Entwicklungsstufe (Index = stage). */
const STAGE_SCALE = [0.86, 0.86, 0.93, 1.0, 1.07, 1.14];

// ---------------------------------------------------------------------------------------------
// Wiedergeburts-Evolution. Glanzstufe = je fünf Wiedergeburten (Funke, Mond, Sonne, Polarlicht, Komet,
// Nebel, Phönix, Supernova, Galaxie, Unendlich) – dieselben Farben wie die Abzeichen in abzeichen.js.
// ---------------------------------------------------------------------------------------------
export const MAX_REBIRTH = 100;
const EVO_COL = [0xff9a4a, 0xdfe8ff, 0xffcf3a, 0x3dffa0, 0x3da5ff, 0xb36bff, 0xff3d6e, 0xff7a1a, 0x9ff6ff, 0xffffff, 0xff4a1a, 0x6a7bff, 0xa6ff2a, 0x4fe8ff, 0xd10a3a, 0x8a2dff, 0x20c060, 0xff3dd8, 0xffa43a, 0xffffff];
/** Pupillen-Leuchtfarbe je Glanzstufe (Mond: hellblau, damit sie auf dem weißen Auge sichtbar bleibt). */
const EVO_EYE = [0xff8a2a, 0x7fd0ff, 0xffc81a, 0x2fff95, 0x3da5ff, 0xc07bff, 0xff3d6e, 0xff7a1a, 0x7ff0ff, 0xffffff, 0xff5a1a, 0x8a9aff, 0xb8ff40, 0x6af0ff, 0xff2a50, 0xa65bff, 0x50e890, 0xff5ae0, 0xffc060, 0xffffff];
/** Regenbogen-Glanzstufen: 9 (Unendlich) und 19 (Ewigkeit). */
const isRain = (b) => b % 10 === 9;
/** Ab so vielen Wiedergeburten kommt der Effekt dazu. */
export const EVO = {
  gems: 1, // Juwelenkranz: 1–5 Juwelen kreisen (Zahl innerhalb der Glanzstufe), Farbe der Glanzstufe
  sheen: 2, // Körper leuchtet leicht in der eigenen Farbe
  eyes: 3, // Leuchtaugen
  floor: 5, // Bodenglühen unter den Füßen
  rim: 8, // Leuchtkontur um den Körper
  horns: 12, // Lichthörner aus Kristall
  sparks: 16, // Funkenregen (eine Punktwolke)
  aura: 20, // Aura
  wings: 25, // Lichtflügel
  shimmer: 30, // Glühpuls: Körper atmet in der eigenen Farbe, Augen-Iris leuchtet stärker
  crown: 35, // schwebende Lichtkrone
  ring2: 40, // zweiter Juwelenkranz, gegenläufig
  storm: 45, // dichter Funkenregen
  max: 50, // Unendlich: alles in Regenbogen, mehr Funken
  // --- Stufe 2 (51–100) ---
  pauldrons: 51, // Schulterpanzer mit Stacheln (dunkles Metall, Kanten in der Glanzfarbe)
  spine: 55, // Rückenstacheln
  demon: 60, // große Dämonenhörner (+ Meilenstein: Aura heller, Funken dichter)
  core: 65, // Herzkristall auf der Brust, pulsiert
  wings2: 70, // zweites, größeres Flügelpaar darüber
  halo: 75, // Strahlenkranz hinter dem Kopf, dreht sich
  blades: 80, // Klingenring: sechs Lichtklingen kreisen
  king: 85, // Königskrone: größer, mit hohen Zinnen
  pillar: 90, // Lichtsäule vom Boden in den Himmel
  gyro: 95, // zwei gekreuzte Kreiselringe um den Körper
  final: 100, // Endform: Sternenkranz, Runenkreis, Regenbogen, größte Figur
};
/** Glanzstufe 0–19 (je fünf Wiedergeburten). */
export const evoBand = (n) => (n > 0 ? Math.min(19, Math.floor((n - 1) / 5)) : -1);
/** Größe: bis 50 +10 % (wie bisher), danach bis 100 noch +12 %. */
const growOf = (n) => (n <= 50 ? 1 + n * 0.002 : 1.1 + (n - 50) * 0.0024);

/** Gemeinsame Uhr für Regenbogen, Schimmer und Funken (ein Wert für alle Figuren). */
const EVO_TIME = { value: 0 };
const rainbowMats = new Set();
const shimmerMats = new Set();
let evoTick = -1;
function tickEvo(t) {
  if (t === evoTick) return;
  evoTick = t;
  EVO_TIME.value = t;
  const h = (t * 0.12) % 1;
  for (const m of rainbowMats) {
    m.color.setHSL((h + m.userData.hue) % 1, 1, m.userData.l);
    if (m.emissive) m.emissive.copy(m.color);
  }
  // Glühpuls: der Körper atmet in seiner eigenen Farbe (Farbton bleibt, damit man das Monster erkennt)
  for (const m of shimmerMats) m.emissiveIntensity = m.userData.k * (0.55 + 0.45 * Math.sin(t * 2.2 + m.userData.hue * 6));
}

const evoCache = new Map();
/** Leuchtend (fest) in der Farbe der Glanzstufe; in Stufe 9 wandert die Farbe durch den Regenbogen. */
function evoGlow(band, k = 1.5, hue = 0) {
  if (isRain(band)) k *= 0.7; // Unendlich/Ewigkeit: Regenbogen, aber gedämpft
  const key = 'g' + band + '|' + k + '|' + hue;
  let m = evoCache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color: EVO_COL[band], emissive: EVO_COL[band], emissiveIntensity: k, roughness: 0.3 });
    if (isRain(band)) {
      m.userData = { hue, l: 0.56 };
      rainbowMats.add(m);
    }
    evoCache.set(key, m);
  }
  return m;
}
/** Additiv und durchscheinend (Licht): Hüllen, Säule, Flügel, Glühen. */
function evoAdd(band, opacity, o = {}) {
  if (isRain(band) && !o.blending) opacity *= 0.7; // Unendlich: gedämpft
  const key = 'a' + band + '|' + opacity + '|' + JSON.stringify(o);
  let m = evoCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: EVO_COL[band], transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, ...o });
    if (isRain(band)) {
      m.userData = { hue: (opacity * 7.3) % 1, l: 0.6 };
      rainbowMats.add(m);
    }
    evoCache.set(key, m);
  }
  return m;
}

let glowTex = null;
/** Weicher runder Lichtfleck (für Bodenglühen und Funken), einmal gemalt. */
function glowTexture() {
  if (glowTex || typeof document === 'undefined') return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)');
  r.addColorStop(0.35, 'rgba(255,255,255,.55)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 64, 64);
  glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}

/** Funken: n Punkte auf einer Säule, die Bewegung (steigen, kreisen) rechnet die Grafikkarte. */
const sparkGeo = (n) =>
  cached('sparks' + n, () => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3);
    let r = 0.37;
    const rnd = () => (r = (r * 9301 + 0.4927) % 1);
    for (let i = 0; i < n; i++) {
      p[i * 3] = rnd() * Math.PI * 2; // Winkel
      p[i * 3 + 1] = i / n + rnd() * 0.05; // Höhe (0–1, läuft im Kreis)
      p[i * 3 + 2] = 0.28 + rnd() * 0.24; // Abstand von der Mitte
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.7, 0), 1.2);
    return g;
  });
function sparkMat(band, size) {
  const key = 'p' + band + '|' + size;
  let m = evoCache.get(key);
  if (!m) {
    m = new THREE.PointsMaterial({ color: EVO_COL[band], size, map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uT = EVO_TIME;
      sh.vertexShader = 'uniform float uT;\nvarying float vH;\n' + sh.vertexShader
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          float hh = fract(transformed.y + uT * 0.32);
          float aa = transformed.x + uT * 1.1 + hh * 2.0;
          float rr = transformed.z * (1.0 - hh * 0.45);
          transformed = vec3(cos(aa) * rr, hh * 1.35, sin(aa) * rr);
          vH = hh;`)
        .replace('gl_PointSize = size;', 'gl_PointSize = size * sin(vH * 3.14159);');
    };
    m.customProgramCacheKey = () => 'evoSparks';
    if (isRain(band)) {
      m.userData = { hue: 0.6, l: 0.7 };
      rainbowMats.add(m);
    }
    evoCache.set(key, m);
  }
  return m;
}

/** Juwelenkranz: n Juwelen auf einem Ring (Radius rr), zu EINER Form verschmolzen. */
const gemRingGeo = (n, rr, size) =>
  merged(`gems${n}|${rr.toFixed(2)}|${size.toFixed(3)}`, () =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI * 2) / n;
      return [GEO.octa, [Math.cos(a) * rr, Math.sin(i * 2.1) * 0.05, Math.sin(a) * rr], [size, size * 1.45, size], [0, a, 0]];
    }),
  );

/** Lichthörner: zwei schlanke Kristallspitzen, nach außen geneigt. */
const lightHornGeo = (K, d, big) =>
  merged(K + 'lhorn' + big, () => {
    const hv = Math.min(0.93, d.hornV + 0.05);
    const hr = rAt(d, hv);
    return side((s) => [
      [GEO.cone, [s * (hr * 0.55 + 0.03), hv * d.H + 0.13 * big, -0.02], [0.04 * big, 0.3 * big, 0.04 * big], [0.15, 0, -s * 0.32]],
      [GEO.cone, [s * (hr * 0.55 + 0.11 * big), hv * d.H + 0.05 * big, -0.02], [0.025 * big, 0.14 * big, 0.025 * big], [0.1, 0, -s * 0.9]],
    ]);
  });

/** Knochenfarbenes Metall mit Schimmer in der Glanzfarbe (Schulterpanzer, Stacheln, Dämonenhörner) – hebt sich von jeder Körperfarbe ab. */
function armorMat(band) {
  const key = 'armor' + band;
  let m = evoCache.get(key);
  if (!m) {
    const c = isRain(band) ? 0xffe9a8 : EVO_COL[band];
    m = new THREE.MeshStandardMaterial({ color: 0xe6d8b4, roughness: 0.38, metalness: 0.35, emissive: c, emissiveIntensity: 0.28 });
    evoCache.set(key, m);
  }
  return m;
}
/**
 * Rüstung aus Kegeln, EINE Form je Grundform und Ausbau: lvl 1 Schulterpanzer (mit Stacheln), 2 dazu Rückenstacheln,
 * 3 dazu große Dämonenhörner (zwei Glieder, nach oben gebogen).
 */
const armorGeo = (K, d, lvl) =>
  merged(K + 'armor' + lvl, () => {
    const parts = [];
    const av = d.armV;
    const ar = rAt(d, av);
    const y0 = av * d.H + 0.075;
    for (const sg of [-1, 1]) {
      const x = bendAt(d, av) + sg * (ar * 0.96 + 0.025);
      parts.push([GEO.sph, [x, y0, 0.02], [0.105, 0.062, 0.09], [0, 0, sg * -0.5]]);
      parts.push([GEO.cone, [x + sg * 0.03, y0 + 0.09, 0.0], [0.034, 0.17, 0.034], [0, 0, sg * -0.3]]);
      parts.push([GEO.cone, [x + sg * 0.08, y0 + 0.03, 0.0], [0.026, 0.12, 0.026], [0, 0, sg * -1.15]]);
      parts.push([GEO.cone, [x - sg * 0.005, y0 + 0.05, 0.075], [0.024, 0.1, 0.024], [0.9, 0, sg * -0.25]]);
    }
    if (lvl >= 2) {
      for (let i = 0; i < 5; i++) {
        const v = 0.32 + i * 0.12;
        const k = 1 - i * 0.12;
        parts.push([GEO.cone, [bendAt(d, v), v * d.H, -rAt(d, v) * d.depth * 0.9 - 0.02], [0.04 * k, 0.16 * k, 0.04 * k], [-1.05, 0, 0]]);
      }
    }
    if (lvl >= 3) {
      const hv = Math.min(0.9, d.hornV);
      const hr = rAt(d, hv);
      for (const sg of [-1, 1]) {
        const bx = bendAt(d, hv) + sg * (hr * 0.72 + 0.03);
        const by = hv * d.H - 0.01;
        parts.push([GEO.cone, [bx + sg * 0.09, by + 0.07, -0.02], [0.075, 0.32, 0.075], [0, 0, sg * -0.95]]);
        parts.push([GEO.cone, [bx + sg * 0.22, by + 0.26, -0.02], [0.055, 0.32, 0.055], [0, 0, sg * -0.25]]);
        parts.push([GEO.cone, [bx + sg * 0.25, by + 0.5, -0.02], [0.03, 0.2, 0.03], [0, 0, sg * 0.2]]);
      }
    }
    return parts;
  });

const thinRing = () => cached('thinRing', () => new THREE.TorusGeometry(1, 0.03, 8, 48));
/** Strahlenkranz: Spitzen auf einem Kreis (Ebene x/y, schaut nach vorn), dazu ein dünner Ring – EINE Form. */
const haloDiscGeo = () =>
  merged('haloDisc', () => {
    const parts = [[thinRing(), [0, 0, 0], [0.34, 0.34, 1]], [thinRing(), [0, 0, 0], [0.42, 0.42, 1]]];
    const n = 16;
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      const long = i % 2 === 0;
      const r = long ? 0.5 : 0.44;
      parts.push([GEO.cone, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.045, long ? 0.26 : 0.15, 0.03], [0, 0, a - Math.PI / 2]]);
    }
    return parts;
  });

/** Klingenring: sechs schmale Lichtklingen mit der Spitze nach oben, leicht nach außen geneigt. */
const bladesGeo = (r) =>
  merged('blades' + r.toFixed(2), () =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI * 2) / 6;
      return [GEO.cone, [Math.cos(a) * r, 0, Math.sin(a) * r], [0.034, 0.3, 0.012], [Math.sin(a) * 0.2, -a + Math.PI / 2, -Math.cos(a) * 0.2]];
    }),
  );

/** Hohe Zinnen für die Königskrone (fünf schlanke Spitzen mit Kugel). */
const spiresGeo = () =>
  merged('spires', () =>
    Array.from({ length: 5 }, (_, i) => {
      const a = (i * Math.PI * 2) / 5;
      return [GEO.cone, [Math.cos(a) * 0.14, 0.2, Math.sin(a) * 0.14], [0.024, 0.2, 0.024], [Math.sin(a) * 0.18, 0, -Math.cos(a) * 0.18]];
    }).concat(
      Array.from({ length: 5 }, (_, i) => {
        const a = (i * Math.PI * 2) / 5;
        return [GEO.sph, [Math.cos(a) * 0.164, 0.325, Math.sin(a) * 0.164], 0.026];
      }),
    ),
  );

/** Zwei gekreuzte Kreiselringe (Gyroskop). */
const gyroGeo = (r) =>
  merged('gyro' + r.toFixed(2), () => [
    [thinRing(), [0, 0, 0], [r, r, 1], [Math.PI / 2, 0, 0]],
    [thinRing(), [0, 0, 0], [r * 0.94, r * 0.94, 1], [0, 0, 0]],
  ]);

/** Endform: sieben schwebende Sterne im Kranz. */
const starRingGeo = (r) =>
  merged('starRing' + r.toFixed(2), () =>
    Array.from({ length: 7 }, (_, i) => {
      const a = (i * Math.PI * 2) / 7;
      return [GEO.octa, [Math.cos(a) * r, Math.sin(i * 1.7) * 0.03, Math.sin(a) * r], [0.05, 0.08, 0.05], [0, a, 0]];
    }),
  );

/** Runenkreis am Boden (flach): Ring und sechs Zacken. */
const sigilGeo = () =>
  merged('sigil', () => {
    const parts = [[thinRing(), [0, 0, 0], [1, 1, 1.6]], [thinRing(), [0, 0, 0], [0.8, 0.8, 1]]];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      parts.push([GEO.octa, [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0], [0.09, 0.09, 0.015], [0, 0, a]]);
    }
    return parts;
  });

let pillarTex = null;
/** Weicher Lichtstreifen: Mitte hell, Ränder und Spitze weg (gemalt, einmal). */
function pillarTexture() {
  if (pillarTex || typeof document === 'undefined') return pillarTex;
  const W = 32, Hh = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = Hh;
  const g = c.getContext('2d');
  const img = g.createImageData(W, Hh);
  for (let y = 0; y < Hh; y++) {
    for (let x = 0; x < W; x++) {
      const u = 1 - Math.abs((x + 0.5) / W - 0.5) * 2; // 0 am Rand, 1 in der Mitte
      const v = 1 - (y + 0.5) / Hh; // 1 unten, 0 oben
      const a = Math.pow(u, 1.6) * Math.pow(v, 1.4);
      const i = (y * W + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
      img.data[i + 3] = Math.round(a * 255);
    }
  }
  g.putImageData(img, 0, 0);
  pillarTex = new THREE.CanvasTexture(c);
  pillarTex.colorSpace = THREE.SRGBColorSpace;
  return pillarTex;
}
/** Lichtsäule: zwei gekreuzte, weiche Streifen (Verlauf bleibt aus jeder Richtung weich). */
const pillarGeo = () =>
  cached('pillarCross', () => {
    const a = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
    const b = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0).rotateY(Math.PI / 2);
    return mergeGeometries([a, b]);
  });
function pillarMat(band) {
  const key = 'pillar' + band;
  let m = evoCache.get(key);
  if (!m) {
    m = new THREE.MeshBasicMaterial({ color: EVO_COL[band], map: pillarTexture(), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    if (isRain(band)) {
      m.userData = { hue: 0.3, l: 0.6 };
      rainbowMats.add(m);
    }
    evoCache.set(key, m);
  }
  return m;
}

// ---------------------------------------------------------------------------------------------
// Grundformen. Jede beschreibt ihren Umriss als Radius über der Höhe (v = 0 unten … 1 oben).
// b/c runden Boden und Kopf ab, bend biegt die Form seitlich (Bohne).
// ---------------------------------------------------------------------------------------------
const smooth = (a, b, x) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

const LOOKS = [
  // 0 Kugel: rund und freundlich, zwei große Augen
  { H: 0.84, base: () => 0.42, b: 0.5, c: 0.5, depth: 0.94, eyeV: 0.64, eyeR: 0.12, eyeDX: 0.155, mouthV: 0.46, mouthW: 0.085, armV: 0.48, hornV: 0.84, beltV: 0.28 },
  // 1 Zapfen: hoch und spitz, ein einziges Riesenauge
  { H: 1.04, base: (v) => 0.37 * (1 - 0.6 * v), b: 0.12, c: 0.2, depth: 0.94, eyeV: 0.56, eyeR: 0.155, eyeDX: 0, mouthV: 0.33, mouthW: 0.085, armV: 0.33, hornV: 0.78, beltV: 0.18 },
  // 2 Fladen: breit und flach, Augen weit auseinander
  { H: 0.58, base: () => 0.44, b: 0.35, c: 0.65, depth: 0.86, eyeV: 0.68, eyeR: 0.1, eyeDX: 0.2, mouthV: 0.48, mouthW: 0.1, armV: 0.46, hornV: 0.82, beltV: 0.22, pend: 0.16 },
  // 3 Birne: dicker Bauch, kleiner Kopf
  { H: 0.96, base: (v) => 0.41 - 0.165 * smooth(0.3, 0.6, v), b: 0.26, c: 0.24, depth: 0.94, eyeV: 0.76, eyeR: 0.098, eyeDX: 0.105, mouthV: 0.6, mouthW: 0.065, armV: 0.42, hornV: 0.87, beltV: 0.3 },
  // 4 Bohne: schmal, hoch und zur Seite gebogen
  { H: 0.98, base: () => 0.27, b: 0.27, c: 0.27, depth: 0.94, bend: (v) => 0.1 * Math.sin(Math.PI * v) - 0.035, eyeV: 0.72, eyeR: 0.1, eyeDX: 0.105, mouthV: 0.54, mouthW: 0.07, armV: 0.42, hornV: 0.86, beltV: 0.26 },
];

function rAt(d, v) {
  let r = d.base(v);
  if (v < d.b) r *= Math.sqrt(Math.max(0, 1 - ((d.b - v) / d.b) ** 2));
  if (v > 1 - d.c) r *= Math.sqrt(Math.max(0, 1 - ((v - (1 - d.c)) / d.c) ** 2));
  return r;
}
const bendAt = (d, v) => (d.bend ? d.bend(v) : 0);
/** z der Körper-Vorderseite in Höhe v, seitlich um x versetzt. */
const frontAt = (d, v, x = 0) => d.depth * Math.sqrt(Math.max(rAt(d, v) ** 2 - x * x, 0.0004));

// ---------------------------------------------------------------------------------------------
// Formen-Speicher: jede Form wird nur einmal gebaut und von allen Monstern geteilt.
// ---------------------------------------------------------------------------------------------
const geoCache = new Map();
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();

function cached(key, build) {
  let g = geoCache.get(key);
  if (!g) {
    g = build();
    geoCache.set(key, g);
  }
  return g;
}

/** Verschmilzt mehrere Grundformen zu einer. parts: [geo, [x,y,z], [sx,sy,sz] | s, [rx,ry,rz]?] */
function merged(key, makeParts) {
  return cached(key, () => {
    const list = makeParts().map(([geo, pos, scale, rot = [0, 0, 0]]) => {
      const c = geo.index ? geo.toNonIndexed() : geo.clone();
      const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
      tmpQ.setFromEuler(tmpE.set(rot[0], rot[1], rot[2]));
      tmpM.compose(new THREE.Vector3(...pos), tmpQ, new THREE.Vector3(...s));
      c.applyMatrix4(tmpM);
      return c;
    });
    return mergeGeometries(list);
  });
}

function bodyGeo(look) {
  return cached('body' + look, () => {
    const d = LOOKS[look];
    const pts = [];
    const N = 26;
    for (let i = 0; i <= N; i++) {
      const v = (1 - Math.cos((Math.PI * i) / N)) / 2; // an Boden und Kopf dichter
      pts.push(new THREE.Vector2(Math.max(rAt(d, v), 0.0001), v * d.H));
    }
    const g = new THREE.LatheGeometry(pts, 28);
    if (d.bend) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + d.bend(p.getY(i) / d.H));
    }
    return g;
  });
}

const EGG_H = 0.6;
/** Ei-Umriss: rund, unten bauchig, oben schlanker. */
const eggR = (v) => 0.235 * Math.sqrt(Math.max(0, 1 - (2 * v - 1) ** 2)) * (1 - 0.2 * (2 * v - 1));

const eggGeo = () =>
  cached('egg', () => {
    const pts = [];
    for (let i = 0; i <= 22; i++) {
      const v = (1 - Math.cos((Math.PI * i) / 22)) / 2;
      pts.push(new THREE.Vector2(Math.max(eggR(v), 0.0001), v * EGG_H));
    }
    return new THREE.LatheGeometry(pts, 24);
  });

const wingGeo = () =>
  cached('wing', () => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.07);
    s.quadraticCurveTo(0.02, 0.2, 0.3, 0.3);
    s.quadraticCurveTo(0.27, 0.17, 0.215, 0.13);
    s.quadraticCurveTo(0.25, 0.04, 0.15, 0.0);
    s.quadraticCurveTo(0.15, -0.09, 0, -0.07);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -0.015);
    return g;
  });

const crownGeo = () =>
  cached('crown', () => {
    const g = new THREE.CylinderGeometry(1, 0.82, 1, 16, 1, true);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      // obere Reihe: jede zweite Ecke wird zur Zacke
      if (p.getY(i) > 0 && i % 2 === 0) p.setY(i, 1.25);
    }
    g.translate(0, 0.5, 0);
    g.computeVertexNormals();
    return g;
  });

/** Zickzack-Blitz aus drei Stäben, steht auf y = 0. */
const boltGeo = () =>
  merged('bolt', () => {
    const pts = [[0, 0], [0.045, 0.075], [-0.035, 0.125], [0.02, 0.21]];
    const parts = [];
    for (let i = 0; i < 3; i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      parts.push([GEO.box, [(ax + bx) / 2, (ay + by) / 2, 0], [0.028, len + 0.02, 0.028], [0, 0, -Math.atan2(bx - ax, by - ay)]]);
    }
    return parts;
  });

const sproutGeo = () =>
  merged('sprout', () => [
    [GEO.cyl, [0, 0.07, 0], [0.014, 0.14, 0.014]],
    [GEO.sph, [0.075, 0.165, 0], [0.085, 0.016, 0.05], [0, 0, 0.45]],
    [GEO.sph, [-0.065, 0.15, 0], [0.07, 0.016, 0.045], [0, 0, -0.5]],
  ]);

const bowGeo = () =>
  merged('bow', () => [
    [GEO.cone, [0.075, 0, 0], [0.07, 0.13, 0.04], [0, 0, Math.PI / 2]],
    [GEO.cone, [-0.075, 0, 0], [0.07, 0.13, 0.04], [0, 0, -Math.PI / 2]],
    [GEO.sph, [0, 0, 0.01], 0.038],
  ]);

const side = (parts) => [-1, 1].flatMap((s) => parts(s));

// ---------------------------------------------------------------------------------------------
// Farben
// ---------------------------------------------------------------------------------------------
const colA = new THREE.Color();
const colB = new THREE.Color();
/** k > 0 hellt auf, k < 0 dunkelt ab. */
function shade(hex, k) {
  colA.setHex(hex);
  colB.setHex(k > 0 ? 0xffffff : 0x000000);
  return colA.lerp(colB, Math.abs(k)).getHex();
}

/** Zufall, der für dasselbe Monster immer gleich ausfällt (damit nicht alle im Takt wippen). */
function seedOf(view) {
  const s = String(view.id ?? '') + '|' + (view.name ?? '');
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

const clampStage = (v) => Math.min(5, Math.max(1, Math.round(v.stage || 1)));
const roundsOf = (v) => Math.min(4, Math.max(0, Math.floor((v.base || 0) / 5)));
const rebirthsOf = (v) => Math.min(MAX_REBIRTH, Math.max(0, Math.round(v.rebirths || 0)));
const gearOf = (v) => [0, 1, 2, 3].map((i) => Math.min(3, Math.max(-1, v.gear?.[i] ?? -1)));
/**
 * Modell je Platz: der Boss, von dem das Teil stammt; fehlt die Angabe bei vorhandenem Teil, gilt Boss 0.
 * Benannte Waffe (v.weapon) bzw. benannte Ausrüstung (v.gearNamed) bekommen ihr eigenes Modell (items.js, Item-Ausbau).
 */
const gearBossOf = (v) =>
  gearOf(v).map((g, i) => {
    if (g < 0) return -1;
    if (i === 0 && Number.isInteger(v.weapon) && v.weapon >= 0) return namedWeaponModel(v.weapon);
    const n = v.gearNamed?.[i];
    if (i > 0 && Number.isInteger(n) && n >= 0 && namedGearModel(n).slot === i) return namedGearModel(n).model;
    const b = v.gearBoss?.[i];
    return b >= 0 && b < BOSSES.length ? Math.floor(b) : 0;
  });

export function monsterSignature(view) {
  return [
    view.egg ? 1 : 0,
    clampStage(view),
    (view.look || 0) % LOOKS.length,
    (view.element || 0) % PAL.ELEMENT.length,
    view.accessory || 0,
    view.exclusive ? 1 : 0,
    view.farbe ?? '',
    gearOf(view).join(','),
    gearBossOf(view).join(','),
    rebirthsOf(view),
    roundsOf(view),
    view.follower ? 1 : 0,
  ].join('|');
}

// ---------------------------------------------------------------------------------------------
// Sockel: wächst mit den abgeschlossenen Ausbau-Runden. Gibt seine Höhe zurück.
// ---------------------------------------------------------------------------------------------
function buildPedestal(root, rounds, follower, elementColor) {
  const R = 0.4;
  const h = rounds === 0 ? 0.045 : rounds === 1 ? 0.09 : 0.13;
  const stoneMat = mat(rounds >= 3 ? MARBLE : STONE, { roughness: 0.8 });
  const geo =
    rounds >= 2
      ? merged('ped2', () => [
          [GEO.cyl, [0, 0.03, 0], [R + 0.04, 0.06, R + 0.04]],
          [GEO.cyl, [0, 0.095, 0], [R, 0.07, R]],
        ])
      : GEO.cyl;
  const stone = rounds >= 2 ? add(root, geo, stoneMat) : add(root, geo, stoneMat, [0, h / 2, 0], [R, h, R]);
  stone.receiveShadow = true;

  if (rounds >= 1) {
    // leuchtender Rand, ab Runde 3 golden
    const rimMat = rounds >= 3 ? glow(PAL.gold, rounds >= 4 ? 0.7 : 0.55) : glow(elementColor, 0.8);
    add(root, GEO.torus, rimMat, [0, h, 0], [R - 0.012, R - 0.012, 0.28], [Math.PI / 2, 0, 0]);
    // Fähnchen hinten links
    const flagH = 0.62 + rounds * 0.07;
    add(root, GEO.cyl, mat(PAL.paper), [-0.34, h + flagH / 2, -0.2], [0.011, flagH, 0.011]);
    add(root, GEO.box, rounds >= 3 ? glow(PAL.gold, 0.9) : mat(PAL.pink, { emissive: PAL.pink, emissiveIntensity: 0.35 }), [-0.26, h + flagH - 0.055, -0.2], [0.15, 0.1, 0.012]);
  }
  if (follower) {
    // Blatt-Abzeichen vorn rechts auf dem Sockelrand
    add(root, GEO.sph, glow(PAL.green, 0.9), [0.25, h + 0.012, 0.3], [0.075, 0.014, 0.045], [0, 0.7, 0.12]);
  }
  return h;
}

const lerp = (a, b, k) => a + (b - a) * k;
let bogen = null;
/** Lachendes Auge: ein nach oben gewölbter Bogen. */
const bogenGeo = () => (bogen ??= new THREE.TorusGeometry(1, 0.3, 6, 12, Math.PI));

// ---------------------------------------------------------------------------------------------
// Ei
// ---------------------------------------------------------------------------------------------
function createEgg(view, root, pedH, color, seed) {
  const rig = group(root, [0, pedH, 0]);
  add(rig, eggGeo(), mat(0xfff1d6, { roughness: 0.32 }));
  // Tupfen sitzen auf der Schale, alle zusammen eine Form
  const dots = merged('eggdots', () =>
    [[0.3, 0.2, 0.05], [0.55, 1.5, 0.04], [0.62, -0.7, 0.05], [0.4, 3.0, 0.045], [0.75, 0.6, 0.032], [0.22, -1.6, 0.04], [0.5, -2.4, 0.04], [0.8, 2.4, 0.03]].map(([v, a, s]) => {
      const r = eggR(v) * 0.97;
      return [GEO.sph, [Math.sin(a) * r, v * EGG_H, Math.cos(a) * r], [s, s, s * 0.6], [0, a, 0]];
    }),
  );
  add(rig, dots, mat(color, { roughness: 0.35, emissive: color, emissiveIntensity: 0.25 }));

  const ph = seed * 20;
  let hop = 0;
  rig.userData.leib = pedH;
  return {
    group: root,
    update(t, dt, state) {
      // ruhiges Schaukeln, dazwischen immer wieder ein kurzes aufgeregtes Rütteln
      const cycle = (t * 0.45 + seed * 7) % 1;
      // bei Freude oder Schreck rüttelt das Ei durchgehend
      const stimmung = state && ['freude', 'jubel', 'schreck', 'happy'].includes(state.mood) ? state.mk ?? 1 : 0;
      const burst = state && state.still ? 0 : Math.max(cycle < 0.22 ? Math.sin((cycle / 0.22) * Math.PI) : 0, stimmung);
      rig.rotation.z = Math.sin(t * 2.3 + ph) * 0.09 + Math.sin(t * 24) * 0.13 * burst;
      rig.rotation.x = Math.sin(t * 1.7 + ph * 1.3) * 0.05;
      const sq = 1 + Math.sin(t * 4.6 + ph) * 0.025 + burst * 0.05;
      rig.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
      hop = Math.max(0, hop - (dt > 0 ? Math.min(dt, 0.1) : 0.016)); // nach der Zeit, nicht je Bild (bei 30 Bildern dauerte der Hüpfer doppelt so lang)
      rig.position.y = pedH + burst * 0.035 + stimmung * Math.abs(Math.sin(t * 9 + ph)) * 0.14 + Math.sin(Math.min(1, hop / 0.3) * Math.PI) * 0.12;
    },
    lunge() {
      hop = 0.3;
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Monster
// ---------------------------------------------------------------------------------------------
/** Krone der Wiedergeburten (ab 35, Königskrone ab 85) für die neuen Monster – gleiche Teile wie unten im alten Bau. */
function buildCrown(parent, band, king) {
  const noShadow = (m) => ((m.castShadow = false), m);
  const goldM = mat(0xffcf3a, { roughness: 0.32, metalness: 0.55, emissive: 0xffa400, emissiveIntensity: 0.22, side: THREE.DoubleSide });
  noShadow(add(parent, crownGeo(), goldM, [0, 0, 0], [0.15, 0.11, 0.15]));
  noShadow(add(parent, GEO.half, mat(0x8a1238, { roughness: 0.6 }), [0, 0.012, 0], [0.13, 0.085, 0.13]));
  noShadow(add(parent, GEO.torus, goldM, [0, 0.008, 0], [0.153, 0.153, 0.35], [Math.PI / 2, 0, 0]));
  noShadow(add(parent, merged('crownPearls', () => Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
    return [GEO.sph, [Math.cos(a) * 0.15, 0.142, Math.sin(a) * 0.15], 0.014];
  })), mat(0xfff6e8, { roughness: 0.2, metalness: 0.1 })));
  noShadow(add(parent, merged('crownGems', () => Array.from({ length: 4 }, (_, i) => {
    const a = (i * Math.PI) / 2;
    return [GEO.octa, [Math.cos(a) * 0.158, 0.05, Math.sin(a) * 0.158], [0.022, 0.03, 0.012], [0, -a + Math.PI / 2, 0]];
  })), evoGlow(band, 0.45, 0.3)));
  if (king) {
    parent.scale.setScalar(1.32);
    noShadow(add(parent, spiresGeo(), goldM));
  }
}

/** Werkzeug für helden.js: Sockel, Leser der Spielerdaten, Formen und Materialien der Wiedergeburts-Evolution. */
const HELDEN_KIT = {
  seedOf, roundsOf, clampStage, STAGE_SCALE, gearOf, gearBossOf, rebirthsOf, evoBand, EVO, EVO_EYE, shimmerMats, shade, growOf, isRain,
  buildPedestal, buildCrown, tickEvo, evoGlow, evoAdd, armorMat, glowTexture, sparkGeo, sparkMat, pillarGeo, pillarMat,
  gemRingGeo, haloDiscGeo, bladesGeo, gyroGeo, starRingGeo, sigilGeo, wingGeo, crownGeo, boltGeo, sproutGeo, bowGeo,
  floorGeo: () => cached('floorDisc', () => new THREE.PlaneGeometry(1, 1)),
};

export function createMonster(view) {
  if (monsterNeuAn && !view.egg) return createHeld(view, HELDEN_KIT);
  const root = new THREE.Group();
  const seed = seedOf(view);
  const element = (view.element || 0) % PAL.ELEMENT.length;
  const elementColor = monsterFarbe(view);
  const rounds = roundsOf(view);
  const pedH = buildPedestal(root, rounds, !!view.follower, elementColor);

  if (view.egg) return createEgg(view, root, pedH, view.exclusive ? PAL.gold : elementColor, seed);

  const look = (view.look || 0) % LOOKS.length;
  const d = LOOKS[look];
  const stage = clampStage(view);
  const S = STAGE_SCALE[stage];
  const gear = gearOf(view);
  const gearBoss = gearBossOf(view);
  const gold = !!view.exclusive;
  const H = d.H;
  const K = 'L' + look; // Schlüssel für Formen dieser Grundform

  const bodyColor = gold ? PAL.gold : elementColor;
  const reb = rebirthsOf(view);
  const band = evoBand(reb);
  let bodyMat = gold
    ? mat(0xf2b824, { roughness: 0.2, metalness: 0.6, emissive: 0xff9a00, emissiveIntensity: 0.16 })
    : mat(bodyColor, { roughness: 0.36 });
  if (reb >= EVO.shimmer) {
    // Glühpuls: ein gemeinsames Material je Körperfarbe, die eigene Farbe leuchtet auf und ab
    bodyMat = mat(gold ? 0xf2b824 : bodyColor, { roughness: gold ? 0.2 : 0.32, metalness: gold ? 0.6 : 0.1, emissive: bodyColor, emissiveIntensity: 0.1, name: 'evoShimmer' + (reb >= EVO.max ? 'M' : '') });
    if (!shimmerMats.has(bodyMat)) {
      bodyMat.userData = { hue: (bodyColor % 97) / 97, k: reb >= EVO.max ? 0.22 : 0.16 };
      shimmerMats.add(bodyMat);
    }
  } else if (reb >= EVO.sheen && !gold) {
    bodyMat = mat(bodyColor, { roughness: 0.3, emissive: bodyColor, emissiveIntensity: 0.05 + Math.min(band, 9) * 0.01 });
  }
  const limbMat = gold ? mat(0xc98a14, { roughness: 0.25, metalness: 0.55, emissive: 0xff9a00, emissiveIntensity: 0.1 }) : mat(shade(bodyColor, -0.22), { roughness: 0.4 });
  const bellyMat = gold ? mat(0xffe08a, { roughness: 0.2, metalness: 0.4, emissive: 0xffc040, emissiveIntensity: 0.12 }) : mat(shade(bodyColor, 0.5), { roughness: 0.4 });
  const boneMat = mat(PAL.paper, { roughness: 0.35 });
  const inkMat = mat(PAL.ink, { roughness: 0.3 });

  const rig = group(root, [0, pedH, 0]);
  rig.userData.leib = pedH; // alles darin darf sich regen, der Sockel nicht
  const grow = growOf(reb);
  rig.scale.setScalar(S * grow); // mit jeder Wiedergeburt ein Hauch größer (bis 50: +10 %, bis 100: +22 %)
  const body = group(rig);

  // --- Füße (bleiben beim Wippen am Boden) ---
  const footDX = Math.min(rAt(d, 0.12) * 0.62, 0.2);
  add(rig, merged(K + 'feet', () => side((s) => [[GEO.half, [s * footDX + bendAt(d, 0), 0, 0.09], [0.115, 0.085, 0.16]]])), limbMat);

  // --- Körper und Bauch ---
  const bodyMesh = add(body, bodyGeo(look), bodyMat, [0, 0, 0], [1, 1, d.depth]);
  const bellyV = Math.max(0.2, d.mouthV - 0.2);
  const bellyR = rAt(d, bellyV);
  add(body, GEO.sph, bellyMat, [bendAt(d, bellyV), bellyV * H, bellyR * d.depth * 0.5], [bellyR * 0.62, H * 0.17, bellyR * 0.55]);

  // --- Gesicht ---
  const eyeY = d.eyeV * H;
  const eR = d.eyeR;
  const eZ = frontAt(d, d.eyeV, d.eyeDX);
  const eyeXs = d.eyeDX ? [-d.eyeDX, d.eyeDX] : [0];
  const eyes = group(body, [bendAt(d, d.eyeV), eyeY, 0]);
  add(eyes, merged(K + 'eyeW', () => eyeXs.map((x) => [GEO.sph, [x, 0, eZ - eR * 0.12], [eR, eR * 1.08, eR * 0.55]])), mat(0xffffff, { roughness: 0.25 }));
  const pupils = add(eyes, merged(K + 'eyeP', () => eyeXs.map((x) => [GEO.sph, [x * 0.96, -eR * 0.05, eZ + eR * 0.3], [eR * 0.58, eR * 0.66, eR * 0.22]])), inkMat);
  // Leuchtaugen ab EVO.eyes: farbiger, leicht leuchtender Ring (Iris) um die schwarze Pupille – Pupille und Glanzpunkt bleiben
  if (reb >= EVO.eyes) {
    const k = reb >= EVO.shimmer ? 1.1 : 0.75;
    add(pupils, merged(K + 'eyeI', () => eyeXs.map((x) => [GEO.sph, [x * 0.96, -eR * 0.05, eZ + eR * 0.22], [eR * 0.8, eR * 0.88, eR * 0.24]])), isRain(band) ? evoGlow(band, k, 0.5) : glow(EVO_EYE[band], k));
  }
  // Glanzpunkt hängt an den Pupillen und wandert beim Umschauen mit
  add(pupils, merged(K + 'eyeH', () => eyeXs.map((x) => [GEO.sph, [x * 0.96 + eR * 0.2, eR * 0.24, eZ + eR * 0.5], eR * 0.17])), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }));

  const mouthY = d.mouthV * H;
  const mouthZ = frontAt(d, d.mouthV);
  const mouth = add(body, GEO.half, mat(0x3a0f24, { roughness: 0.5, side: THREE.DoubleSide }), [bendAt(d, d.mouthV), mouthY, mouthZ - 0.012], [d.mouthW, d.mouthW * 0.7, 0.04], [0, 0, Math.PI]);
  if (stage >= 3) {
    // zwei Fangzähne
    add(body, merged(K + 'teeth', () => side((s) => [[GEO.cone, [s * d.mouthW * 0.5, mouthY - 0.026, mouthZ + 0.022], [0.021, 0.055, 0.021], [Math.PI, 0, 0]]])), boneMat, [bendAt(d, d.mouthV), 0, 0]);
  }

  // --- Arme (Drehpunkt an der Schulter) ---
  const armY = d.armV * H;
  const armX = rAt(d, d.armV) * 0.93;
  const arms = [-1, 1].map((s) => {
    const p = group(body, [bendAt(d, d.armV) + s * armX, armY, 0.04]);
    p.userData.arm = s; // die eingefrorene Menge bewegt die Arme in der Grafikkarte
    add(p, GEO.sph, limbMat, [0, -0.085, 0], [0.062, 0.115, 0.062]);
    return p;
  });

  // --- Gefühle: eigene Teile, sonst unsichtbar ---
  // lachende Augen (^ ^), runder Schreck-Mund und zwei Tränen
  const froh = add(body, merged(K + 'froh', () => eyeXs.map((x) => [bogenGeo(), [x * 0.96, -eR * 0.3, eZ + eR * 0.45], [eR * 0.78, eR * 0.78, eR * 0.5]])), inkMat, [bendAt(d, d.eyeV), eyeY, 0]);
  const rund = add(body, GEO.sph, mat(0x3a0f24, { roughness: 0.5 }), [bendAt(d, d.mouthV), mouthY - 0.01, mouthZ - 0.012], [d.mouthW * 0.55, d.mouthW * 0.72, 0.03]);
  const traenen = group(body, [bendAt(d, d.eyeV), eyeY, 0]);
  const traenenM = mat(0x8fd8ff, { roughness: 0.15, emissive: 0x3da5ff, emissiveIntensity: 0.7 });
  const tropfen = (eyeXs.length > 1 ? eyeXs : [-eR * 0.6, eR * 0.6]).map((x) => add(traenen, GEO.sph, traenenM, [x * 1.15, -eR, eZ + eR * 0.3], [eR * 0.24, eR * 0.36, eR * 0.2]));
  froh.visible = rund.visible = traenen.visible = false;
  froh.castShadow = rund.castShadow = false;

  // --- Hörner ab Form 2 ---
  if (stage >= 2) {
    const hr = rAt(d, d.hornV);
    const big = stage >= 5 ? 1.25 : 1;
    add(body, merged(K + 'horn' + big, () => side((s) => [[GEO.cone, [s * (hr * 0.8 + 0.045 * big), d.hornV * H + 0.085 * big, 0], [0.058 * big, 0.2 * big, 0.058 * big], [0, 0, -s * 0.5]]])), boneMat, [bendAt(d, d.hornV), 0, 0]);
  }

  // --- Stacheln ab Form 3: Schultern und Rücken ---
  if (stage >= 3) {
    add(
      body,
      merged(K + 'spikes', () => {
        const sv = Math.min(0.9, d.armV + 0.17);
        const sr = rAt(d, sv);
        const parts = side((s) => [[GEO.cone, [bendAt(d, sv) + s * (sr * 0.92 + 0.04), sv * H, -0.02], [0.045, 0.13, 0.045], [0, 0, -s * 1.15]]]);
        for (const v of [0.35, 0.55, 0.75]) {
          const r = rAt(d, v) * d.depth;
          parts.push([GEO.cone, [bendAt(d, v), v * H, -r - 0.035], [0.045, 0.13, 0.045], [-1.2, 0, 0]]);
        }
        return parts;
      }),
      boneMat,
    );
  }

  // --- Flügel ab Form 4 ---
  let wings = null;
  if (stage >= 4) {
    const wv = Math.min(0.8, d.armV + 0.1);
    const wr = rAt(d, wv);
    const wingMat = stage >= 5 ? mat(PAL.paper, { roughness: 0.35, emissive: 0xffe9b0, emissiveIntensity: 0.18 }) : boneMat;
    const ws = stage >= 5 ? 1.22 : 1;
    wings = [-1, 1].map((s) => {
      const p = group(body, [bendAt(d, wv) + s * wr * 0.55, wv * H, -wr * d.depth * 0.7]);
      add(p, wingGeo(), wingMat, [0, 0, 0], [s * ws, ws, ws]);
      return p;
    });
  }

  // --- Ausrüstung aus items.js. Ankerpunkte (Hand, Kopf, Brust, Hals) ergeben sich aus dem Umriss der Grundform. ---
  const sparks = [];
  const wear = (parent, slot, fit) => {
    const it = createItem(slot, gearBoss[slot], gear[slot], fit);
    parent.add(it);
    if (it.userData.spark) sparks.push(it.userData.spark);
    return it;
  };
  const mouthBotV = d.mouthV - (d.mouthW * 0.7) / H; // Unterkante des Mundes

  // Brust: Rüstung zwischen Füßen und Mund, folgt der Verjüngung (und bei der Bohne der Biegung) des Rumpfs
  const chest0 = Math.max(0.08, d.beltV - 0.1);
  const chest1 = Math.min(mouthBotV - 0.025, d.beltV + 0.14);
  if (gear[2] >= 0) {
    const r0 = rAt(d, chest0) * 1.05;
    const r1 = rAt(d, chest1) * 1.05;
    const y0 = chest0 * H;
    const y1 = chest1 * H;
    const it = wear(body, 2, { taper: r1 / r0, h: (y1 - y0) / r0, drop: y0 / r0 });
    it.position.set(bendAt(d, chest0), y0, 0);
    it.scale.set(r0, r0, r0 * d.depth);
    it.rotation.z = -Math.atan2(bendAt(d, chest1) - bendAt(d, chest0), y1 - y0);
  }

  // Hals: Kette knapp unter dem Mund, der Anhänger hängt vorn – über der Rüstung, falls eine getragen wird
  let talisman = null;
  if (gear[3] >= 0) {
    const size = d.pend || 0.2;
    const yF = mouthBotV * H - 0.015;
    const wrap = gear[2] >= 0 ? 1.12 : 1.03; // über der Rüstung etwas weiter
    const ringR = rAt(d, yF / H) * wrap + 0.01;
    let rMax = 0;
    for (let i = 0; i <= 4; i++) rMax = Math.max(rMax, rAt(d, Math.max(0.05, (yF - (size * 0.9 * i) / 4) / H)));
    talisman = wear(body, 3, { ring: ringR, size, out: (rMax * wrap + 0.01) / ringR });
    talisman.position.set(bendAt(d, yF / H), yF + ringR * Math.sin(0.1), 0);
    talisman.scale.set(ringR, ringR, ringR * d.depth);
  }

  // Hand: Waffe hängt am rechten Arm und schwingt mit
  if (gear[0] >= 0) {
    const w = wear(arms[1], 0);
    w.position.set(0.01, -0.17, 0.05);
    w.rotation.set(0.35, 0, -0.85);
    w.scale.setScalar(0.64);
  }

  // --- Kopf oben: Helm, Hut/Krone, Element-Zeichen – alles übereinander gestapelt ---
  const topX = bendAt(d, 1);
  let lift = 0; // so viel höher sitzt, was auf dem Kopf steht
  if (gear[1] >= 0) {
    // Kopf: Rand knapp über den Augen, die Schale wird auf die Höhe der Kopfkuppe zugeschnitten
    const hv = Math.min(0.9, d.eyeV + (eR * 1.3) / H);
    const hr = rAt(d, hv) * 1.03;
    const hy = hv * H;
    const cap = (H - hy) / hr;
    const it = wear(body, 1, { cap });
    it.position.set(bendAt(d, hv), hy, 0);
    it.scale.set(hr, hr, hr * d.depth);
    lift += (cap * 0.08 + 0.04 + it.userData.lift) * hr + 0.01;
  }

  const acc = view.accessory || 0;
  if (acc === 1) {
    // Zylinder: sitzt mittig, das Element-Zeichen schaut oben heraus
    const hat = group(body, [topX, H + lift - 0.035, 0]);
    add(hat, GEO.cyl, inkMat, [0, 0.01, 0], [0.15, 0.02, 0.15]);
    add(hat, GEO.cyl, inkMat, [0, 0.1, 0], [0.095, 0.17, 0.095]);
    add(hat, GEO.cyl, mat(PAL.pink, { emissive: PAL.pink, emissiveIntensity: 0.4 }), [0, 0.04, 0], [0.099, 0.04, 0.099]);
    lift += 0.15;
  } else if (acc === 2) {
    // Sonnenbrille vor den Augen
    add(
      body,
      merged(K + 'shades', () => {
        const z = eZ + eR * 0.62;
        const parts = eyeXs.map((x) => [GEO.cyl, [x, -eR * 0.05, z], [eR * (d.eyeDX ? 1.08 : 1.25), 0.03, eR * 0.82], [Math.PI / 2, 0, 0]]);
        const w = d.eyeDX * 2 + eR * 2.5;
        parts.push([GEO.box, [0, eR * 0.42, z - 0.01], [w, eR * 0.3, 0.03]]);
        return parts;
      }),
      mat(0x15122b, { roughness: 0.12, metalness: 0.5 }),
      [bendAt(d, d.eyeV), eyeY, 0],
    );
  } else if (acc === 3) {
    // Krone: Reif um die Kopfspitze, das Element-Zeichen steht in der Mitte
    const crownMat = mat(PAL.gold, { roughness: 0.25, metalness: 0.5, emissive: PAL.gold, emissiveIntensity: 0.45, side: THREE.DoubleSide });
    add(body, crownGeo(), crownMat, [topX, H + lift - 0.05, 0], [0.13, 0.1, 0.13]);
  } else if (acc === 4) {
    // Schleife seitlich am Kopf
    const bv = Math.min(0.9, d.hornV - 0.02);
    const br = rAt(d, bv) * 1.14 + 0.02;
    add(body, bowGeo(), mat(PAL.pink, { roughness: 0.35, emissive: PAL.pink, emissiveIntensity: 0.3 }), [bendAt(d, bv) - br * 0.62, bv * H + 0.03, br * d.depth * 0.72], 1.15, [0, -0.5, 0.35]);
  }

  // --- Element-Zeichen auf dem Kopf ---
  const tuft = group(body, [topX, H + lift - 0.015, 0]);
  let flame = null;
  let spark = null;
  if (element === 0) {
    flame = add(tuft, GEO.cone, glow(0xff7a2a, 1.2), [0, 0.12, 0], [0.085, 0.26, 0.085]);
    add(tuft, GEO.sph, glow(0xffe066, 1.8), [0, 0.06, 0.035], [0.05, 0.065, 0.05]);
  } else if (element === 1) {
    // Rückenflosse wie eine Welle
    add(tuft, GEO.cone, mat(0x9fe0ff, { roughness: 0.25, emissive: 0x3da5ff, emissiveIntensity: 0.6 }), [0, 0.09, -0.03], [0.03, 0.25, 0.13], [-0.45, 0, 0]);
    spark = add(tuft, GEO.sph, glow(0xbfeaff, 1.4), [0, 0.03, 0.07], [0.035, 0.045, 0.035]);
  } else if (element === 2) {
    add(tuft, sproutGeo(), mat(0x2fa84f, { roughness: 0.4, emissive: 0x2fa84f, emissiveIntensity: 0.25 }), [0, 0, 0], 1.15);
  } else if (element === 3) {
    add(tuft, boltGeo(), glow(0xfff27a, 1.3));
    spark = add(tuft, GEO.sph, glow(0xffffff, 1.8), [0.02, 0.235, 0], 0.045);
  } else {
    // Schatten: dunkler Saum um den ganzen Körper und eine Geisterflamme
    const shell = add(body, bodyGeo(look), mat(0x1c0a3a, { side: THREE.BackSide, roughness: 1 }), [0, -0.04 * H, -0.01], [1.1, 1.08, d.depth * 1.1]);
    shell.castShadow = false;
    shell.position.x = -bendAt(d, 0.5) * 0.1;
    flame = add(tuft, GEO.cone, glow(0xc9a6ff, 1.5), [0, 0.1, 0], [0.06, 0.22, 0.06]);
  }

  // --- Form 5: schwebender Ring und Aura ---
  let halo = null;
  let aura = null;
  const haloY = H + lift + 0.34;
  if (stage >= 5) {
    halo = add(rig, GEO.torus, glow(PAL.gold, 1.1), [topX, haloY, 0], [0.19, 0.19, 0.19], [Math.PI / 2, 0, 0]);
    aura = add(rig, GEO.sph, mat(0x000000, { transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, emissive: bodyColor, emissiveIntensity: 1 }), [0, H * 0.5, 0], [0.56, H * 0.66, 0.56]);
    aura.castShadow = false; // die Aura ist Licht, sie wirft keinen Schatten
  }

  // --- Wiedergeburts-Evolution ---
  const bandC = Math.min(band, 9); // Größen wachsen nur über die ersten zehn Glanzstufen
  const SG = reb > 50 ? S * grow : S; // ab 51 sind Figur und Ringe entsprechend größer
  const orbitR = (Math.max(rAt(d, 0.3), rAt(d, 0.5)) + 0.13) * SG;
  const fx = {};
  const noShadow = (m) => ((m.castShadow = false), m);
  if (reb >= EVO.gems) {
    // Juwelenkranz: Zahl der Juwelen = Wiedergeburt innerhalb der Glanzstufe (1–5), größer je Glanzstufe
    const n = reb - band * 5;
    fx.gems = noShadow(add(root, gemRingGeo(n, orbitR, 0.04 + bandC * 0.004), evoGlow(band, 1.2), [0, pedH + H * 0.5 * S, 0]));
    if (reb >= EVO.ring2) fx.ring2 = noShadow(add(root, gemRingGeo(5, orbitR * 1.18, 0.03), evoGlow(band, 1.2, 0.5), [0, pedH + H * 0.62 * S, 0]));
  }
  const floorR = (0.62 + bandC * 0.04) * 2 * (reb > 50 ? 1.1 : 1);
  if (reb >= EVO.floor) {
    fx.floor = noShadow(add(root, cached('floorDisc', () => new THREE.PlaneGeometry(1, 1)), evoAdd(band, 0.3, { map: glowTexture() }), [0, pedH + 0.008, 0], [floorR, floorR, 1], [-Math.PI / 2, 0, 0]));
    fx.floor.renderOrder = 2;
  }
  if (reb >= EVO.rim) {
    // Leuchtkontur: etwas größere Rückseiten-Hülle – sichtbar nur als farbiger Saum um den Körper.
    // Normal gemischt, nicht additiv: additiv hebt der Bloom den ganzen Körper zu einem blassen Schleier.
    fx.rim = noShadow(add(body, bodyGeo(look), evoAdd(band, 0.75, { side: THREE.BackSide, blending: THREE.NormalBlending }), [0, -0.02 * H, 0], [1.065, 1.04, d.depth * 1.065]));
  }
  if (reb >= EVO.horns) {
    const big = reb >= EVO.crown ? 1.25 : 1;
    fx.horns = noShadow(add(body, lightHornGeo(K, d, big), evoGlow(band, 0.8, 0.2), [bendAt(d, d.hornV), 0, 0]));
  }
  if (reb >= EVO.sparks) {
    const n = reb >= EVO.final ? 44 : reb >= EVO.halo ? 34 : reb >= EVO.max ? 26 : reb >= EVO.storm ? 20 : 14;
    fx.sparks = new THREE.Points(sparkGeo(n), sparkMat(band, reb >= EVO.halo ? 0.15 : reb >= EVO.max ? 0.13 : 0.1));
    fx.sparks.position.set(0, pedH, 0);
    fx.sparks.scale.setScalar(SG * 1.1);
    fx.sparks.frustumCulled = false;
    root.add(fx.sparks);
  }
  if (reb >= EVO.aura) {
    fx.aura = noShadow(add(rig, GEO.sph, evoAdd(band, reb >= EVO.demon ? 0.09 : 0.05, { side: THREE.BackSide }), [0, H * 0.5, 0], [0.62, H * 0.72, 0.62])); // Aura nur hinter/um die Figur, nie davor
  }
  if (reb >= EVO.wings) {
    // Lichtflügel: groß, durchscheinend, flattern langsam hinter dem Körper
    const wv = Math.min(0.8, d.armV + 0.14);
    const wr = rAt(d, wv);
    const ws = 1.7 + bandC * 0.08;
    fx.wings = [-1, 1].map((s) => {
      const p = group(body, [bendAt(d, wv) + s * wr * 0.45, wv * H, -wr * d.depth * 0.8]);
      noShadow(add(p, wingGeo(), evoAdd(band, 0.2, { side: THREE.DoubleSide }), [0, 0, 0], [s * ws, ws, ws]));
      return p;
    });
  }
  const crownY = H + lift + (stage >= 5 ? 0.16 : 0.2);
  if (reb >= EVO.crown) {
    // Krone als Modell: Goldreif mit Zacken, Samtkappe, Perlen auf den Spitzen und Edelsteinen in der Glanzfarbe.
    // Kaum Leuchten – sie soll man als Krone erkennen.
    fx.crown = group(rig, [topX, crownY + (reb >= EVO.king ? 0.05 : 0), 0]);
    const goldM = mat(0xffcf3a, { roughness: 0.32, metalness: 0.55, emissive: 0xffa400, emissiveIntensity: 0.22, side: THREE.DoubleSide });
    noShadow(add(fx.crown, crownGeo(), goldM, [0, 0, 0], [0.15, 0.11, 0.15]));
    noShadow(add(fx.crown, GEO.half, mat(0x8a1238, { roughness: 0.6 }), [0, 0.012, 0], [0.13, 0.085, 0.13]));
    noShadow(add(fx.crown, GEO.torus, goldM, [0, 0.008, 0], [0.153, 0.153, 0.35], [Math.PI / 2, 0, 0]));
    noShadow(add(fx.crown, merged('crownPearls', () => Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI * 2) / 8 + Math.PI / 8;
      return [GEO.sph, [Math.cos(a) * 0.15, 0.142, Math.sin(a) * 0.15], 0.014];
    })), mat(0xfff6e8, { roughness: 0.2, metalness: 0.1 })));
    noShadow(add(fx.crown, merged('crownGems', () => Array.from({ length: 4 }, (_, i) => {
      const a = (i * Math.PI) / 2;
      return [GEO.octa, [Math.cos(a) * 0.158, 0.05, Math.sin(a) * 0.158], [0.022, 0.03, 0.012], [0, -a + Math.PI / 2, 0]];
    })), evoGlow(band, 0.45, 0.3)));
    if (reb >= EVO.king) {
      // Königskrone: größer, dazu fünf hohe Zinnen mit Kugeln
      fx.crown.scale.setScalar(1.32);
      noShadow(add(fx.crown, spiresGeo(), goldM));
    }
  }

  // --- Stufe 2: Wiedergeburten 51–100 ---
  const gH = H * SG; // Höhe der Figur in Weltmaßen (für Ringe auf dem Boden-Gruppen-Ebene)
  if (reb >= EVO.pauldrons) {
    // Schulterpanzer (51), Rückenstacheln (55), Dämonenhörner (60): ein Teil aus dunklem Metall
    const lvl = reb >= EVO.demon ? 3 : reb >= EVO.spine ? 2 : 1;
    fx.armor = noShadow(add(body, armorGeo(K, d, lvl), armorMat(band), [0, 0, 0]));
  }
  if (reb >= EVO.core) {
    // Herzkristall auf der Brust
    const cv = Math.max(0.2, d.mouthV - 0.15);
    fx.core = noShadow(add(body, GEO.octa, evoGlow(band, 1.7, 0.1), [bendAt(d, cv), cv * H, frontAt(d, cv) + 0.012], [0.05, 0.078, 0.034]));
  }
  if (reb >= EVO.wings2) {
    // zweites, größeres Flügelpaar darüber, steiler gestellt
    const wv = Math.min(0.86, d.armV + 0.3);
    const wr = rAt(d, wv);
    const ws2 = 2.3;
    fx.wings2 = [-1, 1].map((sg) => {
      const pp = group(body, [bendAt(d, wv) + sg * wr * 0.3, wv * H, -wr * d.depth * 0.7]);
      noShadow(add(pp, wingGeo(), evoAdd(band, 0.17, { side: THREE.DoubleSide }), [0, 0, 0], [sg * ws2, ws2, ws2]));
      return pp;
    });
  }
  if (reb >= EVO.halo) {
    // Strahlenkranz hinter dem Kopf
    fx.halo = group(rig, [topX, H * 0.8, -0.24]);
    fx.halo.scale.setScalar(1.05);
    fx.halo.rotation.set(0, 0, 0);
    noShadow(add(fx.halo, haloDiscGeo(), evoGlow(band, 0.95, 0.15)));
  }
  if (reb >= EVO.blades) {
    // Klingenring: kreist um den Körper
    fx.blades = noShadow(add(root, bladesGeo(orbitR * 1.5), evoGlow(band, 1.1, 0.4), [0, pedH + gH * 0.42, 0]));
  }
  if (reb >= EVO.pillar) {
    // Lichtsäule vom Boden nach oben
    fx.pillar = noShadow(add(root, pillarGeo(), pillarMat(band), [0, pedH, 0], [floorR * 0.85, 2.6, floorR * 0.85]));
    fx.pillar.renderOrder = 1;
  }
  if (reb >= EVO.gyro) {
    // zwei gekreuzte Kreiselringe
    fx.gyro = noShadow(add(root, gyroGeo(orbitR * 1.15), evoGlow(band, 0.9, 0.7), [0, pedH + gH * 0.52, 0]));
  }
  if (reb >= EVO.final) {
    // Endform: Sterne im Kranz über der Krone, Runenkreis am Boden
    fx.stars = noShadow(add(root, starRingGeo(0.34 * SG), evoGlow(band, 1.8, 0.2), [0, pedH + (crownY + 0.1) * SG, 0]));
    fx.sigil = noShadow(add(root, sigilGeo(), evoGlow(band, 0.9, 0.55), [0, pedH + 0.025, 0], [floorR * 0.52, floorR * 0.52, floorR * 0.52], [-Math.PI / 2, 0, 0]));
  }

  // --- Bewegung ---
  const ph = seed * 40;
  let fight = 0; // 0 = entspannt, 1 = Kampfhaltung (weich überblendet)
  // Eigene Uhren statt t * Tempo: sonst springt die Phase, sobald sich das Tempo ändert,
  // und zwar umso stärker, je länger der Stream schon läuft.
  let wClock = ph;
  let flapClock = ph;
  let yaw = 0;
  let yawTarget = 0;
  let nextLook = 1 + seed * 4;
  let nextBlink = 0.5 + seed * 3;
  let blink = 0;
  let lungeT = -1;
  let rnd = seed;
  const rand = () => (rnd = (rnd * 9301 + 0.2113) % 1);
  const LUNGE = 0.55;

  // kleine Eigenheiten im Leerlauf: hüpfen, winken, strecken, tänzeln
  const ACTS = { huepfer: 0.9, winken: 1.4, strecken: 1.6, tanz: 1.8 };
  const ACT_NAMEN = Object.keys(ACTS);
  let act = null;
  let actT = 0;
  let nextAct = 1.5 + seed * 6;
  const GEFUEHLE = { freude: 'freude', jubel: 'jubel', schreck: 'schreck', traurig: 'traurig', happy: 'freude' };
  let stim = null;
  let stimK = 0;
  let stimT = 0;

  function update(t, dt, state) {
    dt = Math.min(dt || 0.016, 0.1);
    const still = !!(state && state.still); // Ruhe-Pose (zum Einfrieren)
    // Gefühl: 'freude', 'jubel', 'schreck', 'traurig' ('happy' von der Insel = Freude); weich ein- und ausgeblendet
    const roh = still ? null : GEFUEHLE[state && state.mood] ?? null;
    if (roh) {
      if (roh !== stim) stimT = 0;
      stim = roh;
      stimT += dt;
    }
    stimK = still ? 0 : stimK + ((roh ? state.mk ?? 1 : 0) - stimK) * Math.min(1, dt * 12);
    if (!roh && stimK < 0.02) stim = null;
    const mood = stim;
    const mk = mood ? stimK : 0;
    const mt = roh && state.mt !== undefined ? state.mt : stimT;
    const freude = mood === 'freude' || mood === 'jubel' ? mk : 0;
    const jubel = mood === 'jubel' ? mk : 0;
    const schreck = mood === 'schreck' ? mk : 0;
    const trauer = mood === 'traurig' ? mk : 0;
    const wantFight = state && state.fighting ? 1 : 0;
    fight += (wantFight - fight) * Math.min(1, dt * 7);

    // Wippen: im Kampf schneller und federnder
    wClock += dt * (3.1 + fight * 5.5);
    const w = wClock;
    const s = Math.sin(w);
    let sy = 1 + s * (0.04 + fight * 0.035) - fight * 0.05;
    let leanX = fight * 0.14 + Math.sin(w * 0.5) * 0.02;
    let jumpY = fight * Math.max(0, Math.sin(w)) * 0.035;
    let jumpZ = 0;
    let chop = 0;

    // Angriffs-Hüpfer: ducken, nach vorn schnellen, zurückfedern
    if (lungeT >= 0) {
      lungeT += dt;
      const p = lungeT / LUNGE;
      if (p >= 1) lungeT = -1;
      else if (p < 0.18) {
        const k = Math.sin((p / 0.18) * Math.PI * 0.5);
        sy *= 1 - 0.24 * k;
        jumpZ = -0.06 * k;
        leanX -= 0.12 * k;
      } else if (p < 0.48) {
        const k = (p - 0.18) / 0.3;
        const out = 1 - (1 - k) * (1 - k);
        sy *= 1 + 0.2 * (1 - k);
        jumpZ = -0.06 + 0.66 * out;
        jumpY = Math.sin(k * Math.PI) * 0.24;
        leanX += 0.4 * Math.sin(k * Math.PI * 0.8);
        chop = Math.sin(k * Math.PI);
      } else {
        const k = (p - 0.48) / 0.52;
        const back = k * k * (3 - 2 * k);
        jumpZ = 0.6 * (1 - back) - 0.05 * Math.sin(k * Math.PI * 2) * (1 - k);
        jumpY = Math.sin(k * Math.PI) * 0.07;
        sy *= 1 - 0.16 * Math.sin(Math.min(1, k * 2.2) * Math.PI) * (1 - k);
        leanX += 0.1 * (1 - k);
      }
    }

    // Leerlauf: Gewicht verlagern, ab und zu eine kleine Eigenheit
    const ruhig = still || mood ? 0 : 1 - fight;
    let posX = Math.sin(t * 0.9 + ph) * 0.028 * ruhig;
    let rollZ = -Math.sin(t * 0.9 + ph) * 0.05 * ruhig;
    if (!act && !mood && !still && lungeT < 0 && t > nextAct && fight < 0.5) {
      act = ACT_NAMEN[Math.floor(rand() * ACT_NAMEN.length) % ACT_NAMEN.length];
      actT = 0;
    }
    let winkArm = 0;
    let streck = 0;
    let tanz = 0;
    if (act) {
      actT += dt;
      const p = actT / ACTS[act];
      if (p >= 1 || mood || still) {
        act = null;
        nextAct = t + 2.5 + rand() * 6;
      } else {
        const an = Math.sin(Math.min(1, p) * Math.PI);
        if (act === 'huepfer') {
          const h = Math.abs(Math.sin(p * Math.PI * 2));
          jumpY += h * 0.13;
          sy *= 0.9 + h * 0.18 * an + 0.1 * (1 - an);
        } else if (act === 'winken') winkArm = Math.min(1, an * 2);
        else if (act === 'strecken') {
          streck = an;
          sy *= 1 + 0.12 * an;
          leanX -= 0.1 * an;
        } else {
          tanz = Math.min(1, an * 2);
          posX += Math.sin(actT * 7) * 0.06 * tanz;
          rollZ += Math.sin(actT * 7) * 0.17 * tanz;
          jumpY += Math.abs(Math.sin(actT * 7)) * 0.05 * tanz;
        }
      }
    }

    // Gefühle
    let drehung = 0;
    if (freude) {
      const h = Math.abs(Math.sin(t * 8.5 + ph));
      jumpY += h * (0.11 + 0.09 * jubel) * freude;
      sy *= 1 + (h - 0.45) * 0.22 * freude;
      rollZ += Math.sin(t * 8.5 + ph) * 0.08 * freude;
      // beim Jubel einmal um sich selbst
      const dreh = Math.min(1, Math.max(0, (mt - 0.15) / 0.55));
      if (jubel && seed > 0.45) drehung = dreh * dreh * (3 - 2 * dreh) * Math.PI * 2;
    }
    if (schreck) {
      jumpY += Math.sin(Math.min(1, mt / 0.35) * Math.PI) * 0.14;
      sy *= 1 + 0.1 * schreck;
      leanX -= 0.24 * schreck;
      jumpZ -= 0.1 * schreck;
      posX += Math.sin(t * 46) * 0.014 * schreck;
    }
    if (trauer) {
      sy *= 1 - 0.1 * trauer;
      leanX += 0.3 * trauer;
      rollZ += Math.sin(t * 2.2 + ph) * 0.07 * trauer;
    }

    const sx = 1 / Math.sqrt(sy);
    body.scale.set(sx, sy, sx);
    rig.position.set(posX, pedH + jumpY, jumpZ);
    rig.rotation.y = drehung;

    // gelegentlich umschauen (nicht im Kampf)
    if (t > nextLook) {
      if (yawTarget !== 0) {
        yawTarget = 0;
        nextLook = t + 2 + rand() * 4.5;
      } else {
        yawTarget = (rand() < 0.5 ? -1 : 1) * (0.35 + rand() * 0.3);
        nextLook = t + 0.8 + rand() * 1.3;
      }
    }
    yaw += ((still ? 0 : yawTarget) * (1 - fight) * (1 - mk) - yaw) * Math.min(1, still ? 1 : dt * 6);
    const kopf = Math.sin(t * 3.1 + ph) * 0.18 * trauer; // traurig den Kopf schütteln
    body.rotation.set(leanX, yaw * 0.55 + kopf, Math.sin(w * 0.5 + 1) * 0.025 + yaw * 0.06 + rollZ);
    pupils.position.set(yaw * eR * 0.4, -eR * 0.3 * trauer, 0);

    // blinzeln; im Kampf leicht zusammengekniffene Augen
    if (t > nextBlink) {
      blink = 0.13;
      nextBlink = t + 1.6 + rand() * 4;
    }
    blink = still ? 0 : Math.max(0, blink - dt);
    const open = blink > 0 ? 0.1 + 0.9 * Math.abs(blink / 0.065 - 1) : 1;
    const lacht = freude > 0.35;
    eyes.visible = !lacht;
    froh.visible = lacht;
    const gross = 1 + 0.22 * schreck;
    eyes.scale.set(gross, open * (1 - fight * 0.2) * gross * (1 - 0.45 * trauer), 1);
    rund.visible = schreck > 0.35;
    mouth.visible = !rund.visible;
    const weint = trauer > 0.35;
    mouth.rotation.z = weint ? 0 : Math.PI; // traurig: Mundwinkel nach unten
    mouth.position.y = mouthY - (weint ? d.mouthW * 0.45 : 0);
    mouth.scale.set(d.mouthW * (1 + 0.35 * freude - 0.2 * trauer), d.mouthW * (0.7 + fight * 0.45 + chop * 0.5 + 0.5 * freude), 0.04);
    traenen.visible = weint;
    if (weint) {
      for (let i = 0; i < tropfen.length; i++) {
        const u = (t * 1.4 + i * 0.5 + seed) % 1;
        tropfen[i].position.y = -eR * (0.8 + u * 2.4);
        tropfen[i].visible = u < 0.85;
      }
    }

    // Arme: locker pendeln, im Kampf hoch, beim Sprung schlägt der Waffenarm zu
    const swing = still ? 0 : s * 0.09;
    let zL = 0.55 + swing + fight * 0.55;
    let zR = 0.55 + swing + fight * 0.75 - chop * 0.5;
    let xL = -fight * 0.7;
    let xR = -fight * 0.5 - chop * 1.5;
    const wink = Math.sin(t * 14 + ph);
    const hoch = Math.max(freude, streck);
    zL = lerp(zL, 2.45 + wink * 0.35 * freude, hoch);
    zR = lerp(zR, 2.45 - wink * 0.35 * freude, hoch);
    zR = lerp(zR, 2.3 + wink * 0.45, winkArm);
    zL = lerp(zL, 1.5 + Math.sin(actT * 7) * 0.7, tanz);
    zR = lerp(zR, 1.5 - Math.sin(actT * 7) * 0.7, tanz);
    if (schreck) {
      zL = lerp(zL, 1.75 + Math.sin(t * 40) * 0.12, schreck);
      zR = lerp(zR, 1.75 - Math.sin(t * 40) * 0.12, schreck);
      xL = lerp(xL, -0.7, schreck);
      xR = lerp(xR, -0.7, schreck);
    }
    zL = lerp(zL, 0.12, trauer);
    zR = lerp(zR, 0.12, trauer);
    arms[0].rotation.set(xL, 0, -zL);
    arms[1].rotation.set(xR, 0, zR);

    if (wings) {
      const flap = Math.sin((flapClock += dt * (7.5 + fight * 9)));
      for (let i = 0; i < 2; i++) {
        const sgn = i === 0 ? -1 : 1;
        wings[i].rotation.set(0, sgn * (0.3 + flap * 0.5), sgn * (0.3 + flap * 0.22));
      }
    }

    tuft.rotation.z = Math.sin(t * 3.3 + ph) * 0.12 - yaw * 0.1;
    if (flame) {
      const f = 1 + Math.sin(t * 13 + ph) * 0.12 + Math.sin(t * 7.3) * 0.08;
      flame.scale.y = (element === 0 ? 0.26 : 0.22) * f;
    }
    if (spark) spark.scale.setScalar((element === 3 ? 0.045 : 0.038) * (1 + Math.sin(t * 9 + ph) * 0.25));

    if (talisman) talisman.rotation.z = Math.sin(t * 2.6 + ph) * 0.05;
    for (let i = 0; i < sparks.length; i++) sparks[i].rotation.y = t * (2.4 + i * 0.3) + ph;
    if (halo) {
      halo.position.y = haloY + Math.sin(t * 2 + ph) * 0.025;
      halo.rotation.set(Math.PI / 2 + Math.sin(t * 1.3 + ph) * 0.14, Math.cos(t * 1.1 + ph) * 0.14, 0);
      const a = 1 + Math.sin(t * 2.4 + ph) * 0.05;
      aura.scale.set(0.56 * a, H * 0.66 * a, 0.56 * a);
    }
    if (reb > 0) {
      tickEvo(t);
      if (fx.gems) {
        fx.gems.rotation.set(Math.sin(t * 0.9 + ph) * 0.18, t * 1.7 + ph, Math.cos(t * 0.7 + ph) * 0.12);
        fx.gems.position.set(0, pedH + (H * 0.5 + Math.sin(t * 1.3 + ph) * 0.05) * S, jumpZ);
      }
      if (fx.ring2) {
        fx.ring2.rotation.set(0.5 + Math.sin(t * 0.8 + ph) * 0.1, -t * 1.2 + ph, 0.3);
        fx.ring2.position.z = jumpZ;
      }
      if (fx.floor) {
        const k = floorR * (1 + Math.sin(t * 2.2 + ph) * 0.06);
        fx.floor.scale.set(k, k, 1);
      }
      if (fx.aura) {
        const a = 1 + Math.sin(t * 2.6 + ph) * 0.06;
        fx.aura.scale.set(0.62 * a, H * 0.72 * a, 0.62 * a);
      }
      if (fx.wings) {
        const fl = Math.sin(t * 2.4 + ph);
        fx.wings[0].rotation.set(0, -(0.45 + fl * 0.3), -(0.2 + fl * 0.12));
        fx.wings[1].rotation.set(0, 0.45 + fl * 0.3, 0.2 + fl * 0.12);
      }
      if (fx.crown) {
        fx.crown.position.y = crownY + Math.sin(t * 2 + ph) * 0.03;
        fx.crown.rotation.set(0.12, t * 0.6, 0);
      }
      if (fx.sparks) fx.sparks.position.z = jumpZ;
      if (fx.core) {
        const k = 1 + Math.sin(t * 3.4 + ph) * 0.22;
        fx.core.scale.set(0.05 * k, 0.078 * k, 0.034 * k);
        fx.core.rotation.y = t * 1.6;
      }
      if (fx.wings2) {
        const fl = Math.sin(t * 2.0 + ph + 1.3);
        fx.wings2[0].rotation.set(0, -(0.55 + fl * 0.26), -(0.75 + fl * 0.14));
        fx.wings2[1].rotation.set(0, 0.55 + fl * 0.26, 0.75 + fl * 0.14);
      }
      if (fx.halo) fx.halo.rotation.z = t * 0.5 + ph;
      if (fx.blades) {
        fx.blades.rotation.y = t * 1.15 + ph;
        fx.blades.position.set(0, pedH + gH * 0.42 + Math.sin(t * 1.7 + ph) * 0.04, jumpZ);
      }
      if (fx.pillar) fx.pillar.scale.y = 2.6 * (1 + Math.sin(t * 1.9 + ph) * 0.06);
      if (fx.gyro) {
        fx.gyro.rotation.set(t * 0.9 + ph, t * 0.6, 0);
        fx.gyro.position.z = jumpZ;
      }
      if (fx.stars) {
        fx.stars.rotation.y = -t * 0.9 + ph;
        fx.stars.position.y = pedH + (crownY + 0.1) * SG + Math.sin(t * 2 + ph) * 0.03;
        fx.stars.position.z = jumpZ;
      }
      if (fx.sigil) fx.sigil.rotation.z = t * 0.4 + ph;
    }
  }

  function lunge() {
    lungeT = 0;
  }

  update(0, 0.016, { fighting: false, still: true });
  return { group: root, update, lunge };
}
