// Haustiere: kleine Begleiter der Spieler-Monster (Liste und Reihenfolge wie PETS in src/config.ts).
//
// ---------------------------------------------------------------------------------------------
// Schnittstelle
//
//   const pet = createPet(kind, rarity, { golden });
//   pet.group                 Ankerpunkt: hierhin stellen, wo das Tier wohnen soll (Boden auf y = 0).
//                             Das Tier bewegt sich von selbst im Umkreis von etwa 0.6 um diesen Punkt.
//   pet.update(t, dt, state)  jedes Bild aufrufen. state.mood (freiwillig):
//                               'idle'  normal (Vorgabe)
//                               'happy' aufgedreht: schneller, höhere Hüpfer (Futter, neue Stufe)
//                               'sleep' ruht am Anker, atmet nur
//   pet.kind, pet.name        Art (Index in PET_NAMES) und ihr Name
//   pet.dispose()             nichts zu tun (alle Netze sind geteilt), nur der Form halber
//
//   kind    0 Krümel, 1 Fussel, 2 Kieselchen, 3 Sockenmotte, 4 Klammerkäfer, 5 Knopfspinne,
//           6 Teebeutel-Qualle, 7 Toastgespenst, 8 Glückskeks-Drache, 9 Sternschnuppe
//   rarity  0 gewöhnlich … 3 legendär: Farbe des Leuchtrings am Boden (PAL.RARITY); ab episch heller,
//           legendär mit kreisenden Funken
//   golden  true: das ganze Tier in Gold
//
// Größe: 0.4 bis 0.65 Einheiten (ein Monster ist etwa 1 breit). Je Tier 2 bis 5 Zeichenaufrufe.
// Alle Netze entstehen einmal je Art und werden von allen Tieren derselben Art geteilt.
//
// Außerdem hier zu Hause, weil islands.js denselben Baukasten braucht:
//   Sculpt        sammelt viele Formen zu EINEM Netz mit Eckfarben (plus eins für Leuchtendes)
//   SOLID, GLOW   die zwei Materialien dazu (Eckfarben; GLOW strahlt ab Faktor ~1.3 im Bloom)

import { THREE, PAL } from './kit.js';

export const PET_NAMES = ['Krümel', 'Fussel', 'Kieselchen', 'Sockenmotte', 'Klammerkäfer', 'Knopfspinne', 'Teebeutel-Qualle', 'Toastgespenst', 'Glückskeks-Drache', 'Sternschnuppe',
  'Gummibärchen', 'Radiergummi-Raupe', 'Kronkorken-Krabbe', 'Seifenblasen-Fisch', 'Lampen-Glühwurm', 'Wolkenschaf', 'Kristall-Küken', 'Mond-Eule',
  'Igelchen', 'Schneckerich', 'Quakfrosch', 'Flattermaus', 'Frostpinguin', 'Funkelfuchs', 'Einhorn-Fohlen', 'Sternenwal', 'Sonnenphönix', 'Nebeldrache'];
const HALF = Math.PI / 2;

const TAU = Math.PI * 2;

// ------------------------------------------------------------------ Formen

// Grundformen als nackte Zahlenreihen: daraus setzt Sculpt die Netze zusammen.
const SH = (() => {
  const raw = (g, flat) => {
    const n = g.index ? g.toNonIndexed() : g;
    if (flat) n.computeVertexNormals();
    const out = { p: n.attributes.position.array.slice(), n: n.attributes.normal.array.slice() };
    if (n !== g) n.dispose();
    g.dispose();
    return out;
  };
  return {
    sph: raw(new THREE.SphereGeometry(1, 14, 10)),
    half: raw(new THREE.SphereGeometry(1, 14, 6, 0, TAU, 0, Math.PI / 2)),
    cone: raw(new THREE.ConeGeometry(1, 1, 12)),
    cyl: raw(new THREE.CylinderGeometry(1, 1, 1, 12)),
    disc: raw(new THREE.CylinderGeometry(1, 1, 1, 24)),
    rund: raw(new THREE.CylinderGeometry(1, 1, 1, 72)), // fein unterteilte Scheibe: große Schollen, deren Rand gebogen wird
    stump: raw(new THREE.CylinderGeometry(0.62, 1, 1, 10)),
    torus: raw(new THREE.TorusGeometry(1, 0.07, 6, 30)),
    ring: raw(new THREE.TorusGeometry(1, 0.16, 8, 26)),
    box: raw(new THREE.BoxGeometry(1, 1, 1), true),
    octa: raw(new THREE.OctahedronGeometry(1), true),
    ico: raw(new THREE.IcosahedronGeometry(1, 0), true),
    spire: raw(new THREE.ConeGeometry(1, 1, 6), true),
    roof: raw(new THREE.ConeGeometry(1, 1, 4), true),
    rock: raw(new THREE.ConeGeometry(1, 1, 9), true),
    quad: raw(new THREE.PlaneGeometry(1, 1)),
  };
})();

// Feinere Rundungen für die Nahansicht (Sculpt.fein, nur Gebäude): kleine Teile bekommen weniger, große mehr Ecken.
const FEIN = (() => {
  const raw = (g) => { const n = g.toNonIndexed(); const out = { p: n.attributes.position.array.slice(), n: n.attributes.normal.array.slice() }; n.dispose(); g.dispose(); return out; };
  const stufen = (klein, mittel, a, b, c) => { const x = raw(a()), y = raw(b()), z = raw(c()); return (r) => (r < klein ? x : r < mittel ? y : z); };
  const kugel = (w, h) => () => new THREE.SphereGeometry(1, w, h);
  const kuppel = (w, h) => () => new THREE.SphereGeometry(1, w, h, 0, TAU, 0, Math.PI / 2);
  const walze = (oben, n) => () => new THREE.CylinderGeometry(oben, 1, 1, n);
  const kegel = (n) => () => new THREE.ConeGeometry(1, 1, n);
  const reif = (t, a, b) => () => new THREE.TorusGeometry(1, t, a, b);
  return {
    sph: stufen(0.055, 0.13, kugel(7, 5), kugel(12, 9), kugel(15, 11)),
    half: stufen(0.07, 0.17, kuppel(8, 3), kuppel(14, 6), kuppel(20, 8)),
    cyl: stufen(0.04, 0.13, walze(1, 7), walze(1, 12), walze(1, 18)),
    cone: stufen(0.04, 0.13, kegel(6), kegel(12), kegel(18)),
    disc: stufen(0.05, 0.14, walze(1, 10), walze(1, 20), walze(1, 28)),
    stump: stufen(0.04, 0.13, walze(0.62, 8), walze(0.62, 12), walze(0.62, 16)),
    torus: stufen(0.06, 0.2, reif(0.07, 4, 10), reif(0.07, 4, 18), reif(0.07, 6, 32)),
    ring: stufen(0.06, 0.2, reif(0.16, 5, 10), reif(0.16, 6, 18), reif(0.16, 8, 26)),
  };
})();

const _m = new THREE.Matrix4();
const _l = new THREE.Matrix4();
const _n3 = new THREE.Matrix3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();
const _v = new THREE.Vector3();
const _c = new THREE.Color();

function compose(out, pos, scale, rot) {
  _p.set(pos[0], pos[1], pos[2]);
  if (typeof scale === 'number') _s.setScalar(scale);
  else _s.set(scale[0], scale[1], scale[2]);
  if (rot) _q.setFromEuler(_e.set(rot[0], rot[1], rot[2]));
  else _q.identity();
  return out.compose(_p, _q, _s);
}

