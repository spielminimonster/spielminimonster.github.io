// Spieler-Inseln: jede:r Spieler:in hat eine schwebende Insel mit fünf Bauwerken, Monster und Haustier.
//
// ---------------------------------------------------------------------------------------------
// Schnittstelle
//
//   const island = createIsland(view, opts);
//   island.group               in die Szene hängen und frei verschieben/skalieren. Boden der Insel auf y = 0,
//                              Mitte auf x = 0 / z = 0, Schauseite nach +z (dort steht die Kamera).
//   island.float               Untergruppe, die sanft schwebt. Wer auf der Insel stehen soll (Krawall beim
//                              Besuch), wird HIER angehängt, dann schwebt er mit.
//   island.update(t, dt)       jedes Bild aufrufen (t Sekunden, dt Zeit seit dem letzten Bild)
//   island.setView(view)       neuen Stand übernehmen, ohne Animation. Baut nur um, was sich geändert hat.
//   island.anchors             Plätze in Koordinaten von island.float (Vector3, werden bei Stufenwechsel
//                              nachgeführt, die Objekte bleiben dieselben):
//                                monster, pet, visitor (hier landet Krawall, Blick nach +z),
//                                sign (Mitte des Namensschilds), flag (Spitze des Fahnenmasts),
//                                buildings[0..4] (Fußpunkte der Bauwerke)
//                              dazu Zahlen: inner (halbe Breite der Scholle), radius (samt Nebeninselchen),
//                              top (höchster Punkt), bottom (tiefster Punkt, negativ),
//                              monsterScale (so groß steht das Monster da: 1 auf der Scholle, 1.48 im Schloss,
//                              bis 1.72 im Monsterreich)
//   island.anchorWorld(name, out)   Platz in Weltkoordinaten (z. B. für Flugbahnen), füllt und liefert out
//   island.dispose()           Insel aus der Szene nehmen und alles Eigene freigeben
//
//   view  (= IslandView aus src/types.ts; alles außer level freiwillig)
//     level      Inselstufe ab 1: 1 Scholle, 2 Hof, 3 Dorf, 4 Festung, 5 Schloss; 6–21 (Hafenburg bis
//                Monsterreich, Namen wie ISLAND_NAMES in src/config.ts) wächst die Scholle je Stufe ein Stück
//                (Radius 4.4 → 5.4), die Turmdächer werden golden, und je Stufe kommt ein Ausbau dazu, der
//                bleibt: Hafen, Markt, Wehrtürme, Kristalle, Windmühle, viertes Inselchen, Leuchtturm,
//                goldene Zinnen, Tor, Sternwarte, Regenbogen, Wolken, Sonnenscheibe, Banner, Krone.
//                Goldsterne am vorderen Rand zählen die Stufen über Schloss (bis 6). Über 21 bleibt das Bild.
//     buildings  [Futterlager, Trainingsplatz, Schmiede, Wachturm, Brutkammer], je Stufe 0 (nur
//                abgesteckter Bauplatz), 1–4 sichtbare Ausbaustufen; darüber Prachtstufen mit eigenem Schmuck
//                (5–8 Goldsockel und Wimpel, 9–12 Laternen, 13–16 Juwel, 17–19 Goldring, 20 Obelisken),
//                innerhalb einer Prachtstufe zeigen bis zu 3 Goldsterne den Fortschritt.
//     region     0 Brutwiese, 1 Pilzwald, 2 Sumpf, 3 Vulkan, 4 Eiswüste, 5 Himmelsinseln
//     name       Name fürs Schild;  title  zweite Zeile ("Hof", "Hafenburg"; sonst aus der Stufe)
//     monster    MonsterView oder null (dann steht keins da)
//     pet        PetView { kind, rarity, gold } oder null
//
//   opts
//     detail     'full' (Vorgabe): Nahaufnahme mit allem Leben.
//                'simple': Hintergrund – die ganze Insel ist EIN festes Netz plus eins für Leuchtendes
//                (2 Zeichenaufrufe, keine Schatten, nur das Schweben). Das Monster ist ein kleiner
//                Platzhalter in Elementfarbe. Animationen auf Abruf tun dann nichts.
//     monster    false: kein Monster bauen (wenn das Bild es selbst stellt)
//     pet        false: kein Haustier bauen
//     sign       false: kein Namensschild
//     phase      Zahl: versetzt das Schweben, damit ein Schwarm nicht im Gleichtakt wippt
//
//   Animationen auf Abruf (starten sofort, laufen von selbst ab; Rückgabe = Dauer in Sekunden)
//     build(idx, level?)    Bauwerk idx ploppt mit Staub auf die nächste (oder angegebene) Stufe.
//                           Übernimmt den neuen Stand gleich mit – ein setView danach ändert nichts mehr.
//     levelUp(level?)       Insel wächst mit Lichtring und Funken auf die nächste (oder angegebene) Stufe.
//     harvest()             reife Beeren am Futterlager fliegen zum Monster
//     feed()                Futterbrocken fliegen vom Futterlager zum Monster, das hüpft; Haustier freut sich
//     leave()               Monster duckt sich und springt nach oben weg (zur Kampfinsel)
//     arrive()              Monster landet wieder, mit Staub und Wackler
//     bump()                Insel sackt kurz ein und federt (wenn Krawall landet)
//     setAway(bool)         Monster ohne Animation weg/da
//
// Leben ohne Zutun: Schweben, Fahne in Elementfarbe weht am Wachturm, Rauch aus der Schmiede, Feuer flackert,
// Übungspuppe wippt, Ei wackelt, Beeren wachsen am Futterlager nach und wandern einzeln zum Monster.
//
// Leistung: alle Netze einer Insel (Scholle je Stufe/Region, Bauwerk je Art/Stufe) werden über einen
// Zwischenspeicher mit allen Inseln geteilt und erst freigegeben, wenn keine sie mehr braucht. Zwei
// gemeinsame Materialien (pets.js: SOLID, GLOW). Im Betrieb entstehen keine neuen Objekte.
// Nahaufnahme: etwa 25 Zeichenaufrufe ohne Monster/Haustier (mit beiden rund 70, samt Schattenlauf rund 130).

import { ANLEGER_A, ANLEGER_NEU, FALL_NEU, ORTE, hausHoehe, ORTE_HAUPT, ORTE_TIERE, ausbauKey, brueckeBauen, bruecken, stegBauen, createLaeufer, hubVon, radiusHaupt, zeichneInsel, createSchilder, hatAusbau, inseln, schilderListe, sperren, zeichneScholle } from './scholle.js';
import { THREE, PAL } from './kit.js';
import { Sculpt, SOLID, GLOW, createPet } from './pets.js';
import { createMonster, monsterSignature } from './monsters.js';
import { spezial } from './spezial.js'; // Phönix-Skin (skin 0) und Laserschwert (weapon 16)
import { optikOf, weltOf, warnOnce } from './welten/zugriff.js';
import { createHain, artenOf } from './natur.js';
import { bodenMaterial } from './oberflaechen.js';
import { createInselFall } from './inselfall.js';
import { createMinis, miniJobs } from './minis.js'; // Mini-Monster: kleine Bewohner mit Beruf
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { bauplatzFein, futterFein, trainingFein, schmiedeFein, turmFein, brutFein, prachtFein, paketFein, ausbauFein, hausKleinFein, puppeFein } from './islands-fein.js';

export const ISLAND_TITLES = ['Scholle', 'Hof', 'Dorf', 'Festung', 'Schloss', 'Burg', 'Hafenburg', 'Marktstadt', 'Zitadelle', 'Kristallburg', 'Windstadt', 'Himmelsfeste', 'Leuchtturmstadt', 'Goldburg', 'Torfeste', 'Sternwarte', 'Regenbogenreich', 'Wolkenschloss', 'Sonnenfeste', 'Kaiserreich', 'Monsterreich'];
/** Zweite Schildzeile zur Inselstufe (wie islandName in src/rules.ts). */
export function islandTitle(level) {
  const lv = Math.max(1, Math.floor(level || 1));
  return lv <= ISLAND_TITLES.length ? ISLAND_TITLES[lv - 1] : `${ISLAND_TITLES[ISLAND_TITLES.length - 1]} ${lv - ISLAND_TITLES.length + 1}`;
}
/** Ausbaustufen über Schloss (Stufe 6–21 → 1–16; 1 Burg = goldene Dächer). */
export const ISLAND_GOLD_MAX = 16;
export const BUILDING_NAMES = ['Futterlager', 'Trainingsplatz', 'Schmiede', 'Wachturm', 'Brutkammer'];
/** Halbe Breite der größten Insel samt Anbauten – danach kann die Kamera fest eingestellt werden. */
export const ISLAND_MAX_RADIUS = 8.2;
/** Höchste Summe aller Bauwerkstufen mit eigenem Bild (wie CFG.buildMax in src/config.ts). */
export const ISLAND_STUFE_MAX = 300;

const TAU = Math.PI * 2;
const RADII = [3.0, 3.5, 4.1, 4.7, 5.3]; // größer als früher (2.4 … 4.4): jedes Bauwerk steht frei
const GROW = 0.11; // je Stufe über Schloss wächst der Radius so viel (16 Stufen: 5.3 → 7.06)
const SZ = 0.95; // Tiefe im Verhältnis zur Breite
// Feste Plätze als Anteil des Radius (x) und der Tiefe (z)
// Futterlager vorn links, Trainingsplatz vorn rechts, Schmiede hinten links, Wachturm hinten Mitte
// (ragt über das Monster hinaus), Brutkammer hinten rechts
const PLOT = [[-0.66, 0.26], [0.66, 0.26], [-0.5, -0.5], [0, -0.76], [0.5, -0.5]];
// Auf der voll gewachsenen Insel rücken die Bauwerke auseinander: vordere Reihe weiter vor und nach außen, hintere etwas vor
const PLOT_WEIT = [[-0.7, 0.31], [0.7, 0.31], [-0.57, -0.43], [0, -0.76], [0.57, -0.43]];
/** Bauwerke wachsen mit der Insel mit: das Verhältnis Bauwerk zu Insel bleibt auf jeder Stufe etwa gleich. */
const bauFaktor = (L) => Math.min(1.25, Math.max(0.92, L.R / 5.6));
/**
 * Große Inseln (ab WEITE_AB Ausbauten) wachsen in der Mitte weiter, die Bauwerke behalten ihre Größe: so stehen sie
 * nicht mehr gedrängt. Fest je Ausbaustand, kein Zufall. Darunter bleibt alles wie bisher (Faktor 1).
 */
const WEITE_AB = 30, WEITE_VOLL = 200, WEITE_MAX = 0.3;
const weiteOf = (stufe) => 1 + WEITE_MAX * Math.max(0, Math.min(1, ((stufe || 0) - WEITE_AB) / (WEITE_VOLL - WEITE_AB)));
const FREI = 1.25; // so viel Rasen bleibt um ein Bauwerk frei (mal bauFaktor)

// ---- Inselformen: der Rand hat mehrere Wölbungen statt einer runden Linie.
// Je Form [Zahl der Wölbungen, Drehung, Stärke, Drehung der sanften Welle, Stärke der sanften Welle]. Form 0 = rund.
const FORMEN = [null, [5, 0.4, 0.17, 0.9, 0.05], [4, 1.3, 0.2, 2.2, 0.05], [6, 0.1, 0.14, 0.3, 0.06], [3, 0.8, 0.2, 1.5, 0.07], [5, 2.0, 0.15, 4.0, 0.08], [7, 0.6, 0.12, 2.8, 0.07]];
export const ISLAND_FORMEN = FORMEN.length - 1;
/** Faktor, um den der Punkt (x, z) vom Mittelpunkt wegrückt. Die Mitte (Monster) bleibt stehen, der Rand biegt sich voll. */
function woelb(form, x, z, R, rz) {
  const F = FORMEN[form];
  if (!F) return 1;
  const a = Math.atan2(x / R, z / rz), r = Math.hypot(x / R, z / rz);
  const w = F[2] * (Math.abs(Math.sin((a * F[0]) / 2 + F[1])) - 0.64) + F[4] * Math.sin(2 * a + F[3]);
  const t = Math.max(0, Math.min(1, (r - 0.4) / 0.6));
  return 1 + w * t * t * (3 - 2 * t);
}
/** Feste Form je Spieler (1 … ISLAND_FORMEN) aus seiner Kennung; ohne Kennung Form 1. */
function formOf(id) {
  if (id == null || id === '') return 1;
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0;
  return 1 + (h % ISLAND_FORMEN);
}
const SPOT = { monster: [0, 0.08], pet: [-0.33, 0.56], visitor: [0.36, 0.58], sign: [0, 0.97] };
const FALL_A = -0.86; // Wasserfall: Winkel am Rand (vorn links)

const C = {
  wood: 0xb9824f, woodD: 0x8a5a36, stone: 0xa3a1ba, stoneD: 0x7c7a94, straw: 0xe8c860, red: 0xe2504a,
  blue: 0x4d7fe0, purple: 0x7a5cd6, cream: 0xf4e6c4, gold: 0xffcf3a, iron: 0x4a4860, sand: 0xe6cf9a,
  slate: 0x4a4660, ink: PAL.ink, fire: 0xff8a2a, warm: 0xffd98a,
};
const PLOT_COLOR = [0xff5c8a, 0xff9a3d, 0x8a8aa8, 0x4d7fe0, 0xb36bff];

// Boden, Fels, Weg, Wasser, Kristall je Region (Farben wie die Schollen in scenery.js)
const REG_FEST = [
  { top: 0x55c060, side: 0x6a4c78, path: 0xdcc48a, water: 0x7fd4ff, gem: 0xff8ad0 },
  { top: 0x2f8a6a, side: 0x1f5c50, path: 0xb7a98a, water: 0x6fe0d0, gem: 0x6ff5e0 },
  { top: 0x6b7a3e, side: 0x3f4a30, path: 0x9a8f5e, water: 0x3fbf9a, gem: 0x9be36b },
  { top: 0x4a3540, side: 0x2a1f28, path: 0x7a5a5e, water: 0xff5a1a, gem: 0xff7a2a },
  { top: 0xdcecff, side: 0x6fa8d8, path: 0xa9c9ee, water: 0xcff2ff, gem: 0x8fe0ff },
  { top: 0xf2cf86, side: 0x9a86c9, path: 0xfff0d0, water: 0xcff2ff, gem: 0xffd98a },
];
const REG_STANDARD = { top: 0x9a9aa6, side: 0x5a5a68, path: 0xc8c4b8, water: 0xb8d8e8, gem: 0xd8d6e0 };
const _regCache = new Map();
/** Inselfarben der Welt: feste Tabelle (0 bis 5), sonst optik.insel {top, side, path, water, gem}, sonst neutral grau mit der Portalfarbe der Welt als Edelstein. */
function regOf(reg) {
  if (reg >= 0 && reg < REG_FEST.length) return REG_FEST[reg];
  let r = _regCache.get(reg);
  if (!r) {
    const w = weltOf(reg);
    const o = Number.isInteger(reg) ? optikOf(reg).insel : null;
    if (!w) warnOnce('insel' + reg, `Welt ${reg}: keine Inselfarben, nehme neutrale`);
    r = { ...REG_STANDARD, ...(w ? { gem: w.hex } : {}), ...(o && typeof o === 'object' ? o : {}) };
    _regCache.set(reg, r);
  }
  return r;
}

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

/** Balken von a nach b (Punkte [x, y, z]); thick = Dicke oder [Höhe, Tiefe]. */
function span(S, col, a, b, thick, k = 1) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const len = Math.hypot(dx, dy, dz) || 0.001;
  const th = typeof thick === 'number' ? [thick, thick] : thick;
  S.add('box', col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [len, th[0], th[1]], [0, Math.atan2(-dz, dx), Math.asin(dy / len)], k);
}
/** Pyramidendach mit rechteckigem Grundriss w x d, Höhe h, Unterkante auf y. */
function pyr(S, col, x, y, z, w, h, d, k = 1) {
  S.push([x, y, z], [w / 1.414, h, d / 1.414]);
  S.add('roof', col, [0, 0.5, 0], 1, [0, Math.PI / 4, 0], k);
  S.pop();
}

// ------------------------------------------------------------------ Pflanzen je Region (Modelle aus natur.js)

function waehle(liste, R) {
  let sum = 0;
  for (const [, w] of liste) sum += w;
  let x = R() * sum;
  for (const [name, w] of liste) { x -= w; if (x <= 0) return name; }
  return liste[0][0];
}
const NATUR_GROSS = 0.52; // Bäume aus natur.js sind für die Kampfinsel gebaut: auf der Spielerinsel kleiner
const NATUR_KLEIN = 0.6;
/** Merkt einen Baum der Region vor (wird in naturNetze zu einem Netz verschmolzen). pracht: das Prachtstück der Region. */
function plantBig(liste, reg, x, y, z, s, R, pracht = false) {
  const A = artenOf(reg);
  liste.push({ art: pracht ? A.pracht[0] : waehle(A.baeume, R), x, y, z, s: s * (pracht ? 0.34 : NATUR_GROSS), rot: R() * 6, variante: Math.floor(R() * 2), sy: 0.94 + R() * 0.14, gross: true });
}
/** Merkt Kleines vor: Blumen, Gras, Büsche, Pilze, ab und zu ein Fels oder Kristall. */
function plantSmall(liste, reg, x, z, s, R) {
  const A = artenOf(reg);
  const fels = R() < 0.2;
  const art = fels ? waehle(A.felsen.filter((f) => f[0] !== 'felsgruppe'), R) : waehle(A.pflanzen, R);
  liste.push({ art, x, y: 0, z, s: s * (fels ? 0.5 : NATUR_KLEIN), rot: R() * 6, variante: Math.floor(R() * 2), ton: [0.94 + R() * 0.12, 0.96 + R() * 0.08, 0.94 + R() * 0.12] });
}
/**
 * Alle vorgemerkten Pflanzen einer Scholle als höchstens zwei Netze (mit und ohne Schatten), Material aus natur.js.
 * simple: Fern-Baupläne, ein Netz, kein Schatten. Die Netze gehören dem Eintrag im Zwischenspeicher.
 */
function naturNetze(liste, reg, simple) {
  if (!liste.length) return null;
  try {
    // einfache Inseln (Hintergrund): nur die Bäume, als Fern-Baupläne – Kleines wäre dort nicht zu sehen
    return createHain(simple ? liste.filter((e) => e.gross).map((e) => ({ ...e, fern: true })) : liste, { region: reg, verbund: true, vorrat: false, schatten: !simple });
  } catch (e) {
    console.warn('islands.js: Natur der Insel nicht gebaut', e);
    return null;
  }
}
/** Boden der Scholle mit der Struktur der Region (oberflaechen.js), knapp über dem einfarbigen Deckel. */
/** extra: weitere Rasenflächen [x, y, z, rx, rz] (Nebeninseln, Landzungen, Bergland); form: Wölbungen wie die Scholle. */
function bodenGeo(R, rz, extra = [], form = 0, ohneMitte = false) {
  const alle = ohneMitte ? extra : [[0, 0, 0, R * 0.985, rz * 0.985], ...extra];
  const teile = alle.map(([x, y, z, a, b], i) => {
    const g = new THREE.RingGeometry(0, 1, i ? 28 : 56, i ? 3 : 6);
    g.rotateX(-Math.PI / 2);
    g.scale(a, 1, b);
    g.translate(x, y + i * 0.0006, z);
    if (!alle[i][5]) { // liegt auf der Hauptinsel: mit ihrer Form verbiegen
      const q = g.attributes.position;
      for (let j = 0; j < q.count; j++) {
        const f = woelb(form, q.getX(j), q.getZ(j), R, rz);
        q.setX(j, q.getX(j) * f);
        q.setZ(j, q.getZ(j) * f);
      }
    }
    return g;
  });
  const g = mergeGeometries(teile);
  for (const t of teile) t.dispose();
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, p.getX(i) / 9 + 0.5, p.getZ(i) / 9 + 0.5);
  }
  return g;
}

// ------------------------------------------------------------------ die Scholle

/** form 0: runde Maße (zum Bauen, die Verformung macht der Sammler); sonst liegen die Plätze schon auf der gewölbten Insel. */
function layoutOf(tier, gold = 0, form = 0, stufe = 0, ausbau = null) {
  const extra = hatAusbau(ausbau);
  const alt = RADII[tier - 1] + GROW * Math.min(gold, ISLAND_GOLD_MAX);
  // Mit Neben-Schollen (extra) bleibt die Hauptscholle handlich: gewachsen wird auf den Schollen.
  const R0 = extra ? radiusHaupt(ausbau, stufe) : alt;
  const R = extra ? R0 : R0 * weiteOf(stufe);
  const rz = R * SZ;
  const at = ([x, z]) => { const f = woelb(form, x * R, z * rz, R, rz); return [x * R * f, z * rz * f]; };
  const w = (R / R0 - 1) / WEITE_MAX; // 0 … 1: wie weit die Insel über ihr altes Maß gewachsen ist
  const plots = PLOT.map((p, i) => at([p[0] + (PLOT_WEIT[i][0] - p[0]) * w, p[1] + (PLOT_WEIT[i][1] - p[1]) * w]));
  const hoch = [0, 0, 0, 0, 0];
  if (extra) {
    plots[0] = at(ORTE_HAUPT.futter);
    plots[3] = at(ORTE_HAUPT.turm);
    for (const n of inseln({ R, rz })) if (n.bau != null) { plots[n.bau] = [n.x, n.z]; hoch[n.bau] = n.y; }
  }
  return { R, R0, rz, gold, form, plots, hoch, extra, monster: at(SPOT.monster), pet: at(extra ? ORTE_TIERE.pet : SPOT.pet), visitor: at(extra ? ORTE_TIERE.visitor : SPOT.visitor), sign: at(SPOT.sign) };
}

/** Punkt auf der Ellipse der Insel: Winkel a (0 = vorn, +x = rechts), Anteil f des Radius. */
function rim(L, a, f) {
  return [Math.sin(a) * L.R * f, Math.cos(a) * L.rz * f];
}

/**
 * Füllt S mit Scholle, Unterbau, Pflanzen und allen festen Extras der Stufe.
 * simple: auch Schild, Wasserfall und Fahnenmast als feste Formen (sonst sind das eigene Teile).
 */
