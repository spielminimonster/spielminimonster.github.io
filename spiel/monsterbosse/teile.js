// Bauteile für die Monster-Bosse (public/monsterbosse/*.js): Hörner, Krallen, Zahnreihen, Stachelfelder, Schuppen,
// glühende Schlitzaugen, Risse, Flughäute. Alles, was hier entsteht, gehört dem einen Boss: eigene Formen (werden von
// rig.api.dispose() freigegeben), Materialien nur aus dem Gerüst (rig.M, rig.glowM ...), damit Treffer-Blitz, Wut und
// Silhouette wirken. Viele gleiche Kleinteile (Zähne, Stacheln, Schuppen) laufen als EIN Sammel-Teil (InstancedMesh):
// viel Detail, wenig Rechenzeit.

import { THREE, GEO, add, group } from '../kit.js';

const vec = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const Z_AXIS = new THREE.Vector3(0, 0, 1);
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpQ2 = new THREE.Quaternion();
const tmpP = new THREE.Vector3();
const tmpS = new THREE.Vector3();
const tmpD = new THREE.Vector3();

export const HPI = Math.PI / 2;
export const sanft = (x) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};

/** Zufallszahlen mit festem Startwert, damit jeder Boss immer gleich aussieht. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Unförmiger Klumpen (Fels, Fleisch, Panzer): eine Kugel mit Beulen. kantig = harte Flächen (Fels, Eis, Chitin),
 * sonst weich. Größe über scale am Mesh; `amp` ist die Stärke der Beulen, `freq` ihre Feinheit.
 */
export function klumpen({ seed = 1, amp = 0.16, freq = 1, kantig = true, detail = 3 } = {}) {
  const g = kantig ? new THREE.IcosahedronGeometry(1, detail) : new THREE.SphereGeometry(1, 30, 22);
  const p = g.attributes.position;
  const rnd = rng(seed * 7919 + 13);
  const K = [];
  for (let i = 0; i < 5; i++) K.push([rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 6.283]);
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let n = 0;
    let f = 2.4 * freq;
    let a = 1;
    let tot = 0;
    for (const k of K) {
      n += a * Math.sin((v.x * k[0] + v.y * k[1] + v.z * k[2]) * f + k[3]);
      tot += a;
      f *= 1.65;
      a *= 0.62;
    }
    const d = 1 + (amp * n) / tot;
    p.setXYZ(i, v.x * d, v.y * d, v.z * d);
  }
  g.computeVertexNormals();
  return g;
}

/** Klumpen gleich als Teil anhängen. */
export function brocken(parent, material, pos, scale, opts = {}, rot = [0, 0, 0]) {
  return add(parent, klumpen(opts), material, pos, scale, rot);
}

/**
 * Schlauch, der dünner wird (Horn, Kralle, Schwanz, Fangarm, Bein): Punkte der Mittellinie, Radius am Anfang und am Ende.
 * `form(u)` darf den Radius frei bestimmen (u = 0 Anfang … 1 Ende).
 */
export function kegelrohr(pts, r0, r1, { seg = 22, rund = 7, form = null } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts.map(vec));
  const g = new THREE.TubeGeometry(curve, seg, 1, rund, false);
  const p = g.attributes.position;
  const c = new THREE.Vector3();
  const v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const u = i / seg;
    curve.getPointAt(u, c);
    const r = form ? form(u) : r0 + (r1 - r0) * u;
    for (let j = 0; j <= rund; j++) {
      const k = i * (rund + 1) + j;
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c);
      p.setXYZ(k, v.x, v.y, v.z);
    }
  }
  g.computeBoundingSphere();
  return g;
}

/** Horn, Kralle, Schwanz … gleich als Teil anhängen. */
export function horn(parent, material, pts, r0, r1 = 0.008, opts = {}) {
  const m = new THREE.Mesh(kegelrohr(pts, r0, r1, opts), material);
  m.castShadow = true;
  parent.add(m);
  return m;
}

/** Viele gleiche Teile als ein Sammel-Teil. items: [{ p, d (Richtung der y-Achse), s: [x,y,z] | Zahl, roll }] */
export function schwarm(parent, geo, material, items) {
  const m = new THREE.InstancedMesh(geo, material, items.length);
  items.forEach((it, i) => {
    tmpD.set(it.d ? it.d[0] : 0, it.d ? it.d[1] : 1, it.d ? it.d[2] : 0).normalize();
    tmpQ.setFromUnitVectors(Y_AXIS, tmpD);
    if (it.roll) tmpQ.multiply(tmpQ2.setFromAxisAngle(Y_AXIS, it.roll));
    if (typeof it.s === 'number') tmpS.setScalar(it.s);
    else tmpS.set(it.s[0], it.s[1], it.s[2]);
    tmpP.set(it.p[0], it.p[1], it.p[2]);
    m.setMatrixAt(i, tmpM.compose(tmpP, tmpQ, tmpS));
  });
  m.instanceMatrix.needsUpdate = true;
  m.castShadow = true;
  m.computeBoundingSphere();
  parent.add(m);
  return m;
}