/** Sammelt viele Formen und macht daraus ein Netz (plus eins für alles Leuchtende). */
export class Sculpt {
  constructor() {
    this.sp = []; this.sn = []; this.sc = [];
    this.gp = []; this.gc = [];
    this.stack = [new THREE.Matrix4()];
    /** Farbumrechnung (z. B. alles in Gold); null = Farben wie angegeben. */
    this.tint = null;
    /** Kippt die Flächenrichtungen nach oben (für Fels an der Unterseite, der sonst kein Licht bekäme). */
    this.lift = 0;
    /** Verformt den Grundriss: (x, z) => Faktor. Kleine Formen wandern als Ganzes mit, große werden Ecke für Ecke gebogen. */
    this.warp = null;
    /** Nahansicht: rundere Formen; Gebäude zeichnen dann auch ihre Kleinteile (detail.js). */
    this.fein = false;
  }
  /** Ab hier gilt ein eigener Ursprung (für zusammengesetzte Dinge); pop() beendet ihn. */
  push(pos, scale = 1, rot = null) {
    const top = this.stack[this.stack.length - 1];
    this.stack.push(top.clone().multiply(compose(_l, pos, scale, rot)));
    return this;
  }
  pop() {
    this.stack.pop();
    return this;
  }
  _put(shape, hex, k, pos, scale, rot, glow) {
    _m.multiplyMatrices(this.stack[this.stack.length - 1], compose(_l, pos, scale, rot));
    let g = SH[shape];
    const f = this.fein && FEIN[shape];
    if (f) { // Größe quer zur Achse (bei Reifen die x/y-Ebene)
      const e = _m.elements, quer = shape === 'torus' || shape === 'ring' ? 4 : 8;
      const r = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[quer], e[quer + 1], e[quer + 2]));
      if (r < 1.5) g = f(r); // große Böden und Schollen bleiben, wie sie sind
    }
    _c.set(hex);
    if (this.tint) this.tint(_c, glow);
    const P = glow ? this.gp : this.sp;
    const C = glow ? this.gc : this.sc;
    if (!glow) _n3.getNormalMatrix(_m);
    const W = this.warp;
    let fest = null; // kleine Form: eine Verschiebung für alle Ecken
    if (W) {
      const e = _m.elements;
      const gr = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[8], e[9], e[10]));
      if (gr < 1.5) { const f = W(e[12], e[14]) - 1; fest = [e[12] * f, e[14] * f]; }
    }
    for (let i = 0; i < g.p.length; i += 3) {
      _v.set(g.p[i], g.p[i + 1], g.p[i + 2]).applyMatrix4(_m);
      if (fest) { _v.x += fest[0]; _v.z += fest[1]; } else if (W) { const f = W(_v.x, _v.z); _v.x *= f; _v.z *= f; }
      P.push(_v.x, _v.y, _v.z);
      C.push(_c.r * k, _c.g * k, _c.b * k);
      if (!glow) {
        _v.set(g.n[i], g.n[i + 1], g.n[i + 2]).applyMatrix3(_n3).normalize();
        if (this.lift) {
          _v.y += this.lift;
          _v.normalize();
        }
        this.sn.push(_v.x, _v.y, _v.z);
      }
    }
  }
  /** Feste Form. pos, scale, rot wie in kit.js; k hellt die Farbe auf oder dunkelt sie ab. */
  add(shape, hex, pos = [0, 0, 0], scale = 1, rot = null, k = 1) {
    this._put(shape, hex, k, pos, scale, rot, false);
    return this;
  }
  /** Leuchtende Form: Farbe mal k, ab etwa 1.3 strahlt sie im Bloom. */
  glow(shape, hex, k, pos = [0, 0, 0], scale = 1, rot = null) {
    this._put(shape, hex, k, pos, scale, rot, true);
    return this;
  }
  /** Fertige Geometrien: { solid, glow } (je null, wenn leer). Der Sammler ist danach verbraucht. */
  geos() {
    let solid = null;
    let glow = null;
    if (this.sp.length) {
      solid = new THREE.BufferGeometry();
      solid.setAttribute('position', new THREE.Float32BufferAttribute(this.sp, 3));
      solid.setAttribute('normal', new THREE.Float32BufferAttribute(this.sn, 3));
      solid.setAttribute('color', new THREE.Float32BufferAttribute(this.sc, 3));
    }
    if (this.gp.length) {
      glow = new THREE.BufferGeometry();
      glow.setAttribute('position', new THREE.Float32BufferAttribute(this.gp, 3));
      glow.setAttribute('color', new THREE.Float32BufferAttribute(this.gc, 3));
    }
    this.sp = this.sn = this.sc = this.gp = this.gc = null;
    return { solid, glow };
  }
}

/** Mattes Spielzeug mit Eckfarben – ein Material für alle Inseln, Bauwerke und Haustiere. */
export const SOLID = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.56, metalness: 0 });
/** Leuchtendes mit Eckfarben; Werte über 1 strahlen im Bloom. */
export const GLOW = new THREE.MeshBasicMaterial({ vertexColors: true });
const GOLDEN = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.62, emissive: 0x7a4a00, emissiveIntensity: 0.4 });

// ------------------------------------------------------------------ die Arten

const INK = PAL.ink;
const WHITE = 0xf4eee0;

/** Zwei Kulleraugen, die nach +z schauen. */
function eyes(S, y, z, dx, r, lid = 0) {
  const tint = S.tint; // Augen bleiben auch bei der goldenen Variante weiß
  for (const s of [-1, 1]) {
    S.tint = null;
    S.add('sph', WHITE, [s * dx, y, z], [r, r, r * 0.6]);
    S.add('sph', INK, [s * dx * 0.96, y - r * 0.05, z + r * 0.42], [r * 0.56, r * 0.6, r * 0.36]);
    S.tint = tint;
    if (lid) S.add('sph', lid, [s * dx, y + r * 0.42, z + r * 0.08], [r * 1.08, r * 0.72, r * 0.7]);
  }
}