function buildBase(S, tier, gold, reg, simple, form = 0, stufe = 0, ausbauten = null) {
  const L = layoutOf(tier, gold, 0, stufe, ausbauten);
  const { R, rz } = L;
  const P = regOf(reg);
  const rnd = rng(reg * 31 + tier * 7 + 3);
  const info = { fall: null, bottom: 0, radius: R * 1.04, natur: [], boeden: [], reg, form };
  S.warp = form ? (x, z) => woelb(form, x, z, R, rz) : null;

  // Scholle: Deckel, dunklerer Rand, bei Festung/Schloss ein Band aus Mauerwerk
  S.add('rund', P.top, [0, -0.1, 0], [R, 0.2, rz]);
  S.add('rund', P.top, [0, -0.3, 0], [R * 1.03, 0.22, rz * 1.03], null, 0.68);
  for (let i = 0; simple && i < 5 + tier; i++) { // hellere Flecken im Boden (nah liegt der Boden aus oberflaechen.js darüber)
    const a = rnd() * TAU;
    const f = rnd() * 0.7;
    S.add('disc', P.top, [Math.sin(a) * R * f, 0.004, Math.cos(a) * rz * f], [0.3 + rnd() * 0.4, 0.008, 0.22 + rnd() * 0.3], [0, rnd() * 3, 0], 1.1);
  }
  let y0 = -0.38;
  if (tier >= 4) {
    S.add('rund', C.stone, [0, -0.54, 0], [R * 1.0, 0.3, rz * 1.0], null, 0.9);
    const n = Math.round(R * 6.5);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU;
      S.add('box', C.stone, [Math.sin(a) * R * 1.0, -0.47 - (i % 2) * 0.13, Math.cos(a) * rz * 1.0], [0.52, 0.12, 0.1], [0, a, 0], 0.78 + (i % 3) * 0.12);
    }
    if (tier >= 5) S.add('rund', C.gold, [0, -0.71, 0], [R * 1.012, 0.05, rz * 1.012], null, 0.9);
    y0 = -0.66;
  }
  // Unterbau: umgedrehte Felskegel, mit der Stufe tiefer
  const d = L.R0 * (0.92 + 0.07 * tier); // Tiefe nach dem alten Maß: der Fels wird auf der weiten Insel breiter, nicht tiefer
  const yF = y0 - (R - L.R0) * 0.5; //      und hängt tiefer, damit keine Spitze durch den Rasen sticht
  if (R > L.R0) S.add('rund', P.side, [0, (y0 + yF) / 2 - 0.05, 0], [R * 0.985, y0 - yF + 0.1, rz * 0.985], null, 0.9); // Sockel dazwischen
  // Der Fels schaut nach unten und bekäme nur das dunkle Bodenlicht: Flächenrichtungen nach oben kippen.
  S.lift = 1.25;
  // breite flache Schale, darunter ein schmaler tiefer Zapfen und zwei Nebenzapfen
  S.add('rock', P.side, [0, yF - d * 0.26, 0], [R * 0.97, d * 0.52, rz * 0.97], [Math.PI, rnd() * 6, 0], 1.25);
  S.add('rock', P.side, [R * 0.04, yF - d / 2, 0], [R * 0.56, d, rz * 0.56], [Math.PI, rnd() * 6, 0], 1.05);
  S.add('rock', P.side, [R * 0.42, yF - d * 0.34, rz * 0.12], [R * 0.36, d * 0.68, rz * 0.36], [Math.PI, rnd() * 6, 0], 0.9);
  S.add('rock', P.side, [-R * 0.45, yF - d * 0.29, -rz * 0.05], [R * 0.33, d * 0.58, rz * 0.33], [Math.PI, rnd() * 6, 0], 1.15);
  S.add('rock', P.side, [-R * 0.1, yF - d * 0.31, rz * 0.42], [R * 0.3, d * 0.62, rz * 0.3], [Math.PI, rnd() * 6, 0], 1.0);
  S.lift = 0;
  info.bottom = y0 - d;
  const nb = Math.round(5 + R * 2);
  for (let i = 0; i < nb; i++) {
    const a = (i / nb) * TAU + rnd() * 0.5;
    const s = L.R0 * (0.07 + rnd() * 0.07); // Brocken wachsen nicht mit der weiten Insel
    const yb = y0 + 0.1 - rnd() * 0.25;
    S.add('ico', P.side, [Math.sin(a) * R * 0.95, R > L.R0 ? Math.min(yb, -0.12 - s * 0.85) : yb, Math.cos(a) * rz * 0.95], [s, s * 0.8, s], [rnd(), rnd() * 6, rnd()], 0.9 + rnd() * 0.4); // weite Insel: kein Brocken ragt durch den Rasen
  }
  // Kristalle am Unterbau (ab Dorf)
  for (let i = 0; i < tier - 2; i++) {
    const a = -0.9 + i * 0.9 + rnd() * 0.3;
    const f = 0.42 + rnd() * 0.2;
    S.glow('octa', P.gem, 1.35, [Math.sin(a) * R * f, y0 - d * (0.4 + rnd() * 0.12), Math.cos(a) * rz * f + 0.2], [0.13, 0.36, 0.13], [0.2, rnd() * 3, 0.15]);
  }

  // Platz in der Mitte und Wege zu den Bauplätzen (ab Hof)
  if (tier >= 2) {
    const [mx, mz] = L.monster;
    if (tier >= 4) {
      S.add('disc', C.stone, [mx, 0.006, mz], [1.0, 0.012, 0.86], null, 0.95);
      S.add('disc', C.stoneD, [mx, 0.012, mz], [0.82, 0.012, 0.7]);
      S.add('disc', C.stone, [mx, 0.018, mz], [0.76, 0.012, 0.65], null, 1.02);
    } else {
      S.add('disc', P.path, [mx, 0.008, mz], [0.82, 0.016, 0.7]);
    }
    for (const [i, [px, pz]] of L.plots.entries()) {
      if (hatAusbau(ausbauten) && i !== 0 && i !== 3) continue;
      const n = Math.max(2, Math.round(Math.hypot(px - mx, pz - mz) / 0.34));
      for (let i = 2; i < n - 1; i++) {
        const u = i / n;
        S.add('disc', tier >= 4 ? C.stone : P.path, [mx + (px - mx) * u + (rnd() - 0.5) * 0.08, 0.008, mz + (pz - mz) * u + (rnd() - 0.5) * 0.08], [0.15 + rnd() * 0.05, 0.016, 0.12 + rnd() * 0.04], [0, rnd() * 3, 0], 0.92 + rnd() * 0.16);
      }
    }
  }

  // Rand: Zaun (Hof, Dorf), Mauer (Festung), Mauer mit Türmchen (Schloss). Vorn bleibt offen.
  const A0 = 1.08;
  const A1 = TAU - 1.08;
  const tore = brueckenWinkel(L, ausbauten), weit = 0.7 / L.R; // Zaun und Mauer lassen die Brücken durch
  L.tore = tore;
  if (tier === 2 || tier === 3) {
    const n = Math.round(R * 3.4);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const a = A0 + ((A1 - A0) * i) / n;
      const [x, z] = rim(L, a, 0.93);
      if (nahe(a, tore, weit)) { prev = null; continue; }
      S.add('box', C.woodD, [x, 0.17, z], [0.07, 0.34, 0.07], [0, a, 0]);
      if (tier === 3 && i % 3 === 1) {
        S.add('box', C.woodD, [x, 0.42, z], [0.05, 0.2, 0.05]);
        S.glow('sph', C.warm, 1.4, [x, 0.56, z], 0.055);
      }
      if (prev) {
        span(S, C.wood, [prev[0], 0.24, prev[1]], [x, 0.24, z], 0.04);
        span(S, C.wood, [prev[0], 0.12, prev[1]], [x, 0.12, z], 0.04, 0.9);
      }
      prev = [x, z];
    }
  } else if (tier >= 4) {
    const h = tier >= 5 ? 0.62 : 0.48;
    const n = Math.round(R * 2.6);
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const a = A0 + ((A1 - A0) * i) / n;
      const [x, z] = rim(L, a, 0.94);
      if (nahe(a, tore, weit)) { prev = null; continue; }
      if (prev) {
        span(S, C.stone, [prev[0], h / 2, prev[1]], [x, h / 2, z], [h, 0.16], 0.9 + (i % 2) * 0.1);
        S.add('box', gold >= 8 ? C.gold : C.stone, [(prev[0] + x) / 2, h + 0.06, (prev[1] + z) / 2], [0.2, 0.12, 0.17], [0, a, 0], 1.04);
      }
      prev = [x, z];
    }
    const roof = gold > 0 ? C.gold : C.purple;
    const posts = tier >= 5 ? [A0, A1, 2.35, TAU - 2.35] : [A0, A1];
    for (const a of posts) {
      if (nahe(a, tore, weit)) continue;
      const [x, z] = rim(L, a, 0.94);
      if (tier >= 5) {
        S.add('cyl', C.stone, [x, 0.55, z], [0.3, 1.1, 0.3]);
        S.add('disc', C.stone, [x, 1.16, z], [0.36, 0.16, 0.36], null, 1.05);
        for (let k = 0; k < 6; k++) S.add('box', C.stone, [x + Math.cos(k * 1.047) * 0.31, 1.3, z + Math.sin(k * 1.047) * 0.31], [0.12, 0.12, 0.12], [0, -k * 1.047, 0], 0.95);
        S.add('cone', roof, [x, 1.62, z], [0.3, 0.62, 0.3]);
        S.glow('octa', C.gold, 1.4, [x, 2.0, z], [0.05, 0.09, 0.05]);
        S.glow('box', C.warm, 1.25, [x + Math.sin(a + Math.PI) * 0.0, 0.72, z + 0.305], [0.08, 0.16, 0.02]);
      } else {
        S.add('box', C.stone, [x, 0.42, z], [0.3, 0.84, 0.3], [0, a, 0], 1.02);
        S.add('box', C.stoneD, [x, 0.88, z], [0.36, 0.08, 0.36], [0, a, 0]);
        S.glow('sph', C.warm, 1.4, [x, 1.02, z], 0.08);
      }
    }
  }

  // Pflanzen: große an festen Stellen am Rand, kleine verstreut auf freien Flecken
  const bigAt = [[1.85, 0.83], [-1.85, 0.83], [2.82, 0.84], [-2.82, 0.84], [1.42, 0.86], [-1.42, 0.86]];
  const nBig = [2, 3, 4, 5, 6][tier - 1];
  for (let i = 0; i < nBig; i++) {
    const [x, z] = rim(L, bigAt[i][0], bigAt[i][1]);
    plantBig(info.natur, reg, x, 0, z, 0.85 + rnd() * 0.3 + tier * 0.03, rnd);
  }
  const keep = [...L.plots.map((p) => [p[0], p[1], FREI * bauFaktor(L)]), [...L.monster, 0.85], [...L.pet, 0.6], [...L.visitor, 0.75], [...L.sign, 0.9]];
  keep.push(...sperren(L, ausbauten));
  const fallA = hatAusbau(ausbauten) ? FALL_NEU : FALL_A;
  keep.push([...rim(L, fallA, 0.77), 0.8], [...rim(L, fallA, 0.92), 0.55]); // Teich/Quelle und Bach zum Wasserfall
  let placed = 0;
  for (let tries = 0; tries < 90 && placed < 5 + tier * 2; tries++) {
    const a = rnd() * TAU;
    const f = 0.25 + rnd() * 0.6;
    const [x, z] = rim(L, a, f);
    if (keep.some(([kx, kz, kr]) => Math.hypot(x - kx, z - kz) < kr)) continue;
    plantSmall(info.natur, reg, x, z, 0.8 + rnd() * 0.5, rnd);
    placed++;
  }

  zeichneScholle(S, L, ausbauten, P, rim);
  // Am Brückenkopf steht kein Baum im Weg.
  const koepfe = brueckenWinkel(L, ausbauten).map((a) => rim(L, a, 0.82));
  info.natur = info.natur.filter((e) => !koepfe.some(([x, z]) => Math.hypot(e.x - x, e.z - z) < 0.85));

  // Steg (ab Hof): ragt vorn rechts über den Rand. Mit Anleger steht dort der.
  if (tier >= 2 && !ausbauten?.hafen) {
    const a = ANLEGER_A;
    for (let i = 0; i < 6; i++) {
      const [x, z] = rim(L, a, 0.9 + i * (0.36 / R) * 0.42);
      S.add('box', i % 2 ? C.wood : C.woodD, [x, -0.01 - i * 0.004, z], [0.62, 0.05, 0.14], [0, a, 0], 1.05);
    }
    const f1 = 0.9 + 5 * (0.36 / R) * 0.42;
    for (const s of [-1, 1]) {
      const [x, z] = rim(L, a, f1);
      const ox = Math.cos(a) * 0.3 * s;
      const oz = -Math.sin(a) * 0.3 * s;
      S.add('box', C.woodD, [x + ox, 0.1, z + oz], [0.07, 0.5, 0.07]);
      if (tier >= 3 && s > 0) S.glow('sph', C.warm, 1.45, [x + ox, 0.42, z + oz], 0.07);
    }
  }
  // Teich (ab Dorf) bzw. Quelle (Scholle, Hof) mit Wasserfall: vorn links.
  // Der Bach läuft über eine Felsnase, die über Rand, Steinband und Randfelsen hinausragt; erst dort fällt das
  // Wasser frei (inselfall.js). Lage im Bezug der Ellipse: n = Richtung nach außen, t = quer dazu.
  {
    const a = fallA;
    const lava = reg === 3;
    const w = 0.34 + tier * 0.09; //           Teich
    const fw = 0.26 + tier * 0.06; //          Breite des Falls
    const fp = tier >= 3 ? 0.76 : 0.8;
    const [px, pz] = rim(L, a, fp);
    if (tier >= 3) {
      S.glow('disc', P.water, lava ? 1.3 : 0.8, [px, 0.014, pz], [w * 0.95, 0.02, w * 0.75], [0, a, 0]);
      for (let i = 0; i < 7; i++) {
        const b = (i / 7) * TAU + 0.3;
        if (Math.cos(b - a) > 0.75) continue; // Öffnung zum Rand
        S.add('ico', P.side, [px + Math.sin(b) * w * 1.0, 0.04, pz + Math.cos(b) * w * 0.8], 0.09 + rnd() * 0.04, [rnd(), rnd(), 0], 1.5);
      }
    } else { // Quelle: kleines Becken, dahinter ein Felshaufen
      S.glow('disc', P.water, lava ? 1.3 : 0.8, [px, 0.014, pz], [0.3, 0.02, 0.26], [0, a, 0]);
      for (let i = 0; i < 4; i++) {
        const b = a + Math.PI + (i - 1.5) * 0.55;
        S.add('ico', P.side, [px + Math.sin(b) * 0.3, 0.06 + (i % 2) * 0.05, pz + Math.cos(b) * 0.26], 0.1 + rnd() * 0.06, [rnd(), rnd(), 0], 1.4);
      }
    }
    const [ex, ez] = rim(L, a, 1.0);
    let nx = Math.sin(a) / R, nz = Math.cos(a) / rz;
    const nl = Math.hypot(nx, nz);
    nx /= nl; nz /= nl;
    const tx = nz, tz = -nx;
    const lip = 0.1 * R + 0.1;
    const arme = tier >= 4 ? 2 : 1;
    const bach = Math.hypot(ex - px, ez - pz) - 0.05; // der Bach beginnt mitten im Teich
    const ff = woelb(form, ex, ez, R, rz); // der Wasserfall ist ein eigenes Teil: seine Stelle wandert mit dem Rand
    info.fall = {
      x: ex * ff, z: ez * ff, nx, nz, tx, tz, lip, bach, w: fw, y0: 0.035, wurf: 0.3 + tier * 0.03,
      h: -info.bottom + 2.0 + tier * 0.45, arme, tier, reg,
    };
    // Felsnase: Platte unter dem Bach bis knapp vor die Abbruchkante, Steine an den Seiten, ein Brocken darunter
    const at = (o, q, y) => [ex + nx * o + tx * q, y, ez + nz * o + tz * q];
    const mq = arme > 1 ? fw * 0.42 : 0; //   Mitte quer (zwei Arme: etwas zur Seite)
    const bq = arme > 1 ? fw * 1.95 : fw * 1.15;
    span(S, P.side, at(-0.4, mq, -0.1), at(lip - 0.02, mq, -0.1), [0.16, bq], 1.0); // Oberkante unter dem Bach
    span(S, P.side, at(-0.3, mq, -0.2), at(lip * 0.7, mq, -0.2), [0.16, bq * 0.8], 0.85);
    S.add('ico', P.side, at(lip * 0.3, mq, -0.27), [fw * 0.45, 0.18, fw * 0.4], [rnd(), rnd() * 6, 0], 0.95);
    const seiten = arme > 1 ? [-fw * 0.5 - 0.08, fw * 1.38 + 0.08] : [-fw * 0.5 - 0.08, fw * 0.5 + 0.08];
    for (const q of seiten) {
      const o0 = -(bach - (tier >= 3 ? w * 0.85 : 0.3)); // vom Teichrand bis zur Kante
      const ns = Math.max(3, Math.ceil((lip - o0) / 0.3));
      for (let i = 0; i < ns; i++) {
        const o = o0 + (i * (lip - 0.05 - o0)) / (ns - 1);
        S.add('ico', P.side, at(o, q + Math.sign(q) * rnd() * 0.04, 0.03), 0.09 + rnd() * 0.06, [rnd(), rnd() * 6, 0], 1.2 + rnd() * 0.3);
      }
    }
    if (arme > 1) S.add('ico', P.side, at(lip - 0.12, fw * 0.55, 0.04), [0.15, 0.13, 0.17], [rnd(), rnd() * 6, 0], 1.3); // Teiler
    if (reg === 4) { // Eiszapfen an der Felsnase, neben dem Fall
      for (const q of seiten) {
        for (let i = 0; i < 3; i++) {
          const len = 0.22 + ((i * 7 + tier) % 3) * 0.1;
          S.add('cone', 0xe2f6ff, at(lip - 0.08 - i * 0.07, q + Math.sign(q) * i * 0.08, -0.15 - len / 2), [0.05, len, 0.05], [Math.PI, 0, 0], 1.15);
        }
      }
    }
    if (simple) { // Hintergrund: feste Form, ebenfalls jenseits der Felsnase
      const H = info.fall.h * 0.7;
      S.push(at(lip + 0.25, mq, 0), 1, [0, Math.atan2(nx, nz), 0]);
      S.glow('box', P.water, lava ? 1.25 : 0.85, [0, -H * 0.3, 0], [fw * (arme > 1 ? 1.6 : 0.9), H * 0.6, 0.03]);
      S.glow('roof', P.water, lava ? 1.1 : 0.7, [0, -H * 0.78, 0], [fw * (arme > 1 ? 1.1 : 0.64), H * 0.36, 0.03], [Math.PI, Math.PI / 4, 0]);
      S.pop();
    }
  }
  // Nebeninselchen (ab Dorf), mit Trittsteinen angebunden
  const sats = [[-1.66, 1.13, -0.75, 0.56], [1.75, 1.15, -1.1, 0.64], [-2.3, 1.17, -0.35, 0.5]];
  for (let i = 0; i < tier - 2; i++) {
    const [a, f, y, r] = sats[i];
    const [x, z] = rim(L, a, f);
    S.push([x, y, z]);
    S.add('disc', P.top, [0, -0.06, 0], [r, 0.12, r * SZ]);
    info.boeden.push([x, y + 0.003, z, r * 0.97, r * SZ * 0.97]);
    S.add('disc', P.top, [0, -0.17, 0], [r * 1.04, 0.12, r * SZ * 1.04], null, 0.68);
    S.lift = 1.25;
    S.add('rock', P.side, [0, -0.22 - r * 0.6, 0], [r * 0.95, r * 1.2, r * SZ * 0.95], [Math.PI, rnd() * 6, 0], 1.2);
    S.lift = 0;
    plantBig(info.natur, reg, x, y, z - 0.05, i === 0 && tier >= 5 ? 1 : 0.75, rnd, i === 0 && tier >= 5); // Schloss: Prachtstück der Region auf dem ersten Inselchen
    S.glow('octa', P.gem, 1.35, [r * 0.5, 0.14, r * 0.3], [0.05, 0.11, 0.05]);
    S.pop();
    const [bx, bz] = rim(L, a, 0.99);
    for (let k = 1; k <= 2; k++) {
      const u = k / 3;
      S.add('ico', P.side, [bx + (x - bx) * u, -0.2 + (y + 0.1) * u, bz + (z - bz) * u], [0.13, 0.07, 0.11], [0, k, 0], 1.3);
    }
    info.radius = Math.max(info.radius, Math.abs(x) + r);
  }
  ausbau(S, L, gold, P, rnd, info);
  // Goldsterne am vorderen Rand: je Stufe über Schloss einer
  const ng = Math.min(gold, 6);
  for (let i = 0; i < ng; i++) {
    const a = (i - (ng - 1) / 2) * 0.17;
    S.glow('octa', C.gold, 1.4, [Math.sin(a) * R * 1.04, -0.3, Math.cos(a) * rz * 1.04], [0.1, 0.14, 0.06], [0, a, 0]);
  }
  // Schildpfosten (das Schild selbst ist ein eigenes Teil mit Schrift)
  const sw = signWidth(tier);
  const [sx, sz] = L.sign;
  for (const s of [-1, 1]) S.add('box', C.woodD, [sx + s * sw * 0.42, 0.1, sz - 0.03], [0.07, 0.4, 0.07]);
  if (simple) S.add('box', C.wood, [sx, 0.3, sz], [sw, sw * 0.3, 0.05], [-0.3, 0, 0]);
  return info;
}

/**
 * Ausbau über Schloss (gold 1–16 = Inselstufe 6–21): je Stufe ein neues Stück, alle bleiben stehen.
 * Alles liegt am Rand oder außerhalb der Scholle, damit Bauplätze, Monster, Schild und Wasserfall frei bleiben.
 */
