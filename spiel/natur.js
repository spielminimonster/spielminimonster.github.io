// Natur- und Deko-Modelle der Mini-Monster-Welt: Bäume, Pflanzen, Felsen, Kristalle, kleine Bauten,
// Teich, Wasserfall und schwebende Teilchen – alles aus Code, im Vinyl-Spielzeug-Stil.
//
// Regeln wie in kit.js: Füße auf y = 0, Mitte auf x = 0 / z = 0, Schauseite nach +z, 1 Einheit ≈ Monsterbreite.
// Jedes Modell ist EIN Netz mit Eckenfarben und teilt sich EIN Material (oberflaechen.js → naturMaterial):
// ein einzelnes Modell kostet einen Zeichenaufruf, viele gleiche einen (InstancedMesh).
//
// Schnittstelle
//   createBaum(art, opts) / createPrachtstueck(art, opts) / createPflanze(art, opts) /
//   createFels(art, opts) / createDeko(art, opts)
//       opts: { region = 0, variante = 0, fern = false, s = 1, schatten }
//       → { group, mesh, update(t, dt, env), dispose(), info: { art, dreiecke, hoehe } }
//   createHain(eintraege, opts) – viele Modelle auf einmal, gleiche Baupläne als InstancedMesh
//       eintraege: [{ art, x, z, y = 0, s = 1, rot = 0, variante = 0, sy = 1, ton = [r, g, b], fern }]
//       opts: { region = 0, kamera: [x, y, z], fernAb: Abstand, ab dem die einfache Stufe gilt,
//               verbund: true = alles zu einem Netz verschmelzen (2 Aufrufe, mehr Speicher), schatten = true }
//       → { group, update(t, dt, env), dispose(), info: { aufrufe, dreiecke, mitSchatten, netze, stueck } }
//   pflanzplan(region, opts) → Liste von Einträgen für createHain (Bäume am Rand und hinten, vorn niedrig)
//   createTeich(opts), createWasserfall(opts) → { group, update, dispose }
//   createSchwebeteilchen(opts) / createStimmung(region, bereich) → fallende Blüten, Glühwürmchen …
//   REGION_ARTEN[region] – welche Arten in welche Region gehören; katalog() – alle Arten mit Maßen
//   update(t, dt, env): env = { night: 0..1, dusk: 0..1, wind: 0..2, region } – setzt nur ein paar Shader-Werte
//   entsorgeRegion(region) / entsorgeNatur() – geben die Baupläne (Geometrien) wieder frei

import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { FESTE_WELTEN, WELTEN, optikOf, warnOnce, weltGueltig } from './welten/zugriff.js';
import { FARBEN, farbenOf, LAGE, naturMaterial, naturTiefe, fluessigMaterial, teilchenMaterial, takt } from './oberflaechen.js';

const TAU = Math.PI * 2;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const UP = v3(0, 1, 0);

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
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 9973; };

// ------------------------------------------------------------------ Farben

const _col = new THREE.Color();
const linCache = new Map();
function lin(hex) {
  let c = linCache.get(hex);
  if (!c) { _col.setHex(hex); c = [_col.r, _col.g, _col.b]; linCache.set(hex, c); }
  return c;
}
const _rgb = [0, 0, 0];
/** Farbreihe (dunkel → hell) an der Stelle t; eine einzelne Farbe bleibt, wie sie ist. */
function rampe(c, t) {
  if (typeof c === 'number') return lin(c);
  const n = c.length - 1;
  const f = clamp01(t) * n;
  const i = Math.min(n - 1, Math.floor(f));
  const a = lin(c[i]), b = lin(c[i + 1]), u = f - i;
  _rgb[0] = a[0] + (b[0] - a[0]) * u;
  _rgb[1] = a[1] + (b[1] - a[1]) * u;
  _rgb[2] = a[2] + (b[2] - a[2]) * u;
  return _rgb;
}

// ------------------------------------------------------------------ Grundformen (Protos)

function normalen(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const wx = pos[c] - pos[a], wy = pos[c + 1] - pos[a + 1], wz = pos[c + 2] - pos[a + 2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    for (const k of [a, b, c]) { n[k] += nx; n[k + 1] += ny; n[k + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) {
    const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1;
    n[i] /= l; n[i + 1] /= l; n[i + 2] /= l;
  }
  return n;
}
const glatt = (pos, idx) => { const p = new Float32Array(pos); return { pos: p, nor: normalen(p, idx), idx }; };
/** Facetten: jede Fläche bekommt eigene Ecken und ihre Flächennormale. */
function flach(pos, idx) {
  const p = new Float32Array(idx.length * 3);
  for (let i = 0; i < idx.length; i++) { p[i * 3] = pos[idx[i] * 3]; p[i * 3 + 1] = pos[idx[i] * 3 + 1]; p[i * 3 + 2] = pos[idx[i] * 3 + 2]; }
  const n = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2];
    const wx = p[i + 6] - p[i], wy = p[i + 7] - p[i + 1], wz = p[i + 8] - p[i + 2];
    let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    for (let k = 0; k < 9; k += 3) { n[i + k] = nx; n[i + k + 1] = ny; n[i + k + 2] = nz; }
  }
  return { pos: p, nor: n, idx: null };
}
function ausGeo(g) {
  const pr = { pos: g.attributes.position.array, nor: g.attributes.normal.array, idx: g.index ? g.index.array : null };
  return pr;
}

const protoCache = new Map();
function merke(key, fn) {
  let p = protoCache.get(key);
  if (!p) { p = fn(); protoCache.set(key, p); }
  return p;
}

/** Kugel aus Dreiecken: Stufe 1 = 80, 2 = 180, 3 = 320 Dreiecke. */
function kugel(d = 2) {
  return merke('kugel' + d, () => {
    let g = new THREE.IcosahedronGeometry(1, d);
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    g = mergeVertices(g, 1e-4);
    const pos = new Float32Array(g.attributes.position.array);
    const idx = Array.from(g.index.array);
    g.dispose();
    return { pos, nor: new Float32Array(pos), idx };
  });
}
const n3 = (x, y, z, s) => Math.sin(x * 2.1 + s) * Math.sin(y * 2.7 + s * 1.3) * Math.sin(z * 2.3 + s * 0.7);
/** Laub-Büschel: Kugel mit weichen Buckeln, damit Kronen nach Büscheln statt nach Bällen aussehen. */
function klump(variante = 0, d = 2) {
  return merke(`klump${variante}|${d}`, () => {
    const k = kugel(d);
    const R = rng(31 + variante * 17);
    const nL = d >= 3 ? 13 : d === 2 ? 9 : 5;
    const dirs = [];
    for (let i = 0; i < nL; i++) {
      const y = 1 - (2 * (i + 0.5)) / nL, r = Math.sqrt(1 - y * y), a = i * 2.399963 + R() * 0.9;
      dirs.push([Math.cos(a) * r, y + (R() - 0.5) * 0.3, Math.sin(a) * r]);
    }
    const amp = d === 1 ? 0.12 : 0.22;
    const pos = new Float32Array(k.pos);
    for (let i = 0; i < pos.length; i += 3) {
      let m = -1;
      for (const q of dirs) m = Math.max(m, pos[i] * q[0] + pos[i + 1] * q[1] + pos[i + 2] * q[2]);
      const b = clamp01((m - 0.5) / 0.5);
      const r = 0.82 + amp * b * b * (3 - 2 * b) + 0.03 * n3(pos[i] * 2, pos[i + 1] * 2, pos[i + 2] * 2, variante);
      pos[i] *= r; pos[i + 1] *= r; pos[i + 2] *= r;
    }
    const nor = normalen(pos, k.idx);
    for (let i = 0; i < nor.length; i += 3) { // etwas zur Kugel hin glätten: weiches Vinyl statt Knautsch
      const l = Math.hypot(pos[i], pos[i + 1], pos[i + 2]);
      let x = nor[i] * 0.65 + (pos[i] / l) * 0.35, y = nor[i + 1] * 0.65 + (pos[i + 1] / l) * 0.35, z = nor[i + 2] * 0.65 + (pos[i + 2] / l) * 0.35;
      const m = Math.hypot(x, y, z);
      nor[i] = x / m; nor[i + 1] = y / m; nor[i + 2] = z / m;
    }
    return { pos, nor, idx: k.idx };
  });
}
/** Kantiger Felsbrocken (80 Flächen), unten abgeflacht. */
function brocken(variante = 0) {
  return merke('brocken' + variante, () => {
    const k = kugel(1);
    const pos = new Float32Array(k.pos);
    const s = variante * 3.7 + 1;
    for (let i = 0; i < pos.length; i += 3) {
      const r = 1 + 0.3 * n3(pos[i] * 1.6, pos[i + 1] * 1.6, pos[i + 2] * 1.6, s) + 0.14 * n3(pos[i] * 3.9, pos[i + 1] * 3.9, pos[i + 2] * 3.9, s * 2);
      pos[i] *= r; pos[i + 1] *= r; pos[i + 2] *= r;
      if (pos[i + 1] < -0.35) pos[i + 1] = -0.35 + (pos[i + 1] + 0.35) * 0.2;
      pos[i + 1] += 0.35;
    }
    return flach(pos, k.idx);
  });
}
/** Achtflach mit weichen Normalen: 8 Dreiecke für Blütenblätter, Perlen, Beeren. */
const okta = () => merke('okta', () => {
  const pos = [1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1, 0, 0, 0, 1, 0, 0, -1];
  const idx = [0, 2, 4, 4, 2, 1, 1, 2, 5, 5, 2, 0, 4, 3, 0, 1, 3, 4, 5, 3, 1, 0, 3, 5];
  return { pos: new Float32Array(pos), nor: new Float32Array(pos), idx };
});
const kiste = () => merke('kiste', () => ausGeo(new THREE.BoxGeometry(1, 1, 1)));
const ring = (dicke = 0.05, seg = 28) => merke(`ring${dicke}|${seg}`, () => {
  const g = new THREE.TorusGeometry(1, dicke, 5, seg);
  g.rotateX(Math.PI / 2);
  return ausGeo(g);
});

/**
 * Drehkörper aus einem Profil [[radius, y], …]. Außenflächen laufen von unten nach oben,
 * Deckflächen nach innen, Unterseiten nach außen (so zeigt die Fläche nach außen).
 * o: { lappen: [anzahl, staerke, phase], fall: Absenken der Lappenspitzen, flach: Facetten }
 */
function dreh(profil, seg = 12, o = {}) {
  const pos = [], idx = [];
  const n = profil.length;
  let rMax = 1e-6;
  for (const [r] of profil) rMax = Math.max(rMax, r);
  const [ln, la, lp] = o.lappen ?? [0, 0, 0];
  for (let i = 0; i < n; i++) {
    const [r, y] = profil[i];
    const w = r / rMax;
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * TAU;
      const c = ln ? Math.cos(ln * a + (lp ?? 0)) : 0;
      const rr = Math.max(1e-4, r * (1 + la * c * w));
      pos.push(Math.cos(a) * rr, y - (o.fall ?? 0) * w * w * (0.5 + 0.5 * c), Math.sin(a) * rr);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + ((j + 1) % seg), c = a + seg, d = b + seg;
    idx.push(a, c, b, b, c, d);
  }
  return o.flach ? flach(pos, idx) : glatt(pos, idx);
}

/**
 * Schlauch entlang einer Kurve (oder Punktliste). rad: (t, winkel) => radius oder [r0, r1].
 * Endet in einer runden Spitze. o: { ringe, spitze, flach }
 */
function rohr(pfad, rad, seg = 6, o = {}) {
  const kurve = Array.isArray(pfad) ? (pfad.length === 2 ? new THREE.LineCurve3(pfad[0], pfad[1]) : new THREE.CatmullRomCurve3(pfad)) : pfad;
  const n = o.ringe ?? 6;
  const pos = [], idx = [];
  const P = v3(), T = v3(), B = v3();
  let N = null;
  const rf = typeof rad === 'function' ? rad : (t) => rad[0] + (rad[1] - rad[0]) * t;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    kurve.getPoint(t, P);
    kurve.getTangent(t, T).normalize();
    if (!N) N = Math.abs(T.y) > 0.9 ? v3(1, 0, 0) : v3(0, 1, 0);
    N.addScaledVector(T, -N.dot(T)).normalize();
    B.crossVectors(T, N);
    for (let j = 0; j < seg; j++) {
      const a = (j / seg) * TAU;
      const r = rf(t, a), cs = Math.cos(a) * r, sn = Math.sin(a) * r;
      pos.push(P.x + N.x * cs + B.x * sn, P.y + N.y * cs + B.y * sn, P.z + N.z * cs + B.z * sn);
    }
  }
  const rE = rf(1, 0) * (o.spitze ?? 0.9);
  pos.push(P.x + T.x * rE, P.y + T.y * rE, P.z + T.z * rE);
  for (let i = 0; i < n; i++) for (let j = 0; j < seg; j++) {
    const a = i * seg + j, b = i * seg + ((j + 1) % seg), c = a + seg, d = b + seg;
    idx.push(a, b, c, b, d, c);
  }
  const base = n * seg, tip = (n + 1) * seg;
  for (let j = 0; j < seg; j++) idx.push(base + j, base + ((j + 1) % seg), tip);
  return o.flach ? flach(pos, idx) : glatt(pos, idx);
}

/** Band entlang von Punkten, beidseitig. breite: (t) => Breite. o: { ringe, seite: Vector3 } */
function band(pts, breite, o = {}) {
  const kurve = pts.length === 2 ? new THREE.LineCurve3(pts[0], pts[1]) : new THREE.CatmullRomCurve3(pts);
  const n = o.ringe ?? 3;
  const pos = [], idx = [];
  const P = v3(), T = v3(), S = v3();
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    kurve.getPoint(t, P);
    kurve.getTangent(t, T).normalize();
    if (o.seite) S.copy(o.seite); else { S.crossVectors(T, UP); if (S.lengthSq() < 1e-4) S.set(1, 0, 0); }
    S.normalize();
    const w = breite(t) / 2;
    pos.push(P.x - S.x * w, P.y - S.y * w, P.z - S.z * w, P.x + S.x * w, P.y + S.y * w, P.z + S.z * w);
  }
  const m = (n + 1) * 2;
  for (let k = 0; k < m * 3; k++) pos.push(pos[k]);
  for (let i = 0; i < n; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c, m + a, m + c, m + b, m + b, m + c, m + d);
  }
  return glatt(pos, idx);
}

/** Säule mit n Kanten (Facetten), Höhe 1, oben Radius rOben, wahlweise mit Spitze. */
function prisma(n = 6, rOben = 1, spitze = 0) {
  return merke(`prisma${n}|${rOben}|${spitze}`, () => {
    const pos = [], idx = [];
    for (let j = 0; j < n; j++) { const a = (j / n) * TAU; pos.push(Math.cos(a), 0, Math.sin(a)); }
    for (let j = 0; j < n; j++) { const a = (j / n) * TAU; pos.push(Math.cos(a) * rOben, 1, Math.sin(a) * rOben); }
    pos.push(0, 1 + spitze, 0);
    for (let j = 0; j < n; j++) {
      const a = j, b = (j + 1) % n, c = a + n, d = b + n;
      idx.push(a, c, b, b, c, d, c, 2 * n, d);
    }
    return flach(pos, idx);
  });
}
/** Runde Scheibe nach oben, wahlweise mit Kerbe (Seerosenblatt). */
function scheibe(seg = 10, kerbe = 0) {
  return merke(`scheibe${seg}|${kerbe}`, () => {
    const pos = [0, 0, 0], idx = [];
    const span = TAU - kerbe;
    for (let j = 0; j <= seg; j++) { const a = kerbe / 2 + (j / seg) * span; pos.push(Math.cos(a), 0, Math.sin(a)); }
    for (let j = 0; j < seg; j++) idx.push(0, j + 2, j + 1);
    return glatt(pos, idx);
  });
}
/** Lamellen: gefältelte Unterseite eines Pilzhuts (zeigt nach unten). */
function lamellen(n = 18) {
  return merke('lamellen' + n, () => {
    const pos = [], idx = [];
    const m = n * 2;
    for (let j = 0; j < m; j++) { const a = (j / m) * TAU; pos.push(Math.cos(a) * 0.16, 0.12 - (j % 2) * 0.03, Math.sin(a) * 0.16); }
    for (let j = 0; j < m; j++) { const a = (j / m) * TAU; pos.push(Math.cos(a), -(j % 2) * 0.09, Math.sin(a)); }
    for (let j = 0; j < m; j++) { const a = j, b = (j + 1) % m, c = a + m, d = b + m; idx.push(a, c, b, b, c, d); }
    return flach(pos, idx);
  });
}

// ------------------------------------------------------------------ Bau: setzt Teile zu EINEM Netz zusammen