// Jede Art: build(S, W) füllt den Körper S und (falls vorhanden) die Flügel W[0] links, W[1] rechts.
// wing: Drehpunkt der Flügel (x gespiegelt). move: Bewegungsart, siehe update().
const KINDS = [
  { // 0 Krümel: Kekskrümel mit Schokostückchen, hüpft
    move: 'hop', r: 0.42, speed: 0.9,
    build(S) {
      const C = 0xdba45e;
      S.add('ico', C, [0, 0.16, 0], [0.18, 0.15, 0.17], [0.3, 0.4, 0.1]);
      S.add('ico', C, [0.1, 0.22, -0.04], 0.09, [1, 2, 0], 1.08);
      S.add('ico', C, [-0.1, 0.12, 0.03], 0.085, [2, 1, 0], 0.92);
      S.add('ico', C, [0.02, 0.27, 0.02], 0.07, [0, 1, 2], 1.12);
      for (const [x, y, z] of [[0.12, 0.2, 0.09], [-0.09, 0.25, 0.06], [0.0, 0.1, 0.16], [-0.14, 0.14, -0.06], [0.06, 0.3, -0.04]]) {
        S.add('ico', 0x55301c, [x, y, z], 0.034, [x * 9, y * 7, 0]);
      }
      eyes(S, 0.19, 0.145, 0.065, 0.045);
      S.add('sph', INK, [0, 0.115, 0.165], [0.022, 0.014, 0.012]);
      for (const s of [-1, 1]) S.add('half', 0x8a5a2e, [s * 0.08, 0, 0.03], [0.05, 0.04, 0.065]);
    },
  },
  { // 1 Fussel: Staubflocke, treibt dicht über dem Boden
    move: 'drift', r: 0.5, speed: 0.45, hover: 0.07,
    build(S) {
      const C = 0xbdb6d6;
      S.add('sph', C, [0, 0.2, 0], 0.16);
      const lumps = [[0.12, 0.25, 0.02, 0.1], [-0.12, 0.23, 0.0, 0.1], [0.03, 0.33, -0.02, 0.095], [-0.05, 0.11, 0.03, 0.1], [0.09, 0.12, -0.05, 0.09], [0, 0.22, -0.12, 0.11], [-0.1, 0.31, -0.05, 0.075]];
      lumps.forEach(([x, y, z, r], i) => S.add('sph', C, [x, y, z], r, null, 0.9 + (i % 3) * 0.09));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * TAU + 0.4;
        const up = 0.5 + (i % 3) * 0.35;
        S.add('cyl', C, [Math.cos(a) * 0.2, 0.22 + up * 0.1, Math.sin(a) * 0.17 - 0.03], [0.007, 0.13, 0.007], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1], 0.72);
      }
      eyes(S, 0.22, 0.135, 0.07, 0.055);
    },
  },
  { // 2 Kieselchen: müder Kiesel mit Moos, sitzt und ruckelt
    move: 'sit', r: 0.3, speed: 0.35,
    build(S) {
      S.add('sph', 0x8f95aa, [0, 0.12, 0], [0.21, 0.125, 0.17]);
      S.add('sph', 0xaab1c6, [0.03, 0.17, 0.0], [0.15, 0.085, 0.12]);
      S.add('half', 0x6cc05a, [-0.07, 0.19, -0.02], [0.1, 0.06, 0.09]);
      S.add('sph', 0x8fe07a, [-0.1, 0.25, 0.0], 0.022);
      S.add('sph', 0xff9ac0, [-0.04, 0.262, -0.04], 0.02);
      eyes(S, 0.15, 0.135, 0.075, 0.042, 0x8f95aa);
      S.add('sph', INK, [0, 0.095, 0.158], [0.03, 0.008, 0.01]);
      for (const s of [-1, 1]) S.add('half', 0x73798f, [s * 0.11, 0, 0.05], [0.05, 0.035, 0.06]);
    },
  },
  { // 3 Sockenmotte: Motte mit Ringelsocken-Flügeln, flattert
    move: 'flutter', r: 0.5, speed: 0.8, hover: 0.55, wing: [0.05, 0.04, 0.0], flap: 9, scale: 1.3,
    build(S, W) {
      const F = 0xf1e3c6;
      S.add('sph', F, [0, 0, -0.02], [0.065, 0.06, 0.13]);
      S.add('sph', F, [0, 0.03, 0.12], 0.068, null, 1.05);
      S.add('sph', 0xd9c49b, [0, -0.005, -0.12], [0.045, 0.04, 0.07]);
      for (const s of [-1, 1]) {
        S.add('cyl', INK, [s * 0.035, 0.115, 0.15], [0.005, 0.1, 0.005], [0.5, 0, -s * 0.35]);
        S.add('sph', 0xff6b81, [s * 0.052, 0.16, 0.175], 0.016);
      }
      eyes(S, 0.045, 0.165, 0.035, 0.03);
      // Flügel = platte Ringelsocke: Schaft mit Streifen, Ferse und Spitze in Rot
      W.forEach((w, i) => {
        const s = i ? 1 : -1;
        w.add('box', 0x86a8e0, [s * 0.13, 0, 0.0], [0.2, 0.012, 0.13]);
        for (let k = 0; k < 3; k++) w.add('box', WHITE, [s * (0.07 + k * 0.055), 0.002, 0.0], [0.022, 0.015, 0.132]);
        w.add('sph', 0x86a8e0, [s * 0.22, 0, -0.07], [0.07, 0.008, 0.11]);
        w.add('sph', 0xff6b81, [s * 0.225, 0.002, -0.15], [0.055, 0.01, 0.05]);
        w.add('sph', 0xff6b81, [s * 0.235, 0.002, 0.045], [0.04, 0.01, 0.045]);
      });
    },
  },
  { // 4 Klammerkäfer: Wäscheklammer auf sechs Beinen, flitzt in Schüben
    move: 'dash', r: 0.5, speed: 1.1, scale: 1.35,
    build(S) {
      const WOOD = 0xe2b272;
      S.add('box', WOOD, [0, 0.135, 0.02], [0.075, 0.034, 0.3], [-0.09, 0, 0]);
      S.add('box', WOOD, [0, 0.085, 0.02], [0.075, 0.034, 0.3], [0.09, 0, 0], 0.9);
      S.add('box', WOOD, [0, 0.172, 0.15], [0.078, 0.012, 0.035], [-0.09, 0, 0], 0.75);
      S.add('ring', 0xc3cbd8, [0, 0.11, -0.03], [0.05, 0.05, 0.05], [0, Math.PI / 2, 0]);
      S.add('cyl', 0xc3cbd8, [0, 0.11, -0.03], [0.012, 0.1, 0.012], [0, 0, Math.PI / 2]);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const z = -0.09 + i * 0.085;
          S.add('cyl', INK, [s * 0.075, 0.075, z], [0.008, 0.11, 0.008], [0, 0, s * 0.95]);
          S.add('cyl', INK, [s * 0.125, 0.025, z], [0.008, 0.07, 0.008], [0, 0, -s * 0.25]);
        }
        S.add('cyl', INK, [s * 0.03, 0.2, 0.1], [0.005, 0.06, 0.005]);
      }
      eyes(S, 0.235, 0.105, 0.03, 0.028);
    },
  },
  { // 5 Knopfspinne: Hosenknopf auf acht Beinen, läuft seitwärts
    move: 'crab', r: 0.48, speed: 0.6,
    build(S) {
      const B = 0xff5c8a;
      S.push([0, 0.17, 0], 1, [1.05, 0, 0]);
      S.add('disc', B, [0, 0, 0], [0.15, 0.04, 0.15]);
      S.add('ring', B, [0, 0.02, 0], [0.135, 0.135, 0.11], [Math.PI / 2, 0, 0], 0.82);
      for (const [x, z] of [[-0.04, -0.04], [0.04, -0.04], [-0.04, 0.04], [0.04, 0.04]]) S.add('disc', INK, [x, 0.022, z], [0.022, 0.01, 0.022]);
      S.pop();
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const a = -0.75 + i * 0.5;
          const cx = s * Math.cos(a);
          const cz = Math.sin(a);
          S.add('cyl', INK, [cx * 0.17, 0.2, cz * 0.14], [0.008, 0.15, 0.008], [cz * 0.9, 0, -cx * 0.9]);
          S.add('cyl', INK, [cx * 0.255, 0.115, cz * 0.215], [0.008, 0.23, 0.008], [-cz * 0.22, 0, cx * 0.22]);
        }
      }
      eyes(S, 0.3, 0.085, 0.045, 0.036);
    },
  },
  { // 6 Teebeutel-Qualle: Teebeutel mit Faden, Schildchen und Fangarmen, pulsiert
    move: 'pulse', r: 0.42, speed: 0.35, hover: 0.52,
    build(S) {
      const PAPER = 0xeadfc4;
      S.add('sph', PAPER, [0, 0, 0], [0.135, 0.13, 0.06]);
      S.add('box', PAPER, [0, 0, 0], [0.2, 0.2, 0.045]);
      S.add('sph', 0xa8713c, [0, -0.045, 0.004], [0.105, 0.065, 0.06]);
      S.add('box', PAPER, [0, 0.11, 0], [0.2, 0.035, 0.02], null, 0.88);
      for (let i = 0; i < 5; i++) S.add('roof', PAPER, [-0.08 + i * 0.04, 0.138, 0], [0.028, 0.03, 0.012], null, 0.88);
      S.add('cyl', WHITE, [0.03, 0.2, 0], [0.004, 0.16, 0.004], [0, 0, -0.35]);
      S.add('box', 0x1fd1b8, [0.075, 0.29, 0], [0.09, 0.075, 0.012], [0, 0, -0.2]);
      S.glow('sph', 0xfff0c0, 1.25, [0.075, 0.29, 0.008], [0.022, 0.022, 0.006]);
      for (let i = 0; i < 4; i++) {
        const x = -0.075 + i * 0.05;
        for (let k = 0; k < 4; k++) S.add('sph', PAPER, [x + Math.sin(k * 1.3 + i) * 0.012, -0.125 - k * 0.045, 0], 0.024 - k * 0.004, null, 1 - k * 0.06);
      }
      S.glow('box', 0x1fd1b8, 1.2, [0, -0.102, 0], [0.2, 0.012, 0.08]);
      eyes(S, 0.05, 0.05, 0.048, 0.036);
      S.add('sph', INK, [0, 0.012, 0.06], [0.016, 0.01, 0.008]);
      for (const s of [-1, 1]) S.add('sph', 0xff9ab0, [s * 0.085, 0.02, 0.05], [0.018, 0.011, 0.006]);
    },
  },
  { // 7 Toastgespenst: Toastscheibe als Gespenst, schwebt und schaukelt
    move: 'sway', r: 0.45, speed: 0.5, hover: 0.5,
    build(S) {
      const CRUMB = 0xf5dca6;
      const CRUST = 0xb7773a;
      S.add('box', CRUST, [0, 0, -0.008], [0.27, 0.25, 0.05]);
      S.add('box', CRUMB, [0, 0, 0.008], [0.225, 0.215, 0.05]);
      for (const s of [-1, 1]) {
        S.add('cyl', CRUST, [s * 0.075, 0.115, -0.008], [0.09, 0.05, 0.075], [Math.PI / 2, 0, 0]);
        S.add('cyl', CRUMB, [s * 0.072, 0.108, 0.008], [0.07, 0.05, 0.058], [Math.PI / 2, 0, 0]);
        S.add('sph', CRUMB, [s * 0.155, -0.02, 0.01], [0.04, 0.028, 0.028], [0, 0, s * 0.6]);
        S.add('sph', 0xff9ab0, [s * 0.075, -0.02, 0.034], [0.022, 0.014, 0.006]);
      }
      for (let i = 0; i < 3; i++) S.add('sph', CRUMB, [-0.075 + i * 0.075, -0.115, 0.006], [0.04, 0.045, 0.026]);
      for (const s of [-1, 1]) S.add('sph', INK, [s * 0.05, 0.035, 0.034], [0.022, 0.03, 0.008]);
      S.add('sph', INK, [0, -0.035, 0.034], [0.02, 0.026, 0.008]);
      S.add('box', 0xffe27a, [0.02, 0.185, 0.005], [0.075, 0.03, 0.06], [0, 0.3, 0.12]);
    },
  },
  { // 8 Glückskeks-Drache: kleiner Drache mit Keks-Flügeln und Zettel am Schwanz, fliegt Kreise
    move: 'circle', r: 0.58, speed: 1.0, hover: 0.62, wing: [0.07, 0.05, -0.02], flap: 6,
    build(S, W) {
      const C = 0xe9b962;
      S.add('sph', C, [0, 0, 0], [0.1, 0.095, 0.15]);
      S.add('sph', 0xf8e2ae, [0, -0.03, 0.02], [0.075, 0.065, 0.115]);
      S.add('sph', C, [0, 0.075, 0.16], 0.095);
      S.add('sph', C, [0, 0.05, 0.245], [0.058, 0.044, 0.06], null, 1.08);
      for (const s of [-1, 1]) {
        S.add('cone', 0xffcf3a, [s * 0.05, 0.175, 0.13], [0.022, 0.08, 0.022], [-0.35, 0, -s * 0.3]);
        S.add('sph', INK, [s * 0.022, 0.058, 0.3], 0.008);
        S.add('sph', C, [s * 0.06, -0.08, 0.06], [0.03, 0.04, 0.035], null, 0.9);
      }
      eyes(S, 0.1, 0.235, 0.048, 0.036);
      [[0, -0.01, -0.15, 0.065], [0, 0.005, -0.23, 0.048], [0, 0.03, -0.295, 0.034]].forEach(([x, y, z, r]) => S.add('sph', C, [x, y, z], r));
      S.add('box', WHITE, [0, 0.045, -0.38], [0.04, 0.005, 0.15], [0.25, 0, 0]);
      for (let i = 0; i < 3; i++) S.add('box', 0xff4b4b, [0, 0.05 + i * 0.011, -0.345 - i * 0.04], [0.026, 0.007, 0.012], [0.25, 0, 0]);
      S.glow('cone', 0xff8a3d, 1.5, [0, 0.045, 0.335], [0.022, 0.07, 0.022], [Math.PI / 2, 0, 0]);
      W.forEach((w, i) => {
        const s = i ? 1 : -1;
        w.add('half', 0xf3cb7c, [s * 0.11, 0, 0], [0.13, 0.035, 0.1]);
        w.add('half', 0xd9a552, [s * 0.11, -0.004, 0], [0.132, 0.012, 0.102], [Math.PI, 0, 0]);
        w.add('sph', 0xd9a552, [s * 0.12, 0.018, 0], [0.12, 0.012, 0.012]);
      });
    },
  },
  { // 9 Sternschnuppe: leuchtender Stern mit Gesicht und buntem Schweif, saust im Kreis
    move: 'comet', r: 0.6, speed: 1.6, hover: 0.6,
    build(S) {
      const G = 0xffd23d;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU;
        S.glow('spire', G, 1.12, [Math.sin(a) * 0.12, Math.cos(a) * 0.12, 0], [0.07, 0.17, 0.045], [0, 0, -a]);
      }
      S.glow('sph', G, 1.05, [0, 0, 0], [0.115, 0.115, 0.06]);
      for (const s of [-1, 1]) {
        S.add('sph', INK, [s * 0.04, 0.02, 0.058], [0.018, 0.026, 0.01]);
        S.add('sph', 0xff7aa8, [s * 0.07, -0.02, 0.054], [0.018, 0.011, 0.006]);
      }
      S.add('sph', INK, [0, -0.03, 0.06], [0.026, 0.012, 0.008]);
      const TAIL = [0xff5c9a, 0xff9a3d, 0xffe14d, 0x5fe38a, 0x4dc3ff];
      TAIL.forEach((c, i) => S.glow('sph', c, 1.25, [Math.sin(i * 1.7) * 0.02, Math.cos(i * 2.1) * 0.02, -0.15 - i * 0.085], 0.05 - i * 0.008));
    },
  },  // ---- Item-Ausbau (10.12.): je Seltenheit zwei mehr, Index 10–17 (src/config.ts PETS)
  { // 10 Gummibärchen: durchscheinend rotes Bärchen, hüpft
    move: 'hop', r: 0.4, speed: 1.0,
    build(S) {
      const C = 0xff4b5c;
      S.add('sph', C, [0, 0.15, 0], [0.13, 0.15, 0.11]);
      S.add('sph', C, [0, 0.32, 0.01], 0.1);
      for (const s of [-1, 1]) {
        S.add('sph', C, [s * 0.075, 0.41, 0], 0.04);
        S.add('sph', C, [s * 0.13, 0.19, 0.04], [0.045, 0.06, 0.045]);
        S.add('sph', C, [s * 0.07, 0.03, 0.03], [0.055, 0.04, 0.06]);
      }
      S.add('sph', 0xff9aa6, [0, 0.29, 0.085], [0.045, 0.035, 0.03]);
      S.add('sph', INK, [0, 0.305, 0.11], [0.015, 0.01, 0.008]);
      eyes(S, 0.35, 0.085, 0.04, 0.028);
    },
  },
  { // 11 Radiergummi-Raupe: rosa-blaue Radiergummi-Glieder, kriecht langsam
    move: 'sit', r: 0.35, speed: 0.4,
    build(S) {
      for (let i = 0; i < 4; i++) {
        S.add('box', i % 2 ? 0x4d7fe0 : 0xff8fbc, [0, 0.07 + (i === 3 ? 0.04 : 0), -0.18 + i * 0.12], [0.12, 0.11, 0.11], [0, 0, 0], 1);
        S.add('box', 0xf4eee0, [0, 0.007, -0.18 + i * 0.12], [0.125, 0.015, 0.1]);
      }
      S.add('box', 0xff8fbc, [0, 0.16, 0.2], [0.14, 0.13, 0.12]);
      for (const s of [-1, 1]) S.add('cyl', INK, [s * 0.04, 0.26, 0.21], [0.008, 0.08, 0.008], [0, 0, -s * 0.3]);
      eyes(S, 0.18, 0.265, 0.035, 0.028);
    },
  },
  { // 12 Kronkorken-Krabbe: Krabbe mit Kronkorken-Panzer, läuft seitwärts
    move: 'crab', r: 0.5, speed: 0.9, scale: 1.25,
    build(S) {
      S.add('disc', 0xd8322c, [0, 0.12, 0], [0.16, 0.05, 0.16]);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * TAU;
        S.add('box', 0xb02a24, [Math.sin(a) * 0.165, 0.11, Math.cos(a) * 0.165], [0.04, 0.05, 0.02], [0, a, 0]);
      }
      S.add('disc', 0xf4eee0, [0, 0.148, 0], [0.08, 0.01, 0.08]);
      S.add('sph', 0xff8a5a, [0, 0.08, 0], [0.14, 0.06, 0.13]);
      for (const s of [-1, 1]) {
        S.add('sph', 0xff8a5a, [s * 0.2, 0.1, 0.12], [0.05, 0.04, 0.04]);
        S.add('cone', 0xff8a5a, [s * 0.24, 0.12, 0.17], [0.03, 0.07, 0.02], [0.5, 0, -s * 0.8]);
        for (let k = 0; k < 3; k++) S.add('cyl', 0xd9604a, [s * (0.15 + k * 0.01), 0.04, -0.06 + k * 0.06], [0.012, 0.11, 0.012], [0, 0, s * 1.0]);
        S.add('cyl', 0xff8a5a, [s * 0.05, 0.18, 0.1], [0.01, 0.08, 0.01]);
      }
      eyes(S, 0.22, 0.11, 0.05, 0.03);
    },
  },
  { // 13 Seifenblasen-Fisch: Fisch in einer schillernden Blase, treibt
    move: 'pulse', r: 0.45, speed: 0.6, hover: 0.45,
    build(S) {
      S.add('sph', 0x4dc3ff, [0, 0, 0], [0.08, 0.07, 0.11]);
      S.add('cone', 0x2a8ad8, [0, 0, -0.14], [0.06, 0.08, 0.02], [HALF, 0, 0]);
      S.add('cone', 0x2a8ad8, [0, 0.07, 0], [0.03, 0.05, 0.015], [0, 0, 0]);
      eyes(S, 0.02, 0.08, 0.04, 0.025);
      S.glow('torus', 0xbfefff, 0.9, [0, 0, 0], [0.2, 0.2, 0.2], [0.3, 0, 0]);
      S.glow('torus', 0xffb4e0, 0.8, [0, 0, 0], [0.2, 0.2, 0.2], [HALF, 0.5, 0]);
      S.glow('sph', 0xffffff, 1.3, [0.08, 0.11, 0.12], 0.025);
    },
  },
  { // 14 Lampen-Glühwurm: Käfer mit Glühbirnen-Hinterteil, flattert
    move: 'flutter', r: 0.5, speed: 0.8, hover: 0.55, wing: [0.04, 0.06, 0.0], flap: 11, scale: 1.25,
    build(S, W) {
      S.add('sph', 0x3a3350, [0, 0.02, 0.08], [0.07, 0.065, 0.08]);
      S.add('cyl', 0xc9d0da, [0, 0.0, -0.02], [0.05, 0.05, 0.05], [HALF, 0, 0]);
      S.glow('sph', 0xfff07a, 1.4, [0, -0.01, -0.12], [0.075, 0.075, 0.1]);
      for (const s of [-1, 1]) S.add('cyl', INK, [s * 0.03, 0.1, 0.13], [0.006, 0.08, 0.006], [0.5, 0, -s * 0.3]);
      eyes(S, 0.04, 0.14, 0.035, 0.026);
      W.forEach((w, i) => w.add('sph', 0xd8e8f0, [(i ? 1 : -1) * 0.1, 0, 0], [0.1, 0.008, 0.055]));
    },
  },
  { // 15 Wolkenschaf: Wolke mit Schafsgesicht, schwebt und schaukelt
    move: 'sway', r: 0.45, speed: 0.5, hover: 0.5,
    build(S) {
      const C = 0xf8f8ff;
      for (const [x, y, z, r] of [[0, 0, 0, 0.13], [0.11, 0.02, -0.03, 0.1], [-0.11, 0.01, -0.02, 0.1], [0.03, 0.09, -0.05, 0.1], [-0.05, -0.06, -0.06, 0.09], [0.07, -0.05, 0.04, 0.08]]) S.add('sph', C, [x, y, z], r);
      S.add('sph', 0x4a4660, [0, 0.0, 0.13], [0.065, 0.075, 0.05]);
      for (const s of [-1, 1]) {
        S.add('sph', 0x4a4660, [s * 0.075, 0.04, 0.11], [0.035, 0.015, 0.02], [0, 0, s * 0.5]);
        S.add('sph', WHITE, [s * 0.025, 0.02, 0.17], 0.018);
        S.add('sph', INK, [s * 0.025, 0.02, 0.183], 0.01);
      }
      S.glow('sph', 0xfff07a, 1.2, [0.06, -0.14, 0.02], [0.01, 0.03, 0.01]);
    },
  },
  { // 16 Kristall-Küken: Küken aus Kristall, leuchtet, fliegt Kreise
    move: 'circle', r: 0.55, speed: 0.95, hover: 0.5, wing: [0.07, 0.03, 0], flap: 8,
    build(S, W) {
      S.glow('ico', 0x8fe0ff, 1.15, [0, 0, 0], [0.1, 0.1, 0.11]);
      S.glow('ico', 0xbff2ff, 1.2, [0, 0.11, 0.06], 0.075);
      S.add('cone', 0xffb43a, [0, 0.1, 0.14], [0.025, 0.05, 0.025], [HALF, 0, 0]);
      eyes(S, 0.13, 0.12, 0.035, 0.022);
      S.glow('octa', 0xffffff, 1.5, [0, 0.2, 0.05], [0.015, 0.04, 0.015]);
      W.forEach((w, i) => w.add('octa', 0x6ff5e0, [(i ? 1 : -1) * 0.07, 0, 0], [0.07, 0.012, 0.05]));
    },
  },
  { // 17 Mond-Eule: blaue Eule mit Mondsichel auf der Brust, flattert
    move: 'flutter', r: 0.5, speed: 0.6, hover: 0.6, wing: [0.09, 0.04, -0.01], flap: 5, scale: 1.2,
    build(S, W) {
      const C = 0x3a4a9a;
      S.add('sph', C, [0, 0, 0], [0.11, 0.13, 0.1]);
      S.add('sph', 0x5a6ac8, [0, -0.02, 0.06], [0.08, 0.1, 0.05]);
      S.glow('torus', 0xfff0a0, 1.3, [0.01, -0.02, 0.105], [0.04, 0.04, 0.12], [0, 0, 0.6]);
      for (const s of [-1, 1]) {
        S.add('cone', C, [s * 0.07, 0.15, 0], [0.03, 0.07, 0.03], [0, 0, -s * 0.3]);
        S.add('sph', 0xffd23d, [s * 0.045, 0.05, 0.085], [0.04, 0.04, 0.02]);
        S.add('sph', INK, [s * 0.045, 0.05, 0.1], 0.02);
      }
      S.add('cone', 0xffa23d, [0, 0.01, 0.105], [0.015, 0.035, 0.015], [Math.PI, 0, 0]);
      W.forEach((w, i) => w.add('sph', 0x2a3a7a, [(i ? 1 : -1) * 0.07, 0, 0], [0.09, 0.02, 0.07]));
    },
  },
  // ---- Dritter Schwung (10.12.): je Seltenheit zwei mehr, Index 18–25 (src/config.ts PETS)
  { // 18 Igelchen: braune Kugel mit Stacheln, hüpft
    move: 'hop', r: 0.4, speed: 0.9,
    build(S) {
      S.add('sph', 0xe8c89a, [0, 0.11, 0.03], [0.11, 0.1, 0.11]);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 1.6 - 0.3, b = (i % 3) * 0.35 - 0.35;
        const x = Math.sin(b) * 0.1, y = 0.12 + Math.cos(a) * 0.09, z = -0.02 - Math.sin(a) * 0.08;
        S.add('cone', 0x6a4a2a, [x, y, z], [0.03, 0.09, 0.03], [-a + 0.2, 0, -b]);
      }
      S.add('sph', 0xe8c89a, [0, 0.1, 0.13], [0.05, 0.045, 0.06]);
      S.add('sph', INK, [0, 0.11, 0.19], 0.018);
      eyes(S, 0.15, 0.1, 0.045, 0.024);
    },
  },
  { // 19 Schneckerich: Schnecke mit gelbem Spiralhaus, kriecht
    move: 'sit', r: 0.35, speed: 0.35,
    build(S) {
      S.add('sph', 0x9ad86a, [0, 0.04, 0.02], [0.08, 0.04, 0.2]);
      S.add('sph', 0x9ad86a, [0, 0.11, 0.15], [0.055, 0.08, 0.055]);
      for (let k = 0; k < 3; k++) S.add('torus', [0xffc83a, 0xff9a3a, 0xffc83a][k], [0, 0.15 + k * 0.012, -0.03], [0.11 - k * 0.035, 0.11 - k * 0.035, 0.9 - k * 0.15], [0, HALF, 0]);
      S.add('sph', 0xffb43a, [0, 0.15, -0.03], [0.04, 0.11, 0.11]);
      for (const s of [-1, 1]) {
        S.add('cyl', 0x9ad86a, [s * 0.03, 0.22, 0.16], [0.008, 0.08, 0.008], [0, 0, -s * 0.25]);
        S.add('sph', WHITE, [s * 0.04, 0.26, 0.16], 0.022);
        S.add('sph', INK, [s * 0.04, 0.26, 0.178], 0.011);
      }
    },
  },
  { // 20 Quakfrosch: grüner Frosch mit Glupschaugen, springt
    move: 'hop', r: 0.45, speed: 1.2, scale: 1.15,
    build(S) {
      const C = 0x4cc45a;
      S.add('sph', C, [0, 0.09, 0], [0.13, 0.09, 0.12]);
      S.add('sph', 0xd8f0a0, [0, 0.07, 0.06], [0.09, 0.06, 0.07]);
      for (const s of [-1, 1]) {
        S.add('sph', C, [s * 0.065, 0.17, 0.04], 0.045);
        S.add('sph', WHITE, [s * 0.065, 0.19, 0.07], 0.03);
        S.add('sph', INK, [s * 0.065, 0.19, 0.095], 0.015);
        S.add('sph', C, [s * 0.12, 0.03, -0.04], [0.06, 0.03, 0.08]);
        S.add('sph', C, [s * 0.08, 0.02, 0.1], [0.035, 0.02, 0.04]);
      }
      S.add('box', 0xd84a6a, [0, 0.085, 0.13], [0.08, 0.008, 0.02]);
      S.add('sph', 0x2f8a3a, [0.05, 0.13, -0.06], 0.02);
      S.add('sph', 0x2f8a3a, [-0.04, 0.15, -0.03], 0.015);
    },
  },
  { // 21 Flattermaus: kleine lila Fledermaus, flattert
    move: 'flutter', r: 0.5, speed: 0.9, hover: 0.6, wing: [0.07, 0.02, 0], flap: 13, scale: 1.15,
    build(S, W) {
      const C = 0x6a4a9a;
      S.add('sph', C, [0, 0, 0], [0.08, 0.09, 0.075]);
      for (const s of [-1, 1]) {
        S.add('cone', C, [s * 0.05, 0.1, 0], [0.03, 0.08, 0.02], [0, 0, -s * 0.25]);
        S.add('cone', WHITE, [s * 0.015, -0.03, 0.07], [0.008, 0.02, 0.008], [Math.PI, 0, 0]);
      }
      eyes(S, 0.03, 0.065, 0.032, 0.024);
      W.forEach((w, i) => {
        const sx = i ? 1 : -1;
        w.add('roof', 0x4a2a7a, [sx * 0.1, 0, 0], [0.12, 0.02, 0.09], [0, HALF / 2, sx * HALF]);
        w.add('cyl', 0x3a1a5a, [sx * 0.1, 0.03, 0], [0.006, 0.18, 0.006], [0, 0, HALF]);
      });
    },
  },
  { // 22 Frostpinguin: Pinguin mit Schal, watschelt und schaukelt
    move: 'sway', r: 0.45, speed: 0.6, scale: 1.15,
    build(S) {
      S.add('sph', 0x2a2e44, [0, 0.16, 0], [0.11, 0.16, 0.1]);
      S.add('sph', WHITE, [0, 0.14, 0.04], [0.085, 0.13, 0.075]);
      S.add('torus', 0x3ab0ff, [0, 0.24, 0], [0.085, 0.085, 0.9], [HALF, 0, 0]);
      S.add('box', 0x3ab0ff, [0.06, 0.18, 0.07], [0.03, 0.09, 0.012], [0, 0, 0.2]);
      S.add('cone', 0xffa23d, [0, 0.25, 0.11], [0.02, 0.05, 0.02], [HALF, 0, 0]);
      for (const s of [-1, 1]) {
        S.add('sph', 0x2a2e44, [s * 0.11, 0.15, 0], [0.025, 0.09, 0.05], [0, 0, -s * 0.25]);
        S.add('sph', 0xffa23d, [s * 0.045, 0.01, 0.05], [0.04, 0.012, 0.05]);
      }
      eyes(S, 0.29, 0.085, 0.035, 0.022);
      S.glow('octa', 0xdff6ff, 1.3, [0.12, 0.34, 0], [0.015, 0.03, 0.015]);
    },
  },
  { // 23 Funkelfuchs: oranger Fuchs mit leuchtender Schwanzspitze, flitzt
    move: 'dash', r: 0.5, speed: 1.2, scale: 1.2,
    build(S) {
      const C = 0xff7a2a;
      S.add('sph', C, [0, 0.1, -0.02], [0.08, 0.075, 0.13]);
      S.add('sph', C, [0, 0.17, 0.1], [0.075, 0.07, 0.07]);
      S.add('cone', WHITE, [0, 0.15, 0.17], [0.035, 0.06, 0.03], [HALF, 0, 0]);
      S.add('sph', INK, [0, 0.15, 0.205], 0.012);
      for (const s of [-1, 1]) {
        S.add('cone', C, [s * 0.045, 0.25, 0.09], [0.03, 0.07, 0.02], [0, 0, -s * 0.2]);
        for (const z of [0.06, -0.08]) S.add('cyl', 0x3a2a2a, [s * 0.04, 0.03, z], [0.014, 0.06, 0.014]);
      }
      S.add('sph', C, [0, 0.16, -0.2], [0.06, 0.06, 0.12], [0.6, 0, 0]);
      S.glow('sph', 0xfff0a0, 1.5, [0, 0.22, -0.28], [0.045, 0.045, 0.05]);
      eyes(S, 0.2, 0.15, 0.03, 0.02);
    },
  },
  { // 24 Einhorn-Fohlen: weißes Pony mit Regenbogenmähne und leuchtendem Horn, hüpft
    move: 'hop', r: 0.5, speed: 1.0, scale: 1.2,
    build(S) {
      S.add('sph', WHITE, [0, 0.14, -0.02], [0.09, 0.08, 0.13]);
      S.add('sph', WHITE, [0, 0.25, 0.1], [0.07, 0.075, 0.08]);
      S.add('sph', 0xffd0e0, [0, 0.22, 0.17], [0.045, 0.035, 0.035]);
      for (const s of [-1, 1]) for (const z of [0.07, -0.09]) S.add('cyl', WHITE, [s * 0.045, 0.05, z], [0.018, 0.1, 0.018]);
      [0xff4a4a, 0xffa23d, 0xffe14d, 0x6fcf5a, 0x4d9fff, 0x9a6bff].forEach((c, i) => {
        S.add('sph', c, [0, 0.31 - i * 0.025, 0.07 - i * 0.03], [0.022, 0.035, 0.03]);
        S.add('sph', c, [0, 0.17 - i * 0.012, -0.15 - i * 0.012], [0.018, 0.03, 0.02], [0.5, 0, 0]);
      });
      S.glow('cone', 0xffe9a0, 1.5, [0, 0.36, 0.12], [0.018, 0.1, 0.018], [0.35, 0, 0]);
      eyes(S, 0.27, 0.16, 0.035, 0.022);
    },
  },
  { // 25 Sternenwal: kleiner Nachthimmel-Wal mit leuchtenden Sternen, schwebt im Kreis
    move: 'circle', r: 0.6, speed: 0.55, hover: 0.55, scale: 1.2,
    build(S) {
      S.add('sph', 0x2a3a8a, [0, 0, 0], [0.11, 0.09, 0.17]);
      S.add('sph', 0x8ab0ff, [0, -0.04, 0.03], [0.08, 0.05, 0.13]);
      S.add('cone', 0x2a3a8a, [0, 0.02, -0.2], [0.07, 0.08, 0.02], [HALF, 0, 0]);
      for (const s of [-1, 1]) S.add('sph', 0x2a3a8a, [s * 0.1, -0.03, 0.03], [0.06, 0.015, 0.035], [0, 0, -s * 0.4]);
      for (const [x, y, z] of [[0.05, 0.06, 0.02], [-0.04, 0.07, -0.06], [0.07, 0.03, -0.09], [-0.07, 0.04, 0.06]]) S.glow('octa', 0xfff0a0, 1.5, [x, y, z], [0.012, 0.02, 0.012]);
      S.glow('sph', 0xbfefff, 1.2, [0, 0.14, 0.05], [0.02, 0.05, 0.02]);
      eyes(S, 0.02, 0.15, 0.05, 0.02);
    },
  },
  { // 26 Sonnenphönix (Unikat): Feuervogel mit Flammenschweif und Krönchen, fliegt Kreise
    move: 'circle', r: 0.65, speed: 0.9, hover: 0.6, scale: 1.45,
    build(S) {
      S.add('sph', 0xff6a1a, [0, 0, 0], [0.09, 0.085, 0.13]);
      S.add('sph', 0xffc23a, [0, -0.02, 0.05], [0.065, 0.055, 0.08]);
      S.add('sph', 0xff6a1a, [0, 0.09, 0.09], [0.065, 0.065, 0.065]);
      S.add('cone', 0xffd23f, [0, 0.08, 0.17], [0.022, 0.06, 0.022], [HALF, 0, 0]);
      for (const s of [-1, 1]) {
        S.add('sph', 0xff3d1a, [s * 0.16, 0.03, -0.01], [0.13, 0.015, 0.06], [0, 0, s * 0.45]);
        S.glow('cone', 0xffc23a, 1.6, [s * 0.27, 0.11, -0.02], [0.03, 0.12, 0.012], [0, 0, -s * 0.9]);
      }
      [[0, 0xffd23f, 0.2], [-0.05, 0xff8a1a, 0.16], [0.05, 0xff5ad0, 0.16]].forEach(([x, c, l]) => S.glow('cone', c, 1.7, [x, -0.02, -0.14 - l / 2], [0.03, l, 0.02], [-HALF, 0, x * 4]));
      for (const x of [-0.035, 0, 0.035]) S.glow('cone', 0xfff0a0, 2, [x, 0.18, 0.09], [0.012, 0.07, 0.012], [0, 0, -x * 6]);
      eyes(S, 0.1, 0.15, 0.035, 0.018);
    },
  },
  { // 27 Nebeldrache (Unikat): türkiser Drache mit leuchtenden Kristallen und Flügeln, schwebt
    move: 'circle', r: 0.65, speed: 0.6, hover: 0.55, scale: 1.45,
    build(S) {
      S.add('sph', 0x2a8a8a, [0, 0, 0], [0.1, 0.1, 0.14]);
      S.add('sph', 0xbafff0, [0, -0.03, 0.05], [0.07, 0.06, 0.1]);
      S.add('sph', 0x2a8a8a, [0, 0.11, 0.11], [0.08, 0.075, 0.08]);
      S.add('sph', 0x3aa8a0, [0, 0.085, 0.18], [0.05, 0.035, 0.05]);
      for (const s of [-1, 1]) {
        S.add('cone', 0xfff0d0, [s * 0.045, 0.2, 0.08], [0.018, 0.09, 0.018], [-0.3, 0, -s * 0.35]);
        S.add('sph', 0x8a5aff, [s * 0.17, 0.08, -0.04], [0.13, 0.012, 0.08], [0, 0, s * 0.6]);
        S.glow('octa', 0xff5ad0, 1.8, [s * 0.27, 0.15, -0.04], [0.025, 0.045, 0.025]);
      }
      for (let i = 0; i < 4; i++) S.glow('octa', 0x6ff5e0, 1.8, [0, 0.11 - i * 0.02, -0.03 - i * 0.07], [0.02, 0.05 - i * 0.008, 0.02]);
      S.add('cone', 0x2a8a8a, [0, -0.01, -0.22], [0.05, 0.16, 0.05], [-HALF, 0, 0]);
      eyes(S, 0.125, 0.18, 0.04, 0.02);
    },
  },
];

