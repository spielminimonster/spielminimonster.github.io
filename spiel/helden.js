// Die neuen Spieler-Monster ("Helden"): richtige kleine Monster mit Kopf, Kiefer, Armen mit Klauen, Beinen, Schwanz,
// Hörnern, Stacheln und Flügeln statt der glatten Bohnen. Wird von monsters.js gerufen (createMonster), wenn der
// Schalter MONSTER_NEU an ist (aus mit ?monsterneu=0). Der alte Bau in monsters.js bleibt unverändert erhalten.
//
// Zuordnung wie bisher, rein aus den Spielerdaten: look 0..4 = Art, element 0..4 = Farbe + Zeichen, stage 1..5 = Ausbau.
//   0 Kugel  -> Drako      rundlicher Drachen-Welpe, großer Kopf, zwei große Augen
//   1 Zapfen -> Zyklop     hoch, spitzer Kopf, EIN Riesenauge, lange Arme
//   2 Fladen -> Breitmaul  breit und flach, Riesenmaul mit Hauern, Augen weit auseinander, dicke Fäuste
//   3 Birne  -> Saurier    schwerer Unterleib, kleiner Kopf auf Hals, dicker Schwanz
//   4 Bohne  -> Schlängler schlank, hoch, seitlich gebogen, langer Ringelschwanz
// Stufen: 1 Jungtier · 2 Hörner · 3 Stacheln + Fangzähne · 4 Flügel · 5 große Flügel, Ring, Aura.
//
// Aufbau einer Figur (jedes starre Glied höchstens zwei Netze: Haut im Körper-Material, Rest mit Punktfarben):
//   group ─ Sockel
//         ─ rig (Sprung, Größe) ─ Beine (stehen)
//                               ─ body (wippt, lehnt) ─ Rumpf, Schwanz, Flügel, Arme, Rüstung, Kette
//                                                     ─ kopf (nickt, schaut) ─ Schädel, Kiefer, Augen, Helm, Hut, Zeichen
// Befestigungspunkte je Art stehen im Bauplan unter `a` (Helm, Brust, Hals, Hand, Rücken, Kopf oben).
// fig.anker gibt spezial.js (Skins, Laserschwert) und waffenfx.js (Schwung) Körper, Waffenarm, Maße und Haut-Netze.

import { THREE, PAL, GEO, mat, glow, add, group, monsterFarbe } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { createItem } from './items.js';
import { kegelrohr, flughaut } from './monsterbosse/teile.js';

const PI = Math.PI;
// Sparsame Grundformen (die Figuren sind im Stream etwa 100 Bildpunkte hoch)
const G = {
  sph: new THREE.SphereGeometry(1, 20, 14),
  klein: new THREE.SphereGeometry(1, 10, 7),
  cone: new THREE.ConeGeometry(1, 1, 9),
};
const Y_AXIS = new THREE.Vector3(0, 1, 0);
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpC = new THREE.Color();
const tmpV = new THREE.Vector3();

// --- Teile-Listen: [Form, Ort, Größe, Drehung | Quaternion, Farbe]. Farbe 'haut' = Körper-Material, sonst Punktfarbe. ---
/** Ei-Form (glatt). */
const E = (pos, r, farbe = 'haut', rot = [0, 0, 0]) => [G.sph, pos, r, rot, farbe];
/** Ei-Form (klein, grob). */
const e = (pos, r, farbe = 'haut', rot = [0, 0, 0]) => [G.klein, pos, r, rot, farbe];
/** Dorn/Kralle/Zahn: Fuß bei p, Spitze in Richtung d, Radius r, Länge l; flach < 1 drückt ihn platt. */
function D(p, d, r, l, farbe = 'knochen', flach = 1) {
  tmpV.set(d[0], d[1], d[2]).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(Y_AXIS, tmpV);
  return [G.cone, [p[0] + (tmpV.x * l) / 2, p[1] + (tmpV.y * l) / 2, p[2] + (tmpV.z * l) / 2], [r, l, r * flach], q, farbe];
}
/** Schlauch, der dünner wird (Arm, Schwanz, Horn). */
const R = (pts, r0, r1, farbe = 'haut', o = {}) => [kegelrohr(pts, r0, r1, { seg: o.seg ?? 10, rund: o.rund ?? 8, form: o.form ?? null }), [0, 0, 0], 1, [0, 0, 0], farbe];
/** Drehkörper aus [Radius, Höhe]-Punkten, in z um `tief` gestaucht; `bieg(y)` versetzt seitlich. */
function L(profil, tief = 1, farbe = 'haut', bieg = null) {
  const g = new THREE.LatheGeometry(profil.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), 22);
  if (bieg) {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + bieg(p.getY(i)));
  }
  return [g, [0, 0, 0], [1, 1, tief], [0, 0, 0], farbe];
}
const beide = (fn) => [...fn(-1), ...fn(1)];

const geoCache = new Map();
function schmelze(parts, pal) {
  if (!parts.length) return null;
  const list = parts.map(([geo, pos, scale, rot, farbe]) => {
    const c = geo.index ? geo.toNonIndexed() : geo.clone();
    const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
    if (rot.isQuaternion) tmpQ.copy(rot);
    else tmpQ.setFromEuler(tmpE.set(rot[0], rot[1], rot[2]));
    tmpM.compose(new THREE.Vector3(pos[0], pos[1], pos[2]), tmpQ, new THREE.Vector3(s[0], s[1], s[2]));
    c.applyMatrix4(tmpM);
    if (pal) {
      tmpC.setHex(typeof farbe === 'number' ? farbe : pal[farbe] ?? 0xff00ff);
      const n = c.attributes.position.count;
      const a = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        a[i * 3] = tmpC.r;
        a[i * 3 + 1] = tmpC.g;
        a[i * 3 + 2] = tmpC.b;
      }
      c.setAttribute('color', new THREE.BufferAttribute(a, 3));
    }
    return c;
  });
  const g = mergeGeometries(list);
  g.computeBoundingSphere();
  return g;
}
/** Ein Glied: { haut, bunt } – beide Netze gemerkt (Haut je Form, Buntes je Form und Farbsatz). */
function glied(key, pal, make) {
  const kh = key + '|h';
  const kb = key + '|' + pal.id;
  const kg = key + '|g';
  if (!geoCache.has(kh) || !geoCache.has(kb)) {
    const parts = make();
    if (!geoCache.has(kh)) geoCache.set(kh, schmelze(parts.filter((p) => p[4] === 'haut'), null));
    if (!geoCache.has(kb)) geoCache.set(kb, schmelze(parts.filter((p) => p[4] !== 'haut' && p[4] !== 'glut'), pal));
    if (!geoCache.has(kg)) geoCache.set(kg, schmelze(parts.filter((p) => p[4] === 'glut'), null));
  }
  return { haut: geoCache.get(kh), bunt: geoCache.get(kb), glut: geoCache.get(kg) };
}
function einzeln(key, make) {
  let g = geoCache.get(key);
  if (!g) geoCache.set(key, (g = make()));
  return g;
}

// ---------------------------------------------------------------------------------------------
// Baupläne der fünf Arten. Maße in Figur-Einheiten, Füße auf y = 0, Blick nach +z.
// Kopf-Teile stehen im Kopf-Maß (Ursprung = Halsgelenk), Kiefer-Teile im Kiefer-Maß, Arm-Teile im Arm-Maß (Schulter),
// Schwanz-Teile im Schwanz-Maß. Jede Funktion bekommt die Stufe (1..5).
// ---------------------------------------------------------------------------------------------
const lerp = (a, b, k) => a + (b - a) * k;
/** Radius eines Profils in Höhe y (linear dazwischen). */
function rProfil(profil, y) {
  if (y <= profil[0][1]) return profil[0][0];
  for (let i = 1; i < profil.length; i++) {
    if (y <= profil[i][1]) return lerp(profil[i - 1][0], profil[i][0], (y - profil[i - 1][1]) / (profil[i][1] - profil[i - 1][1] || 1));
  }
  return profil[profil.length - 1][0];
}
/** Kopie einer Item-Form, waagerecht an den Körper geschmiegt: form(y) → [Faktor für x/z, Versatz in x]. Je Schlüssel einmal. */
const geschmiegt = new Map();
function anschmiegen(geo, key, form) {
  const k = geo.uuid + '|' + key;
  let g = geschmiegt.get(k);
  if (!g) {
    g = geo.clone();
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const [f, dx] = form(pos.getY(i));
      pos.setXYZ(i, pos.getX(i) * f + dx, pos.getY(i), pos.getZ(i) * f);
    }
    pos.needsUpdate = true;
    g.computeBoundingSphere();
    g.computeBoundingBox();
    geschmiegt.set(k, g);
  }
  return g;
}
/** z der Vorderseite eines Eis (Mitte c, Halbachsen r) an der Stelle x, y. */
const eiVorn = (c, r, x, y) => c[2] + r[2] * Math.sqrt(Math.max(0.02, 1 - ((x - c[0]) / r[0]) ** 2 - ((y - c[1]) / r[1]) ** 2));
/** Waagerechter Radius eines Eis in Höhe y. */
const eiR = (c, r, y) => r[0] * Math.sqrt(Math.max(0.02, 1 - ((y - c[1]) / r[1]) ** 2));

/** Zehen- oder Fingerkrallen: n Dornen nebeneinander. */
const krallen = (p, n, breit, r, l, d = [0, -0.25, 1], farbe = 'knochen') =>
  Array.from({ length: n }, (_, i) => {
    const k = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    return D([p[0] + k * breit, p[1], p[2]], [d[0] + k * 0.35, d[1], d[2]], r, l, farbe);
  });
/** Bauchplatten: n flache Schuppen übereinander auf der Vorderseite des Rumpfs. */
const bauchplatten = (profil, tief, y0, y1, n, breit = 0.6, z0 = 0) =>
  Array.from({ length: n }, (_, i) => {
    const y = lerp(y0, y1, n === 1 ? 0.5 : i / (n - 1));
    const r = rProfil(profil, y);
    return E([0, y, z0 + r * tief * 0.57], [r * breit, ((y1 - y0) / (n - 1 || 1)) * 1.1, r * tief * 0.47], 'bauch');
  });
/** Rückenstacheln entlang des Rumpfs (ab Stufe 3). */
const rueckenstacheln = (profil, tief, ys, gross = 1, bieg = null, farbe = 'knochen') =>
  ys.map((y, i) => D([bieg ? bieg(y) : 0, y, -rProfil(profil, y) * tief * 0.92], [0, 0.55, -1], 0.05 * gross, (0.15 - i * 0.012) * gross, farbe, 0.6));

/** Flecken auf Rücken und Seiten des Rumpfs: [Winkel (0 = hinten), Höhe, Größe] – flache Scheiben auf der Haut. */
const flecken = (profil, tief, liste, bieg = null, farbe = 'dunkel') =>
  liste.map(([w, y, g]) => {
    const r = rProfil(profil, y) * 0.99;
    return [G.klein, [(bieg ? bieg(y) : 0) + Math.sin(w) * r, y, -Math.cos(w) * r * tief], [g, g * 1.2, Math.max(0.012, g * 0.3)], [0, Math.atan2(Math.sin(w), -Math.cos(w)), 0], farbe];
  });