const _m = new THREE.Matrix4(), _l = new THREE.Matrix4(), _n3 = new THREE.Matrix3();
const _p = v3(), _s = v3(), _v = v3(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
function trs(out, p, s, r, q) {
  if (q) _q.copy(q); else if (r) _q.setFromEuler(_e.set(r[0], r[1], r[2])); else _q.identity();
  if (typeof s === 'number') _s.set(s, s, s); else if (s) _s.set(s[0], s[1], s[2]); else _s.set(1, 1, 1);
  if (p) { if (p.isVector3) _p.copy(p); else _p.set(p[0], p[1], p[2]); } else _p.set(0, 0, 0);
  return out.compose(_p, _q, _s);
}
/** Drehung, die +y auf die Richtung d legt. */
const quatVon = (d) => new THREE.Quaternion().setFromUnitVectors(UP, _v.copy(d).normalize());

class Bau {
  constructor(seed = 1, fern = false) {
    this.R = rng(seed);
    this.fern = fern;
    this.p = []; this.n = []; this.c = []; this.w = []; this.f = []; this.i = [];
    this.nv = 0;
    this.st = [new THREE.Matrix4()];
    this.ph0 = this.R() * TAU;
    this.bob = 0;
  }
  push(p, s, r, q) { this.st.push(this.st[this.st.length - 1].clone().multiply(trs(_l, p, s, r, q))); return this; }
  pop() { this.st.pop(); return this; }
  /**
   * Hängt eine Grundform an. o: { p, s, r | q, c: Farbe | Reihe | (t, x, y, z, ny) => hex, gy: [y0, y1] Verlauf in
   * Modellhöhe, ton, himmel (Abdunkeln nach unten), licht (Aufhellen nach oben), wind, haeng, fest, phase,
   * lauf (Phase wandert mit x), bob, glow: zahl | [unten, oben], lage }
   */
  teil(pr, o = {}) {
    _m.copy(this.st[this.st.length - 1]).multiply(trs(_l, o.p, o.s, o.r, o.q));
    _n3.getNormalMatrix(_m);
    const nV = pr.pos.length / 3;
    const base = this.nv, P = this.p, N = this.n, start = P.length;
    let y0 = Infinity, y1 = -Infinity;
    for (let k = 0; k < nV; k++) {
      _v.set(pr.pos[k * 3], pr.pos[k * 3 + 1], pr.pos[k * 3 + 2]).applyMatrix4(_m);
      P.push(_v.x, _v.y, _v.z);
      if (_v.y < y0) y0 = _v.y;
      if (_v.y > y1) y1 = _v.y;
      _v.set(pr.nor[k * 3], pr.nor[k * 3 + 1], pr.nor[k * 3 + 2]).applyMatrix3(_n3).normalize();
      N.push(_v.x, _v.y, _v.z);
    }
    const top = this.st[this.st.length - 1].elements; // Verlaufsgrenzen gelten im Raum des aktuellen Stapels
    const gy = o.gy ? [o.gy[0] * top[5] + top[13], o.gy[1] * top[5] + top[13]] : [y0, y1];
    const span = Math.max(1e-5, gy[1] - gy[0]);
    const ton = o.ton ?? 1, him = o.himmel ?? 0.24, licht = o.licht ?? 0, fl = o.fleck ?? 0.05;
    const phase = o.phase ?? this.ph0 + (this.R() - 0.5) * 0.5;
    const wind = o.wind ?? 0;
    const modus = o.haeng ? 1 : o.fest ? 2 : 0;
    const g0 = Array.isArray(o.glow) ? o.glow[0] : o.glow ?? 0;
    const g1 = Array.isArray(o.glow) ? o.glow[1] : g0;
    const cf = typeof o.c === 'function' ? o.c : null;
    const lage = o.lage ?? 0, bob = o.bob ?? this.bob, h = Math.max(1e-4, y1 - y0);
    for (let k = 0; k < nV; k++) {
      const x = P[start + k * 3], y = P[start + k * 3 + 1], z = P[start + k * 3 + 2], ny = N[start + k * 3 + 1];
      const t = clamp01((y - gy[0]) / span);
      const rgb = cf ? rampe(cf(t, x, y, z, ny), 0) : rampe(o.c ?? 0xffffff, t);
      const k1 = ton * (1 - him * (0.5 - 0.5 * ny)) * (1 + licht * Math.max(0, ny)) * (1 + fl * Math.sin(x * 5.3 + y * 4.1) * Math.sin(z * 4.7 + y * 2.3));
      this.c.push(rgb[0] * k1, rgb[1] * k1, rgb[2] * k1);
      const ww = typeof wind === 'function' ? wind(x, y, z) : wind;
      this.w.push(ww, phase + (o.lauf ? x * o.lauf : 0), bob, modus, (y1 - y) / h);
      this.f.push(g0 + (g1 - g0) * t, lage);
    }
    if (pr.idx) for (let k = 0; k < pr.idx.length; k++) this.i.push(base + pr.idx[k]);
    else for (let k = 0; k < nV; k++) this.i.push(base + k);
    this.nv += nV;
    return this;
  }
  /** Fertiges Netz: position, normal, color, aWind (Gewicht, Phase, Schweben), aFx (Glühen, Lage). */
  fertig() {
    const nv = this.nv;
    let H = 0.3;
    for (let k = 1; k < this.p.length; k += 3) if (this.p[k] > H) H = this.p[k];
    const wind = new Float32Array(nv * 3);
    for (let k = 0; k < nv; k++) {
      const w = this.w[k * 5], modus = this.w[k * 5 + 3], hoch = Math.pow(clamp01(this.p[k * 3 + 1] / H), 1.3);
      wind[k * 3] = modus === 2 ? w : modus === 1 ? w * (hoch * 0.6 + this.w[k * 5 + 4] * 0.8) : w * hoch;
      wind[k * 3 + 1] = this.w[k * 5 + 1];
      wind[k * 3 + 2] = this.w[k * 5 + 2];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('aWind', new THREE.BufferAttribute(wind, 3));
    g.setAttribute('aFx', new THREE.Float32BufferAttribute(this.f, 2));
    g.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    g.userData.dreiecke = this.i.length / 3;
    g.userData.hoehe = g.boundingBox.max.y;
    return g;
  }
}

// ------------------------------------------------------------------ Bausteine für Bäume

/** Geschwungener Stamm mit Wurzelansatz und Ästen. Liefert die Astspitzen (und die Stammspitze). */
function geruest(B, o) {
  const R = B.R;
  const h = o.h, y0 = o.y0 ?? 0, r0 = o.r, neig = o.neig ?? 0.25, kurv = o.kurv ?? 0.18;
  const a = R() * TAU;
  const kx = Math.cos(a) * kurv, kz = Math.sin(a) * kurv, lx = Math.cos(a + 1.3) * neig, lz = Math.sin(a + 1.3) * neig;
  const pts = [v3(0, y0 - 0.08, 0), v3(kx * 0.6 + lx * 0.2, y0 + h * 0.3, kz * 0.6 + lz * 0.2), v3(-kx * 0.5 + lx * 0.6, y0 + h * 0.68, -kz * 0.5 + lz * 0.6), v3(lx, y0 + h, lz)];
  const kurve = new THREE.CatmullRomCurve3(pts);
  const wurz = o.wurzel ?? 0.9, nw = o.wurzeln ?? 5, wph = R() * TAU, duenn = o.duenn ?? 0.6;
  const seg = B.fern ? 6 : o.seg ?? 8;
  const gem = { c: o.c, lage: o.lage ?? LAGE.rinde, glow: o.glow, gy: [y0, y0 + h * 1.25], himmel: 0.18, phase: B.ph0 };
  const rAn = (t) => r0 * (1 - duenn * t);
  B.teil(rohr(kurve, (t, w) => rAn(t) * (1 + wurz * Math.pow(Math.max(0, 1 - t / 0.2), 2) * (0.55 + 0.45 * Math.cos(nw * w + wph))), seg, { ringe: B.fern ? 6 : 9 }), { ...gem, wind: 0.3 });
  const tips = [];
  const n = o.aeste ?? 3, a0 = R() * TAU, ab = o.astAb ?? 0.5;
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? ab + (0.84 - ab) * (i / (n - 1)) : 0.7;
    const P = kurve.getPoint(t);
    const az = a0 + (i * TAU) / n * (o.fach ?? 1) + (R() - 0.5) * 0.6;
    const len = o.astLen * 0.82 * (0.8 + 0.4 * R()), hoch = o.astHoch ?? 0.55;
    const dir = v3(Math.cos(az), 0, Math.sin(az));
    const end = P.clone().addScaledVector(dir, len).add(v3(0, len * hoch, 0));
    const mid = P.clone().addScaledVector(dir, len * 0.58).add(v3(0, len * hoch * 0.3, 0));
    const rb = rAn(t) * 0.62;
    B.teil(rohr([P, mid, end], (u) => rb * (1 - 0.62 * u), B.fern ? 5 : 6, { ringe: B.fern ? 3 : 4 }), { ...gem, wind: 0.6 });
    tips.push({ p: end, dir, r: rb * 0.38 });
    for (let k = 0; k < (o.zweige ?? 0); k++) { // kahle Zweige an der Astspitze
      const za = az + (k - 0.5) * 1.3 + (R() - 0.5) * 0.5, zl = len * (0.4 + 0.2 * R());
      const ze = end.clone().add(v3(Math.cos(za) * zl, zl * (0.5 + 0.5 * R()), Math.sin(za) * zl));
      B.teil(rohr([end, ze], [rb * 0.4, rb * 0.16], 4, { ringe: 2 }), { ...gem, wind: 0.8 });
      tips.push({ p: ze, dir: v3(Math.cos(za), 0.6, Math.sin(za)).normalize(), r: rb * 0.16, zweig: true });
    }
  }
  tips.push({ p: pts[3].clone(), dir: v3(0, 1, 0), r: rAn(1), top: true });
  return { tips, kurve, pts, rAn };
}

/** Krone aus gestaffelten Büscheln um die Astspitzen, Farbverlauf dunkel (unten) → hell (oben). */
function krone(B, tips, o) {
  const R = B.R;
  const kl = [];
  const sq = o.sq ?? 0.82;
  for (const tp of tips) {
    if (tp.zweig && !o.zweige) continue;
    const r = o.r * 0.78 * (tp.top ? o.topK ?? 1.25 : 0.82 + 0.3 * R());
    const mitte = tp.p.clone().add(v3(0, r * sq * 0.35, 0));
    kl.push({ p: mitte, r, haupt: true, top: tp.top, ph: B.ph0 + (R() - 0.5) * 0.5 });
    for (let k = 0; k < (o.sat ?? 2) + 1; k++) {
      const a = R() * TAU, e = 0.15 + R() * 0.75;
      const d = v3(Math.cos(a) * Math.cos(e), Math.sin(e) * 0.75 - 0.12, Math.sin(a) * Math.cos(e));
      kl.push({ p: mitte.clone().addScaledVector(d, r * 0.92), r: r * (0.5 + 0.24 * R()), ph: B.ph0 + (R() - 0.5) * 0.5 });
    }
  }
  let y0 = Infinity, y1 = -Infinity;
  for (const k of kl) { y0 = Math.min(y0, k.p.y - k.r * sq); y1 = Math.max(y1, k.p.y + k.r * sq); }
  const br = o.breit ?? 1.08;
  for (const k of kl) {
    const d = B.fern ? (k.top ? 2 : 1) : k.top ? 3 : k.haupt ? 2 : o.fein ? 2 : 1;
    B.teil(klump(Math.floor(R() * 4), d), {
      p: k.p, s: [k.r * br, k.r * sq, k.r * br], r: [(R() - 0.5) * 0.5, R() * TAU, (R() - 0.5) * 0.5],
      c: o.c, gy: [y0 + (y1 - y0) * 0.08, y1 - (y1 - y0) * 0.04], ton: 0.93 + 0.14 * R(), himmel: o.himmel ?? 0.34,
      wind: 1, phase: k.ph, lage: o.lage ?? LAGE.laub, glow: o.glow,
    });
    if (o.schnee) B.teil(klump(Math.floor(R() * 4), d), { p: [k.p.x, k.p.y + k.r * sq * 0.42, k.p.z], s: [k.r * br * 0.93, k.r * sq * 0.62, k.r * br * 0.93], r: [0, R() * TAU, 0], c: o.schnee, lage: LAGE.schnee, wind: 1, phase: k.ph, himmel: 0.2 });
  }
  return { kl, y0, y1, sq };
}

/** Ruft fn(punkt, richtung, büschel) für n Stellen auf der Oberseite der Krone. */
function streu(B, kr, n, fn, unten = false) {
  const R = B.R;
  for (let i = 0; i < n; i++) {
    const k = kr.kl[Math.floor(R() * kr.kl.length)];
    const a = R() * TAU, y = unten ? -(0.3 + 0.6 * R()) : 0.1 + 0.9 * R(), q = Math.sqrt(1 - y * y);
    const d = v3(Math.cos(a) * q, y, Math.sin(a) * q);
    fn(v3(k.p.x + d.x * k.r * 0.98, k.p.y + d.y * k.r * kr.sq * 0.95, k.p.z + d.z * k.r * 0.98), d, k);
  }
}

/** Hängendes Licht an dünner Schnur. */
function haengeLicht(B, p, len, farbe, o = {}) {
  const w = o.wind ?? 1, ph = o.phase ?? B.ph0, k = o.k ?? 1;
  B.teil(rohr([p, v3(p.x, p.y - len, p.z)], [0.01 * k, 0.01 * k], 3, { ringe: 1 }), { c: 0x2a2030, wind: w, phase: ph });
  B.teil(kugel(1), { p: [p.x, p.y - len - 0.08 * k, p.z], s: [0.075 * k, 0.1 * k, 0.075 * k], c: farbe, glow: o.glow ?? 2.3, wind: w, phase: ph, himmel: 0 });
  B.teil(dreh([[0.07, 0], [0.05, 0.05], [0, 0.07]], 6), { p: [p.x, p.y - len + 0.005, p.z], s: k, c: 0x3a3350, wind: w, phase: ph });
}
/** Moosfahne / Liane: schmales Band, das von p herabhängt und im Wind weht. */
function fahneHaeng(B, p, len, c, o = {}) {
  const R = B.R, a = R() * TAU, dx = Math.cos(a) * 0.07, dz = Math.sin(a) * 0.07, br = o.breite ?? 0.12;
  const pts = [p.clone(), v3(p.x + dx, p.y - len * 0.5, p.z + dz), v3(p.x + dx * 0.4, p.y - len, p.z + dz * 0.4)];
  B.teil(band(pts, (t) => br * (1 - t * 0.78) * (0.82 + 0.18 * Math.sin(t * 11)), { ringe: 3, seite: v3(Math.cos(a + 1.57), 0, Math.sin(a + 1.57)) }),
    { c, lage: o.lage ?? LAGE.moos, wind: 1.3, haeng: true, phase: o.phase ?? B.ph0, himmel: 0, glow: o.glow });
}

const HUT = {
  kuppel: [[0.9, -0.06], [1.0, 0.0], [1.0, 0.1], [0.92, 0.26], [0.74, 0.43], [0.48, 0.56], [0.2, 0.63], [0, 0.65]],
  flach: [[0.95, -0.04], [1.0, 0.0], [0.97, 0.07], [0.8, 0.17], [0.5, 0.25], [0.2, 0.29], [0, 0.3]],
  glocke: [[0.94, -0.12], [1.0, -0.02], [0.96, 0.24], [0.8, 0.6], [0.52, 0.92], [0.22, 1.1], [0, 1.15]],
  spitz: [[0.94, -0.06], [1.0, 0.0], [0.86, 0.14], [0.5, 0.42], [0.24, 0.86], [0.09, 1.25], [0, 1.4]],
};
/** Pilzhut an der Stelle p (Drehung q): Kappe mit Farbverlauf, Lamellen, Tupfen, Leuchtperlen am Rand. */
function hut(B, F, o) {
  const R = B.R, r = o.r, hh = o.hh ?? 1, prof = HUT[o.form ?? 'kuppel'];
  const seg = B.fern ? 10 : o.seg ?? 16;
  const farbe = o.hut ?? F.hut?.[0] ?? [F.schatten, F.akzent, 0xfff0e0];
  const ph = B.ph0, w = o.wind ?? 0.5;
  B.push(o.p, 1, null, o.q);
  B.teil(dreh(prof, seg, { lappen: [5, 0.035, R() * 6] }), { s: [r, r * hh, r], c: farbe, lage: LAGE.pilz, wind: w, phase: ph, himmel: 0.3 });
  B.teil(lamellen(B.fern || o.klein ? 9 : 18), { p: [0, -0.02 * r, 0], s: [r * 0.95, r, r * 0.95], c: F.lamelle ?? [0xe8dcc8, 0xfff6e0], glow: o.glut ?? 0.55, wind: w, phase: ph, himmel: 0 });
  const nT = B.fern ? Math.ceil((o.tupfen ?? 0) / 2) : o.tupfen ?? 0;
  for (let i = 0; i < nT; i++) {
    const s = 0.12 + 0.76 * ((i + R()) / nT), a = R() * TAU;
    const f = (1 - s) * (prof.length - 2) + 1, i0 = Math.min(prof.length - 2, Math.floor(f)), u = f - i0;
    const pr = prof[i0][0] + (prof[i0 + 1][0] - prof[i0][0]) * u, py = prof[i0][1] + (prof[i0 + 1][1] - prof[i0][1]) * u;
    const dr = prof[i0 + 1][0] - prof[i0][0], dy = (prof[i0 + 1][1] - prof[i0][1]) * hh;
    const nl = Math.hypot(dy, dr) || 1;
    const nor = v3((Math.cos(a) * dy) / nl, -dr / nl, (Math.sin(a) * dy) / nl);
    const sz = r * (0.08 + 0.09 * R()) * (0.6 + 0.6 * s);
    B.teil(dreh([[1, 0], [0.72, 0.42], [0, 0.6]], o.klein ? 6 : 10), { p: [Math.cos(a) * pr * r, py * r * hh - 0.01, Math.sin(a) * pr * r], q: quatVon(nor), s: [sz, sz * 0.35, sz], c: F.tupfen ?? 0xfff6e0, glow: 0.18, lage: LAGE.pilz, wind: w, phase: ph, himmel: 0 });
  }
  for (let i = 0; i < (o.perlen ?? 0); i++) {
    const a = (i / o.perlen) * TAU + 0.2;
    B.teil(okta(), { p: [Math.cos(a) * r * 0.99, -0.04 * r, Math.sin(a) * r * 0.99], s: r * 0.045 + 0.012, c: F.glut, glow: 2.2, wind: w, phase: ph, himmel: 0 });
  }
  B.pop();
}
/** Ganzer Pilz: geschwungener Stiel mit Knolle, Manschette und Hut. */
function pilz(B, F, o) {
  const R = B.R;
  const [x, y, z] = o.p ?? [0, 0, 0];
  const h = o.h, r = o.r, rs = o.rs ?? r * 0.2;
  const nx = o.neig?.[0] ?? (R() - 0.5) * 0.35 * h, nz = o.neig?.[1] ?? (R() - 0.5) * 0.35 * h;
  const top = v3(x + nx, y + h, z + nz);
  const kurve = new THREE.CatmullRomCurve3([v3(x, y - 0.05, z), v3(x + nx * 0.15, y + h * 0.4, z + nz * 0.15), v3(x + nx * 0.7, y + h * 0.8, z + nz * 0.7), top]);
  const rad = (t) => rs * (0.82 + 0.8 * Math.pow(1 - t, 2.2) + 0.25 * t * t * t);
  B.teil(rohr(kurve, rad, B.fern || o.klein ? 6 : 9, { ringe: B.fern || o.klein ? 4 : 6 }), { c: o.stiel ?? F.stiel ?? [0xbfb0a0, 0xfff6e0], lage: LAGE.pilz, wind: 0.35, phase: B.ph0, himmel: 0.15 });
  if (!B.fern && o.kragen !== false) {
    const P = kurve.getPoint(0.66), rk = rad(0.66);
    B.teil(dreh([[2.3, -1.0], [2.0, -0.5], [1.0, 0.1]], 10, { lappen: [6, 0.08, 0] }), { p: P, s: rk, c: F.lamelle ?? 0xfff6e0, lage: LAGE.pilz, wind: 0.35, phase: B.ph0, himmel: 0.1 });
  }
  const q = new THREE.Quaternion().slerp(quatVon(kurve.getTangent(1)), 0.7);
  hut(B, F, { ...o, p: top, q });
  return { top, rad, kurve };
}

/** Ein Nadelbaum-Kranz: hängender Rock mit gelappten Spitzen, wahlweise mit Schneehaube. */
const KRANZ = [[0.18, 0.02], [0.7, -0.1], [1.0, -0.2], [1.03, -0.13], [0.8, 0.1], [0.45, 0.42], [0.15, 0.72], [0, 0.8]];
const KRANZ_SCHNEE = [[0.8, -0.02], [0.86, 0.03], [0.68, 0.2], [0.4, 0.47], [0.14, 0.75], [0, 0.84]];
function kranz(B, o) {
  const seg = B.fern ? 10 : 14, ph = o.ph ?? 0;
  B.teil(dreh(KRANZ, seg, { lappen: [o.lappen, 0.17, ph], fall: 0.16 }), { p: [o.x ?? 0, o.y, o.z ?? 0], s: [o.r, o.h, o.r], c: o.c, ton: o.ton, lage: LAGE.laub, wind: 0.8, phase: B.ph0, himmel: 0.42 });
  if (o.schnee) B.teil(dreh(KRANZ_SCHNEE, seg, { lappen: [o.lappen, 0.22, ph], fall: 0.1 }), { p: [o.x ?? 0, o.y + 0.03 * o.h, o.z ?? 0], s: [o.r * (o.schneeK ?? 1), o.h, o.r * (o.schneeK ?? 1)], c: o.schnee, lage: LAGE.schnee, wind: 0.8, phase: B.ph0, himmel: 0.22 });
}

// ------------------------------------------------------------------ Baupläne: Bäume

const PLAN = {};
/** meta: { art: 'baum' | 'pracht' | 'pflanze' | 'fels' | 'deko', schatten, varianten } */
function plan(name, meta, fn) { PLAN[name] = { name, schatten: true, varianten: 2, ...meta, fn }; }

// --- Brutwiese
plan('laubbaum', { art: 'baum', varianten: 3 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const g = geruest(B, { h: p ? 3.0 : 1.6 + R() * 0.5, r: p ? 0.5 : 0.2, neig: p ? 0.5 : 0.3, kurv: p ? 0.35 : 0.2, aeste: p ? 5 : 3, astLen: p ? 1.6 : 0.78, astHoch: 0.5, wurzel: p ? 1.6 : 0.9, wurzeln: p ? 7 : 5, c: F.stamm, seg: p ? 12 : 8 });
  const kr = krone(B, g.tips, { r: p ? 1.08 : 0.66, c: o.variante % 2 ? F.laub2 : F.laub, sat: p ? 3 : 2, fein: p });
  if (B.fern) return;
  if (p || o.variante === 2) streu(B, kr, p ? 18 : 9, (pt, d, k) => B.teil(kugel(1), { p: pt, s: p ? 0.1 : 0.075, c: F.frucht, lage: LAGE.pilz, wind: 1, phase: k.ph, himmel: 0.1 }));
  if (p) {
    streu(B, kr, 7, (pt, d, k) => haengeLicht(B, pt, 0.35 + R() * 0.5, F.glut, { phase: k.ph, k: 1.3 }), true);
    for (let i = 0; i < 4; i++) { const a = i * 1.7 + 0.4; pilz(B, F, { p: [Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], h: 0.2 + R() * 0.15, r: 0.13 + R() * 0.06, hut: [0xb8342a, 0xff5c4a, 0xff9a7a], tupfen: 3, kragen: false }); }
    for (let i = 0; i < 6; i++) fahneHaeng(B, g.tips[i % g.tips.length].p.clone().add(v3((R() - 0.5) * 0.8, -0.2, (R() - 0.5) * 0.8)), 0.7 + R() * 0.6, F.weide, { lage: LAGE.laub });
  }
});
plan('bluetenbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const g = geruest(B, { h: p ? 2.5 : 1.35 + R() * 0.4, r: p ? 0.4 : 0.17, neig: p ? 0.7 : 0.45, kurv: p ? 0.5 : 0.3, aeste: p ? 6 : 4, astLen: p ? 1.7 : 0.95, astHoch: 0.38, astAb: 0.42, wurzel: p ? 1.3 : 0.8, c: [0x3e2a3c, 0x6e4850, 0x9a6c5c], seg: p ? 10 : 8 });
  const kr = krone(B, g.tips, { r: p ? 0.95 : 0.56, c: o.variante % 2 ? [0x93408a, 0xcc6ab4, 0xf29ed6, 0xffd0ec] : F.bluete, sat: p ? 3 : 1, sq: 0.7, breit: 1.18, fein: p, lage: LAGE.laub });
  if (B.fern) return;
  streu(B, kr, p ? 60 : 26, (pt, d, k) => B.teil(okta(), { p: pt, s: (p ? 0.085 : 0.06) * (0.7 + 0.6 * R()), r: [R() * 3, R() * 3, 0], c: R() < 0.7 ? 0xfff4fa : 0xffe08a, glow: 0.25, wind: 1, phase: k.ph, himmel: 0 }));
  streu(B, kr, p ? 10 : 5, (pt, d, k) => B.teil(klump(1, 1), { p: pt, s: p ? 0.24 : 0.17, c: F.laub, lage: LAGE.laub, wind: 1, phase: k.ph }));
  if (p) streu(B, kr, 8, (pt, d, k) => haengeLicht(B, pt, 0.3 + R() * 0.5, 0xffc4e4, { phase: k.ph, k: 1.2 }), true);
});
plan('trauerweide', { art: 'baum', varianten: 2 }, (B, F) => {
  const R = B.R;
  const g = geruest(B, { h: 1.5 + R() * 0.3, r: 0.25, neig: 0.4, kurv: 0.3, aeste: 4, astLen: 0.85, astHoch: 0.55, wurzel: 1.1, c: F.stamm });
  const kr = krone(B, g.tips, { r: 0.6, c: F.weide, sat: 1, sq: 0.7, breit: 1.15 });
  const top = g.pts[3], n = B.fern ? 9 : 15;
  for (let i = 0; i < n; i++) { // Vorhang aus hängenden Strähnen
    const a = (i / n) * TAU + R() * 0.3, rr = 0.75 + R() * 0.75, len = 1.1 + R() * 0.9;
    const s = v3(top.x + Math.cos(a) * rr * 0.6, kr.y1 - 0.35 - R() * 0.3, top.z + Math.sin(a) * rr * 0.6);
    const pts = [s, v3(top.x + Math.cos(a) * rr * 1.15, s.y - len * 0.25, top.z + Math.sin(a) * rr * 1.15), v3(top.x + Math.cos(a) * rr * 1.25, Math.max(0.25, s.y - len), top.z + Math.sin(a) * rr * 1.25)];
    B.teil(rohr(pts, (t) => 0.06 * (1 - 0.55 * t) * (1 + 0.45 * Math.sin(t * 17 + i)), 4, { ringe: B.fern ? 4 : 5 }), { c: [F.weide[3], F.weide[2], F.weide[1]], lage: LAGE.laub, wind: 1.25, haeng: true, phase: B.ph0 + (R() - 0.5) * 0.8, himmel: 0.1 });
  }
});
const birkenRinde = (hell, dunkel) => (t, x, y, z) => (Math.sin(y * 9 + Math.sin(x * 14 + z * 9) * 1.4) > 0.86 ? dunkel : t < 0.06 ? dunkel : hell);
plan('birke', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R;
  const g = geruest(B, { h: 2.3 + R() * 0.5, r: 0.115, neig: 0.25, kurv: 0.14, aeste: 3, astLen: 0.5, astHoch: 0.9, astAb: 0.6, wurzel: 0.5, duenn: 0.5, c: birkenRinde(F.birke?.[1] ?? 0xfaf4ea, 0x3a3044), lage: LAGE.glatt });
  const kr = krone(B, g.tips, { r: 0.44, c: o.variante % 2 ? F.laub : F.laub2, sat: 2, sq: 0.95, topK: 1.05 });
  if (!B.fern) streu(B, kr, 5, (pt, d, k) => fahneHaeng(B, pt, 0.3 + R() * 0.25, [F.laub2[3], F.laub2[2]], { lage: LAGE.laub, phase: k.ph, breite: 0.09 }), true);
});