function ausbau(S, L, gold, P, rnd, info) {
  if (gold <= 0) return;
  const { R, rz } = L;
  const at = (a, f) => rim(L, a, f);
  if (S.fein) ausbauFein(S, gold, at);
  // 2 Hafenburg: Boot am Steg und ein zweiter Anleger
  if (gold >= 2) {
    const [x, z] = at(0.6, 1.1);
    S.push([x, -0.12, z], 1, [0, 0.6, 0]);
    S.add('half', C.woodD, [0, 0, 0], [0.62, 0.22, 0.26], [Math.PI, 0, 0]);
    S.add('box', C.wood, [0, 0.01, 0], [1.1, 0.04, 0.4]);
    S.add('cyl', C.woodD, [0.05, 0.42, 0], [0.025, 0.8, 0.025]);
    S.add('roof', C.cream, [0.2, 0.45, 0], [0.02, 0.5, 0.36], [0, 0, -Math.PI / 2]);
    S.pop();
    for (let i = 0; i < 4; i++) {
      const [px, pz] = at(0.42, 0.96 + i * 0.05);
      S.add('box', i % 2 ? C.wood : C.woodD, [px, -0.02, pz], [0.5, 0.05, 0.13], [0, 0.42, 0], 1.05);
    }
  }
  // 3 Marktstadt: zwei Marktstände mit gestreiftem Dach vorn am Rand
  if (gold >= 3) {
    for (const [a, col] of [[-0.42, C.red], [0.42, C.blue]]) {
      const [x, z] = at(a, 0.9);
      S.push([x, 0, z], 1, [0, a, 0]);
      for (const sx of [-1, 1]) S.add('box', C.woodD, [sx * 0.24, 0.24, 0], [0.04, 0.48, 0.04]);
      S.add('box', C.wood, [0, 0.2, 0], [0.56, 0.1, 0.28]);
      for (let k = 0; k < 4; k++) S.add('box', k % 2 ? C.cream : col, [-0.21 + k * 0.14, 0.52, 0], [0.14, 0.04, 0.4], [0.25, 0, 0]);
      S.add('sph', [C.red, C.gold, 0x6fcf5a][Math.floor(rnd() * 3)], [-0.1, 0.28, 0.02], 0.05);
      S.add('sph', C.gold, [0.1, 0.28, -0.02], 0.05);
      S.pop();
    }
  }
  // 4 Zitadelle: zwei Wehrtürme hinten
  if (gold >= 4) {
    for (const a of [2.85, TAU - 2.85]) {
      const [x, z] = at(a, 0.95);
      S.add('cyl', C.stoneD, [x, 0.7, z], [0.34, 1.4, 0.34]);
      S.add('disc', C.stone, [x, 1.46, z], [0.4, 0.14, 0.4], null, 1.05);
      S.add('cone', C.gold, [x, 1.86, z], [0.34, 0.7, 0.34]);
      S.glow('box', C.warm, 1.25, [x, 1.0, z + 0.34], [0.08, 0.16, 0.02]);
    }
  }
  // 5 Kristallburg: große Kristalle am Rand
  if (gold >= 5) {
    for (const [a, h] of [[1.55, 0.9], [-1.5, 0.75], [2.2, 0.7], [-2.15, 0.85]]) {
      const [x, z] = at(a, 1.0);
      S.glow('octa', P.gem, 1.35, [x, h * 0.45, z], [0.16, h * 0.5, 0.16], [0.15, a, 0.1]);
      S.glow('octa', P.gem, 1.25, [x + 0.18, h * 0.25, z + 0.08], [0.08, h * 0.25, 0.08], [0.4, a, -0.3]);
    }
  }
  // 6 Windstadt: Windmühle hinten links (Flügel stehen still, die Insel bleibt ein festes Netz)
  if (gold >= 6) {
    const [x, z] = at(-2.55, 1.0);
    S.add('cyl', C.cream, [x, 0.55, z], [0.26, 1.1, 0.26]);
    S.add('cone', C.red, [x, 1.3, z], [0.32, 0.45, 0.32]);
    S.push([x, 1.05, z + 0.3]);
    for (let k = 0; k < 4; k++) {
      const w = (k * Math.PI) / 2 + 0.4;
      S.add('box', C.wood, [Math.cos(w) * 0.42, Math.sin(w) * 0.42, 0], [0.84, 0.13, 0.02], [0, 0, w]);
    }
    S.add('sph', C.woodD, [0, 0, 0.02], 0.07);
    S.pop();
  }
  // 7 Himmelsfeste: viertes Nebeninselchen hinten rechts
  if (gold >= 7 && !L.extra) {
    const [x, z] = at(2.45, 1.2);
    const y = -0.5, r = 0.58;
    S.push([x, y, z]);
    S.add('disc', P.top, [0, -0.06, 0], [r, 0.12, r * SZ]);
    info.boeden.push([x, y + 0.003, z, r * 0.97, r * SZ * 0.97]);
    S.add('disc', P.top, [0, -0.17, 0], [r * 1.04, 0.12, r * SZ * 1.04], null, 0.68);
    S.lift = 1.25;
    S.add('rock', P.side, [0, -0.22 - r * 0.6, 0], [r * 0.95, r * 1.2, r * SZ * 0.95], [Math.PI, rnd() * 6, 0], 1.2);
    S.lift = 0;
    S.glow('octa', P.gem, 1.35, [0, 0.2, 0], [0.09, 0.2, 0.09]);
    S.pop();
    info.radius = Math.max(info.radius, Math.abs(x) + r);
  }
  // 8 Leuchtturmstadt: Leuchtturm vorn rechts außen
  if (gold >= 8) {
    const [x, z] = at(1.2, 1.03);
    for (let k = 0; k < 4; k++) S.add('cyl', k % 2 ? C.red : C.cream, [x, 0.25 + k * 0.4, z], [0.22 - k * 0.025, 0.4, 0.22 - k * 0.025]);
    S.add('cyl', C.iron, [x, 1.86, z], [0.17, 0.1, 0.17]);
    S.glow('sph', C.warm, 1.6, [x, 2.02, z], 0.14);
    S.add('cone', C.red, [x, 2.28, z], [0.2, 0.26, 0.2]);
  }
  // 10 Torfeste: Torbogen an der offenen Vorderseite
  if (gold >= 10) {
    const [x, z] = at(0, 1.07);
    for (const sx of [-1, 1]) {
      S.add('box', C.stone, [x + sx * 1.05, 0.55, z], [0.3, 1.1, 0.3]);
      S.add('cone', C.gold, [x + sx * 1.05, 1.32, z], [0.22, 0.4, 0.22]);
    }
    S.add('torus', C.stone, [x, 1.1, z], [1.05, 1.05, 0.9], [0, 0, 0], 1.0);
    S.glow('octa', C.gold, 1.4, [x, 2.2, z], [0.1, 0.16, 0.06]);
  }
  // 11 Sternwarte: Kuppel auf einem Sockel hinten rechts
  if (gold >= 11) {
    const [x, z] = at(2.05, 1.0);
    S.add('cyl', C.stone, [x, 0.3, z], [0.42, 0.6, 0.42]);
    S.add('half', C.blue, [x, 0.6, z], [0.42, 0.42, 0.42]);
    S.add('cyl', C.iron, [x + 0.15, 0.95, z + 0.1], [0.06, 0.5, 0.06], null, 1);
    S.glow('octa', 0xfff0a0, 1.5, [x, 1.2, z], [0.06, 0.1, 0.06]);
  }
  // 12 Regenbogenreich: Regenbogen über die Rückseite
  // (der Regenbogen steht in wachstum: ein Bogen von Außeninsel zu Außeninsel statt eines Rings)
  // 13 Wolkenschloss: Wolken unter dem Rand
  if (gold >= 13) {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * TAU + 0.4;
      const [x, z] = at(a, 0.96);
      S.add('sph', 0xffffff, [x, -0.85 - (i % 2) * 0.2, z], [0.55, 0.28, 0.45], null, 1.35);
      S.add('sph', 0xffffff, [x * 1.04 + 0.3, -0.8, z * 1.04], [0.35, 0.22, 0.3], null, 1.35);
    }
  }
  // 14 Sonnenfeste: Sonnenscheibe hinter der Insel
  if (gold >= 14) {
    S.glow('disc', C.warm, 1.0, [0, 3.2, -rz * 1.1], [1.0, 0.02, 1.0], [Math.PI / 2, 0, 0]);
    for (let k = 0; k < 8; k++) {
      const w = (k * Math.PI) / 4;
      S.glow('roof', C.gold, 1.1, [Math.cos(w) * 1.35, 3.2 + Math.sin(w) * 1.35, -rz * 1.1 - 0.02], [0.18, 0.35, 0.02], [0, 0, w - Math.PI / 2]);
    }
  }
  // 15 Kaiserreich: Banner an der Mauer
  if (gold >= 15) {
    for (const a of [1.7, -1.7, 2.6, -2.6]) {
      if (nahe(a, L.tore || [], 1 / L.R)) continue; // hier geht eine Brücke ab
      const [x, z] = at(a, 0.99);
      S.add('box', C.purple, [x, 0.35, z], [0.26, 0.5, 0.02], [0, a, 0]);
      S.add('box', C.gold, [x, 0.62, z], [0.32, 0.04, 0.04], [0, a, 0]);
      S.glow('octa', C.gold, 1.3, [x, 0.38, z], [0.05, 0.07, 0.02], [0, a, 0]);
    }
  }
  // 16 Monsterreich: goldene Krone auf einem Sockel hinter dem Wachturm
  if (gold >= 16) {
    const [x, z] = at(Math.PI, 1.05);
    S.add('cyl', C.stone, [x, 0.5, z], [0.5, 1.0, 0.5]);
    S.add('cyl', C.gold, [x, 1.25, z], [0.5, 0.5, 0.5]);
    for (let k = 0; k < 6; k++) {
      const w = (k / 6) * TAU;
      S.add('cone', C.gold, [x + Math.cos(w) * 0.42, 1.68, z + Math.sin(w) * 0.42], [0.12, 0.36, 0.12]);
      S.glow('sph', [0xff3a6a, 0x3ad0ff, 0x6fff6a][k % 3], 1.4, [x + Math.cos(w) * 0.5, 1.25, z + Math.sin(w) * 0.5], 0.07);
    }
  }
}

/**
 * Wachstum über alle 100 Ausbauten (n = Summe der Gebäudestufen): jeder Ausbau bringt ein Häuschen oder ein Stück Berg,
 * alle 10 ein großes Teil. Alles liegt hinter der Scholle oder neben ihr, Monster und Bauplätze bleiben frei.
 */