// ------------------------------------------------------------------ Netze je Art (einmal, für alle)

/** Farbumrechnung für die goldene Variante: Helligkeit bleibt, der Ton wird Gold. Schwarz bleibt Schwarz. */
function goldTint(c, glow) {
  const lum = c.r * 0.3 + c.g * 0.59 + c.b * 0.11;
  if (lum < 0.02) return;
  const k = glow ? 0.9 : 0.42 + lum * 0.78;
  c.setRGB(1.0 * k, 0.74 * k, 0.2 * k);
}

/** Alle Tiere werden um diesen Faktor größer gezeigt als gebaut (0.4 bis 0.65 Einheiten). */
const SIZE = 1.3;

const PET_CACHE = new Map();
function petGeos(kind, golden) {
  const key = kind * 2 + (golden ? 1 : 0);
  let g = PET_CACHE.get(key);
  if (g) return g;
  const def = KINDS[kind];
  const S = new Sculpt();
  const W = def.wing ? [new Sculpt(), new Sculpt()] : [];
  if (golden) [S, ...W].forEach((x) => { x.tint = goldTint; });
  if (def.scale) [S, ...W].forEach((x) => x.push([0, 0, 0], def.scale));
  def.build(S, W);
  g = { body: S.geos(), wings: W.map((w) => w.geos().solid) };
  PET_CACHE.set(key, g);
  return g;
}