// --- Pilzwald
plan('riesenpilz', { art: 'baum', varianten: 4 }, (B, F, o) => {
  const R = B.R, p = o.pracht, v = o.variante;
  const farbe = F.hut[v % F.hut.length];
  const h = p ? 3.1 : 1.45 + R() * 0.6, r = p ? 2.0 : 0.85 + R() * 0.25, rs = p ? 0.56 : r * 0.2;
  const m = pilz(B, F, { h, r, rs, form: 'kuppel', hh: p ? 0.95 : 1, hut: farbe, tupfen: p ? 16 : 8, perlen: p ? 16 : 8, neig: p ? [0.25, 0.15] : undefined, seg: p ? 20 : 16 });
  pilz(B, F, { p: [r * 0.72, 0, 0.25], h: h * 0.34, r: r * 0.34, hut: farbe, tupfen: 3, kragen: false });
  if (!B.fern) pilz(B, F, { p: [-r * 0.45, 0, r * 0.55], h: h * 0.2, r: r * 0.22, hut: F.hut[(v + 1) % F.hut.length], tupfen: 2, kragen: false });
  if (p) { // Pilzhaus: Tür, runde Fenster, Laternen unter dem Hutrand
    const z0 = rs * 1.42;
    B.teil(dreh([[0, 0], [1, 0], [1, 0.7], [0.75, 1.15], [0, 1.3]], 8), { p: [0, 0, z0], s: [0.26, 0.5, 0.1], c: F.holz, lage: LAGE.holz });
    B.teil(okta(), { p: [0.13, 0.3, z0 + 0.1], s: 0.035, c: 0xffcf3a, glow: 1.2 });
    for (const [x, y, s] of [[-0.3, 1.25, 0.15], [0.26, 1.7, 0.12], [-0.08, 2.1, 0.1]]) {
      const zz = m.rad(y / h) * 0.96;
      B.teil(ring(0.16, 12), { p: [x, y, zz], r: [Math.PI / 2, 0, 0], s: s * 1.15, c: F.holz, lage: LAGE.holz });
      B.teil(kugel(1), { p: [x, y, zz - 0.02], s: [s, s, s * 0.45], c: 0xffd27a, glow: 2.4, himmel: 0 });
    }
    for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3; haengeLicht(B, v3(m.top.x + Math.cos(a) * r * 0.86, m.top.y - 0.05, m.top.z + Math.sin(a) * r * 0.86), 0.35 + (i % 3) * 0.2, F.hut[i % 4][2], { wind: 0.6, k: 1.4 }); }
    for (let i = 0; i < 3; i++) { const a = 2.2 + i * 1.3; pilz(B, F, { p: [Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2], h: 0.5 + i * 0.25, r: 0.3 + i * 0.08, hut: F.hut[(i + 1) % 4], tupfen: 4, form: i % 2 ? 'glocke' : 'kuppel', kragen: false }); }
  }
});
plan('glockenpilz', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, farbe = F.hut[(o.variante + 2) % F.hut.length];
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + R(), h = 2.2 - i * 0.55 + R() * 0.2, r = 0.44 - i * 0.05;
    pilz(B, F, { p: [Math.cos(a) * 0.22 * i, 0, Math.sin(a) * 0.22 * i], h, r, rs: 0.075, form: 'glocke', hh: 1.05, hut: farbe, tupfen: 4, perlen: B.fern ? 0 : 6, neig: [Math.cos(a) * 0.3 * (i + 1), Math.sin(a) * 0.3 * (i + 1)], kragen: i === 0 });
  }
});
plan('schirmpilz', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, farbe = F.hut[(o.variante * 2 + 3) % F.hut.length];
  pilz(B, F, { h: 2.2 + R() * 0.3, r: 1.15, rs: 0.14, form: 'flach', hh: 1.1, hut: farbe, tupfen: 9, perlen: 10 });
  for (let i = 0; i < 2; i++) { const a = R() * TAU + i * 2.6; pilz(B, F, { h: 1.0 + i * 0.45, r: 0.6 - i * 0.1, rs: 0.085, form: 'flach', hh: 1.1, hut: farbe, tupfen: 4, neig: [Math.cos(a) * 0.7, Math.sin(a) * 0.7], kragen: false }); }
});
plan('pilzbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const g = geruest(B, { h: p ? 3.0 : 1.7 + R() * 0.4, r: p ? 0.42 : 0.2, neig: 0.35, kurv: p ? 0.45 : 0.3, aeste: p ? 6 : 4, astLen: p ? 1.5 : 0.8, astHoch: 0.6, wurzel: 1.2, c: F.stamm, lage: LAGE.pilz, seg: p ? 10 : 8 });
  g.tips.forEach((tp, i) => {
    const r = (p ? 0.85 : 0.5) * (tp.top ? 1.35 : 0.8 + 0.3 * R());
    const q = new THREE.Quaternion().slerp(quatVon(tp.dir.clone().add(v3(0, 1.4, 0))), 0.6);
    hut(B, F, { p: tp.p, q, r, form: i % 3 === 1 ? 'flach' : 'kuppel', hut: F.hut[(o.variante + i) % F.hut.length], tupfen: tp.top ? 7 : 4, perlen: tp.top || p ? 8 : 0, glut: 0.8 });
    if (!B.fern) for (let k = 0; k < (p ? 3 : 1); k++) { // Leuchtfäden
      const a = R() * TAU, s = v3(tp.p.x + Math.cos(a) * r * 0.6, tp.p.y - 0.02, tp.p.z + Math.sin(a) * r * 0.6), len = 0.4 + R() * (p ? 0.9 : 0.5);
      B.teil(rohr([s, v3(s.x, s.y - len, s.z)], [0.012, 0.008], 3, { ringe: 2 }), { c: F.glut, glow: 0.8, wind: 1.2, haeng: true });
      B.teil(okta(), { p: [s.x, s.y - len, s.z], s: 0.045, c: F.glut, glow: 2.4, wind: 1.2, fest: true });
    }
  });
});