/** Stacheln/Zähne/Dornen: Fuß bei p, Spitze in Richtung d. list: [{ p, d, r, l }] */
export function dornen(parent, material, list) {
  return schwarm(
    parent,
    GEO.cone,
    material,
    list.map((o) => {
      const d = vec(o.d).normalize();
      return { p: [o.p[0] + (d.x * o.l) / 2, o.p[1] + (d.y * o.l) / 2, o.p[2] + (d.z * o.l) / 2], d: [d.x, d.y, d.z], s: [o.r, o.l, o.r] };
    }),
  );
}

/**
 * Zahnreihe auf einem Bogen in der x-z-Ebene: Mitte c, Halbachsen rx/rz, von Winkel a0 bis a1 (0 = vorn, +z).
 * hoch = 1 Zähne zeigen nach oben, -1 nach unten. Jeder zweite Zahn ist etwas kürzer, `wild` streut Länge und Neigung.
 */
export function zahnreihe(parent, material, { c = [0, 0, 0], rx = 0.3, rz = 0.3, a0 = -1.2, a1 = 1.2, n = 9, l = 0.16, r = 0.04, hoch = 1, wild = 0.35, seed = 3, aus = 0.12 } = {}) {
  const rnd = rng(seed);
  const list = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1);
    const sx = Math.sin(a);
    const sz = Math.cos(a);
    const len = l * (i % 2 ? 0.72 : 1) * (1 + (rnd() - 0.5) * wild);
    list.push({ p: [c[0] + sx * rx, c[1], c[2] + sz * rz], d: [sx * aus + (rnd() - 0.5) * wild * 0.3, hoch, sz * aus], r: r * (0.85 + rnd() * 0.3), l: len });
  }
  return dornen(parent, material, list);
}

/**
 * Punkte gleichmäßig auf einer Ei-Form (Mitte c, Halbachsen r): ruft je Punkt fn(pos, normale, i) auf.
 * `wo(n)` wählt aus, wo (n = Richtung vom Mittelpunkt, Länge 1), z. B. (n) => n[1] > 0.2 nur oben.
 */
export function aufEi(c, r, n, fn, wo = null, seed = 1) {
  const rnd = rng(seed);
  const off = rnd() * 6.283;
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const rad = Math.sqrt(1 - y * y);
    const th = i * 2.399963 + off;
    const dir = [Math.cos(th) * rad, y, Math.sin(th) * rad];
    if (wo && !wo(dir)) continue;
    const nx = dir[0] / r[0];
    const ny = dir[1] / r[1];
    const nz = dir[2] / r[2];
    const nl = Math.hypot(nx, ny, nz) || 1;
    fn([c[0] + dir[0] * r[0], c[1] + dir[1] * r[1], c[2] + dir[2] * r[2]], [nx / nl, ny / nl, nz / nl], i, rnd);
  }
}

/** Stachelfeld auf einer Ei-Form. l/r dürfen Funktionen (rnd, normale) => Zahl sein. */
export function stachelfeld(parent, material, c, r, n, { l = 0.25, rad = 0.05, wo = null, seed = 1, neig = [0, 0, 0] } = {}) {
  const list = [];
  aufEi(
    c,
    r,
    n,
    (p, nor, i, rnd) => {
      const len = typeof l === 'function' ? l(rnd, nor) : l * (0.7 + rnd() * 0.6);
      const ra = typeof rad === 'function' ? rad(rnd, nor) : rad * (0.8 + rnd() * 0.4);
      list.push({ p, d: [nor[0] + neig[0], nor[1] + neig[1], nor[2] + neig[2]], r: ra, l: len });
    },
    wo,
    seed,
  );
  return list.length ? dornen(parent, material, list) : null;
}