function wachstum(S, L, n, P, rnd, info) {
  const m = Math.min(ISLAND_STUFE_MAX, n);
  const { R, rz } = L;
  // Anbauland: ab 15 wächst die Scholle nach links, rechts und in die Tiefe
  const land = L.extra ? 0 : Math.max(0, Math.min(1, (m - 15) / 135));
  const weit = L.extra ? 0 : Math.max(0, Math.min(1, (m - 150) / 150)); // 151–300: die Insel wird breit
  const R0 = L.R0 || R, mehr = R - R0; // um so viel ist die Mitte gewachsen: das Anbauland rückt nicht noch einmal so weit hinaus
  const breit = Math.max(0, R0 * 0.75 * land - mehr * 0.9), tief = Math.max(0, R0 * SZ * 0.85 * land - mehr * SZ * 0.9);
  const hz = -rz * 0.98 - tief; // hinterer Rand (Berg, Burg, Krone)
  const at = (a, f) => rim(L, a, f);
  const haus = (x, y, z, s, dach, dreh) => {
    S.push([x, y, z], s, [0, dreh, 0]);
    S.add('box', C.cream, [0, 0.16, 0], [0.34, 0.32, 0.3]);
    S.add('roof', dach, [0, 0.44, 0], [0.34, 0.26, 0.3], [0, Math.PI / 4, 0]);
    S.glow('box', C.warm, 1.35, [0, 0.14, 0.16], [0.09, 0.13, 0.02]);
    if (S.fein) hausKleinFein(S, dach);
    S.pop();
  };
  const scholle = (x, y, z, r) => {
    S.push([x, y, z]);
    S.add('disc', P.top, [0, -0.07, 0], [r, 0.14, r * SZ]);
    info.boeden.push([x, y + 0.003, z, r * 0.97, r * SZ * 0.97]);
    const dreh = rnd() * 6;
    for (const [da, gr] of [[0, 0.62], [2.4, 0.5]]) { // zwei Wölbungen am Rand: kein glatter Kreis
      const lx = Math.cos(dreh + da) * r * 0.62, lz = Math.sin(dreh + da) * r * 0.55;
      S.add('disc', P.top, [lx, -0.071, lz], [r * gr, 0.14, r * gr * SZ]);
      info.boeden.push([x + lx, y + 0.003, z + lz, r * gr * 0.97, r * gr * SZ * 0.97]);
    }
    S.lift = 1.25;
    S.add('rock', P.side, [0, -0.14 - r * 0.55, 0], [r * 1.1, r * 1.1, r * SZ * 1.05], [Math.PI, rnd() * 6, 0], 1.2);
    S.lift = 0;
    S.pop();
    info.radius = Math.max(info.radius, Math.abs(x) + r);
  };
  const daecher = [C.red, C.blue, C.purple, 0xff9a3d, 0x3fbf9a];
  // Berg hinter der Insel: wächst mit jedem Ausbau, ab 40 mit zweitem und drittem Gipfel
  // Jeder Berg steht auf eigenem Land (Rasen, Fels darunter) und ist ein Massiv aus kantigen Felsen:
  // Hauptgipfel, Schultern, grüner Fuß, Felsbrocken, Tannen, ab 50 Schnee.
  let bergZ = hz;
  const berg = (x, h, b) => {
    const lr = b * 1.05;
    // Spieler-Inseln (Nutzer 17.12.): eigene Scholle weit hinter der Insel und ihren Neben-Schollen, sonst stand das Haus im Berg.
    const z = L.extra ? -rz - 8 - lr : hz, hoch = L.extra ? 1.2 : 0, y = -0.15 + hoch;
    S.add('disc', P.top, [x, -0.13 + hoch, z], [lr, 0.2, lr * 0.8]);
    S.add('disc', P.top, [x, -0.32 + hoch, z], [lr * 1.04, 0.2, lr * 0.84], null, 0.68);
    S.lift = 1.25;
    S.add('rock', P.side, [x, -0.4 - lr * 0.5 + hoch, z], [lr * 0.95, lr * 1.0, lr * 0.75], [Math.PI, rnd() * 6, 0], 1.15);
    S.lift = 0;
    info.boeden.push([x, -0.027 + hoch, z, lr * 0.975, lr * 0.8 * 0.975]);
    info.bottom = Math.min(info.bottom, -0.4 - lr + hoch);
    // grüner Fuß, darüber das Massiv
    S.add('rock', P.top, [x, y + h * 0.13, z + 0.04], [b * 0.98, h * 0.26, b * 0.74], [0, rnd() * 6, 0], 0.92);
    S.add('rock', P.side, [x, y + h * 0.5, z], [b * 0.8, h, b * 0.6], [0, rnd() * 6, 0], 1.22);
    S.add('rock', P.side, [x - b * 0.42, y + h * 0.33, z + 0.06], [b * 0.5, h * 0.66, b * 0.42], [0.04, rnd() * 6, 0.1], 1.02);
    S.add('rock', P.side, [x + b * 0.45, y + h * 0.27, z + 0.1], [b * 0.46, h * 0.54, b * 0.4], [0.03, rnd() * 6, -0.12], 1.38);
    S.add('rock', P.side, [x + b * 0.1, y + h * 0.36, z - b * 0.3], [b * 0.5, h * 0.72, b * 0.36], [-0.08, rnd() * 6, 0], 0.9);
    // Grat und Felsbänder
    S.add('rock', P.side, [x - b * 0.16, y + h * 0.62, z + 0.03], [b * 0.3, h * 0.5, b * 0.24], [0, rnd() * 6, 0.16], 1.3);
    for (let i = 0; i < 5; i++) {
      const a = -1.2 + i * 0.6 + rnd() * 0.3, f = 0.72 + rnd() * 0.2, gr = b * (0.1 + rnd() * 0.08);
      S.add('ico', P.side, [x + Math.sin(a) * b * f, y + gr * 0.6, z + Math.cos(a) * b * 0.55 * f], [gr, gr * 0.8, gr], [rnd() * 3, rnd() * 3, 0], 0.95 + rnd() * 0.4);
    }
    // Wiesenflecken am Hang
    S.add('ico', P.top, [x - b * 0.3, y + h * 0.3, z + b * 0.3], [b * 0.2, h * 0.07, b * 0.14], [0.5, 0.4, 0.2], 1.05);
    S.add('ico', P.top, [x + b * 0.33, y + h * 0.22, z + b * 0.33], [b * 0.18, h * 0.06, b * 0.12], [0.5, -0.5, -0.2], 0.95);
    if (m >= 50) { // Schnee: Kappe auf dem Gipfel, Zungen den Hang hinunter, etwas auf den Schultern
      S.add('rock', 0xffffff, [x, y + h * 0.9, z + 0.02], [b * 0.2, h * 0.22, b * 0.16], [0, rnd() * 6, 0], 1.2);
      S.add('ico', 0xffffff, [x - b * 0.1, y + h * 0.74, z + b * 0.14], [b * 0.1, h * 0.09, b * 0.06], [0.6, 0.3, 0.3], 1.15);
      S.add('ico', 0xffffff, [x + b * 0.12, y + h * 0.7, z + b * 0.15], [b * 0.08, h * 0.1, b * 0.05], [0.6, -0.4, -0.3], 1.15);
      S.add('rock', 0xffffff, [x - b * 0.16, y + h * 0.83, z + 0.03], [b * 0.09, h * 0.1, b * 0.08], [0, 1, 0.16], 1.15);
    }
    // Tannen der Welt am Fuß
    for (const sx of [-1, 1]) plantBig(info.natur, info.reg, x + sx * b * (0.78 + rnd() * 0.12), -0.03 + hoch, z + b * (0.28 + rnd() * 0.1), 0.5 + rnd() * 0.15, rnd);
    info.radius = Math.max(info.radius, Math.abs(x) + lr);
    bergZ = z;
    return h - 0.15 + hoch;
  };
  let gipfel = 0;
  if (m >= 8) gipfel = berg(0, 0.9 + m * 0.026, 1.3 + m * 0.012);
  if (m >= 40 && !L.extra) { berg(-R * 0.6 - breit * 0.2, 0.7 + m * 0.014, 1.1); berg(R * 0.6 + breit * 0.2, 0.6 + m * 0.012, 1.0); }
  // Wasserfall vom Berg
  if (m >= 30) {
    S.glow('box', P.water, 1.05, [0.25, gipfel * 0.32 + (L.extra ? 0.8 : 0), bergZ + 0.55], [0.16, gipfel * 0.62, 0.05], [-0.22, 0, 0]);
  }
  // Dorf: je drei Ausbauten ein Häuschen, in zwei Bögen am hinteren Rand
  const haeuser = L.extra ? 0 : Math.floor(Math.min(60, m) / 4); // aufgeräumter (vorher bis zu 33 Häuschen)
  for (let i = 0; i < haeuser; i++) {
    const reihe = i % 2;
    const k = Math.floor(i / 2);
    const a = Math.PI + (k % 2 ? 1 : -1) * (0.32 + Math.floor(k / 2) * 0.22);
    const [x, z] = at(a, reihe ? 1.14 : 0.93);
    if (reihe) S.add('disc', P.top, [x, -0.14, z], [0.3, 0.14, 0.28]);
    haus(x, reihe ? -0.06 : 0, z, 0.72 + (i % 3) * 0.08, daecher[i % daecher.length], (rnd() - 0.5) * 0.7);
  }
  // Das Anbauland selbst: fünf Landzungen mit Feldern, Bäumen und Höfen
  if (land > 0) {
    const zungen = [[-R * 0.92, -rz * 0.12, 1], [R * 0.92, -rz * 0.12, 1], [-R * 0.62, -rz * 0.72, 0.9], [R * 0.62, -rz * 0.72, 0.9], [0, -rz * 0.98, 1.05]];
    zungen.forEach(([bx, bz, gr], i) => {
      const x = bx + Math.sign(bx) * breit * 0.62, z = bz - (i >= 2 ? tief * (i === 4 ? 0.9 : 0.6) : 0);
      const r = R * (0.2 + 0.3 * land) * gr;
      S.add('disc', P.top, [x, -0.13, z], [r, 0.2, r * 0.9]);
      info.boeden.push([x, -0.027, z, r * 0.975, r * 0.9 * 0.975]);
      S.add('disc', P.top, [x, -0.32, z], [r * 1.04, 0.2, r * 0.94], null, 0.68);
      S.lift = 1.25;
      S.add('rock', P.side, [x, -0.4 - r * 0.55, z], [r * 0.95, r * 1.1, r * 0.85], [Math.PI, rnd() * 6, 0], 1.2);
      S.lift = 0;
      const aussen = Math.atan2(x, z);
      const px = x + Math.sin(aussen) * r * 0.45, pz = z + Math.cos(aussen) * r * 0.4;
      if (land > 0.12) for (let k = 0; k < 4; k++) S.add('box', k % 2 ? 0xe8c860 : 0x8fbf4a, [px - 0.3 + k * 0.2, -0.02, pz], [0.18, 0.05, 0.62]);
      for (let k = 0; k < 2 + Math.floor(land * 3); k++) { // aufgeräumter (vorher bis zu 7 Bäume je Landzunge)
        const a = k * 2.1 + i, f = r * (0.35 + 0.09 * (k % 4));
        const tx = x + Math.cos(a) * f, tz = z + Math.sin(a) * f * 0.85;
        plantBig(info.natur, info.reg, tx, -0.03, tz, 0.62 + 0.1 * (k % 3), rnd); // Bäume der Welt statt Kugeln auf Stäben
      }
      if (land > 0.3) haus(x - 0.2, -0.03, z + r * 0.25, 0.95, daecher[(i + 3) % daecher.length], 0.2 * i);
      info.radius = Math.max(info.radius, Math.abs(x) + r);
    });
  }
  if (L.extra) return; // mit Neben-Schollen: keine Großteile drumherum, die Brücken brauchen den Platz
  // Über 100: je 10 ein weiteres großes Teil
  if (m >= 110) { // zweites Luftschiff
    S.push([-R - breit, 2.0, -rz * 0.2], 0.85);
    S.add('half', C.woodD, [0, 0, 0], [0.62, 0.3, 0.3], [Math.PI, 0, 0]);
    S.add('sph', C.blue, [0, 0.82, 0], [0.75, 0.42, 0.42]);
    for (const sx of [-0.35, 0.35]) S.add('cyl', C.iron, [sx, 0.32, 0], [0.02, 0.6, 0.02]);
    S.pop();
  }
  if (m >= 120) { // Windmühlen hinten
    for (const s of [-1, 1]) {
      const x = s * (R * 0.62 + breit * 0.62), z = -rz * 0.72 - tief * 0.6;
      S.add('cyl', C.cream, [x, 0.6, z], [0.24, 1.2, 0.24]);
      S.add('cone', C.red, [x, 1.38, z], [0.3, 0.4, 0.3]);
      for (let k = 0; k < 4; k++) {
        const w = (k * Math.PI) / 2 + 0.4;
        S.add('box', C.wood, [x + Math.cos(w) * 0.4, 1.15 + Math.sin(w) * 0.4, z + 0.3], [0.8, 0.13, 0.02], [0, 0, w]);
      }
    }
  }
  if (m >= 130) { // zweite Burg links
    const x = -R * 0.92 - breit * 0.62, z = -rz * 0.12;
    for (const [dx, h] of [[-0.35, 1.0], [0, 1.6], [0.35, 1.0]]) {
      S.add('cyl', C.stone, [x + dx, h * 0.5, z - 0.2], [0.2, h, 0.2]);
      S.add('cone', C.blue, [x + dx, h + 0.24, z - 0.2], [0.27, 0.48, 0.27]);
    }
  }
  if (m >= 140) { // Riesenbaum rechts
    const x = R * 0.92 + breit * 0.62, z = -rz * 0.3;
    S.add('cyl', C.woodD, [x, 0.7, z], [0.2, 1.4, 0.2]);
    for (const [dx, dy, r] of [[0, 1.75, 0.7], [-0.45, 1.45, 0.45], [0.45, 1.5, 0.45]]) S.add('sph', 0x2f8a4a, [x + dx, dy, z], r, null, 1.15);
    for (let k = 0; k < 7; k++) S.glow('sph', C.gold, 1.5, [x + Math.cos(k * 0.9) * 0.6, 1.6 + Math.sin(k * 1.7) * 0.4, z + 0.55], 0.07);
  }
  if (m >= 150) { // Himmelstor hinter der Burg
    S.glow('torus', C.gold, 1.6, [0, gipfel * 0.75, hz - 0.3], [2.1, 2.1, 1.4]);
    S.glow('torus', P.gem, 1.4, [0, gipfel * 0.75, hz - 0.32], [1.85, 1.85, 1.0]);
  }
  // Alle 10: ein großes Teil
  if (m >= 10) { // Außeninsel links mit Weiler
    const x = -R * 1.22 - breit, y = weit > 0 ? -0.08 : -0.35, z = -0.2; // auf dem breiten Land liegt der Weiler obenauf
    scholle(x, y, z, 0.75);
    for (let i = 0; i < 1 + Math.floor(m / 25); i++) haus(x - 0.35 + (i % 3) * 0.3, y, z - 0.25 + Math.floor(i / 3) * 0.4, 0.75, daecher[(i + 1) % daecher.length], 0.3);
    for (let k = 1; k <= 3; k++) S.add('box', C.wood, [-R * (0.99 + k * 0.045) - breit, y * (k / 4) - 0.02, z], [0.15, 0.05, 0.34]);
  }
  if (m >= 20) { // Außeninsel rechts mit Luftschiff-Anleger
    const x = R * 1.22 + breit, y = weit > 0 ? -0.08 : -0.35, z = -0.2;
    scholle(x, y, z, 0.75);
    for (let k = 1; k <= 3; k++) S.add('box', C.wood, [R * (0.99 + k * 0.045) + breit, y * (k / 4) - 0.02, z], [0.15, 0.05, 0.34]);
    const g = 0.8 + m * 0.004; // Luftschiff wird größer
    S.push([x, 0.95, z], g);
    S.add('half', C.woodD, [0, 0, 0], [0.62, 0.3, 0.3], [Math.PI, 0, 0]);
    S.add('box', C.wood, [0, 0.02, 0], [1.2, 0.05, 0.5]);
    S.add('sph', m >= 60 ? C.gold : C.red, [0, 0.82, 0], [0.75, 0.42, 0.42]);
    S.add('torus', C.cream, [0, 0.82, 0], [0.43, 0.43, 0.6], [0, Math.PI / 2, 0]);
    for (const sx of [-0.35, 0.35]) S.add('cyl', C.iron, [sx, 0.32, 0], [0.02, 0.6, 0.02]);
    S.pop();
  }
  // 12 Regenbogenreich: ein fester Bogen von der linken hinteren Landzunge zur rechten. Er endet auf dem Rasen in
  // je einer Wolke und geht nicht unter der Insel durch.
  if ((L.gold || 0) >= 12) {
    // Füße: auf den beiden hinteren Landzungen (links und rechts hinter den Bauwerken)
    const fx = R * 0.62 + breit * 0.62 + (land > 0 ? R * 0.12 : 0), fz = -rz * 0.72 - tief * 0.6;
    const fy = 0;
    const fw = S.warp ? S.warp(fx, fz) : 1; // die Außeninseln rücken mit der Inselform: die Füße auch (Faktor beider Seiten gemittelt)
    const fw2 = S.warp ? S.warp(-fx, fz) : 1;
    const X = fx * (fw + fw2) / 2, mx = fx * (fw - fw2) / 2, zz = fz * (fw + fw2) / 2;
    const H = X * 0.86, neig = rz * 0.12;
    const merk = S.warp;
    S.warp = null; // der Bogen selbst bleibt ein sauberer Bogen
    const cols = [0xff4a4a, 0xff9a3d, 0xffe14d, 0x6fcf5a, 0x4d9fff, 0x9a6bff];
    const band = 0.12, n = 40;
    cols.forEach((c, i) => {
      const Xi = X - i * band, Hi = H - i * band;
      const pt = (t) => [mx - Math.cos(t) * Xi, fy + Math.sin(t) * Hi, zz - Math.sin(t) * neig];
      for (let k = 0; k < n; k++) {
        const a = pt((k / n) * Math.PI), b = pt(((k + 1) / n) * Math.PI);
        S.glow('box', c, 0.9, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.06, band * 1.02, 0.07], [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0])]);
      }
    });
    for (const sx of [-1, 1]) { // Wolke an jedem Fuß
      const wx = mx + sx * (X - 0.3);
      S.add('sph', 0xffffff, [wx, fy + 0.22, zz + 0.12], [0.62, 0.34, 0.42], null, 1.35);
      S.add('sph', 0xffffff, [wx - 0.42, fy + 0.16, zz + 0.2], [0.36, 0.24, 0.3], null, 1.35);
      S.add('sph', 0xffffff, [wx + 0.4, fy + 0.18, zz + 0.16], [0.4, 0.26, 0.3], null, 1.35);
      S.add('sph', 0xffffff, [wx + 0.05, fy + 0.4, zz + 0.05], [0.34, 0.24, 0.28], null, 1.35);
    }
    S.warp = merk;
  }
  // Heißluftballons: ab 30 alle 20 einer mehr
  const ballons = m >= 30 ? Math.min(4, 1 + Math.floor((m - 30) / 20)) : 0;
  for (let i = 0; i < ballons; i++) {
    const [bx, by] = [[-R * 1.02 - breit, 2.7], [R * 0.98 + breit, 3.0], [-R * 0.6 - breit, 3.6], [R * 0.55 + breit, 3.9]][i];
    S.add('sph', daecher[(i + 2) % daecher.length], [bx, by, -rz * 0.5], [0.34, 0.4, 0.34], null, 1.15);
    S.add('box', C.woodD, [bx, by - 0.55, -rz * 0.5], [0.18, 0.14, 0.18]);
  }
  if (gipfel && m >= 60) { // Gipfelburg
    const z = hz;
    S.add('cyl', C.cream, [0, gipfel + 0.12, z], [0.3, 0.45, 0.3]);
    S.add('cone', C.purple, [0, gipfel + 0.58, z], [0.4, 0.5, 0.4]);
    for (const s of [-1, 1]) {
      S.add('cyl', C.cream, [s * 0.34, gipfel - 0.05, z + 0.1], [0.14, 0.4, 0.14]);
      S.add('cone', C.red, [s * 0.34, gipfel + 0.3, z + 0.1], [0.19, 0.3, 0.19]);
    }
    S.glow('box', C.warm, 1.5, [0, gipfel + 0.14, z + 0.31], [0.1, 0.16, 0.02]);
  }
  if (gipfel && m >= 100) { // Königskrone: schwebender Kristall mit Goldring über der Burg
    const z = hz;
    S.glow('octa', P.gem, 1.6, [0, gipfel + 1.45, z], [0.3, 0.55, 0.3]);
    S.glow('torus', C.gold, 1.5, [0, gipfel + 1.45, z], [0.55, 0.55, 0.8], [Math.PI / 2 - 0.35, 0, 0]);
  }
  // ---- Stufe 151–300: ein breites Land unter allem, darauf alle 10 Stufen ein großes Teil mit viel Abstand
  if (weit > 0) {
    const X = 10.4 + 4.4 * weit, Zr = rz * 1.02 + 0.7 * weit, pz = -rz * 0.3, y = -0.1;
    S.add('rund', P.top, [0, y - 0.1, pz], [X, 0.2, Zr]);
    info.boeden.push([0, y + 0.003, pz, X * 0.985, Zr * 0.985]);
    S.add('rund', P.top, [0, y - 0.3, pz], [X * 1.02, 0.22, Zr * 1.03], null, 0.68);
    S.lift = 1.25;
    for (const sx of [-1, 1]) S.add('rock', P.side, [sx * X * 0.56, y - 0.4 - X * 0.17, pz], [X * 0.44, X * 0.36, Zr * 0.72], [Math.PI, sx * 1.3, 0], 1.1);
    S.lift = 0;
    info.radius = Math.max(info.radius, X * 1.03);
    info.bottom = Math.min(info.bottom, y - 0.4 - X * 0.36);
    const rand = (a, f) => [Math.sin(a) * X * f, pz + Math.cos(a) * Zr * f];
    // Mauer um das breite Land (170), Türme (190), Goldkante (210), Kristallspitzen (260); vorn bleibt die Hauptinsel frei, hinten der Berg
    if (m >= 170) {
      const n = 44, lang = (TAU * Math.sqrt((X * X + Zr * Zr) / 2)) / n;
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) / n) * TAU;
        const [x, z] = rand(a, 0.975);
        if ((Math.cos(a) > 0 && Math.abs(x) < R * 0.86) || (Math.cos(a) < 0 && Math.abs(x) < 2.4)) continue;
        const dreh = Math.atan2(Math.sin(a) * Zr, Math.cos(a) * X);
        S.add('box', C.stone, [x, y + 0.17, z], [lang * 0.96, 0.34, 0.16], [0, dreh, 0], 0.86 + (i % 3) * 0.07);
        if (m >= 210) S.add('box', C.gold, [x, y + 0.36, z], [lang * 0.96, 0.05, 0.19], [0, dreh, 0]);
        if (m >= 190 && i % 4 === 1) {
          S.add('cyl', C.stone, [x, y + 0.5, z], [0.26, 1.0, 0.26], null, 0.95);
          if (m >= 260) S.glow('octa', P.gem, 1.6, [x, y + 1.32, z], [0.2, 0.36, 0.2]);
          else S.add('cone', i % 8 === 1 ? C.blue : C.red, [x, y + 1.2, z], [0.34, 0.44, 0.34]);
        }
      }
    }
    const lx = -(X - 1.5), rx = X - 1.5, vz = pz + Zr * 0.42, bz = pz - Zr * 0.45;
    if (m >= 180) { // Himmelshafen links: Steg und Schiff
      const x = -X - 0.2, z = pz + 0.4;
      for (let k = 0; k < 4; k++) S.add('box', C.wood, [x + 0.9 - k * 0.42, y - 0.02, z], [0.36, 0.06, 0.7]);
      S.push([x - 1.5, y + 0.05, z], 1.15);
      S.add('half', C.woodD, [0, 0, 0], [0.95, 0.4, 0.42], [Math.PI, 0, 0]);
      S.add('cyl', C.wood, [0, 0.62, 0], [0.05, 1.25, 0.05]);
      S.add('box', C.cream, [0.02, 0.72, 0.03], [0.62, 0.72, 0.03]);
      S.add('box', C.red, [0.1, 1.3, 0], [0.26, 0.13, 0.02]);
      S.pop();
      info.radius = Math.max(info.radius, X + 2.7);
    }
    if (m >= 200) { // Kristallgarten rechts vorn
      for (let k = 0; k < 5; k++) {
        const h = 0.5 + ((k * 7) % 5) * 0.16;
        S.glow('octa', k % 2 ? P.gem : C.purple, 1.5, [rx - 0.9 + k * 0.42, y + h * 0.55, vz - (k % 2) * 0.45], [0.2, h, 0.2]);
      }
      S.add('disc', C.stone, [rx - 0.05, y + 0.02, vz - 0.2], [1.25, 0.04, 0.7], null, 0.9);
    }
    if (m >= 220) { // Arena links vorn
      const x = lx + 0.2, z = vz - 0.3;
      S.add('disc', 0xe8d6a0, [x, y + 0.02, z], [0.85, 0.04, 0.7]);
      S.add('torus', C.stone, [x, y + 0.14, z], [0.95, 0.8, 1.6], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU + 0.5;
        S.add('cyl', C.cream, [x + Math.sin(a) * 1.0, y + 0.42, z + Math.cos(a) * 0.84], [0.1, 0.6, 0.1]);
        S.glow('sph', C.warm, 1.5, [x + Math.sin(a) * 1.0, y + 0.78, z + Math.cos(a) * 0.84], 0.08);
      }
    }
    if (m >= 230) { // Leuchtturm rechts hinten
      const x = rx + 0.3, z = bz + 0.4;
      S.add('cyl', C.cream, [x, y + 1.1, z], [0.34, 2.2, 0.34]);
      for (const h of [0.6, 1.4]) S.add('cyl', C.red, [x, y + h, z], [0.36, 0.3, 0.36]);
      S.add('cyl', C.iron, [x, y + 2.28, z], [0.46, 0.08, 0.46]);
      S.glow('sph', C.warm, 1.8, [x, y + 2.52, z], 0.24);
      S.add('cone', C.red, [x, y + 2.9, z], [0.36, 0.36, 0.36]);
    }
    if (m >= 240) { // Goldbögen: Tore zwischen Hauptinsel und den Flügeln
      for (const sx of [-1, 1]) S.glow('torus', C.gold, 1.5, [sx * (R + 0.9), y + 0.05, pz + Zr * 0.2], [0.95, 1.25, 1.0], [0, Math.PI / 2, 0]);
    }
    if (m >= 250) { // Monster-Statue links hinten
      const x = lx - 0.1, z = bz + 0.5;
      S.add('cyl', C.stone, [x, y + 0.2, z], [0.7, 0.4, 0.7], null, 0.9);
      S.add('sph', C.gold, [x, y + 0.95, z], [0.48, 0.58, 0.44]);
      for (const sx of [-1, 1]) {
        S.add('cone', C.gold, [x + sx * 0.26, y + 1.62, z], [0.13, 0.36, 0.13], [0, 0, -sx * 0.35]);
        S.glow('sph', C.warm, 1.6, [x + sx * 0.17, y + 1.1, z + 0.4], 0.07);
      }
    }
    if (m >= 270) { // Schwebe-Inseln hoch über den Flügeln, jede mit eigenem Wasserfall
      for (const sx of [-1, 1]) {
        const x = sx * X * 0.6, h = 3.3 + (sx > 0 ? 0.5 : 0), z = hz - 0.2;
        S.add('disc', P.top, [x, h, z], [0.95, 0.16, 0.8]);
        S.lift = 1.25;
        S.add('rock', P.side, [x, h - 0.6, z], [0.85, 1.05, 0.7], [Math.PI, sx, 0], 1.15);
        S.lift = 0;
        S.add('cyl', C.woodD, [x - sx * 0.3, h + 0.3, z], [0.07, 0.5, 0.07]);
        S.add('sph', 0xff9ad0, [x - sx * 0.3, h + 0.7, z], 0.32);
        S.glow('box', P.water, 1.05, [x + sx * 0.5, h - 1.0, z + 0.5], [0.14, 2.0, 0.04]);
      }
    }
    if (m >= 280) { // Sonnenturm rechts
      const x = rx - 1.6, z = bz + 0.2;
      S.add('cyl', C.cream, [x, y + 1.5, z], [0.4, 3.0, 0.4]);
      S.add('cyl', C.purple, [x, y + 3.05, z], [0.56, 0.12, 0.56]);
      S.glow('sph', C.gold, 1.9, [x, y + 3.6, z], 0.42);
      S.glow('torus', C.warm, 1.5, [x, y + 3.6, z], [0.66, 0.66, 0.7]);
    }
    if (m >= 290) { // Sternenring: leuchtender Reif um das ganze Land
      for (let k = 0; k < 56; k++) {
        const [x, z] = rand((k / 56) * TAU, 1.08);
        S.glow('octa', k % 4 ? C.gold : P.gem, 1.7, [x, y - 0.5 + (k % 2) * 0.22, z], k % 4 ? 0.09 : 0.15);
      }
      info.radius = Math.max(info.radius, X * 1.1);
    }
    if (m >= 300) { // Himmelskrone über dem Berg
      S.push([0, gipfel + 3.4, hz], 1.7);
      S.glow('torus', C.gold, 1.7, [0, 0, 0], [0.7, 0.7, 1.5], [Math.PI / 2, 0, 0]);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        S.glow('cone', C.gold, 1.6, [Math.sin(a) * 0.68, 0.32, Math.cos(a) * 0.68], [0.14, 0.55, 0.14]);
        S.glow('octa', k % 2 ? P.gem : C.red, 1.9, [Math.sin(a) * 0.68, 0.72, Math.cos(a) * 0.68], 0.09);
      }
      S.pop();
    }
  }
}

/** Ausbaustufe eines Zierbauwerks: 1, 5, 20, 50 → Stufe 1 bis 4. */
export const PAKET_AB = [1, 5, 20, 50];
export const paketStufe = (n) => PAKET_AB.filter((x) => n >= x).length;
const paketKey = (pk) => pk.map(paketStufe).join('.');

/** Zierbauwerke: fest je Platz (kein Zufall), wachsen in vier Stufen. */
export function pakete(S, L, pk, rnd, info) {
  const { R, rz } = L;
  const at = (a, f) => rim(L, a, f);
  // Schmuck je Stufe: 2 Laternen, 3 Goldring, 4 schwebender Stern
  const zier = (st, r, h) => {
    if (st >= 2) for (let i = 0; i < 4; i++) {
      const a = i * (TAU / 4) + 0.6;
      S.add('cyl', C.iron, [Math.cos(a) * r, 0.2, Math.sin(a) * r], [0.025, 0.4, 0.025]);
      S.glow('sph', C.warm, 1.6, [Math.cos(a) * r, 0.44, Math.sin(a) * r], 0.06);
    }
    if (st >= 3) S.glow('torus', C.gold, 1.4, [0, 0.03, 0], [r * 1.12, r * 1.12, 0.6], [Math.PI / 2, 0, 0]);
    if (st >= 4) {
      S.glow('octa', C.gold, 1.7, [0, h + 0.35, 0], [0.16, 0.24, 0.16]);
      S.glow('torus', 0xffffff, 1.3, [0, h + 0.35, 0], [0.3, 0.3, 0.5], [Math.PI / 2 - 0.3, 0, 0]);
    }
  };
  const gr = (st) => 1 + 0.3 * (st - 1);
  let st = paketStufe(pk[0]);
  if (st) { // Rosenbeet → Rosengarten → Rosenbogen → Riesenrose
    const [x, z] = at(-1.22, 0.86);
    S.push([x, 0, z], gr(st));
    S.add('disc', 0x6a4a38, [0, 0.03, 0], [0.5, 0.06, 0.4]);
    for (let i = 0; i < [0, 3, 7, 11, 14][st]; i++) {
      const a = i * 2.4, f = 0.08 + 0.026 * i;
      S.add('cyl', 0x4a9a50, [Math.cos(a) * f, 0.16, Math.sin(a) * f * 0.8], [0.015, 0.22, 0.015]);
      S.glow('sph', 0xff2a5a, 1.15, [Math.cos(a) * f, 0.3, Math.sin(a) * f * 0.8], 0.085);
    }
    if (st >= 3) { // Rosenbogen
      S.glow('torus', 0xff5a8a, 1.0, [0, 0.1, 0], [0.5, 0.75, 0.7]);
    }
    if (st >= 4) { // Riesenrose
      S.add('cyl', 0x4a9a50, [0, 0.5, 0], [0.05, 1.0, 0.05]);
      S.glow('sph', 0xff2a5a, 1.3, [0, 1.1, 0], [0.26, 0.22, 0.26]);
    }
    if (S.fein) paketFein(S, 0, st);
    zier(st, 0.55, 1.2);
    S.pop();
  }
  st = paketStufe(pk[1]);
  if (st) { // Springbrunnen: mehr Schalen je Stufe
    const [x, z] = at(1.22, 0.86);
    S.push([x, 0, z], gr(st));
    S.add('disc', C.stone, [0, 0.1, 0], [0.44, 0.2, 0.4]);
    S.glow('disc', 0x7fd4ff, 1.1, [0, 0.22, 0], [0.36, 0.04, 0.32]);
    for (let k = 0; k < Math.min(3, st); k++) {
      S.add('cyl', C.stone, [0, 0.4 + k * 0.32, 0], [0.08 - k * 0.015, 0.5, 0.08 - k * 0.015]);
      if (k) S.add('disc', C.stone, [0, 0.42 + k * 0.3, 0], [0.26 - k * 0.06, 0.06, 0.24 - k * 0.06]);
    }
    const top = 0.6 + Math.min(2, st - 1) * 0.32;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      S.glow('sph', 0xbfeaff, 1.3, [Math.cos(a) * 0.2, top + (i % 2) * 0.1, Math.sin(a) * 0.18], 0.05);
    }
    S.glow('sph', 0xdff6ff, 1.4, [0, top + 0.26, 0], 0.09);
    if (S.fein) paketFein(S, 1, st);
    zier(st, 0.5, top + 0.2);
    S.pop();
  }
  st = paketStufe(pk[2]);
  if (st) { // Wolken-Achterbahn: je Stufe eine Schleife mehr
    S.push([-R * 1.0, 0, -rz * 0.6], gr(st) * 0.9);
    S.glow('torus', 0xff3d81, 1.0, [0, 1.25, 0], [0.9, 0.9, 1.2]);
    if (st >= 2) S.glow('torus', 0xffffff, 0.8, [0.55, 0.95, 0.05], [0.55, 0.55, 1.0]);
    if (st >= 3) S.glow('torus', 0x4d9fff, 1.0, [-0.6, 1.0, 0.05], [0.6, 0.6, 1.0]);
    for (const s of [-0.7, 0, 0.7]) S.add('box', C.iron, [s, 0.3, 0], [0.05, 0.65, 0.05]);
    S.add('box', C.gold, [0.05, 0.4, 0.08], [0.24, 0.14, 0.14]);
    if (S.fein) paketFein(S, 2, st);
    zier(st, 0.95, 2.2);
    S.pop();
  }
  st = paketStufe(pk[3]);
  if (st) { // Drachenhort: Goldberg und Drache wachsen
    S.push([R * 0.98, 0, -rz * 0.55], gr(st));
    S.add('cone', C.gold, [0, 0.25, 0], [0.62, 0.55, 0.55], null, 1.15);
    for (let i = 0; i < 5 + st * 4; i++) S.glow('octa', C.gold, 1.35, [(rnd() - 0.5) * 0.9, 0.1 + rnd() * 0.3, 0.3 + rnd() * 0.15], 0.07);
    S.add('sph', 0x4cbf5a, [0, 0.75, 0], [0.28, 0.24, 0.26]);
    S.add('sph', 0x4cbf5a, [-0.18, 1.02, 0.1], 0.17);
    for (const s of [-1, 1]) S.add('cone', C.red, [s * 0.34, 0.95, -0.05], [0.18, 0.45, 0.04], [0, 0, -s * 0.9]);
    for (const s of [-0.07, 0.07]) S.glow('sph', 0xfff0a0, 1.6, [-0.18 + s, 1.05, 0.25], 0.035);
    if (S.fein) paketFein(S, 3, st);
    zier(st, 0.7, 1.3);
    S.pop();
  }
  st = paketStufe(pk[4]);
  if (st) { // Kristallpalast: schwebt rechts oben, je Stufe mehr Türme
    const x = R * 0.9, s = gr(st);
    S.push([x, 2.15, -rz * 0.9], s);
    S.add('disc', 0xdff6ff, [0, 0, 0], [0.7, 0.16, 0.6]);
    const tuerme = [[0, 1.1], [-0.36, 0.7], [0.36, 0.75], [-0.18, 0.95], [0.18, 0.9], [-0.54, 0.5], [0.54, 0.5]].slice(0, 1 + st * 2);
    for (const [dx, h] of tuerme) {
      S.glow('octa', 0x9fe8ff, 1.3, [dx, h * 0.55, 0], [0.16, h * 0.55, 0.16]);
      S.glow('sph', C.gold, 1.5, [dx, h * 1.14, 0], 0.06);
    }
    if (S.fein) paketFein(S, 4, st, tuerme);
    zier(st, 0.75, 1.3);
    S.pop();
    info.radius = Math.max(info.radius, x + 0.8 * s);
  }
}