/** Fleck auf einem Ei (Mitte c, Halbachsen r) in Richtung dir: flache Scheibe auf der Oberfläche (Wange, Stirnzeichen, Muster). */
const Z_AXIS = new THREE.Vector3(0, 0, 1);
function fleck(c, r, dir, g, farbe = 'dunkel', hoch = 1) {
  const d = new THREE.Vector3(dir[0], dir[1], dir[2]).normalize();
  const n = new THREE.Vector3(d.x / r[0], d.y / r[1], d.z / r[2]).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(Z_AXIS, n);
  return [G.klein, [c[0] + r[0] * d.x * 0.985, c[1] + r[1] * d.y * 0.985, c[2] + r[2] * d.z * 0.985], [g, g * hoch, Math.max(0.012, g * 0.3)], q, farbe];
}
/** Ringe um einen Schlauch (Horn, Schwanz): ks = Stellen 0..1 entlang der Punkte. */
function ringe(pts, r0, r1, ks, farbe = 'dunkel', dick = 0.02) {
  const P = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const len = [];
  let tot = 0;
  for (let i = 1; i < P.length; i++) { len.push(P[i].distanceTo(P[i - 1])); tot += len[i - 1]; }
  return ks.map((k) => {
    let s = k * tot, i = 0;
    while (i < len.length - 1 && s > len[i]) { s -= len[i]; i++; }
    const pos = P[i].clone().lerp(P[i + 1], Math.min(1, s / len[i]));
    const q = new THREE.Quaternion().setFromUnitVectors(Y_AXIS, P[i + 1].clone().sub(P[i]).normalize());
    const r = lerp(r0, r1, k) * 1.12;
    return [G.klein, [pos.x, pos.y, pos.z], [r, Math.max(0.008, Math.min(dick, r * 0.5)), r], q, farbe];
  });
}