/** Schuppen/Platten/Warzen auf einer Ei-Form: flache Stücke, die auf der Haut liegen. */
export function schuppen(parent, material, c, r, n, { size = 0.1, flach = 0.3, wo = null, seed = 1, geo = GEO.sph, hoch = 0 } = {}) {
  const items = [];
  aufEi(
    c,
    r,
    n,
    (p, nor, i, rnd) => {
      const s = size * (0.7 + rnd() * 0.6);
      items.push({ p: [p[0] + nor[0] * hoch, p[1] + nor[1] * hoch, p[2] + nor[2] * hoch], d: nor, s: [s, s * flach, s * (0.8 + rnd() * 0.5)], roll: rnd() * 6.283 });
    },
    wo,
    seed,
  );
  return items.length ? schwarm(parent, geo, material, items) : null;
}

/** Glühende (oder dunkle) Risse auf einer Ei-Form: gezackte Linien aus kurzen Balken, als ein Sammel-Teil. */
export function risse(parent, material, c, r, n, { len = 5, schritt = 0.16, dick = 0.03, wo = null, seed = 1, hoch = 0.012 } = {}) {
  const rnd = rng(seed * 31 + 7);
  const items = [];
  const punkt = (th, ph) => {
    const d = [Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th)];
    return { d, p: new THREE.Vector3(c[0] + d[0] * r[0] * (1 + hoch), c[1] + d[1] * r[1] * (1 + hoch), c[2] + d[2] * r[2] * (1 + hoch)) };
  };
  let versuche = 0;
  let fertig = 0;
  while (fertig < n && versuche++ < n * 20) {
    let th = (rnd() - 0.5) * 6.283;
    let ph = 0.35 + rnd() * 2.3;
    let a = punkt(th, ph);
    if (wo && !wo(a.d)) continue;
    fertig++;
    let richt = rnd() * 6.283;
    for (let k = 0; k < len; k++) {
      richt += (rnd() - 0.5) * 1.9;
      th += (Math.cos(richt) * schritt) / Math.max(0.35, Math.sin(ph));
      ph = Math.min(2.9, Math.max(0.2, ph + Math.sin(richt) * schritt));
      const b = punkt(th, ph);
      const d = b.p.clone().sub(a.p);
      const l = d.length();
      const w = dick * (1 - (k / len) * 0.6);
      items.push({ p: [(a.p.x + b.p.x) / 2, (a.p.y + b.p.y) / 2, (a.p.z + b.p.z) / 2], d: [d.x, d.y, d.z], s: [w, l * 1.08, w] });
      a = b;
    }
  }
  const m = schwarm(parent, GEO.box, material, items);
  m.castShadow = false;
  return m;
}

/**
 * Böses Auge: dunkle Höhle, glühender Schlitz, senkrechte Pupille. Kommt in rig.eyes (blinzelt, wird bei Wut rot).
 * neig > 0 kippt das innere Ende nach unten (grimmig) für das rechte Auge; für das linke -neig geben.
 */
export function glutauge(rig, parent, pos, r, color, { neig = 0, dir = [0, 0, 1], pupille = true, hoehle = true, stark = 1.6, hoch = 0.5 } = {}) {
  const g = group(parent, pos);
  g.quaternion.setFromUnitVectors(Z_AXIS, vec(dir).normalize());
  g.rotateZ(neig);
  if (hoehle) add(g, GEO.sph, rig.black, [0, 0, -r * 0.3], [r * 1.3, r * (hoch + 0.35), r * 0.5]).castShadow = false;
  const blick = group(g); // nur dieses Teil blinzelt
  add(blick, GEO.sph, rig.eyeM(color, stark), [0, 0, 0], [r, r * hoch, r * 0.42]).castShadow = false;
  if (pupille) add(blick, GEO.sph, rig.black, [0, 0, r * 0.34], [r * 0.13, r * hoch * 0.92, r * 0.13]).castShadow = false;
  rig.eyes.push(blick);
  return g;
}

/**
 * Flughaut in der x-y-Ebene: Umriss aus Punkten [x, y]; zwischen den Punkten ab Index `bucht0` hängt die Haut nach innen
 * durch (Fledermaus-Zacken). Braucht ein Material mit side: THREE.DoubleSide.
 */
export function flughaut(pts, { bucht0 = 1, tief = 0.22 } = {}) {
  const s = new THREE.Shape();
  s.moveTo(pts[0][0], pts[0][1]);
  let cx = 0;
  let cy = 0;
  for (const p of pts) {
    cx += p[0] / pts.length;
    cy += p[1] / pts.length;
  }
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    if (i > bucht0) {
      const mx = (a[0] + b[0]) / 2;
      const my = (a[1] + b[1]) / 2;
      s.quadraticCurveTo(mx + (cx - mx) * tief * 2, my + (cy - my) * tief * 2, b[0], b[1]);
    } else s.lineTo(b[0], b[1]);
  }
  s.closePath();
  return new THREE.ShapeGeometry(s, 6);
}