function signWidth(tier) {
  return 1.25 + tier * 0.12;
}

// ------------------------------------------------------------------ die fünf Bauwerke
// Jedes Bauwerk steht auf seinem Platz mit der Schauseite nach +z. B.S sammelt das Feste,
// B.mov(Drehpunkt) liefert den Sammler für das eine bewegte Teil (zuletzt zeichnen, dann B.end()).

/** Abgesteckter Bauplatz (Stufe 0). */
function plot(S, col) {
  const pts = [[-0.36, -0.28], [0.36, -0.28], [0.36, 0.28], [-0.36, 0.28]];
  pts.forEach(([x, z], i) => {
    S.add('box', C.woodD, [x, 0.12, z], [0.05, 0.24, 0.05]);
    const [nx, nz] = pts[(i + 1) % 4];
    span(S, C.cream, [x, 0.19, z], [nx, 0.19, nz], 0.016);
  });
  S.add('box', C.woodD, [0, 0.16, 0], [0.04, 0.32, 0.04]);
  S.add('box', col, [0, 0.33, 0.01], [0.24, 0.16, 0.03]);
  S.add('ico', C.stoneD, [-0.2, 0.05, 0.08], [0.09, 0.06, 0.08]);
  S.add('box', C.wood, [0.16, 0.03, -0.08], [0.3, 0.05, 0.08], [0, 0.4, 0]);
  if (S.fein) bauplatzFein(S, col);
}

function buildFutter(B, st) {
  const S = B.S;
  const bushes = [];
  const bush = (x, z, r) => {
    S.add('sph', 0x3fa34d, [x, r * 0.8, z], [r, r * 0.85, r]);
    S.add('sph', 0x58c466, [x - r * 0.35, r * 1.1, z + r * 0.15], r * 0.6);
    S.add('sph', 0x358f43, [x + r * 0.45, r * 0.6, z - r * 0.1], r * 0.62);
    bushes.push([x, r * 0.8, z, r]);
  };
  const sack = (x, z, s = 1) => {
    S.add('sph', C.cream, [x, 0.1 * s, z], [0.13 * s, 0.12 * s, 0.11 * s], null, 0.92);
    S.add('sph', C.woodD, [x, 0.22 * s, z], [0.04 * s, 0.03 * s, 0.04 * s]);
  };
  let door = [0, 0.2, 0.2];
  let h = 0.5;
  if (st === 0) {
    plot(S, PLOT_COLOR[0]);
  } else if (st === 1) { // Kiste und ein Beerenstrauch
    S.add('box', C.wood, [-0.16, 0.22, -0.08], [0.56, 0.44, 0.5]);
    S.add('box', C.woodD, [-0.16, 0.22, -0.08], [0.58, 0.08, 0.52]);
    for (const s of [-1, 1]) S.add('box', C.woodD, [-0.16 + s * 0.26, 0.22, 0.175], [0.05, 0.44, 0.02]);
    S.add('box', C.woodD, [-0.16, 0.48, -0.16], [0.6, 0.05, 0.54], [-0.3, 0, 0]);
    for (const [x, z, c] of [[-0.28, 0.02, 0xff5c8a], [-0.1, 0.0, 0xffa23d], [-0.2, 0.1, 0xffd23d], [-0.02, 0.1, 0xff5c8a]]) S.add('sph', c, [x, 0.46, z], 0.085);
    S.add('box', C.wood, [-0.52, 0.13, 0.26], [0.26, 0.26, 0.26], [0, 0.4, 0], 1.08);
    sack(0.02, 0.36, 1.1);
    bush(0.44, 0.06, 0.3);
    door = [-0.16, 0.5, 0.05];
  } else if (st === 2) { // Schuppen mit Markise
    S.add('box', C.wood, [-0.06, 0.25, -0.12], [0.8, 0.5, 0.56]);
    for (let i = 0; i < 4; i++) S.add('box', C.woodD, [-0.36 + i * 0.2, 0.25, 0.163], [0.02, 0.5, 0.02]);
    for (let i = 0; i < 5; i++) S.add('box', i % 2 ? C.cream : C.red, [-0.43 + i * 0.185, 0.57, -0.08], [0.186, 0.07, 0.8], [0.24, 0, 0]);
    S.add('box', C.ink, [-0.06, 0.17, 0.165], [0.24, 0.34, 0.02], null, 3);
    sack(0.2, 0.3);
    sack(0.36, 0.34, 0.8);
    bush(0.56, 0.02, 0.25);
    bush(-0.56, 0.3, 0.21);
    door = [-0.06, 0.25, 0.2];
    h = 0.75;
  } else { // Scheune mit Silo; Stufe 4 größer, mit Wetterfahne und Kürbissen
    const big = st >= 4;
    const w = big ? 1.1 : 0.95;
    const bh = big ? 0.66 : 0.58;
    const dp = big ? 0.74 : 0.66;
    const bx = -0.12;
    const bz = -0.14;
    S.add('box', 0xc45a48, [bx, bh / 2, bz], [w, bh, dp]);
    for (const s of [-1, 1]) S.add('box', C.cream, [bx + s * w * 0.49, bh / 2, bz + dp / 2], [0.05, bh, 0.03]);
    S.add('box', C.cream, [bx, bh - 0.03, bz + dp / 2], [w, 0.05, 0.03]);
    S.add('box', C.cream, [bx, 0.19, bz + dp / 2 + 0.005], [0.32, 0.38, 0.02]);
    span(S, 0xc45a48, [bx - 0.15, 0.02, bz + dp / 2 + 0.02], [bx + 0.15, 0.36, bz + dp / 2 + 0.02], [0.035, 0.01]);
    span(S, 0xc45a48, [bx - 0.15, 0.36, bz + dp / 2 + 0.02], [bx + 0.15, 0.02, bz + dp / 2 + 0.02], [0.035, 0.01]);
    pyr(S, big ? C.red : 0x8a4038, bx, bh, bz, w + 0.14, big ? 0.52 : 0.42, dp + 0.14);
    const sx = 0.52;
    const sh = big ? 1.15 : 0.85;
    const sr = big ? 0.24 : 0.2;
    S.add('cyl', C.cream, [sx, sh / 2, -0.24], [sr, sh, sr]);
    S.add('half', big ? C.blue : C.red, [sx, sh, -0.24], [sr * 1.04, sr * 0.8, sr * 1.04]);
    S.add('disc', big ? C.gold : C.woodD, [sx, sh * 0.5, -0.24], [sr * 1.03, 0.05, sr * 1.03]);
    bush(0.56, 0.24, 0.25);
    bush(-0.66, 0.36, 0.22);
    bush(0.14, 0.46, 0.2);
    sack(-0.3, 0.42, 0.85);
    door = [bx, 0.25, bz + dp / 2 + 0.05];
    h = bh + 0.5;
    if (big) {
      bush(-0.3, 0.56, 0.18);
      for (const [x, z, s] of [[-0.7, 0.02, 0.1], [-0.82, 0.14, 0.075], [-0.62, 0.16, 0.065]]) {
        S.add('sph', 0xff9a2a, [x, s * 0.85, z], [s, s * 0.85, s]);
        S.add('cyl', 0x3fa34d, [x, s * 1.75, z], [0.012, 0.05, 0.012]);
      }
      S.glow('octa', C.gold, 1.3, [bx, bh + 0.56, bz], [0.04, 0.06, 0.04]);
      const M = B.mov([bx, bh + 0.6, bz]); // Wetterfahne
      M.add('cyl', C.iron, [0, 0.1, 0], [0.012, 0.2, 0.012]);
      M.add('box', C.gold, [0, 0.2, 0], [0.34, 0.025, 0.025]);
      M.add('cone', C.gold, [0.2, 0.2, 0], [0.045, 0.1, 0.045], [0, 0, -Math.PI / 2]);
      M.add('box', C.gold, [-0.15, 0.2, 0], [0.07, 0.09, 0.015]);
      B.end();
      h = bh + 0.85;
    }
  }
  if (S.fein && st) futterFein(S, st, bushes);
  return { bushes, door, h };
}

function buildTraining(B, st) {
  const S = B.S;
  if (st === 0) {
    plot(S, PLOT_COLOR[1]);
    return { h: 0.4 };
  }
  const dummy = (x, y, z, helmet) => {
    const M = B.mov([x, y, z]);
    M.add('cyl', C.woodD, [0, 0.25, 0], [0.035, 0.5, 0.035]);
    M.add('sph', C.straw, [0, 0.52, 0], [0.16, 0.2, 0.13]);
    M.add('cyl', C.straw, [0, 0.6, 0], [0.04, 0.46, 0.04], [0, 0, Math.PI / 2], 0.9);
    M.add('sph', C.cream, [0, 0.82, 0], 0.115);
    M.add('disc', C.red, [0, 0.5, 0.125], [0.07, 0.012, 0.07], [Math.PI / 2, 0, 0]);
    M.add('disc', C.cream, [0, 0.5, 0.133], [0.035, 0.012, 0.035], [Math.PI / 2, 0, 0]);
    for (const s of [-1, 1]) {
      span(M, C.ink, [s * 0.065, 0.86, 0.105], [s * 0.025, 0.82, 0.11], 0.014);
      span(M, C.ink, [s * 0.065, 0.82, 0.105], [s * 0.025, 0.86, 0.11], 0.014);
      M.add('sph', C.straw, [s * 0.24, 0.6, 0], 0.05, null, 0.85);
    }
    if (helmet) {
      M.add('half', C.iron, [0, 0.85, 0], [0.125, 0.11, 0.125], null, 1.6);
      M.add('cone', C.gold, [0, 0.99, 0], [0.03, 0.08, 0.03]);
    }
    if (S.fein) puppeFein(M, helmet);
    B.end();
  };
  const target = (x, y, z, r) => {
    S.add('box', C.woodD, [x - r * 0.5, y / 2, z - 0.05], [0.04, y + r * 0.4, 0.04], [0.12, 0, 0.1]);
    S.add('box', C.woodD, [x + r * 0.5, y / 2, z - 0.05], [0.04, y + r * 0.4, 0.04], [0.12, 0, -0.1]);
    [[1, C.cream], [0.7, C.red], [0.42, C.cream], [0.18, C.red]].forEach(([f, c], i) => S.add('disc', c, [x, y, z + i * 0.008], [r * f, 0.02, r * f], [Math.PI / 2 - 0.1, 0, 0]));
  };
  const weights = (x, z) => {
    S.add('cyl', C.iron, [x, 0.07, z], [0.02, 0.26, 0.02], [0, 0, Math.PI / 2], 1.5);
    for (const s of [-1, 1]) S.add('cyl', C.iron, [x + s * 0.12, 0.07, z], [0.07, 0.05, 0.07], [0, 0, Math.PI / 2]);
  };
  const r = 0.5 + st * 0.045;
  let h = 1;
  if (st <= 2) {
    S.add('disc', C.sand, [0, 0.012, 0], [r, 0.024, r * 0.86]);
    if (st === 2) {
      target(0.36, 0.42, -0.22, 0.21);
      weights(0.24, 0.3);
      dummy(-0.14, 0, 0, false);
    } else {
      dummy(0, 0, 0, false);
    }
  } else { // Ring mit Seilen; Stufe 4 auf Podest mit Pokal und Wimpeln
    const big = st >= 4;
    const y = big ? 0.14 : 0;
    const q = big ? 0.5 : 0.46;
    if (big) {
      S.add('disc', C.stone, [0, 0.07, 0], [0.78, 0.14, 0.7]);
      S.add('disc', C.gold, [0, 0.13, 0], [0.8, 0.03, 0.72], null, 0.95);
    }
    S.add('box', C.sand, [0, y + 0.02, 0], [q * 2.1, 0.04, q * 2.1]);
    const pts = [[-q, -q], [q, -q], [q, q], [-q, q]];
    pts.forEach(([x, z], i) => {
      S.add('box', i % 2 ? C.blue : C.red, [x, y + 0.27, z], [0.07, 0.5, 0.07]);
      S.add('sph', big ? C.gold : C.cream, [x, y + 0.55, z], 0.055);
      const [nx, nz] = pts[(i + 1) % 4];
      for (const ry of [0.2, 0.4]) span(S, big ? C.red : C.cream, [x, y + ry, z], [nx, y + ry, nz], 0.02);
    });
    target(0, y + 0.72, -q - 0.16, 0.25);
    weights(q + 0.22, 0.34);
    if (big) {
      S.add('box', C.stone, [-q - 0.24, 0.12, 0.3], [0.2, 0.24, 0.2]);
      S.glow('cyl', C.gold, 1.2, [-q - 0.24, 0.34, 0.3], [0.07, 0.14, 0.07]);
      S.glow('torus', C.gold, 1.2, [-q - 0.24, 0.36, 0.3], [0.1, 0.08, 0.1]);
      for (const s of [-1, 1]) {
        S.add('cyl', C.woodD, [s * (q + 0.12), y + 0.6, -q - 0.1], [0.02, 1.2, 0.02]);
        S.add('box', PAL.pink, [s * (q + 0.12) - s * 0.11, y + 1.06, -q - 0.1], [0.2, 0.22, 0.015]);
        S.add('roof', PAL.pink, [s * (q + 0.12) - s * 0.11, y + 0.9, -q - 0.1], [0.14, 0.12, 0.012], [Math.PI, Math.PI / 4, 0]);
      }
      h = 1.4;
    }
    dummy(0, y + 0.04, 0, big);
  }
  if (S.fein) trainingFein(S, st);
  return { h };
}

function buildSchmiede(B, st) {
  const S = B.S;
  if (st === 0) {
    plot(S, PLOT_COLOR[2]);
    return { h: 0.4 };
  }
  const anvil = (x, z, gold) => {
    S.add('cyl', C.woodD, [x, 0.07, z], [0.11, 0.14, 0.11]);
    S.add('box', C.iron, [x, 0.17, z], [0.15, 0.06, 0.1], null, 1.5);
    S.add('box', C.iron, [x, 0.22, z], [0.07, 0.06, 0.07], null, 1.5);
    S.add('box', gold ? C.gold : C.iron, [x, 0.275, z], [0.25, 0.06, 0.11], null, gold ? 1 : 1.7);
    S.add('cone', C.iron, [x + 0.17, 0.275, z], [0.045, 0.13, 0.045], [0, 0, -Math.PI / 2], 1.7);
  };
  const flame = (x, y, z, s) => {
    const M = B.mov([x, y, z]);
    M.glow('cone', C.fire, 1.5, [0, 0.13 * s, 0], [0.08 * s, 0.26 * s, 0.08 * s]);
    M.glow('cone', 0xffe07a, 1.7, [0.01 * s, 0.08 * s, 0.02 * s], [0.045 * s, 0.15 * s, 0.045 * s]);
    B.end();
  };
  let smoke;
  let smoke2 = null;
  let h = 0.6;
  if (st === 1) { // Amboss und Lagerfeuer
    S.push([0.24, 0, 0.1], 1.5);
    anvil(0, 0, false);
    S.pop();
    for (let i = 0; i < 7; i++) S.add('ico', C.stoneD, [-0.26 + Math.cos(i * 0.9) * 0.22, 0.045, 0.06 + Math.sin(i * 0.9) * 0.22], 0.075, [i, i, 0], 1.2);
    S.add('box', C.woodD, [-0.26, 0.06, 0.06], [0.4, 0.07, 0.07], [0, 0.6, 0]);
    S.add('box', C.woodD, [-0.26, 0.08, 0.06], [0.4, 0.07, 0.07], [0, -0.7, 0]);
    // Werkzeugständer mit Hammer und Zange
    for (const s of [-1, 1]) S.add('box', C.woodD, [0.05 + s * 0.26, 0.26, -0.34], [0.05, 0.52, 0.05]);
    S.add('box', C.wood, [0.05, 0.48, -0.34], [0.6, 0.05, 0.05]);
    S.add('box', C.wood, [-0.06, 0.32, -0.32], [0.035, 0.3, 0.035]);
    S.add('box', C.iron, [-0.06, 0.2, -0.32], [0.15, 0.09, 0.08], null, 1.7);
    S.add('box', C.iron, [0.16, 0.33, -0.32], [0.025, 0.28, 0.025], [0, 0, 0.12], 1.7);
    S.add('box', C.iron, [0.2, 0.33, -0.32], [0.025, 0.28, 0.025], [0, 0, -0.12], 1.7);
    smoke = [-0.26, 0.6, 0.06];
    flame(-0.26, 0.07, 0.06, 1.5);
  } else if (st === 2) { // offene Esse unter einem Dach
    S.add('box', C.stone, [-0.16, 0.21, -0.14], [0.52, 0.42, 0.42]);
    S.add('box', C.stoneD, [-0.16, 0.43, -0.14], [0.56, 0.06, 0.46]);
    S.add('box', C.ink, [-0.16, 0.2, 0.073], [0.28, 0.22, 0.02], null, 2.5);
    S.add('stump', C.stone, [-0.16, 0.86, -0.14], [0.14, 0.8, 0.14], null, 0.92);
    for (const [x, z] of [[-0.52, -0.42], [0.5, -0.42], [0.5, 0.36], [-0.52, 0.36]]) S.add('box', C.woodD, [x, 0.36, z], [0.06, 0.72, 0.06]);
    pyr(S, C.wood, -0.01, 0.72, -0.03, 1.2, 0.3, 0.95);
    anvil(0.26, 0.14, false);
    smoke = [-0.16, 1.3, -0.14];
    h = 1.3;
    flame(-0.16, 0.1, 0.085, 0.6);
  } else { // Schmiedehaus; Stufe 4 mit zwei Schloten, Glutrinne und Hammer am Dach
    const big = st >= 4;
    const w = big ? 1.06 : 0.92;
    const bh = big ? 0.64 : 0.56;
    const dp = big ? 0.8 : 0.7;
    const bz = -0.12;
    const fz = bz + dp / 2;
    S.add('box', C.stone, [0, bh / 2, bz], [w, bh, dp]);
    for (let i = 0; i < 7; i++) S.add('box', C.stoneD, [-w / 2 + 0.1 + ((i * 37) % 80) / 100 * (w - 0.2), 0.08 + ((i * 53) % 45) / 100, fz + 0.004], [0.14, 0.07, 0.02]);
    pyr(S, C.slate, 0, bh, bz, w + 0.16, big ? 0.5 : 0.42, dp + 0.16, 1.3);
    const ch = big ? 1.5 : 1.25;
    S.add('box', C.stoneD, [-w * 0.33, ch / 2, bz - dp * 0.25], [0.2, ch, 0.2]);
    S.add('box', C.stone, [-w * 0.33, ch, bz - dp * 0.25], [0.26, 0.08, 0.26]);
    smoke = [-w * 0.33, ch + 0.12, bz - dp * 0.25];
    S.add('box', C.ink, [0.06, 0.19, fz + 0.006], [0.32, 0.38, 0.02], null, 2.5);
    S.glow('box', C.fire, 1.2, [0.06, 0.17, fz + 0.012], [0.25, 0.32, 0.02]);
    S.glow('box', 0xffe07a, 1.15, [-w * 0.32, 0.36, fz + 0.01], [0.13, 0.13, 0.02]);
    S.add('cyl', C.wood, [-w / 2 - 0.12, 0.12, 0.3], [0.1, 0.24, 0.1]);
    S.add('disc', 0x7fd4ff, [-w / 2 - 0.12, 0.245, 0.3], [0.085, 0.01, 0.085]);
    anvil(w / 2 + 0.08, 0.34, big);
    h = ch;
    if (big) {
      S.add('box', C.stoneD, [w * 0.33, 0.6, bz - dp * 0.25], [0.18, 1.2, 0.18]);
      S.add('box', C.stone, [w * 0.33, 1.2, bz - dp * 0.25], [0.24, 0.08, 0.24]);
      smoke2 = [w * 0.33, 1.32, bz - dp * 0.25];
      S.glow('octa', C.gold, 1.3, [0, bh + 0.55, bz], [0.045, 0.07, 0.045]);
      S.add('box', C.stoneD, [0.06, 0.03, fz + 0.26], [0.62, 0.06, 0.2]);
      S.glow('box', 0xff5a1a, 1.4, [0.06, 0.062, fz + 0.26], [0.52, 0.012, 0.1]);
      // Hammer als Zeichen über der Tür
      S.add('box', C.wood, [0.06, bh + 0.02, fz + 0.06], [0.05, 0.36, 0.04], [0, 0, 0.5]);
      S.add('box', C.gold, [-0.03, bh + 0.17, fz + 0.06], [0.2, 0.11, 0.08], [0, 0, 0.5]);
    }
    flame(0.06, 0.03, fz + 0.03, 0.7);
  }
  if (S.fein) schmiedeFein(S, st);
  return { smoke, smoke2, h };
}