// Leuchtring am Boden in der Farbe der Seltenheit; legendär mit drei Funken
const RING_CACHE = new Map();
function ringGeo(rarity) {
  let g = RING_CACHE.get(rarity);
  if (g) return g;
  const S = new Sculpt();
  const col = PAL.RARITY[rarity];
  const k = [0.55, 0.95, 1.25, 1.45][rarity];
  S.glow('torus', col, k, [0, 0.012, 0], [0.2, 0.2, 0.2], [Math.PI / 2, 0, 0]);
  if (rarity >= 2) S.glow('torus', col, k * 0.8, [0, 0.012, 0], [0.26, 0.26, 0.12], [Math.PI / 2, 0, 0]);
  if (rarity >= 3) for (let i = 0; i < 3; i++) S.glow('octa', col, 1.6, [Math.cos((i / 3) * TAU) * 0.27, 0.1 + i * 0.05, Math.sin((i / 3) * TAU) * 0.27], [0.022, 0.036, 0.022]);
  g = S.geos().glow;
  RING_CACHE.set(rarity, g);
  return g;
}

/** Legendär: Kranz aus fünf Funken, der über dem Tier kreist (ein geteiltes Leucht-Netz, keine Lichter). */
let LEGEND = null;
function legendGeo() {
  if (LEGEND) return LEGEND;
  const S = new Sculpt();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU;
    S.glow('octa', i % 2 ? 0xfff0a0 : PAL.RARITY[3], 1.7, [Math.cos(a) * 0.2, Math.sin(a * 2) * 0.03, Math.sin(a) * 0.2], [0.018, 0.03, 0.018]);
  }
  LEGEND = S.geos().glow;
  return LEGEND;
}

