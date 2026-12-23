// Mini-Monster – Wasserfall der Spieler-Inseln (islands.js).
//
// Ein Bach läuft vom Teich (ab Dorf) bzw. einer Quelle (Scholle, Hof) über eine Felsnase am Inselrand und fällt
// frei vor dem Fels in die Tiefe, bis er im Dunst unter der Insel ausläuft. Ab Festung teilt er sich in zwei Arme.
//
//   createInselFall(f)  f = info.fall aus buildBase (islands.js) → { group, update(t), dispose() }
//
// Alles liegt im Bezugssystem der schwebenden Insel (floatG): schwebt/neigt sie sich, geht der Fall mit.
// Der Fall beginnt erst JENSEITS der Felsnase (f.lip, außerhalb von Rand, Steinband und Randfelsen) und weicht
// beim Fallen nach außen aus (Wurfparabel) – er kann den Fels darunter nicht schneiden.
// Zwei Zeichenaufrufe je Insel (Wasser, Gischt/Tropfen), beide durchsichtig, ohne Tiefenschreiben, feste
// Reihenfolge (renderOrder 2 und 3). Bewegung nur im Shader, kein Math.random, nichts ploppt auf.
// Helligkeit: unbeleuchtet, Farben bleiben unter 1 (kein Ausbrennen im Bloom); nachts gedämpft und kühl.

import { THREE } from './kit.js';
import { TAKT } from './oberflaechen.js';

const ZEIT = { value: 0 };

// Farben je Region: tief, hell, Schaum, Gischt. 3 = Vulkan (Lava), 4 = Eiswüste, 2 = Sumpf (trüb-grün).
const FARBE = [
  [0x2a8fe0, 0x8fe2ff, 0xf4fdff, 0xe8f8ff],
  [0x179c9a, 0x7ff0dc, 0xeafff8, 0xd8fff4],
  [0x2f6a46, 0x86b673, 0xd8e8b8, 0xb8cfa0],
  [0xb3260a, 0xff7a1c, 0xffc455, 0x8a5a58],
  [0x6fb6e8, 0xd4f4ff, 0xffffff, 0xf2fbff],
  [0x5aa8f0, 0xc8ecff, 0xffffff, 0xfff4fb],
];

const KOPF = /* glsl */ `
uniform float uZeit;
uniform float uNacht;
uniform vec3 uTief;
uniform vec3 uFlach;
uniform vec3 uSchaum;
uniform float uLava;
float fHash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float fNoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(fHash(i), fHash(i + vec2(1, 0)), u.x), mix(fHash(i + vec2(0, 1)), fHash(i + vec2(1, 1)), u.x), u.y);
}
`;

// ------------------------------------------------------------------ Wasser (Bach + Vorhang)
const W_VS = /* glsl */ `
attribute vec4 aF; // x: Weg ab der Kante (m, Bach negativ), y: Fallanteil 0..1, z: Breite des Arms (m), w: Arm
varying vec2 vUv;
varying vec4 vF;
#include <common>
#include <fog_pars_vertex>
void main() {
  vUv = uv;
  vF = aF;
  vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const W_FS = /* glsl */ KOPF + `