function buildTurm(B, st) {
  const S = B.S;
  if (st === 0) {
    plot(S, PLOT_COLOR[3]);
    return { h: 0.4, top: null };
  }
  let top;
  const pole = (x, y, z, len) => {
    S.add('cyl', C.woodD, [x, y + len / 2, z], [0.02, len, 0.02]);
    S.add('sph', C.gold, [x, y + len, z], 0.04);
    top = [x, y + len - 0.03, z];
  };
  const ladder = (z, hgt) => {
    for (const s of [-1, 1]) S.add('box', C.woodD, [s * 0.09, hgt / 2, z + hgt * 0.07], [0.03, hgt * 1.02, 0.03], [-0.14, 0, 0]);
    for (let i = 1; i < hgt / 0.17; i++) S.add('box', C.wood, [0, i * 0.17, z + hgt * 0.14 - i * 0.17 * 0.14], [0.2, 0.025, 0.025]);
  };
  if (st === 1) { // Hochstand auf Stelzen
    for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [0.25, 0.25], [-0.25, 0.25]]) {
      S.add('box', C.woodD, [x * 1.08, 0.46, z * 1.08], [0.06, 0.94, 0.06], [z * 0.3, 0, -x * 0.3]);
      S.add('box', C.woodD, [x * 1.16, 1.08, z * 1.16], [0.045, 0.24, 0.045]);
    }
    span(S, C.wood, [-0.27, 0.45, 0.27], [0.27, 0.45, 0.27], 0.035);
    span(S, C.wood, [-0.27, 0.45, -0.27], [0.27, 0.45, -0.27], 0.035);
    S.add('box', C.wood, [0, 0.93, 0], [0.66, 0.06, 0.66]);
    const pts = [[-0.29, -0.29], [0.29, -0.29], [0.29, 0.29], [-0.29, 0.29]];
    pts.forEach(([x, z], i) => { const [nx, nz] = pts[(i + 1) % 4]; if (i !== 2) span(S, C.wood, [x, 1.17, z], [nx, 1.17, nz], 0.035); });
    ladder(0.34, 0.92);
    pole(0.29, 1.1, -0.29, 0.75);
  } else if (st === 2) { // Holzturm mit Dach
    S.add('stump', C.wood, [0, 0.65, 0], [0.37, 1.3, 0.37]);
    for (const y of [0.3, 0.75, 1.15]) S.add('disc', C.woodD, [0, y, 0], [0.37 - y * 0.108 + 0.012, 0.05, 0.37 - y * 0.108 + 0.012]);
    S.add('box', C.ink, [0, 0.16, 0.335], [0.16, 0.3, 0.03], null, 2.5);
    S.add('box', C.wood, [0, 1.33, 0], [0.8, 0.07, 0.8], null, 1.08);
    for (const [x, z] of [[-0.34, -0.34], [0.34, -0.34], [0.34, 0.34], [-0.34, 0.34]]) S.add('box', C.woodD, [x, 1.57, z], [0.05, 0.44, 0.05]);
    const pts = [[-0.34, -0.34], [0.34, -0.34], [0.34, 0.34], [-0.34, 0.34]];
    pts.forEach(([x, z], i) => { const [nx, nz] = pts[(i + 1) % 4]; span(S, C.wood, [x, 1.52, z], [nx, 1.52, nz], 0.035); });
    pyr(S, C.red, 0, 1.78, 0, 0.98, 0.4, 0.98);
    pole(0, 2.14, 0, 0.6);
  } else { // Steinturm mit Zinnen und Kegeldach; Stufe 4 höher, mit Balkon und Leuchtfeuer
    const big = st >= 4;
    const r = big ? 0.4 : 0.36;
    const bh = big ? 2.2 : 1.7;
    S.add('disc', C.stoneD, [0, 0.08, 0], [r + 0.09, 0.16, r + 0.09]);
    S.add('cyl', C.stone, [0, bh / 2, 0], [r, bh, r]);
    for (let i = 0; i < (big ? 12 : 9); i++) {
      const a = i * 2.4;
      S.add('box', C.stoneD, [Math.sin(a) * r, 0.3 + ((i * 0.37) % 1) * (bh - 0.6), Math.cos(a) * r], [0.16, 0.08, 0.04], [0, a, 0]);
    }
    S.add('box', C.ink, [0, 0.16, r - 0.005], [0.17, 0.3, 0.03], null, 2.5);
    S.add('cyl', C.ink, [0, 0.31, r - 0.005], [0.085, 0.03, 0.085], [Math.PI / 2, 0, 0], 2.5);
    for (const y of big ? [0.85, 1.9] : [0.8, 1.3]) S.glow('box', 0xffe07a, 1.2, [0, y, r + 0.002], [0.08, 0.16, 0.02]);
    if (big) {
      S.add('disc', C.stoneD, [0, 1.42, 0], [r + 0.18, 0.07, r + 0.18]);
      S.add('torus', C.wood, [0, 1.6, 0], [r + 0.16, r + 0.16, 0.5], [Math.PI / 2, 0, 0]);
      for (let i = 0; i < 8; i++) S.add('box', C.woodD, [Math.sin(i * 0.785) * (r + 0.16), 1.53, Math.cos(i * 0.785) * (r + 0.16)], [0.03, 0.16, 0.03]);
    }
    const cr = r + 0.1;
    S.add('disc', C.stone, [0, bh + 0.1, 0], [cr, 0.24, cr], null, 1.05);
    const nm = big ? 10 : 8;
    for (let i = 0; i < nm; i++) {
      const a = (i / nm) * TAU;
      S.add('box', C.stone, [Math.sin(a) * (cr - 0.04), bh + 0.29, Math.cos(a) * (cr - 0.04)], [0.13, 0.14, 0.09], [0, a, 0], 0.95);
    }
    const tr = r - 0.1;
    const th = big ? 0.42 : 0.3;
    S.add('cyl', C.stone, [0, bh + 0.22 + th / 2, 0], [tr, th, tr], null, 0.95);
    if (big) for (let i = 0; i < 6; i++) S.glow('box', 0xffe07a, 1.25, [Math.sin(i * 1.047) * tr, bh + 0.22 + th * 0.55, Math.cos(i * 1.047) * tr], [0.11, 0.2, 0.03], [0, i * 1.047, 0]);
    const rh = big ? 0.72 : 0.6;
    S.add('cone', big ? C.purple : C.blue, [0, bh + 0.22 + th + rh / 2, 0], [tr + 0.12, rh, tr + 0.12]);
    if (big) S.glow('octa', C.gold, 1.4, [0, bh + 0.22 + th + rh + 0.02, 0], [0.04, 0.07, 0.04]);
    pole(0, bh + 0.22 + th + rh - 0.06, 0, big ? 0.6 : 0.55);
  }
  if (S.fein) turmFein(S, st);
  return { h: top[1], top };
}

function buildBrut(B, st) {
  const S = B.S;
  if (st === 0) {
    plot(S, PLOT_COLOR[4]);
    return { h: 0.4 };
  }
  const egg = (T, x, y, z, s, col, spot) => {
    T.add('sph', col, [x, y + s, z], [s * 0.8, s, s * 0.8]);
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + 0.4;
      const up = 0.3 + (i % 2) * 0.6;
      T.add('sph', spot, [x + Math.sin(a) * s * 0.7 * Math.sin(up + 0.8), y + s + Math.cos(up + 0.8) * s * 0.85, z + Math.cos(a) * s * 0.7 * Math.sin(up + 0.8)], s * 0.2);
    }
  };
  const nest = (x, z, r) => {
    S.add('ring', C.straw, [x, r * 0.16, z], [r, r, r], [Math.PI / 2, 0, 0]);
    S.add('disc', C.straw, [x, 0.03, z], [r * 0.9, 0.05, r * 0.9], null, 0.8);
    for (let i = 0; i < 5; i++) S.add('box', C.straw, [x + Math.sin(i * 1.3) * r, r * 0.2, z + Math.cos(i * 1.3) * r], [0.16, 0.014, 0.014], [0.3, i, 0.4], 1.1);
  };
  const VIO = 0xd58ad6;
  let h = 0.5;
  const moveEgg = (x, y, z, s, col, spot) => {
    const M = B.mov([x, y, z]);
    egg(M, 0, 0, 0, s, col, spot);
    B.end();
  };
  if (st === 1) { // Nest mit einem Ei
    nest(0, 0, 0.42);
    S.add('sph', 0x58c466, [0.44, 0.07, -0.16], [0.14, 0.1, 0.12]);
    S.add('box', C.woodD, [-0.5, 0.2, -0.1], [0.04, 0.4, 0.04]);
    S.add('box', 0xff7ab0, [-0.5, 0.4, -0.09], [0.2, 0.14, 0.03]);
    moveEgg(0, 0.05, 0, 0.28, C.cream, 0xff7ab0);
  } else if (st === 2) { // Nest mit Windschutz, Wärmelampe, zwei Eier
    S.add('half', VIO, [0, 0, -0.2], [0.48, 0.62, 0.3]);
    for (let i = 0; i < 4; i++) S.add('sph', 0xf0b8ee, [-0.25 + i * 0.17, 0.3 + (i % 2) * 0.13, -0.2 + 0.26 - Math.abs(i - 1.5) * 0.05], [0.05, 0.05, 0.02]);
    nest(0, 0.08, 0.36);
    egg(S, 0.17, 0.03, 0.12, 0.14, 0xbfe9ff, 0x4d7fe0);
    S.add('cyl', C.woodD, [0.48, 0.28, 0.02], [0.02, 0.56, 0.02]);
    S.glow('sph', C.warm, 1.4, [0.48, 0.6, 0.02], 0.075);
    h = 0.7;
    moveEgg(-0.08, 0.04, 0.06, 0.2, C.cream, 0xff7ab0);
  } else { // Kuppelbau; Stufe 4 größer, mit Goldrippen, Kristall und Nebenkuppeln
    const big = st >= 4;
    const r = big ? 0.62 : 0.52;
    const bz = -0.12;
    S.add('cyl', C.cream, [0, 0.12, bz], [r, 0.24, r]);
    S.add('half', VIO, [0, 0.24, bz], [r, r * (big ? 1 : 0.95), r]);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 - 0.4;
      const up = 0.45 + (i % 3) * 0.3;
      S.add('sph', 0xf0b8ee, [Math.sin(a) * Math.cos(up) * r * 0.97, 0.24 + Math.sin(up) * r * 0.93, bz + Math.cos(a) * Math.cos(up) * r * 0.97], [0.07, 0.07, 0.07]);
    }
    S.add('sph', C.woodD, [0, 0.2, bz + r - 0.03], [0.2, 0.27, 0.07]);
    S.glow('sph', 0xff9a4a, 0.95, [0, 0.18, bz + r - 0.005], [0.15, 0.215, 0.05]);
    S.add('box', C.woodD, [0, 0.02, bz + r + 0.06], [0.34, 0.04, 0.14]);
    S.add('torus', big ? C.gold : C.cream, [0, 0.24, bz], [r + 0.01, r + 0.01, 0.6], [Math.PI / 2, 0, 0]);
    h = 0.24 + r + 0.1;
    if (big) {
      for (let i = 0; i < 3; i++) S.add('torus', C.gold, [0, 0.24, bz], [r + 0.012, r + 0.012, 0.5], [0, (i * Math.PI) / 3 + 0.52, 0]);
      S.glow('octa', PAL.teal, 1.5, [0, 0.24 + r + 0.16, bz], [0.085, 0.17, 0.085]);
      for (const s of [-1, 1]) {
        S.add('half', 0xb36bd0, [s * (r + 0.12), 0, bz - 0.05], [0.26, 0.3, 0.26]);
        S.glow('sph', C.warm, 1.15, [s * (r + 0.12), 0.12, bz + 0.2], [0.06, 0.07, 0.02]);
      }
      egg(S, -0.36, 0.0, bz + r + 0.2, 0.12, 0xfff0c0, C.gold);
      h += 0.3;
    } else {
      S.add('sph', C.gold, [0, 0.24 + r * 0.95 + 0.03, bz], 0.06);
    }
    nest(0.06, bz + r + 0.3, 0.25);
    egg(S, 0.4, 0.0, bz + r + 0.12, 0.13, 0xbfe9ff, 0x4d7fe0);
    moveEgg(0.06, 0.03, bz + r + 0.3, 0.16, C.cream, 0xff7ab0);
  }
  if (S.fein) brutFein(S, st);
  return { h };
}

const BUILDERS = [buildFutter, buildTraining, buildSchmiede, buildTurm, buildBrut];

/** Höchste Bauwerkstufe mit eigenem Bild (Bauwerke wachsen bis Stufe 20, siehe CFG.buildMax). */
export const BUILDING_MAX_LEVEL = 20;
const PRACHT_AB = [5, 9, 13, 17, 20]; // Prachtstufen 5–9 beginnen bei diesen Bauwerkstufen
/** Sichtbare Stufe 0–9 und Goldsterne (0–3) zur Bauwerkstufe. */
export function buildingStage(level) {
  const lv = Math.max(0, Math.min(BUILDING_MAX_LEVEL, Math.floor(level || 0)));
  if (lv <= 4) return { stage: lv, stars: 0 };
  let k = PRACHT_AB.length - 1;
  while (PRACHT_AB[k] > lv) k--;
  return { stage: 5 + k, stars: Math.min(3, lv - PRACHT_AB[k]) };
}

function buildingScale(level) {
  const { stage } = buildingStage(level);
  return 0.82 + 0.06 * Math.min(stage, 4) + 0.025 * Math.max(0, stage - 4);
}

/** Zeichnet Bauwerk idx in Stufe level (0 Bauplatz, 1–4 Ausbau, darüber Prachtstufen) in den Sammler von B. */
function drawBuilding(B, idx, level) {
  const { stage, stars } = buildingStage(level);
  const info = BUILDERS[idx](B, Math.min(4, stage));
  const S = B.S;
  const top = (info.top ? info.top[1] : info.h) || 1.2;
  if (stage >= 5) { // Goldsockel und Wimpel in der Farbe des Bauplatzes
    S.add('disc', C.gold, [0, 0.012, 0], [0.92, 0.024, 0.78], null, 0.95);
    S.add('cyl', C.woodD, [0.62, 0.4, 0.5], [0.025, 0.8, 0.025]);
    S.add('box', PLOT_COLOR[idx], [0.74, 0.7, 0.5], [0.22, 0.16, 0.02]);
  }
  if (stage >= 6) { // Laternen vorn
    for (const sx of [-1, 1]) {
      S.add('box', C.iron, [sx * 0.55, 0.25, 0.7], [0.04, 0.5, 0.04]);
      S.glow('sph', C.warm, 1.45, [sx * 0.55, 0.54, 0.7], 0.07);
    }
  }
  if (stage >= 7) S.glow('octa', PLOT_COLOR[idx], 1.45, [0, top + 0.28, 0], [0.12, 0.2, 0.12]); // Juwel über dem Dach
  if (stage >= 8) S.glow('torus', C.gold, 1.3, [0, top + 0.28, 0], [0.26, 0.26, 0.5], [Math.PI / 2, 0, 0]); // Goldring
  if (stage >= 9) { // Obelisken an den Ecken
    for (const [ox, oz] of [[-0.78, -0.6], [0.78, -0.6], [-0.78, 0.6], [0.78, 0.6]]) {
      S.add('box', C.gold, [ox, 0.3, oz], [0.1, 0.6, 0.1]);
      S.glow('octa', PLOT_COLOR[idx], 1.4, [ox, 0.68, oz], [0.06, 0.1, 0.06]);
    }
  }
  for (let i = 0; i < stars; i++) S.glow('octa', C.gold, 1.4, [(i - (stars - 1) / 2) * 0.17, 0.1, 0.84], [0.055, 0.085, 0.055]);
  if (S.fein) prachtFein(S, stage, stars, PLOT_COLOR[idx], top);
  return info;
}

// ------------------------------------------------------------------ Zwischenspeicher für Netze

const CACHE = new Map();
function acquire(key, make) {
  let e = CACHE.get(key);
  if (!e) {
    e = make();
    e.key = key;
    e.refs = 0;
    CACHE.set(key, e);
  }
  e.refs++;
  return e;
}
function release(e) {
  if (!e || --e.refs > 0) return;
  for (const g of e.geos) if (g) g.dispose();
  if (e.natur) e.natur.dispose();
  for (const t of e.extra?.liste || []) t.natur?.dispose();
  CACHE.delete(e.key);
}
/** Für Prüfungen: so viele Netz-Einträge liegen gerade im Zwischenspeicher. */
export function islandCacheSize() {
  return CACHE.size;
}

function ctxFull(S) {
  const B = {
    S, M: null, pivot: null,
    mov(p) { B.pivot = p; B.M = new Sculpt(); B.M.fein = S.fein; return B.M; },
    end() {},
  };
  return B;
}
function ctxSimple(S) {
  const B = {
    S, M: null, pivot: null,
    mov(p) { S.push(p); return S; },
    end() { S.pop(); },
  };
  return B;
}

/** So groß steht das Monster auf der Insel (große Inseln: größer, sonst geht es zwischen den Bauten unter). */
function monsterScaleOf(tier, gold) {
  return 1 + 0.12 * (tier - 1) + 0.015 * Math.min(gold, ISLAND_GOLD_MAX);
}

/** Nach dem Bauen: Pflanzen und Maße der gewölbten Form anpassen (die festen Formen hat der Sammler schon gebogen). */
function formFertig(info, L) {
  if (!info.form) return;
  for (const e of info.natur) { if (e.fest) continue; const f = woelb(info.form, e.x, e.z, L.R, L.rz); e.x *= f; e.z *= f; }
  info.radius *= 1.12;
}
/** Winkel am Rand, an denen eine Brücke (oder der Anleger) abgeht: dort steht nichts. */
const brueckenWinkel = (L, ausbau) => (hatAusbau(ausbau) ? [...inseln(L, ausbau).map((n) => n.von), ANLEGER_NEU] : []); // auch am Anleger kein Zaun
const nahe = (a, winkel, weite) => winkel.some((w) => Math.abs(Math.atan2(Math.sin(a - w), Math.cos(a - w))) < weite);

function baseEntry(tier, gold, reg, stufe = 0, pk = [0, 0, 0, 0, 0], form = 0, ausbauten = null) {
  return acquire(`g|${tier}|${gold}|${reg}|${Math.min(stufe, ISLAND_STUFE_MAX)}|${paketKey(pk)}|${form}|${ausbauKey(ausbauten)}`, () => {
    const S = new Sculpt();
    S.fein = true;
    const info = buildBase(S, tier, gold, reg, false, form, stufe, ausbauten);
    const L = layoutOf(tier, gold, 0, stufe, ausbauten);
    const rnd = rng(reg * 13 + 5);
    wachstum(S, L, stufe, regOf(reg), rnd, info);
    pakete(S, L, pk, rnd, info);
    const g = S.geos();
    formFertig(info, L);
    const boden = bodenGeo(L.R, L.rz, info.boeden, form);
    const extra = hatAusbau(ausbauten) ? schollenNetze(L, ausbauten, reg, tier, gold, stufe, form) : null;
    const teile = extra ? [...extra.liste, ...extra.bruecken] : [];
    const geos = [g.solid, g.glow, boden, ...teile.flatMap((t) => [t.solid, t.glow, t.boden])];
    return { geos, solid: g.solid, glow: g.glow, boden, natur: naturNetze(info.natur, reg, false), info, extra };
  });
}
/**
 * Neben-Schollen und Brücken als eigene Netze, damit sie schweben können. Rasen und Pflanzen der Welt wie auf der
 * Hauptscholle. Jede Brücke liegt entlang +x in ihrem eigenen Maß und wird im Spiel schräg gezogen.
 */
function schollenNetze(L, ausbau, reg, tier, gold, stufe, form) {
  const P = regOf(reg);
  const liste = inseln(L, ausbau).map((n, i) => {
    const S = new Sculpt();
    S.fein = true;
    const r = zeichneInsel(S, n, i, ausbau, P, stufe);
    const g = S.geos();
    const zufall = rng(reg * 31 + i * 7 + 3), natur = [];
    for (const w of [2.45, 3.85]) plantBig(natur, reg, n.x + Math.sin(w) * r * 0.72, n.y, n.z + Math.cos(w) * r * 0.66, 0.5 + zufall() * 0.2, zufall);
    for (const w of [-1.75, -1.05, -0.45, 0.5, 1.1, 1.8, 3.14]) {
      plantSmall(natur, reg, n.x + Math.sin(w) * r * 0.74, n.z + Math.cos(w) * r * 0.66, 0.75 + zufall() * 0.4, zufall);
    }
    for (const e of natur) e.y = e.y || n.y;
    const boden = bodenGeo(L.R, L.rz, [[n.x, n.y + 0.004, n.z, r * 0.965, r * 0.89, true]], form, true);
    return { solid: g.solid, glow: g.glow, boden, natur: naturNetze(natur, reg, false), r };
  });
  const rimForm = (l, a, f) => { const [x, z] = rim(l, a, f); const k = woelb(form, x, z, l.R, l.rz); return [x * k, z * k]; };
  const br = bruecken(L, ausbau, rimForm, liste.map((t) => t.r)).map((b) => {
    const dx = b.b[0] - b.a[0], dz = b.b[2] - b.a[2], lang = Math.hypot(dx, dz);
    const S = new Sculpt();
    S.fein = true;
    brueckeBauen(S, { a: [0, 0, 0], b: [lang, b.b[1] - b.a[1], 0] });
    // die Stege auf den Rasen, im Raum der Brücke (x = Richtung zur Neben-Scholle)
    const lok = (p) => [((p[0] - b.a[0]) * dx + (p[2] - b.a[2]) * dz) / lang, p[1] - b.a[1], ((p[2] - b.a[2]) * dx - (p[0] - b.a[0]) * dz) / lang];
    stegBauen(S, lok(b.a0), lok(b.a));
    stegBauen(S, lok(b.b), lok(b.b0));
    const g = S.geos();
    return { solid: g.solid, glow: g.glow, a: b.a, b: b.b, lang, dreh: Math.atan2(-dz, dx) };
  });
  return { liste, bruecken: br, rim: rimForm };
}

function buildingEntry(idx, level) {
  const lv = Math.max(0, Math.min(level, BUILDING_MAX_LEVEL));
  return acquire(`b|${idx}|${lv}`, () => {
    const B = ctxFull(new Sculpt());
    B.S.fein = true;
    const info = drawBuilding(B, idx, lv);
    const g = B.S.geos();
    const m = B.M ? B.M.geos() : { solid: null, glow: null };
    return { geos: [g.solid, g.glow, m.solid, m.glow], solid: g.solid, glow: g.glow, mSolid: m.solid, mGlow: m.glow, pivot: B.pivot, info };
  });
}
function simpleEntry(tier, gold, reg, levels, element, hasMonster, form = 0) {
  const lvKey = levels.map((l) => Math.min(l, BUILDING_MAX_LEVEL)).join(',');
  const summe = Math.min(ISLAND_STUFE_MAX, levels.reduce((x, y) => x + y, 0)); // über Stufe 20 je Bauwerk wächst nur noch die Insel
  return acquire(`s|${tier}|${gold}|${reg}|${lvKey}|${summe}|${element}|${hasMonster ? 1 : 0}|${form}`, () => {
    const S = new Sculpt();
    const stufe = levels.reduce((a, b) => a + b, 0);
    const info = buildBase(S, tier, gold, reg, true, form, stufe);
    const L0 = layoutOf(tier, gold, 0, stufe);
    wachstum(S, L0, levels.reduce((a, b) => a + b, 0), regOf(reg), rng(reg * 13 + 5), info);
    formFertig(info, L0);
    S.warp = null; // Bauwerke und Monster stehen als Ganzes auf ihren (schon gewölbten) Plätzen
    const L = layoutOf(tier, gold, form, stufe);
    const B = ctxSimple(S);
    let top = null;
    for (let i = 0; i < 5; i++) {
      const lv = Math.max(0, Math.min(levels[i], BUILDING_MAX_LEVEL));
      const sc = buildingScale(lv) * bauFaktor(L);
      S.push([L.plots[i][0], 0, L.plots[i][1]], sc);
      const bi = drawBuilding(B, i, lv);
      if (i === 3 && bi.top) { // Fahne als festes Tuch (Element -1: ohne Tuch, der Stadtblick hängt seine eigene Fahne an)
        const fs = 0.5 + tier * 0.1;
        if (element >= 0) S.add('box', PAL.ELEMENT[element], [bi.top[0] + fs * 0.5, bi.top[1] - fs * 0.31, bi.top[2]], [fs, fs * 0.62, 0.02]);
        top = bi.top[1] * sc;
        info.fahne = [L.plots[i][0] + bi.top[0] * sc, bi.top[1] * sc, L.plots[i][1] + bi.top[2] * sc];
      }
      S.pop();
    }
    if (hasMonster) { // Platzhalter fürs Monster: Kugel in Elementfarbe mit Augen
      const [mx, mz] = L.monster;
      S.push([mx, 0, mz], monsterScaleOf(tier, gold));
      S.add('sph', PAL.ELEMENT[element], [0, 0.42, 0], [0.44, 0.42, 0.4]);
      for (const s of [-1, 1]) {
        S.add('sph', 0xf4eee0, [s * 0.16, 0.52, 0.34], [0.1, 0.1, 0.06]);
        S.add('sph', PAL.ink, [s * 0.16, 0.51, 0.385], [0.05, 0.055, 0.03]);
      }
      S.pop();
    }
    info.top = top;
    const g = S.geos();
    return { geos: [g.solid, g.glow], solid: g.solid, glow: g.glow, natur: naturNetze(info.natur, reg, true), info };
  });
}

