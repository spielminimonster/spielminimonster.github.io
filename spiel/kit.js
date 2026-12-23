// Gemeinsamer Baukasten für alle 3D-Teile (Welt, Hauptfigur, Monster, Bosse).
// Regeln, damit alles zusammenpasst:
//  - 1 Einheit ist etwa die Breite eines Spieler-Monsters. y zeigt nach oben.
//  - Jede Figur steht mit den Füßen auf y = 0, ihre Mitte liegt auf x = 0, z = 0.
//  - Jede Figur schaut in Richtung +z (dort steht die Kamera).
//  - Stil: "Vinyl-Spielzeug" – runde, klare Formen, kräftige Farben, leuchtende Akzente.
//  - Leuchtendes (glow) wird vom Bloom-Effekt der Szene zum Strahlen gebracht.

import * as THREE from 'three';

export { THREE };

export const PAL = {
  ink: 0x0d0b1e,
  paper: 0xfff6e0,
  gold: 0xffcf3a,
  pink: 0xff3d81,
  teal: 0x1fd1b8,
  red: 0xff4b4b,
  green: 0x6be36b,
  /** Feuer, Wasser, Pflanze, Blitz, Schatten */
  ELEMENT: [0xff6b3d, 0x3da5ff, 0x5fd35f, 0xffd23d, 0x9a6bff],
  /** gewöhnlich, selten, episch, legendär */
  RARITY: [0xb8c0cc, 0x4da3ff, 0xb36bff, 0xffc93d],
};

/** Selbst gewählte Monsterfarben (Chat), Reihenfolge wie FARBEN in src/farbe.ts. */
export const FARBEN = [0xff3b30, 0x2f7bff, 0x34c759, 0xffd60a, 0x9b59ff, 0xff4fa3, 0xff8c1a, 0x34343f, 0xf2f2f2, 0x1fd1c0, 0xffa6c9, 0x96603a, 0x9a9aa8, 0x7ecbff];
/** Körperfarbe einer Figur: die gewählte, sonst die ihres Elements. */
export const monsterFarbe = (view) => FARBEN[view.farbe] ?? PAL.ELEMENT[(view.element || 0) % PAL.ELEMENT.length];

/** Einheits-Formen: mit scale auf die gewünschte Größe bringen. */
export const GEO = {
  sph: new THREE.SphereGeometry(1, 28, 20),
  half: new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  cone: new THREE.ConeGeometry(1, 1, 20),
  cyl: new THREE.CylinderGeometry(1, 1, 1, 24),
  box: new THREE.BoxGeometry(1, 1, 1),
  torus: new THREE.TorusGeometry(1, 0.12, 12, 40),
  octa: new THREE.OctahedronGeometry(1),
};

const cache = new Map();

/** Mattes Spielzeug-Material; gleiche Angaben liefern dasselbe Material (spart Leistung). */
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...opts });
    cache.set(key, m);
  }
  return m;
}

/** Glänzendes Metall, z. B. für Ausrüstung und Gold. */
export function metal(color, glowing = 0) {
  return mat(color, { roughness: 0.28, metalness: 0.75, emissive: color, emissiveIntensity: glowing });
}

/** Selbstleuchtend; ab Stärke 1 strahlt es sichtbar. */
export function glow(color, strength = 1.6) {
  return mat(color, { emissive: color, emissiveIntensity: strength, roughness: 0.4 });
}

/**
 * Hängt eine Form an `parent` und gibt sie zurück.
 * pos, scale, rot sind [x, y, z]; scale darf auch eine einzelne Zahl sein.
 */
export function add(parent, geo, material, pos = [0, 0, 0], scale = 1, rot = [0, 0, 0]) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(pos[0], pos[1], pos[2]);
  if (typeof scale === 'number') m.scale.setScalar(scale);
  else m.scale.set(scale[0], scale[1], scale[2]);
  m.rotation.set(rot[0], rot[1], rot[2]);
  m.castShadow = true;
  parent.add(m);
  return m;
}

export function group(parent, pos = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(pos[0], pos[1], pos[2]);
  if (parent) parent.add(g);
  return g;
}