const ARTEN = [
  // ------------------------------------------------------------------ 0 Drako
  (st) => {
    const profil = [[0.07, 0.09], [0.17, 0.12], [0.25, 0.2], [0.275, 0.3], [0.26, 0.4], [0.22, 0.48], [0.17, 0.55], [0.12, 0.61], [0.07, 0.65]];
    const tief = 0.9;
    const sk = [0, 0.22, 0.02];
    const sr = [0.33, 0.28, 0.29];
    const hg = st >= 5 ? 1.3 : st >= 4 ? 1.15 : 1;
    const eyeY = 0.2;
    const eyeX = 0.155;
    const eyeR = 0.118;
    const horn = (s) => [[s * 0.17, 0.43, -0.03], [s * 0.28, 0.52 * hg, -0.09], [s * 0.31, 0.64 * hg, -0.09], [s * 0.26, 0.74 * hg, -0.02]];
    const tail = [[0, 0, 0], [0.1, -0.07, -0.17], [0.27, -0.09, -0.23], [0.41, 0, -0.17], [0.47, 0.15, -0.09]];
    return {
      name: 'Drako',
      profil, tief,
      beine: () => beide((s) => [
        E([s * 0.14, 0.15, 0], [0.095, 0.14, 0.11]),
        E([s * 0.15, 0.055, 0.09], [0.09, 0.055, 0.13]),
        ...krallen([s * 0.15, 0.035, 0.2], 3, 0.05, 0.024, 0.06),
      ]),
      rumpf: () => [
        L(profil, tief),
        ...bauchplatten(profil, tief, 0.17, 0.47, 5),
        ...flecken(profil, tief, [[0.75, 0.33, 0.05], [-0.8, 0.27, 0.04], [1.25, 0.24, 0.035], [-1.3, 0.38, 0.045], [0.45, 0.46, 0.035], [-0.5, 0.45, 0.03]]),
        ...(st >= 3 ? rueckenstacheln(profil, tief, [0.26, 0.37, 0.48], st >= 5 ? 1.2 : 1) : rueckenstacheln(profil, tief, [0.3, 0.42], 0.55, null, 'dunkel')),
        ...(st >= 3 ? flecken(profil, tief, [[0.32, 0.32, 0.022], [-0.32, 0.32, 0.022], [0.3, 0.43, 0.02], [-0.3, 0.43, 0.02]], null, 'glut') : []),
      ],
      kopfP: [0, 0.56, 0.03],
      kopf: () => [
        E(sk, sr),
        E([0, 0.1, 0.25], [0.15, 0.085, 0.12]), // Schnauze
        E([0, 0.06, 0.23], [0.125, 0.03, 0.11], 'maul'),
        D([0.06, 0.068, 0.335], [0, -1, 0.1], 0.014, 0.032), // ein frecher Einzelzahn
        fleck(sk, sr, [0, 0.62, -0.7], 0.07), fleck(sk, sr, [0.5, 0.75, -0.3], 0.05), fleck(sk, sr, [-0.55, 0.6, -0.5], 0.045), fleck(sk, sr, [0.25, 0.3, -0.9], 0.04),
        fleck(sk, sr, [0, 0.74, 0.62], st >= 3 ? 0.04 : 0.028, st >= 3 ? 'glut' : 'bauch', 1.5), // Stirnzeichen
        ...beide((s) => [
          e([s * 0.045, 0.135, 0.352], [0.017, 0.013, 0.012], 'tinte'), // Nüstern
          E([s * eyeX, eyeY + eyeR * 1.12, eiVorn(sk, sr, eyeX, eyeY + eyeR) - 0.02], [eyeR * 0.8, eyeR * 0.2, eyeR * 0.6], 'dunkel', [0.25, 0, s * 0.2]), // Braue
          fleck(sk, sr, [s * 0.66, -0.38, 0.65], 0.05, 'wange', 0.7),
          [G.cone, [s * 0.36, 0.33, -0.06], [0.075, 0.22, 0.03], [0, 0, -s * 1.05], 'haut'], // Ohrflosse
          [G.cone, [s * 0.355, 0.33, -0.045], [0.045, 0.15, 0.02], [0, 0, -s * 1.05], 'bauch'],
          [G.cone, [s * 0.36, 0.22, -0.06], [0.045, 0.14, 0.02], [0, 0, -s * 1.5], 'haut'],
          ...(st >= 2 ? [R(horn(s), 0.055 * hg, 0.006, 'knochen'), ...ringe(horn(s), 0.055 * hg, 0.006, [0.2, 0.42], 'dunkel')] : [e([s * 0.17, 0.47, -0.03], [0.045, 0.04, 0.045], 'knochen')]),
          ...(st >= 3 ? [D([s * 0.095, 0.06, 0.33], [0, -1, 0.15], 0.02, 0.055)] : []),
        ]),
        ...(st >= 3 ? [D([0, 0.49, -0.04], [0, 1, -0.45], 0.045, 0.11, 'knochen', 0.6), D([0, 0.45, -0.17], [0, 0.8, -0.8], 0.045, 0.1, 'knochen', 0.6)] : []),
      ],
      kieferP: [0, 0.07, 0.1],
      kiefer: () => [
        E([0, -0.025, 0.13], [0.125, 0.045, 0.115]),
        e([0, 0.002, 0.12], [0.075, 0.018, 0.075], 'zunge'),
        ...beide((s) => [D([s * 0.06, 0.005, 0.215], [0, 1, 0], 0.016, 0.035)]),
      ],
      augen: { xs: [-eyeX, eyeX], y: eyeY, z: eiVorn(sk, sr, eyeX, eyeY), r: eyeR },
      armP: [0.235, 0.47, 0.04],
      arm: (s) => [
        E([0, 0, 0], [0.06, 0.06, 0.06]),
        R([[0, 0, 0], [s * 0.05, -0.09, 0.02], [s * 0.06, -0.18, 0.07]], 0.055, 0.045),
        E([s * 0.065, -0.21, 0.09], [0.058, 0.054, 0.058]),
        e([s * 0.062, -0.165, 0.065], [0.052, 0.016, 0.052], 'dunkel', [0.4, 0, 0]),
        ...krallen([s * 0.065, -0.245, 0.13], 3, 0.03, 0.016, 0.05, [0, -0.7, 1]),
      ],
      hand: [0.065, -0.21, 0.09],
      schwanzP: [0, 0.18, -0.16],
      schwanz: () => [
        R(tail, 0.1, 0.03, 'haut', { seg: 14 }),
        ...ringe(tail, 0.1, 0.03, [0.45, 0.62, 0.78], 'dunkel'),
        ...(st >= 3 ? [D([0.2, -0.02, -0.21], [0, 1, -0.5], 0.035, 0.08, 'knochen', 0.6), D([0.33, 0.0, -0.21], [0.2, 1, -0.4], 0.03, 0.07, 'knochen', 0.6)] : []),
      ],
      spitze: [0.47, 0.17, -0.09],
      a: { top: sk[1] + sr[1], kopfM: sk, kopfR: sr, helmY: eyeY + eyeR * 1.12, brust: [0.14, 0.46], halsY: 0.52, schulterY: 0.47, rueckenY: 0.45, breit: 0.275 },
    };
  },
  // ------------------------------------------------------------------ 1 Zyklop
  (st) => {
    const profil = [[0.07, 0.08], [0.14, 0.1], [0.2, 0.17], [0.225, 0.27], [0.215, 0.38], [0.19, 0.48], [0.155, 0.57], [0.11, 0.64], [0.06, 0.68]];
    const tief = 0.9;
    const sk = [0, 0.21, 0.02];
    const sr = [0.27, 0.26, 0.255];
    const hg = st >= 5 ? 1.3 : st >= 4 ? 1.15 : 1;
    const eyeY = 0.225;
    const eyeR = 0.122;
    const horn = (s) => [[s * 0.14, 0.42, 0], [s * 0.24, 0.47 * hg, -0.03], [s * 0.27, 0.58 * hg, -0.02], [s * 0.25, 0.66 * hg, 0.02]];
    const tail = [[0, 0, 0], [0.1, -0.08, -0.14], [0.24, -0.1, -0.2], [0.36, 0, -0.16], [0.41, 0.16, -0.1], [0.37, 0.29, -0.05]];
    return {
      name: 'Zyklop',
      profil, tief,
      beine: () => beide((s) => [
        E([s * 0.11, 0.12, 0], [0.085, 0.12, 0.095]),
        E([s * 0.12, 0.05, 0.08], [0.08, 0.05, 0.12]),
        ...krallen([s * 0.12, 0.032, 0.18], 3, 0.042, 0.021, 0.055),
      ]),
      rumpf: () => [
        L(profil, tief),
        E([0, 0.3, 0.1], [0.13, 0.17, 0.115], 'bauch'),
        ...flecken(profil, tief, [[0.7, 0.3, 0.04], [-0.75, 0.25, 0.035], [1.3, 0.34, 0.03], [-1.25, 0.2, 0.03], [0.4, 0.45, 0.03], [-0.45, 0.42, 0.028], [1.9, 0.5, 0.022], [-1.9, 0.5, 0.022]]),
        ...(st >= 3 ? rueckenstacheln(profil, tief, [0.27, 0.39, 0.51], st >= 5 ? 1.2 : 1) : []),
      ],
      kopfP: [0, 0.6, 0.02],
      kopf: () => [
        E(sk, sr),
        [G.cone, [0, 0.45, -0.035], [0.16, 0.24, 0.16], [-0.22, 0, 0], 'haut'], // spitze Haube
        D([0, 0.52, -0.05], [0, 1, -0.22], 0.05, 0.07, 'dunkel'),
        fleck(sk, sr, [0.45, 0.8, -0.3], 0.04), fleck(sk, sr, [-0.5, 0.7, -0.45], 0.045), fleck(sk, sr, [0, 0.5, -0.85], 0.055),
        E([0, eyeY + eyeR * 0.8, eiVorn(sk, sr, 0, eyeY) - 0.01 - eyeR * 0.1], [eyeR * 1.1, eyeR * 0.5, eyeR * 0.78]), // halb gesenktes Lid: lässiger Blick
        E([0, eyeY + eyeR * 1.32, eiVorn(sk, sr, 0, eyeY + eyeR) - 0.012], [eyeR * 1.0, eyeR * 0.17, eyeR * 0.5], 'dunkel', [0.3, 0, 0.12]),
        E([0, 0.0, 0.16], [0.105, 0.03, 0.09], 'maul'),
        e([0.1, 0.015, 0.2], [0.035, 0.013, 0.03], 'maul', [0, 0, 0.6]), // schiefes Grinsen
        D([-0.045, 0.012, 0.238], [0, -1, 0.1], 0.015, 0.032),
        ...beide((s) => [
          fleck(sk, sr, [s * 0.72, -0.3, 0.6], 0.045, 'wange', 0.7),
          [G.cone, [s * 0.32, 0.25, -0.03], [0.05, 0.2, 0.025], [0, 0, -s * 1.25], 'haut'], // Spitzohr
          [G.cone, [s * 0.315, 0.25, -0.018], [0.028, 0.14, 0.018], [0, 0, -s * 1.25], 'bauch'],
          ...(st >= 2 ? [R(horn(s), 0.04 * hg, 0.006, 'knochen'), ...ringe(horn(s), 0.04 * hg, 0.006, [0.22, 0.44], 'dunkel')] : []),
        ]),
      ],
      kieferP: [0, 0.0, 0.06],
      kiefer: () => [
        E([0, -0.035, 0.1], [0.13, 0.045, 0.105]),
        e([0, -0.005, 0.1], [0.075, 0.018, 0.07], 'zunge'),
        ...beide((s) => [D([s * 0.085, 0.0, 0.16], [0, 1, 0.05], st >= 3 ? 0.022 : 0.016, st >= 3 ? 0.065 : 0.035)]),
      ],
      augen: { xs: [0], y: eyeY, z: eiVorn(sk, sr, 0, eyeY) - 0.01, r: eyeR },
      armP: [0.2, 0.52, 0.02],
      arm: (s) => [
        E([0, 0, 0], [0.055, 0.055, 0.055]),
        R([[0, 0, 0], [s * 0.07, -0.12, 0.02], [s * 0.08, -0.25, 0.07]], 0.048, 0.04),
        E([s * 0.085, -0.285, 0.09], [0.06, 0.056, 0.06]),
        e([s * 0.082, -0.235, 0.065], [0.047, 0.015, 0.047], 'dunkel', [0.4, 0, 0]),
        ...krallen([s * 0.085, -0.32, 0.13], 3, 0.032, 0.016, 0.07, [0, -0.8, 1]),
      ],
      hand: [0.085, -0.285, 0.09],
      schwanzP: [0, 0.18, -0.16],
      schwanz: () => [R(tail, 0.06, 0.015, 'haut', { seg: 14 }), ...ringe(tail, 0.06, 0.015, [0.4, 0.55, 0.7, 0.85], 'dunkel')],
      spitze: [0.37, 0.31, -0.05],
      a: { top: 0.57, kopfM: sk, kopfR: sr, helmY: eyeY + eyeR * 1.05, brust: [0.12, 0.49], halsY: 0.57, schulterY: 0.52, rueckenY: 0.48, breit: 0.225 },
    };
  },
  // ------------------------------------------------------------------ 2 Breitmaul
  (st) => {
    const profil = [[0.08, 0.06], [0.19, 0.08], [0.28, 0.15], [0.31, 0.25], [0.295, 0.35], [0.23, 0.44], [0.12, 0.5]];
    const tief = 0.88;
    const sk = [0, 0.17, 0.0];
    const sr = [0.33, 0.23, 0.28];
    const hg = st >= 5 ? 1.3 : st >= 4 ? 1.15 : 1;
    const eyeX = 0.17;
    const eyeY = 0.31;
    const eyeR = 0.105;
    const horn = (s) => [[s * 0.28, 0.23, -0.04], [s * 0.39 * hg, 0.25, -0.05], [s * 0.45 * hg, 0.34 * hg, -0.03], [s * 0.43 * hg, 0.43 * hg, 0.0]];
    const tail = [[0, 0, 0], [0.08, -0.04, -0.13], [0.2, -0.03, -0.19], [0.3, 0.07, -0.15]];
    const mz = (x) => 0.14 + 0.17 * Math.sqrt(Math.max(0.05, 1 - (x / 0.27) ** 2)) * 0.93; // Vorderkante der Schnauze
    return {
      name: 'Breitmaul',
      profil, tief,
      beine: () => beide((s) => [
        E([s * 0.18, 0.11, 0], [0.1, 0.12, 0.11]),
        E([s * 0.2, 0.05, 0.09], [0.095, 0.052, 0.135]),
        ...krallen([s * 0.2, 0.032, 0.205], 3, 0.05, 0.023, 0.055),
      ]),
      rumpf: () => [
        L(profil, tief),
        E([0, 0.2, 0.16], [0.2, 0.12, 0.13], 'bauch'),
        ...flecken(profil, tief, [[0.6, 0.29, 0.045], [-0.65, 0.26, 0.04], [1.2, 0.23, 0.035], [-1.25, 0.31, 0.035], [0.25, 0.4, 0.03], [-0.3, 0.39, 0.028], [1.7, 0.31, 0.028], [-1.75, 0.25, 0.028]]),
        ...(st >= 3 ? [-0.12, 0, 0.12].map((x) => D([x, 0.36, -0.22], [x, 0.7, -1], 0.042, 0.115, 'knochen', 0.6)) : []),
      ],
      kopfP: [0, 0.36, 0.05],
      kopf: () => [
        E(sk, sr),
        E([0, 0.1, 0.14], [0.27, 0.085, 0.17]), // breite Schnauze, steht über dem Kiefer
        E([0, 0.05, 0.14], [0.245, 0.04, 0.155], 'maul'),
        ...[-0.14, -0.05, 0.05, 0.14].map((x) => D([x, 0.035, mz(x) - 0.012], [0, -1, 0.08], 0.02, 0.035)),
        fleck(sk, sr, [0, 0.9, -0.3], 0.055), fleck(sk, sr, [0.4, 0.75, -0.5], 0.04), fleck(sk, sr, [-0.45, 0.7, -0.5], 0.045), fleck(sk, sr, [0, 0.4, -0.9], 0.045),
        fleck(sk, sr, [0, 0.93, 0.3], st >= 3 ? 0.035 : 0.025, st >= 3 ? 'glut' : 'bauch', 1.4),
        ...beide((s) => [
          E([s * eyeX, eyeY - 0.01, 0.08], [0.13, 0.125, 0.125]), // Augenhügel
          E([s * eyeX, eyeY + eyeR * 1.06, 0.16], [eyeR * 0.8, eyeR * 0.2, eyeR * 0.6], 'dunkel', [0.3, 0, s * 0.2]),
          e([s * 0.04, 0.152, 0.272], [0.017, 0.012, 0.011], 'tinte'),
          e([s * 0.252, 0.062, 0.175], [0.05, 0.016, 0.04], 'maul', [0, 0, s * 0.55]), // Mundwinkel nach oben: Grinsen
          E([s * 0.27, 0.13, 0.17], [0.045, 0.03, 0.02], 'wange', [0, s * 0.9, 0]),
          ...(st >= 2 ? [R(horn(s), 0.05 * hg, 0.008, 'knochen'), ...ringe(horn(s), 0.05 * hg, 0.008, [0.25, 0.45], 'dunkel')] : []),
        ]),
      ],
      kieferP: [0, 0.05, 0.0],
      kiefer: () => [
        E([0, -0.045, 0.14], [0.235, 0.06, 0.155], 'bauch'), // heller Unterkiefer, etwas kleiner als die Schnauze
        E([0, -0.05, 0.12], [0.24, 0.055, 0.15]),
        e([0, -0.002, 0.15], [0.13, 0.02, 0.09], 'zunge'),
        ...beide((s) => [D([s * 0.15, 0.0, 0.265], [s * 0.1, 1, 0.05], st >= 3 ? 0.034 : 0.028, st >= 3 ? 0.1 : 0.07)]), // Hauer
      ],
      augen: { xs: [-eyeX, eyeX], y: eyeY, z: 0.19, r: eyeR },
      armP: [0.31, 0.33, 0.03],
      arm: (s) => [
        E([0, 0, 0], [0.07, 0.07, 0.07]),
        R([[0, 0, 0], [s * 0.06, -0.08, 0.04], [s * 0.08, -0.16, 0.09]], 0.068, 0.058),
        E([s * 0.09, -0.19, 0.12], [0.075, 0.07, 0.075]),
        e([s * 0.082, -0.14, 0.085], [0.066, 0.017, 0.066], 'dunkel', [0.5, 0, 0]),
        ...krallen([s * 0.09, -0.222, 0.18], 3, 0.04, 0.019, 0.05, [0, -0.6, 1]),
      ],
      hand: [0.09, -0.19, 0.12],
      schwanzP: [0, 0.15, -0.22],
      schwanz: () => [R(tail, 0.09, 0.03, 'haut', { seg: 12 }), ...ringe(tail, 0.09, 0.03, [0.5, 0.72], 'dunkel')],
      spitze: [0.3, 0.1, -0.15],
      a: { top: sk[1] + sr[1], kopfM: [0, 0.17, 0.03], kopfR: [0.19, 0.23, 0.2], helmY: 0.405, helmR: 0.2, brust: [0.1, 0.33], halsY: 0.36, halsR: 0.33, schulterY: 0.33, rueckenY: 0.34, breit: 0.31, flach: true },
    };
  },
  // ------------------------------------------------------------------ 3 Saurier
  (st) => {
    const profil = [[0.07, 0.1], [0.17, 0.12], [0.28, 0.21], [0.315, 0.31], [0.29, 0.42], [0.23, 0.52], [0.17, 0.6], [0.135, 0.67], [0.11, 0.72], [0.06, 0.76]];
    const tief = 0.93;
    const sk = [0, 0.16, 0.02];
    const sr = [0.25, 0.22, 0.235];
    const hg = st >= 5 ? 1.3 : st >= 4 ? 1.15 : 1;
    const eyeX = 0.115;
    const eyeY = 0.17;
    const eyeR = 0.092;
    const horn = (s) => [[s * 0.15, 0.31, -0.06], [s * 0.23, 0.4 * hg, -0.14], [s * 0.23, 0.52 * hg, -0.16], [s * 0.19, 0.6 * hg, -0.1]];
    const tail = [[0, 0, 0], [0.1, -0.1, -0.2], [0.3, -0.17, -0.3], [0.5, -0.12, -0.25], [0.62, 0.02, -0.13]];
    const kr = st >= 3 ? 1 : 0.7; // Nackenkragen wächst mit
    return {
      name: 'Saurier',
      profil, tief,
      beine: () => beide((s) => [
        E([s * 0.17, 0.18, -0.02], [0.11, 0.18, 0.135]),
        E([s * 0.18, 0.055, 0.1], [0.095, 0.055, 0.145]),
        ...krallen([s * 0.18, 0.038, 0.22], 3, 0.055, 0.025, 0.07),
      ]),
      rumpf: () => [
        L(profil, tief),
        ...bauchplatten(profil, tief, 0.18, 0.58, 6),
        ...flecken(profil, tief, [[0.7, 0.34, 0.055], [-0.75, 0.28, 0.05], [1.25, 0.26, 0.04], [-1.3, 0.38, 0.045], [0.5, 0.48, 0.04], [-0.5, 0.47, 0.035], [0.9, 0.2, 0.03], [-0.95, 0.19, 0.03]]),
        // Rückenplatten: klein schon als Jungtier (Saurier-Kamm), ab Stufe 3 große Knochenplatten
        ...(st >= 3 ? rueckenstacheln(profil, tief, [0.28, 0.4, 0.52, 0.62], st >= 5 ? 1.45 : 1.2) : rueckenstacheln(profil, tief, [0.32, 0.45, 0.57], 0.7, null, 'dunkel')),
      ],
      kopfP: [0, 0.72, 0.03],
      kopf: () => [
        E(sk, sr),
        E([0, 0.075, 0.22], [0.135, 0.085, 0.15]), // Schnauze
        E([0, 0.045, 0.21], [0.115, 0.028, 0.135], 'maul'),
        ...[-1, 1].flatMap((s) => [0, 1].map((i) => D([s * (0.085 - i * 0.012), 0.04, 0.24 + i * 0.06], [0, -1, 0], 0.014, 0.03))),
        // Nackenkragen wie bei einem kleinen Dreihorn
        ...[-2, -1, 0, 1, 2].flatMap((i) => [
          D([i * 0.075, 0.22 - Math.abs(i) * 0.03, -0.15], [i * 0.55, 1, -0.75], 0.07 * kr, 0.19 * kr, 'haut', 0.3),
          D([i * 0.075, 0.22 - Math.abs(i) * 0.03, -0.135], [i * 0.55, 1, -0.75], 0.04 * kr, 0.13 * kr, i % 2 ? 'bauch' : 'dunkel', 0.3),
        ]),
        fleck(sk, sr, [0.4, 0.8, 0.1], 0.035), fleck(sk, sr, [-0.45, 0.75, -0.1], 0.04),
        fleck(sk, sr, [0, 0.8, 0.55], st >= 3 ? 0.032 : 0.022, st >= 3 ? 'glut' : 'bauch', 1.5),
        ...beide((s) => [
          e([s * 0.04, 0.115, 0.358], [0.015, 0.012, 0.011], 'tinte'),
          E([s * eyeX, eyeY + eyeR * 1.12, eiVorn(sk, sr, eyeX, eyeY + eyeR) - 0.015], [eyeR * 0.8, eyeR * 0.2, eyeR * 0.6], 'dunkel', [0.25, 0, s * 0.2]),
          fleck(sk, sr, [s * 0.7, -0.32, 0.62], 0.042, 'wange', 0.7),
          ...(st >= 2 ? [R(horn(s), 0.045 * hg, 0.006, 'knochen'), ...ringe(horn(s), 0.045 * hg, 0.006, [0.22, 0.44], 'dunkel')] : []),
        ]),
        ...(st >= 2 ? [D([0, 0.14, 0.33], [0, 1, 0.35], 0.03 * hg, 0.08 * hg)] : [e([0, 0.15, 0.33], [0.025, 0.02, 0.025], 'knochen')]), // Nasenhorn
      ],
      kieferP: [0, 0.045, 0.06],
      kiefer: () => [
        E([0, -0.028, 0.15], [0.115, 0.04, 0.145]),
        e([0, -0.002, 0.14], [0.06, 0.016, 0.1], 'zunge'),
        ...(st >= 3 ? beide((s) => [D([s * 0.07, 0.0, 0.26], [0, 1, 0], 0.018, 0.05)]) : []),
      ],
      augen: { xs: [-eyeX, eyeX], y: eyeY, z: eiVorn(sk, sr, eyeX, eyeY), r: eyeR },
      armP: [0.185, 0.56, 0.07],
      arm: (s) => [
        E([0, 0, 0], [0.055, 0.055, 0.055]),
        R([[0, 0, 0], [s * 0.03, -0.08, 0.05], [s * 0.035, -0.14, 0.12]], 0.048, 0.04),
        E([s * 0.04, -0.155, 0.15], [0.05, 0.046, 0.05]),
        ...krallen([s * 0.04, -0.18, 0.19], 2, 0.022, 0.016, 0.055, [0, -0.6, 1]),
      ],
      hand: [0.04, -0.155, 0.15],
      schwanzP: [0, 0.25, -0.22],
      schwanz: () => [
        R(tail, 0.16, 0.04, 'haut', { seg: 14 }),
        ...ringe(tail, 0.16, 0.04, [0.5, 0.66, 0.82], 'dunkel'),
        ...(st >= 3 ? [D([0.3, -0.06, -0.3], [0.1, 1, -0.3], 0.04, 0.1, 'knochen', 0.6), D([0.47, -0.03, -0.25], [0.3, 1, -0.2], 0.035, 0.09, 'knochen', 0.6)] : []),
      ],
      spitze: [0.62, 0.05, -0.13],
      a: { top: sk[1] + sr[1], kopfM: sk, kopfR: sr, helmY: eyeY + eyeR * 1.15, brust: [0.18, 0.55], halsY: 0.68, schulterY: 0.56, rueckenY: 0.52, breit: 0.315 },
    };
  },
  // ------------------------------------------------------------------ 4 Schlängler
  (st) => {
    const profil = [[0.06, 0.1], [0.12, 0.12], [0.175, 0.2], [0.195, 0.3], [0.18, 0.41], [0.15, 0.52], [0.118, 0.62], [0.1, 0.7], [0.095, 0.77], [0.05, 0.81]];
    const tief = 0.9;
    const bieg = (y) => 0.08 * Math.sin((PI * Math.min(y, 0.81)) / 0.81) - 0.03;
    const sk = [0, 0.15, 0.02];
    const sr = [0.235, 0.205, 0.225];
    const hg = st >= 5 ? 1.3 : st >= 4 ? 1.15 : 1;
    const eyeX = 0.11;
    const eyeY = 0.155;
    const eyeR = 0.092;
    const horn = (s) => [[s * 0.1, 0.32, -0.04], [s * 0.13, 0.45 * hg, -0.14], [s * 0.11, 0.56 * hg, -0.28], [s * 0.07, 0.58 * hg, -0.4 * hg]];
    const tail = [[0, 0, 0], [0.12, -0.1, -0.15], [0.3, -0.12, -0.17], [0.43, 0.0, -0.1], [0.44, 0.16, -0.05], [0.34, 0.25, -0.03], [0.26, 0.18, -0.03]];
    return {
      name: 'Schlängler',
      profil, tief, bieg,
      beine: () => beide((s) => [
        E([s * 0.1 + bieg(0.1), 0.14, 0], [0.072, 0.14, 0.085]),
        E([s * 0.11 + bieg(0.0), 0.045, 0.08], [0.07, 0.046, 0.115]),
        ...krallen([s * 0.11 + bieg(0.0), 0.03, 0.17], 3, 0.04, 0.02, 0.055),
      ]),
      rumpf: () => [
        L(profil, tief, 'haut', bieg),
        ...[0.18, 0.27, 0.36, 0.45, 0.54, 0.63].map((y) => E([bieg(y), y, rProfil(profil, y) * tief * 0.57], [rProfil(profil, y) * 0.58, 0.075, rProfil(profil, y) * tief * 0.47], 'bauch')),
        ...flecken(profil, tief, [[0.7, 0.3, 0.035], [-0.7, 0.24, 0.03], [0.6, 0.44, 0.03], [-0.65, 0.4, 0.03], [0.6, 0.58, 0.025], [-0.6, 0.55, 0.025], [0.6, 0.7, 0.02], [-0.6, 0.68, 0.02]], bieg),
        ...(st >= 3 ? rueckenstacheln(profil, tief, [0.27, 0.38, 0.49, 0.6, 0.7], st >= 5 ? 1.15 : 0.95, bieg) : rueckenstacheln(profil, tief, [0.3, 0.42, 0.54, 0.66], 0.5, bieg, 'dunkel')),
      ],
      kopfP: [bieg(0.75), 0.75, 0.02],
      kopf: () => [
        E(sk, sr),
        E([0, 0.085, 0.21], [0.12, 0.075, 0.15]), // Schnauze
        E([0, 0.055, 0.2], [0.1, 0.026, 0.135], 'maul'),
        fleck(sk, sr, [0, 0.7, -0.6], 0.05), fleck(sk, sr, [0.5, 0.7, -0.2], 0.035), fleck(sk, sr, [-0.5, 0.65, -0.35], 0.035),
        fleck(sk, sr, [0, 0.78, 0.58], st >= 3 ? 0.03 : 0.022, st >= 3 ? 'glut' : 'bauch', 1.6),
        ...beide((s) => [
          e([s * 0.035, 0.12, 0.35], [0.014, 0.011, 0.011], 'tinte'),
          E([s * eyeX, eyeY + eyeR * 1.12, eiVorn(sk, sr, eyeX, eyeY + eyeR) - 0.015], [eyeR * 0.8, eyeR * 0.2, eyeR * 0.6], 'dunkel', [0.25, 0, s * 0.24]),
          fleck(sk, sr, [s * 0.7, -0.32, 0.62], 0.04, 'wange', 0.7),
          R([[s * 0.09, 0.09, 0.3], [s * 0.2, 0.11, 0.33], [s * 0.3, 0.05, 0.27], [s * 0.34, -0.03, 0.2]], 0.013, 0.003, 'bauch', { seg: 8, rund: 5 }), // Barteln
          [G.cone, [s * 0.24, 0.3, -0.14], [0.05, 0.3, 0.02], [-0.85, 0, -s * 0.55], 'haut'], // lange Ohrflosse nach hinten
          [G.cone, [s * 0.235, 0.295, -0.125], [0.028, 0.22, 0.014], [-0.85, 0, -s * 0.55], 'bauch'],
          ...(st >= 2 ? [R(horn(s), 0.04 * hg, 0.005, 'knochen'), ...ringe(horn(s), 0.04 * hg, 0.005, [0.2, 0.4], 'dunkel')] : [e([s * 0.1, 0.34, -0.04], [0.035, 0.03, 0.035], 'knochen')]),
          ...(st >= 3 ? [D([s * 0.07, 0.05, 0.31], [0, -1, 0.1], 0.016, 0.05)] : []),
        ]),
      ],
      kieferP: [0, 0.05, 0.06],
      kiefer: () => [
        E([0, -0.024, 0.14], [0.1, 0.034, 0.135]),
        e([0, -0.002, 0.14], [0.05, 0.014, 0.1], 'zunge'),
      ],
      augen: { xs: [-eyeX, eyeX], y: eyeY, z: eiVorn(sk, sr, eyeX, eyeY), r: eyeR },
      armP: [0.165, 0.58, 0.03],
      arm: (s) => [
        E([0, 0, 0], [0.05, 0.05, 0.05]),
        R([[0, 0, 0], [s * 0.05, -0.11, 0.03], [s * 0.05, -0.21, 0.09]], 0.044, 0.036),
        E([s * 0.055, -0.24, 0.11], [0.05, 0.047, 0.05]),
        ...krallen([s * 0.055, -0.27, 0.145], 3, 0.026, 0.014, 0.06, [0, -0.7, 1]),
      ],
      hand: [0.055, -0.24, 0.11],
      schwanzP: [bieg(0.18), 0.18, -0.15],
      schwanz: () => [R(tail, 0.09, 0.02, 'haut', { seg: 18 }), ...ringe(tail, 0.09, 0.02, [0.3, 0.42, 0.54, 0.66, 0.78, 0.88], 'dunkel')],
      spitze: [0.26, 0.16, -0.03],
      spitzeUnten: true,
      a: { top: sk[1] + sr[1], kopfM: sk, kopfR: sr, helmY: eyeY + eyeR * 1.15, brust: [0.18, 0.55], halsY: 0.72, schulterY: 0.58, rueckenY: 0.55, breit: 0.195 },
    };
  },
];