/** Stadtblick: halbe Breite der Scholle für diese Ausbauten und Form, ohne die Insel zu bauen. */
export function stadtInselInnen(ausbauten, form = 0) {
  const level = Math.floor(Math.max(0, Math.floor(ausbauten || 0)) / 5) + 1;
  return layoutOf(Math.min(level, 5), Math.min(ISLAND_GOLD_MAX, Math.max(0, level - 5)), Math.max(0, Math.min(ISLAND_FORMEN, Math.floor(form) || 0)), Math.max(0, Math.floor(ausbauten || 0))).R0; // altes Maß ohne die Weite großer Inseln: im Stadtblick bleibt jede Insel so groß wie bisher
}

/**
 * Stadtblick: die echte Insel eines Grundstücks als festes Netz, gebaut wie die Hintergrund-Insel ('simple'), ohne Monster,
 * ohne Fahnentuch. Aus den Ausbauten folgen Inselstufe und Bauwerke genau wie im Spiel (islandLevel/buildingLevel in rules.ts).
 * Liefert { solid, glow, natur: [{ geometry, material }], radius, inner, top, fahne: [x, y, z] | null, release() }.
 * Die Netze gehören dem Zwischenspeicher: nach Gebrauch release() rufen, nichts selbst freigeben.
 */
export function stadtInsel(ausbauten, form = 0, region = 0) {
  const a = Math.max(0, Math.floor(ausbauten || 0));
  const level = Math.floor(a / 5) + 1;
  const levels = [0, 1, 2, 3, 4].map((i) => Math.floor(a / 5) + (a % 5 > i ? 1 : 0));
  const tier = Math.min(level, 5), gold = Math.min(ISLAND_GOLD_MAX, Math.max(0, level - 5));
  const f = Math.max(0, Math.min(ISLAND_FORMEN, Math.floor(form) || 0));
  const entry = simpleEntry(tier, gold, Number.isInteger(region) && region >= 0 ? region : 0, levels, -1, false, f);
  return {
    solid: entry.solid, glow: entry.glow, natur: entry.natur ? entry.natur.group.children.map((m) => ({ geometry: m.geometry, material: m.material })) : [],
    radius: entry.info.radius, inner: layoutOf(tier, gold, f, a).R, top: entry.info.top || 1, fahne: entry.info.fahne || null,
    release() { release(entry); },
  };
}

/** Einzelnes Bauwerk für Schaukästen: { group, info, dispose() }. Netze kommen aus dem Zwischenspeicher. */
export function createBuilding(idx, level) {
  const entry = buildingEntry(idx, level);
  const g = new THREE.Group();
  g.scale.setScalar(buildingScale(level));
  const put = (geo, mat, parent) => {
    if (!geo) return;
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = mat === SOLID;
    m.receiveShadow = mat === SOLID;
    parent.add(m);
  };
  put(entry.solid, SOLID, g);
  put(entry.glow, GLOW, g);
  if (entry.pivot) {
    const mv = new THREE.Group();
    mv.position.set(entry.pivot[0], entry.pivot[1], entry.pivot[2]);
    put(entry.mSolid, SOLID, mv);
    put(entry.mGlow, GLOW, mv);
    g.add(mv);
  }
  return { group: g, info: entry.info, dispose() { release(entry); } };
}

// ------------------------------------------------------------------ geteilte Teile fürs Leben