// --- Sumpf
plan('mangrove', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht, k = p ? 1.75 : 1;
  const nW = p ? 10 : B.fern ? 5 : 7, hJ = 0.9 * k;
  for (let i = 0; i < nW; i++) { // Stelzwurzeln
    const a = (i / nW) * TAU + R() * 0.4, rr = (0.7 + R() * 0.45) * k;
    const pts = [v3(Math.cos(a) * rr, -0.06, Math.sin(a) * rr), v3(Math.cos(a) * rr * 0.78, hJ * 0.5, Math.sin(a) * rr * 0.78), v3(Math.cos(a) * 0.1, hJ * 1.08, Math.sin(a) * 0.1)];
    B.teil(rohr(pts, [0.05 * k, 0.1 * k], B.fern ? 4 : p ? 6 : 5, { ringe: p ? 5 : 4 }), { c: F.stamm, gy: [0, hJ * 1.4], lage: LAGE.rinde, wind: 0.2, phase: B.ph0 });
  }
  const g = geruest(B, { y0: hJ * 0.85, h: 1.25 * k, r: 0.17 * k, neig: 0.35 * k, kurv: 0.28 * k, aeste: p ? 6 : 4, astLen: 1.0 * k, astHoch: 0.28, astAb: 0.35, wurzel: 0, c: F.stamm, seg: p ? 10 : 8 });
  const kr = krone(B, g.tips, { r: 0.6 * k, c: o.variante % 2 ? F.laub2 : F.laub, sat: p ? 3 : 1, sq: 0.55, breit: 1.35, fein: p });
  const nF = B.fern ? 4 : p ? 18 : 8;
  streu(B, kr, nF, (pt, d, kl) => fahneHaeng(B, pt, (0.45 + R() * 0.6) * k, F.moos, { phase: kl.ph, breite: 0.13 * k }), true);
  if (!B.fern) streu(B, kr, p ? 11 : 3, (pt, d, kl) => haengeLicht(B, pt, (0.25 + R() * 0.5) * k, F.glut, { phase: kl.ph, glow: 2.0, k: p ? 1.4 : 1 }), true);
});
plan('knorrbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht, k = p ? 1.8 : 1;
  const g = geruest(B, { h: 1.45 * k, r: 0.3 * k, neig: 0.5 * k, kurv: 0.42 * k, aeste: p ? 5 : 4, astLen: 0.95 * k, astHoch: 0.7, astAb: 0.45, wurzel: 1.5, wurzeln: 6, zweige: 2, c: F.stamm, duenn: 0.5, seg: p ? 12 : 8 });
  for (let i = 0; i < 3; i++) { const t = 0.2 + i * 0.22, P = g.kurve.getPoint(t), a = R() * TAU, rr = g.rAn(t) * 0.85; B.teil(kugel(1), { p: [P.x + Math.cos(a) * rr, P.y, P.z + Math.sin(a) * rr], s: g.rAn(t) * 0.5, c: F.stamm, gy: [0, 1.8 * k], lage: LAGE.rinde, himmel: 0.2 }); }
  const kr = krone(B, g.tips.filter((t, i) => t.top || (!t.zweig && i % 2 === 0)), { r: 0.42 * k, c: o.variante % 2 ? F.laub : F.laub2, sat: 1, sq: 0.6, breit: 1.2 });
  const nF = B.fern ? 4 : p ? 16 : 8;
  for (let i = 0; i < nF; i++) { const tp = g.tips[i % g.tips.length]; fahneHaeng(B, tp.p.clone().add(v3((R() - 0.5) * 0.3, -0.05, (R() - 0.5) * 0.3)), (0.4 + R() * 0.6) * k, F.moos, { breite: 0.12 * k }); }
  if (p) { // Astloch mit Irrlicht
    const P = g.kurve.getPoint(0.36), rr = g.rAn(0.36);
    B.teil(kugel(1), { p: [P.x, P.y, P.z + rr * 0.8], s: [rr * 0.6, rr * 0.9, rr * 0.4], c: 0x0c0a10, himmel: 0 });
    B.teil(kugel(1), { p: [P.x, P.y - 0.05, P.z + rr * 0.95], s: rr * 0.3, c: F.glut, glow: 2.6, himmel: 0 });
    streu(B, kr, 8, (pt, d, kl) => haengeLicht(B, pt, 0.4 + R() * 0.7, F.glut, { phase: kl.ph, k: 1.4 }), true);
  }
});
plan('zypresse', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, h = 2.3 + R() * 0.5;
  geruest(B, { h, r: 0.17, neig: 0.12, kurv: 0.06, aeste: 0, wurzel: 2.6, wurzeln: 8, c: F.stamm, duenn: 0.7 });
  const n = B.fern ? 3 : 4;
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), r = 0.82 * (1 - 0.6 * f), y = h * (0.42 + 0.5 * f);
    B.teil(dreh([[0.2, -0.05], [0.85, -0.25], [1.0, -0.12], [0.92, 0.22], [0.58, 0.62], [0.2, 0.86], [0, 0.92]], B.fern ? 9 : 12, { lappen: [6 - i, 0.11, i * 0.8], fall: 0.14 }),
      { p: [(R() - 0.5) * 0.08, y, (R() - 0.5) * 0.08], s: [r, r * 0.8 + 0.2, r], c: o.variante % 2 ? F.laub2 : F.laub, ton: 0.85 + 0.2 * f, lage: LAGE.laub, wind: 0.8, phase: B.ph0, himmel: 0.4 });
    if (i < 2 && !B.fern) for (let k = 0; k < 4; k++) { const a = R() * TAU; fahneHaeng(B, v3(Math.cos(a) * r * 0.9, y - 0.12, Math.sin(a) * r * 0.9), 0.35 + R() * 0.4, F.moos); }
  }
});

// --- Vulkan
plan('kohlebaum', { art: 'baum', varianten: 2 }, (B, F) => {
  const R = B.R;
  const g = geruest(B, { h: 1.5 + R() * 0.4, r: 0.2, neig: 0.4, kurv: 0.38, aeste: 4, astLen: 0.85, astHoch: 0.85, astAb: 0.4, wurzel: 1.1, zweige: B.fern ? 1 : 2, c: F.stamm, lage: LAGE.kruste, glow: 1.3 });
  for (const tp of g.tips) B.teil(okta(), { p: tp.p, s: 0.05 + R() * 0.03, c: F.glut, glow: 2.6, wind: 0.8, himmel: 0 });
  B.teil(kugel(1), { p: [0, 0.02, 0], s: [0.5, 0.05, 0.5], c: F.glut, glow: 1.2, himmel: 0 });
});
plan('glutahorn', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const g = geruest(B, { h: p ? 3.0 : 1.6 + R() * 0.5, r: p ? 0.46 : 0.2, neig: p ? 0.45 : 0.3, kurv: p ? 0.4 : 0.25, aeste: p ? 5 : 3, astLen: p ? 1.5 : 0.75, astHoch: 0.7, wurzel: p ? 1.5 : 1.0, c: F.stamm, lage: LAGE.kruste, glow: p ? 1.6 : 1.0, seg: p ? 12 : 8 });
  const kr = krone(B, g.tips, { r: p ? 1.0 : 0.62, c: o.variante % 2 ? F.laub2 : F.laub, sat: p ? 3 : 2, sq: 0.98, topK: 1.3, glow: [0, 0.42], fein: p });
  if (B.fern) return;
  streu(B, kr, p ? 26 : 10, (pt, d, k) => B.teil(okta(), { p: pt, s: 0.04 + R() * 0.03, c: 0xffd24a, glow: 2.4, wind: 1, phase: k.ph, himmel: 0 }));
  if (p) {
    B.teil(kugel(1), { p: [0, 0.03, 0], s: [1.3, 0.06, 1.3], c: F.glut, glow: 1.4, himmel: 0 });
    streu(B, kr, 8, (pt, d, k) => haengeLicht(B, pt, 0.35 + R() * 0.6, 0xffb03a, { phase: k.ph, glow: 2.6, k: 1.4 }), true);
  }
});
plan('basalt', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const rc = p ? 0.37 : 0.24, hm = p ? 3.7 : 1.9;
  const zellen = [[0, 0, 0]];
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; zellen.push([Math.cos(a) * rc * 1.74, Math.sin(a) * rc * 1.74, 1]); }
  for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; zellen.push([Math.cos(a) * rc * 3.48, Math.sin(a) * rc * 3.48, 2], [Math.cos(a + TAU / 12) * rc * 3.02, Math.sin(a + TAU / 12) * rc * 3.02, 2]); }
  const n = p ? 19 : B.fern ? 6 : 7 + Math.floor(R() * 4);
  const ph = R() * TAU;
  zellen.slice(0, n).forEach(([x, z, ringNr], i) => {
    if (p && i === 0) { B.teil(kugel(2), { p: [0, 0.5, 0], s: [rc * 1.1, 0.6, rc * 1.1], c: [0xff4a1a, 0xffd24a], glow: 2.6, himmel: 0 }); return; }
    const sp = 0.5 + 0.5 * Math.cos(Math.atan2(z, x) * (p ? 2 : 1) + ph);
    const h = hm * (ringNr === 0 ? 1 : ringNr === 1 ? 0.55 + 0.4 * sp : 0.2 + 0.4 * sp) * (0.85 + 0.3 * R());
    B.teil(prisma(6, 1), { p: [x, -0.05, z], s: [rc * 0.99, h, rc * 0.99], r: [(R() - 0.5) * 0.05, 0.52, (R() - 0.5) * 0.05], c: F.fels, gy: [0, hm], lage: LAGE.kruste, glow: 1.2, licht: 0.5, himmel: 0.1 });
  });
  for (let i = 0; i < (p ? 6 : 3); i++) { const a = R() * TAU, rr = rc * (2 + R() * 2.4); B.teil(kugel(1), { p: [Math.cos(a) * rr, 0.02, Math.sin(a) * rr], s: [0.2 + R() * 0.2, 0.04, 0.2 + R() * 0.2], c: F.glut, glow: 1.8, himmel: 0 }); }
});

// --- Eiswüste
plan('tanne', { art: 'baum', varianten: 3 }, (B, F, o) => {
  const R = B.R, p = o.pracht, v = o.variante;
  const H = p ? 4.8 : v === 2 ? 2.9 + R() * 0.4 : 2.2 + R() * 0.5, r0 = p ? 1.55 : v === 2 ? 0.62 : 0.84;
  const n = p ? 7 : B.fern ? 3 : v === 2 ? 5 : 4;
  const lx = (R() - 0.5) * 0.25, lz = (R() - 0.5) * 0.25;
  B.teil(rohr([v3(0, -0.05, 0), v3(lx * 0.3, H * 0.3, lz * 0.3), v3(lx, H * 0.62, lz)], (t, w) => 0.1 * (H / 2.4) * (1 - 0.5 * t) * (1 + 0.8 * Math.pow(Math.max(0, 1 - t / 0.25), 2) * (0.6 + 0.4 * Math.cos(5 * w))), 7, { ringe: 4 }), { c: F.stamm, lage: LAGE.rinde, wind: 0.3, phase: B.ph0 });
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1), r = r0 * (1 - 0.74 * f), hh = r * 0.9 + 0.18 * (H / 2.4), y = H * (0.17 + 0.6 * Math.pow(f, 0.92));
    kranz(B, { x: lx * (0.3 + 0.7 * f), z: lz * (0.3 + 0.7 * f), y, r, h: hh, lappen: Math.max(5, 8 - Math.round(f * 3)), ph: i * 0.9, c: F.laub, ton: 0.8 + 0.3 * f, schnee: F.schnee, schneeK: v === 1 ? 1.1 : 0.97 });
  }
  if (p) { // Lichterkette, Stern, Eiszapfen
    for (let i = 0; i < 30; i++) {
      const f = i / 29, a = f * TAU * 4.2, rr = r0 * (1 - 0.72 * f) * 0.98 + 0.03, y = H * (0.13 + 0.62 * f);
      B.teil(okta(), { p: [lx * f + Math.cos(a) * rr, y, lz * f + Math.sin(a) * rr], s: 0.065, c: [0xffcf3a, 0xff5c8a, 0x4fe6ff, 0xfff6e0][i % 4], glow: 2.6, wind: 0.8, phase: B.ph0, himmel: 0 });
    }
    B.teil(okta(), { p: [lx, H + 0.2, lz], s: [0.2, 0.34, 0.2], c: 0xffe08a, glow: 2.8, wind: 0.8, phase: B.ph0, himmel: 0 });
    B.teil(okta(), { p: [lx, H + 0.2, lz], s: [0.34, 0.12, 0.12], c: 0xffe08a, glow: 2.8, wind: 0.8, phase: B.ph0, himmel: 0 });
  } else B.teil(kugel(1), { p: [lx, H * 0.985, lz], s: 0.09, c: 0xffffff, lage: LAGE.schnee, wind: 0.8, phase: B.ph0 });
});
plan('kristallbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht, k = p ? 1.9 : 1;
  const H = 2.5 * k, gem = { c: F.eis, gy: [0, H], lage: LAGE.kristall, licht: 0.3, himmel: 0.12 };
  let P = v3(0, -0.05, 0);
  const tips = [];
  for (let i = 0; i < 3; i++) {
    const d = v3((R() - 0.5) * 0.45, 1, (R() - 0.5) * 0.45).normalize(), len = (0.72 - i * 0.1) * k, r = (0.21 - i * 0.05) * k;
    B.teil(prisma(6, 0.74), { ...gem, p: P, q: quatVon(d), s: [r, len * 1.1, r], glow: [0.15, 0.5], wind: 0.15, phase: B.ph0 });
    const Q = P.clone().addScaledVector(d, len);
    for (let b = 0; b < (i === 0 ? 0 : p ? 3 : 2); b++) {
      const az = R() * TAU, bd = v3(Math.cos(az), 0.75, Math.sin(az)).normalize(), bl = (0.5 + R() * 0.35) * k, s = Q.clone().addScaledVector(d, -len * (0.2 + 0.4 * R()));
      B.teil(prisma(6, 0.6), { ...gem, p: s, q: quatVon(bd), s: [r * 0.5, bl, r * 0.5], glow: [0.2, 0.6], wind: 0.3, phase: B.ph0 });
      tips.push({ p: s.clone().addScaledVector(bd, bl * 0.9), d: bd });
    }
    P = Q;
  }
  tips.push({ p: P, d: v3(0, 1, 0), top: true });
  for (const tp of tips) {
    const n = Math.ceil((tp.top ? 9 : 5) * (B.fern ? 0.5 : p ? 1.4 : 1));
    for (let j = 0; j < n; j++) {
      const sd = tp.d.clone().add(v3((R() - 0.5) * 1.7, (R() - 0.3) * 0.9, (R() - 0.5) * 1.7)).normalize();
      const sl = (tp.top ? 0.34 : 0.24) * k * (0.6 + 0.9 * R()), sr = 0.075 * k * (0.7 + 0.7 * R());
      B.teil(prisma(6, 0.78, 1), { ...gem, p: tp.p, q: quatVon(sd), s: [sr, sl, sr], glow: [0.35, 1.25], wind: 0.35, phase: B.ph0 });
    }
  }
  if (p) for (let i = 0; i < 9; i++) { // schwebende Splitter
    const a = (i / 9) * TAU, rr = 1.5 + (i % 3) * 0.35;
    B.teil(prisma(6, 0.6, 1.2), { ...gem, p: [Math.cos(a) * rr, 1.2 + (i % 4) * 0.7, Math.sin(a) * rr], r: [0.3 * Math.cos(a), a, 0.3], s: [0.07, 0.16, 0.07], glow: 1.6, bob: 0.1, phase: i * 14 });
  }
  for (let i = 0; i < (p ? 7 : 3); i++) { const a = R() * TAU, rr = (0.3 + R() * 0.35) * k; B.teil(prisma(6, 0.7, 1), { ...gem, p: [Math.cos(a) * rr, -0.02, Math.sin(a) * rr], r: [(R() - 0.5) * 0.7, 0, (R() - 0.5) * 0.7], s: [0.07 * k, 0.16 * k * (0.6 + R()), 0.07 * k], gy: [0, 0.8 * k], glow: 0.8 }); }
});
plan('frostbirke', { art: 'baum', varianten: 2 }, (B, F) => {
  const R = B.R;
  const g = geruest(B, { h: 2.0 + R() * 0.5, r: 0.13, neig: 0.3, kurv: 0.2, aeste: 4, astLen: 0.65, astHoch: 0.75, astAb: 0.5, wurzel: 0.6, duenn: 0.5, c: birkenRinde(F.birke[1], 0x4a5a9a), lage: LAGE.glatt });
  const kr = krone(B, g.tips, { r: 0.46, c: F.laub2, sat: 2, sq: 0.85, lage: LAGE.schnee });
  if (!B.fern) streu(B, kr, 10, (pt, d, k) => B.teil(okta(), { p: pt, s: 0.075, c: F.frucht, lage: LAGE.pilz, wind: 1, phase: k.ph }));
});
plan('schneekiefer', { art: 'baum', varianten: 2 }, (B, F) => {
  const R = B.R;
  const g = geruest(B, { h: 1.3 + R() * 0.4, r: 0.17, neig: 0.6, kurv: 0.35, aeste: 2, astLen: 0.8, astHoch: 0.45, astAb: 0.55, wurzel: 0.8, c: F.stamm });
  krone(B, g.tips, { r: 0.6, c: F.laub, sat: 1, sq: 0.66, breit: 1.15, schnee: F.schnee });
});