const planCache = new Map();
function bauplan(look, stage) {
  const key = look + '|' + stage;
  let p = planCache.get(key);
  if (!p) {
    p = ARTEN[look](stage);
    // Feinheiten für alle Arten: Sprenkel an Schultern und Schenkeln
    const rumpf0 = p.rumpf, beine0 = p.beine, yS = p.a.schulterY - 0.08, g = p.a.breit * 0.13;
    p.rumpf = () => [...rumpf0(), ...flecken(p.profil, p.tief, [[2.15, yS, g], [-2.15, yS, g], [2.45, yS - 0.07, g * 0.65], [-2.45, yS - 0.07, g * 0.65], [1.85, yS - 0.09, g * 0.5], [-1.85, yS - 0.09, g * 0.5]], p.bieg || null)];
    p.beine = () => {
      const t = beine0();
      const extra = [];
      for (const q of t) {
        if (q[0] !== G.sph || q[4] !== 'haut' || q[2][1] < 0.1) continue; // nur die Schenkel
        const s = Math.sign(q[1][0]) || 1;
        extra.push(fleck(q[1], q[2], [s * 0.75, 0.35, 0.6], q[2][0] * 0.3), fleck(q[1], q[2], [s * 0.95, -0.15, 0.3], q[2][0] * 0.2), fleck(q[1], q[2], [s * 0.4, 0.1, 0.9], q[2][0] * 0.16));
      }
      return [...t, ...extra];
    };
    planCache.set(key, p);
  }
  return p;
}