// ------------------------------------------------------------------ createPet

const MAX_SPEED = 2.0; // Einheiten je Sekunde im eigenen Maß des Tiers

/**
 * Baut ein Haustier. kind: Index in PET_NAMES, rarity 0..3, opts.golden: goldene Variante.
 */
export function createPet(kind, rarity = 0, opts = {}) {
  kind = Math.max(0, Math.min(KINDS.length - 1, kind | 0));
  rarity = Math.max(0, Math.min(3, rarity | 0));
  const def = KINDS[kind];
  const geos = petGeos(kind, !!opts.golden);

  const root = new THREE.Group();
  const ring = new THREE.Mesh(ringGeo(rarity), GLOW);
  ring.scale.setScalar(SIZE);
  root.add(ring);
  const rig = new THREE.Group();
  root.add(rig);
  const legend = rarity >= 3 ? new THREE.Mesh(legendGeo(), GLOW) : null;
  if (legend) root.add(legend);
  const solid = new THREE.Mesh(geos.body.solid, opts.golden ? GOLDEN : SOLID);
  solid.castShadow = true;
  rig.add(solid);
  if (geos.body.glow) rig.add(new THREE.Mesh(geos.body.glow, GLOW));
  const wings = geos.wings.map((g, i) => {
    const w = new THREE.Mesh(g, opts.golden ? GOLDEN : SOLID);
    w.castShadow = true;
    w.position.set((i ? 1 : -1) * def.wing[0] * (def.scale || 1), def.wing[1] * (def.scale || 1), def.wing[2] * (def.scale || 1));
    rig.add(w);
    return w;
  });

  const phase = (kind * 1.37 + rarity * 0.61) % TAU;
  const hover = def.hover || 0;
  let px = 0;
  let pz = 0;
  let face = 0;
  let calm = 0; // 0 wach … 1 schläft (weich überblendet)
  let pep = 0; //  0 normal … 1 aufgedreht
  // Eigene Uhren statt t * Tempo: ändert sich das Tempo (Laune), darf die Phase nicht springen.
  // Bei t * Tempo wächst der Sprung mit der Laufzeit – nach Stunden im Stream raste das Tier los.
  let clock = phase; // Bewegungsphase
  let wingClock = phase; // Flügelschlag
  let age = 0; // Sekunden seit dem Erscheinen (sanftes Anlaufen)

  function update(t, dt, state) {
    dt = Math.min(Math.max(dt || 0, 0), 0.05); // Ruckler und Tab im Hintergrund abfangen
    const mood = (state && state.mood) || 'idle';
    calm += ((mood === 'sleep' ? 1 : 0) - calm) * Math.min(1, dt * 3);
    pep += ((mood === 'happy' ? 1 : 0) - pep) * Math.min(1, dt * 4);
    const awake = 1 - calm;
    const sp = def.speed * (1 + pep * 0.8);
    age += dt;
    const ramp = Math.min(1, age); // in der ersten Sekunde anlaufen
    clock += dt * sp * ramp * ramp * (3 - 2 * ramp);
    const a = clock;
    const R = def.r * awake;
    let x = 0;
    let y = 0;
    let z = 0;
    let sy = 1;
    let tilt = 0; // Neigung um z
    let nod = 0; //  Neigung um x
    let spin = null; // feste Blickrichtung statt Laufrichtung

    switch (def.move) {
      case 'hop': { // im Kreis hüpfen
        x = Math.cos(a * 0.55) * R;
        z = Math.sin(a * 0.55) * R * 0.7;
        const h = Math.abs(Math.sin(a * 3.2));
        y = h * (0.16 + pep * 0.14) * awake;
        sy = 1 + (h - 0.35) * 0.22 * awake;
        break;
      }
      case 'drift': { // treiben wie Staub im Luftzug
        x = Math.sin(a) * R + Math.sin(a * 2.3) * R * 0.25;
        z = Math.sin(a * 1.4 + 1) * R * 0.6;
        y = hover + (Math.sin(a * 2.7) * 0.5 + 0.5) * 0.12 * awake;
        tilt = Math.sin(a * 1.9) * 0.3 * awake;
        break;
      }
      case 'sit': { // sitzen, ruckeln, ab und zu ein Hopser
        x = Math.sin(a * 0.5) * R;
        z = Math.cos(a * 0.37) * R * 0.5;
        const k = Math.max(0, Math.sin(a * 1.6) - 0.86) / 0.14;
        y = Math.sin(k * Math.PI) * (0.1 + pep * 0.15) * awake;
        tilt = Math.sin(a * 5) * 0.07 * awake;
        break;
      }
      case 'flutter': { // Achter in der Luft
        x = Math.sin(a) * R;
        z = Math.sin(a * 2) * R * 0.5;
        y = hover * awake + 0.08 * calm + Math.sin(a * 3.1) * 0.07 * awake;
        nod = -0.25 * awake;
        break;
      }
      case 'dash': { // flitzen, anhalten, flitzen
        const u = a * 0.5;
        const step = Math.floor(u) + Math.min(1, (u - Math.floor(u)) * 2.2);
        x = Math.cos(step * 1.9) * R;
        z = Math.sin(step * 1.9) * R * 0.65;
        y = Math.abs(Math.sin(a * 9)) * 0.012 * awake;
        break;
      }
      case 'crab': { // seitwärts laufen, dabei wippen
        x = Math.sin(a) * R;
        z = Math.cos(a * 0.6) * R * 0.45;
        y = (Math.sin(a * 7) * 0.5 + 0.5) * 0.03 * awake;
        tilt = Math.sin(a * 7) * 0.06 * awake;
        spin = Math.sin(a * 0.4) * 0.5;
        break;
      }
      case 'pulse': { // Quallenstoß: schnell hoch, langsam sinken
        x = Math.cos(a) * R;
        z = Math.sin(a) * R * 0.6;
        const u = (a * 1.7) % 1;
        const k = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75;
        y = hover * (1 - calm * 0.75) + k * 0.13 * awake;
        sy = 1 + (u < 0.25 ? 0.16 : -0.07) * awake * (1 - Math.abs(k - 0.5));
        spin = Math.sin(a * 0.7) * 0.4;
        break;
      }
      case 'sway': { // schweben und schaukeln wie ein Gespenst
        x = Math.sin(a) * R;
        z = Math.sin(a * 0.7 + 2) * R * 0.5;
        y = hover * (1 - calm * 0.7) + Math.sin(a * 2.2) * 0.06 * awake;
        tilt = Math.sin(a * 2.2 + 1) * 0.22 * awake;
        spin = Math.sin(a * 0.9) * 0.55;
        break;
      }
      case 'circle': { // Kreise fliegen, in die Kurve legen
        x = Math.cos(a) * R;
        z = Math.sin(a) * R * 0.7;
        y = hover * (1 - calm * 0.85) + Math.sin(a * 2) * 0.08 * awake;
        tilt = -0.3 * awake;
        break;
      }
      default: { // 'comet': schnell kreisen, auf und ab
        x = Math.cos(a) * R;
        z = Math.sin(a) * R * 0.6;
        y = hover * (1 - calm * 0.8) + Math.sin(a * 1.5) * 0.14 * awake;
        tilt = Math.sin(a * 2) * 0.25;
      }
    }

    // Höchsttempo: die Figur folgt ihrer Bahn, flitzt aber nie schneller als MAX_SPEED
    if (age <= dt) {
      px = x;
      pz = z;
    } else {
      const ex = x - px;
      const ez = z - pz;
      const el = Math.hypot(ex, ez);
      const lim = MAX_SPEED * dt;
      if (el > lim) {
        x = px + (ex / el) * lim;
        z = pz + (ez / el) * lim;
      }
    }
    // Blick in Laufrichtung (weich nachgeführt); beim Schlafen nach vorn
    if (spin === null) {
      const dx = x - px;
      const dz = z - pz;
      if (dx * dx + dz * dz > 1e-8) {
        let want = Math.atan2(dx, dz) - face;
        want = ((want + Math.PI * 3) % TAU) - Math.PI;
        face += want * Math.min(1, dt * 9);
      }
    } else {
      face += (spin - face) * Math.min(1, dt * 6);
    }
    px = x;
    pz = z;
    const breathe = 1 + Math.sin(t * 1.6 + phase) * 0.035 * calm;
    rig.position.set(x, y, z);
    rig.rotation.set(nod, face * awake, tilt);
    rig.scale.set(SIZE / Math.sqrt(sy), SIZE * sy * breathe, SIZE / Math.sqrt(sy));
    ring.position.set(x, 0, z);
    ring.rotation.y = t * 0.9 + phase;
    if (legend) {
      legend.position.set(x, y + SIZE * (hover > 0 ? 0.22 : 0.45), z);
      legend.rotation.y = -t * 1.7 + phase;
      legend.scale.setScalar(SIZE * (1 + 0.12 * Math.sin(t * 3 + phase)));
    }
    if (wings.length) {
      wingClock += dt * def.flap * (1 + pep * 0.5);
      const f = Math.sin(wingClock) * (0.75 - calm * 0.6) + 0.15;
      wings[0].rotation.z = -f;
      wings[1].rotation.z = f;
    }
  }

  update(0, 0.016, null);
  face = 0; // erstes Bild: ruhig nach vorn schauen statt sich aus der Nullstellung zu drehen
  return { group: root, update, kind, name: PET_NAMES[kind], dispose() {} };
}