// --- Himmelsinseln
plan('goldbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  const g = geruest(B, { h: p ? 3.2 : 1.8 + R() * 0.5, r: p ? 0.42 : 0.17, neig: p ? 0.5 : 0.35, kurv: p ? 0.45 : 0.3, aeste: p ? 6 : 3, astLen: p ? 1.6 : 0.8, astHoch: 0.55, wurzel: p ? 1.4 : 0.8, c: F.stamm, lage: LAGE.glatt, seg: p ? 12 : 8 });
  const kr = krone(B, g.tips, { r: p ? 1.0 : 0.62, c: F.laub, sat: p ? 3 : 2, glow: [0, 0.3], fein: p });
  if (B.fern) return;
  streu(B, kr, p ? 20 : 8, (pt, d, k) => B.teil(p ? kugel(1) : okta(), { p: pt, s: p ? 0.1 : 0.085, c: F.glut, glow: 2.0, wind: 1, phase: k.ph, himmel: 0 }));
  if (p) {
    B.teil(ring(0.035, 44), { p: [g.pts[3].x, kr.y1 + 0.35, g.pts[3].z], r: [0.18, 0, 0.1], s: 1.5, c: 0xffe08a, glow: 2.2, bob: 0.07, himmel: 0, lage: LAGE.gold });
    streu(B, kr, 10, (pt, d, k) => haengeLicht(B, pt, 0.3 + R() * 0.7, 0xfff0b0, { phase: k.ph, k: 1.4 }), true);
  }
});
plan('wolkenbaum', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R;
  const g = geruest(B, { h: 1.7 + R() * 0.5, r: 0.14, neig: 0.3, kurv: 0.3, aeste: 3, astLen: 0.8, astHoch: 0.5, wurzel: 0.6, c: [0x8a6ac0, 0xc8a8e0, 0xf6e6f0], lage: LAGE.glatt });
  const kr = krone(B, g.tips, { r: 0.6, c: o.variante % 2 ? [0x6a8ae0, 0x9fc8ff, 0xd8f0ff, 0xffffff] : F.laub2, sat: 3, sq: 0.72, breit: 1.22, lage: LAGE.glatt, himmel: 0.3 });
  if (!B.fern) for (let i = 0; i < 5; i++) { const a = R() * TAU, rr = 0.4 + R() * 0.7; B.teil(okta(), { p: [g.pts[3].x + Math.cos(a) * rr, kr.y1 + 0.15 + R() * 0.35, g.pts[3].z + Math.sin(a) * rr], s: [0.05, 0.085, 0.05], c: 0xffe08a, glow: 2.4, bob: 0.06, phase: i * 9, himmel: 0 }); }
});
/** Schwebende Scholle mit Gewächs: Fels, Graskappe, Bäumchen, Kristall und Wurzeln darunter. */
function scholle(B, F, x, y, z, r, o = {}) {
  const R = B.R;
  B.push([x, y, z], r, [0, R() * TAU, 0]);
  B.teil(dreh([[0.02, -1.25], [0.3, -0.8], [0.66, -0.34], [0.94, -0.08], [1.0, 0.04], [0.9, 0.12], [0, 0.16]], 9, { lappen: [3, 0.09, R() * 6], flach: true }), { c: F.fels, lage: LAGE.stein, licht: 0.2 });
  B.teil(klump(1, 2), { p: [0, 0.12, 0], s: [0.98, 0.16, 0.98], c: F.gras, lage: LAGE.moos, himmel: 0.1 });
  B.teil(prisma(6, 0.7, 1), { p: [0.1, -0.95, 0], r: [Math.PI, 0, 0.15], s: [0.13, 0.3, 0.13], c: F.kristall, glow: [1.8, 0.8], lage: LAGE.kristall });
  for (let i = 0; i < 4; i++) { const a = R() * TAU, rr = 0.25 + R() * 0.45; B.teil(rohr([v3(Math.cos(a) * rr, -0.3, Math.sin(a) * rr), v3(Math.cos(a) * rr * 1.1, -0.9 - R() * 0.7, Math.sin(a) * rr * 1.1)], [0.035, 0.008], 4, { ringe: 3 }), { c: F.stamm, wind: 0.9, haeng: true }); }
  if (o.baum) {
    const g = geruest(B, { y0: 0.15, h: 1.3, r: 0.13, neig: 0.3, kurv: 0.25, aeste: 2, astLen: 0.55, astHoch: 0.6, wurzel: 0.9, c: F.stamm, lage: LAGE.glatt });
    krone(B, g.tips, { r: 0.52, c: o.laub ?? F.laub, sat: 2, glow: [0, 0.25] });
  } else {
    for (let i = 0; i < 3; i++) { const a = i * 2.1 + R(); B.teil(klump(i, 1), { p: [Math.cos(a) * 0.4, 0.32, Math.sin(a) * 0.4], s: [0.34, 0.26, 0.34], c: F.laub2, lage: LAGE.laub, wind: 0.6 }); }
    B.teil(prisma(6, 0.7, 1), { p: [0, 0.2, 0], s: [0.12, 0.42, 0.12], c: F.kristall, glow: [0.6, 1.6], lage: LAGE.kristall });
  }
  B.pop();
}
plan('schwebling', { art: 'baum', varianten: 2 }, (B, F, o) => {
  const R = B.R, p = o.pracht;
  B.bob = 0.09;
  if (p) {
    scholle(B, F, 0, 2.3, 0, 1.25, { baum: true });
    scholle(B, F, 1.9, 1.3, 0.5, 0.6, {});
    scholle(B, F, -1.7, 3.2, -0.3, 0.5, { baum: true, laub: F.laub2 });
    B.teil(band([v3(0.8, 2.35, 0.9), v3(0.95, 1.4, 1.05), v3(0.9, 0.25, 1.0)], (t) => 0.34 * (1 - 0.3 * t), { ringe: 5, seite: v3(1, 0, -0.6) }), { c: [F.wasser[1], 0xffffff], lage: LAGE.kristall, glow: 0.7, wind: 0.5, haeng: true, himmel: 0 });
    for (let i = 0; i < 6; i++) { const a = i * 1.1; B.teil(brocken(i % 3), { p: [Math.cos(a) * 2.2, 0.9 + (i % 3) * 0.8, Math.sin(a) * 1.6], s: 0.12 + (i % 2) * 0.07, r: [a, a * 2, 0], c: F.fels, lage: LAGE.stein, phase: i * 21 }); }
  } else {
    scholle(B, F, 0, 1.25 + R() * 0.4, 0, 0.6, { baum: o.variante % 2 === 0 });
    for (let i = 0; i < 3; i++) { const a = R() * TAU; B.teil(brocken(i), { p: [Math.cos(a) * 0.9, 0.5 + R() * 0.8, Math.sin(a) * 0.9], s: 0.07 + R() * 0.05, r: [a, a, 0], c: F.fels, lage: LAGE.stein, phase: i * 21 }); }
  }
  B.bob = 0;
});
plan('spiralbaum', { art: 'baum', varianten: 2 }, (B, F) => {
  const R = B.R, h = 2.3 + R() * 0.4, pts = [], a0 = R() * TAU;
  for (let i = 0; i <= 12; i++) { const t = i / 12, a = a0 + t * TAU * 1.6, rr = 0.34 * (1 - t * 0.75); pts.push(v3(Math.cos(a) * rr, t * h - 0.05, Math.sin(a) * rr)); }
  B.teil(rohr(pts, (t) => 0.13 * (1 - 0.6 * t) * (1 + 0.6 * Math.pow(Math.max(0, 1 - t / 0.15), 2)), 7, { ringe: B.fern ? 12 : 22 }), { c: F.stamm, lage: LAGE.glatt, wind: 0.3, phase: B.ph0 });
  const tips = [3, 6, 9].map((i) => ({ p: pts[i].clone().add(v3(Math.cos(a0 + i) * 0.3, 0.1, Math.sin(a0 + i) * 0.3)), dir: UP }));
  krone(B, tips, { r: 0.36, c: F.laub, sat: 1, glow: [0, 0.3], topK: 1 });
  B.teil(kugel(2), { p: [pts[12].x, h + 0.16, pts[12].z], s: 0.17, c: F.glut, glow: 2.4, wind: 0.4, phase: B.ph0, himmel: 0 });
  B.teil(ring(0.05, 24), { p: [pts[12].x, h + 0.16, pts[12].z], r: [0.4, 0, 0.2], s: 0.3, c: 0xffe08a, glow: 1.6, lage: LAGE.gold, wind: 0.4, phase: B.ph0 });
});

// --- Prachtstücke: die großen Blickfänge (je zwei pro Region)
const pracht = (name, von, extra = {}) => plan(name, { art: 'pracht', varianten: 1 }, (B, F, o) => PLAN[von].fn(B, F, { ...o, ...extra, pracht: true }));
pracht('prachtEiche', 'laubbaum');
pracht('prachtBluete', 'bluetenbaum');
pracht('prachtPilz', 'riesenpilz', { variante: 1 });
pracht('prachtPilzbaum', 'pilzbaum');
pracht('prachtMangrove', 'mangrove');
pracht('prachtKnorr', 'knorrbaum');
pracht('prachtGlut', 'glutahorn');
pracht('prachtBasalt', 'basalt');
pracht('prachtTanne', 'tanne');
pracht('prachtKristall', 'kristallbaum');
pracht('prachtGold', 'goldbaum');
pracht('prachtSchweb', 'schwebling');

// ------------------------------------------------------------------ Baupläne: Pflanzen

function halme(B, n, h0, h1, breite, c, wind, streuR = 0.12) {
  const R = B.R;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = R() * streuR, h = h0 + R() * (h1 - h0), la = R() * TAU, ln = h * (0.25 + 0.35 * R());
    const b = v3(Math.cos(a) * d, 0, Math.sin(a) * d);
    const pts = [b, v3(b.x + Math.cos(la) * ln * 0.35, h * 0.62, b.z + Math.sin(la) * ln * 0.35), v3(b.x + Math.cos(la) * ln, h, b.z + Math.sin(la) * ln)];
    B.teil(band(pts, (t) => breite * (1 - t * 0.86), { ringe: 2, seite: v3(Math.cos(la + 1.57), 0, Math.sin(la + 1.57)) }), { c, wind, phase: B.ph0, himmel: 0, fleck: 0.12 });
  }
}
plan('gras', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => halme(B, B.fern ? 4 : 7, 0.2, 0.42, 0.06, F.gras, 0.5));
plan('hochgras', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
  const R = B.R;
  halme(B, B.fern ? 5 : 9, 0.5, 0.95, 0.065, F.gras, 0.8, 0.16);
  for (let i = 0; i < 3; i++) {
    const a = R() * TAU, h = 0.7 + R() * 0.35, x = Math.cos(a) * 0.1, z = Math.sin(a) * 0.1;
    B.teil(rohr([v3(x, 0, z), v3(x * 1.6, h, z * 1.6)], [0.012, 0.008], 3, { ringe: 2 }), { c: F.gras, wind: 0.8, phase: B.ph0 });
    B.teil(okta(), { p: [x * 1.6, h + 0.05, z * 1.6], s: [0.03, 0.1, 0.03], c: F.blumen[i % F.blumen.length], wind: 0.8, phase: B.ph0, glow: F.blumenGlut * 0.6 });
  }
});
plan('busch', { art: 'pflanze', varianten: 3 }, (B, F, o) => {
  const R = B.R, kl = [];
  const n = B.fern ? 3 : 5;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), d = i ? 0.24 + R() * 0.12 : 0, r = i ? 0.2 + R() * 0.1 : 0.34; kl.push({ p: v3(Math.cos(a) * d, r * 0.75, Math.sin(a) * d), r, ph: B.ph0 }); }
  for (const k of kl) B.teil(klump(Math.floor(R() * 4), k.r > 0.3 && !B.fern ? 2 : 1), { p: k.p, s: [k.r * 1.1, k.r * 0.85, k.r * 1.1], r: [0, R() * TAU, 0], c: o.variante % 2 ? F.laub2 : F.laub, gy: [0, 0.62], lage: LAGE.laub, wind: 0.5, phase: B.ph0, himmel: 0.36, ton: 0.94 + 0.12 * R() });
  if (!B.fern && o.variante !== 1) streu(B, { kl, sq: 0.85 }, 8, (pt) => B.teil(okta(), { p: pt, s: 0.04 + R() * 0.02, c: o.variante === 2 ? F.frucht : F.blumen[Math.floor(R() * F.blumen.length)], glow: 0.15 + F.blumenGlut * 0.8, wind: 0.5, phase: B.ph0, himmel: 0 }));
});
plan('blumen', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
  const R = B.R, n = B.fern ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = 0.05 + R() * 0.26, x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.17 + R() * 0.2, c = F.blumen[(i + o.variante) % F.blumen.length];
    const w = 0.55, ph = B.ph0, gl = F.blumenGlut;
    B.teil(rohr([v3(x, 0, z), v3(x * 1.1, h, z * 1.1)], [0.012, 0.009], 3, { ringe: 1 }), { c: F.gras, wind: w, phase: ph });
    if (o.variante === 1) B.teil(dreh([[0, 0], [0.55, 0.2], [0.9, 0.7], [0.75, 1.05]], 6), { p: [x * 1.1, h - 0.01, z * 1.1], s: 0.055, c: [F.schatten, c, c], glow: 0.1 + gl, wind: w, phase: ph, himmel: 0 });
    else if (o.variante === 2) B.teil(kugel(1), { p: [x * 1.1, h + 0.03, z * 1.1], s: [0.05, 0.06, 0.05], c, glow: 0.4 + gl * 1.3, wind: w, phase: ph, himmel: 0 });
    else {
      for (let k = 0; k < 5; k++) { const pa = (k / 5) * TAU; B.teil(okta(), { p: [x * 1.1 + Math.cos(pa) * 0.045, h + 0.01, z * 1.1 + Math.sin(pa) * 0.045], r: [0, -pa, 0], s: [0.042, 0.012, 0.028], c, glow: 0.1 + gl, wind: w, phase: ph, himmel: 0 }); }
      B.teil(okta(), { p: [x * 1.1, h + 0.02, z * 1.1], s: 0.025, c: 0xffcf3a, glow: 0.3 + gl, wind: w, phase: ph, himmel: 0 });
    }
  }
  halme(B, 3, 0.08, 0.16, 0.07, F.gras, 0.4, 0.2);
});
plan('farn', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
  const R = B.R, n = B.fern ? 5 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.4, l = 0.5 + R() * 0.3, h = 0.3 + R() * 0.16, cs = Math.cos(a), sn = Math.sin(a);
    const pts = [v3(0, 0, 0), v3(cs * l * 0.35, h, sn * l * 0.35), v3(cs * l * 0.7, h * 1.05, sn * l * 0.7), v3(cs * l, h * 0.6, sn * l)];
    B.teil(band(pts, (t) => 0.2 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05 + 0.04)), 0.7) * (0.7 + 0.3 * Math.cos(t * 5 * TAU)), { ringe: B.fern ? 5 : 10, seite: v3(-sn, 0, cs) }), { c: F.gras, lage: LAGE.laub, wind: 0.6, phase: B.ph0, himmel: 0, gy: [0, 0.5] });
  }
});
plan('schilf', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F) => {
  const R = B.R;
  halme(B, B.fern ? 3 : 6, 0.6, 1.0, 0.05, F.gras, 0.9, 0.14);
  for (let i = 0; i < (B.fern ? 2 : 4); i++) {
    const a = R() * TAU, d = R() * 0.12, h = 0.8 + R() * 0.4, x = Math.cos(a) * d, z = Math.sin(a) * d, lx = (R() - 0.5) * 0.2;
    B.teil(rohr([v3(x, 0, z), v3(x + lx, h, z)], [0.014, 0.01], 3, { ringe: 2 }), { c: F.gras, wind: 0.9, phase: B.ph0 });
    B.teil(prisma(5, 0.7, 0.5), { p: [x + lx * 0.9, h * 0.82, z], s: [0.034, 0.16, 0.034], c: F.holz, lage: LAGE.moos, wind: 0.9, phase: B.ph0 });
  }
});
plan('seerose', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
  const R = B.R;
  for (let i = 0; i < 3; i++) { const a = i * 2.2 + R(), d = i ? 0.3 : 0, s = i ? 0.15 + R() * 0.06 : 0.24; B.teil(scheibe(10, 0.6), { p: [Math.cos(a) * d, 0.012 + i * 0.003, Math.sin(a) * d], r: [0, R() * TAU, 0], s, c: (t, x, y, z) => (Math.hypot(x - Math.cos(a) * d, z - Math.sin(a) * d) > s * 0.8 ? F.gras[0] : F.gras[1]), himmel: 0, bob: 0.006, phase: i * 5 }); }
  const c = o.variante % 2 ? 0xfff6e0 : F.blumen[1 % F.blumen.length];
  for (let ringNr = 0; ringNr < 2; ringNr++) for (let k = 0; k < (ringNr ? 5 : 7); k++) {
    const a = (k / (ringNr ? 5 : 7)) * TAU + ringNr * 0.4, rr = ringNr ? 0.04 : 0.085, kipp = ringNr ? 1.1 : 0.55;
    B.teil(okta(), { p: [Math.cos(a) * rr, 0.05 + ringNr * 0.04, Math.sin(a) * rr], r: [0, -a, kipp], s: [0.07, 0.016, 0.035], c: [c, 0xffffff], glow: 0.25 + F.blumenGlut * 0.6, himmel: 0, bob: 0.006 });
  }
  B.teil(okta(), { p: [0, 0.1, 0], s: 0.03, c: 0xffcf3a, glow: 1.2, himmel: 0, bob: 0.006 });
});
plan('pilze', { art: 'pflanze', schatten: false, varianten: 3 }, (B, F, o) => {
  const R = B.R, hue = F.hut ?? [[0x9a2a2a, 0xff5c4a, 0xffb09a], [0x8a5a2a, 0xd89a4a, 0xffe0a0]];
  for (let i = 0; i < (B.fern ? 2 : 3); i++) {
    const a = i * 1.9 + R(), d = i ? 0.14 + R() * 0.12 : 0, r = i ? 0.07 + R() * 0.05 : 0.14;
    pilz(B, F, { p: [Math.cos(a) * d, 0, Math.sin(a) * d], h: r * (1.6 + R()), r, rs: r * 0.28, form: ['kuppel', 'glocke', 'flach'][(i + o.variante) % 3], hut: hue[(o.variante + (i > 1 ? 1 : 0)) % hue.length], tupfen: i ? 0 : 4, kragen: false, seg: 8, klein: true, glut: 0.5 + F.blumenGlut * 0.5 });
  }
});
plan('leuchtblume', { art: 'pflanze', schatten: false, varianten: 2 }, (B, F, o) => {
  const R = B.R;
  for (let i = 0; i < 3; i++) {
    const a = i * 2.1 + R(), d = i ? 0.14 : 0, h = 0.5 - i * 0.14 + R() * 0.1, x = Math.cos(a) * d, z = Math.sin(a) * d, lx = Math.cos(a) * 0.14, lz = Math.sin(a) * 0.14;
    const pts = [v3(x, 0, z), v3(x + lx * 0.3, h * 0.7, z + lz * 0.3), v3(x + lx, h, z + lz), v3(x + lx * 1.5, h * 0.88, z + lz * 1.5)];
    B.teil(rohr(pts, [0.016, 0.009], 4, { ringe: 5 }), { c: F.gras, wind: 0.6, phase: B.ph0 });
    B.teil(dreh([[0.25, 0], [0.9, -0.5], [1.0, -0.95], [0.6, -1.3], [0, -1.4]].reverse(), 7), { p: [x + lx * 1.5, h * 0.88, z + lz * 1.5], s: 0.06, c: o.variante % 2 ? F.blumen[0] : F.glut, glow: 1.1, wind: 0.6, phase: B.ph0, himmel: 0 }); // Licht-Fix: glow 2.0 -> 1.1 (Blüten brannten weiß aus)
  }
  halme(B, 3, 0.1, 0.22, 0.09, F.gras, 0.4, 0.1);
});