// --- Flügel (ab Stufe 4): Flughaut mit Fingerknochen; eine Form je Seite ---
const fluegelGeo = (s, pal) =>
  glied('fluegel' + s, pal, () => {
    const f = flughaut([[0, -0.02], [s * 0.13, 0.2], [s * 0.45, 0.34], [s * 0.41, 0.08], [s * 0.26, -0.06], [s * 0.09, -0.1]], { bucht0: 2, tief: 0.2 });
    return [
      [f, [0, 0, 0], 1, [0, 0, 0], 'bauch'],
      R([[0, -0.02, 0.004], [s * 0.13, 0.2, 0.004], [s * 0.45, 0.34, 0.004]], 0.024, 0.006, 'dunkel', { seg: 8, rund: 5 }),
      R([[s * 0.13, 0.2, 0.004], [s * 0.3, 0.16, 0.004], [s * 0.41, 0.08, 0.004]], 0.014, 0.004, 'dunkel', { seg: 6, rund: 5 }),
      R([[s * 0.13, 0.2, 0.004], [s * 0.2, 0.06, 0.004], [s * 0.26, -0.06, 0.004]], 0.014, 0.004, 'dunkel', { seg: 6, rund: 5 }),
      D([s * 0.13, 0.2, 0], [s * -0.2, 1, 0], 0.016, 0.06, 'knochen'),
    ];
  });

const IRIS = [0xffb62e, 0x5fe0ff, 0xc8f24a, 0x35d0b5, 0xff6fc0]; // Augenfarbe je Element
let bogen = null;
const bogenGeo = () => (bogen ??= new THREE.TorusGeometry(1, 0.3, 6, 12, PI));

function palette(elementColor, gold, shade) {
  const c = gold ? PAL.gold : elementColor;
  return gold
    ? { id: 'gold', dunkel: 0xc98a14, bauch: 0xffe08a, bauch2: 0xf0c860, knochen: 0xfff3c4, tinte: PAL.ink, maul: 0x4a2408, zunge: 0xff9a6a, wange: 0xffa56a }
    : { id: 'c' + c.toString(16), dunkel: shade(c, -0.28), bauch: shade(c, 0.52), bauch2: shade(c, 0.36), knochen: PAL.paper, tinte: PAL.ink, maul: 0x3a0f24, zunge: 0xff6f91, wange: 0xff8fb0 };
}