/** Aufsteigende Teilchen (Funken, Blasen, Rauch): gibt update(uhr) zurück. Jedes Teilchen ist ein kleines eigenes Teil. */
export function teilchen(parent, material, n, { geo = GEO.octa, c = [0, 0, 0], breit = [0.8, 0.5], hoch = 1.6, size = 0.05, tempo = 0.35, seed = 5, wackel = 0.12 } = {}) {
  const rnd = rng(seed);
  const list = [];
  for (let i = 0; i < n; i++) {
    const m = add(parent, geo, material, c, size);
    m.castShadow = false;
    list.push({ m, off: rnd(), x: (rnd() - 0.5) * 2 * breit[0], z: (rnd() - 0.5) * 2 * breit[1], s: size * (0.6 + rnd() * 0.8), w: rnd() * 6.283, v: 0.7 + rnd() * 0.6 });
  }
  return (uhr, staerke = 1) => {
    for (const o of list) {
      const u = (((uhr * tempo * o.v + o.off) % 1) + 1) % 1;
      o.m.position.set(c[0] + o.x + Math.sin(u * 7 + o.w) * wackel, c[1] + u * hoch, c[2] + o.z + Math.cos(u * 5 + o.w) * wackel);
      o.m.scale.setScalar(o.s * Math.sin(u * Math.PI) * staerke);
      o.m.rotation.set(u * 5 + o.w, u * 7, 0);
    }
  };
}

/** Wie stark gerade gebrüllt (0..1) und zugeschlagen wird: aus den Angaben, die das Gerüst an custom(s) reicht. */
export function gebaerde(s) {
  const p = s.gp || 0;
  // Auftritt: `komm` läuft von 1 (noch unterwegs) auf 0 (angekommen), danach wird gebrüllt. Akt-Wechsel: `wandel` 0..1..0.
  const ein = s.ein || 0.18;
  const nach = s.geste === 'auftritt' ? Math.min(1, Math.max(0, (p - ein) / (1 - ein))) : 0;
  const komm = s.geste === 'auftritt' ? 1 - sanft(p / ein) : 0;
  const wandel = s.geste === 'wandel' ? sanft((p - 0.3) / 0.2) * (1 - sanft((p - 0.8) / 0.2)) : 0;
  const bruell =
    s.geste === 'bruellen' ? Math.sin(Math.min(1, p / 0.9) * Math.PI)
    : s.geste === 'lachen' ? 0.5 * Math.abs(Math.sin(s.t * 10))
    : s.geste === 'auftritt' ? Math.sin(Math.min(1, Math.max(0, (nach - 0.25) / 0.65)) * Math.PI)
    : wandel;
  const droh = s.geste === 'drohen' ? sanft(p / 0.4) * (1 - sanft((p - 0.55) / 0.15)) : 0;
  // Angriff: ausholen bis 45 %, Schlag bei 55 %, danach lösen
  const aushol = s.geste === 'angriff' ? sanft(p / 0.4) * (1 - sanft((p - 0.45) / 0.1)) : 0;
  const schlag = s.geste === 'angriff' ? sanft((p - 0.45) / 0.1) * (1 - sanft((p - 0.7) / 0.3)) : 0;
  return { bruell, droh, aushol, schlag, komm, wandel };
}

export { THREE, GEO, add, group };


/**
 * Schadensstufen und Wut für custom(s): `knacks` 0..1 (unter 75 % Leben), `bruch` 0..1 (unter 50 %), `wrack` 0..1 (unter 25 %),
 * `wut` 0..1 (Wut-Modus), `flacker` (unruhiges Glut-Flackern für kaputte Stellen, 0..1), `krampf` (kurzes Zusammenzucken, ab `bruch`).
 */
export function zustand(s) {
  const knacks = s.wund1 || 0;
  const bruch = s.wund2 || 0;
  const wrack = s.wund3 || 0;
  const wut = s.rageK || 0;
  const flacker = 0.5 + 0.5 * Math.sin(s.t * 23) * Math.sin(s.t * 7.3 + 1);
  const krampf = bruch * Math.max(0, Math.sin(s.t * 0.9 + 1)) ** 20 * (1 - wut);
  return { knacks, bruch, wrack, wut, flacker, krampf };
}

/** Teil bricht unter `schwelle` Lebensanteil ab (verschwindet); `stumpf` (falls gegeben) erscheint dafür. */
export function brichtAb(rig, schwelle, teil, stumpf) {
  rig.hurtAt(schwelle, teil, true);
  if (stumpf) rig.hurtAt(schwelle, stumpf);
  return teil;
}