// ------------------------------------------------------------------ Baupläne: Felsen und Kristalle

function felsTeil(B, F, o) {
  const R = B.R, reg = F.name === 'Vulkan';
  const s = o.s, top = (o.p?.[1] ?? 0) + s[1] * 1.25;
  B.teil(brocken(o.v ?? 0), { p: o.p, s, r: [0, R() * TAU, 0], c: (t, x, y, z, ny) => (ny > 0.74 && t > 0.62 && !reg ? F.kappe[0] : F.fels[t < 0.3 ? 0 : t < 0.7 ? 1 : 2]), lage: reg ? LAGE.kruste : LAGE.stein, glow: reg ? 1.0 : 0, licht: 0.25, himmel: 0.2, fleck: 0.1 });
  if (o.kappe !== false && !reg && !B.fern) B.teil(klump(o.v ?? 0, 1), { p: [(o.p?.[0] ?? 0) + s[0] * 0.08, top * 0.86, (o.p?.[2] ?? 0)], s: [s[0] * 0.9, s[1] * 0.32, s[2] * 0.9], c: F.kappe, lage: LAGE[F.kappeLage], himmel: 0.15 });
}
plan('fels', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
  const v = o.variante % 3;
  felsTeil(B, F, { v, s: v === 2 ? [0.3, 0.75, 0.3] : v === 1 ? [0.55, 0.26, 0.42] : [0.42, 0.4, 0.38] });
});
plan('felsgruppe', { art: 'fels', varianten: 2 }, (B, F, o) => {
  const R = B.R;
  felsTeil(B, F, { v: o.variante, s: [0.6, 0.62, 0.52] });
  felsTeil(B, F, { v: o.variante + 1, p: [0.62, 0, 0.2], s: [0.34, 0.3, 0.3] });
  felsTeil(B, F, { v: o.variante + 2, p: [-0.5, 0, 0.36], s: [0.26, 0.2, 0.26], kappe: false });
  for (let i = 0; i < 4; i++) { const a = R() * TAU; B.teil(kugel(1), { p: [Math.cos(a) * 0.9, 0.03, Math.sin(a) * 0.8], s: [0.08, 0.05, 0.07], c: F.fels[2], lage: LAGE.stein }); }
});
plan('kiesel', { art: 'fels', schatten: false, varianten: 2 }, (B, F) => {
  const R = B.R;
  for (let i = 0; i < 5; i++) { const a = R() * TAU, d = R() * 0.3, s = 0.05 + R() * 0.07; B.teil(kugel(1), { p: [Math.cos(a) * d, s * 0.4, Math.sin(a) * d], s: [s * 1.3, s * 0.7, s], r: [0, R() * 3, 0], c: F.fels[1 + (i % 2)], lage: LAGE.stein, ton: 0.9 + R() * 0.2 }); }
});
plan('kristall', { art: 'fels', schatten: false, varianten: 3 }, (B, F, o) => {
  const R = B.R, n = B.fern ? 3 : 5 + o.variante;
  for (let i = 0; i < n; i++) {
    const a = R() * TAU, d = i ? 0.1 + R() * 0.16 : 0, h = i ? 0.12 + R() * 0.2 : 0.36 + o.variante * 0.08, r = i ? 0.05 + R() * 0.035 : 0.1;
    B.teil(prisma(6, 0.8, 1), { p: [Math.cos(a) * d, -0.02, Math.sin(a) * d], r: [i ? Math.sin(a) * 0.5 : 0.08, R() * 3, i ? -Math.cos(a) * 0.5 : 0.05], s: [r, h, r], c: F.kristall, gy: [0, 0.8], glow: [0.5, 1.5], lage: LAGE.kristall, licht: 0.3, himmel: 0.1 });
  }
  B.teil(brocken(o.variante), { p: [0.05, -0.04, 0], s: [0.26, 0.12, 0.22], c: F.fels, lage: LAGE.stein });
});

// ------------------------------------------------------------------ Baupläne: kleine Bauten und Deko

plan('laterne', { art: 'deko', varianten: 1 }, (B, F) => {
  B.teil(rohr([v3(0, -0.05, 0), v3(0, 0.9, 0), v3(0.03, 1.3, 0), v3(0.2, 1.46, 0), v3(0.32, 1.36, 0)], (t) => 0.05 * (1 - 0.5 * t), 6, { ringe: 9 }), { c: F.holz, lage: LAGE.holz });
  B.teil(brocken(0), { p: [0.06, -0.02, 0.05], s: [0.16, 0.1, 0.14], c: F.fels, lage: LAGE.stein });
  B.push([0.32, 1.34, 0]);
  B.teil(dreh([[0.13, -0.02], [0.14, 0], [0.06, 0.09], [0, 0.11]], 6, { flach: true }), { c: 0x3a3350, wind: 0.5, fest: true });
  B.teil(dreh([[0.02, -0.26], [0.085, -0.22], [0.1, -0.03], [0.06, 0]], 6, { flach: true }), { c: [0xffb03a, 0xffe9a0], glow: 2.6, wind: 0.5, fest: true, himmel: 0 });
  B.teil(dreh([[0, -0.3], [0.05, -0.28], [0.05, -0.25]], 6), { c: 0x3a3350, wind: 0.5, fest: true });
  B.pop();
});
plan('zaun', { art: 'deko', varianten: 2 }, (B, F) => {
  const R = B.R;
  for (const x of [-0.5, 0.5]) B.teil(rohr([v3(x, -0.05, 0), v3(x + (R() - 0.5) * 0.06, 0.56 + R() * 0.08, (R() - 0.5) * 0.05)], [0.05, 0.035], 5, { ringe: 2, spitze: 1.6 }), { c: F.holz, lage: LAGE.holz });
  for (const y of [0.2, 0.4]) B.teil(kiste(), { p: [0, y + (R() - 0.5) * 0.04, 0], s: [1.06, 0.07, 0.04], r: [0, 0, (R() - 0.5) * 0.1], c: [F.holz[0], F.holz[1]], gy: [0, 0.6], lage: LAGE.holz, ton: 0.9 + R() * 0.2 });
});
plan('bruecke', { art: 'deko', varianten: 1 }, (B, F) => {
  const R = B.R, L = 2.4, hB = 0.34, n = 11;
  const yAt = (x) => hB * Math.cos((x / L) * Math.PI) + 0.04;
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * L, sl = -hB * (Math.PI / L) * Math.sin((x / L) * Math.PI);
    B.teil(kiste(), { p: [x, yAt(x), (R() - 0.5) * 0.03], s: [(L / n) * 0.9, 0.06, 0.92 + (R() - 0.5) * 0.08], r: [0, (R() - 0.5) * 0.06, Math.atan(sl)], c: F.holz, gy: [-0.3, 0.5], lage: LAGE.holz, ton: 0.86 + R() * 0.28 });
  }
  for (const z of [-0.44, 0.44]) {
    const pts = [];
    for (let i = 0; i <= 6; i++) { const x = (i / 6 - 0.5) * L; pts.push(v3(x, yAt(x) + 0.42, z)); }
    B.teil(rohr(pts, [0.035, 0.035], 5, { ringe: 8 }), { c: F.holz, lage: LAGE.holz, gy: [0, 1] });
    for (const f of [-0.48, -0.17, 0.17, 0.48]) { const x = f * L; B.teil(rohr([v3(x, yAt(x) - 0.08, z), v3(x, yAt(x) + 0.5, z)], [0.045, 0.035], 5, { ringe: 1, spitze: 1.4 }), { c: F.holz, lage: LAGE.holz, gy: [0, 1] }); }
    for (const sx of [-1, 1]) B.teil(brocken(1), { p: [sx * (L / 2 + 0.05), -0.03, z * 1.1], s: [0.2, 0.14, 0.16], c: F.fels, lage: LAGE.stein });
  }
});
plan('wegstein', { art: 'deko', schatten: false, varianten: 3 }, (B, F, o) => {
  const R = B.R, s = 0.19 + (o.variante % 3) * 0.04;
  B.teil(dreh([[0, -0.02], [0.92, -0.02], [1, 0.03], [0.9, 0.075], [0, 0.085]], 8, { lappen: [3, 0.09, R() * 6], flach: true }), { s: [s * 1.2, 0.9, s], r: [0, R() * TAU, 0], c: (t, x, y, z, ny) => (ny > 0.5 ? F.fels[2] : F.fels[1]), lage: LAGE.stein, fleck: 0.14 });
  for (let i = 0; i < 2; i++) { const a = R() * TAU; B.teil(klump(i, 1), { p: [Math.cos(a) * s * 1.05, 0.02, Math.sin(a) * s * 0.9], s: [0.1, 0.05, 0.08], c: F.kappe, lage: LAGE[F.kappeLage] }); }
});
plan('fahne', { art: 'deko', varianten: 3 }, (B, F, o) => {
  const c = F.stoff[o.variante % F.stoff.length], len = 0.95;
  B.teil(rohr([v3(0, -0.05, 0), v3(0, 2.0, 0)], [0.04, 0.028], 5, { ringe: 2 }), { c: F.holz, lage: LAGE.holz });
  B.teil(kugel(1), { p: [0, 2.06, 0], s: 0.07, c: 0xffcf3a, glow: 0.5, lage: LAGE.gold });
  const pts = [];
  for (let i = 0; i <= 6; i++) pts.push(v3(0.03 + (i / 6) * len, 1.62 - (i / 6) * 0.06, 0));
  B.teil(band(pts, (t) => 0.56 * (1 - 0.45 * t), { ringe: 6, seite: v3(0, 1, 0) }), {
    c: (t, x, y) => (Math.abs(y - 1.6 + x * 0.06) < 0.07 ? 0xfff6e0 : c), lage: LAGE.stoff, himmel: 0, fleck: 0.03,
    wind: (x) => 1.5 * clamp01(x / len), fest: true, lauf: 5.5, phase: B.ph0,
  });
});
plan('torbogen', { art: 'deko', varianten: 1 }, (B, F) => {
  const R = B.R;
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 3; i++) B.teil(kiste(), { p: [sx * 0.8, 0.26 + i * 0.5, 0], s: [0.4 - i * 0.03, 0.5, 0.4 - i * 0.03], r: [0, (R() - 0.5) * 0.25, 0], c: F.fels, gy: [0, 2.4], lage: LAGE.stein, ton: 0.9 + R() * 0.2, licht: 0.2 });
    B.teil(kugel(1), { p: [sx * 0.8, 1.66, 0], s: 0.13, c: F.glut, glow: 2.2, himmel: 0 });
    B.teil(dreh([[0.24, 0], [0.2, 0.08], [0, 0.1]], 6, { flach: true }), { p: [sx * 0.8, 1.5, 0], c: F.fels[2], lage: LAGE.stein });
  }
  const pts = [];
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (i / 8); pts.push(v3(-Math.cos(a) * 0.8, 1.42 + Math.sin(a) * 0.72, 0)); }
  B.teil(rohr(pts, [0.17, 0.17], 4, { ringe: 10, flach: true }), { c: F.fels, gy: [0, 2.4], lage: LAGE.stein, licht: 0.2 });
  B.teil(prisma(6, 0.75, 0.8), { p: [0, 2.2, 0], s: [0.11, 0.2, 0.11], c: F.kristall, glow: [1.0, 2.2], lage: LAGE.kristall });
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.08 + 0.84 * R()), p = v3(-Math.cos(a) * 0.82, 1.5 + Math.sin(a) * 0.76, (R() - 0.5) * 0.2);
    B.teil(klump(i % 4, 1), { p, s: 0.17 + R() * 0.1, c: F.laub, lage: LAGE.laub, wind: 0.4, fest: true });
    if (i % 2) fahneHaeng(B, p, 0.3 + R() * 0.4, [F.laub[2], F.laub[3]], { lage: LAGE.laub });
  }
});
plan('statue', { art: 'deko', varianten: 1 }, (B, F) => {
  const st = { c: F.fels, gy: [0, 1.6], lage: LAGE.stein, licht: 0.15 };
  B.teil(kiste(), { ...st, p: [0, 0.12, 0], s: [0.78, 0.26, 0.78] });
  B.teil(kiste(), { ...st, p: [0, 0.31, 0], s: [0.62, 0.14, 0.62] });
  B.teil(dreh([[0, 0.38], [0.3, 0.4], [0.4, 0.62], [0.38, 0.95], [0.27, 1.2], [0.1, 1.32], [0, 1.34]], 12), st);
  for (const sx of [-1, 1]) {
    B.teil(dreh([[0.1, 0], [0.05, 0.2], [0, 0.3]], 6), { ...st, p: [sx * 0.18, 1.2, 0], r: [0, 0, -sx * 0.4] });
    B.teil(kugel(1), { ...st, p: [sx * 0.4, 0.72, 0.08], s: [0.1, 0.16, 0.1] });
    B.teil(kugel(1), { p: [sx * 0.12, 1.02, 0.25], s: [0.05, 0.065, 0.03], c: F.glut, glow: 2.4, himmel: 0 });
  }
  B.teil(prisma(6, 0.8, 0.8), { p: [0, 0.66, 0.36], r: [1.2, 0, 0], s: [0.07, 0.06, 0.07], c: F.kristall, glow: 1.6, lage: LAGE.kristall });
  B.teil(klump(0, 1), { p: [0.05, 1.3, -0.02], s: [0.2, 0.07, 0.2], c: F.kappe, lage: LAGE[F.kappeLage] });
  B.teil(klump(1, 1), { p: [-0.3, 0.4, 0.3], s: [0.16, 0.06, 0.14], c: F.kappe, lage: LAGE[F.kappeLage] });
});
plan('brunnen', { art: 'deko', varianten: 1 }, (B, F) => {
  const st = { c: F.fels, gy: [0, 1.5], lage: LAGE.stein, licht: 0.2 };
  const wasser = { c: [F.wasser[0], F.wasser[1]], lage: LAGE.kristall, glow: 0.3, himmel: 0 };
  B.teil(dreh([[0, 0], [0.84, 0], [0.92, 0.1], [0.92, 0.34], [0.84, 0.4], [0.76, 0.36], [0.72, 0.16], [0, 0.16]], 14, { lappen: [7, 0.03, 0] }), st);
  B.teil(scheibe(14), { ...wasser, p: [0, 0.3, 0], s: 0.76, c: F.wasser[1] });
  B.teil(dreh([[0.16, 0.16], [0.11, 0.62], [0.34, 0.78], [0.4, 0.88], [0.34, 0.92], [0.28, 0.86], [0, 0.84]], 12), st);
  B.teil(scheibe(12), { ...wasser, p: [0, 0.885, 0], s: 0.31, c: F.wasser[1] });
  B.teil(dreh([[0.07, 0.84], [0.05, 1.15], [0, 1.18]], 6), st);
  B.teil(prisma(6, 0.75, 0.9), { p: [0, 1.16, 0], s: [0.08, 0.14, 0.08], c: F.kristall, glow: [1.2, 2.4], lage: LAGE.kristall });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4, cs = Math.cos(a), sn = Math.sin(a);
    B.teil(rohr([v3(cs * 0.3, 0.9, sn * 0.3), v3(cs * 0.48, 0.86, sn * 0.48), v3(cs * 0.56, 0.32, sn * 0.56)], [0.035, 0.05], 5, { ringe: 4 }), { ...wasser, glow: 0.6 });
  }
});
plan('wegweiser', { art: 'deko', varianten: 2 }, (B, F, o) => {
  B.teil(rohr([v3(0, -0.05, 0), v3(0.03, 1.2, 0)], [0.05, 0.04], 5, { ringe: 2 }), { c: F.holz, lage: LAGE.holz });
  [[1.0, 0.5, 0.06], [0.72, -0.9, -0.1]].forEach(([y, rot, kipp], i) => B.teil(dreh([[0.42, -0.5], [0.5, 0], [0.42, 0.5]], 4, { flach: true }), { p: [0.02 + Math.cos(rot) * 0.2, y, 0.05 - Math.sin(rot) * 0.2], r: [Math.PI / 2, rot + 0.78, kipp], s: [0.55, 0.05, 0.2], c: i === o.variante % 2 ? F.stoff[0] : F.holz[1], lage: LAGE.holz }));
  B.teil(brocken(2), { p: [0.1, -0.02, 0.06], s: [0.14, 0.08, 0.12], c: F.fels, lage: LAGE.stein });
});