varying vec2 vUv;
varying vec4 vF;
#include <common>
#include <fog_pars_fragment>
void main() {
  float s = vF.x, d = vF.y, bw = vF.z;
  float fall = smoothstep(-0.05, 0.25, s);
  float tempo = mix(0.9, 2.6, fall) * mix(1.0, 0.55, uLava);
  float x = vUv.x * bw * 5.0 + vF.w * 7.3;
  float lauf = s * 0.5 - uZeit * tempo * 0.5;
  // laufende Streifen: lang gezogenes Rauschen quer gestaucht
  float st = fNoise(vec2(x * 2.3, lauf * 1.1)) * 0.6 + fNoise(vec2(x * 5.1, lauf * 2.6 + 3.1)) * 0.4;
  float st2 = fNoise(vec2(x * 9.0, lauf * 4.0 - uZeit * 0.4));
  vec3 col = mix(uTief, uFlach, smoothstep(0.2, 0.85, st));
  // Schaum: oben an der Kante (Abbruch), an den Rändern, in hellen Streifen, unten als Sprühnebel
  float quer = abs(vUv.x - 0.5) * 2.0;
  float kante = exp(-pow((s - 0.12) / 0.32, 2.0)) * (0.65 + 0.35 * st2);
  float rand = smoothstep(0.62, 1.0, quer + (st2 - 0.5) * 0.25) * fall;
  float hell = pow(st, 5.0) * 1.6;
  float spruh = smoothstep(0.35, 1.0, d);
  float sch = clamp(kante + rand * 0.8 + hell * fall + spruh * 0.55, 0.0, 1.0);
  col = mix(col, uSchaum, sch * mix(0.85, 0.55, uLava));
  // Glitzern: einzelne helle Punkte, die mit dem Wasser fallen (bei Tag stärker)
  float g = fHash(floor(vec2(x * 7.0, lauf * 14.0)));
  float glanz = step(0.982, g) * (0.55 + 0.45 * sin(uZeit * 3.0 + g * 60.0));
  col += vec3(0.32, 0.36, 0.38) * glanz * (1.0 - uLava) * (1.0 - 0.6 * uNacht);
  // nachts: dunkler, kühles leises Leuchten in den Streifen (Lava bleibt Lava)
  vec3 nachtCol = col * 0.42 + vec3(0.05, 0.13, 0.2) * (0.6 + st);
  col = mix(col, nachtCol, uNacht * (1.0 - uLava));
  // Deckkraft: weiche Seitenränder (ausgefranst), unten zerfällt der Vorhang in Strähnen und blendet aus
  float a = 0.93 - 0.1 * (1.0 - fall);
  a *= smoothstep(1.0, 0.74, quer + (fNoise(vec2(s * 1.7 - uZeit * tempo * 0.8, vF.w * 3.0)) - 0.5) * 0.35 * fall);
  float strang = fNoise(vec2(x * 1.6, lauf * 0.55));
  float schwelle = d * 0.85;
  a *= smoothstep(schwelle - 0.18, schwelle + 0.12, strang * 0.75 + 0.25);
  a *= 1.0 - smoothstep(0.5, 1.0, d);
  a *= smoothstep(0.0, 0.3, vUv.y); // Anfang am Teich weich
  if (a < 0.004) discard;
  gl_FragColor = vec4(min(col, vec3(0.97)), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

// ------------------------------------------------------------------ Gischt, Sprühnebel, Tropfen, Regenbogen
const G_VS = /* glsl */ KOPF + `
attribute vec3 aP;   // Grundlage (lokal)
attribute vec4 aI;   // x: Art (0 Gischt an der Kante, 1 Sprühnebel im Fall, 2 Tropfen, 3 Regenbogen), y: Saat, z: Größe, w: Fallweg
attribute vec3 aR;   // Richtung nach außen (lokal)
varying vec2 vQ;
varying float vA;
varying float vArt;
varying float vSaat;
#include <common>
#include <fog_pars_vertex>
void main() {
  float art = aI.x, saat = aI.y, gr = aI.z;
  vec3 p = aP;
  float a = 1.0;
  if (art < 0.5) {            // Gischtwolke: quillt, steigt leicht, blendet im Kreis ein und aus
    float c = fract(uZeit * 0.16 + saat);
    a = sin(c * 3.14159);
    gr *= 0.7 + c * 0.6;
    p += aR * c * 0.25 + vec3(0.0, c * 0.18, 0.0);
  } else if (art < 1.5) {     // Sprühnebel: sinkt mit dem Fall
    float c = fract(uZeit * 0.11 + saat);
    a = sin(c * 3.14159);
    gr *= 0.8 + c * 0.7;
    p += aR * c * 0.35 - vec3(0.0, c * aI.w, 0.0);
  } else if (art < 2.5) {     // Tropfen: fallen schnell, mit Bogen nach außen
    float c = fract(uZeit * (0.45 + saat * 0.3) + saat * 7.0);
    a = smoothstep(0.0, 0.12, c) * (1.0 - smoothstep(0.7, 1.0, c));
    p += aR * (0.15 + c * 0.5) - vec3(0.0, c * c * aI.w, 0.0);
  } else {                    // Regenbogen: steht, nur bei Tag
    a = 1.0 - uNacht;
  }
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec2 q = position.xy;
  mv.xy += q * gr;
  vQ = q * 2.0;
  vA = a;
  vArt = art;
  vSaat = saat;
  vec4 mvPosition = mv;
  gl_Position = projectionMatrix * mv;
  #include <fog_vertex>
}`;
const G_FS = /* glsl */ KOPF + `
uniform vec3 uGischt;
varying vec2 vQ;
varying float vA;
varying float vArt;
varying float vSaat;
#include <common>
#include <fog_pars_fragment>
void main() {
  float r = length(vQ);
  if (r > 1.0) discard;
  vec3 col;
  float a;
  if (vArt < 1.5) {
    float n = fNoise(vQ * 2.5 + vSaat * 17.0 + uZeit * 0.15);
    a = pow(1.0 - r, 1.6) * (0.55 + 0.45 * n) * vA * (vArt < 0.5 ? 0.62 : 0.34);
    col = mix(uGischt, uFlach, 0.18 * (1.0 - n));
    // Lava: Rauch statt Gischt, unten etwas Glut
    col = mix(col, mix(uGischt, uFlach, (1.0 - r) * 0.3), uLava);
  } else if (vArt < 2.5) {
    a = smoothstep(1.0, 0.35, r) * vA * 0.85;
    col = mix(uSchaum, uFlach, 0.25);
  } else {
    // Regenbogen: schmales Farbband auf einem Bogen (obere Hälfte), sehr zart
    float b = (r - 0.66) / 0.26;
    if (b < 0.0 || b > 1.0 || vQ.y < -0.1) discard;
    col = clamp(abs(mod(b * 4.2 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    col = mix(vec3(1.0), col, 0.75);
    a = sin(b * 3.14159) * 0.12 * vA * smoothstep(-0.1, 0.35, vQ.y);
  }
  vec3 nachtCol = col * 0.4 + vec3(0.04, 0.1, 0.16);
  col = mix(col, nachtCol, uNacht * (1.0 - uLava) * step(vArt, 2.5));
  if (a < 0.004) discard;
  gl_FragColor = vec4(min(col, vec3(0.95)), a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;

const MATS = new Map();
function mats(reg) {
  let m = MATS.get(reg);
  if (m) return m;
  const [t, f, s, g] = FARBE[reg] ?? FARBE[0];
  const lava = reg === 3 ? 1 : 0;
  const u = {
    uZeit: ZEIT, uNacht: TAKT.uNacht,
    uTief: { value: new THREE.Color(t) }, uFlach: { value: new THREE.Color(f) }, uSchaum: { value: new THREE.Color(s) },
    uGischt: { value: new THREE.Color(g) }, uLava: { value: lava },
  };
  const mk = (vs, fs) => new THREE.ShaderMaterial({
    uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...u },
    vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true,
  });
  m = { wasser: mk(W_VS, W_FS), gischt: mk(G_VS, G_FS) };
  MATS.set(reg, m);
  return m;
}

/** Weg des Wassers: o = Abstand nach außen ab der Inselkante, y = Höhe. d = Falltiefe ab der Felsnase. */
function bahn(f, d) {
  return [f.lip + f.wurf * Math.sqrt(Math.max(0, d)), -d];
}

function wasserGeo(f) {
  const pos = [], uv = [], fa = [], idx = [];
  const COLS = 8;
  const arme = [{ quer: 0, b: f.w, start: -f.bach, h: f.h, k: 0 }];
  if (f.arme > 1) arme.push({ quer: f.w * 0.5 + f.w * 0.36, b: f.w * 0.52, start: -0.32, h: f.h * 0.86, k: 1 });
  for (const arm of arme) {
    const reihen = [];
    // Bach auf der Insel: vom Teich bis zur Felsnase, kaum Gefälle
    const nb = Math.max(2, Math.ceil((f.lip - arm.start) / 0.14));
    for (let i = 0; i <= nb; i++) {
      const o = arm.start + ((f.lip - arm.start) * i) / nb;
      reihen.push({ o, y: f.y0 - 0.01 * (i / nb), s: o - f.lip, d: 0, b: arm.b * (o < 0 ? 0.9 : 1) });
    }
    // freier Fall: dicht an der Kante, nach unten weiter
    const N = 46;
    let sPrev = 0, [oP, yP] = bahn(f, 0);
    for (let i = 1; i <= N; i++) {
      const u = i / N;
      const d = arm.h * u * u;
      const [o, y] = bahn(f, d);
      sPrev += Math.hypot(o - oP, y - yP);
      oP = o; yP = y;
      reihen.push({ o, y: y + f.y0 - 0.01, s: sPrev, d: u * u, b: arm.b * (1 + 0.45 * u * u) });
    }
    const v0 = pos.length / 3;
    reihen.forEach((r, ri) => {
      for (let c = 0; c <= COLS; c++) {
        const q = c / COLS;
        const ac = (q - 0.5) * r.b + arm.quer;
        // leicht gewölbt nach außen, damit der Vorhang Körper hat
        const wo = r.o + (r.s > 0 ? 0.07 * r.b * (1 - (2 * q - 1) ** 2) * Math.min(1, r.s / 0.4) : 0);
        pos.push(f.x + f.nx * wo + f.tx * ac, r.y, f.z + f.nz * wo + f.tz * ac);
        uv.push(q, r.s - (arm.start - f.lip)); // v: Weg ab dem Anfang des Arms
        fa.push(r.s, r.d, r.b, arm.k);
        if (ri > 0 && c > 0) {
          const a = v0 + ri * (COLS + 1) + c, b = a - 1, cc = a - (COLS + 1), dd = cc - 1;
          idx.push(dd, b, cc, cc, b, a);
        }
      }
    });
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('aF', new THREE.Float32BufferAttribute(fa, 4));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  return geo;
}

function gischtGeo(f) {
  let seed = (f.tier * 97 + f.reg * 13) >>> 0;
  const R = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const ap = [], ai = [], ar = [];
  const at = (o, y, q) => [f.x + f.nx * o + f.tx * q, y + f.y0, f.z + f.nz * o + f.tz * q];
  const add = (p, art, gr, weg) => { ap.push(...p); ai.push(art, R(), gr, weg); ar.push(f.nx, 0, f.nz); };
  const breit = f.w * (f.arme > 1 ? 1.8 : 1);
  const mitte = f.arme > 1 ? f.w * 0.42 : 0;
  // Gischtwolke an der Kante
  const nG = 7 + f.tier * 2;
  for (let i = 0; i < nG; i++) {
    const d = 0.15 + R() * 0.9;
    const [o, y] = bahn(f, d);
    add(at(o + 0.12 + R() * 0.25, y, mitte + (R() - 0.5) * breit * 1.2), 0, 0.42 + R() * 0.3 + f.tier * 0.04, 0);
  }
  // Sprühnebel entlang des Falls, unten dichter und größer
  const nS = 8 + f.tier * 3;
  for (let i = 0; i < nS; i++) {
    const u = 0.2 + 0.75 * Math.sqrt((i + R()) / nS);
    const d = f.h * u * 0.8;
    const [o, y] = bahn(f, d);
    add(at(o + 0.1 + R() * 0.3, y, mitte + (R() - 0.5) * breit * (1 + u)), 1, 0.45 + u * 0.9 + R() * 0.3, 1.0 + u);
  }
  // einzelne Tropfen, die außen vom Vorhang wegspritzen
  const nT = 16 + f.tier * 5;
  for (let i = 0; i < nT; i++) {
    const d = R() * f.h * 0.35;
    const [o, y] = bahn(f, d);
    add(at(o + 0.05, y, mitte + (R() - 0.5) * breit * 1.3), 2, 0.035 + R() * 0.03, 2.5 + R() * 3);
  }
  // Regenbogen-Schimmer im Sprühnebel (nicht bei Lava)
  if (f.reg !== 3) {
    const [o, y] = bahn(f, f.h * 0.3);
    add(at(o + 0.6, y, mitte), 3, 1.2 + f.tier * 0.25, 0);
  }
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(ap), 3));
  geo.setAttribute('aI', new THREE.InstancedBufferAttribute(new Float32Array(ai), 4));
  geo.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(ar), 3));
  geo.instanceCount = ai.length / 4;
  const [ox, oy] = bahn(f, f.h * 0.5);
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(f.x + f.nx * ox, oy, f.z + f.nz * ox), f.h * 0.6 + 2);
  return geo;
}

// Geometrie je Stufe, Region und Lage einmal. Die Lage gehört dazu: ab Schloss wächst die Insel mit jeder Stufe
// (islands.js: GROW), die Felsnase wandert mit nach außen. Nur Stufe und Region als Schlüssel ließen den Wasserfall
// einer größeren Schloss-Insel an der Stelle der zuerst gebauten stehen (bis zu 1 m neben der Felsnase).
const GEOS = new Map();
const r3 = (v) => Math.round(v * 1000);

export function createInselFall(f) {
  const key = [f.tier, f.reg, f.arme, r3(f.x), r3(f.z), r3(f.nx), r3(f.nz), r3(f.lip), r3(f.bach), r3(f.w), r3(f.y0), r3(f.wurf), r3(f.h)].join('|');
  let g = GEOS.get(key);
  if (!g) {
    g = { wasser: wasserGeo(f), gischt: gischtGeo(f) };
    GEOS.set(key, g);
  }
  const m = mats(f.reg);
  const group = new THREE.Group();
  const wasser = new THREE.Mesh(g.wasser, m.wasser);
  wasser.renderOrder = 2;
  const gischt = new THREE.Mesh(g.gischt, m.gischt);
  gischt.renderOrder = 3;
  gischt.frustumCulled = false;
  group.add(wasser, gischt);
  return {
    group,
    update(t) { ZEIT.value = t; },
    dispose() { group.removeFromParent(); },
  };
}