const FLAG_TIME = { value: 0 };
let FLAG_GEO = null;
const FLAG_MATS = new Map();
function flagMat(color) {
  let m = FLAG_MATS.get(color);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ color, roughness: 0.7, side: THREE.DoubleSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.inselZeit = FLAG_TIME;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float inselZeit;')
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
  objectNormal = normalize(objectNormal + vec3(-cos(position.x * 7.0 - inselZeit * 5.0) * 0.9 * position.x, 1e-4, 0.0)); // Flacker-Fix: nie Länge 0`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  transformed.z += sin(position.x * 7.0 - inselZeit * 5.0) * 0.1 * position.x;
  transformed.y += sin(position.x * 4.0 - inselZeit * 3.6) * 0.07 * position.x - position.x * position.x * 0.06;`);
  };
  m.customProgramCacheKey = () => 'insel-fahne';
  FLAG_MATS.set(color, m);
  return m;
}
function flagGeo() {
  if (!FLAG_GEO) {
    FLAG_GEO = new THREE.PlaneGeometry(1, 0.62, 10, 3);
    FLAG_GEO.translate(0.5, -0.31, 0);
  }
  return FLAG_GEO;
}

const PART_GEO = new THREE.IcosahedronGeometry(1, 1);
const PART_MAT = new THREE.MeshStandardMaterial({ roughness: 0.75 });
const RING_GEO = new THREE.TorusGeometry(1, 0.035, 6, 48);
const SIGN_GEO = new THREE.PlaneGeometry(1, 1);

const NP = 36; //            Teilchen je Insel: 0–7 Beeren, 8–13 Rauch, Rest für Staub, Futter, Funken
const N_BERRY = 8;
const N_SMOKE = 6;
const FREE0 = N_BERRY + N_SMOKE;
const BERRY_COLS = [0xff4b7a, 0xff7a3d, 0xff4b7a, 0xb36bff, 0xff4b7a, 0xff7a3d, 0xff4b7a, 0xb36bff];
const FOOD_COLS = [0xff4b7a, 0xffa23d, 0xffd23d, 0x6be36b, 0xff7ab0];

const _m4 = new THREE.Matrix4();
const _col = new THREE.Color();
const _v3 = new THREE.Vector3();

function elastic(u, from, freq = 10, damp = 5) {
  return 1 + (from - 1) * Math.exp(-damp * u) * Math.cos(freq * u);
}

function drawSign(ctx, w, h, name, title) {
  ctx.clearRect(0, 0, w, h);
  const r = 26;
  ctx.fillStyle = '#5a3d26';
  ctx.beginPath();
  ctx.roundRect(4, 4, w - 8, h - 8, r);
  ctx.fill();
  ctx.fillStyle = '#7c5636';
  ctx.beginPath();
  ctx.roundRect(14, 14, w - 28, h - 28, r - 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,.12)';
  for (let i = 1; i < 4; i++) ctx.fillRect(18, 14 + (i * (h - 28)) / 4, w - 36, 3);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fit = (text, size, weight, maxW) => {
    ctx.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
    const tw = ctx.measureText(text).width;
    if (tw > maxW) ctx.font = `${weight} ${Math.floor((size * maxW) / tw)}px "Segoe UI", system-ui, sans-serif`;
  };
  if (title) {
    fit(title.toUpperCase(), 34, 700, w - 80);
    ctx.fillStyle = '#e2b23a';
    ctx.fillText(title.toUpperCase(), w / 2, 46);
  }
  fit(name || '', 68, 800, w - 70);
  ctx.fillStyle = '#f2e6c8';
  ctx.fillText(name || '', w / 2, title ? h * 0.62 : h / 2);
}

// ------------------------------------------------------------------ createIsland

function normView(view) {
  const level = Math.max(1, Math.floor(view.level || 1));
  const b = view.buildings || [];
  const monster = view.monster || null;
  return {
    level,
    tier: Math.min(level, 5),
    gold: Math.min(ISLAND_GOLD_MAX, Math.max(0, level - 5)),
    region: Number.isInteger(view.region) && view.region >= 0 ? view.region : 0, // Welt-Nummer; unbekannte bekommen in den Tabellen den Standard
    buildings: [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.floor(b[i] || 0))),
    name: view.name || '',
    title: view.title || islandTitle(level),
    monster,
    element: monster ? (monster.element || 0) % PAL.ELEMENT.length : 0,
    pet: view.pet || null,
    pakete: [0, 1, 2, 3, 4].map((i) => Math.max(0, Math.floor(view.pakete?.[i] || 0))),
    ausbau: hatAusbau(view.ausbau) ? view.ausbau : null,
    stufe: [0, 1, 2, 3, 4].reduce((a, i) => a + Math.max(0, Math.floor(b[i] || 0)), 0),
    form: Number.isInteger(view.form) ? Math.max(0, Math.min(ISLAND_FORMEN, view.form)) : formOf(view.playerId),
  };
}

export function createIsland(view, opts = {}) {
  const simple = opts.detail === 'simple';
  const phase = opts.phase ?? Math.random() * 6;
  const root = new THREE.Group();
  const floatG = new THREE.Group();
  root.add(floatG);

  const anchors = {
    monster: new THREE.Vector3(), pet: new THREE.Vector3(), visitor: new THREE.Vector3(), sign: new THREE.Vector3(),
    flag: new THREE.Vector3(), buildings: [0, 1, 2, 3, 4].map(() => new THREE.Vector3()),
    radius: 0, inner: 0, top: 0, bottom: 0, monsterScale: 1,
  };

  let V = null; //        aktueller Stand (normView)
  let L = null; //        Lageplan der aktuellen Stufe
  let base = null; //     { entry, solid, glow }
  const bld = [null, null, null, null, null]; // je { entry, group, moving, level }
  const pop = [-1, -1, -1, -1, -1]; //          Zeit seit dem Aufploppen, -1 = ruht
  let flag = null;
  let schilder = null; // Name und Stufe unter jedem Gebäude (scholle.js)
  let schilderKey = '';
  let laeufer = null; // kleine Monster auf den Brücken (scholle.js)
  let laeuferKey = '';
  let fall = null;
  let sign = null; //     { mesh, tex, ctx, canvas, key }
  let parts = null; //    InstancedMesh
  let ring = null;
  let monster = null;
  let monSig = '';
  let pet = null;
  let petSig = '';
  const monG = new THREE.Group();
  const petG = new THREE.Group();
  floatG.add(monG, petG);
  const minis = simple || opts.minis === false ? null : createMinis();
  if (minis) floatG.add(minis.group);

  // Zustände der Animationen (nur Zahlen, nichts wird im Betrieb neu angelegt)
  let growT = -1;
  let growFrom = 1;
  let ringT = -1;
  let bumpT = -1;
  let munchT = -1;
  let happyT = 0;
  let monMode = 0; //   0 da, 1 springt weg, 2 weg, 3 landet
  let monT = 0;
  let lastT = 0;
  // Teilchen
  const pk = new Uint8Array(NP); //       0 aus, 1 Wurf (Schwerkraft/Bremse), 2 Bogen zum Ziel, 3 Beere am Strauch, 4 Rauch
  const pa = new Float32Array(NP * 3); // Start
  const pb = new Float32Array(NP * 3); // Ziel bzw. Geschwindigkeit
  const pu = new Float32Array(NP); //     Fortschritt 0..1 (Beeren: Reife)
  const pd = new Float32Array(NP); //     Dauer in Sekunden
  const ps = new Float32Array(NP); //     Größe
  const pw = new Float32Array(NP); //     Wartezeit (Beeren: bis zum Abflug, sonst Verzögerung)
  for (let i = 0; i < N_BERRY; i++) pu[i] = 0.45 + (i % 4) * 0.18; // Beeren starten halb reif
  let nextFree = FREE0;
  let nBerry = 0;
  let smokeAt = null;
  let smokeAt2 = null;
  let feedFrom = null;

  function mesh(geo, mat, parent, cast = true) {
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = cast && !simple;
    m.receiveShadow = !simple && mat === SOLID;
    parent.add(m);
    return m;
  }

  function placeAnchors() {
    anchors.monster.set(L.monster[0], 0, L.monster[1]);
    anchors.pet.set(L.pet[0], 0, L.pet[1]);
    anchors.visitor.set(L.visitor[0], 0, L.visitor[1]);
    anchors.sign.set(L.sign[0], 0.32, L.sign[1]);
    L.plots.forEach((p, i) => anchors.buildings[i].set(p[0], L.hoch[i], p[1]));
    monG.position.copy(anchors.monster);
    petG.position.copy(anchors.pet);
  }

  // ---- Scholle
  function setBase() {
    if (base) {
      floatG.remove(base.solid);
      if (base.glow) floatG.remove(base.glow);
      for (const m of base.natur) floatG.remove(m);
      for (const g of [...base.schollen, ...base.stege]) floatG.remove(g);
      release(base.entry);
    }
    L = layoutOf(V.tier, V.gold, V.form, V.stufe, V.ausbau);
    const entry = simple
      ? simpleEntry(V.tier, V.gold, V.region, V.buildings, V.element, !!V.monster && opts.monster !== false, V.form)
      : baseEntry(V.tier, V.gold, V.region, V.stufe, V.pakete, V.form, V.ausbau);
    base = { entry, solid: mesh(entry.solid, SOLID, floatG), glow: entry.glow ? mesh(entry.glow, GLOW, floatG, false) : null, natur: [], schollen: [], stege: [] };
    for (const t of entry.extra?.liste || []) {
      const g = new THREE.Group();
      mesh(t.solid, SOLID, g);
      if (t.glow) mesh(t.glow, GLOW, g, false);
      for (const vor of t.natur?.group.children || []) {
        const m = new THREE.Mesh(vor.geometry, vor.material);
        m.castShadow = vor.castShadow;
        m.receiveShadow = true;
        m.customDepthMaterial = vor.customDepthMaterial;
        g.add(m);
      }
      const boden = new THREE.Mesh(t.boden, bodenMaterial(V.region));
      boden.position.y = 0.003;
      boden.receiveShadow = true;
      g.add(boden);
      floatG.add(g);
      base.schollen.push(g);
    }
    for (const b of entry.extra?.bruecken || []) {
      const g = new THREE.Group();
      g.position.set(...b.a);
      g.rotation.y = b.dreh;
      for (const m of [mesh(b.solid, SOLID, g), b.glow ? mesh(b.glow, GLOW, g, false) : null]) if (m) m.matrixAutoUpdate = false;
      floatG.add(g);
      base.stege.push(g);
    }
    // Pflanzen (natur.js) und Boden der Region (oberflaechen.js): eigene Netze je Insel, Geometrie aus dem Zwischenspeicher
    if (entry.natur) {
      for (const vor of entry.natur.group.children) {
        const m = new THREE.Mesh(vor.geometry, vor.material);
        m.castShadow = vor.castShadow && !simple;
        m.receiveShadow = !simple;
        m.customDepthMaterial = vor.customDepthMaterial;
        floatG.add(m);
        base.natur.push(m);
      }
    }
    if (entry.boden) {
      const m = new THREE.Mesh(entry.boden, bodenMaterial(V.region));
      m.position.y = 0.003;
      m.receiveShadow = true;
      floatG.add(m);
      base.natur.push(m);
    }
    anchors.radius = entry.info.radius;
    anchors.inner = L.R;
    anchors.bottom = entry.info.bottom;
    // Auf großen Inseln stehen Monster und Haustier größer da, sonst gehen sie zwischen den Bauten unter.
    anchors.monsterScale = monsterScaleOf(V.tier, V.gold);
    petG.scale.setScalar(1 + 0.1 * (V.tier - 1) + 0.01 * V.gold);
    placeAnchors();
    if (simple) {
      anchors.top = entry.info.top || 1;
      return;
    }
    // Wasserfall (inselfall.js): Geometrie je Stufe/Region aus dem Zwischenspeicher
    if (fall) { fall.dispose(); fall = null; }
    if (entry.info.fall) {
      fall = createInselFall(entry.info.fall);
      floatG.add(fall.group);
      fall.update(lastT);
    }
    setSign();
    for (let i = 0; i < 5; i++) placeBuilding(i);
    placeFlag();
  }

  // ---- Namensschild
  function setSign() {
    if (opts.sign === false) return;
    if (!sign) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 160;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const m = new THREE.Mesh(SIGN_GEO, new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      m.rotation.x = -0.3;
      floatG.add(m);
      sign = { mesh: m, tex, canvas, ctx: canvas.getContext('2d'), key: '' };
    }
    const w = signWidth(V.tier);
    sign.mesh.scale.set(w, (w * 160) / 512, 1);
    sign.mesh.position.set(L.sign[0], 0.32, L.sign[1] + 0.02);
    const key = V.name + '|' + V.title;
    if (key !== sign.key) {
      sign.key = key;
      drawSign(sign.ctx, 512, 160, V.name, V.title);
      sign.tex.needsUpdate = true;
    }
  }

  // ---- Bauwerke
  function placeBuilding(i) {
    const b = bld[i];
    if (!b) return;
    b.group.position.set(L.plots[i][0], L.hoch[i], L.plots[i][1]);
    b.group.scale.setScalar(buildingScale(b.level) * bauFaktor(L));
    refreshLife();
  }
  function setBuilding(i, level) {
    const old = bld[i];
    if (old) {
      floatG.remove(old.group);
      release(old.entry);
    }
    const entry = buildingEntry(i, level);
    const g = new THREE.Group();
    g.scale.setScalar(buildingScale(level));
    mesh(entry.solid, SOLID, g);
    if (entry.glow) mesh(entry.glow, GLOW, g, false);
    let moving = null;
    if (entry.pivot) {
      moving = new THREE.Group();
      moving.position.set(entry.pivot[0], entry.pivot[1], entry.pivot[2]);
      if (entry.mSolid) mesh(entry.mSolid, SOLID, moving);
      if (entry.mGlow) mesh(entry.mGlow, GLOW, moving, false);
      g.add(moving);
    }
    floatG.add(g);
    bld[i] = { entry, group: g, moving, level };
    if (L) placeBuilding(i);
    if (i === 3) placeFlag();
  }
  /** Punkt eines Bauwerks (dessen eigene Koordinaten) in Koordinaten der Insel; schreibt nach arr ab o. */
  function toIsland(i, p, arr, o) {
    const s = bld[i].group.scale.x;
    arr[o] = L.plots[i][0] + p[0] * s;
    arr[o + 1] = L.hoch[i] + p[1] * s;
    arr[o + 2] = L.plots[i][1] + p[2] * s;
  }
  /** Beeren, Rauchquelle und Futterstelle nach den aktuellen Bauwerken einrichten. */
  function refreshLife() {
    if (simple || !bld[0] || !bld[2] || !L) return;
    const bushes = bld[0].entry.info.bushes || [];
    nBerry = 0;
    for (const [x, y, z, r] of bushes) {
      for (let k = 0; k < 2 && nBerry < N_BERRY; k++) {
        const i = nBerry++;
        const a = k ? 0.75 : -0.55;
        toIsland(0, [x + Math.sin(a) * r * 0.78, y + r * (k ? 0.45 : 0.2), z + Math.cos(a) * r * 0.78], pa, i * 3);
        if (pk[i] !== 2) pk[i] = 3;
      }
    }
    for (let i = nBerry; i < N_BERRY; i++) pk[i] = 0;
    const si = bld[2].entry.info;
    smokeAt = si.smoke || null;
    smokeAt2 = si.smoke2 || null;
    feedFrom = bld[0].entry.info.door || null;
  }

  // ---- Fahne am Wachturm
  function placeFlag() {
    if (simple || !L) return;
    const b = bld[3];
    const top = b && b.entry.info.top;
    if (!top) {
      if (flag) flag.visible = false;
      anchors.flag.set(0, 0, 0);
      anchors.top = Math.max(1.2, ...bld.map((x) => (x ? x.entry.info.h * x.group.scale.x : 0)));
      return;
    }
    if (!flag) {
      flag = new THREE.Mesh(flagGeo(), flagMat(PAL.ELEMENT[V.element]));
      flag.frustumCulled = false;
      floatG.add(flag);
    }
    flag.material = flagMat(V.gold > 0 && !V.monster ? PAL.gold : PAL.ELEMENT[V.element]);
    flag.visible = true;
    const s = b.group.scale.x;
    flag.position.set(L.plots[3][0] + top[0] * s, L.hoch[3] + top[1] * s, L.plots[3][1] + top[2] * s);
    flag.scale.setScalar(0.5 + V.tier * 0.1);
    anchors.flag.copy(flag.position);
    anchors.top = flag.position.y + 0.1;
  }

  // ---- Monster und Haustier
  function setMonster() {
    if (simple || opts.monster === false) return;
    const sig = V.monster ? monsterSignature(V.monster) + '|' + (V.monster.skin ?? '') + '|' + (V.monster.weapon ?? '') + '|' + (V.monster.gearNamed ?? []).join('.') : '';
    if (sig === monSig) return;
    monSig = sig;
    if (monster) {
      monG.remove(monster.group);
      monster = null;
    }
    if (V.monster) {
      monster = createMonster(V.monster);
      if (!V.monster.egg) {
        try { spezial(monster, { phoenix: V.monster.skin === 0, saber: V.monster.weapon === 16, skin: V.monster.skin }); } catch (e) { console.warn('Spezial-Teile', e); }
      }
      monG.add(monster.group);
    }
  }
  // ---- Mini-Monster: je gebautem Bauwerk eins mit Beruf, dazu Boten (minis.js). Nur Bild.
  function setMinis() {
    if (!minis) return;
    if (!V.monster) { minis.dispose(); return; }
    const k = bauFaktor(L);
    const mx = L.monster[0], mz = L.monster[1];
    const vor = (i, d) => { // Platz vor dem Bauwerk i, auf der Seite zum Bürgermeister
      const p = L.plots[i];
      const dx = mx - p[0], dz = mz - p[1], n = Math.hypot(dx, dz) || 1;
      return [p[0] + (dx / n) * d, p[1] + (dz / n) * d, L.hoch[i], -1];
    };
    // Auf einer Neben-Scholle bleibt das Mini auf ihrem Rasen: es läuft vorn um das Bauwerk, nicht durch die Luft zum Monster.
    const drueben = (i, winkel) => [L.plots[i][0] + Math.sin(winkel) * 1.05, L.plots[i][1] + Math.cos(winkel) * 1.05, L.hoch[i], inseln(L, V.ausbau).findIndex((s) => s.bau === i)];
    const spots = miniJobs(V.buildings).map((j) => {
      if (j.job !== 'bote' && L.extra && L.hoch[j.bau]) return { job: j.job, home: drueben(j.bau, -0.7), ziel: drueben(j.bau, 0.7), look: L.plots[j.bau] };
      if (j.job !== 'bote') return { job: j.job, home: vor(j.bau, FREI * k * 0.92), look: L.plots[j.bau] };
      // Boten warten am Schild und tragen Sachen zu einem Hof
      const seite = j.k % 2 ? 1 : -1, n = Math.floor(j.k / 2);
      return { job: 'bote', home: [L.sign[0] + seite * (1.15 + n * 0.55) * k, L.sign[1] - (0.55 + n * 0.12) * k], look: [mx, mz], ziel: vor(L.extra && L.hoch[j.bau] ? 0 : j.bau, FREI * k * 1.3) }; // Boten laufen nur über die Hauptscholle
    });
    minis.set({ color: V.gold > 0 && V.monster.exclusive ? PAL.gold : PAL.ELEMENT[V.element], scale: 1.15 * k, mayor: [mx, mz], mayorR: 0.95 * anchors.monsterScale, spots });
  }
  function setPet() {
    if (simple || opts.pet === false) return;
    const p = V.pet;
    const sig = p ? `${p.kind}|${p.rarity}|${p.gold ? 1 : 0}` : '';
    if (sig === petSig) return;
    petSig = sig;
    if (pet) {
      petG.remove(pet.group);
      pet = null;
    }
    if (p) {
      pet = createPet(p.kind, p.rarity, { golden: !!p.gold });
      petG.add(pet.group);
    }
  }

  function setSchilder() {
    if (opts.schilder === false) return;
    const key = `${V.tier}|${V.gold}|${V.form}|${V.stufe}|${V.buildings.join(',')}|${ausbauKey(V.ausbau)}`;
    if (key === schilderKey) return;
    schilderKey = key;
    dropSchilder();
    const k = anchors.monsterScale; // so groß ist das Monster: dort liegt kein Schild drauf
    schilder = createSchilder(schilderListe(L, V.buildings, V.ausbau, rim, FREI * bauFaktor(L), V.ausbau?.haus ? hausHoehe(Sculpt, V.ausbau.haus) : 2), 40, V.monster ? { x: L.monster[0], z: L.monster[1], h: 1.8 * k, r: 0.7 * k } : null);
    floatG.add(schilder.group);
  }
  function dropSchilder() {
    if (!schilder) return;
    floatG.remove(schilder.group);
    schilder.dispose();
    schilder = null;
  }

  function setLaeufer() {
    const key = base?.entry.extra ? `${base.entry.key}|${V.element}` : '';
    if (key === laeuferKey) return;
    laeuferKey = key;
    dropLaeufer();
    if (!key) return;
    laeufer = createLaeufer(base.entry.extra.bruecken, Sculpt, SOLID, PAL.ELEMENT[V.element]);
    laeufer.update(0);
    floatG.add(laeufer.group);
  }
  function dropLaeufer() {
    if (!laeufer) return;
    floatG.remove(laeufer.group);
    laeufer.dispose();
    laeufer = null;
  }

  /** Neben-Schollen wiegen sich auf und ab; Gebäude, Brücken, Schilder und Läufer gehen mit. */
  const hub = [];
  function schweben(t) {
    const schollen = inseln(L, V.ausbau);
    base.schollen.forEach((g, i) => { g.position.y = hub[i] = hubVon(i, t); });
    schollen.forEach((n, i) => { if (n.bau != null && bld[n.bau]) bld[n.bau].group.position.y = n.y + hub[i]; });
    base.entry.extra.bruecken.forEach((b, i) => {
      for (const m of base.stege[i].children) {
        m.matrix.set(1, 0, 0, 0, hub[i] / b.lang, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
        m.matrixWorldNeedsUpdate = true;
      }
    });
    schilder?.hub(hub);
  }

  // ---- Stand übernehmen
  function apply(next) {
    const prev = V;
    V = next;
    if (simple) {
      const key = (v) => `${v.tier}|${v.gold}|${v.region}|${v.buildings.join(',')}|${v.element}|${v.monster ? 1 : 0}`;
      if (!prev || key(prev) !== key(V)) setBase();
      return;
    }
    for (let i = 0; i < 5; i++) if (!bld[i] || bld[i].level !== V.buildings[i]) setBuilding(i, V.buildings[i]);
    if (!prev || prev.tier !== V.tier || prev.gold !== V.gold || prev.region !== V.region || Math.min(prev.stufe, ISLAND_STUFE_MAX) !== Math.min(V.stufe, ISLAND_STUFE_MAX) || paketKey(prev.pakete) !== paketKey(V.pakete) || ausbauKey(prev.ausbau) !== ausbauKey(V.ausbau)) setBase();
    else {
      setSign();
      placeFlag();
    }
    setSchilder();
    setLaeufer();
    setMonster();
    setPet();
    setMinis();
  }
  function setView(view) {
    apply(normView(view));
  }

  // ---- Teilchen
  function ensureParts() {
    if (parts) return;
    parts = new THREE.InstancedMesh(PART_GEO, PART_MAT, NP);
    parts.frustumCulled = false;
    _m4.makeScale(0, 0, 0);
    for (let i = 0; i < NP; i++) {
      parts.setMatrixAt(i, _m4);
      parts.setColorAt(i, _col.set(i < N_BERRY ? BERRY_COLS[i] : 0xffffff));
    }
    floatG.add(parts);
  }
  function slot() {
    for (let n = 0; n < NP - FREE0; n++) {
      const i = nextFree;
      nextFree = nextFree + 1 >= NP ? FREE0 : nextFree + 1;
      if (pk[i] === 0) return i;
    }
    const i = nextFree;
    nextFree = nextFree + 1 >= NP ? FREE0 : nextFree + 1;
    return i;
  }
  /** Wurf: fliegt mit Geschwindigkeit los, wird gebremst und fällt (g) oder steigt (g < 0). */
  function toss(x, y, z, vx, vy, vz, dur, size, color, wait = 0) {
    const i = slot();
    pk[i] = 1;
    pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z;
    pb[i * 3] = vx; pb[i * 3 + 1] = vy; pb[i * 3 + 2] = vz;
    pu[i] = 0; pd[i] = dur; ps[i] = size; pw[i] = wait;
    parts.setColorAt(i, _col.set(color));
    parts.instanceColor.needsUpdate = true;
  }
  /** Bogen von (x, y, z) zum Maul des Monsters. */
  function fly(i, x, y, z, dur, size, wait) {
    pk[i] = 2;
    pa[i * 3] = x; pa[i * 3 + 1] = y; pa[i * 3 + 2] = z;
    pb[i * 3] = anchors.monster.x; pb[i * 3 + 1] = 0.55 * anchors.monsterScale; pb[i * 3 + 2] = anchors.monster.z + 0.3 * anchors.monsterScale;
    pu[i] = 0; pd[i] = dur; ps[i] = size; pw[i] = wait;
  }
  function dust(x, y, z, n, spread, color) {
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + x;
      toss(x + Math.cos(a) * spread * 0.4, y + 0.08, z + Math.sin(a) * spread * 0.4, Math.cos(a) * spread * 2.2, 0.5 + (k % 3) * 0.35, Math.sin(a) * spread * 2.2, 0.55 + (k % 4) * 0.08, 0.1 + (k % 3) * 0.035, color);
    }
  }
  const DUST = [0xe6dcc0, 0xcfe6d8, 0xc9c39a, 0x8f7a80, 0xf2f8ff, 0xfff0d0];
  /** Staubfarbe der Welt: feste aus der Tabelle, sonst optik.staub der Welt, sonst ein neutrales Grau. */
  const dustOf = (r) => DUST[r] ?? optikOf(r).staub ?? 0xd8d6e0;

  function updateParts(t, dt) {
    const hereMon = monster && monMode === 0;
    for (let i = 0; i < NP; i++) {
      const k = pk[i];
      let x = 0;
      let y = 0;
      let z = 0;
      let s = 0;
      const o = i * 3;
      if (k === 3) { // Beere reift am Strauch
        pu[i] = Math.min(1, pu[i] + dt / (5 + (i % 4) * 1.3));
        x = pa[o]; y = pa[o + 1]; z = pa[o + 2];
        s = 0.075 * pu[i] * (1 + Math.sin(t * 2 + i) * 0.04);
        if (pu[i] >= 1) {
          pw[i] += dt;
          if (pw[i] > 3 + (i % 5) * 1.7 && hereMon) fly(i, x, y, z, 0.7, 0.11, 0);
        }
      } else if (k === 4) { // Rauch steigt aus dem Schlot
        pu[i] += dt / pd[i];
        if (pu[i] >= 1) {
          pu[i] = 0;
          const src = smokeAt2 && i % 2 ? smokeAt2 : smokeAt;
          if (src && bld[2]) toIsland(2, src, pa, o);
          else pk[i] = 0;
        }
        const u = pu[i];
        x = pa[o] + Math.sin(u * 3 + i) * 0.12 + u * 0.25;
        y = pa[o + 1] + u * 1.25;
        z = pa[o + 2];
        s = (0.07 + u * 0.16) * Math.min(1, u * 6) * Math.min(1, (1 - u) / 0.35);
      } else if (k === 1) {
        if (pw[i] > 0) { pw[i] -= dt; } else {
          pu[i] += dt / pd[i];
          const u = Math.min(1, pu[i]);
          const e = 1 - (1 - u) * (1 - u); // gebremst
          const tt = u * pd[i];
          x = pa[o] + pb[o] * e * pd[i] * 0.5;
          y = pa[o + 1] + pb[o + 1] * tt - 1.6 * tt * tt * (pb[o + 1] > 1.2 ? 1 : 0.35);
          z = pa[o + 2] + pb[o + 2] * e * pd[i] * 0.5;
          s = ps[i] * Math.min(1, u * 8) * (1 - u * u);
          if (u >= 1) pk[i] = 0;
        }
      } else if (k === 2) {
        if (pw[i] > 0) { pw[i] -= dt; if (i < N_BERRY) { x = pa[o]; y = pa[o + 1]; z = pa[o + 2]; s = 0.075; } } else {
          pu[i] += dt / pd[i];
          const u = Math.min(1, pu[i]);
          x = pa[o] + (pb[o] - pa[o]) * u;
          y = pa[o + 1] + (pb[o + 1] - pa[o + 1]) * u + Math.sin(u * Math.PI) * 0.8;
          z = pa[o + 2] + (pb[o + 2] - pa[o + 2]) * u;
          s = ps[i] * (1 - Math.max(0, u - 0.85) / 0.15 * 0.6);
          if (u >= 1) {
            munchT = 0;
            if (i < N_BERRY) { // Beere wächst neu
              pk[i] = 3; pu[i] = 0; pw[i] = 0;
              refreshBerrySpot(i);
            } else pk[i] = 0;
          }
        }
      }
      _m4.makeScale(s, s, s);
      _m4.setPosition(x, y, z);
      parts.setMatrixAt(i, _m4);
    }
    parts.instanceMatrix.needsUpdate = true;
  }
  const _spot = new Float32Array(3);
  function refreshBerrySpot(i) {
    const bushes = bld[0] ? bld[0].entry.info.bushes || [] : [];
    const b = bushes[Math.floor(i / 2)];
    if (!b) { pk[i] = 0; return; }
    const k = i % 2;
    const a = k ? 0.75 : -0.55;
    toIsland(0, [b[0] + Math.sin(a) * b[3] * 0.78, b[1] + b[3] * (k ? 0.45 : 0.2), b[2] + Math.cos(a) * b[3] * 0.78], _spot, 0);
    pa[i * 3] = _spot[0]; pa[i * 3 + 1] = _spot[1]; pa[i * 3 + 2] = _spot[2];
  }

  // ---- Animationen auf Abruf
  function build(idx, level) {
    if (idx < 0 || idx > 4) return 0;
    const lv = level ?? V.buildings[idx] + 1;
    const b = V.buildings.slice();
    b[idx] = lv;
    apply({ ...V, buildings: b, stufe: b.reduce((a, n) => a + n, 0) });
    if (simple) return 0;
    pop[idx] = 0;
    const p = anchors.buildings[idx];
    dust(p.x, 0, p.z, 10, 0.55, dustOf(V.region));
    return 0.8;
  }
  function levelUp(level) {
    const lv = level ?? V.level + 1;
    const oldR = L.R;
    const tier = Math.min(lv, 5);
    apply({ ...V, level: lv, tier, gold: Math.min(ISLAND_GOLD_MAX, Math.max(0, lv - 5)), title: islandTitle(lv) });
    if (simple) return 0;
    growFrom = Math.min(0.97, (oldR / L.R) * 0.94);
    growT = 0;
    ringT = 0;
    happyT = 3;
    if (!ring) {
      ring = new THREE.Mesh(RING_GEO, new THREE.MeshBasicMaterial({ color: new THREE.Color(PAL.gold).multiplyScalar(1.7), transparent: true, depthWrite: false }));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.2;
      floatG.add(ring);
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      toss(Math.sin(a) * L.R * 0.8, 0.2, Math.cos(a) * L.rz * 0.8, Math.sin(a) * 0.6, 2.6 + (k % 3) * 0.5, Math.cos(a) * 0.6, 1.1, 0.085, PAL.gold, k * 0.03);
    }
    return 1.3;
  }
  function harvest() {
    if (simple || !monster || monMode !== 0) return 0;
    let n = 0;
    for (let i = 0; i < nBerry; i++) {
      if (pk[i] === 3 && pu[i] > 0.5) {
        fly(i, pa[i * 3], pa[i * 3 + 1], pa[i * 3 + 2], 0.65, 0.12, n * 0.09);
        n++;
      }
    }
    happyT = 2;
    return n ? 0.7 + n * 0.09 : 0;
  }
  function feed() {
    if (simple || !monster || monMode !== 0) return 0;
    for (let k = 0; k < 6; k++) {
      const i = slot();
      if (feedFrom && bld[0] && bld[0].level > 0) toIsland(0, feedFrom, _spot, 0);
      else { _spot[0] = anchors.monster.x - 1.4; _spot[1] = 0.3; _spot[2] = anchors.monster.z + 0.6; }
      fly(i, _spot[0] + (k % 3 - 1) * 0.08, _spot[1], _spot[2], 0.6, 0.13, k * 0.11);
      parts.setColorAt(i, _col.set(FOOD_COLS[k % FOOD_COLS.length]));
    }
    parts.instanceColor.needsUpdate = true;
    happyT = 3;
    return 1.3;
  }
  function leave() {
    if (simple || !monster || monMode === 1 || monMode === 2) return 0;
    monMode = 1;
    monT = 0;
    return 0.95;
  }
  function arrive() {
    if (simple || !monster || monMode === 0 || monMode === 3) return 0;
    monMode = 3;
    monT = 0;
    monG.visible = true;
    return 0.95;
  }
  function setAway(away) {
    monMode = away ? 2 : 0;
    monG.visible = !away;
    monG.position.copy(anchors.monster);
    monG.scale.setScalar(anchors.monsterScale);
  }
  function bump() {
    bumpT = 0;
    return 0.7;
  }

  // ---- jedes Bild
  function update(t, dt) {
    lastT = t;
    let y = Math.sin(t * 0.7 + phase) * 0.07;
    if (bumpT >= 0) {
      bumpT += dt;
      y -= 0.16 * Math.exp(-5 * bumpT) * Math.cos(11 * bumpT);
      if (bumpT > 1.2) bumpT = -1;
    }
    floatG.position.y = y;
    floatG.rotation.z = Math.sin(t * 0.43 + phase * 1.7) * 0.012;
    if (simple) return;

    ensureParts();
    FLAG_TIME.value = t;
    if (fall) fall.update(t);

    // Insel wächst
    if (growT >= 0) {
      growT += dt;
      const s = elastic(growT / 1.0, growFrom, 9, 4.5);
      floatG.scale.setScalar(s);
      if (growT > 1.4) { growT = -1; floatG.scale.setScalar(1); }
    }
    if (ringT >= 0) {
      ringT += dt;
      const u = ringT / 1.2;
      ring.visible = u < 1;
      const r = L.R * (0.4 + u * 1.5);
      ring.scale.set(r, r * SZ, 1 + u * 6);
      ring.material.opacity = (1 - u) * (1 - u);
      if (u >= 1) ringT = -1;
    }

    // Bauwerke: Aufploppen und das eine bewegte Teil
    for (let i = 0; i < 5; i++) {
      const b = bld[i];
      if (pop[i] >= 0) {
        pop[i] += dt;
        const u = pop[i] / 0.8;
        const base = buildingScale(b.level) * bauFaktor(L);
        const s = elastic(u, 0.4, 11, 5.5);
        b.group.scale.set(base * s, base * (s + 0.3 * Math.exp(-5 * u) * Math.sin(11 * u)), base * s);
        if (u > 1.3) { pop[i] = -1; b.group.scale.setScalar(base); }
      }
      const m = b.moving;
      if (!m) continue;
      if (i === 0) m.rotation.y = Math.sin(t * 0.6 + phase) * 1.3 + Math.sin(t * 1.7) * 0.2;
      else if (i === 1) m.rotation.z = Math.sin(t * 2.1 + phase) * 0.12 + Math.sin(t * 5.3) * 0.03;
      else if (i === 2) {
        const f = 1 + Math.sin(t * 13 + phase) * 0.16 + Math.sin(t * 7.3) * 0.12;
        m.scale.set(1 + (1 - f) * 0.4, f, 1 + (1 - f) * 0.4);
      } else if (i === 4) {
        const w = Math.max(0, Math.sin(t * 0.9 + phase));
        m.rotation.z = Math.sin(t * 9) * 0.13 * w * w;
      }
    }

    // Rauch nur, wenn die Schmiede steht
    const smoking = bld[2] && bld[2].level > 0 && smokeAt;
    for (let i = N_BERRY; i < FREE0; i++) {
      if (smoking && pk[i] === 0) {
        pk[i] = 4;
        pu[i] = 1;
        pd[i] = 2.6;
        pu[i] = ((i - N_BERRY) / N_SMOKE);
        toIsland(2, smokeAt2 && i % 2 ? smokeAt2 : smokeAt, pa, i * 3);
        parts.setColorAt(i, _col.set(V.region === 3 ? 0x6a5a66 : 0xa6a1bd));
        parts.instanceColor.needsUpdate = true;
      } else if (!smoking && pk[i] === 4) pk[i] = 0;
    }
    updateParts(t, dt);

    // Monster: Mampfen, Wegspringen, Landen
    if (monster) {
      let sy = 1;
      let py = 0;
      if (munchT >= 0) {
        munchT += dt;
        const u = munchT / 0.45;
        sy = 1 + Math.sin(u * Math.PI * 2) * 0.12 * (1 - u);
        py = Math.sin(Math.min(1, u) * Math.PI) * 0.12;
        if (u >= 1) munchT = -1;
      }
      if (monMode === 1) {
        monT += dt;
        if (monT < 0.28) {
          sy = 1 - (monT / 0.28) * 0.35;
        } else {
          const u = (monT - 0.28) / 0.62;
          if (monT - dt < 0.28) dust(anchors.monster.x, 0, anchors.monster.z, 8, 0.4, dustOf(V.region));
          sy = 1.25 - u * 0.2;
          py = u * u * 13 + u * 2;
          if (u >= 1) setAway(true);
        }
      } else if (monMode === 3) {
        monT += dt;
        const u = monT / 0.42;
        if (u < 1) {
          py = (1 - u * u) * 13;
          sy = 1.2;
        } else {
          if ((monT - dt) / 0.42 < 1) {
            dust(anchors.monster.x, 0, anchors.monster.z, 10, 0.5, dustOf(V.region));
            bumpT = 0;
          }
          sy = elastic((monT - 0.42) / 0.5, 0.6, 12, 5);
          if (monT > 1.0) { monMode = 0; sy = 1; }
        }
      }
      if (monMode !== 2) {
        const ms = anchors.monsterScale;
        monG.position.set(anchors.monster.x, py, anchors.monster.z);
        monG.scale.set(ms / Math.sqrt(sy), ms * sy, ms / Math.sqrt(sy));
        monster.update(t, dt, happyT > 0 ? STATE_HAPPY : STATE_IDLE); // freut sich mit (Ausbau, Fund)
      }
    }
    // Die Freude klingt immer ab, auch ohne Haustier (sonst bliebe das Monster nach Bau, Ernte oder Futter für den ganzen Besuch in der Freuden-Pose).
    if (happyT > 0) happyT -= dt;
    if (pet) pet.update(t, dt, happyT > 0 ? STATE_HAPPY : STATE_IDLE);
    if (minis) minis.update(t, dt, happyT > 0, hub);
    if (base?.schollen.length) schweben(t);
    if (laeufer) laeufer.update(t, hub);
  }

  function anchorWorld(name, out = new THREE.Vector3()) {
    root.updateWorldMatrix(true, true);
    return floatG.localToWorld(out.copy(anchors[name]));
  }

  /** Wo etwas steht (für die Kamera), in Weltkoordinaten: 'monster', eine Gebäude-Nummer 0–4 oder ein Name wie 'haus'. */
  function stelle(was, out = new THREE.Vector3()) {
    const a = V.ausbau;
    const scholle = (art) => L.extra && inseln(L, a).find((n) => n.art === art);
    if (typeof was === 'number') out.set(L.plots[was][0], L.hoch[was] + 0.7, L.plots[was][1]);
    else if (was === 'haus') out.set(ORTE.haus[0] * L.R, 1.2, ORTE.haus[1] * L.rz);
    else if (was === 'hafen') { const [x, z] = rim(L, 1.42, 1); out.set(x, 0.8, z); }
    else {
      const platz = a?.plaetze?.indexOf(was) ?? -1;
      const n = scholle(platz >= 0 ? `platz${platz + 1}` : was === 'stollen' ? 'mine' : was === 'scholle' ? 'brut' : was);
      if (n) out.set(n.x, n.y + 0.6, n.z);
      else out.set(L.monster[0], 0.9 * anchors.monsterScale, L.monster[1]);
    }
    root.updateWorldMatrix(true, true);
    return floatG.localToWorld(out);
  }

  function dispose() {
    if (root.parent) root.parent.remove(root);
    if (base) release(base.entry);
    if (fall) { fall.dispose(); fall = null; }
    dropSchilder();
    dropLaeufer();
    for (const b of bld) if (b) release(b.entry);
    if (sign) {
      sign.tex.dispose();
      sign.mesh.material.dispose();
    }
    if (ring) ring.material.dispose();
    if (parts) parts.dispose();
    if (pet) pet.dispose();
    if (minis) minis.dispose();
    base = null;
    bld.fill(null);
  }

  setView(view);
  update(0, 0.016);

  return {
    group: root, float: floatG, anchors, update, setView, anchorWorld, stelle, dispose,
    build, levelUp, harvest, feed, leave, arrive, setAway, bump,
    get view() { return V; },
    get monster() { return monster; },
    get pet() { return pet; },
  };
}

const STATE_IDLE = { fighting: false, mood: 'idle' };
const STATE_HAPPY = { fighting: false, mood: 'happy' };