// ------------------------------------------------------------------ Welche Art gehört wohin

const KLEIN = [['gras', 6], ['blumen', 4], ['busch', 2.5], ['hochgras', 2], ['farn', 1.5], ['pilze', 1], ['leuchtblume', 0.8]];
/** Arten je Region mit Gewicht (Häufigkeit). `wasser` sind Pflanzen für Teich und Ufer. */
const ARTEN_FEST = [
  { baeume: [['laubbaum', 4], ['bluetenbaum', 2.5], ['birke', 2], ['trauerweide', 1.2]], pracht: ['prachtEiche', 'prachtBluete'], pflanzen: KLEIN, wasser: ['seerose', 'schilf'], felsen: [['fels', 4], ['kiesel', 2], ['felsgruppe', 1], ['kristall', 0.5]] },
  { baeume: [['riesenpilz', 4], ['pilzbaum', 2], ['glockenpilz', 2], ['schirmpilz', 1.5]], pracht: ['prachtPilz', 'prachtPilzbaum'], pflanzen: [['pilze', 5], ['gras', 4], ['farn', 3], ['leuchtblume', 2.5], ['blumen', 2], ['busch', 1.5]], wasser: ['seerose', 'schilf'], felsen: [['fels', 3], ['kristall', 2], ['kiesel', 2], ['felsgruppe', 1]] },
  { baeume: [['mangrove', 3.5], ['knorrbaum', 3], ['zypresse', 2.5]], pracht: ['prachtMangrove', 'prachtKnorr'], pflanzen: [['schilf', 4], ['hochgras', 4], ['farn', 3], ['gras', 3], ['pilze', 2], ['leuchtblume', 2], ['blumen', 1], ['busch', 1.5]], wasser: ['seerose', 'schilf'], felsen: [['fels', 4], ['felsgruppe', 1.5], ['kiesel', 2], ['kristall', 0.4]] },
  { baeume: [['glutahorn', 3.5], ['kohlebaum', 3], ['basalt', 3]], pracht: ['prachtGlut', 'prachtBasalt'], pflanzen: [['gras', 4], ['leuchtblume', 3], ['hochgras', 2], ['busch', 1.5], ['blumen', 2], ['pilze', 1]], wasser: [], felsen: [['fels', 5], ['felsgruppe', 2], ['kiesel', 2], ['kristall', 1.5]] },
  { baeume: [['tanne', 5], ['kristallbaum', 2], ['frostbirke', 2], ['schneekiefer', 2]], pracht: ['prachtTanne', 'prachtKristall'], pflanzen: [['gras', 4], ['busch', 2.5], ['blumen', 2], ['leuchtblume', 1.5], ['hochgras', 1.5]], wasser: [], felsen: [['fels', 4], ['kristall', 3], ['felsgruppe', 1.5], ['kiesel', 2]] },
  { baeume: [['goldbaum', 4], ['wolkenbaum', 3], ['schwebling', 2], ['spiralbaum', 1.5]], pracht: ['prachtGold', 'prachtSchweb'], pflanzen: [['gras', 5], ['blumen', 4], ['busch', 2.5], ['hochgras', 2], ['leuchtblume', 2], ['farn', 1]], wasser: ['seerose'], felsen: [['fels', 3], ['kristall', 2], ['kiesel', 2], ['felsgruppe', 1]] },
];
/** Neutrale Standard-Arten für Welten ohne eigene `arten` und für unbekannte Nummern (Farben kommen aus der Palette der Welt). */
export const ARTEN_STANDARD = { baeume: [['laubbaum', 3], ['birke', 2], ['knorrbaum', 1.5]], pracht: ['prachtEiche'], pflanzen: KLEIN, wasser: [], felsen: [['fels', 4], ['kiesel', 2], ['felsgruppe', 1], ['kristall', 0.5]] };

function artenGueltig(a) {
  const ok = (l) => Array.isArray(l) && l.every((e) => Array.isArray(e) && PLAN[e[0]]);
  return !!a && ok(a.baeume) && a.baeume.length > 0 && ok(a.pflanzen) && ok(a.felsen) && Array.isArray(a.pracht) && a.pracht.every((n) => PLAN[n]) && Array.isArray(a.wasser) && a.wasser.every((n) => PLAN[n]);
}

/**
 * Werkzeugkasten für optik.natur(kit): neue Arten einer Welt mit kit.plan(name, meta, fn) anmelden. Die Welt braucht
 * dafür keinen Import aus natur.js. Die Namen der Arten gelten global: Präfix mit der Welt-Kennung (z. B. 'tiefsee-qualle').
 */
const NATUR_KIT = { THREE, plan, geruest, krone, streu, hut, pilz, kranz, dreh, rohr, band, prisma, scheibe, kugel, klump, brocken, okta, kiste, ring, halme, felsTeil, haengeLicht, fahneHaeng, scholle, LAGE, rng, hash, lin, rampe, v3 };
for (let i = 0; i < WELTEN.length; i++) {
  const reg = optikOf(FESTE_WELTEN + i).natur;
  if (typeof reg === 'function') {
    try { reg(NATUR_KIT); } catch (e) { warnOnce('natur' + i, `${WELTEN[i].id}: optik.natur fehlerhaft: ${e && e.message}`); }
  }
}

/**
 * Arten je Welt-Nummer, lückenlos: die festen aus der Tabelle, die übrigen aus optik.arten (sonst ARTEN_STANDARD).
 * Ungültige Angaben (unbekannte Art) fallen auf ARTEN_STANDARD zurück, mit einer Warnung.
 */
export const REGION_ARTEN = [
  ...ARTEN_FEST,
  ...WELTEN.map((w, i) => {
    const a = optikOf(FESTE_WELTEN + i).arten;
    if (a && !artenGueltig(a)) warnOnce('arten' + w.id, `${w.id}: optik.arten verweist auf unbekannte Arten, Standard gilt`);
    return a && artenGueltig(a) ? a : ARTEN_STANDARD;
  }),
];
/** Arten der Welt `region`; unbekannte Nummern bekommen die Standard-Arten (nie die einer anderen Welt). */
export function artenOf(region) {
  if (weltGueltig(region)) return REGION_ARTEN[region];
  warnOnce('artenidx' + region, `unbekannte Welt ${region}: Standard-Arten`);
  return ARTEN_STANDARD;
}

// ------------------------------------------------------------------ Baupläne bauen und vorhalten

// Farbreihen, die nicht jede Region mitbringt – so lässt sich jede Art in jeder Region bauen
const STANDARD = {
  hut: [[0x9a2a2a, 0xe8503a, 0xffa08a], [0x8a5a2a, 0xd89a4a, 0xffe0a0], [0x6a3a8a, 0xb070d0, 0xe8c0ff], [0x2a6a8a, 0x4ab0c8, 0xb0ecf5]],
  stiel: [0xa89a90, 0xe0d4c4, 0xfff6e6], lamelle: [0xe8dcc8, 0xfff6e0], tupfen: 0xfff6e0,
  moos: [0x566a26, 0x94a83a, 0xd6dc6a], weide: [0x3d8a4a, 0x7cc050, 0xc2e070, 0xeef59a],
  bluete: [0xc23a78, 0xf56aa4, 0xffa9cc, 0xfff0f6], birke: [0xd9d2e6, 0xfaf4ea],
  schnee: [0x9fbdf0, 0xdcebff, 0xffffff], eis: [0x3a6ed0, 0x74bcf5, 0xcff2ff],
};
const plaene = new Map();
/** Fertige Geometrie einer Art (aus dem Vorrat). Gleiche Angaben liefern dasselbe Objekt. */
export function bauplan(art, o = {}) {
  const P = PLAN[art];
  if (!P) throw new Error(`natur.js: unbekannte Art "${art}"`);
  const region = o.region ?? 0, variante = (o.variante ?? 0) % P.varianten, fern = !!o.fern;
  const key = `${art}|${region}|${variante}|${fern ? 1 : 0}`;
  let g = plaene.get(key);
  if (!g) {
    const B = new Bau(hash(art) + variante * 101 + 3, fern);
    P.fn(B, { ...STANDARD, ...farbenOf(region) }, { variante, fern, region });
    g = B.fertig();
    g.userData.art = art;
    g.userData.region = region;
    if (o.ohneVorrat) { g.userData.lose = true; return g; } // nur für diesen einen Aufruf (createHain mit vorrat: false)
    plaene.set(key, g);
  }
  return g;
}
/** Liste aller Arten: { art, typ, varianten, schatten }. */
export function katalog() {
  return Object.values(PLAN).map((p) => ({ art: p.name, typ: p.art, varianten: p.varianten, schatten: p.schatten }));
}
/** Gibt die Baupläne einer Region frei (nach einem Regionswechsel, wenn kein Hain sie mehr nutzt). */
export function entsorgeRegion(region) {
  for (const [key, g] of plaene) if (g.userData.region === region) { g.dispose(); plaene.delete(key); }
}
export function entsorgeNatur() {
  for (const g of plaene.values()) g.dispose();
  plaene.clear();
}

/** Einmal je Bild (jedes update() der Modelle ruft es ohnehin auf): setzt Zeit, Wind, Nacht. */
export function update(t, dt, env) { takt(t, env); }

function netz(geo, schatten) {
  const m = new THREE.Mesh(geo, naturMaterial());
  m.castShadow = schatten;
  m.receiveShadow = true;
  m.customDepthMaterial = naturTiefe();
  return m;
}

/** Ein einzelnes Modell: 1 Zeichenaufruf (2 mit Schatten). */
export function createNatur(art, o = {}) {
  const P = PLAN[art];
  const geo = bauplan(art, o);
  const group = new THREE.Group();
  const mesh = netz(geo, o.schatten ?? P.schatten);
  group.add(mesh);
  if (o.s) group.scale.setScalar(o.s);
  return {
    group, mesh,
    info: { art, typ: P.art, dreiecke: geo.userData.dreiecke, hoehe: geo.userData.hoehe },
    update(t, dt, env) { takt(t, env); },
    dispose() { group.removeFromParent(); }, // die Geometrie gehört dem Vorrat (entsorgeRegion / entsorgeNatur)
  };
}
export const createBaum = createNatur;
export const createPrachtstueck = createNatur;
export const createPflanze = createNatur;
export const createFels = createNatur;
export const createDeko = createNatur;

const _im = new THREE.Matrix4(), _ic = new THREE.Color();
function eintragMatrix(e) {
  const s = e.s ?? 1;
  return trs(_im, [e.x ?? 0, e.y ?? 0, e.z ?? 0], [s, s * (e.sy ?? 1), s], [e.kipp ?? 0, e.rot ?? 0, 0]);
}

/**
 * Viele Modelle auf einmal. Gleiche Baupläne werden ein InstancedMesh; Einzelstücke und kleine Grüppchen
 * (und mit `verbund: true` alles) verschmelzen zu einem Netz.
 * o: { region, kamera: [x, y, z] + fernAb: Abstand, ab dem der einfachere Fern-Bauplan genommen wird,
 *      varianten = 2: höchstens so viele Spielarten je Art (jede kostet einen Zeichenaufruf),
 *      fernSchatten = true: false = ferne Stücke werfen keinen Schatten, verbund, schatten,
 *      vorrat = true: false (nur mit verbund) = Baupläne nicht im Vorrat behalten – für viele kleine, kurzlebige Haine }
 */