// ---------------------------------------------------------------------------------------------
// Zusammenbau. K = Werkzeug aus monsters.js (Sockel, Wiedergeburts-Formen und -Materialien, Leser der Spielerdaten).
// ---------------------------------------------------------------------------------------------
export function createHeld(view, K) {
  const root = new THREE.Group();
  const seed = K.seedOf(view);
  const element = (view.element || 0) % PAL.ELEMENT.length;
  const elementColor = monsterFarbe(view);
  const rounds = K.roundsOf(view);
  const pedH = K.buildPedestal(root, rounds, !!view.follower, elementColor);

  const look = (view.look || 0) % ARTEN.length;
  const stage = K.clampStage(view);
  const B = bauplan(look, stage);
  const A = B.a;
  const S = K.STAGE_SCALE[stage];
  const gear = K.gearOf(view);
  const gearBoss = K.gearBossOf(view);
  const gold = !!view.exclusive;
  const KEY = 'H' + look + 's' + stage;
  const bieg = B.bieg || (() => 0);

  const bodyColor = gold ? PAL.gold : elementColor;
  const reb = K.rebirthsOf(view);
  const band = K.evoBand(reb);
  const EVO = K.EVO;
  let bodyMat = gold
    ? mat(0xf2b824, { roughness: 0.2, metalness: 0.6, emissive: 0xff9a00, emissiveIntensity: 0.16 })
    : mat(bodyColor, { roughness: 0.36 });
  if (reb >= EVO.shimmer) {
    bodyMat = mat(gold ? 0xf2b824 : bodyColor, { roughness: gold ? 0.2 : 0.32, metalness: gold ? 0.6 : 0.1, emissive: bodyColor, emissiveIntensity: 0.1, name: 'evoShimmer' + (reb >= EVO.max ? 'M' : '') });
    if (!K.shimmerMats.has(bodyMat)) {
      bodyMat.userData = { hue: (bodyColor % 97) / 97, k: reb >= EVO.max ? 0.22 : 0.16 };
      K.shimmerMats.add(bodyMat);
    }
  } else if (reb >= EVO.sheen && !gold) {
    bodyMat = mat(bodyColor, { roughness: 0.3, emissive: bodyColor, emissiveIntensity: 0.05 + Math.min(band, 9) * 0.01 });
  }
  const pal = palette(elementColor, gold, K.shade);
  const buntMat = gold
    ? mat(0xffffff, { vertexColors: true, roughness: 0.25, metalness: 0.5, emissive: 0xff9a00, emissiveIntensity: 0.08 })
    : mat(0xffffff, { vertexColors: true, roughness: 0.42 });
  const inkMat = mat(PAL.ink, { roughness: 0.3 });
  const glutMat = glow(gold ? 0xfff0a0 : K.shade(elementColor, 0.45), 1.1); // leuchtende Zeichen ab Stufe 3
  const irisFarbe = gold ? 0x58d6ff : IRIS[element];

  const rig = group(root, [0, pedH, 0]);
  rig.userData.leib = pedH; // alles darin darf sich regen, der Sockel nicht
  const grow = K.growOf(reb);
  rig.scale.setScalar(S * grow);
  const body = group(rig);
  const hautNetze = []; // alle Haut-Netze (für Skins aus spezial.js)

  /** Hängt ein Glied (Haut + Buntes) an. */
  const haenge = (parent, g) => {
    let haut = null;
    if (g.haut) {
      haut = add(parent, g.haut, bodyMat);
      hautNetze.push(haut);
    }
    if (g.bunt) add(parent, g.bunt, buntMat);
    if (g.glut) add(parent, g.glut, glutMat);
    return haut;
  };

  // --- Rumpf zuerst (spezial.js nimmt das erste Netz im Körper als Hülle), Beine stehen fest ---
  const rumpfNetz = haenge(body, glied(KEY + 'rumpf', pal, B.rumpf));
  haenge(rig, glied(KEY + 'beine', pal, B.beine));

  // --- Schwanz mit Element-Spitze ---
  const schwanz = group(body, B.schwanzP);
  haenge(schwanz, glied(KEY + 'schwanz', pal, B.schwanz));
  const spitze = group(schwanz, B.spitze);
  if (B.spitzeUnten) spitze.rotation.z = PI * 0.8;
  let flammeS = null;
  if (element === 0) {
    flammeS = add(spitze, GEO.cone, glow(0xff7a2a, 1.2), [0, 0.09, 0], [0.07, 0.2, 0.07]);
    add(spitze, G.klein, glow(0xffe066, 1.8), [0, 0.035, 0], [0.045, 0.055, 0.045]);
  } else if (element === 1) {
    add(spitze, einzeln('flosse', () => schmelze([D([0, 0, 0], [0.55, 1, 0], 0.055, 0.2, 0, 0.25), D([0, 0, 0], [-0.55, 1, 0], 0.055, 0.2, 0, 0.25)], null)), mat(0x9fe0ff, { roughness: 0.25, emissive: 0x3da5ff, emissiveIntensity: 0.6 }), [0, -0.02, 0], 1, [0, PI / 2, 0]);
  } else if (element === 2) {
    add(spitze, einzeln('blatt', () => schmelze([E([0.07, 0.09, 0], [0.085, 0.045, 0.016], 0, [0, 0, 0.9]), E([-0.06, 0.08, 0], [0.075, 0.04, 0.016], 0, [0, 0, -0.95]), E([0, 0.13, 0], [0.04, 0.085, 0.016], 0)], null)), mat(0x2fa84f, { roughness: 0.4, emissive: 0x2fa84f, emissiveIntensity: 0.25 }), [0, -0.02, 0], 1, [0, 0.5, 0]);
  } else if (element === 3) {
    add(spitze, K.boltGeo(), glow(0xfff27a, 1.3), [0, -0.01, 0], 1.25);
  } else {
    flammeS = add(spitze, GEO.cone, glow(0xc9a6ff, 1.5), [0, 0.08, 0], [0.055, 0.18, 0.055]);
  }

  // --- Flügel ab Stufe 4 ---
  let wings = null;
  const rueckenZ = -rProfil(B.profil, A.rueckenY) * B.tief * 0.8;
  if (stage >= 4) {
    const ws = (stage >= 5 ? 1.32 : 1.05) * (A.flach ? 1.1 : 1);
    const fMat = stage >= 5 ? mat(0xffffff, { vertexColors: true, roughness: 0.4, side: THREE.DoubleSide, emissive: bodyColor, emissiveIntensity: 0.22 }) : mat(0xffffff, { vertexColors: true, roughness: 0.45, side: THREE.DoubleSide });
    wings = [-1, 1].map((s) => {
      const p = group(body, [bieg(A.rueckenY) + s * A.breit * 0.35, A.rueckenY, rueckenZ]);
      const g = fluegelGeo(s, pal);
      add(p, g.bunt, fMat, [0, 0, 0], ws);
      return p;
    });
  }

  // --- Arme (Drehpunkt an der Schulter) ---
  const arms = [-1, 1].map((s) => {
    const p = group(body, [bieg(B.armP[1]) + s * B.armP[0], B.armP[1], B.armP[2]]);
    p.userData.arm = s; // die eingefrorene Menge bewegt die Arme in der Grafikkarte
    haenge(p, glied(KEY + 'arm' + s, pal, () => B.arm(s)));
    return p;
  });

  // --- Kopf ---
  const kopf = group(body, B.kopfP);
  const kopfNetz = haenge(kopf, glied(KEY + 'kopf', pal, B.kopf));
  const kiefer = group(kopf, B.kieferP);
  haenge(kiefer, glied(KEY + 'kiefer', pal, B.kiefer));

  // Augen
  const au = B.augen;
  const eR = au.r;
  const eZ = au.z;
  const eyes = group(kopf, [0, au.y, 0]);
  add(eyes, einzeln(KEY + 'eyeW', () => schmelze(au.xs.map((x) => E([x, 0, eZ - eR * 0.2], [eR, eR * 1.06, eR * 0.6])), null)), mat(0xffffff, { roughness: 0.25, emissive: 0xffffff, emissiveIntensity: 0.28 }));
  const pupils = add(eyes, einzeln(KEY + 'eyeP', () => schmelze(au.xs.map((x) => E([x * 0.97, -eR * 0.04, eZ + eR * 0.3], [eR * 0.34, eR * 0.44, eR * 0.2])), null)), inkMat);
  {
    // farbige Iris (glüht ab den Wiedergeburts-Augen), dunkler Rand, zwei Glanzlichter
    const k = reb >= EVO.shimmer ? 1.1 : 0.75;
    const irisMat = reb >= EVO.eyes ? (K.isRain(band) ? K.evoGlow(band, k, 0.5) : glow(K.EVO_EYE[band], k)) : mat(irisFarbe, { roughness: 0.25, emissive: irisFarbe, emissiveIntensity: 0.3 });
    add(pupils, einzeln(KEY + 'eyeR', () => schmelze(au.xs.map((x) => E([x * 0.97, -eR * 0.04, eZ + eR * 0.2], [eR * 0.66, eR * 0.76, eR * 0.2])), null)), inkMat);
    add(pupils, einzeln(KEY + 'eyeI', () => schmelze(au.xs.map((x) => E([x * 0.97, -eR * 0.04, eZ + eR * 0.25], [eR * 0.58, eR * 0.68, eR * 0.2])), null)), irisMat);
  }
  add(pupils, einzeln(KEY + 'eyeH', () => schmelze(au.xs.flatMap((x) => [e([x * 0.97 + eR * 0.26, eR * 0.3, eZ + eR * 0.5], eR * 0.2), e([x * 0.97 - eR * 0.22, -eR * 0.3, eZ + eR * 0.48], eR * 0.1)]), null)), mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.6 }));
  // Gefühle: lachende Augen (^ ^) und Tränen, sonst unsichtbar
  const froh = add(kopf, einzeln(KEY + 'froh', () => schmelze(au.xs.map((x) => [bogenGeo(), [x * 0.97, -eR * 0.3, eZ + eR * 0.42], [eR * 0.78, eR * 0.78, eR * 0.5], [0, 0, 0], 0]), null)), inkMat, [0, au.y, 0]);
  const traenen = group(kopf, [0, au.y, 0]);
  const traenenM = mat(0x8fd8ff, { roughness: 0.15, emissive: 0x3da5ff, emissiveIntensity: 0.7 });
  const tropfen = (au.xs.length > 1 ? au.xs : [-eR * 0.6, eR * 0.6]).map((x) => add(traenen, G.klein, traenenM, [x * 1.15, -eR, eZ + eR * 0.3], [eR * 0.24, eR * 0.36, eR * 0.2]));
  froh.visible = traenen.visible = false;

  // --- Ausrüstung aus items.js an festen Befestigungspunkten ---
  const sparks = [];
  const wear = (parent, slot, fit) => {
    const it = createItem(slot, gearBoss[slot], gear[slot], fit);
    parent.add(it);
    if (it.userData.spark) sparks.push(it.userData.spark);
    return it;
  };
  const rT = (y) => rProfil(B.profil, y);

  // Brust: Rüstung um den Rumpf, zwischen Hüfte und Schultern
  if (gear[2] >= 0) {
    const [y0, y1] = A.brust;
    const r0 = rT(y0) * 1.06;
    const r1 = rT(y1) * 1.06;
    const fit = { taper: r1 / r0, h: (y1 - y0) / r0, drop: y0 / r0 };
    const it = wear(body, 2, fit);
    // Der Rumpf ist bauchig, das Rüstungs-Rohr gerade: Rüstung an die echte Körperform schmiegen (einmal je Art/Stufe/Teil)
    const x0 = bieg(y0);
    const kipp = (bieg(y1) - x0) / (y1 - y0);
    for (const m of it.children) {
      if (m === it.userData.spark) continue;
      m.geometry = anschmiegen(m.geometry, KEY + '|' + gearBoss[2] + '|' + gear[2], (y) => {
        const yy = Math.min(fit.h, Math.max(0, y));
        const Y = y0 + yy * r0;
        return [(rT(Y) * 1.09) / (r0 * (1 + ((fit.taper - 1) * yy) / fit.h)), (bieg(Y) - x0 - kipp * (Y - y0)) / r0];
      });
    }
    it.position.set(bieg(y0), y0, 0);
    it.scale.set(r0, r0, r0 * B.tief);
    it.rotation.z = -Math.atan2(bieg(y1) - bieg(y0), y1 - y0);
  }

  // Hals: Kette um den Hals, der Anhänger hängt vorn auf der Brust – über der Rüstung, falls eine getragen wird
  let talisman = null;
  if (gear[3] >= 0) {
    const size = A.flach ? 0.2 : 0.24;
    const yF = A.halsY;
    const wrap = gear[2] >= 0 ? 1.13 : 1.04;
    const ringR = (A.halsR ?? rT(yF)) * wrap + 0.01;
    let rMax = 0;
    for (let i = 0; i <= 4; i++) rMax = Math.max(rMax, rT(Math.max(0.05, yF - (size * 0.9 * i) / 4)));
    talisman = wear(body, 3, { ring: ringR, size, out: (rMax * wrap + 0.01) / ringR });
    talisman.position.set(bieg(yF), yF + ringR * Math.sin(0.1), 0);
    talisman.scale.set(ringR, ringR, ringR * B.tief);
  }

  // Hand: Waffe liegt in der rechten Faust und schwingt mit dem Arm
  const HAND = { pos: [B.hand[0] + 0.005, B.hand[1] + 0.02, B.hand[2] + 0.01], rot: [0.5, 0, -0.75], scale: 0.72 };
  let weapon = null;
  if (gear[0] >= 0) {
    weapon = wear(arms[1], 0);
    weapon.position.set(...HAND.pos);
    weapon.rotation.set(...HAND.rot);
    weapon.scale.setScalar(HAND.scale);
  }

  // --- Kopf oben: Helm, Hut/Krone, Element-Zeichen – übereinander gestapelt (alles im Kopf, nickt mit) ---
  const hm = A.kopfM;
  const hr0 = A.kopfR;
  const topY = A.top;
  let lift = 0;
  if (gear[1] >= 0) {
    // Rand knapp über den Augen, die Schale wird auf die Höhe der Kopfkuppe zugeschnitten
    const hy = A.helmY;
    const hr = (A.helmR ?? eiR(hm, hr0, hy)) * 1.04;
    const cap = Math.max(0.3, (topY - hy) / hr);
    const it = wear(kopf, 1, { cap });
    it.position.set(hm[0], hy, hm[2]);
    it.scale.set(hr, hr, hr * (hr0[2] / hr0[0]) * (A.helmR ? hr0[0] / hr0[2] : 1));
    lift += Math.max(0, hy + (cap * 1.08 + 0.04 + it.userData.lift) * hr + 0.01 - topY);
  }
  const acc = view.accessory || 0;
  if (acc === 1) {
    const hat = group(kopf, [hm[0], topY + lift - 0.035, hm[2]]);
    add(hat, GEO.cyl, inkMat, [0, 0.01, 0], [0.15, 0.02, 0.15]);
    add(hat, GEO.cyl, inkMat, [0, 0.1, 0], [0.095, 0.17, 0.095]);
    add(hat, GEO.cyl, mat(PAL.pink, { emissive: PAL.pink, emissiveIntensity: 0.4 }), [0, 0.04, 0], [0.099, 0.04, 0.099]);
    lift += 0.15;
  } else if (acc === 2) {
    // Sonnenbrille vor den Augen
    add(kopf, einzeln(KEY + 'shades', () => {
      const z = eZ + eR * 0.55;
      const parts = au.xs.map((x) => [GEO.cyl, [x, -eR * 0.05, z], [eR * (au.xs.length > 1 ? 1.12 : 1.2), 0.03, eR * 0.86], [PI / 2, 0, 0], 0]);
      const w = Math.abs(au.xs[0]) * 2 + eR * 2.5;
      parts.push([GEO.box, [0, eR * 0.45, z - 0.01], [w, eR * 0.3, 0.03], [0, 0, 0], 0]);
      return schmelze(parts, null);
    }), mat(0x15122b, { roughness: 0.12, metalness: 0.5 }), [0, au.y, 0]);
  } else if (acc === 3) {
    const crownMat = mat(PAL.gold, { roughness: 0.25, metalness: 0.5, emissive: PAL.gold, emissiveIntensity: 0.45, side: THREE.DoubleSide });
    add(kopf, K.crownGeo(), crownMat, [hm[0], topY + lift - 0.05, hm[2]], [0.13, 0.1, 0.13]);
  } else if (acc === 4) {
    // Schleife seitlich am Kopf
    const by = hm[1] + hr0[1] * 0.55;
    const br = eiR(hm, hr0, by);
    add(kopf, K.bowGeo(), mat(PAL.pink, { roughness: 0.35, emissive: PAL.pink, emissiveIntensity: 0.3 }), [-br * 0.78, by + 0.03, hm[2] + hr0[2] * 0.62], 1.15, [0, -0.5, 0.35]);
  }

  // --- Element-Zeichen auf dem Kopf ---
  const tuft = group(kopf, [hm[0], topY + lift - 0.015, hm[2]]);
  let flame = null;
  let spark = null;
  if (element === 0) {
    flame = add(tuft, GEO.cone, glow(0xff7a2a, 1.2), [0, 0.12, 0], [0.085, 0.26, 0.085]);
    add(tuft, G.klein, glow(0xffe066, 1.8), [0, 0.06, 0.035], [0.05, 0.065, 0.05]);
  } else if (element === 1) {
    add(tuft, GEO.cone, mat(0x9fe0ff, { roughness: 0.25, emissive: 0x3da5ff, emissiveIntensity: 0.6 }), [0, 0.09, -0.03], [0.03, 0.25, 0.13], [-0.45, 0, 0]);
    spark = add(tuft, G.klein, glow(0xbfeaff, 1.4), [0, 0.03, 0.07], [0.035, 0.045, 0.035]);
  } else if (element === 2) {
    add(tuft, K.sproutGeo(), mat(0x2fa84f, { roughness: 0.4, emissive: 0x2fa84f, emissiveIntensity: 0.25 }), [0, 0, 0], 1.15);
  } else if (element === 3) {
    add(tuft, K.boltGeo(), glow(0xfff27a, 1.3));
    spark = add(tuft, G.klein, glow(0xffffff, 1.8), [0.02, 0.235, 0], 0.045);
  } else {
    // Schatten: dunkler Saum um Rumpf und Kopf und eine Geisterflamme
    const saum = mat(0x1c0a3a, { side: THREE.BackSide, roughness: 1 });
    add(body, rumpfNetz.geometry, saum, [0, -0.03, -0.01], [1.1, 1.06, 1.1]).castShadow = false;
    add(kopf, kopfNetz.geometry, saum, [0, -hm[1] * 0.09, -0.01], [1.09, 1.09, 1.09]).castShadow = false;
    flame = add(tuft, GEO.cone, glow(0xc9a6ff, 1.5), [0, 0.1, 0], [0.06, 0.22, 0.06]);
  }

  // --- Stufe 5: schwebender Ring und Aura ---
  const H = B.kopfP[1] + topY; // Scheitel in Ruhe (Körper-Maß)
  const topX = B.kopfP[0] + hm[0];
  let halo = null;
  let aura = null;
  const haloY = H + lift + 0.34;
  const auraR = Math.max(0.56, A.breit + 0.2);
  if (stage >= 5) {
    halo = add(rig, GEO.torus, glow(PAL.gold, 1.1), [topX, haloY, 0], [0.19, 0.19, 0.19], [PI / 2, 0, 0]);
    aura = add(rig, G.sph, mat(0x000000, { transparent: true, opacity: 0.045, blending: THREE.AdditiveBlending, depthWrite: false, emissive: bodyColor, emissiveIntensity: 1 }), [0, H * 0.5, 0], [auraR, H * 0.66, auraR]);
    aura.castShadow = false;
  }

  // --- Wiedergeburts-Evolution (gleiche Effekte und Schwellen wie bisher, an den neuen Körper gesetzt) ---
  const bandC = Math.min(band, 9);
  const SG = reb > 50 ? S * grow : S;
  const orbitR = (A.breit + 0.13) * SG;
  const fx = {};
  const noShadow = (m) => ((m.castShadow = false), m);
  if (reb >= EVO.gems) {
    const n = reb - band * 5;
    fx.gems = noShadow(add(root, K.gemRingGeo(n, orbitR, 0.04 + bandC * 0.004), K.evoGlow(band, 1.2), [0, pedH + H * 0.5 * S, 0]));
    if (reb >= EVO.ring2) fx.ring2 = noShadow(add(root, K.gemRingGeo(5, orbitR * 1.18, 0.03), K.evoGlow(band, 1.2, 0.5), [0, pedH + H * 0.62 * S, 0]));
  }
  const floorR = (0.62 + bandC * 0.04) * 2 * (reb > 50 ? 1.1 : 1);
  if (reb >= EVO.floor) {
    fx.floor = noShadow(add(root, K.floorGeo(), K.evoAdd(band, 0.3, { map: K.glowTexture() }), [0, pedH + 0.008, 0], [floorR, floorR, 1], [-PI / 2, 0, 0]));
    fx.floor.renderOrder = 2;
  }
  if (reb >= EVO.rim) {
    // Leuchtkontur: etwas größere Rückseiten-Hüllen um Rumpf und Kopf
    const m = K.evoAdd(band, 0.75, { side: THREE.BackSide, blending: THREE.NormalBlending });
    noShadow(add(body, rumpfNetz.geometry, m, [0, -0.015, 0], [1.075, 1.035, 1.075]));
    noShadow(add(kopf, kopfNetz.geometry, m, [0, -hm[1] * 0.065, 0], [1.065, 1.065, 1.065]));
  }
  if (reb >= EVO.horns) {
    // Lichthörner: zwei schlanke Kristallspitzen am Kopf
    const big = reb >= EVO.crown ? 1.25 : 1;
    const hy = hm[1] + hr0[1] * 0.72;
    const hx = eiR(hm, hr0, hy) * 0.95;
    fx.horns = noShadow(add(kopf, einzeln(KEY + 'lhorn' + big, () => schmelze(beide((s) => [
      D([s * hx, hy, hm[2] + 0.04], [s * 0.42, 1, 0.1], 0.04 * big, 0.3 * big, 0),
      D([s * (hx + 0.03), hy - 0.05, hm[2] + 0.04], [s * 1.1, 0.8, 0.1], 0.025 * big, 0.14 * big, 0),
    ]), null)), K.evoGlow(band, 0.8, 0.2)));
  }
  if (reb >= EVO.sparks) {
    const n = reb >= EVO.final ? 44 : reb >= EVO.halo ? 34 : reb >= EVO.max ? 26 : reb >= EVO.storm ? 20 : 14;
    fx.sparks = new THREE.Points(K.sparkGeo(n), K.sparkMat(band, reb >= EVO.halo ? 0.15 : reb >= EVO.max ? 0.13 : 0.1));
    fx.sparks.position.set(0, pedH, 0);
    fx.sparks.scale.setScalar(SG * 1.1);
    fx.sparks.frustumCulled = false;
    root.add(fx.sparks);
  }
  const auraE = Math.max(0.62, A.breit + 0.24);
  if (reb >= EVO.aura) {
    fx.aura = noShadow(add(rig, G.sph, K.evoAdd(band, reb >= EVO.demon ? 0.09 : 0.05, { side: THREE.BackSide }), [0, H * 0.5, 0], [auraE, H * 0.72, auraE]));
  }
  if (reb >= EVO.wings) {
    // Lichtflügel: groß, durchscheinend, flattern langsam hinter dem Körper
    const ws = 1.7 + bandC * 0.08;
    fx.wings = [-1, 1].map((s) => {
      const p = group(body, [bieg(A.rueckenY) + s * A.breit * 0.4, A.rueckenY + 0.04, rueckenZ - 0.03]);
      noShadow(add(p, K.wingGeo(), K.evoAdd(band, 0.2, { side: THREE.DoubleSide }), [0, 0, 0], [s * ws, ws, ws]));
      return p;
    });
  }
  const crownY = H + lift + (stage >= 5 ? 0.16 : 0.2);
  if (reb >= EVO.crown) {
    fx.crown = group(rig, [topX, crownY + (reb >= EVO.king ? 0.05 : 0), 0]);
    K.buildCrown(fx.crown, band, reb >= EVO.king);
  }
  // --- Stufe 2 der Evolution: Wiedergeburten 51–100 ---
  const gH = H * SG;
  if (reb >= EVO.pauldrons) {
    // Schulterpanzer (51), Rückenstacheln (55) am Rumpf; Dämonenhörner (60) am Kopf
    const lvl = reb >= EVO.spine ? 2 : 1;
    const sx = B.armP[0];
    const sy = A.schulterY + 0.07;
    fx.armor = noShadow(add(body, einzeln(KEY + 'armor' + lvl, () => schmelze([
      ...beide((s) => {
        const x = bieg(sy) + s * (sx + 0.02);
        return [
          E([x, sy, B.armP[2]], [0.115, 0.066, 0.1], 0, [0, 0, s * -0.5]),
          D([x + s * 0.01, sy + 0.03, B.armP[2]], [s * 0.3, 1, 0], 0.034, 0.17, 0),
          D([x + s * 0.06, sy, B.armP[2]], [s * 1, 0.45, 0], 0.026, 0.12, 0),
          D([x, sy + 0.01, B.armP[2] + 0.06], [s * 0.2, 0.6, 0.8], 0.024, 0.1, 0),
        ];
      }),
      ...(lvl >= 2 ? [0, 1, 2, 3, 4].map((i) => {
        const y = lerp(A.brust[0] + 0.08, A.halsY - 0.02, i / 4);
        const k = 1 - i * 0.1;
        return D([bieg(y), y, -rT(y) * B.tief * 0.9], [0, 0.5, -1], 0.04 * k, 0.17 * k, 0);
      }) : []),
    ], null)), K.armorMat(band)));
    if (reb >= EVO.demon) {
      const hy = hm[1] + hr0[1] * 0.45;
      const hx = eiR(hm, hr0, hy) * 0.9;
      noShadow(add(kopf, einzeln(KEY + 'demon', () => schmelze(beide((s) => [
        R([[s * hx, hy, hm[2] - 0.02], [s * (hx + 0.16), hy + 0.1, hm[2] - 0.04], [s * (hx + 0.24), hy + 0.32, hm[2] - 0.04], [s * (hx + 0.2), hy + 0.55, hm[2]]], 0.075, 0.008, 0, { seg: 12 }),
      ]), null)), K.armorMat(band)));
    }
  }
  if (reb >= EVO.core) {
    // Herzkristall auf der Brust
    const cy = lerp(A.brust[0], A.brust[1], 0.72);
    fx.core = noShadow(add(body, GEO.octa, K.evoGlow(band, 1.7, 0.1), [bieg(cy), cy, rT(cy) * B.tief + 0.03], [0.05, 0.078, 0.034]));
  }
  if (reb >= EVO.wings2) {
    const ws2 = 2.3;
    fx.wings2 = [-1, 1].map((sg) => {
      const pp = group(body, [bieg(A.rueckenY) + sg * A.breit * 0.28, A.rueckenY + 0.14, rueckenZ - 0.02]);
      noShadow(add(pp, K.wingGeo(), K.evoAdd(band, 0.17, { side: THREE.DoubleSide }), [0, 0, 0], [sg * ws2, ws2, ws2]));
      return pp;
    });
  }
  if (reb >= EVO.halo) {
    // Strahlenkranz hinter dem Kopf
    fx.halo = group(rig, [topX, B.kopfP[1] + hm[1], B.kopfP[2] + hm[2] - hr0[2] - 0.08]);
    fx.halo.scale.setScalar(1.05);
    noShadow(add(fx.halo, K.haloDiscGeo(), K.evoGlow(band, 0.95, 0.15)));
  }
  if (reb >= EVO.blades) fx.blades = noShadow(add(root, K.bladesGeo(orbitR * 1.5), K.evoGlow(band, 1.1, 0.4), [0, pedH + gH * 0.42, 0]));
  if (reb >= EVO.pillar) {
    fx.pillar = noShadow(add(root, K.pillarGeo(), K.pillarMat(band), [0, pedH, 0], [floorR * 0.85, 2.6, floorR * 0.85]));
    fx.pillar.renderOrder = 1;
  }
  if (reb >= EVO.gyro) fx.gyro = noShadow(add(root, K.gyroGeo(orbitR * 1.15), K.evoGlow(band, 0.9, 0.7), [0, pedH + gH * 0.52, 0]));
  if (reb >= EVO.final) {
    fx.stars = noShadow(add(root, K.starRingGeo(0.34 * SG), K.evoGlow(band, 1.8, 0.2), [0, pedH + (crownY + 0.1) * SG, 0]));
    fx.sigil = noShadow(add(root, K.sigilGeo(), K.evoGlow(band, 0.9, 0.55), [0, pedH + 0.025, 0], [floorR * 0.52, floorR * 0.52, floorR * 0.52], [-PI / 2, 0, 0]));
  }

  // --- Bewegung ---
  const ph = seed * 40;
  let fight = 0;
  let wClock = ph;
  let flapClock = ph;
  let swClock = ph;
  let yaw = 0;
  let yawTarget = 0;
  let nextLook = 1 + seed * 4;
  let nextBlink = 0.5 + seed * 3;
  let blink = 0;
  let lungeT = -1;
  let rnd = seed;
  const rand = () => (rnd = (rnd * 9301 + 0.2113) % 1);
  const LUNGE = 0.55;
  // kleine Eigenheiten im Leerlauf: hüpfen, winken, strecken, tänzeln, brüllen
  const ACTS = { huepfer: 0.9, winken: 1.4, strecken: 1.6, tanz: 1.8, bruellen: 1.5 };
  const ACT_NAMEN = Object.keys(ACTS);
  let act = null;
  let actT = 0;
  let nextAct = 1.5 + seed * 6;
  const GEFUEHLE = { freude: 'freude', jubel: 'jubel', schreck: 'schreck', traurig: 'traurig', happy: 'freude' };
  let stim = null;
  let stimK = 0;
  let stimT = 0;
  const armRuhe = A.flach ? 0.3 : 0.38;

  function update(t, dt, state) {
    dt = Math.min(dt || 0.016, 0.1);
    const still = !!(state && state.still);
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

    // Atmen und Wippen: im Kampf schneller und federnder
    wClock += dt * (3.1 + fight * 5.5);
    const w = wClock;
    const s = Math.sin(w);
    let sy = 1 + s * (0.028 + fight * 0.03) - fight * 0.045;
    let leanX = fight * 0.16 + Math.sin(w * 0.5) * 0.02;
    let jumpY = fight * Math.max(0, Math.sin(w)) * 0.035;
    let jumpZ = 0;
    let chop = 0;
    let maul = 0.03 + fight * 0.22 + fight * Math.max(0, Math.sin(w * 0.5 + ph)) * 0.12; // im Kampf Zähne zeigen
    let nick = -fight * 0.14; // Kopf: + = nach unten
    let schwanzHoch = fight * 0.35;

    // Angriffs-Sprung: ducken, nach vorn schnellen und zubeißen/zuschlagen, zurückfedern
    if (lungeT >= 0) {
      lungeT += dt;
      const p = lungeT / LUNGE;
      if (p >= 1) lungeT = -1;
      else if (p < 0.18) {
        const k = Math.sin((p / 0.18) * PI * 0.5);
        sy *= 1 - 0.2 * k;
        jumpZ = -0.06 * k;
        leanX -= 0.14 * k;
        maul += 0.5 * k;
        nick -= 0.2 * k;
      } else if (p < 0.48) {
        const k = (p - 0.18) / 0.3;
        const out = 1 - (1 - k) * (1 - k);
        sy *= 1 + 0.16 * (1 - k);
        jumpZ = -0.06 + 0.66 * out;
        jumpY = Math.sin(k * PI) * 0.24;
        leanX += 0.42 * Math.sin(k * PI * 0.8);
        chop = Math.sin(k * PI);
        maul += 0.75 * (1 - k * 0.8);
        nick += 0.1 * k;
        schwanzHoch += 0.5;
      } else {
        const k = (p - 0.48) / 0.52;
        const back = k * k * (3 - 2 * k);
        jumpZ = 0.6 * (1 - back) - 0.05 * Math.sin(k * PI * 2) * (1 - k);
        jumpY = Math.sin(k * PI) * 0.07;
        sy *= 1 - 0.12 * Math.sin(Math.min(1, k * 2.2) * PI) * (1 - k);
        leanX += 0.1 * (1 - k);
        schwanzHoch += 0.5 * (1 - k);
      }
    }

    // Leerlauf: Gewicht verlagern, ab und zu eine kleine Eigenheit
    const ruhig = still || mood ? 0 : 1 - fight;
    let posX = Math.sin(t * 0.9 + ph) * 0.022 * ruhig;
    let rollZ = -Math.sin(t * 0.9 + ph) * 0.04 * ruhig;
    if (!act && !mood && !still && lungeT < 0 && t > nextAct && fight < 0.5) {
      act = ACT_NAMEN[Math.floor(rand() * ACT_NAMEN.length) % ACT_NAMEN.length];
      actT = 0;
    }
    let winkArm = 0;
    let streck = 0;
    let tanz = 0;
    let bruell = 0;
    if (act) {
      actT += dt;
      const p = actT / ACTS[act];
      if (p >= 1 || mood || still) {
        act = null;
        nextAct = t + 2.5 + rand() * 6;
      } else {
        const an = Math.sin(Math.min(1, p) * PI);
        if (act === 'huepfer') {
          const h = Math.abs(Math.sin(p * PI * 2));
          jumpY += h * 0.13;
          sy *= 0.92 + h * 0.14 * an + 0.08 * (1 - an);
        } else if (act === 'winken') winkArm = Math.min(1, an * 2);
        else if (act === 'strecken') {
          streck = an;
          sy *= 1 + 0.08 * an;
          leanX -= 0.1 * an;
          maul += 0.5 * an; // gähnen
          nick -= 0.25 * an;
        } else if (act === 'bruellen') {
          // ausholen (zurücklehnen), dann nach vorn brüllen
          const vor = Math.min(1, Math.max(0, (p - 0.25) / 0.2));
          bruell = Math.min(1, an * 1.6) * vor;
          leanX += -0.16 * Math.sin(Math.min(1, p / 0.3) * PI) + 0.2 * bruell;
          maul += 0.85 * bruell;
          nick -= 0.22 * bruell;
          posX += Math.sin(t * 50) * 0.006 * bruell;
          schwanzHoch += 0.4 * bruell;
        } else {
          tanz = Math.min(1, an * 2);
          posX += Math.sin(actT * 7) * 0.06 * tanz;
          rollZ += Math.sin(actT * 7) * 0.15 * tanz;
          jumpY += Math.abs(Math.sin(actT * 7)) * 0.05 * tanz;
        }
      }
    }

    // Gefühle
    let drehung = 0;
    if (freude) {
      const h = Math.abs(Math.sin(t * 8.5 + ph));
      jumpY += h * (0.11 + 0.09 * jubel) * freude;
      sy *= 1 + (h - 0.45) * 0.16 * freude;
      rollZ += Math.sin(t * 8.5 + ph) * 0.08 * freude;
      maul += (0.35 + 0.25 * h) * freude;
      nick -= 0.15 * freude;
      schwanzHoch += 0.3 * freude;
      const dreh = Math.min(1, Math.max(0, (mt - 0.15) / 0.55));
      if (jubel && seed > 0.45) drehung = dreh * dreh * (3 - 2 * dreh) * PI * 2;
    }
    if (schreck) {
      jumpY += Math.sin(Math.min(1, mt / 0.35) * PI) * 0.14;
      sy *= 1 + 0.07 * schreck;
      leanX -= 0.24 * schreck;
      jumpZ -= 0.1 * schreck;
      posX += Math.sin(t * 46) * 0.014 * schreck;
      maul += 0.6 * schreck;
      nick -= 0.1 * schreck;
    }
    if (trauer) {
      sy *= 1 - 0.07 * trauer;
      leanX += 0.2 * trauer;
      nick += 0.38 * trauer;
      rollZ += Math.sin(t * 2.2 + ph) * 0.05 * trauer;
      schwanzHoch -= 0.3 * trauer;
    }

    const sx = 1 / Math.sqrt(sy);
    body.scale.set(sx, sy, sx);
    rig.position.set(posX, pedH + jumpY, jumpZ);
    rig.rotation.y = drehung;

    // gelegentlich umschauen (nicht im Kampf): der Kopf dreht mehr als der Körper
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
    const schuettel = Math.sin(t * 3.1 + ph) * 0.2 * trauer; // traurig den Kopf schütteln
    body.rotation.set(leanX, yaw * 0.25, Math.sin(w * 0.5 + 1) * 0.02 + rollZ);
    const atem = still ? 0 : Math.sin(w * 0.5 + 0.6) * 0.025;
    kopf.rotation.set(nick + atem - leanX * 0.45, yaw * 0.75 + schuettel, yaw * 0.1 + Math.sin(actT * 7) * 0.12 * tanz - rollZ * 0.5);
    pupils.position.set(yaw * eR * 0.35, -eR * 0.3 * trauer, 0);
    kiefer.rotation.x = Math.min(1.05, Math.max(0, maul + chop * 0.25)) * 0.62;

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
    const gross = 1 + 0.2 * schreck;
    eyes.scale.set(gross, open * (1 - fight * 0.22) * gross * (1 - 0.4 * trauer), 1);
    const weint = trauer > 0.35;
    traenen.visible = weint;
    if (weint) {
      for (let i = 0; i < tropfen.length; i++) {
        const u = (t * 1.4 + i * 0.5 + seed) % 1;
        tropfen[i].position.y = -eR * (0.8 + u * 2.4);
        tropfen[i].visible = u < 0.85;
      }
    }

    // Arme: locker pendeln, im Kampf hoch (Klauen bereit), beim Sprung schlägt der Waffenarm zu
    const swing = still ? 0 : s * 0.07;
    let zL = armRuhe + swing + fight * (1.4 + s * 0.1);
    let zR = armRuhe + swing + fight * 1.05 - chop * 0.55;
    let xL = -fight * 0.5;
    let xR = -fight * 0.5 - chop * 1.5;
    const wink = Math.sin(t * 14 + ph);
    const hoch = Math.max(freude, streck);
    zL = lerp(zL, 2.45 + wink * 0.35 * freude, hoch);
    zR = lerp(zR, 2.45 - wink * 0.35 * freude, hoch);
    zR = lerp(zR, 2.3 + wink * 0.45, winkArm);
    zL = lerp(zL, 1.5 + Math.sin(actT * 7) * 0.7, tanz);
    zR = lerp(zR, 1.5 - Math.sin(actT * 7) * 0.7, tanz);
    if (bruell) {
      zL = lerp(zL, 1.05, bruell);
      zR = lerp(zR, 1.05, bruell);
      xL = lerp(xL, 0.5, bruell);
      xR = lerp(xR, 0.5, bruell);
    }
    if (schreck) {
      zL = lerp(zL, 1.75 + Math.sin(t * 40) * 0.12, schreck);
      zR = lerp(zR, 1.75 - Math.sin(t * 40) * 0.12, schreck);
      xL = lerp(xL, -0.7, schreck);
      xR = lerp(xR, -0.7, schreck);
    }
    zL = lerp(zL, 0.1, trauer);
    zR = lerp(zR, 0.1, trauer);
    arms[0].rotation.set(xL, 0, -zL);
    arms[1].rotation.set(xR, 0, zR);

    // Schwanz: wedelt, im Kampf und beim Angriff aufgestellt
    swClock += dt * (2.1 + fight * 4 + freude * 7);
    schwanz.rotation.set(-schwanzHoch * 0.5, still ? 0 : Math.sin(swClock) * (0.2 + 0.2 * freude), schwanzHoch * 0.45 + (still ? 0 : Math.sin(swClock * 0.5) * 0.06));
    if (flammeS) flammeS.scale.y = (element === 0 ? 0.2 : 0.18) * (1 + Math.sin(t * 12 + ph) * 0.13 + Math.sin(t * 7.1) * 0.08);

    if (wings) {
      const flap = Math.sin((flapClock += dt * (6 + fight * 8 + freude * 5)));
      const auf = Math.max(fight, freude, bruell) * 0.25;
      for (let i = 0; i < 2; i++) {
        const sgn = i === 0 ? -1 : 1;
        wings[i].rotation.set(0, sgn * (-0.45 + flap * 0.4 - auf), sgn * (0.12 + flap * 0.14 + auf));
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
      halo.rotation.set(PI / 2 + Math.sin(t * 1.3 + ph) * 0.14, Math.cos(t * 1.1 + ph) * 0.14, 0);
      const a = 1 + Math.sin(t * 2.4 + ph) * 0.05;
      aura.scale.set(auraR * a, H * 0.66 * a, auraR * a);
    }
    if (reb > 0) {
      K.tickEvo(t);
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
        fx.aura.scale.set(auraE * a, H * 0.72 * a, auraE * a);
      }
      if (fx.wings) {
        const fl = Math.sin(t * 2.4 + ph);
        fx.wings[0].rotation.set(0, -(0.45 + fl * 0.3), -(0.2 + fl * 0.12));
        fx.wings[1].rotation.set(0, 0.45 + fl * 0.3, 0.2 + fl * 0.12);
      }
      if (fx.crown) {
        fx.crown.position.y = crownY + (reb >= EVO.king ? 0.05 : 0) + Math.sin(t * 2 + ph) * 0.03;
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
  // Für spezial.js (Skins, Phönix, Laserschwert) und waffenfx.js (Schwung): Körper, Waffenarm, Maße, Haut-Netze
  const anker = { body, arm: arms[1], kopf, H, R: A.breit, zBack: -rT(A.rueckenY) * B.tief, wings: wings || [], weapon, hand: HAND, haut: hautNetze, neu: true };
  return { group: root, update, lunge, anker, kopfHoehe: (pedH + (H + lift) * S * grow) };
}