export function createHain(eintraege, o = {}) {
  const region = o.region ?? 0;
  const group = new THREE.Group();
  const cam = o.kamera, fernAb = o.fernAb ?? Infinity;
  const gruppen = new Map();
  for (const e of eintraege) {
    const P = PLAN[e.art];
    if (!P) continue;
    const fern = e.fern ?? (cam ? Math.hypot((e.x ?? 0) - cam[0], (e.y ?? 0) - cam[1], (e.z ?? 0) - cam[2]) > fernAb : false);
    const variante = fern ? 0 : (e.variante ?? 0) % Math.min(P.varianten, o.varianten ?? 2);
    const key = `${e.art}|${variante}|${fern ? 1 : 0}`;
    let g = gruppen.get(key);
    if (!g) { g = { P, fern, geo: bauplan(e.art, { region, variante, fern, ohneVorrat: o.verbund && o.vorrat === false }), liste: [] }; gruppen.set(key, g); }
    g.liste.push(e);
  }
  const eigene = [];
  const info = { aufrufe: 0, mitSchatten: 0, dreiecke: 0, dreieckeMitSchatten: 0, netze: 0, stueck: 0, liste: [] };
  const zaehle = (tris, schatten) => {
    info.netze++; info.aufrufe++; info.dreiecke += tris;
    info.mitSchatten += schatten ? 2 : 1; info.dreieckeMitSchatten += tris * (schatten ? 2 : 1);
  };
  const lose = { 1: [], 0: [] };
  for (const g of gruppen.values()) {
    const schatten = (o.schatten ?? true) && g.P.schatten && !(g.fern && o.fernSchatten === false);
    info.stueck += g.liste.length;
    if (o.verbund || g.liste.length === 1 || (g.liste.length <= 4 && g.geo.userData.dreiecke * g.liste.length < 2400)) { lose[schatten ? 1 : 0].push(g); continue; }
    const im = new THREE.InstancedMesh(g.geo, naturMaterial(), g.liste.length);
    g.liste.forEach((e, i) => {
      im.setMatrixAt(i, eintragMatrix(e));
      const t = e.ton ?? [1, 1, 1];
      im.setColorAt(i, _ic.setRGB(t[0], t[1], t[2]));
    });
    im.instanceMatrix.needsUpdate = true;
    im.instanceColor.needsUpdate = true;
    im.castShadow = schatten;
    im.receiveShadow = true;
    im.customDepthMaterial = naturTiefe();
    im.computeBoundingSphere();
    group.add(im);
    eigene.push(im);
    zaehle(g.geo.userData.dreiecke * g.liste.length, schatten);
    info.liste.push({ art: g.geo.userData.art, stueck: g.liste.length, dreiecke: g.geo.userData.dreiecke * g.liste.length });
  }
  for (const k of [1, 0]) { // Einzelstücke zu einem Netz verschmelzen
    if (!lose[k].length) continue;
    const pos = [], nor = [], col = [], wind = [], fx = [], idx = [];
    let nv = 0;
    const nm = new THREE.Matrix3();
    for (const g of lose[k]) for (const e of g.liste) {
      const m = eintragMatrix(e).clone();
      nm.getNormalMatrix(m);
      const A = g.geo.attributes, n = A.position.count, t = e.ton ?? [1, 1, 1], dph = (e.x ?? 0) * 1.7 + (e.z ?? 0) * 2.3;
      for (let i = 0; i < n; i++) {
        _v.fromBufferAttribute(A.position, i).applyMatrix4(m); pos.push(_v.x, _v.y, _v.z);
        _v.fromBufferAttribute(A.normal, i).applyMatrix3(nm).normalize(); nor.push(_v.x, _v.y, _v.z);
        col.push(A.color.getX(i) * t[0], A.color.getY(i) * t[1], A.color.getZ(i) * t[2]);
        wind.push(A.aWind.getX(i) * (e.s ?? 1), A.aWind.getY(i) + dph, A.aWind.getZ(i) * (e.s ?? 1));
        fx.push(A.aFx.getX(i), A.aFx.getY(i));
      }
      const ix = g.geo.index.array;
      for (let i = 0; i < ix.length; i++) idx.push(nv + ix[i]);
      nv += n;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('aWind', new THREE.Float32BufferAttribute(wind, 3));
    geo.setAttribute('aFx', new THREE.Float32BufferAttribute(fx, 2));
    geo.setIndex(nv > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    geo.computeBoundingSphere();
    const mesh = netz(geo, k === 1);
    group.add(mesh);
    eigene.push(mesh);
    zaehle(idx.length / 3, k === 1);
    info.liste.push({ art: 'Einzelstücke: ' + lose[k].map((g) => g.geo.userData.art).join(', '), stueck: lose[k].reduce((n, g) => n + g.liste.length, 0), dreiecke: idx.length / 3 });
  }
  for (const g of gruppen.values()) if (g.geo.userData.lose) g.geo.dispose(); // verschmolzen, Bauplan wird nicht mehr gebraucht
  return {
    group, info,
    update(t, dt, env) { takt(t, { region, ...env }); },
    dispose() {
      group.removeFromParent();
      for (const m of eigene) { if (m.isInstancedMesh) m.dispose(); else m.geometry.dispose(); }
      eigene.length = 0;
    },
  };
}

/**
 * Billiger Hain für die Ferne (Kulisseninseln): alles Fern-Baupläne, zu EINEM Netz verschmolzen, kein Schatten.
 * 1 Zeichenaufruf, nichts pro Bild zu tun (Wiegen läuft im Shader mit). Einträge wie bei createHain;
 * `y` setzt die Höhe, so passen mehrere Schollen in einen Hain.
 */
export function createFernHain(eintraege, o = {}) {
  return createHain(eintraege.map((e) => ({ ...e, fern: true })), { vorrat: false, ...o, verbund: true, schatten: false });
}

// ------------------------------------------------------------------ Pflanzplan

function waehle(R, liste) {
  let sum = 0;
  for (const [, w] of liste) sum += w;
  let x = R() * sum;
  for (const [name, w] of liste) { x -= w; if (x <= 0) return name; }
  return liste[0][0];
}
const tonZufall = (R, k = 0.09) => [1 + (R() - 0.5) * k * 2, 1 + (R() - 0.5) * k * 1.4, 1 + (R() - 0.5) * k * 2];

/**
 * Bestückt eine Fläche: Bäume gestaffelt am Rand und hinten (vorn nur niedrige), Pflanzen überall wo frei,
 * Felsen bevorzugt an der Kante.
 * o: { x0, x1, z0, z1, innen(x, z) → liegt auf der Insel, frei(x, z, r) → nicht verstellt, seed,
 *      baeume = 40, pflanzen = 200, felsen = 60, vorn = z, ab dem Bäume klein bleiben, mitte: [x, z] der Lichtung,
 *      gross = 1 Maßstab der Bäume }
 * → Einträge für createHain
 */
export function pflanzplan(region, o = {}) {
  const A = artenOf(region);
  const R = rng((o.seed ?? 1) * 7 + region);
  const { x0 = -5, x1 = 5, z0 = -9, z1 = 8, baeume = 40, pflanzen = 200, felsen = 60, vorn = 0.5, gross = 1 } = o;
  const innen = o.innen ?? (() => true), frei = o.frei ?? (() => true), mitte = o.mitte ?? [(x0 + x1) / 2, (z0 + z1) / 2];
  const rand = (x, z, d) => { for (let k = 0; k < 8; k++) { const a = (k / 8) * TAU; if (!innen(x + Math.cos(a) * d, z + Math.sin(a) * d)) return true; } return false; };
  const out = [], gesetzt = [];
  const weit = (x, z, d) => gesetzt.every((q) => Math.hypot(q[0] - x, q[1] - z) > d + q[2]);
  let versuche = 0, n = 0;
  while (n < baeume && versuche++ < baeume * 220) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
    const vornK = z > vorn;
    const s = gross * (vornK ? 0.4 + R() * 0.14 : 0.6 + 0.25 * R() + 0.25 * clamp01((vorn - z) / (vorn - z0)));
    const fuss = 0.5 * s;
    if (!innen(x, z) || rand(x, z, 0.35) || !frei(x, z, fuss + 0.25) || !weit(x, z, fuss)) continue;
    // lieber außen als mitten auf der Lichtung
    const aussen = Math.hypot((x - mitte[0]) / (x1 - x0), (z - mitte[1]) / (z1 - z0)) * 2;
    if (R() > 0.25 + aussen * 1.1) continue;
    const art = waehle(R, A.baeume);
    out.push({ art, x, z, s, rot: R() * TAU, variante: Math.floor(R() * 2), ton: tonZufall(R), sy: 0.92 + R() * 0.2 });
    gesetzt.push([x, z, fuss]);
    n++;
  }
  versuche = 0; n = 0;
  while (n < felsen && versuche++ < felsen * 200) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
    if (!innen(x, z) || !frei(x, z, 0.3)) continue;
    const kante = rand(x, z, 0.55);
    if (!kante && R() > 0.2) continue;
    if (!weit(x, z, 0.12)) continue;
    const art = waehle(R, A.felsen), s = (art === 'kiesel' ? 0.8 : 0.5) + R() * 0.7;
    out.push({ art, x, z, s: z > vorn ? s * 0.75 : s, rot: R() * TAU, variante: Math.floor(R() * 3), ton: tonZufall(R, 0.07), sy: 0.8 + R() * 0.5 });
    gesetzt.push([x, z, 0.3 * s]);
    n++;
  }
  versuche = 0; n = 0;
  while (n < pflanzen && versuche++ < pflanzen * 120) {
    const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0);
    if (!innen(x, z) || !frei(x, z, 0.2) || !weit(x, z, 0.02)) continue;
    const art = waehle(R, A.pflanzen);
    const s = (art === 'busch' ? 0.75 : 0.85) + R() * 0.5;
    out.push({ art, x, z, s: z > vorn && art !== 'gras' ? s * 0.8 : s, rot: R() * TAU, variante: Math.floor(R() * 3), ton: tonZufall(R, 0.12), sy: 0.85 + R() * 0.35 });
    n++;
  }
  return out;
}

// ------------------------------------------------------------------ Teich und Wasserfall

/**
 * Teich mit bewegter Oberfläche und Steinrand. o: { r = 1.4, region = 0, seed = 1, lava: Vulkan-Vorgabe }
 * 2 Zeichenaufrufe (Wasser + Rand).
 */
export function createTeich(o = {}) {
  const region = o.region ?? 0, F = farbenOf(region), r = o.r ?? 1.4, lava = o.lava ?? region === 3;
  const R = rng((o.seed ?? 1) + 50);
  const group = new THREE.Group();
  const seg = 40, pos = [0, 0.03, 0], uv = [0.5, 0.5], idx = [];
  const form = (a) => r * (1 + 0.1 * Math.sin(a * 2 + 1) + 0.06 * Math.sin(a * 3 + 2.4));
  for (let j = 0; j < seg; j++) {
    const a = (j / seg) * TAU, rr = form(a);
    pos.push(Math.cos(a) * rr, 0.03, Math.sin(a) * rr);
    uv.push(0.5 + Math.cos(a) * 0.5, 0.5 + Math.sin(a) * 0.5);
    idx.push(0, ((j + 1) % seg) + 1, j + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = fluessigMaterial(lava ? 'lava' : 'teich', { tief: lava ? 0xff5a14 : F.wasser[0], flach: lava ? 0xffd24a : F.wasser[1], skala: r * 4.5, schaum: region === 4 ? 0xffffff : 0xeafcff });
  const wasser = new THREE.Mesh(geo, mat);
  wasser.receiveShadow = true;
  group.add(wasser);
  const B = new Bau(o.seed ?? 1);
  const n = Math.round(r * 9);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + R() * 0.2, rr = form(a) + 0.06, s = 0.16 + R() * 0.14;
    B.teil(brocken(i % 3), { p: [Math.cos(a) * rr, -0.03, Math.sin(a) * rr], s: [s * 1.3, s * 0.6, s], r: [0, -a + 1.57, 0], c: lava ? FARBEN[3].fels : F.fels, lage: lava ? LAGE.kruste : LAGE.stein, glow: lava ? 1.2 : 0, licht: 0.25, ton: 0.88 + R() * 0.24 });
    if (!lava && i % 3 === 0) B.teil(klump(i % 4, 1), { p: [Math.cos(a) * (rr + 0.12), 0.05, Math.sin(a) * (rr + 0.12)], s: [0.16, 0.07, 0.14], c: F.kappe, lage: LAGE[F.kappeLage] });
  }
  const randGeo = B.fertig();
  const randNetz = netz(randGeo, true);
  group.add(randNetz);
  return {
    group, form, info: { aufrufe: 2, mitSchatten: 3, dreiecke: seg + randGeo.userData.dreiecke },
    update(t, dt, env) { takt(t, { region, ...env }); },
    dispose() { group.removeFromParent(); geo.dispose(); mat.dispose(); randGeo.dispose(); },
  };
}

/**
 * Wasserfall über eine Felsstufe (im Vulkan: Lavafall). o: { h = 2.4, b = 0.8, region = 0, seed = 1 }
 * Die Stufe steht hinter x = 0 / z = 0, das Wasser fällt nach +z. 2 Zeichenaufrufe.
 */
export function createWasserfall(o = {}) {
  const region = o.region ?? 0, F = farbenOf(region), h = o.h ?? 2.4, b = o.b ?? 0.8, lava = region === 3;
  const R = rng((o.seed ?? 1) + 80);
  const group = new THREE.Group();
  const n = 12, pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n; // 0 = oben hinten, 1 = unten
    const z = t < 0.25 ? -0.5 + t * 2.2 : 0.05 + (t - 0.25) * 0.5, y = t < 0.25 ? h + 0.02 - t * 0.2 : h - 0.03 - Math.pow((t - 0.25) / 0.75, 1.5) * (h - 0.06);
    const w = b * (0.5 + 0.05 * Math.sin(t * 9) + (t > 0.8 ? (t - 0.8) * 0.6 : 0));
    pos.push(-w, y, z, 0, y + 0.03, z + 0.06, w, y, z);
    uv.push(0, 1 - t, 0.5, 1 - t, 1, 1 - t);
    if (i < n) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = fluessigMaterial('fall', lava ? { tief: 0xd8340f, flach: 0xff9a2a, schaum: 0xffe07a, skala: 5, leucht: 1.5 } : { tief: F.wasser[0], flach: F.wasser[1], schaum: 0xffffff, skala: 5, leucht: region === 1 ? 0.25 : 0 });
  const wasser = new THREE.Mesh(geo, mat);
  group.add(wasser);
  const B = new Bau(o.seed ?? 1);
  const FF = lava ? FARBEN[3] : F;
  const st = (p, s, v) => B.teil(brocken(v), { p, s, r: [0, R() * TAU, 0], c: FF.fels, gy: [0, h + 0.4], lage: lava ? LAGE.kruste : LAGE.stein, glow: lava ? 1.2 : 0, licht: 0.25, ton: 0.9 + R() * 0.2, fleck: 0.1 });
  for (let i = 0; i < 4; i++) { // Felsstufe hinter dem Wasser
    const y = (i / 4) * h * 0.82;
    st([(R() - 0.5) * 0.3, y, -0.75], [b * (1.25 - i * 0.12), h * 0.2, 0.62], i % 3);
  }
  for (const sx of [-1, 1]) { // Wangen links und rechts
    st([sx * b * 0.95, 0, -0.35], [0.5, h * 0.42, 0.55], 0);
    st([sx * b * 0.85, h * 0.5, -0.5], [0.42, h * 0.27, 0.5], 1);
    st([sx * b * 0.75, h * 0.9, -0.5], [0.3, 0.2, 0.36], 2);
    if (!lava) B.teil(klump(1, 1), { p: [sx * b * 0.78, h * 1.1, -0.5], s: [0.34, 0.14, 0.34], c: F.kappe, lage: LAGE[F.kappeLage] });
  }
  for (let i = 0; i < 5; i++) { // Gischt am Fuß
    const a = (i / 4 - 0.5) * 1.9;
    B.teil(klump(i % 4, 1), { p: [Math.sin(a) * b * 0.75, 0.05, 0.5 + Math.cos(a) * 0.3], s: [0.2 + R() * 0.1, 0.13, 0.18], c: lava ? [0xff7a1a, 0xffe07a] : [F.wasser[1], 0xffffff], lage: LAGE.schnee, glow: lava ? 2.0 : 0.25, bob: 0.03, phase: i * 11, himmel: 0 });
  }
  const felsGeo = B.fertig();
  const fels = netz(felsGeo, true);
  group.add(fels);
  return {
    group, info: { aufrufe: 2, mitSchatten: 3, dreiecke: idx.length / 3 + felsGeo.userData.dreiecke },
    update(t, dt, env) { takt(t, { region, ...env }); },
    dispose() { group.removeFromParent(); geo.dispose(); mat.dispose(); felsGeo.dispose(); },
  };
}

// ------------------------------------------------------------------ Schwebende Teilchen

/**
 * Fallende Blätter/Blüten/Schnee, steigende Funken/Sporen/Staub oder Glühwürmchen (nur bei Nacht).
 * o: { art, anzahl = 40, bereich: [x0, y0, z0, x1, y1, z1], farben: [hex × 3], groesse, tempo, region }
 * 1 Zeichenaufruf, die Bewegung rechnet der Shader.
 */
export function createSchwebeteilchen(o = {}) {
  const n = o.anzahl ?? 40;
  const R = rng((o.seed ?? 3) + n);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  const saat = new Float32Array(n * 4);
  for (let i = 0; i < saat.length; i++) saat[i] = R();
  geo.setAttribute('aSaat', new THREE.InstancedBufferAttribute(saat, 4));
  geo.instanceCount = n;
  const F = farbenOf(o.region ?? 0);
  const mat = teilchenMaterial(o.art ?? 'blatt', { ...o, farben: o.farben ?? F.teilchen });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  const group = new THREE.Group();
  group.add(mesh);
  return {
    group, mesh, info: { aufrufe: 1, dreiecke: n * 2 },
    update(t, dt, env) { takt(t, env); },
    dispose() { group.removeFromParent(); geo.dispose(); mat.dispose(); },
  };
}

const STIMMUNG = [
  [['bluete', 34, null], ['gluehwurm', 26, [0xfff29a, 0xd8ff8a, 0xffe08a]]],
  [['spore', 40, null], ['gluehwurm', 22, [0x9ffff0, 0xff8ac4, 0xc8b0ff]]],
  [['blatt', 22, null], ['gluehwurm', 44, [0xd8ff6a, 0xa8ff6a, 0xfff29a]]],
  [['funke', 50, null], ['schnee', 30, [0x6a5a60, 0x8a7a80, 0x4a3c44]]],
  [['schnee', 70, null], ['staub', 26, [0xcff2ff, 0xffffff, 0x8fe0ff]]],
  [['staub', 40, null], ['bluete', 26, [0xffb0dc, 0xfff0fa, 0xffe08a]]],
];
const STIMMUNG_STANDARD = [['staub', 30, null], ['gluehwurm', 14, null]];
const ARTEN_TEILCHEN = ['bluete', 'gluehwurm', 'spore', 'blatt', 'funke', 'schnee', 'staub'];
/** Teilchen der Welt: feste Tabelle (0 bis 5), sonst optik.stimmung (Liste aus [art, anzahl, farben|null]), sonst neutral. */
function stimmungOf(region) {
  if (region >= 0 && region < STIMMUNG.length) return STIMMUNG[region];
  const s = Number.isInteger(region) ? optikOf(region).stimmung : null;
  if (Array.isArray(s) && s.length && s.every((e) => Array.isArray(e) && ARTEN_TEILCHEN.includes(e[0]) && Number.isFinite(e[1]))) return s;
  if (s !== undefined && s !== null) warnOnce('stimmung' + region, `Welt ${region}: optik.stimmung ungültig, nehme neutrale Teilchen`);
  return STIMMUNG_STANDARD;
}
/** Die zur Region passenden Teilchen (2 Zeichenaufrufe). bereich: [x0, y0, z0, x1, y1, z1]. */
export function createStimmung(region, bereich = [-5, 0.3, -9, 5, 5, 6]) {
  const group = new THREE.Group();
  const teile = stimmungOf(region).map(([art, anzahl, farben], i) => createSchwebeteilchen({ art, anzahl, farben: farben ?? undefined, bereich: art === 'gluehwurm' ? [bereich[0], 0.4, bereich[2], bereich[3], 1.8, bereich[5]] : bereich, region, seed: i + 1 }));
  for (const tl of teile) group.add(tl.group);
  return {
    group, info: { aufrufe: teile.length },
    update(t, dt, env) { takt(t, { region, ...env }); },
    dispose() { group.removeFromParent(); for (const tl of teile) tl.dispose(); },
  };
}
