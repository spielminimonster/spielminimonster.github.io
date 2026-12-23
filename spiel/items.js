// Beute-Katalog: 4 Plätze (Waffe, Helm, Rüstung, Talisman) x alle Bosse (24 feste + vier je Welt aus public/welten/<id>/), je 4 Seltenheiten.
// createItem(slot, boss, rarity, fit?) liefert eine THREE.Group in fester Einheitsgröße:
//   Waffe    – Griff im Ursprung, Stiel nach +y, etwa 1 Einheit lang.
//   Helm     – sitzt auf einem Kopf mit Radius 1, Rand auf y = 0. fit.cap = Höhe der Kopfkuppe (in Radien).
//   Rüstung  – umschließt einen Rumpf mit Radius 1 unten (y = 0). fit.taper = Radius oben / unten,
//              fit.h = Höhe, fit.drop = Platz bis zum Boden (für Umhänge).
//   Talisman – Anhänger mit Durchmesser 1 um den Ursprung. Mit fit.ring (Körperradius am Hals), fit.size
//              (gewünschte Größe) und fit.out (dickste Stelle darunter, in Kettenradien) kommt eine Halskette
//              mit Radius 1 dazu, der Anhänger hängt vorn daran.
// Vorderseite ist immer +z. Das vierte Argument ist freiwillig; ohne es entsteht die Katalog-Form.
// Sparsam: je Gegenstand höchstens 3 Meshes (bunte Teile mit Eckenfarben, leuchtende Teile, Funken).
// group.userData.lift  = so viel höher (in Radien) sitzt, was auf dem Helm steht.
// group.userData.spark = Funken-Mesh legendärer Teile; wer mag, dreht es um y.

import { THREE, PAL, GEO, mat, metal, glow } from './kit.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WELTEN, optikOf, warnOnce } from './welten/zugriff.js';

const BOSSES_FEST = ['Schlundgurke', 'Der Hausmeister', 'Mega-Wollmaus', 'Graf Zahnstein', 'Montagmorgen',
  'Kuchenwespe', 'Der Fußpilz', 'Die Biotonne', 'Der Wäscheberg', 'Der Schnupfen', 'Das Eisfach', 'Das Funkloch',
  'Brennhilde', 'Zipfel-Günther', 'Zapf-Zenzi', 'Baronin von Mief', 'Die Drei-Uhr-Mücke', 'Haarald der Verstopfte',
  'Toastbert', 'Chili con Karl', 'Matsch-Manni', 'Kalt-Kalle', 'Lade-Lothar', 'Schlummer-Schorsch',
];
/** Alle Bosse in Reihenfolge ihres Index (wie BOSS_DEFS in src/config.ts): die 24 festen, danach je Welt vier. */
export const BOSSES = [...BOSSES_FEST, ...WELTEN.flatMap((w) => w.bosse.map((b) => b.name))];
export const SLOTS = ['Waffe', 'Helm', 'Rüstung', 'Talisman'];
export const RARITIES = ['gewöhnlich', 'selten', 'episch', 'legendär'];
const PREFIX_FEST = ['Schlundgurken', 'Hausmeister', 'Wollmaus', 'Zahnstein', 'Montags', 'Wespen', 'Fußpilz', 'Biotonnen', 'Wäscheberg', 'Schnupfen', 'Eisfach', 'Funkloch',
  'Brennnessel', 'Gartenzwerg', 'Zecken', 'Stinkmorchel', 'Mücken', 'Abfluss', 'Toaster', 'Chili', 'Matsch', 'Dusch', 'Ladebalken', 'Wecker'];
const PREFIX = [...PREFIX_FEST, ...WELTEN.flatMap((w) => w.bosse.map((b) => b.prefix))];
const NICK = [
  ['Gurkenkeule', 'Besenstiel', 'Staubwedel', 'Zahnbürsten-Zepter', 'Wecker-Hammer',
    'Kuchengabel', 'Fliegenpilz-Keule', 'Fischgräten-Säbel', 'Kleiderbügel', 'Fieberthermometer', 'Fischstäbchen-Schwert', 'Antennen-Stab',
    'Nesselrute', 'Zwergen-Angel', 'Riesen-Pinzette', 'Morchel-Keule', 'Fliegenklatsche', 'Pümpel',
    'Buttermesser', 'Chili-Säbel', 'Schneeschieber', 'Brause-Zepter', 'Balken-Schwert', 'Schlummer-Kissen'],
  ['Gurkenschale', 'Schirmmütze', 'Flauschmütze', 'Zahnkrone', 'Schlafmütze',
    'Fühler-Haube', 'Fliegenpilz-Hut', 'Tonnendeckel', 'Sockenmütze', 'Pudelmütze', 'Eiswürfel-Krone', 'Alu-Hut',
    'Nesselkranz', 'Zipfelmütze', 'Blinder Passagier', 'Schleimhut', 'Rüssel-Haube', 'Abfluss-Sieb',
    'Toaster-Helm', 'Flammenschopf', 'Matschhaube', 'Duschhaube', 'Lade-Stirnband', 'Glocken-Haube'],
  ['Blätterpanzer', 'Kittel mit Schlüsselbund', 'Wollpulli', 'Vampirumhang', 'Bademantel',
    'Streifenpulli', 'Lamellen-Rock', 'Tonnen-Panzer', 'Wäschekorb', 'Dicker Schal', 'Frostpanzer', 'Kabelsalat',
    'Nesselhemd', 'Zwergenjacke mit Bart', 'Vollgesogener Panzer', 'Schleimkragen', 'Stich-Trikot', 'Abflussrohr',
    'Toast-Sandwich', 'Schoten-Wams', 'Friesennerz', 'Handtuch-Wickel', 'Bitte-warten-Weste', 'Bettdecke'],
  ['Kern-Amulett', 'Schlüssel-Anhänger', 'Büroklammer-Kette', 'Monokel', 'Kaffeetasse',
    'Kuchenstück', 'Mini-Pilz', 'Apfelbutzen', 'Wäscheklammer', 'Hustenbonbon', 'Eiswürfel', 'Empfangsbalken',
    'Nesselblatt', 'Mini-Zwerg', 'Zeckenkarte', 'Miefwolke', 'Blutstropfen', 'Stöpsel an Kette',
    'Buttertoast', 'Mini-Schote', 'Gummistiefel', 'Brausekopf', 'Sanduhr', 'Mini-Wecker'],
];

// Spitznamen der Welt-Bosse: zunächst "<Präfix>-<Platz>"; optik.beute[i](kit).nick ersetzt sie unten (nach den Modellen).
const beuteSpec = (welt, i) => {
  const f = (optikOf(6 + welt).beute || [])[i];
  return typeof f === 'function' ? f : null;
};
WELTEN.forEach((w) => {
  for (let i = 0; i < 4; i++) for (let slot = 0; slot < 4; slot++) NICK[slot].push(`${w.bosse[i].prefix}-${SLOTS[slot]}`);
});

/** Alle Gegenstände (ITEMS[slot * BOSSES.length + boss]): name wie im Spiel ("Schlundgurken-Helm"), nick als sprechender Spitzname. */
export const ITEMS = [];
for (let slot = 0; slot < 4; slot++) {
  for (let boss = 0; boss < BOSSES.length; boss++) {
    ITEMS.push({ slot, boss, name: `${PREFIX[boss]}-${SLOTS[slot]}`, nick: NICK[slot][boss] });
  }
}

// --- Farben ---
const GURKE = 0x62b446, GURKE_D = 0x2f7a2c, GURKE_PALE = 0xcfe6a0, SEED = 0xeeeab4;
const WOOD = 0xb07c42, STRAW = 0xe3ba50, STRAW_D = 0xa97a26;
const FLUFF = 0xa99fc0, FLUFF_L = 0xd9d2e8, PINK = 0xff8fbc;
const TOOTH = 0xefe9dc, ZRED = 0xb5122f, CAPE = 0x241a3a, MINT = 0x6fdccf;
const NIGHT = 0x4b5bc0, CREAM = 0xe6dfd0, CLOCK = 0xe04a4e, PLUM = 0x5a4a6a;
const COAT = 0x6f97cc, COAT_L = 0xa4c4ea, COAT_D = 0x456a9c;
const WOOL = 0xe0c9a0, WOOL_D = 0xbf9a66;
const ROBE = 0x6cc6dc, ROBE_L = 0xc4ecf2;
const CHAIN = 0x9aa3b5, CLIP = 0xbcc4d0, GLASS = 0xa8d8f4, COFFEE = 0x4a2a18, YEL = 0xf0c030;
const INK = PAL.ink;
const SILVER = 0xc9d0da, PFLAUME = 0x7a3b8f, TEIG = 0xe2b46a, WESPE = 0xf5c02c;
const PILZ = 0xe2372b, STIEL = 0xf3e6c8, LAMELLE = 0xd9c49a;
const TONNE = 0x8a5a36, TONNE_D = 0x6b4226, TONNE_L = 0xc8743a, BANANE = 0xf2d23c, GRAETE = 0xeee6d2, APFEL = 0xd9382e;
const SOCKE = 0xe8503a, KORB = 0xd9a760, KORB_D = 0xa87838;
const MUETZE = 0x3f6fd1, SCHAL = 0xf2b632, PYJAMA = 0xa9cdee, FIEBER = 0xe6392f, GLASW = 0xeef3f6, BONBON = 0x56c9a4;
const EIS = 0x9fd8f2, EIS_L = 0xe4f6fd, EMAILLE = 0xf0e6d0, PANADE = 0xe0a040, PANADE_D = 0xb87420;
const ALU = 0xc4ccd6, ALU_D = 0x98a2b0, FUNK_D = 0x3a3350, FUNK_L = 0x8f86ad;
const NESSEL = 0x4f9e3a, NESSEL_D = 0x2c6b2a, NESSEL_L = 0x86c95a, QUADDEL = 0xf08a8a;
const ZWERG_R = 0xd8322c, ZWERG_B = 0x3f7fc4, BART = 0xf4f1ea, HAUT = 0xf0b890;
const ZECKE = 0x8a7a6a, ZECKE_D = 0x4e3a30, ZECKE_L = 0xb9ab98, KARTE = 0x3fb0e0;
const MORCHEL = 0x6b6a2c, MORCHEL_D = 0x44461c, SCHLEIM = 0x9aa83a, MIEF = 0xb5c46a;
const MUECKE = 0x6a5a4a, FLUEGEL = 0xd8e8f0, BLUT = 0xd0202c;
const CHROM = 0xd4dae2, CHROM_D = 0x8d97a6, GUMMI = 0xc8452e, GUMMI_D = 0x8f2c1c, HAAR = 0x4a3526, ROHR = 0x9aa3b0;
const TOAST = 0xe8c078, KRUSTE = 0xa8682c, BUTTER = 0xf7dc6a;
const CHILI = 0xe02a1e, CHILI_L = 0xff8a7a, CHILI_G = 0x3f9a34, FLAMME = 0xff9a2a, FLAMME_L = 0xffd84a;
const MATSCH = 0x9aa2ac, MATSCH_D = 0x6c7480, MATSCH_L = 0xcdd4dc, PFUETZE = 0x6d8fae, STIEFEL = 0xf2c81e, STIEFEL_D = 0xc79a10;
const WASSER = 0x5cb8ee, WASSER_L = 0xb4e0fa, HAUBE = 0xf07ab0, HAUBE_L = 0xf9b4d2, ENTE = 0xffd428, SCHNABEL = 0xff8a1e;
const SEIFE = 0xf4b8d0, TUCH = 0xf4f6f8, TUCH_D = 0xd4dbe4;
const BALKEN = 0x3d8bff, BALKEN_G = 0x4fd070, BALKEN_BG = 0x2a3046, FENSTER = 0xe8ecf4, SAND = 0xe8c060;
const DECKE = 0x7fa8e0, DECKE_D = 0x5a82c0, KISSEN = 0xf6f2ea, GLOCKE = 0xe8c040;

const HP = Math.PI / 2;
const FLAT = [HP, 0, 0]; // legt Ringe und Scheiben waagerecht bzw. dreht Zylinder nach vorn

// --- Zusatzformen ---
const RING = new THREE.TorusGeometry(1, 0.05, 8, 32);
/** Wulst für Bündchen, Kragen und Gürtel der Rüstungen (schlanker als GEO.torus). */
const HEM = new THREE.TorusGeometry(1, 0.065, 8, 32);
/** Offenes, konisches Rohr: unten Radius rb auf Höhe y0, oben rt; th0/thLen schneiden einen Bogen aus (0 = vorn). */
function tube(rt, rb, h, y0 = 0, th0 = 0, thLen = Math.PI * 2) {
  return new THREE.CylinderGeometry(rt, rb, h, 24, 5, true, th0, thLen).translate(0, y0 + h / 2, 0);
}

// Ein Teil: [Form, Farbe (null = Seltenheitsfarbe), Ort, Größe, Drehung, Art]
// Art: 'm' immer; 't' Zierde in Seltenheitsfarbe (ab episch leuchtend); 'g' nur ab episch, leuchtet;
//      'x' nur legendär, leuchtet (zweite Zierstufe).
const p = (geo, color, pos = [0, 0, 0], scale = 1, rot = [0, 0, 0], tag = 'm') => [geo, color, pos, scale, rot, tag];
const around = (n, fn, start = 0) => Array.from({ length: n }, (_, i) => fn(start + (i * Math.PI * 2) / n, i));

// ---------------------------------------------------------------------------------------------
// Waffen
// ---------------------------------------------------------------------------------------------
const WEAPONS = [
  // Gurkenkeule
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.16, 0], [0.045, 0.32, 0.045]),
      p(GEO.sph, GURKE, [0, 0.64, 0], [0.17, 0.36, 0.17]),
      ...around(5, (a, i) => p(GEO.sph, GURKE_D, [Math.sin(a) * 0.15, 0.46 + i * 0.085, Math.cos(a) * 0.15], 0.042), 0.4),
      p(GEO.cyl, null, [0, 0.31, 0], [0.075, 0.05, 0.075], [0, 0, 0], 't'),
      ...around(3, (a, i) => p(GEO.sph, null, [Math.sin(a) * 0.16, 0.56 + i * 0.12, Math.cos(a) * 0.16], 0.04, [0, 0, 0], 'g'), 1.3),
      p(GEO.octa, null, [0, 1.07, 0], [0.06, 0.09, 0.06], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.7, 0], r: 0.34 },
  }),
  // Besenstiel
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.36, 0], [0.035, 0.72, 0.035]),
      p(GEO.cone, STRAW, [0, 0.86, 0], [0.22, 0.34, 0.1], [Math.PI, 0, 0]),
      p(GEO.box, STRAW_D, [0, 0.93, 0], [0.3, 0.025, 0.13]),
      p(GEO.box, null, [0, 0.74, 0], [0.13, 0.07, 0.12], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 0.74, 0.07], 0.035, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.1, 0], [0.055, 0.08, 0.055], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.9, 0], r: 0.34 },
  }),
  // Staubwedel
  () => ({
    parts: [
      p(GEO.cyl, PLUM, [0, 0.2, 0], [0.035, 0.4, 0.035]),
      p(GEO.sph, FLUFF, [0, 0.58, 0], [0.17, 0.16, 0.15]),
      p(GEO.sph, FLUFF_L, [0.05, 0.75, 0], [0.2, 0.17, 0.16]),
      p(GEO.sph, FLUFF, [-0.05, 0.9, 0], [0.16, 0.15, 0.13]),
      p(GEO.sph, FLUFF_L, [0.01, 1.02, 0], [0.09, 0.1, 0.09]),
      p(GEO.cyl, null, [0, 0.42, 0], [0.07, 0.05, 0.07], [0, 0, 0], 't'),
      p(GEO.sph, null, [0.12, 0.7, 0.13], 0.035, [0, 0, 0], 'g'),
      p(GEO.sph, null, [-0.1, 0.88, 0.11], 0.035, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.16, 0], [0.05, 0.075, 0.05], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.78, 0], r: 0.36 },
  }),
  // Zahnbürsten-Zepter
  () => ({
    parts: [
      p(GEO.box, TOOTH, [0, 0.36, 0], [0.07, 0.72, 0.05]),
      p(GEO.box, ZRED, [0, 0.2, 0], [0.08, 0.22, 0.06]),
      p(GEO.box, TOOTH, [0, 0.86, 0], [0.14, 0.3, 0.05]),
      p(GEO.box, MINT, [0, 0.87, 0.065], [0.12, 0.25, 0.09]),
      p(GEO.cyl, null, [0, 0.69, 0], [0.065, 0.045, 0.055], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 0, 0], 0.055, [0, 0, 0], 't'),
      p(GEO.octa, null, [0, 1.08, 0], [0.055, 0.08, 0.055], [0, 0, 0], 'g'),
      p(GEO.sph, null, [0, 0.9, 0.12], [0.06, 0.12, 0.04], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.88, 0], r: 0.3 },
  }),
  // Wecker-Hammer
  () => ({
    parts: [
      p(GEO.cyl, PLUM, [0, 0.33, 0], [0.04, 0.66, 0.04]),
      p(GEO.cyl, CLOCK, [0, 0.78, 0], [0.22, 0.17, 0.22], FLAT),
      p(GEO.cyl, CREAM, [0, 0.78, 0.09], [0.17, 0.02, 0.17], FLAT),
      p(GEO.box, INK, [0.03, 0.82, 0.105], [0.022, 0.11, 0.012], [0, 0, -0.5]),
      p(GEO.box, INK, [-0.035, 0.78, 0.105], [0.08, 0.022, 0.012]),
      p(GEO.half, null, [0.13, 0.96, 0], [0.085, 0.075, 0.085], [0, 0, -0.5], 't'),
      p(GEO.half, null, [-0.13, 0.96, 0], [0.085, 0.075, 0.085], [0, 0, 0.5], 't'),
      p(GEO.sph, INK, [0, 1.01, 0], 0.03),
      p(GEO.sph, null, [0, 0.78, 0.11], 0.03, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.12, 0], [0.05, 0.07, 0.05], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.8, 0], r: 0.38 },
  }),
  // Kuchengabel mit aufgespießter Pflaume
  () => ({
    parts: [
      p(GEO.cyl, SILVER, [0, 0.35, 0], [0.03, 0.7, 0.03]),
      p(GEO.box, SILVER, [0, 0.72, 0], [0.22, 0.045, 0.04]),
      ...[-0.09, 0, 0.09].map((x) => p(GEO.box, SILVER, [x, 0.86, 0], [0.032, 0.28, 0.032])),
      p(GEO.sph, PFLAUME, [0, 0.98, 0], [0.085, 0.1, 0.085]),
      p(GEO.cyl, null, [0, 0.14, 0], [0.05, 0.24, 0.05], [0, 0, 0], 't'),
      ...[-0.09, 0.09].map((x) => p(GEO.sph, null, [x, 1.01, 0], 0.035, [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.16, 0], [0.05, 0.075, 0.05], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.85, 0], r: 0.3 },
  }),
  // Fliegenpilz-Keule
  () => ({
    parts: [
      p(GEO.cyl, STIEL, [0, 0.34, 0], [0.06, 0.68, 0.06]),
      p(GEO.half, PILZ, [0, 0.66, 0], [0.27, 0.26, 0.27]),
      p(GEO.cyl, STIEL, [0, 0.655, 0], [0.25, 0.02, 0.25]),
      ...around(5, (a, i) => p(GEO.sph, STIEL, [Math.sin(a) * 0.2, 0.75 + (i % 2) * 0.07, Math.cos(a) * 0.2], [0.05, 0.04, 0.05]), 0.3),
      p(GEO.torus, null, [0, 0.52, 0], [0.085, 0.085, 1.2], FLAT, 't'),
      p(GEO.sph, null, [0, 0.92, 0], [0.07, 0.04, 0.07], [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.08, 0], [0.05, 0.075, 0.05], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.75, 0], r: 0.36 },
  }),
  // Fischgräten-Säbel
  () => ({
    parts: [
      p(GEO.box, GRAETE, [0, 0.52, 0], [0.04, 0.8, 0.035]),
      ...[0.36, 0.5, 0.64, 0.78].map((y, i) => p(GEO.box, GRAETE, [0, y, 0], [0.34 - i * 0.05, 0.03, 0.03], [0, 0, 0.12])),
      p(GEO.sph, GRAETE, [0, 0.98, 0], [0.11, 0.13, 0.05]),
      p(GEO.sph, INK, [0.03, 1.0, 0.045], 0.025),
      p(GEO.octa, GRAETE, [0, 0.02, 0], [0.13, 0.1, 0.03]),
      p(GEO.cyl, null, [0, 0.18, 0], [0.05, 0.16, 0.05], [0, 0, 0], 't'),
      p(GEO.sph, null, [0.03, 1.0, 0.055], 0.03, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.17, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.65, 0], r: 0.3 },
  }),
  // Kleiderbügel, eine Socke hängt noch dran
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.3, 0], [0.032, 0.6, 0.032]),
      p(GEO.box, WOOD, [0, 0.62, 0], [0.56, 0.045, 0.045]),
      ...[-1, 1].map((s) => p(GEO.box, WOOD, [s * 0.14, 0.73, 0], [0.34, 0.04, 0.04], [0, 0, -s * 0.72])),
      p(GEO.sph, SOCKE, [0.2, 0.5, 0.02], [0.06, 0.13, 0.05]),
      p(GEO.sph, SOCKE, [0.24, 0.39, 0.02], [0.09, 0.05, 0.05]),
      p(GEO.box, CREAM, [0.2, 0.6, 0.02], [0.13, 0.04, 0.11]),
      p(GEO.torus, null, [0, 0.93, 0], [0.075, 0.075, 0.7], [0, 0, 0], 't'),
      ...[-1, 1].map((s) => p(GEO.sph, null, [s * 0.29, 0.62, 0], 0.04, [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.1, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.7, 0], r: 0.36 },
  }),
  // Fieberthermometer
  () => ({
    parts: [
      p(GEO.cyl, GLASW, [0, 0.52, 0], [0.055, 0.86, 0.055]),
      p(GEO.sph, FIEBER, [0, 1.0, 0], 0.095),
      p(GEO.cyl, FIEBER, [0, 0.66, 0.035], [0.022, 0.6, 0.022]),
      ...[0.4, 0.52, 0.64, 0.76].map((y) => p(GEO.box, INK, [-0.03, y, 0.05], [0.04, 0.012, 0.012])),
      p(GEO.cyl, null, [0, 0.12, 0], [0.068, 0.24, 0.068], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 1.0, 0.07], 0.045, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.18, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.8, 0], r: 0.28 },
  }),
  // Fischstäbchen-Schwert, noch gefroren
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.15, 0], [0.04, 0.3, 0.04]),
      p(GEO.box, PANADE, [0, 0.66, 0], [0.17, 0.64, 0.075]),
      p(GEO.sph, PANADE_D, [0.03, 0.5, 0.04], [0.04, 0.05, 0.02]),
      p(GEO.sph, PANADE_D, [-0.04, 0.78, 0.04], [0.035, 0.05, 0.02]),
      p(GEO.sph, EIS_L, [0, 0.95, 0], [0.12, 0.08, 0.08]),
      p(GEO.cone, EIS, [0.04, 0.86, 0.01], [0.03, 0.14, 0.03], [Math.PI, 0, 0]),
      p(GEO.box, null, [0, 0.32, 0], [0.32, 0.05, 0.1], [0, 0, 0], 't'),
      p(GEO.octa, null, [0, 0.64, 0.05], [0.05, 0.08, 0.02], [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.12, 0], [0.05, 0.075, 0.05], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.7, 0], r: 0.3 },
  }),
  // Antennen-Stab
  () => ({
    parts: [
      p(GEO.cyl, FUNK_D, [0, 0.45, 0], [0.03, 0.9, 0.03]),
      ...[0.58, 0.72, 0.84].map((y, i) => p(GEO.box, FUNK_D, [0, y, 0], [0.36 - i * 0.1, 0.03, 0.03])),
      p(GEO.sph, FIEBER, [0, 0.95, 0], 0.055),
      p(GEO.cyl, null, [0, 0.14, 0], [0.05, 0.24, 0.05], [0, 0, 0], 't'),
      p(GEO.torus, null, [0, 0.95, 0], [0.15, 0.15, 0.45], [0, 0, 0], 'g'),
      p(GEO.torus, null, [0, 0.95, 0], [0.24, 0.24, 0.4], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.8, 0], r: 0.34 },
  }),
  // Nesselrute: gezackte Blätter paarweise am Stiel, überall Brennhaare
  () => ({
    parts: [
      p(GEO.cyl, NESSEL_D, [0, 0.5, 0], [0.03, 1.0, 0.03]),
      ...[0.44, 0.62, 0.8].flatMap((y, i) => [-1, 1].flatMap((s) => [
        p(GEO.octa, i % 2 ? NESSEL_L : NESSEL, [s * 0.16, y + 0.03, 0], [0.17 - i * 0.025, 0.075, 0.025], [0, 0, s * 0.4]),
        p(GEO.octa, NESSEL_D, [s * 0.11, y + 0.08, 0], [0.04, 0.05, 0.02], [0, 0, s * 0.4]),
        p(GEO.octa, NESSEL_D, [s * 0.21, y + 0.105, 0], [0.035, 0.045, 0.02], [0, 0, s * 0.4]),
        p(GEO.octa, NESSEL_D, [s * 0.15, y - 0.035, 0], [0.04, 0.05, 0.02], [0, 0, s * 0.4]),
      ])),
      ...around(7, (a, i) => p(GEO.cone, CREAM, [Math.sin(a) * 0.055, 0.3 + i * 0.095, Math.cos(a) * 0.055], [0.011, 0.07, 0.011], [HP, 0, -a]), 0.5),
      p(GEO.sph, NESSEL_L, [0, 1.01, 0], [0.06, 0.08, 0.06]),
      p(GEO.sph, NESSEL_L, [0.05, 0.95, 0.02], 0.04),
      p(GEO.sph, NESSEL_L, [-0.05, 0.96, -0.02], 0.04),
      p(GEO.cyl, null, [0, 0.14, 0], [0.05, 0.24, 0.05], [0, 0, 0], 't'),
      ...[[0.3, 0.72], [-0.28, 0.9]].map(([x, y]) => p(GEO.sph, null, [x, y, 0.02], 0.035, [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.16, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.72, 0], r: 0.34 },
  }),
  // Zwergen-Angel: rot-weißer Schwimmer, am Haken zappelt ein Fischlein
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.46, 0], [0.03, 0.92, 0.03]),
      p(GEO.cyl, WOOD, [0.11, 1.0, 0], [0.022, 0.3, 0.022], [0, 0, -0.9]),
      p(GEO.cyl, CREAM, [0.23, 0.9, 0], [0.008, 0.38, 0.008]),
      p(GEO.sph, ZWERG_R, [0.23, 0.74, 0], [0.06, 0.07, 0.06]),
      p(GEO.half, BART, [0.23, 0.74, 0], [0.062, 0.072, 0.062], [Math.PI, 0, 0]),
      p(GEO.cyl, CREAM, [0.23, 0.63, 0], [0.008, 0.12, 0.008]),
      p(GEO.sph, 0x6fb6d8, [0.23, 0.5, 0], [0.055, 0.1, 0.035]),
      p(GEO.cone, 0x6fb6d8, [0.23, 0.385, 0], [0.06, 0.08, 0.02]),
      p(GEO.sph, INK, [0.25, 0.54, 0.03], 0.014),
      p(GEO.cyl, ZWERG_B, [0, 0.33, 0.05], [0.075, 0.05, 0.075], FLAT),
      p(GEO.cyl, INK, [0.05, 0.33, 0.09], [0.012, 0.06, 0.012], FLAT),
      p(GEO.cyl, null, [0, 0.13, 0], [0.048, 0.22, 0.048], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 0.33, 0.085], 0.03, [0, 0, 0], 't'),
      p(GEO.sph, null, [0.23, 0.6, 0.02], 0.03, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0.23, 1.22, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0.08, 0.75, 0], r: 0.36 },
  }),
  // Riesen-Pinzette: die Zecke klemmt schon zwischen den Spitzen
  () => ({
    parts: [
      ...[-1, 1].map((s) => p(GEO.box, SILVER, [s * 0.055, 0.45, 0], [0.04, 0.9, 0.075], [0, 0, -s * 0.07])),
      p(GEO.sph, ZECKE, [0, 0.99, 0], [0.13, 0.15, 0.1]),
      p(GEO.sph, ZECKE_L, [-0.03, 1.04, 0.06], [0.05, 0.06, 0.04]),
      p(GEO.sph, ZECKE_D, [0, 0.85, 0.02], [0.06, 0.05, 0.05]),
      ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => p(GEO.box, ZECKE_D, [s * 0.15, 0.9 + i * 0.055, 0.03], [0.1, 0.016, 0.016], [0, 0, s * (0.5 - i * 0.3)]))),
      p(GEO.box, null, [0, 0.1, 0], [0.1, 0.2, 0.085], [0, 0, 0], 't'),
      ...[0.3, 0.38, 0.46].map((y) => p(GEO.box, null, [0, y, 0.035], [0.15, 0.02, 0.02], [0, 0, 0], 't')),
      p(GEO.sph, null, [0.04, 1.0, 0.09], 0.035, [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.2, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.85, 0], r: 0.3 },
  }),
  // Morchel-Keule: weißer Stiel, schleimiger Hut, zwei Fliegen sind schon da
  () => ({
    parts: [
      p(GEO.cyl, STIEL, [0, 0.36, 0], [0.06, 0.72, 0.06]),
      ...[0.3, 0.45, 0.58].map((y, i) => p(GEO.sph, LAMELLE, [Math.sin(i * 2.2) * 0.055, y, Math.cos(i * 2.2) * 0.055], [0.018, 0.03, 0.018])),
      p(GEO.sph, MORCHEL, [0, 0.84, 0], [0.15, 0.25, 0.15]),
      ...around(6, (a, i) => p(GEO.sph, MORCHEL_D, [Math.sin(a) * 0.135, 0.76 + (i % 3) * 0.085, Math.cos(a) * 0.135], [0.035, 0.045, 0.035]), 0.2),
      p(GEO.cyl, STIEL, [0, 1.08, 0], [0.045, 0.035, 0.045]),
      ...around(4, (a, i) => p(GEO.sph, SCHLEIM, [Math.sin(a) * 0.13, 0.64 - (i % 2) * 0.04, Math.cos(a) * 0.13], [0.03, 0.07 + (i % 2) * 0.03, 0.03]), 0.7),
      ...[[0.25, 0.98, 0.04], [-0.22, 0.72, 0.08]].flatMap(([x, y, z]) => [
        p(GEO.sph, INK, [x, y, z], [0.035, 0.028, 0.028]),
        p(GEO.sph, FLUEGEL, [x - 0.01, y + 0.03, z - 0.02], [0.04, 0.008, 0.025], [0, 0, 0.5]),
        p(GEO.sph, FLUEGEL, [x + 0.02, y + 0.03, z + 0.02], [0.04, 0.008, 0.025], [0, 0, -0.5]),
      ]),
      p(GEO.torus, null, [0, 0.5, 0], [0.085, 0.085, 1.2], FLAT, 't'),
      p(GEO.sph, null, [0.17, 1.1, 0], [0.06, 0.045, 0.045], [0, 0, 0], 'g'),
      p(GEO.sph, null, [-0.14, 1.16, 0], [0.045, 0.035, 0.035], [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.2, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.8, 0], r: 0.34 },
  }),
  // Fliegenklatsche: Treffer, die Mücke klebt noch dran
  () => ({
    parts: [
      p(GEO.cyl, WASSER, [0, 0.36, 0], [0.024, 0.72, 0.024]),
      ...[-0.18, 0.18].map((x) => p(GEO.box, WASSER, [x, 0.9, 0], [0.03, 0.42, 0.03])),
      ...[0.7, 1.1].map((y) => p(GEO.box, WASSER, [0, y, 0], [0.39, 0.03, 0.03])),
      ...[-0.09, 0, 0.09].map((x) => p(GEO.box, WASSER_L, [x, 0.9, 0], [0.016, 0.38, 0.018])),
      ...[0.8, 0.9, 1.0].map((y) => p(GEO.box, WASSER_L, [0, y, 0], [0.34, 0.016, 0.018])),
      p(GEO.sph, BLUT, [0.04, 0.93, 0.015], [0.075, 0.065, 0.012]),
      p(GEO.sph, MUECKE, [0.04, 0.93, 0.025], [0.022, 0.06, 0.016], [0, 0, 0.4]),
      ...[-1, 1].map((s) => p(GEO.sph, FLUEGEL, [0.04 + s * 0.05, 0.96, 0.025], [0.05, 0.016, 0.006], [0, 0, s * 0.5])),
      ...[-1, 1].flatMap((s) => [0, 1].map((i) => p(GEO.box, INK, [0.04 + s * 0.045, 0.9 - i * 0.03, 0.025], [0.06, 0.007, 0.007], [0, 0, -s * (0.3 + i * 0.4)]))),
      p(GEO.cyl, null, [0, 0.14, 0], [0.042, 0.26, 0.042], [0, 0, 0], 't'),
      ...[[-0.18, 1.1], [0.18, 1.1]].map(([x, y]) => p(GEO.sph, null, [x, y, 0], 0.035, [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.21, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.85, 0], r: 0.34 },
  }),
  // Pümpel: roter Gumminapf, das Haarknäuel hängt noch dran
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.39, 0], [0.035, 0.78, 0.035]),
      p(GEO.half, GUMMI, [0, 1.0, 0], [0.23, 0.25, 0.23], [Math.PI, 0, 0]),
      p(GEO.torus, GUMMI_D, [0, 1.0, 0], [0.22, 0.22, 0.9], FLAT),
      p(GEO.cyl, GUMMI_D, [0, 0.76, 0], [0.06, 0.07, 0.06]),
      p(GEO.sph, HAAR, [0.1, 1.05, 0.06], [0.085, 0.06, 0.07]),
      p(GEO.torus, HAAR, [0.13, 1.1, 0.06], [0.05, 0.05, 0.6], [0.4, 0.5, 0]),
      p(GEO.torus, HAAR, [0.05, 1.09, 0.08], [0.04, 0.04, 0.6], [0.2, -0.6, 0.3]),
      p(GEO.cyl, null, [0, 0.13, 0], [0.05, 0.22, 0.05], [0, 0, 0], 't'),
      p(GEO.torus, null, [0, 0.7, 0], [0.06, 0.06, 0.9], FLAT, 't'),
      ...[[-0.14, 0.86], [0.16, 0.8]].map(([x, y]) => p(GEO.sph, null, [x, y, 0.1], [0.028, 0.045, 0.028], [0, 0, 0], 'g')),
      p(GEO.octa, null, [-0.04, 1.17, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.85, 0], r: 0.36 },
  }),
  // Buttermesser: aufgespießte Toastscheibe als Parierstange, vorn ein Klecks Butter
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.14, 0], [0.04, 0.28, 0.04]),
      p(GEO.box, KRUSTE, [0, 0.4, 0], [0.32, 0.26, 0.05]),
      ...[-1, 1].map((s) => p(GEO.sph, KRUSTE, [s * 0.08, 0.53, 0], [0.09, 0.055, 0.025])),
      p(GEO.box, TOAST, [0, 0.4, 0], [0.26, 0.2, 0.062]),
      ...[-1, 1].map((s) => p(GEO.sph, TOAST, [s * 0.08, 0.52, 0], [0.065, 0.035, 0.031])),
      p(GEO.box, SILVER, [0, 0.76, 0], [0.085, 0.5, 0.022]),
      p(GEO.sph, SILVER, [0, 1.01, 0], [0.0425, 0.07, 0.011]),
      p(GEO.box, BUTTER, [0.005, 0.93, 0.03], [0.1, 0.13, 0.045], [0, 0, 0.15]),
      p(GEO.sph, BUTTER, [0.02, 0.84, 0.025], [0.03, 0.05, 0.02]),
      p(GEO.sph, null, [0, 0, 0], 0.055, [0, 0, 0], 't'),
      p(GEO.cyl, null, [0, 0.255, 0], [0.06, 0.04, 0.05], [0, 0, 0], 't'),
      p(GEO.sph, null, [0.02, 0.95, 0.06], [0.03, 0.04, 0.015], [0, 0, 0], 'g'),
      p(GEO.octa, null, [0, 1.17, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.75, 0], r: 0.32 },
  }),
  // Chili-Säbel: krumme Schote am grünen Stiel, die Spitze brennt
  () => ({
    parts: [
      p(GEO.cyl, CHILI_G, [0, 0.15, 0], [0.035, 0.3, 0.035]),
      p(GEO.cone, CHILI_G, [0, 0.35, 0], [0.12, 0.12, 0.12], [Math.PI, 0, 0]),
      ...around(5, (a) => p(GEO.sph, CHILI_G, [Math.sin(a) * 0.09, 0.42, Math.cos(a) * 0.09], [0.035, 0.06, 0.035])),
      p(GEO.sph, CHILI, [0, 0.54, 0], [0.105, 0.19, 0.105]),
      p(GEO.sph, CHILI, [0.03, 0.72, 0], [0.09, 0.17, 0.09], [0, 0, -0.2]),
      p(GEO.sph, CHILI, [0.085, 0.87, 0], [0.07, 0.14, 0.07], [0, 0, -0.45]),
      p(GEO.cone, CHILI, [0.165, 0.99, 0], [0.05, 0.18, 0.05], [0, 0, -0.75]),
      p(GEO.sph, CHILI_L, [-0.04, 0.6, 0.085], [0.02, 0.09, 0.015]),
      p(GEO.cone, FLAMME, [0.25, 1.1, 0], [0.055, 0.16, 0.04], [0, 0, -0.3]),
      p(GEO.cone, FLAMME_L, [0.2, 1.11, 0.02], [0.03, 0.1, 0.025]),
      p(GEO.torus, null, [0, 0.3, 0], [0.055, 0.055, 0.9], FLAT, 't'),
      p(GEO.sph, null, [0, 0, 0], 0.05, [0, 0, 0], 't'),
      p(GEO.cone, null, [0.3, 1.02, 0], [0.035, 0.11, 0.03], [0, 0, -0.5], 'g'),
      p(GEO.cone, null, [0.14, 1.16, 0], [0.03, 0.1, 0.03], [0, 0, 0.2], 'g'),
      p(GEO.octa, null, [0.26, 1.26, 0], [0.04, 0.06, 0.04], [0, 0, 0], 'x'),
    ],
    spark: { c: [0.05, 0.75, 0], r: 0.34 },
  }),
  // Schneeschieber mit einer Ladung grauem Matsch
  () => ({
    parts: [
      p(GEO.cyl, WOOD, [0, 0.36, 0], [0.032, 0.72, 0.032]),
      p(GEO.box, ALU, [0, 0.88, 0], [0.42, 0.34, 0.03]),
      ...[-1, 1].map((s) => p(GEO.box, ALU_D, [s * 0.21, 0.88, 0.02], [0.025, 0.34, 0.07])),
      p(GEO.box, ALU_D, [0, 0.72, 0.02], [0.44, 0.03, 0.07]),
      p(GEO.sph, MATSCH, [0, 0.99, 0.04], [0.18, 0.1, 0.07]),
      p(GEO.sph, MATSCH_L, [-0.08, 1.05, 0.04], [0.09, 0.06, 0.06]),
      p(GEO.sph, MATSCH_D, [0.09, 1.03, 0.05], [0.07, 0.05, 0.05]),
      p(GEO.sph, MATSCH, [0.1, 0.84, 0.035], [0.05, 0.09, 0.03]),
      p(GEO.sph, MATSCH_D, [-0.13, 0.8, 0.035], [0.035, 0.07, 0.025]),
      p(GEO.cyl, null, [0, 0.13, 0], [0.048, 0.22, 0.048], [0, 0, 0], 't'),
      p(GEO.box, null, [0, 0.69, 0], [0.1, 0.07, 0.08], [0, 0, 0], 't'),
      ...[[-0.05, 1.1], [0.12, 1.08], [0.02, 0.93]].map(([x, y]) => p(GEO.octa, null, [x, y, 0.09], 0.025, [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.2, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.8, 0], r: 0.36 },
  }),
  // Brause-Zepter: Duschkopf am Chromrohr, es kommt nur kaltes Wasser
  () => ({
    parts: [
      p(GEO.cyl, CHROM, [0, 0.44, 0], [0.03, 0.88, 0.03]),
      p(GEO.sph, CHROM, [0, 0.9, 0], 0.055),
      p(GEO.cyl, CHROM, [0.08, 0.93, 0], [0.035, 0.16, 0.035], [0, 0, -1.2]),
      p(GEO.cyl, CHROM, [0.17, 0.93, 0], [0.16, 0.06, 0.16], [0, 0, -2.0]),
      p(GEO.cyl, CHROM_D, [0.2, 0.915, 0], [0.13, 0.02, 0.13], [0, 0, -2.0]),
      ...[[0, 0], [0, 0.085], [0, -0.085], [0.07, 0], [-0.07, 0]].map(([u, z], i) =>
        p(GEO.cyl, WASSER, [0.2 + 0.91 * 0.13 + 0.42 * u, 0.915 - 0.42 * 0.13 + 0.91 * u, z], [0.012, 0.22 + (i % 2) * 0.05, 0.012], [0, 0, -2.0]),
      ),
      ...[[0.44, 0.8, 0], [0.4, 0.74, 0.085], [0.47, 0.86, -0.085]].map((q) => p(GEO.sph, WASSER_L, q, [0.022, 0.03, 0.022])),
      p(GEO.sph, EIS, [0, 0.62, 0.035], 0.03),
      p(GEO.cyl, null, [0, 0.14, 0], [0.048, 0.24, 0.048], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 0.7, 0.035], 0.032, [0, 0, 0], 't'),
      ...[[0.5, 0.72, 0.03], [0.53, 0.82, -0.04]].map((q) => p(GEO.sph, null, q, [0.024, 0.034, 0.024], [0, 0, 0], 'g')),
      p(GEO.octa, null, [0, 1.1, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0.08, 0.8, 0], r: 0.36 },
  }),
  // Balken-Schwert: die Klinge lädt, bei 99 % ist Schluss
  () => ({
    parts: [
      p(GEO.cyl, BALKEN_BG, [0, 0.14, 0], [0.036, 0.28, 0.036]),
      p(GEO.box, FENSTER, [0, 0.7, 0], [0.19, 0.78, 0.05]),
      p(GEO.box, BALKEN_BG, [0, 0.7, 0], [0.15, 0.74, 0.062]),
      ...[0, 1, 2, 3, 4, 5].map((i) => p(GEO.box, i < 4 ? BALKEN : BALKEN_G, [0, 0.39 + i * 0.103, 0], [0.115, 0.085, 0.078])),
      p(GEO.box, BALKEN_G, [0, 0.975, 0], [0.115, 0.03, 0.078]),
      p(GEO.box, null, [0, 0.3, 0], [0.32, 0.05, 0.09], [0, 0, 0], 't'),
      p(GEO.sph, null, [0, 0, 0], 0.05, [0, 0, 0], 't'),
      p(GEO.box, null, [0, 1.02, 0], [0.1, 0.03, 0.082], [0, 0, 0], 'g'),
      ...around(6, (a, i) => p(GEO.sph, null, [Math.sin(a) * 0.075, 1.19 + Math.cos(a) * 0.075, 0], 0.012 + i * 0.004, [0, 0, 0], 'x')),
    ],
    spark: { c: [0, 0.72, 0], r: 0.3 },
  }),
  // Schlummer-Kissen: der Wecker steckt noch drin, die Federn fliegen
  () => ({
    parts: [
      p(GEO.cyl, KISSEN, [0, 0.14, 0], [0.045, 0.28, 0.045]),
      p(GEO.sph, KISSEN, [0, 0.68, 0], [0.27, 0.42, 0.13]),
      ...[-0.17, 0, 0.17].map((dy) => {
        const k = Math.sqrt(1 - (dy / 0.42) ** 2);
        return p(GEO.sph, DECKE, [0, 0.68 + dy, 0], [0.27 * k + 0.008, 0.028, 0.13 * k + 0.008]);
      }),
      ...[-1, 1].map((s) => p(GEO.cone, KISSEN, [s * 0.2, 1.02, 0], [0.06, 0.14, 0.04], [0, 0, -s * 0.6])),
      p(GEO.cone, KISSEN, [0.2, 0.36, 0], [0.06, 0.14, 0.04], [0, 0, -2.5]),
      p(GEO.cyl, CLOCK, [0.03, 0.72, 0.1], [0.12, 0.09, 0.12], FLAT),
      p(GEO.cyl, CREAM, [0.03, 0.72, 0.15], [0.095, 0.012, 0.095], FLAT),
      p(GEO.box, INK, [0.045, 0.745, 0.16], [0.014, 0.065, 0.008], [0, 0, -0.5]),
      p(GEO.box, INK, [0.01, 0.72, 0.16], [0.05, 0.014, 0.008]),
      ...[-1, 1].map((s) => p(GEO.half, GLOCKE, [0.03 + s * 0.075, 0.82, 0.1], [0.05, 0.045, 0.05], [0, 0, -s * 0.5])),
      p(GEO.torus, null, [0, 0.27, 0], [0.055, 0.055, 0.9], FLAT, 't'),
      p(GEO.sph, null, [0, 0, 0], 0.05, [0, 0, 0], 't'),
      ...[[-0.3, 0.98, 0.3], [0.33, 0.6, -0.4]].map(([x, y, r]) => p(GEO.sph, null, [x, y, 0.03], [0.06, 0.018, 0.01], [0, 0, r], 'g')),
      p(GEO.octa, null, [0, 1.2, 0], [0.045, 0.07, 0.045], [0, 0, 0], 'x'),
    ],
    spark: { c: [0, 0.7, 0], r: 0.38 },
  }),
];

// ---------------------------------------------------------------------------------------------
// Helme. c = Höhe der Kopfkuppe; die Schale ist etwas größer als der Kopf.
// ---------------------------------------------------------------------------------------------
const K = 1.07;
const topOf = (c) => c * 1.08 + 0.04;
const dome = (color, c, k = K) => p(GEO.half, color, [0, 0, 0], [k, topOf(c), k]);
/** Punkt auf der Schale: th rundum (0 = vorn), ph vom Scheitel (0) zum Rand (PI/2). */
const domePt = (c, th, ph, k = K) => [k * Math.sin(ph) * Math.sin(th), topOf(c) * Math.cos(ph), k * Math.sin(ph) * Math.cos(th)];

const HELMETS = [
  // Gurkenschale: halbe Gurke mit hellem Schnittrand und Stiel
  ({ cap: c }) => ({
    parts: [
      dome(GURKE, c),
      p(GEO.torus, GURKE_PALE, [0, 0.02, 0], [K, K, 0.8], FLAT),
      ...[[0.7, 0.9], [-0.9, 0.8], [2.4, 1.0], [-2.3, 0.7], [0, 0.45]].map(([th, ph]) => p(GEO.sph, GURKE_D, domePt(c, th, ph), [0.11, 0.07, 0.11])),
      p(GEO.cyl, GURKE_D, [-0.42, topOf(c) * 0.86 + 0.1, -0.2], [0.07, 0.3, 0.07], [0.2, 0, 0.45]),
      p(GEO.sph, null, [-0.72, topOf(c) * 0.86 + 0.2, -0.2], [0.3, 0.045, 0.17], [0, 0, 0.35], 't'),
      ...[-0.5, 0, 0.5].map((a) => p(GEO.sph, null, [Math.sin(a) * 1.16, 0.06, Math.cos(a) * 1.16], [0.07, 0.11, 0.05], [0, a, 0], 'g')),
      ...[-1.1, 1.1].map((a) => p(GEO.sph, null, [Math.sin(a) * 1.16, 0.06, Math.cos(a) * 1.16], [0.07, 0.11, 0.05], [0, a, 0], 'x')),
    ],
    lift: 0,
    spark: { c: [0, c * 0.7, 0], r: 1.45 },
  }),
  // Schirmmütze: flacher Deckel, hochgeklappter Schirm, Abzeichen
  ({ cap: c }) => ({
    parts: [
      p(GEO.cyl, COAT, [0, c * 0.45 + 0.02, 0], [1.06, c * 0.9 + 0.04, 1.06]),
      p(GEO.cyl, COAT_D, [0, c * 0.9 + 0.1, 0], [1.22, 0.16, 1.22]),
      p(GEO.sph, INK, [0, 0.14, 1.0], [0.72, 0.05, 0.42], [-0.45, 0, 0]),
      p(GEO.cyl, null, [0, 0.1, 0], [1.09, 0.12, 1.09], [0, 0, 0], 't'),
      p(GEO.octa, YEL, [0, c * 0.45 + 0.16, 1.07], [0.17, 0.2, 0.07]),
      p(GEO.sph, null, [0, c * 0.45 + 0.16, 1.13], [0.08, 0.09, 0.04], [0, 0, 0], 'g'),
      p(GEO.sph, null, [0, c * 0.9 + 0.19, 0], [0.2, 0.04, 0.2], [0, 0, 0], 'x'),
    ],
    lift: 0.14 - c * 0.18,
    spark: { c: [0, c * 0.7, 0], r: 1.5 },
  }),
  // Flauschmütze mit Mäuseohren
  ({ cap: c }) => ({
    parts: [
      dome(FLUFF, c, 1.1),
      p(GEO.torus, FLUFF_L, [0, 0.05, 0], [1.1, 1.1, 1.5], FLAT),
      ...[-1, 1].flatMap((s) => [
        p(GEO.sph, FLUFF, [s * 0.74, topOf(c) * 0.8 + 0.22, -0.08], [0.42, 0.42, 0.12]),
        p(GEO.sph, PINK, [s * 0.74, topOf(c) * 0.8 + 0.22, 0.02], [0.26, 0.26, 0.07]),
        p(GEO.sph, null, [s * 0.74, topOf(c) * 0.8 + 0.22, 0.07], [0.14, 0.14, 0.04], [0, 0, 0], 'g'),
      ]),
      p(GEO.sph, null, [0, 0.1, 1.2], 0.13, [0, 0, 0], 't'),
      p(GEO.sph, null, [0.32, 0.08, 1.14], 0.07, [0, 0, 0], 'x'),
      p(GEO.sph, null, [-0.32, 0.08, 1.14], 0.07, [0, 0, 0], 'x'),
    ],
    lift: 0.03,
    spark: { c: [0, c * 0.7, 0], r: 1.5 },
  }),
  // Zahnkrone: Reif aus Zahnfleisch mit einem Kranz aus Zähnen, oben offen
  () => ({
    parts: [
      p(tube(1.1, 1.06, 0.3, 0.02), ZRED),
      ...around(7, (a, i) => {
        const big = i === 0 ? 1.25 : 1;
        return p(GEO.cone, TOOTH, [Math.sin(a) * 1.06, 0.3 + 0.24 * big, Math.cos(a) * 1.06], [0.19 * big, 0.5 * big, 0.19 * big], [Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18]);
      }),
      p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.7], FLAT, 't'),
      p(GEO.octa, null, [0, 0.18, 1.13], [0.11, 0.13, 0.06], [0, 0, 0], 'g'),
      ...[-0.9, 0.9].map((a) => p(GEO.octa, null, [Math.sin(a) * 1.13, 0.18, Math.cos(a) * 1.13], [0.08, 0.1, 0.05], [0, a, 0], 'x')),
    ],
    lift: 0,
    spark: { c: [0, 0.5, 0], r: 1.5 },
  }),
  // Schlafmütze: Zipfel hängt zur Seite, Bommel in Seltenheitsfarbe
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(NIGHT, c),
        p(GEO.torus, CREAM, [0, 0.05, 0], [1.1, 1.1, 1.4], FLAT),
        p(GEO.cone, NIGHT, [0.62, t + 0.12, -0.1], [0.5, 1.15, 0.5], [0, 0, -1.25]),
        p(GEO.sph, null, [1.2, t + 0.28, -0.1], 0.2, [0, 0, 0], 't'),
        ...[[0.5, 0.75], [-0.7, 0.95], [-0.15, 0.4]].map(([th, ph]) => p(GEO.octa, YEL, domePt(c, th, ph, 1.1), [0.09, 0.09, 0.05], [0, th, 0])),
        ...[[1.2, 1.0], [-1.4, 0.6]].map(([th, ph]) => p(GEO.octa, null, domePt(c, th, ph, 1.1), [0.09, 0.09, 0.05], [0, th, 0], 'g')),
        p(GEO.octa, null, [1.2, t + 0.58, -0.1], [0.07, 0.1, 0.07], [0, 0, 0], 'x'),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Fühler-Haube: Wespenstreifen und zwei Fühler
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(WESPE, c),
        ...[1.15, 0.65].map((ph) => p(GEO.torus, INK, [0, t * Math.cos(ph), 0], [K * Math.sin(ph) * 1.01, K * Math.sin(ph) * 1.01, 1.0], FLAT)),
        ...[-1, 1].flatMap((s) => [
          p(GEO.cyl, INK, [s * 0.36, t + 0.18, 0.3], [0.04, 0.56, 0.04], [0.5, 0, -s * 0.35]),
          p(GEO.sph, null, [s * 0.46, t + 0.44, 0.44], 0.11, [0, 0, 0], 't'),
        ]),
        p(GEO.octa, null, [0, 0.16, 1.1], [0.1, 0.12, 0.05], [0, 0, 0], 'g'),
        ...[-0.7, 0.7].map((a) => p(GEO.octa, null, [Math.sin(a) * 1.1, 0.16, Math.cos(a) * 1.1], [0.07, 0.09, 0.04], [0, a, 0], 'x')),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.45 },
    };
  },
  // Fliegenpilz-Hut: breite rote Kappe mit Punkten
  ({ cap: c }) => ({
    parts: [
      p(GEO.half, PILZ, [0, 0.04, 0], [1.36, topOf(c) * 1.06, 1.36]),
      p(GEO.cyl, STIEL, [0, 0.03, 0], [1.3, 0.04, 1.3]),
      ...[[0.5, 0.95], [-0.6, 0.8], [2.2, 1.0], [-2.4, 0.75], [0, 0.35], [1.4, 0.5], [-1.5, 1.1]].map(([th, ph]) =>
        p(GEO.sph, STIEL, domePt(c, th, ph, 1.34), [0.16, 0.1, 0.16]),
      ),
      p(GEO.torus, null, [0, 0.05, 0], [1.36, 1.36, 0.9], FLAT, 't'),
      ...[[1.0, 1.15], [-1.1, 0.45]].map(([th, ph]) => p(GEO.sph, null, domePt(c, th, ph, 1.36), [0.12, 0.08, 0.12], [0, 0, 0], 'g')),
      p(GEO.sph, null, [0, topOf(c) * 1.06 + 0.06, 0], [0.14, 0.08, 0.14], [0, 0, 0], 'x'),
    ],
    lift: 0.04,
    spark: { c: [0, c * 0.7, 0], r: 1.7 },
  }),
  // Tonnendeckel: steht einen Spalt offen, eine Bananenschale hängt heraus
  ({ cap: c }) => ({
    parts: [
      p(GEO.cyl, TONNE, [0, c * 0.45 + 0.02, 0], [1.07, c * 0.9 + 0.04, 1.07]),
      p(GEO.box, TONNE_L, [0, c * 0.9 + 0.2, -0.05], [2.3, 0.15, 2.3], [-0.16, 0, 0]),
      p(GEO.box, TONNE, [0, c * 0.9 + 0.3, -0.05], [1.6, 0.08, 1.6], [-0.16, 0, 0]),
      p(GEO.sph, BANANE, [0.55, c * 0.9 + 0.04, 1.04], [0.13, 0.34, 0.06], [0.25, 0, 0.2]),
      p(GEO.sph, BANANE, [0.3, c * 0.9 + 0.06, 1.06], [0.11, 0.28, 0.06], [0.25, 0, -0.35]),
      p(GEO.box, null, [0, c * 0.9 + 0.06, 1.14], [0.6, 0.12, 0.14], [0, 0, 0], 't'),
      p(GEO.sph, null, [-0.6, c * 0.45, 0.93], [0.1, 0.1, 0.05], [0, -0.55, 0], 'g'),
      p(GEO.octa, null, [0, c * 0.9 + 0.5, -0.1], [0.14, 0.1, 0.14], [0, 0, 0], 'x'),
    ],
    lift: 0.3 - c * 0.18,
    spark: { c: [0, c * 0.7, 0], r: 1.6 },
  }),
  // Sockenmütze: Ringelsocke über den Kopf gezogen, die Spitze hängt herunter
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(SOCKE, c),
        p(GEO.torus, CREAM, [0, 0.06, 0], [1.1, 1.1, 2.4], FLAT),
        p(GEO.torus, CREAM, [0, t * Math.cos(0.8), 0], [K * Math.sin(0.8), K * Math.sin(0.8), 1.8], FLAT),
        p(GEO.sph, SOCKE, [-0.62, t + 0.02, -0.08], [0.62, 0.3, 0.34], [0, 0, 0.5]),
        p(GEO.sph, CREAM, [-0.92, t - 0.16, -0.08], [0.3, 0.3, 0.3]),
        p(GEO.sph, null, [-1.16, t - 0.36, -0.08], 0.2, [0, 0, 0], 't'),
        ...[0.6, -0.5].map((a) => p(GEO.octa, null, [Math.sin(a) * 1.13, 0.3, Math.cos(a) * 1.08], [0.09, 0.11, 0.05], [0, a, 0], 'g')),
        p(GEO.octa, null, [0, t + 0.2, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'x'),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Pudelmütze mit dickem Bommel
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(MUETZE, c, 1.1),
        p(GEO.torus, CREAM, [0, 0.08, 0], [1.12, 1.12, 3.2], FLAT),
        ...[[0.4, 0.75], [-0.7, 0.85], [1.6, 0.7], [-1.9, 0.8], [2.8, 0.75], [0, 0.35]].map(([th, ph]) => p(GEO.sph, CREAM, domePt(c, th, ph, 1.1), [0.1, 0.07, 0.1])),
        p(GEO.sph, null, [0, t + 0.2, 0], 0.3, [0, 0, 0], 't'),
        ...[[1.0, 1.0], [-1.3, 0.5]].map(([th, ph]) => p(GEO.octa, null, domePt(c, th, ph, 1.12), [0.09, 0.09, 0.05], [0, th, 0], 'g')),
        p(GEO.octa, null, [0, t + 0.64, 0], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Eiswürfel-Krone
  () => ({
    parts: [
      p(tube(1.1, 1.06, 0.26, 0.02), EIS),
      ...around(6, (a, i) => p(GEO.box, i % 2 ? EIS_L : EIS, [Math.sin(a) * 1.04, 0.42 + (i % 2) * 0.06, Math.cos(a) * 1.04], [0.34, 0.34, 0.34], [0.25, a + 0.4, 0.2])),
      ...around(6, (a) => p(GEO.cone, EIS_L, [Math.sin(a) * 1.1, -0.02, Math.cos(a) * 1.1], [0.06, 0.2, 0.06], [Math.PI, 0, 0]), 0.52),
      p(GEO.torus, null, [0, 0.05, 0], [1.1, 1.1, 0.8], FLAT, 't'),
      p(GEO.octa, null, [0, 0.68, 1.04], [0.09, 0.13, 0.06], [0, 0, 0], 'g'),
      ...[-1.05, 1.05].map((a) => p(GEO.octa, null, [Math.sin(a) * 1.04, 0.66, Math.cos(a) * 1.04], [0.07, 0.1, 0.05], [0, a, 0], 'x')),
    ],
    lift: 0,
    spark: { c: [0, 0.5, 0], r: 1.5 },
  }),
  // Alu-Hut: hilft garantiert nicht gegen Funklöcher
  ({ cap: c }) => {
    const H = topOf(c) + 0.75;
    return {
      parts: [
        p(GEO.cone, ALU, [0, H / 2, 0], [1.12, H, 1.12]),
        p(GEO.cyl, ALU, [0, 0.04, 0], [1.3, 0.05, 1.3]),
        ...around(5, (a, i) => p(GEO.octa, ALU_D, [Math.sin(a) * (0.72 - i * 0.07), H * (0.3 + i * 0.07), Math.cos(a) * (0.72 - i * 0.07)], [0.16, 0.2, 0.06], [0.3, a, 0.4]), 0.5),
        p(GEO.sph, null, [0, H + 0.04, 0], 0.12, [0, 0, 0], 't'),
        p(GEO.torus, null, [0, H + 0.04, 0], [0.3, 0.3, 0.5], FLAT, 'g'),
        p(GEO.torus, null, [0, H + 0.04, 0], [0.48, 0.48, 0.4], FLAT, 'x'),
      ],
      lift: 0.75,
      spark: { c: [0, H * 0.5, 0], r: 1.5 },
    };
  },
  // Nesselkranz: Kappe mit einem Kranz gezackter Blätter, dazwischen Brennhaare
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(NESSEL_D, c),
        ...around(8, (a, i) => p(GEO.octa, i % 2 ? NESSEL_L : NESSEL, [Math.sin(a) * 1.12, 0.34 + (i % 2) * 0.08, Math.cos(a) * 1.12], [0.26, 0.46, 0.05], [0, a, 0]), 0.2),
        ...around(8, (a, i) => [-1, 1].map((s) => p(GEO.octa, NESSEL_D, [Math.sin(a + s * 0.19) * 1.14, 0.42 + (i % 2) * 0.08, Math.cos(a + s * 0.19) * 1.14], [0.07, 0.09, 0.03], [0, a, 0])), 0.2).flat(),
        ...[[0.6, 0.5], [-0.8, 0.6], [2.0, 0.55], [-2.3, 0.45], [3.0, 0.7], [0, 0.25], [1.4, 0.3], [-1.5, 0.28]].map(([th, ph]) => {
          const q = domePt(c, th, ph, 1.1);
          return p(GEO.cone, CREAM, [q[0], q[1] + 0.02, q[2]], [0.025, 0.16, 0.025]);
        }),
        p(GEO.sph, NESSEL_L, [0, t + 0.03, 0], [0.16, 0.1, 0.16]),
        p(GEO.sph, NESSEL_L, [0.12, t - 0.02, 0.08], 0.08),
        p(GEO.sph, NESSEL_L, [-0.1, t - 0.02, -0.08], 0.08),
        p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.8], FLAT, 't'),
        ...[[0.45, 1.0], [-1.0, 0.85], [1.6, 0.9]].map(([th, ph]) => p(GEO.sph, null, domePt(c, th, ph, 1.09), [0.09, 0.06, 0.09], [0, 0, 0], 'g')),
        p(GEO.octa, null, [0, t + 0.24, 0], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0.03,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Zipfelmütze: hoch, rot, die Spitze kippt; darunter weißes Zwergenhaar
  ({ cap: c }) => {
    const Z = topOf(c) + 0.85;
    return {
      parts: [
        p(GEO.cone, ZWERG_R, [0, Z / 2, 0], [1.12, Z, 1.12]),
        p(GEO.cone, ZWERG_R, [0.14, Z * 0.93, 0], [0.22, 0.46, 0.22], [0, 0, -0.8]),
        p(GEO.torus, BART, [0, 0.05, 0], [1.1, 1.1, 1.7], FLAT),
        ...[-1, 1].map((s) => p(GEO.sph, BART, [s * 1.02, -0.02, 0.3], [0.2, 0.26, 0.24])),
        p(GEO.sph, BART, [0, 0.02, -1.0], [0.5, 0.24, 0.2]),
        p(GEO.sph, null, [0.34, Z * 0.93 + 0.14, 0], 0.13, [0, 0, 0], 't'),
        p(GEO.octa, null, [0, Z * 0.3, 0.86], [0.12, 0.14, 0.05], [-0.5, 0, 0], 'g'),
        p(GEO.octa, null, [0.34, Z * 0.93 + 0.4, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x'),
      ],
      lift: 0.8,
      spark: { c: [0, Z * 0.5, 0], r: 1.5 },
    };
  },
  // Blinder Passagier: eine pralle Zecke sitzt auf dem Kopf und hat sich vorn festgebissen
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(ZECKE, c, 1.12),
        p(GEO.sph, ZECKE_L, domePt(c, -0.5, 0.5, 1.1), [0.3, 0.16, 0.3]),
        p(GEO.sph, ZECKE_D, domePt(c, 0, 1.0, 1.1), [0.46, 0.34, 0.2]),
        p(GEO.sph, ZECKE_D, [0, 0.06, 1.14], [0.2, 0.17, 0.15]),
        ...[-1, 1].map((s) => p(GEO.cone, ZECKE_D, [s * 0.08, -0.13, 1.2], [0.05, 0.24, 0.05], [Math.PI, 0, s * 0.15])),
        ...[-1, 1].flatMap((s) => [0.75, 1.2, 1.65, 2.1].flatMap((a) => [
          p(GEO.sph, ZECKE_D, [s * Math.sin(a) * 1.24, 0.14, Math.cos(a) * 1.24], [0.07, 0.07, 0.26], [0, s * a, 0]),
          p(GEO.cyl, ZECKE_D, [s * Math.sin(a) * 1.46, 0.0, Math.cos(a) * 1.46], [0.045, 0.3, 0.045]),
        ])),
        p(GEO.torus, null, [0, 0.04, 0], [1.12, 1.12, 0.7], FLAT, 't'),
        ...[[0.9, 0.6], [-1.3, 0.8], [2.6, 0.7]].map(([th, ph]) => p(GEO.sph, null, domePt(c, th, ph, 1.11), [0.1, 0.07, 0.1], [0, 0, 0], 'g')),
        p(GEO.octa, null, [0, t + 0.2, 0], [0.09, 0.12, 0.09], [0, 0, 0], 'x'),
      ],
      lift: 0.04,
      spark: { c: [0, c * 0.7, 0], r: 1.6 },
    };
  },
  // Schleimhut: hohe olivgrüne Morchelglocke auf weißem Stielkragen, der Schleim tropft, die Fliegen kreisen
  ({ cap: c }) => {
    const G = topOf(c) + 0.35;
    const pt = (th, ph) => [1.2 * Math.sin(ph) * Math.sin(th), 0.18 + G * Math.cos(ph), 1.2 * Math.sin(ph) * Math.cos(th)];
    return {
      parts: [
        p(GEO.cyl, STIEL, [0, 0.11, 0], [1.08, 0.22, 1.08]),
        p(GEO.half, MORCHEL, [0, 0.18, 0], [1.2, G, 1.2]),
        ...[[0.3, 0.8], [-0.5, 1.1], [1.2, 1.0], [-1.4, 0.7], [2.2, 0.85], [-2.5, 1.05], [3.1, 0.6], [0.9, 0.45], [-0.3, 0.4], [-2.0, 0.4], [2.0, 0.35]].map(([th, ph]) =>
          p(GEO.sph, MORCHEL_D, pt(th, ph), [0.15, 0.17, 0.08], [0, th, 0]),
        ),
        p(GEO.torus, STIEL, [0, 0.18 + G, 0], [0.17, 0.17, 1.3], FLAT),
        ...around(7, (a, i) => p(GEO.sph, SCHLEIM, [Math.sin(a) * 1.19, 0.14 - (i % 3) * 0.05, Math.cos(a) * 1.19], [0.09, 0.16 + (i % 3) * 0.07, 0.07]), 0.3),
        ...[[1.05, G + 0.2, 0.5], [-0.9, G + 0.42, -0.2]].flatMap(([x, y, z]) => [
          p(GEO.sph, INK, [x, y, z], [0.09, 0.07, 0.07]),
          p(GEO.sph, FLUEGEL, [x - 0.04, y + 0.08, z - 0.04], [0.1, 0.02, 0.06], [0, 0, 0.5]),
          p(GEO.sph, FLUEGEL, [x + 0.05, y + 0.08, z + 0.04], [0.1, 0.02, 0.06], [0, 0, -0.5]),
        ]),
        p(GEO.torus, null, [0, 0.03, 0], [1.1, 1.1, 0.7], FLAT, 't'),
        p(GEO.sph, null, [0.3, 0.5 + G, 0], [0.16, 0.11, 0.12], [0, 0, 0], 'g'),
        p(GEO.sph, null, [-0.2, 0.68 + G, 0.1], [0.12, 0.09, 0.09], [0, 0, 0], 'g'),
        p(GEO.sph, null, [0.1, 0.86 + G, -0.05], [0.08, 0.06, 0.06], [0, 0, 0], 'x'),
      ],
      lift: 0.55,
      spark: { c: [0, G * 0.6, 0], r: 1.6 },
    };
  },
  // Rüssel-Haube: Mückenkopf mit Glubschaugen, langem Stechrüssel und Flügeln
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(MUECKE, c),
        ...[-1, 1].map((s) => p(GEO.sph, 0x9c2f3a, domePt(c, s * 0.62, 1.05, 1.04), 0.27)),
        p(GEO.sph, MUECKE, [0, 0.3, 1.06], [0.16, 0.14, 0.14]),
        p(GEO.cone, INK, [0, 0.2, 1.48], [0.055, 0.85, 0.055], [HP + 0.25, 0, 0]),
        p(GEO.sph, BLUT, [0, 0.07, 1.92], [0.06, 0.08, 0.06]),
        ...[-1, 1].flatMap((s) => [
          p(GEO.cyl, INK, [s * 0.3, t + 0.16, 0.34], [0.03, 0.56, 0.03], [0.55, 0, -s * 0.3]),
          ...[0.0, 0.14, 0.28].map((d) => p(GEO.box, INK, [s * (0.26 + d * 0.3), t + 0.08 + d * 0.8, 0.26 + d * 0.5], [0.2 - d * 0.3, 0.018, 0.018])),
          p(GEO.sph, FLUEGEL, [s * 0.62, t + 0.12, -0.55], [0.3, 0.03, 0.8], [0.35, s * 0.35, 0]),
        ]),
        p(GEO.torus, null, [0, 0.04, 0], [1.08, 1.08, 0.8], FLAT, 't'),
        ...[-1, 1].map((s) => {
          const q = domePt(c, s * 0.62, 1.05, 1.04);
          return p(GEO.sph, null, [q[0] + s * 0.06, q[1] + 0.08, q[2] + 0.2], 0.07, [0, 0, 0], 'g');
        }),
        p(GEO.sph, null, [0, -0.08, 1.95], [0.04, 0.06, 0.04], [0, 0, 0], 'x'),
        p(GEO.octa, null, [0, t + 0.2, -0.1], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Abfluss-Sieb: Chromsieb mit Löchern, der Stöpsel baumelt an der Kette, oben ein Haarknäuel
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(CHROM, c),
        p(GEO.cyl, CHROM_D, [0, 0.04, 0], [1.3, 0.06, 1.3]),
        ...around(6, (a) => p(GEO.sph, INK, domePt(c, a, 0.5, 1.03), 0.075), 0.3),
        ...around(9, (a) => p(GEO.sph, INK, domePt(c, a, 0.98, 1.03), 0.075)),
        ...[0, 1].map((i) => p(GEO.sph, CHAIN, [1.3, -0.06 - i * 0.12, 0.25], 0.055)),
        p(GEO.torus, CHAIN, [1.3, -0.3, 0.25], [0.07, 0.07, 0.6], [0, HP, 0]),
        p(GEO.cyl, INK, [1.3, -0.42, 0.25], [0.17, 0.1, 0.17]),
        p(GEO.cyl, INK, [1.3, -0.5, 0.25], [0.13, 0.08, 0.13]),
        p(GEO.sph, HAAR, [0.08, t + 0.05, 0], [0.24, 0.13, 0.2]),
        p(GEO.torus, HAAR, [0.2, t + 0.16, 0.05], [0.13, 0.13, 0.5], [0.5, 0.6, 0]),
        p(GEO.torus, HAAR, [-0.08, t + 0.14, 0.02], [0.1, 0.1, 0.5], [0.3, -0.7, 0.4]),
        p(GEO.torus, null, [0, 0.07, 0], [1.3, 1.3, 0.6], FLAT, 't'),
        ...[[0.5, 0.78], [-0.9, 0.7]].map(([th, ph]) => p(GEO.sph, null, domePt(c, th, ph, 1.09), [0.05, 0.08, 0.05], [0, 0, 0], 'g')),
        p(GEO.octa, null, [0, t + 0.42, 0], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0.06,
      spark: { c: [0, c * 0.7, 0], r: 1.6 },
    };
  },
  // Toaster-Helm: zwei Scheiben springen gerade heraus, seitlich der Hebel, vorn der Bräunungsregler
  ({ cap: c }) => {
    const B = c + 0.3;
    return {
      parts: [
        p(GEO.box, CHROM, [0, B / 2 + 0.02, 0], [2.3, B, 2.12]),
        p(GEO.cyl, CHROM, [0, B + 0.02, 0], [0.16, 2.3, 1.06], [0, 0, HP]),
        ...[-1, 1].flatMap((s) => [
          p(GEO.box, INK, [0, B + 0.13, s * 0.42], [1.6, 0.1, 0.3]),
          p(GEO.box, KRUSTE, [-0.05, B + 0.42, s * 0.42], [1.34, 0.74, 0.15]),
          ...[-1, 1].map((u) => p(GEO.sph, KRUSTE, [-0.05 + u * 0.33, B + 0.79, s * 0.42], [0.36, 0.17, 0.075])),
          p(GEO.box, TOAST, [-0.05, B + 0.42, s * 0.42], [1.22, 0.66, 0.2]),
          ...[-1, 1].map((u) => p(GEO.sph, TOAST, [-0.05 + u * 0.33, B + 0.77, s * 0.42], [0.29, 0.12, 0.1])),
        ]),
        p(GEO.box, CHROM_D, [1.16, B * 0.5, 0], [0.03, B * 0.62, 0.1]),
        p(GEO.box, INK, [1.22, B * 0.68, 0], [0.16, 0.14, 0.34]),
        p(GEO.box, BUTTER, [0.15, B + 0.52, 0.54], [0.34, 0.26, 0.07], [0, 0, 0.2]),
        p(GEO.box, null, [0, 0.07, 0], [2.34, 0.12, 2.16], [0, 0, 0], 't'),
        p(GEO.cyl, null, [-0.62, B * 0.45, 1.07], [0.19, 0.08, 0.19], FLAT, 't'),
        ...[-1, 1].map((s) => p(GEO.box, null, [0.72, B + 0.19, s * 0.42], [0.12, 0.03, 0.24], [0, 0, 0], 'g')),
        p(GEO.octa, null, [0, B + 1.05, 0], [0.09, 0.12, 0.09], [0, 0, 0], 'x'),
      ],
      lift: 0.34 - c * 0.08,
      spark: { c: [0, c * 0.7, 0], r: 1.7 },
    };
  },
  // Flammenschopf: rote Schotenkappe mit grünem Kelch und Stiel, rundum züngeln Flammen
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(CHILI, c, 1.09),
        p(GEO.sph, CHILI_L, domePt(c, -0.6, 0.75, 1.07), [0.09, 0.24, 0.06], [0, -0.6, 0.4]),
        ...around(6, (a) => p(GEO.sph, CHILI_G, domePt(c, a, 0.33, 1.08), [0.15, 0.07, 0.36], [0, a, 0]), 0.3),
        p(GEO.sph, CHILI_G, [0, t + 0.02, 0], [0.34, 0.14, 0.34]),
        p(GEO.cyl, CHILI_G, [0.07, t + 0.27, 0], [0.085, 0.46, 0.085], [0, 0, -0.3]),
        p(GEO.sph, CHILI_G, [0.14, t + 0.49, 0], [0.1, 0.07, 0.1], [0, 0, -0.3]),
        ...around(9, (a, i) => p(GEO.cone, i % 2 ? FLAMME_L : FLAMME, [Math.sin(a) * 1.15, 0.26 + (i % 2) * 0.07, Math.cos(a) * 1.15], [0.17, 0.48 + (i % 2) * 0.14, 0.07], [0, a, 0]), 0.35),
        p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.8], FLAT, 't'),
        ...around(3, (a) => p(GEO.cone, null, [Math.sin(a) * 1.21, 0.2, Math.cos(a) * 1.21], [0.09, 0.3, 0.05], [0, a, 0], 'g'), 0),
        p(GEO.cone, null, [0.2, t + 0.7, 0], [0.07, 0.2, 0.07], [0, 0, -0.2], 'x'),
      ],
      lift: 0.03,
      spark: { c: [0, c * 0.7, 0], r: 1.55 },
    };
  },
  // Matschhaube: grauer Schneematsch rutscht vom Kopf, oben steckt ein gelber Gummistiefel
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(MATSCH, c, 1.1),
        ...[[0.4, 0.5, MATSCH_L, 0.34], [-0.9, 0.7, MATSCH_D, 0.3], [2.1, 0.6, MATSCH_L, 0.36], [-2.4, 0.8, MATSCH, 0.3], [1.3, 1.0, MATSCH_D, 0.26], [-0.2, 0.95, MATSCH_L, 0.24]].map(([th, ph, col, r]) =>
          p(GEO.sph, col, domePt(c, th, ph, 1.08), [r, r * 0.55, r]),
        ),
        ...around(7, (a, i) => p(GEO.sph, i % 2 ? MATSCH : MATSCH_D, [Math.sin(a) * 1.1, 0.04 - (i % 3) * 0.04, Math.cos(a) * 1.1], [0.14, 0.18 + (i % 3) * 0.06, 0.1]), 0.5),
        p(GEO.cyl, STIEFEL, [0.14, t + 0.24, -0.05], [0.2, 0.56, 0.2], [0, 0, -0.25]),
        p(GEO.sph, STIEFEL, [0.24, t + 0.56, 0.12], [0.21, 0.15, 0.38], [0, 0, -0.25]),
        p(GEO.box, INK, [0.28, t + 0.69, 0.12], [0.36, 0.05, 0.72], [0, 0, -0.25]),
        p(GEO.torus, STIEFEL_D, [0.09, t + 0.04, -0.05], [0.24, 0.24, 1.0], [HP, -0.25, 0]),
        p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.8], FLAT, 't'),
        ...[[0.9, 0.75], [-0.5, 0.45], [2.8, 0.9], [-1.6, 1.0]].map(([th, ph]) => p(GEO.octa, null, domePt(c, th, ph, 1.14), 0.07, [0, th, 0], 'g')),
        p(GEO.octa, null, [0.3, t + 0.95, 0.1], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0.1,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Duschhaube: rosa mit Punkten und Rüschenrand, obendrauf schwimmt die Quietsche-Ente
  ({ cap: c }) => {
    const t = topOf(c) + 0.12;
    return {
      parts: [
        p(GEO.half, HAUBE, [0, 0.06, 0], [1.2, t, 1.2]),
        ...around(12, (a) => p(GEO.sph, HAUBE_L, [Math.sin(a) * 1.2, 0.07, Math.cos(a) * 1.2], [0.2, 0.15, 0.2])),
        ...[[0.4, 0.8], [-0.7, 0.65], [1.5, 0.9], [-1.8, 1.0], [2.6, 0.7], [-2.9, 0.5], [0.9, 0.4], [-0.2, 1.1]].map(([th, ph]) => {
          const q = domePt(c, th, ph, 1.19);
          return p(GEO.sph, TUCH, [q[0], q[1] + 0.13, q[2]], [0.1, 0.07, 0.1]);
        }),
        p(GEO.sph, ENTE, [0, t + 0.2, -0.04], [0.27, 0.2, 0.32]),
        p(GEO.cone, ENTE, [0, t + 0.3, -0.36], [0.1, 0.2, 0.08], [-0.9, 0, 0]),
        p(GEO.sph, ENTE, [0, t + 0.46, 0.17], 0.17),
        p(GEO.sph, SCHNABEL, [0, t + 0.43, 0.35], [0.09, 0.04, 0.09]),
        ...[-1, 1].map((s) => p(GEO.sph, INK, [s * 0.09, t + 0.51, 0.3], 0.028)),
        p(GEO.torus, null, [0, 0.0, 0], [1.1, 1.1, 0.7], FLAT, 't'),
        ...[[1.1, 0.6], [-1.2, 0.85], [0.1, 0.75]].map(([th, ph]) => {
          const q = domePt(c, th, ph, 1.2);
          return p(GEO.sph, null, [q[0], q[1] + 0.12, q[2]], [0.06, 0.09, 0.06], [0, 0, 0], 'g');
        }),
        p(GEO.octa, null, [0, t + 0.78, 0.1], [0.07, 0.1, 0.07], [0, 0, 0], 'x'),
      ],
      lift: 0.16,
      spark: { c: [0, c * 0.7, 0], r: 1.6 },
    };
  },
  // Lade-Stirnband: der Balken läuft um die Stirn und bleibt kurz vor Schluss stehen, oben dreht der Wartekreis
  ({ cap: c }) => {
    const t = topOf(c);
    return {
      parts: [
        dome(BALKEN_BG, c),
        p(tube(1.1, 1.1, 0.4, 0.03), FENSTER),
        ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => {
          const a = -1.2 + i * 0.3;
          return p(GEO.box, i < 5 ? BALKEN : i < 8 ? BALKEN_G : BALKEN_BG, [Math.sin(a) * 1.12, 0.23, Math.cos(a) * 1.12], [0.27, 0.22, 0.06], [0, a, 0]);
        }),
        ...[0.035, 0.425].map((y) => p(GEO.torus, BALKEN_BG, [0, y, 0], [1.12, 1.12, 0.35], FLAT)),
        ...around(8, (a, i) => p(GEO.sph, i > 4 ? BALKEN : FUNK_L, [Math.sin(a) * 0.3, t + 0.4 + Math.cos(a) * 0.3, 0], 0.04 + i * 0.011)),
        p(GEO.torus, null, [0, 0.0, 0], [1.12, 1.12, 0.5], FLAT, 't'),
        p(GEO.box, null, [Math.sin(1.2) * 1.14, 0.23, Math.cos(1.2) * 1.14], [0.05, 0.2, 0.05], [0, 1.2, 0], 'g'),
        p(GEO.sph, null, [0, t + 0.4, 0], 0.09, [0, 0, 0], 'x'),
      ],
      lift: 0,
      spark: { c: [0, c * 0.7, 0], r: 1.5 },
    };
  },
  // Glocken-Haube: roter Wecker mit zwei Glocken und Klöppel, vorn das Zifferblatt – es ist viel zu früh
  ({ cap: c }) => {
    const t = topOf(c);
    const fy = t * 0.42;
    const fz = 1.1 * Math.sqrt(1 - 0.42 * 0.42) - 0.02;
    return {
      parts: [
        dome(CLOCK, c, 1.1),
        p(GEO.cyl, CREAM, [0, fy, fz], [0.5, 0.1, 0.5], [HP - 0.3, 0, 0]),
        p(GEO.box, INK, [0.08, fy + 0.14, fz + 0.02], [0.045, 0.32, 0.03], [-0.3, 0, -0.5]),
        p(GEO.box, INK, [-0.06, fy - 0.08, fz + 0.09], [0.05, 0.22, 0.03], [-0.3, 0, -0.5]),
        p(GEO.sph, INK, [0, fy + 0.02, fz + 0.06], 0.05),
        ...[-1, 1].map((s) => p(GEO.half, GLOCKE, [s * 0.52, t * 0.84, 0], [0.38, 0.32, 0.38], [0, 0, -s * 0.55])),
        ...[-1, 1].map((s) => p(GEO.sph, INK, [s * 0.7, t * 0.84 + 0.28, 0], 0.06)),
        p(GEO.cyl, INK, [0, t + 0.13, 0], [0.04, 0.3, 0.04]),
        p(GEO.sph, INK, [0, t + 0.3, 0], [0.13, 0.09, 0.09]),
        p(GEO.torus, null, [0, 0.04, 0], [1.1, 1.1, 0.8], FLAT, 't'),
        p(GEO.torus, null, [0, fy + 0.015, fz + 0.05], [0.5, 0.5, 0.5], [-0.3, 0, 0], 't'),
        ...[-1, 1].map((s) => p(GEO.sph, null, [s * 0.98, t * 0.84 + 0.32, 0], [0.04, 0.12, 0.04], [0, 0, -s * 0.9], 'g')),
        ...[-1, 1].map((s) => p(GEO.sph, null, [s * 1.12, t * 0.84 + 0.2, 0], [0.04, 0.1, 0.04], [0, 0, -s * 1.2], 'x')),
        p(GEO.octa, null, [0, t + 0.56, 0], [0.08, 0.11, 0.08], [0, 0, 0], 'x'),
      ],
      lift: 0.1,
      spark: { c: [0, c * 0.7, 0], r: 1.55 },
    };
  },
];

// ---------------------------------------------------------------------------------------------
// Rüstungen. Rumpf: Radius 1 bei y = 0, Radius t bei y = h.
// ---------------------------------------------------------------------------------------------
const ARMORS = [
  // Blätterpanzer: Schuppen aus Blättern, Ranke als Gürtel
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.02, 1.02, h), GURKE_D),
        ...around(9, (a, i) => p(GEO.sph, i % 2 ? GURKE : 0x7cc850, [Math.sin(a) * R(h * 0.5) * 1.06, h * 0.48, Math.cos(a) * R(h * 0.5) * 1.06], [0.3, h * 0.56, 0.07], [0, a, 0]), 0.35),
        p(HEM, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
        p(GEO.sph, null, [0, h, t * 1.14], 0.1, [0, 0, 0], 'g'),
        ...[-0.7, 0.7].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.14, h, Math.cos(a) * t * 1.14], 0.075, [0, 0, 0], 'x')),
      ],
    };
  },
  // Kittel mit Schlüsselbund
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), COAT),
        p(GEO.box, COAT_L, [0, h / 2, R(h / 2) * 1.04], [0.16, h, 0.06], [-Math.atan((t - 1) / h), 0, 0]),
        ...[-1, 1].map((s) => p(GEO.box, CREAM, [s * 0.2, h, t * 1.05], [0.27, 0.15, 0.06], [0, s * 0.2, s * 0.55])),
        p(GEO.box, COAT_D, [-Math.sin(0.75) * R(h * 0.3) * 1.05, h * 0.3, Math.cos(0.75) * R(h * 0.3) * 1.05], [0.34, h * 0.36, 0.06], [0, -0.75, 0]),
        p(HEM, null, [Math.sin(0.8) * R(h * 0.45) * 1.12, h * 0.45, Math.cos(0.8) * R(h * 0.45) * 1.12], 0.15, [0, 0.8, 0], 't'),
        p(GEO.box, null, [Math.sin(0.72) * R(h * 0.3) * 1.16, h * 0.45 - 0.24, Math.cos(0.72) * R(h * 0.3) * 1.16], [0.08, 0.26, 0.035], [0, 0.8, 0.2], 't'),
        p(GEO.box, null, [Math.sin(0.92) * R(h * 0.3) * 1.16, h * 0.45 - 0.2, Math.cos(0.92) * R(h * 0.3) * 1.16], [0.07, 0.22, 0.035], [0, 0.8, -0.3], 't'),
        ...[0.25, 0.7].map((f) => p(GEO.sph, null, [0, h * f, R(h * f) * 1.1], 0.06, [0, 0, 0], 'g')),
        p(GEO.octa, null, [-Math.sin(0.75) * R(h * 0.75) * 1.08, h * 0.78, Math.cos(0.75) * R(h * 0.75) * 1.08], [0.1, 0.12, 0.04], [0, -0.75, 0], 'x'),
      ],
    };
  },
  // Wollpulli: dicke Bündchen, Rautenmuster in Seltenheitsfarbe
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.05, 1.05, h), WOOL),
        p(HEM, WOOL_D, [0, 0.05, 0], [1.06, 1.06, 1.7], FLAT),
        p(HEM, WOOL_D, [0, h, 0], [t * 1.05, t * 1.05, 2.0], FLAT),
        ...around(8, (a) => p(GEO.octa, null, [Math.sin(a) * R(h * 0.5) * 1.07, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.07], [0.15, Math.min(0.17, h * 0.3), 0.045], [0, a, 0], 't'), 0.39),
        p(GEO.octa, null, [0, h * 0.5, R(h * 0.5) * 1.09], [0.2, Math.min(0.22, h * 0.4), 0.05], [0, 0, 0], 'g'),
        ...around(8, (a) => p(GEO.sph, null, [Math.sin(a) * R(h * 0.5) * 1.07, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.07], 0.05, [0, 0, 0], 'x')),
      ],
    };
  },
  // Vampirumhang: hoher roter Kragen, schwarzer Umhang hinten, Spange vorn
  ({ taper: t, h, drop }) => {
    const d = Math.min(drop * 0.8, 0.9);
    return {
      parts: [
        p(tube(t * 1.1, 1.05 + d * 0.35, h + d, -d, HP + 0.25, Math.PI - 0.5), CAPE),
        p(tube(t * 1.5, t * 1.1, 0.6, h, HP + 0.05, Math.PI - 0.1), ZRED),
        p(HEM, ZRED, [0, h, 0], [t * 1.07, t * 1.07, 1.5], FLAT),
        p(GEO.octa, null, [0, h, t * 1.16], [0.15, 0.15, 0.07], [0, 0, 0], 't'),
        p(GEO.sph, null, [0, h, t * 1.22], 0.06, [0, 0, 0], 'g'),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.48, h + 0.6, -0.15], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Bademantel: Schalkragen, Gürtel mit Knoten in Seltenheitsfarbe
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const by = h * 0.4;
    return {
      parts: [
        p(tube(t * 1.05, 1.05, h), ROBE),
        p(HEM, ROBE_L, [0, h, 0], [t * 1.07, t * 1.07, 2.2], [HP + 0.18, 0, 0]),
        p(GEO.box, ROBE_L, [0.05, h * 0.5, R(h * 0.5) * 1.05], [0.1, h, 0.05], [-Math.atan((t - 1) / h), 0, 0.12]),
        p(HEM, null, [0, by, 0], [R(by) * 1.07, R(by) * 1.07, 1.3], FLAT, 't'),
        p(GEO.sph, null, [0, by, R(by) * 1.15], 0.1, [0, 0, 0], 't'),
        ...[-1, 1].map((s) => p(GEO.box, null, [s * 0.08, by - 0.19, R(by) * 1.13], [0.07, 0.3, 0.04], [0, 0, s * 0.22], 't')),
        p(GEO.octa, null, [-Math.sin(0.7) * R(h * 0.75) * 1.08, h * 0.75, Math.cos(0.7) * R(h * 0.75) * 1.08], [0.1, 0.13, 0.04], [0, -0.7, 0], 'g'),
        p(GEO.octa, null, [Math.sin(0.7) * R(h * 0.75) * 1.08, h * 0.75, Math.cos(0.7) * R(h * 0.75) * 1.08], [0.1, 0.13, 0.04], [0, 0.7, 0], 'x'),
      ],
    };
  },
  // Streifenpulli in Wespenfarben
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), WESPE),
        ...[0.3, 0.68].map((f) => p(HEM, INK, [0, h * f, 0], [R(h * f) * 1.0, R(h * f) * 1.0, Math.max(0.6, h * 1.1)], FLAT)),
        p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.5], FLAT, 't'),
        p(GEO.octa, null, [0, h * 0.37, R(h * 0.37) * 1.09], [0.11, Math.min(0.13, h * 0.2), 0.05], [0, 0, 0], 'g'),
        p(GEO.cone, null, [0, h * 0.3, -R(h * 0.3) * 1.2], [0.09, 0.3, 0.09], [-HP, 0, 0], 'x'),
      ],
    };
  },
  // Lamellen-Rock: unten Lamellen, oben ein roter Pilzkragen
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.03, 1.03, h), STIEL),
        ...around(12, (a) => p(GEO.box, LAMELLE, [Math.sin(a) * R(h * 0.45) * 1.05, h * 0.45, Math.cos(a) * R(h * 0.45) * 1.05], [0.05, h * 0.8, 0.08], [0, a, 0])),
        p(HEM, PILZ, [0, h, 0], [t * 1.12, t * 1.12, 3.2], FLAT),
        ...around(5, (a) => p(GEO.sph, STIEL, [Math.sin(a) * t * 1.3, h + 0.02, Math.cos(a) * t * 1.3], [0.09, 0.07, 0.05], [0, a, 0]), 0.3),
        p(HEM, null, [0, 0.05, 0], [1.06, 1.06, 1.2], FLAT, 't'),
        p(GEO.sph, null, [0, h + 0.02, t * 1.33], [0.09, 0.07, 0.05], [0, 0, 0], 'g'),
        ...[-0.9, 0.9].map((a) => p(GEO.sph, null, [Math.sin(a) * 1.1, 0.05, Math.cos(a) * 1.1], 0.06, [0, 0, 0], 'x')),
      ],
    };
  },
  // Tonnen-Panzer: braune Tonne mit Rippen und Aufkleber
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.06, 1.06, h), TONNE),
        ...around(6, (a) => p(GEO.box, TONNE_D, [Math.sin(a) * R(h * 0.5) * 1.07, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.07], [0.1, h * 0.9, 0.06], [0, a, 0]), 0.52),
        p(HEM, TONNE_L, [0, h, 0], [t * 1.09, t * 1.09, 1.8], FLAT),
        p(GEO.box, CREAM, [0, h * 0.48, R(h * 0.48) * 1.08], [0.38, Math.min(0.34, h * 0.55), 0.04], [-Math.atan((t - 1) / h), 0, 0]),
        p(GEO.sph, null, [0, h * 0.48, R(h * 0.48) * 1.11], [0.11, Math.min(0.11, h * 0.2), 0.04], [0, 0, 0], 't'),
        p(HEM, null, [0, 0.05, 0], [1.08, 1.08, 1.3], FLAT, 't'),
        p(GEO.sph, null, [0.06, h * 0.48 + 0.12, R(h * 0.48) * 1.12], [0.06, 0.03, 0.03], [0, 0, 0.5], 'g'),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.12, h, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Wäschekorb: geflochten, Socken hängen über den Rand
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.08, 1.04, h), KORB),
        ...[0.2, 0.5, 0.8].map((f) => p(HEM, KORB_D, [0, h * f, 0], [R(h * f) * 1.07, R(h * f) * 1.07, 1.2], FLAT)),
        ...around(10, (a) => p(GEO.box, KORB_D, [Math.sin(a) * R(h * 0.5) * 1.07, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.07], [0.05, h, 0.04], [0, a, 0])),
        p(HEM, null, [0, h, 0], [t * 1.11, t * 1.11, 1.7], FLAT, 't'),
        ...[[0.55, SOCKE], [-0.7, 0x4aa3df], [2.6, 0x3dbf7a]].map(([a, col]) =>
          p(GEO.sph, col, [Math.sin(a) * t * 1.16, h - 0.1, Math.cos(a) * t * 1.16], [0.11, 0.2, 0.06], [0, a, 0]),
        ),
        p(GEO.octa, null, [0, h * 0.5, R(h * 0.5) * 1.11], [0.1, Math.min(0.12, h * 0.2), 0.04], [0, 0, 0], 'g'),
        ...[-1, 1].map((s) => p(GEO.torus, null, [s * t * 1.16, h + 0.05, 0], [0.13, 0.13, 0.7], [0, HP, 0], 'x')),
      ],
    };
  },
  // Dicker Schal über dem Schlafanzug
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), PYJAMA),
        ...[0.25, 0.6].map((f) => p(GEO.sph, CREAM, [-0.16, h * f, R(h * f) * 1.04], 0.05)),
        p(HEM, SCHAL, [0, h, 0], [t * 1.1, t * 1.1, 3.4], FLAT),
        p(GEO.box, SCHAL, [0.3, h * 0.55, R(h * 0.55) * 1.07], [0.26, h * 0.9, 0.07], [-Math.atan((t - 1) / h), 0, -0.08]),
        ...[0.35, 0.6].map((f) => p(GEO.box, FIEBER, [0.3 + (0.55 - f) * 0.08 * h, h * f, R(h * f) * 1.08], [0.265, 0.07, 0.075], [-Math.atan((t - 1) / h), 0, -0.08])),
        ...[-0.08, 0, 0.08].map((dx) => p(GEO.box, null, [0.33 + dx, h * 0.08, R(h * 0.08) * 1.08], [0.04, 0.1, 0.04], [0, 0, 0], 't')),
        p(HEM, null, [0, 0.05, 0], [1.06, 1.06, 1.2], FLAT, 't'),
        p(GEO.sph, null, [-0.16, h * 0.42, R(h * 0.42) * 1.07], 0.055, [0, 0, 0], 'g'),
        p(GEO.octa, null, [-0.3, h, t * 1.18], [0.08, 0.1, 0.05], [0, 0, 0], 'x'),
      ],
    };
  },
  // Frostpanzer: Kühlschrank-Blech, oben vereist, Eiszapfen am Rand
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.05, 1.05, h), EMAILLE),
        p(GEO.box, CHAIN, [0.5, h * 0.5, R(h * 0.5) * 0.93], [0.07, h * 0.5, 0.1], [-Math.atan((t - 1) / h), 0.5, 0]),
        ...around(7, (a, i) => p(GEO.sph, EIS_L, [Math.sin(a) * t * 1.06, h - 0.02, Math.cos(a) * t * 1.06], [0.24, 0.1 + (i % 2) * 0.04, 0.12], [0, a, 0]), 0.2),
        ...around(7, (a, i) => p(GEO.cone, EIS, [Math.sin(a) * t * 1.1, h - 0.1 - (0.1 + (i % 3) * 0.04) * 1, Math.cos(a) * t * 1.1], [0.06, 0.2 + (i % 3) * 0.08, 0.06], [Math.PI, 0, 0]), 0.65),
        p(HEM, null, [0, 0.05, 0], [1.07, 1.07, 1.3], FLAT, 't'),
        p(GEO.sph, null, [-0.3, h * 0.4, R(h * 0.4) * 1.0], [0.09, 0.09, 0.05], [0, -0.3, 0], 't'),
        p(GEO.octa, null, [-0.55, h * 0.62, R(h * 0.62) * 0.9], [0.08, 0.08, 0.04], [0, -0.55, 0], 'g'),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.1, h + 0.12, 0], [0.07, 0.11, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Kabelsalat: bunte Kabel kreuz und quer, vorn baumelt ein Stecker
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const k = Math.min(0.28, h * 0.35);
    return {
      parts: [
        p(tube(t * 1.03, 1.03, h), FUNK_D),
        p(HEM, 0xe9508a, [0, h * 0.5, 0], [R(h * 0.5) * 1.05, R(h * 0.5) * 1.05, 1.1], [HP + k, 0, 0]),
        p(HEM, 0x49c0e8, [0, h * 0.45, 0], [R(h * 0.45) * 1.06, R(h * 0.45) * 1.06, 1.1], [HP - k, 0, 0.1]),
        p(HEM, 0xf0c030, [0, h * 0.6, 0], [R(h * 0.6) * 1.05, R(h * 0.6) * 1.05, 1.1], [HP, k, 0]),
        p(HEM, null, [0, h * 0.3, 0], [R(h * 0.3) * 1.06, R(h * 0.3) * 1.06, 1.2], [HP, -k, 0], 't'),
        p(GEO.box, CREAM, [0.2, h * 0.2, R(h * 0.2) * 1.1], [0.14, 0.18, 0.09]),
        ...[-1, 1].map((s) => p(GEO.cyl, CHAIN, [0.2 + s * 0.035, h * 0.2 - 0.13, R(h * 0.2) * 1.1], [0.015, 0.1, 0.015])),
        ...around(6, (a) => p(GEO.sph, null, [Math.sin(a) * t * 1.05, h, Math.cos(a) * t * 1.05], 0.05, [0, 0, 0], 'g'), 0.3),
        p(GEO.torus, null, [0, h * 0.75, R(h * 0.75) * 1.06], [0.14, 0.14, 0.5], [0, 0, 0], 'x'),
      ],
    };
  },
  // Nesselhemd: zwei Reihen gezackter Blätter, vorn schon die ersten Quaddeln
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.03, 1.03, h), NESSEL_D),
        ...around(8, (a) => p(GEO.octa, NESSEL, [Math.sin(a) * R(h * 0.68) * 1.06, h * 0.68, Math.cos(a) * R(h * 0.68) * 1.06], [0.3, h * 0.36, 0.05], [0, a, 0])),
        ...around(8, (a) => p(GEO.octa, NESSEL_L, [Math.sin(a) * R(h * 0.3) * 1.07, h * 0.3, Math.cos(a) * R(h * 0.3) * 1.07], [0.3, h * 0.36, 0.05], [0, a, 0]), 0.39),
        ...around(8, (a) => p(GEO.cone, CREAM, [Math.sin(a) * R(h * 0.5) * 1.1, h * 0.5, Math.cos(a) * R(h * 0.5) * 1.1], [0.02, 0.14, 0.02], [HP, 0, -a]), 0.2),
        ...[[0.2, 0.62], [-0.18, 0.4], [0.05, 0.22]].map(([a, f]) => p(GEO.sph, QUADDEL, [Math.sin(a) * R(h * f) * 1.1, h * f, Math.cos(a) * R(h * f) * 1.1], [0.07, 0.07, 0.04])),
        p(HEM, null, [0, h, 0], [t * 1.05, t * 1.05, 1.4], FLAT, 't'),
        ...[[0.2, 0.62], [-0.18, 0.4]].map(([a, f]) => p(GEO.sph, null, [Math.sin(a) * R(h * f) * 1.13, h * f, Math.cos(a) * R(h * f) * 1.13], 0.04, [0, 0, 0], 'g')),
        ...[-0.75, 0.75].map((a) => p(GEO.octa, null, [Math.sin(a) * t * 1.13, h, Math.cos(a) * t * 1.13], [0.07, 0.1, 0.05], [0, a, 0], 'x')),
      ],
    };
  },
  // Zwergenjacke: blau, schwarzer Gürtel, vorn hängt der weiße Rauschebart
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const by = h * 0.2;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), ZWERG_B),
        p(HEM, ZWERG_R, [0, h, 0], [t * 1.06, t * 1.06, 1.6], FLAT),
        p(HEM, INK, [0, by, 0], [R(by) * 1.05, R(by) * 1.05, 1.5], FLAT),
        p(GEO.sph, BART, [0, h * 0.86, t * 1.04], [0.5, h * 0.24, 0.17]),
        p(GEO.sph, BART, [-0.14, h * 0.64, R(h * 0.64) * 1.06], [0.26, h * 0.26, 0.14]),
        p(GEO.sph, BART, [0.14, h * 0.64, R(h * 0.64) * 1.06], [0.26, h * 0.26, 0.14]),
        p(GEO.cone, BART, [0, h * 0.44, R(h * 0.44) * 1.07], [0.2, h * 0.3, 0.11], [Math.PI, 0, 0]),
        p(GEO.box, null, [0, by, R(by) * 1.11], [0.24, Math.min(0.2, h * 0.3), 0.05], [0, 0, 0], 't'),
        ...[-0.6, 0.6].map((a) => p(GEO.sph, null, [Math.sin(a) * R(by) * 1.11, by, Math.cos(a) * R(by) * 1.11], 0.055, [0, 0, 0], 'g')),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.12, h, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Vollgesogener Panzer: praller Zeckenleib mit Rückenschild und Beinchen, in der Falte steckt die Zeckenkarte
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.05, 1.06, h), ZECKE),
        ...[0.3, 0.62].map((f) => p(HEM, ZECKE_L, [0, h * f, 0], [R(h * f) * 1.06, R(h * f) * 1.06, Math.max(1.4, h * 3.4)], FLAT)),
        p(GEO.sph, ZECKE_D, [0, h * 0.84, R(h * 0.84) * 1.0], [0.44, h * 0.24, 0.14]),
        ...[-1, 1].flatMap((s) => [0.25, 0.48, 0.71].map((f, i) => p(GEO.sph, ZECKE_D, [s * R(h * f) * 1.22, h * f, 0.3 - i * 0.3], [0.26, 0.055, 0.055], [0, 0, -s * 0.35]))),
        p(GEO.box, KARTE, [-Math.sin(0.7) * R(h * 0.42) * 1.1, h * 0.42, Math.cos(0.7) * R(h * 0.42) * 1.1], [0.36, Math.min(0.24, h * 0.4), 0.03], [0, -0.7, 0.15]),
        p(GEO.octa, INK, [-Math.sin(0.78) * R(h * 0.42) * 1.13, h * 0.42 - Math.min(0.09, h * 0.15), Math.cos(0.78) * R(h * 0.42) * 1.13], [0.05, 0.07, 0.02], [0, -0.7, 0.15]),
        p(HEM, null, [0, 0.05, 0], [1.08, 1.08, 1.2], FLAT, 't'),
        p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT, 't'),
        ...[-0.25, 0.25].map((a) => p(GEO.sph, null, [Math.sin(a) * R(h * 0.84) * 1.1, h * 0.84, Math.cos(a) * R(h * 0.84) * 1.1], [0.06, 0.06, 0.035], [0, 0, 0], 'g')),
        p(GEO.octa, null, [Math.sin(0.7) * R(h * 0.45) * 1.1, h * 0.45, Math.cos(0.7) * R(h * 0.45) * 1.1], [0.09, Math.min(0.11, h * 0.2), 0.04], [0, 0.7, 0], 'x'),
      ],
    };
  },
  // Schleimkragen: poriger weißer Morchelstiel, vom Kragen läuft der olivgrüne Schleim
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.03, 1.04, h), STIEL),
        ...around(9, (a, i) => p(GEO.sph, LAMELLE, [Math.sin(a) * R(h * (0.2 + (i % 3) * 0.15)) * 1.04, h * (0.2 + (i % 3) * 0.15), Math.cos(a) * R(h * (0.2 + (i % 3) * 0.15)) * 1.04], [0.07, 0.09, 0.03], [0, a, 0]), 0.2),
        p(HEM, MORCHEL, [0, h, 0], [t * 1.1, t * 1.1, 3.0], FLAT),
        ...around(8, (a, i) => p(GEO.sph, i % 2 ? SCHLEIM : MORCHEL, [Math.sin(a) * t * 1.1, h - 0.1 - (i % 3) * 0.04, Math.cos(a) * t * 1.1], [0.11, Math.min(0.2 + (i % 3) * 0.07, h * 0.5), 0.07], [0, a, 0]), 0.25),
        p(HEM, 0xcbb894, [0, 0.07, 0], [1.08, 1.08, 2.4], FLAT),
        ...[[0.9, 0.5], [-1.2, 0.3]].flatMap(([a, f]) => [
          p(GEO.sph, INK, [Math.sin(a) * R(h * f) * 1.12, h * f, Math.cos(a) * R(h * f) * 1.12], [0.06, 0.045, 0.045]),
          p(GEO.sph, FLUEGEL, [Math.sin(a) * R(h * f) * 1.15, h * f + 0.045, Math.cos(a) * R(h * f) * 1.15], [0.08, 0.015, 0.05], [0, a, 0]),
        ]),
        p(HEM, null, [0, h * 0.5, 0], [R(h * 0.5) * 1.05, R(h * 0.5) * 1.05, 1.0], FLAT, 't'),
        p(GEO.sph, null, [0, h + 0.02, t * 1.2], [0.1, 0.08, 0.06], [0, 0, 0], 'g'),
        ...[-0.8, 0.8].map((a) => p(GEO.sph, null, [Math.sin(a) * t * 1.2, h + 0.02, Math.cos(a) * t * 1.2], [0.08, 0.06, 0.05], [0, 0, 0], 'x')),
      ],
    };
  },
  // Stich-Trikot: gestreifter Mückenleib, hinten die Flügel, vorn drei frische Stiche
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), MUECKE),
        ...[0.2, 0.45, 0.7].map((f) => p(HEM, CREAM, [0, h * f, 0], [R(h * f) * 1.02, R(h * f) * 1.02, Math.max(0.5, h * 0.7)], FLAT)),
        ...[-1, 1].map((s) => p(GEO.sph, FLUEGEL, [s * 0.55, h * 0.55, -R(h * 0.55) * 1.12], [0.34, Math.max(0.3, h * 0.75), 0.03], [0.15, -s * 0.35, s * 0.35])),
        ...[[0.3, 0.6, 0.085], [-0.25, 0.34, 0.07], [0.02, 0.82, 0.06]].flatMap(([a, f, r]) => [
          p(GEO.sph, QUADDEL, [Math.sin(a) * R(h * f) * 1.05, h * f, Math.cos(a) * R(h * f) * 1.05], [r, r, 0.04], [0, a, 0]),
          p(GEO.sph, BLUT, [Math.sin(a) * R(h * f) * 1.08, h * f, Math.cos(a) * R(h * f) * 1.08], 0.022),
        ]),
        p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.5], FLAT, 't'),
        p(GEO.sph, null, [Math.sin(0.3) * R(h * 0.6) * 1.1, h * 0.6, Math.cos(0.3) * R(h * 0.6) * 1.1], 0.035, [0, 0, 0], 'g'),
        p(GEO.cone, null, [0, h * 0.25, -R(h * 0.25) * 1.2], [0.06, 0.34, 0.06], [-HP, 0, 0], 'x'),
      ],
    };
  },
  // Abflussrohr: graues Rohr mit Flanschen und Schrauben, Stöpselkette quer davor, oben quillt ein Haarknäuel heraus
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), ROHR),
        p(HEM, CHROM, [0, h, 0], [t * 1.09, t * 1.09, 2.2], FLAT),
        p(HEM, CHROM, [0, 0.07, 0], [1.09, 1.09, 2.2], FLAT),
        ...around(8, (a) => p(GEO.cyl, CHROM_D, [Math.sin(a) * t * 1.2, h, Math.cos(a) * t * 1.2], [0.05, 0.1, 0.05]), 0.39),
        ...[0, 1, 2, 3, 4, 5].map((i) => {
          const a = -0.75 + i * 0.25, y = h * (0.8 - i * 0.07);
          return p(GEO.sph, CHAIN, [Math.sin(a) * R(y) * 1.09, y, Math.cos(a) * R(y) * 1.09], 0.045);
        }),
        p(GEO.cyl, INK, [Math.sin(0.72) * R(h * 0.34) * 1.11, h * 0.34, Math.cos(0.72) * R(h * 0.34) * 1.11], [0.13, 0.09, 0.13], [HP, 0, -0.72]),
        p(GEO.sph, HAAR, [-0.35, h + 0.03, t * 1.02], [0.2, 0.1, 0.12]),
        p(GEO.torus, HAAR, [-0.4, h - 0.07, t * 1.12], [0.09, 0.09, 0.5], [0.2, 0.4, 0]),
        p(HEM, null, [0, h * 0.5, 0], [R(h * 0.5) * 1.06, R(h * 0.5) * 1.06, 1.3], FLAT, 't'),
        p(GEO.box, null, [0, h * 0.5, R(h * 0.5) * 1.12], [0.16, 0.13, 0.08], [0, 0, 0], 't'),
        ...[[-0.2, 0.28], [0.25, 0.2]].map(([a, f]) => p(GEO.sph, null, [Math.sin(a) * R(h * f) * 1.08, h * f, Math.cos(a) * R(h * f) * 1.08], [0.04, 0.06, 0.04], [0, 0, 0], 'g')),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.14, h + 0.12, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Toast-Sandwich: vorn und hinten je eine Scheibe, vorn schmilzt die Butter, seitlich der Hebel
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const tilt = Math.atan((t - 1) / h);
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), CHROM),
        ...[-1, 1].flatMap((s) => [
          p(GEO.box, KRUSTE, [0, h * 0.5, s * R(h * 0.5) * 1.07], [1.0, h * 0.96, 0.08], [-s * tilt, 0, 0]),
          ...[-1, 1].map((u) => p(GEO.sph, KRUSTE, [u * 0.25, h * 0.98, s * t * 1.07], [0.27, 0.1, 0.04])),
          p(GEO.box, TOAST, [0, h * 0.5, s * R(h * 0.5) * 1.09], [0.86, h * 0.82, 0.08], [-s * tilt, 0, 0]),
        ]),
        p(GEO.box, BUTTER, [0.1, h * 0.58, R(h * 0.58) * 1.15], [0.3, Math.min(0.22, h * 0.35), 0.05], [-tilt, 0, 0.2]),
        p(GEO.sph, BUTTER, [0.02, h * 0.36, R(h * 0.36) * 1.14], [0.07, Math.min(0.12, h * 0.2), 0.03]),
        p(GEO.box, CHROM_D, [R(h * 0.5) * 1.05, h * 0.5, 0], [0.03, h * 0.7, 0.09]),
        p(GEO.box, INK, [R(h * 0.7) * 1.1, h * 0.7, 0], [0.14, 0.09, 0.26]),
        p(HEM, null, [0, 0.05, 0], [1.07, 1.07, 1.3], FLAT, 't'),
        p(GEO.sph, null, [0.16, h * 0.62, R(h * 0.62) * 1.19], [0.05, 0.04, 0.025], [0, 0, 0], 'g'),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.12, h + 0.02, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Schoten-Wams: glänzend rot, grüner Kelchkragen, am Saum brennt es schon
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), CHILI),
        p(GEO.sph, CHILI_L, [-Math.sin(0.5) * R(h * 0.6) * 1.04, h * 0.6, Math.cos(0.5) * R(h * 0.6) * 1.04], [0.05, h * 0.26, 0.03], [0, -0.5, 0]),
        p(HEM, CHILI_G, [0, h, 0], [t * 1.08, t * 1.08, 2.4], FLAT),
        ...around(7, (a) => p(GEO.cone, CHILI_G, [Math.sin(a) * t * 1.1, h - Math.min(0.17, h * 0.3), Math.cos(a) * t * 1.1], [0.15, Math.min(0.34, h * 0.6), 0.05], [Math.PI, -a, 0])),
        ...around(10, (a, i) => p(GEO.cone, i % 2 ? FLAMME_L : FLAMME, [Math.sin(a) * 1.09, Math.min(0.16 + (i % 2) * 0.05, h * 0.4), Math.cos(a) * 1.09], [0.14, Math.min(0.34 + (i % 2) * 0.1, h * 0.8), 0.05], [0, a, 0]), 0.3),
        p(HEM, null, [0, 0.04, 0], [1.07, 1.07, 1.2], FLAT, 't'),
        ...around(5, (a) => p(GEO.cone, null, [Math.sin(a) * 1.14, Math.min(0.12, h * 0.3), Math.cos(a) * 1.14], [0.07, Math.min(0.22, h * 0.5), 0.04], [0, a, 0], 'g'), 0),
        ...[-1, 1].map((s) => p(GEO.cone, null, [s * t * 1.14, h + 0.14, 0], [0.06, 0.18, 0.06], [0, 0, 0], 'x')),
      ],
    };
  },
  // Friesennerz: gelbe Regenjacke mit Knebelknöpfen, unten voller Matschspritzer, rundum die Pfütze
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.05, 1.05, h), STIEFEL),
        p(HEM, STIEFEL_D, [0, h, 0], [t * 1.07, t * 1.07, 1.8], FLAT),
        p(GEO.box, STIEFEL_D, [0, h * 0.5, R(h * 0.5) * 1.05], [0.05, h, 0.04], [-Math.atan((t - 1) / h), 0, 0]),
        p(GEO.sph, PFUETZE, [0, 0.02, 0], [1.3, 0.035, 1.3]),
        ...around(9, (a, i) => p(GEO.sph, i % 3 ? MATSCH : MATSCH_D, [Math.sin(a) * R(h * 0.15) * 1.06, h * (0.1 + (i % 3) * 0.09), Math.cos(a) * R(h * 0.15) * 1.06], [0.16 - (i % 3) * 0.03, h * (0.16 - (i % 3) * 0.03), 0.05], [0, a, 0]), 0.2),
        ...[[0.5, 0.52], [-0.9, 0.6], [2.3, 0.5]].map(([a, f]) => p(GEO.sph, MATSCH_L, [Math.sin(a) * R(h * f) * 1.06, h * f, Math.cos(a) * R(h * f) * 1.06], [0.06, 0.045, 0.03], [0, a, 0])),
        ...[0.4, 0.7].map((f) => p(GEO.cyl, null, [0, h * f, R(h * f) * 1.1], [0.035, 0.2, 0.035], [0, 0, HP], 't')),
        p(HEM, null, [0, 0.08, 0], [1.07, 1.07, 1.0], FLAT, 't'),
        ...[[0.7, 0.3], [-0.5, 0.25], [1.9, 0.33]].map(([a, f]) => p(GEO.octa, null, [Math.sin(a) * R(h * f) * 1.11, h * f, Math.cos(a) * R(h * f) * 1.11], 0.04, [0, 0, 0], 'g')),
        ...[-1, 1].map((s) => p(GEO.octa, null, [s * t * 1.12, h + 0.02, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'x')),
      ],
    };
  },
  // Handtuch-Wickel: weißes Frottee mit blauen Streifen, eingesteckter Zipfel, Seife an der Kordel, es tropft noch
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.06, 1.06, h), TUCH),
        ...[0.14, 0.26].map((f) => p(HEM, WASSER, [0, h * f, 0], [R(h * f) * 1.04, R(h * f) * 1.04, Math.max(0.5, h * 0.8)], FLAT)),
        p(HEM, TUCH_D, [0, h, 0], [t * 1.09, t * 1.09, 2.2], FLAT),
        p(GEO.box, TUCH_D, [0.2, h * 0.5, R(h * 0.5) * 1.07], [0.07, h, 0.05], [-Math.atan((t - 1) / h), 0, 0.14]),
        p(GEO.sph, TUCH, [0.34, h + 0.02, t * 1.08], [0.16, 0.12, 0.1], [0, 0, -0.4]),
        p(GEO.cyl, CHAIN, [-0.42, h * 0.72, R(h * 0.72) * 1.02], [0.012, h * 0.5, 0.012]),
        p(GEO.sph, SEIFE, [-0.42, h * 0.42, R(h * 0.42) * 1.1], [0.15, Math.min(0.11, h * 0.2), 0.07]),
        ...[[0.75, 0.62], [-0.05, 0.5], [-0.9, 0.34], [1.3, 0.4]].map(([a, f]) => p(GEO.sph, WASSER_L, [Math.sin(a) * R(h * f) * 1.08, h * f, Math.cos(a) * R(h * f) * 1.08], [0.035, 0.06, 0.03])),
        p(HEM, null, [0, 0.05, 0], [1.08, 1.08, 1.2], FLAT, 't'),
        ...[[0.45, 0.8], [-0.2, 0.3]].map(([a, f]) => p(GEO.sph, null, [Math.sin(a) * R(h * f) * 1.1, h * f, Math.cos(a) * R(h * f) * 1.1], [0.04, 0.065, 0.035], [0, 0, 0], 'g')),
        p(GEO.octa, null, [-0.42, h * 0.42, R(h * 0.42) * 1.18], [0.06, Math.min(0.06, h * 0.12), 0.03], [0, 0, 0], 'x'),
      ],
    };
  },
  // Bitte-warten-Weste: Fenster mit Titelleiste und drei Knöpfen, der Balken läuft einmal rundum – ein Feld fehlt
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const my = h * 0.42;
    const bh = Math.min(0.2, h * 0.34);
    return {
      parts: [
        p(tube(t * 1.04, 1.04, h), FENSTER),
        p(HEM, BALKEN, [0, h, 0], [t * 1.07, t * 1.07, 2.4], FLAT),
        ...[[-0.3, 0xe5484d], [-0.12, 0xf0c030], [0.06, BALKEN_G]].map(([a, col]) => p(GEO.sph, col, [Math.sin(a) * t * 1.15, h, Math.cos(a) * t * 1.15], 0.05)),
        ...[-1, 1].map((s) => p(HEM, BALKEN_BG, [0, my + s * (bh / 2 + 0.03), 0], [R(my) * 1.05, R(my) * 1.05, 0.6], FLAT)),
        ...around(12, (a, i) => p(GEO.box, i === 1 ? BALKEN_BG : i > 8 || i === 0 ? BALKEN_G : BALKEN, [Math.sin(a) * R(my) * 1.06, my, Math.cos(a) * R(my) * 1.06], [0.42, bh, 0.05], [0, a, 0]), 0),
        p(HEM, null, [0, 0.05, 0], [1.06, 1.06, 1.2], FLAT, 't'),
        p(GEO.box, null, [Math.sin(0.3) * R(my) * 1.09, my, Math.cos(0.3) * R(my) * 1.09], [0.04, bh * 0.9, 0.04], [0, 0.3, 0], 'g'),
        ...around(6, (a, i) => p(GEO.sph, null, [Math.sin(a) * 0.11, h * 0.78 + Math.cos(a) * Math.min(0.11, h * 0.14), R(h * 0.78) * 1.08], 0.018 + i * 0.006, [0, 0, 0], 'x')),
      ],
    };
  },
  // Bettdecke: blau gesteppt, oben umgeschlagen, auf der Brust die Schlummertaste
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    const sy = h * 0.52;
    return {
      parts: [
        p(tube(t * 1.07, 1.08, h), DECKE),
        ...[0.25, 0.55].map((f) => p(HEM, DECKE_D, [0, h * f, 0], [R(h * f) * 1.075, R(h * f) * 1.075, 0.6], FLAT)),
        ...around(8, (a) => p(GEO.box, DECKE_D, [Math.sin(a) * R(h * 0.42) * 1.08, h * 0.42, Math.cos(a) * R(h * 0.42) * 1.08], [0.04, h * 0.84, 0.03], [0, a, 0]), 0.39),
        p(HEM, KISSEN, [0, h * 0.92, 0], [t * 1.1, t * 1.1, 3.4], FLAT),
        p(HEM, DECKE_D, [0, 0.05, 0], [1.09, 1.09, 1.4], FLAT),
        p(GEO.cyl, INK, [0, sy, R(sy) * 1.07], [0.2, 0.06, Math.min(0.2, h * 0.3)], FLAT),
        p(GEO.cyl, null, [0, sy, R(sy) * 1.12], [0.16, 0.08, Math.min(0.16, h * 0.24)], FLAT, 't'),
        p(GEO.sph, null, [0, sy, R(sy) * 1.17], [0.07, 0.07, 0.03], [0, 0, 0], 'g'),
        ...[[0.6, 0.78, 0.07], [0.78, 0.9, 0.05], [0.92, 1.0, 0.035]].map(([a, f, r]) => p(GEO.octa, null, [Math.sin(a) * t * 1.2, h * f + 0.1, Math.cos(a) * t * 1.2], [r, r, r * 0.5], [0, a, 0], 'x')),
      ],
    };
  },
];

// ---------------------------------------------------------------------------------------------
// Talismane: Anhänger mit Durchmesser 1, Vorderseite +z
// ---------------------------------------------------------------------------------------------
const TALISMANS = [
  // Kern-Amulett: Gurkenkern im Reif
  () => [
    p(GEO.torus, null, [0, 0, 0], [0.4, 0.48, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, SEED, [0, 0, 0], [0.24, 0.36, 0.1]),
    p(GEO.sph, GURKE, [0.16, 0.5, 0], [0.16, 0.07, 0.06], [0, 0, 0.5]),
    p(GEO.sph, null, [0, 0, 0.07], [0.12, 0.2, 0.06], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.56, 0], 0.07, [0, 0, 0], 'x'),
  ],
  // Schlüssel-Anhänger: großer Schlüssel mit gelbem Schild
  () => [
    p(GEO.torus, null, [0, 0.26, 0], [0.24, 0.24, 0.4], [0, 0, 0], 't'),
    p(GEO.box, null, [0, -0.16, 0], [0.1, 0.62, 0.08], [0, 0, 0], 't'),
    p(GEO.box, null, [0.13, -0.3, 0], [0.18, 0.09, 0.08], [0, 0, 0], 't'),
    p(GEO.box, null, [0.11, -0.43, 0], [0.14, 0.08, 0.08], [0, 0, 0], 't'),
    p(GEO.box, YEL, [-0.24, 0.02, 0], [0.24, 0.16, 0.04], [0, 0, 0.35]),
    p(GEO.sph, null, [0, 0.26, 0], 0.1, [0, 0, 0], 'g'),
    p(GEO.sph, null, [-0.24, 0.02, 0.03], 0.05, [0, 0, 0], 'x'),
  ],
  // Büroklammer-Kette
  () => [
    p(GEO.torus, null, [0, 0, 0], [0.22, 0.46, 0.45], [0, 0, 0], 't'),
    p(GEO.torus, CLIP, [0, -0.08, 0.04], [0.13, 0.32, 0.45]),
    p(GEO.torus, CLIP, [0.12, 0.5, 0], [0.1, 0.18, 0.4], [0, 0, -0.5]),
    p(GEO.sph, null, [0, -0.52, 0], 0.08, [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, 0.1, 0.06], 0.06, [0, 0, 0], 'x'),
  ],
  // Monokel an Kette
  () => [
    p(GEO.torus, null, [0, 0, 0], [0.42, 0.42, 0.6], [0, 0, 0], 't'),
    p(GEO.cyl, GLASS, [0, 0, 0], [0.38, 0.03, 0.38], FLAT),
    ...[0, 1, 2].map((i) => p(GEO.sph, CHAIN, [0.4 + i * 0.1, 0.22 + i * 0.13, 0], 0.05)),
    p(GEO.sph, null, [-0.1, 0.1, 0.03], [0.07, 0.2, 0.02], [0, 0, 0.6], 'g'),
    p(GEO.sph, null, [0.12, -0.08, 0.03], [0.04, 0.1, 0.02], [0, 0, 0.6], 'x'),
  ],
  // Kaffeetasse mit Dampf
  () => [
    p(GEO.cyl, CREAM, [0, -0.06, 0], [0.3, 0.52, 0.3]),
    p(GEO.cyl, COFFEE, [0, 0.205, 0], [0.26, 0.02, 0.26]),
    p(GEO.torus, CREAM, [0.34, -0.06, 0], [0.16, 0.18, 0.9]),
    p(GEO.cyl, null, [0, -0.1, 0], [0.31, 0.13, 0.31], [0, 0, 0], 't'),
    p(GEO.sph, null, [-0.07, 0.4, 0], [0.07, 0.1, 0.07], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0.08, 0.58, 0], [0.05, 0.08, 0.05], [0, 0, 0], 'x'),
  ],
  // Kuchenstück mit Sahnetupfer
  () => [
    p(GEO.box, TEIG, [0, -0.2, 0], [0.62, 0.24, 0.3]),
    p(GEO.box, PFLAUME, [0, -0.02, 0], [0.6, 0.14, 0.3]),
    p(GEO.box, TEIG, [-0.33, -0.08, 0], [0.08, 0.5, 0.3]),
    p(GEO.sph, CREAM, [0.06, 0.16, 0], [0.16, 0.13, 0.13]),
    p(GEO.torus, null, [0, 0.42, 0], [0.12, 0.12, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [0.06, 0.3, 0], 0.06, [0, 0, 0], 't'),
    ...[-0.14, 0.2].map((x) => p(GEO.sph, null, [x, -0.02, 0.15], [0.07, 0.05, 0.03], [0, 0, 0], 'g')),
    p(GEO.sph, null, [0.3, -0.42, 0], 0.06, [0, 0, 0], 'x'),
  ],
  // Mini-Pilz
  () => [
    p(GEO.cyl, STIEL, [0, -0.22, 0], [0.13, 0.44, 0.13]),
    p(GEO.half, PILZ, [0, -0.04, 0], [0.44, 0.4, 0.44]),
    p(GEO.cyl, STIEL, [0, -0.045, 0], [0.4, 0.02, 0.4]),
    ...[[-0.2, 0.14, 0.33], [0.18, 0.2, 0.3], [0, 0.31, 0.16]].map((q) => p(GEO.sph, STIEL, q, [0.08, 0.06, 0.05])),
    p(GEO.torus, null, [0, -0.42, 0], [0.19, 0.19, 0.7], FLAT, 't'),
    p(GEO.sph, null, [0.3, 0.06, 0.24], [0.07, 0.05, 0.04], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, 0.44, 0], 0.06, [0, 0, 0], 'x'),
  ],
  // Apfelbutzen
  () => [
    p(GEO.sph, APFEL, [0, 0.27, 0], [0.3, 0.15, 0.3]),
    p(GEO.sph, APFEL, [0, -0.3, 0], [0.26, 0.13, 0.26]),
    p(GEO.cyl, CREAM, [0, -0.02, 0], [0.12, 0.5, 0.12]),
    ...[-1, 1].map((s) => p(GEO.sph, INK, [s * 0.04, -0.02 + s * 0.06, 0.11], [0.025, 0.045, 0.02])),
    p(GEO.cyl, WOOD, [0.02, 0.46, 0], [0.025, 0.14, 0.025], [0, 0, -0.2]),
    p(GEO.sph, null, [0.17, 0.5, 0], [0.15, 0.05, 0.08], [0, 0, 0.5], 't'),
    p(GEO.sph, null, [0, 0.04, 0.12], [0.03, 0.05, 0.02], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.5, 0], 0.06, [0, 0, 0], 'x'),
  ],
  // Wäscheklammer
  () => [
    ...[-1, 1].map((s) => p(GEO.box, WOOD, [s * 0.09, -0.02, 0], [0.13, 0.92, 0.14], [0, 0, s * 0.09])),
    ...[-1, 1].map((s) => p(GEO.box, WOOL_D, [s * 0.05, -0.4, 0.075], [0.08, 0.1, 0.02])),
    p(GEO.torus, null, [0, 0.08, 0], [0.2, 0.2, 1.4], [0, 0, 0], 't'),
    p(GEO.sph, null, [0, 0.08, 0.09], 0.06, [0, 0, 0], 'g'),
    p(GEO.octa, null, [0, 0.56, 0], [0.06, 0.08, 0.06], [0, 0, 0], 'x'),
  ],
  // Hustenbonbon im Papier
  () => [
    p(GEO.sph, BONBON, [0, 0, 0], [0.27, 0.27, 0.17]),
    p(GEO.cone, CREAM, [0.4, 0, 0], [0.2, 0.26, 0.09], [0, 0, HP]),
    p(GEO.cone, CREAM, [-0.4, 0, 0], [0.2, 0.26, 0.09], [0, 0, -HP]),
    p(GEO.torus, null, [0, 0, 0], [0.29, 0.29, 0.6], [0, 0, 0], 't'),
    p(GEO.sph, null, [-0.08, 0.08, 0.15], [0.07, 0.04, 0.03], [0, 0, 0.6], 'g'),
    p(GEO.sph, null, [0, -0.4, 0], 0.06, [0, 0, 0], 'x'),
  ],
  // Eiswürfel
  () => [
    p(GEO.box, EIS, [0, 0, 0], [0.5, 0.5, 0.5], [0.35, 0.6, 0.15]),
    p(GEO.box, EIS_L, [0.05, 0.05, 0.05], [0.3, 0.3, 0.42], [0.35, 0.6, 0.15]),
    p(GEO.cone, EIS, [0.05, -0.42, 0], [0.05, 0.2, 0.05], [Math.PI, 0, 0]),
    p(GEO.torus, null, [0, 0.45, 0], [0.11, 0.11, 0.5], [0, 0, 0], 't'),
    p(GEO.octa, null, [0, 0, 0.3], [0.08, 0.11, 0.04], [0, 0, 0], 'g'),
    p(GEO.sph, null, [-0.3, 0.26, 0.1], 0.05, [0, 0, 0], 'x'),
  ],
  // Empfangsbalken: kein Netz
  () => [
    ...[0, 1, 2, 3].map((i) => p(GEO.box, i < 1 ? FUNK_L : FUNK_D, [-0.3 + i * 0.2, -0.4 + (0.2 + i * 0.2) / 2, 0], [0.14, 0.2 + i * 0.2, 0.1])),
    ...[-1, 1].map((s) => p(GEO.box, FIEBER, [-0.2, 0.26, 0.02], [0.36, 0.07, 0.07], [0, 0, s * 0.78])),
    p(GEO.box, null, [0, -0.46, 0], [0.82, 0.07, 0.13], [0, 0, 0], 't'),
    p(GEO.sph, null, [-0.3, -0.3, 0.06], [0.05, 0.08, 0.03], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0.3, 0.48, 0], 0.055, [0, 0, 0], 'x'),
  ],
  // Nesselblatt: gezackt, mit Brennhaaren – nicht anfassen
  () => [
    p(GEO.octa, NESSEL, [0, -0.05, 0], [0.3, 0.45, 0.06]),
    p(GEO.box, NESSEL_L, [0, -0.05, 0.035], [0.03, 0.7, 0.03]),
    ...[-1, 1].flatMap((s) => [[-0.2, 0.19], [0.0, 0.29], [0.18, 0.17]].map(([dy, w]) => p(GEO.octa, NESSEL_D, [s * w, -0.05 + dy, 0], [0.08, 0.07, 0.04], [0, 0, s * 0.6]))),
    ...[-1, 1].map((s) => p(GEO.box, NESSEL_L, [s * 0.1, 0.0, 0.035], [0.2, 0.02, 0.02], [0, 0, s * 0.6])),
    ...[[-0.1, 0.16], [0.12, -0.2], [0.06, 0.22]].map(([x, y]) => p(GEO.cone, CREAM, [x, y, 0.07], [0.012, 0.08, 0.012], FLAT)),
    p(GEO.torus, null, [0, 0.45, 0], [0.09, 0.09, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [-0.1, -0.14, 0.05], [0.06, 0.06, 0.035], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.56, 0], 0.055, [0, 0, 0], 'x'),
  ],
  // Mini-Zwerg mit Laterne
  () => [
    p(GEO.sph, ZWERG_B, [0, -0.32, 0], [0.22, 0.19, 0.18]),
    p(GEO.sph, HAUT, [0, -0.05, 0.02], 0.15),
    p(GEO.cone, BART, [0, -0.24, 0.12], [0.17, 0.3, 0.09], [Math.PI, 0, 0]),
    p(GEO.sph, BART, [0, -0.1, 0.12], [0.16, 0.07, 0.08]),
    p(GEO.sph, 0xe89878, [0, -0.04, 0.17], 0.045),
    ...[-1, 1].map((s) => p(GEO.sph, INK, [s * 0.06, 0.02, 0.15], 0.018)),
    p(GEO.cone, ZWERG_R, [0, 0.25, 0], [0.19, 0.44, 0.19]),
    p(GEO.box, null, [0.28, -0.3, 0.08], [0.09, 0.14, 0.09], [0, 0, 0], 't'),
    p(GEO.cone, null, [0.28, -0.2, 0.08], [0.08, 0.07, 0.08], [0, 0, 0], 't'),
    p(GEO.torus, null, [0, 0.5, 0], [0.07, 0.07, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [0.28, -0.3, 0.13], 0.04, [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.56, 0], 0.05, [0, 0, 0], 'x'),
  ],
  // Zeckenkarte: blaue Karte mit Kerbe und Lupe, die Zecke hängt schon drin
  () => [
    p(GEO.box, KARTE, [0, -0.03, 0], [0.62, 0.8, 0.04]),
    p(GEO.octa, INK, [0.16, -0.38, 0.005], [0.09, 0.16, 0.035]),
    p(GEO.cyl, GLASS, [-0.1, 0.14, 0.025], [0.15, 0.02, 0.15], FLAT),
    p(GEO.sph, ZECKE, [0.16, -0.2, 0.05], [0.1, 0.12, 0.06]),
    p(GEO.sph, ZECKE_D, [0.16, -0.31, 0.05], [0.045, 0.04, 0.04]),
    ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => p(GEO.box, ZECKE_D, [0.16 + s * 0.11, -0.25 + i * 0.05, 0.05], [0.07, 0.014, 0.014], [0, 0, s * (0.5 - i * 0.4)]))),
    p(GEO.torus, null, [-0.1, 0.14, 0.03], [0.16, 0.16, 0.4], [0, 0, 0], 't'),
    p(GEO.torus, null, [0, 0.45, 0], [0.09, 0.09, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [0.18, -0.17, 0.1], 0.035, [0, 0, 0], 'g'),
    p(GEO.sph, null, [-0.22, -0.3, 0.03], 0.045, [0, 0, 0], 'x'),
  ],
  // Miefwolke: kleine Morchel, dahinter steht der Geruch, zwei Fliegen finden das gut
  () => [
    p(GEO.sph, MIEF, [-0.14, 0.12, -0.06], [0.26, 0.2, 0.08]),
    p(GEO.sph, MIEF, [0.18, 0.2, -0.06], [0.22, 0.17, 0.08]),
    p(GEO.sph, MIEF, [0.08, -0.08, -0.06], [0.28, 0.16, 0.08]),
    p(GEO.cyl, STIEL, [0, -0.2, 0.04], [0.08, 0.42, 0.08]),
    p(GEO.sph, MORCHEL, [0, 0.12, 0.04], [0.15, 0.22, 0.15]),
    ...[[-0.07, 0.1], [0.06, 0.18], [0.03, 0.02]].map(([x, y]) => p(GEO.sph, MORCHEL_D, [x, y, 0.17], [0.035, 0.045, 0.025])),
    p(GEO.cyl, STIEL, [0, 0.335, 0.04], [0.045, 0.03, 0.045]),
    p(GEO.sph, SCHLEIM, [0.1, -0.06, 0.12], [0.03, 0.07, 0.03]),
    ...[[0.34, -0.02], [-0.33, 0.34]].flatMap(([x, y]) => [
      p(GEO.sph, INK, [x, y, 0.06], [0.045, 0.035, 0.035]),
      p(GEO.sph, FLUEGEL, [x - 0.02, y + 0.04, 0.06], [0.05, 0.012, 0.03], [0, 0, 0.5]),
      p(GEO.sph, FLUEGEL, [x + 0.03, y + 0.04, 0.06], [0.05, 0.012, 0.03], [0, 0, -0.5]),
    ]),
    p(GEO.torus, null, [0, -0.42, 0.04], [0.15, 0.15, 0.8], FLAT, 't'),
    p(GEO.sph, null, [0.3, 0.4, 0], [0.08, 0.06, 0.05], [0, 0, 0], 'g'),
    p(GEO.sph, null, [-0.38, 0.02, 0], [0.06, 0.045, 0.04], [0, 0, 0], 'x'),
  ],
  // Blutstropfen: der Stechrüssel steckt noch drin
  () => [
    p(GEO.sph, BLUT, [0, -0.16, 0], [0.3, 0.3, 0.19]),
    p(GEO.cone, BLUT, [0, 0.19, 0], [0.22, 0.44, 0.14]),
    p(GEO.sph, CHILI_L, [-0.12, -0.1, 0.15], [0.05, 0.1, 0.03], [0, 0, 0.3]),
    p(GEO.cone, INK, [0.3, 0.16, 0.06], [0.03, 0.44, 0.03], [0, 0, 2.2]),
    p(GEO.sph, MUECKE, [0.48, 0.3, 0.06], [0.07, 0.06, 0.06]),
    ...[-1, 1].map((s) => p(GEO.sph, FLUEGEL, [0.5, 0.38, 0.06 + s * 0.04], [0.11, 0.015, 0.04], [0, 0, 0.9])),
    p(GEO.torus, null, [0, 0.46, 0], [0.09, 0.09, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [0.08, -0.2, 0.17], [0.07, 0.09, 0.03], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.56, 0], [0.045, 0.06, 0.045], [0, 0, 0], 'x'),
  ],
  // Stöpsel an Kette, ein Haar hängt immer dran
  () => [
    p(GEO.cyl, INK, [0, -0.2, 0], [0.31, 0.2, 0.31]),
    p(GEO.cyl, INK, [0, -0.37, 0], [0.25, 0.14, 0.25]),
    p(GEO.cyl, CHROM, [0, -0.085, 0], [0.2, 0.03, 0.2]),
    ...[0, 1, 2, 3].map((i) => p(GEO.sph, CHAIN, [0.03 + i * 0.045, 0.2 + i * 0.095, 0], 0.045)),
    p(GEO.torus, HAAR, [-0.26, -0.2, 0.2], [0.09, 0.12, 0.35], [0, 0.5, 0.3]),
    p(GEO.torus, HAAR, [-0.2, -0.36, 0.18], [0.07, 0.07, 0.35], [0.3, 0.2, 0]),
    p(GEO.torus, null, [0, 0.03, 0], [0.11, 0.11, 0.6], [0, 0, 0], 't'),
    p(GEO.torus, null, [0, -0.2, 0], [0.315, 0.315, 0.35], FLAT, 't'),
    p(GEO.sph, null, [0.2, -0.3, 0.26], [0.035, 0.055, 0.035], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, -0.52, 0], 0.05, [0, 0, 0], 'x'),
  ],
  // Buttertoast: fällt garantiert auf die Butterseite
  () => [
    p(GEO.box, KRUSTE, [0, -0.1, 0], [0.7, 0.6, 0.11]),
    ...[-1, 1].map((s) => p(GEO.sph, KRUSTE, [s * 0.17, 0.2, 0], [0.2, 0.15, 0.055])),
    p(GEO.box, TOAST, [0, -0.1, 0], [0.58, 0.5, 0.135]),
    ...[-1, 1].map((s) => p(GEO.sph, TOAST, [s * 0.17, 0.18, 0], [0.15, 0.11, 0.0675])),
    p(GEO.box, BUTTER, [0.04, -0.08, 0.08], [0.24, 0.2, 0.05], [0, 0, 0.3]),
    p(GEO.sph, BUTTER, [-0.1, -0.24, 0.07], [0.09, 0.06, 0.02]),
    p(GEO.torus, null, [0, 0.43, 0], [0.09, 0.09, 0.5], [0, 0, 0], 't'),
    p(GEO.sph, null, [0.08, -0.04, 0.115], [0.05, 0.035, 0.02], [0, 0, 0.3], 'g'),
    p(GEO.sph, null, [0, -0.5, 0], 0.05, [0, 0, 0], 'x'),
  ],
  // Mini-Schote: klein, rot, gemein – unten züngelt ein Flämmchen
  () => [
    p(GEO.sph, CHILI, [-0.06, 0.12, 0], [0.17, 0.24, 0.14], [0, 0, 0.25]),
    p(GEO.sph, CHILI, [0.03, -0.12, 0], [0.13, 0.2, 0.11], [0, 0, 0.55]),
    p(GEO.cone, CHILI, [0.17, -0.31, 0], [0.08, 0.24, 0.07], [0, 0, 0.9 + Math.PI]),
    p(GEO.sph, CHILI_L, [-0.12, 0.14, 0.12], [0.03, 0.1, 0.02], [0, 0, 0.25]),
    p(GEO.half, CHILI_G, [-0.11, 0.3, 0], [0.15, 0.09, 0.13], [0, 0, 0.25]),
    p(GEO.cyl, CHILI_G, [-0.15, 0.4, 0], [0.03, 0.14, 0.03], [0, 0, 0.3]),
    p(GEO.cone, FLAMME, [0.33, -0.3, 0], [0.07, 0.2, 0.05]),
    p(GEO.cone, FLAMME_L, [0.33, -0.33, 0.03], [0.04, 0.12, 0.03]),
    p(GEO.torus, null, [-0.17, 0.48, 0], [0.07, 0.07, 0.5], [0, 0, 0], 't'),
    p(GEO.cone, null, [0.4, -0.38, 0], [0.04, 0.11, 0.035], [0, 0, 0], 'g'),
    p(GEO.cone, null, [0.26, -0.44, 0], [0.035, 0.09, 0.03], [0, 0, 0], 'x'),
  ],
  // Gummistiefel: steht gelb im grauen Matsch
  () => [
    p(GEO.cyl, STIEFEL, [-0.08, 0.04, 0], [0.15, 0.5, 0.15]),
    p(GEO.sph, STIEFEL, [0.07, -0.25, 0], [0.26, 0.13, 0.15]),
    p(GEO.box, INK, [0.06, -0.37, 0], [0.5, 0.05, 0.27]),
    p(GEO.box, INK, [-0.13, -0.4, 0], [0.12, 0.06, 0.27]),
    p(GEO.sph, MATSCH, [0, -0.44, 0], [0.47, 0.06, 0.3]),
    p(GEO.sph, MATSCH_L, [0.3, -0.38, 0.12], [0.1, 0.05, 0.08]),
    p(GEO.sph, MATSCH_D, [-0.3, -0.4, 0.1], [0.08, 0.05, 0.07]),
    p(GEO.sph, MATSCH, [0.12, -0.2, 0.14], [0.05, 0.04, 0.02]),
    p(GEO.torus, null, [-0.08, 0.29, 0], [0.16, 0.16, 0.7], FLAT, 't'),
    p(GEO.torus, null, [-0.08, 0.42, 0], [0.08, 0.08, 0.5], [0, 0, 0], 't'),
    p(GEO.octa, null, [0.36, -0.28, 0.1], 0.04, [0, 0, 0], 'g'),
    p(GEO.octa, null, [-0.34, -0.26, 0.08], 0.035, [0, 0, 0], 'x'),
  ],
  // Brausekopf: es kommt nur kalt, ein Tropfen ist schon gefroren
  () => [
    p(GEO.cyl, CHROM, [0, 0.18, 0], [0.4, 0.09, 0.4]),
    p(GEO.half, CHROM, [0, 0.22, 0], [0.26, 0.13, 0.26]),
    p(GEO.cyl, CHROM_D, [0, 0.13, 0], [0.34, 0.02, 0.34]),
    p(GEO.cyl, CHROM, [0, 0.38, 0], [0.045, 0.12, 0.045]),
    ...[-0.26, -0.13, 0, 0.13, 0.26].map((x, i) => p(GEO.cyl, WASSER, [x, 0.12 - (0.3 + (i % 2) * 0.1) / 2, 0.02], [0.018, 0.3 + (i % 2) * 0.1, 0.018])),
    ...[-0.26, 0, 0.26].map((x) => p(GEO.sph, WASSER_L, [x, -0.3, 0.02], [0.035, 0.05, 0.035])),
    p(GEO.octa, EIS, [0.13, -0.4, 0.02], [0.05, 0.07, 0.05]),
    p(GEO.torus, null, [0, 0.47, 0], [0.08, 0.08, 0.5], [0, 0, 0], 't'),
    p(GEO.torus, null, [0, 0.18, 0], [0.405, 0.405, 0.4], FLAT, 't'),
    p(GEO.sph, null, [-0.13, -0.42, 0.02], [0.035, 0.05, 0.035], [0, 0, 0], 'g'),
    p(GEO.octa, null, [0, -0.52, 0.02], [0.04, 0.055, 0.04], [0, 0, 0], 'x'),
  ],
  // Sanduhr im Wartekreis: gleich fertig, wirklich
  () => [
    p(GEO.cone, GLASS, [0, 0.14, 0], [0.2, 0.28, 0.2], [Math.PI, 0, 0]),
    p(GEO.cone, SAND, [0, -0.14, 0], [0.2, 0.28, 0.2]),
    p(GEO.cone, SAND, [0, 0.05, 0], [0.075, 0.1, 0.075], [Math.PI, 0, 0]),
    ...around(3, (a) => p(GEO.cyl, WOOD, [Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2], [0.014, 0.58, 0.014]), 0.5),
    ...around(8, (a, i) => p(GEO.sph, i > 4 ? BALKEN : FUNK_L, [Math.sin(a) * 0.43, Math.cos(a) * 0.43, -0.02], 0.028 + i * 0.006), 0.39),
    ...[-1, 1].map((s) => p(GEO.cyl, null, [0, s * 0.3, 0], [0.24, 0.05, 0.24], [0, 0, 0], 't')),
    p(GEO.cyl, null, [0, 0, 0], [0.014, 0.1, 0.014], [0, 0, 0], 'g'),
    p(GEO.sph, null, [0, 0.38, 0], 0.045, [0, 0, 0], 'x'),
  ],
  // Mini-Wecker: klingelt in fünf Minuten wieder
  () => [
    p(GEO.cyl, CLOCK, [0, -0.06, 0], [0.36, 0.2, 0.36], FLAT),
    p(GEO.cyl, CREAM, [0, -0.06, 0.1], [0.29, 0.03, 0.29], FLAT),
    p(GEO.box, INK, [0.045, 0.02, 0.125], [0.03, 0.2, 0.015], [0, 0, -0.5]),
    p(GEO.box, INK, [-0.04, -0.12, 0.125], [0.035, 0.14, 0.015], [0, 0, -0.5]),
    ...[-1, 1].map((s) => p(GEO.half, GLOCKE, [s * 0.22, 0.27, 0], [0.15, 0.13, 0.15], [0, 0, -s * 0.5])),
    p(GEO.cyl, INK, [0, 0.33, 0], [0.018, 0.1, 0.018]),
    p(GEO.sph, INK, [0, 0.39, 0], [0.06, 0.04, 0.04]),
    ...[-1, 1].map((s) => p(GEO.sph, INK, [s * 0.22, -0.4, 0], [0.06, 0.08, 0.06])),
    p(GEO.torus, null, [0, -0.06, 0.1], [0.305, 0.305, 0.45], [0, 0, 0], 't'),
    p(GEO.sph, null, [0, -0.06, 0.13], 0.04, [0, 0, 0], 'g'),
    ...[-1, 1].map((s) => p(GEO.sph, null, [s * 0.46, 0.34, 0], [0.02, 0.07, 0.02], [0, 0, -s * 1.0], 'x')),
  ],
];

// ---------------------------------------------------------------------------------------------
// Benannte Gegenstände (Item-Ausbau 10.12.): eigene Modelle für jede benannte Waffe (src/config.ts WEAPONS,
// Index = weaponId) und jede benannte Ausrüstung (NAMED_GEAR). Sie hängen hinten an den Tabellen oben:
// Waffe weaponId → WEAPONS[NAMED_BASE + weaponId], Ausrüstung named → Tabelle ihres Platzes, Index NAMED_BASE + Seltenheit.
// Gleiches Maß wie oben (Griff im Ursprung, Stiel nach +y, etwa 1 lang). Farbe null = Seltenheitsfarbe.
// ---------------------------------------------------------------------------------------------
export const NAMED_BASE = BOSSES.length;
/** Modell-Index der benannten Waffe weaponId (für createItem(0, …)). */
export const namedWeaponModel = (weaponId) => NAMED_BASE + weaponId;
/** Platz (1..3) und Modell-Index der benannten Ausrüstung (NAMED_GEAR: je Platz vier Stück, nach Seltenheit). */
export const namedGearModel = (named) => (named >= 12
  ? { slot: 1 + Math.floor((named - 12) / 2), model: NAMED_BASE + 4 + ((named - 12) % 2) } // Unikate: je Platz zwei, hinter den vier alten
  : { slot: 1 + Math.floor(named / 4), model: NAMED_BASE + (named % 4) });

const STEEL = 0xc9d0da, STEEL_D = 0x8a93a6, LEATHER = 0x7a4a2a, GOLDC = 0xffcf3a, RUBY = 0xe0303a, JADE = 0x3fcf8e;
// Bausteine für Waffen
const grip = (len = 0.32, col = LEATHER, r = 0.042) => [p(GEO.cyl, col, [0, len / 2, 0], [r, len, r]), p(GEO.sph, col, [0, 0, 0], r * 1.5)];
const guard = (y, w, col = STEEL_D, d = 0.07) => p(GEO.box, col, [0, y, 0], [w, 0.06, d]);
const blade = (y0, len, w, col = STEEL, tip = true) => [
  p(GEO.box, col, [0, y0 + len / 2, 0], [w, len, 0.035]),
  ...(tip ? [p(GEO.cone, col, [0, y0 + len + w * 0.45, 0], [w * 0.71, w * 0.9, 0.025], [0, Math.PI / 4, 0])] : []),
];
const gem = (pos, s, col, tag = 'g') => p(GEO.octa, col, pos, [s, s * 1.3, s], [0, 0, 0], tag);
const W = (parts, sparkY = 0.75, r = 0.34) => () => ({ parts, spark: { c: [0, sparkY, 0], r } });

const NAMED_WEAPONS = [
  // 0 Holzschwert
  W([...grip(0.28, 0x6b4426), guard(0.3, 0.34, 0x8a5a36), ...blade(0.33, 0.55, 0.12, 0xc89a5e), p(GEO.box, 0x9a6a3a, [0, 0.6, 0.02], [0.03, 0.45, 0.01])]),
  // 1 Steinkeule
  W([...grip(0.42, 0x8a5a36, 0.05), p(GEO.ico ?? GEO.sph, 0x8f95aa, [0, 0.66, 0], [0.2, 0.26, 0.2]), ...around(4, (a) => p(GEO.sph, 0x6f7590, [Math.sin(a) * 0.17, 0.7, Math.cos(a) * 0.17], 0.07)), p(GEO.torus, 0x5a3a20, [0, 0.43, 0], [0.07, 0.07, 0.4], FLAT)]),
  // 2 Kochlöffel
  W([p(GEO.cyl, 0xd9a760, [0, 0.36, 0], [0.035, 0.72, 0.035]), p(GEO.sph, 0xd9a760, [0, 0.86, 0], [0.15, 0.2, 0.05]), p(GEO.sph, 0xb07c42, [0, 0.86, 0.03], [0.11, 0.15, 0.02]), p(GEO.torus, null, [0, 0.12, 0], [0.05, 0.05, 0.6], FLAT, 't')]),
  // 3 Zahnstocher-Speer
  W([p(GEO.cyl, 0xf0d9a0, [0, 0.45, 0], [0.025, 0.9, 0.025]), p(GEO.cone, 0xf0d9a0, [0, 0.97, 0], [0.025, 0.14, 0.025]), p(GEO.cone, 0xf0d9a0, [0, -0.06, 0], [0.025, 0.12, 0.025], [Math.PI, 0, 0]), p(GEO.sph, 0xe04a4e, [0, 0.62, 0], [0.06, 0.03, 0.06])]),
  // 4 Eisenschwert
  W([...grip(0.28), guard(0.3, 0.38), ...blade(0.33, 0.62, 0.11), p(GEO.sph, STEEL_D, [0, 0, 0], 0.06)]),
  // 5 Bumerang
  W([p(GEO.box, 0xd9873a, [0.12, 0.55, 0], [0.42, 0.1, 0.04], [0, 0, 0.5]), p(GEO.box, 0xd9873a, [-0.12, 0.55, 0], [0.42, 0.1, 0.04], [0, 0, -0.5]), p(GEO.box, 0x8a4a1a, [0, 0.48, 0.025], [0.1, 0.06, 0.01]), ...grip(0.42, 0x6b4426, 0.03)]),
  // 6 Dreizack
  W([p(GEO.cyl, 0x4a5a7a, [0, 0.45, 0], [0.03, 0.9, 0.03]), p(GEO.box, STEEL, [0, 0.9, 0], [0.32, 0.05, 0.04]), ...[-0.15, 0, 0.15].map((x) => p(GEO.cone, STEEL, [x, 1.02, 0], [0.035, x ? 0.2 : 0.26, 0.035])), gem([0, 0.82, 0.03], 0.04, 0x4de0ff)]),
  // 7 Kristallstab
  W([p(GEO.cyl, 0x7a5cd6, [0, 0.42, 0], [0.03, 0.84, 0.03]), p(GEO.torus, GOLDC, [0, 0.86, 0], [0.11, 0.11, 0.6]), gem([0, 0.98, 0], 0.09, 0xb98aff, 'm'), gem([0, 0.98, 0], 0.05, 0xe6d4ff)]),
  // 8 Blitzhammer
  W([...grip(0.55, 0x3a3350, 0.035), p(GEO.box, STEEL_D, [0, 0.68, 0], [0.38, 0.2, 0.2]), p(GEO.box, 0xffd23d, [0, 0.68, 0.105], [0.1, 0.16, 0.01], [0, 0, 0.5]), ...[-1, 1].map((s) => p(GEO.box, STEEL, [s * 0.2, 0.68, 0], [0.04, 0.24, 0.24])), gem([0, 0.86, 0], 0.05, 0xfff07a)]),
  // 9 Drachenbogen
  W([p(GEO.torus, 0x8a2a2a, [0, 0.5, 0], [0.42, 0.5, 0.8], [0, 0, 0], 'm'), p(GEO.box, 0x3a2030, [0.0, 0.5, 0], [0.01, 0.95, 0.01]), p(GEO.box, LEATHER, [-0.42, 0.5, 0], [0.07, 0.18, 0.07]), ...[-1, 1].map((s) => p(GEO.cone, 0xe0b040, [-0.25, 0.5 + s * 0.44, 0], [0.05, 0.12, 0.05], [0, 0, s * 0.8])), gem([-0.45, 0.5, 0.04], 0.04, 0xff5a3a)], 0.5),
  // 10 Feuerschwert
  W([...grip(0.28, 0x3a1a10), guard(0.3, 0.36, 0x8a2a1a), ...blade(0.33, 0.6, 0.12, 0xff7a2a), p(GEO.cone, 0xffd84a, [0, 0.7, 0.025], [0.05, 0.4, 0.01], [0, 0, 0], 'g'), p(GEO.cone, 0xff9a2a, [0.06, 0.95, 0], [0.04, 0.2, 0.02], [0, 0, -0.3], 'g')]),
  // 11 Frostaxt
  W([p(GEO.cyl, 0x6f97cc, [0, 0.42, 0], [0.035, 0.84, 0.035]), p(GEO.cyl, 0xbfeaff, [0.14, 0.78, 0], [0.2, 0.04, 0.2], [HP, 0, 0]), p(GEO.box, 0x9fd8f2, [0.06, 0.78, 0], [0.12, 0.14, 0.035]), ...[0, 1].map((i) => p(GEO.cone, 0xe4f6fd, [0.12 + i * 0.1, 0.62, 0], [0.025, 0.1, 0.025], [Math.PI, 0, 0], 'g'))]),
  // 12 Sternenklinge
  W([...grip(0.28, 0x2a2a6a), guard(0.3, 0.4, GOLDC), ...blade(0.33, 0.66, 0.12, 0xdce4ff), ...[0.45, 0.65, 0.85].map((y) => gem([0, y, 0.025], 0.035, 0xfff07a)), p(GEO.octa, GOLDC, [0, 0, 0], [0.07, 0.09, 0.07])]),
  // 13 Donnerkanone
  W([...grip(0.25, 0x3a3350, 0.05), p(GEO.cyl, 0x4a4860, [0, 0.55, 0], [0.13, 0.55, 0.13]), p(GEO.torus, GOLDC, [0, 0.82, 0], [0.13, 0.13, 0.8], FLAT), p(GEO.torus, GOLDC, [0, 0.35, 0], [0.13, 0.13, 0.8], FLAT), p(GEO.cyl, 0x1a1830, [0, 0.83, 0], [0.09, 0.02, 0.09]), gem([0, 0.6, 0.13], 0.045, 0x8ad0ff)]),
  // 14 Phönixstab
  W([p(GEO.cyl, 0x8a2a1a, [0, 0.42, 0], [0.032, 0.84, 0.032]), ...[-1, 1].map((s) => p(GEO.cone, 0xff7a2a, [s * 0.1, 0.92, 0], [0.06, 0.28, 0.02], [0, 0, -s * 0.6])), p(GEO.cone, 0xffd84a, [0, 1.0, 0], [0.06, 0.3, 0.02]), gem([0, 0.86, 0.02], 0.06, RUBY, 'm')]),
  // 15 Krawall-Keule
  W([...grip(0.4, 0xff3d81, 0.045), p(GEO.sph, 0x1fd1b8, [0, 0.72, 0], [0.18, 0.28, 0.18]), ...around(6, (a, i) => p(GEO.cone, GOLDC, [Math.sin(a) * 0.17, 0.62 + (i % 2) * 0.15, Math.cos(a) * 0.17], [0.04, 0.1, 0.04], [Math.cos(a) * HP, 0, -Math.sin(a) * HP])), gem([0, 1.02, 0], 0.06, 0xff3d81)]),
  // 16 Laserschwert (Look kommt aus spezial.js; hier die Katalog-Form)
  W([...grip(0.3, GOLDC, 0.045), gem([0, 0.3, 0.04], 0.04, RUBY, 'm'), p(GEO.cyl, 0xffe0a0, [0, 0.68, 0], [0.04, 0.72, 0.04]), p(GEO.cyl, 0xff5a1a, [0, 0.68, 0], [0.06, 0.74, 0.06], [0, 0, 0], 'g')]),
  // --- neu 17–22: gewöhnlich
  // 17 Gummihammer
  W([...grip(0.46, 0xd9a760, 0.035), p(GEO.cyl, 0xff5c8a, [0, 0.64, 0], [0.13, 0.32, 0.13], [0, 0, HP]), p(GEO.cyl, 0xffd0dc, [0.17, 0.64, 0], [0.135, 0.03, 0.135], [0, 0, HP])]),
  // 18 Nudelholz
  W([p(GEO.cyl, 0xe8c078, [0, 0.55, 0], [0.09, 0.62, 0.09]), p(GEO.cyl, 0xa8682c, [0, 0.12, 0], [0.035, 0.22, 0.035]), p(GEO.cyl, 0xa8682c, [0, 0.98, 0], [0.035, 0.22, 0.035]), p(GEO.sph, 0xf4f1ea, [0.05, 0.6, 0.06], [0.05, 0.12, 0.03])]),
  // 19 Klobürsten-Zepter
  W([p(GEO.cyl, 0xf4f6f8, [0, 0.4, 0], [0.03, 0.8, 0.03]), p(GEO.sph, 0x4d7fe0, [0, 0.92, 0], [0.14, 0.14, 0.14]), ...around(8, (a) => p(GEO.cyl, 0x2a4a9a, [Math.sin(a) * 0.13, 0.92, Math.cos(a) * 0.13], [0.012, 0.12, 0.012], [Math.cos(a) * HP, 0, -Math.sin(a) * HP])), p(GEO.octa, GOLDC, [0, 1.1, 0], [0.04, 0.06, 0.04])]),
  // 20 Fliegenklatsche
  W([p(GEO.cyl, 0x3fa34d, [0, 0.38, 0], [0.025, 0.76, 0.025]), p(GEO.box, 0x58c466, [0, 0.92, 0], [0.32, 0.34, 0.02]), ...[-0.08, 0, 0.08].map((x) => p(GEO.box, 0x2f7a2c, [x, 0.92, 0.012], [0.015, 0.3, 0.005])), p(GEO.sph, 0x1a1a1a, [0.06, 0.98, 0.02], [0.03, 0.02, 0.01])]),
  // 21 Regenschirm (zu)
  W([p(GEO.cyl, 0x3a3350, [0, 0.45, 0], [0.02, 0.9, 0.02]), p(GEO.cone, 0xe2504a, [0, 0.62, 0], [0.11, 0.6, 0.11]), p(GEO.torus, 0x3a3350, [0.05, 0.02, 0], [0.06, 0.06, 0.4]), p(GEO.sph, 0xf4f1ea, [0, 0.95, 0], 0.025)]),
  // 22 Gurkenschwert
  W([...grip(0.26, GURKE_D), guard(0.28, 0.3, 0x3f9a34), p(GEO.sph, GURKE, [0, 0.66, 0], [0.09, 0.38, 0.06]), ...[0.5, 0.66, 0.82].map((y) => p(GEO.sph, SEED, [0, y, 0.05], [0.025, 0.035, 0.01]))]),
  // --- neu 23–28: selten
  // 23 Piratensäbel
  W([...grip(0.26, 0x3a1a10), p(GEO.torus, GOLDC, [0.07, 0.2, 0], [0.12, 0.14, 0.5], [0, 0, 0]), ...blade(0.3, 0.5, 0.13, STEEL, false), p(GEO.cone, STEEL, [0.04, 0.86, 0], [0.09, 0.2, 0.025], [0, Math.PI / 4, -0.35]), p(GEO.sph, 0x1a1a1a, [0, 0.45, 0.03], [0.04, 0.04, 0.01])]),
  // 24 Morgenstern
  W([...grip(0.5, LEATHER, 0.035), p(GEO.sph, STEEL_D, [0, 0.72, 0], 0.15), ...around(8, (a, i) => p(GEO.cone, STEEL, [Math.sin(a) * 0.16, 0.72 + (i % 2 ? 0.08 : -0.08), Math.cos(a) * 0.16], [0.035, 0.1, 0.035], [Math.cos(a) * HP, 0, -Math.sin(a) * HP])), p(GEO.cone, STEEL, [0, 0.9, 0], [0.035, 0.1, 0.035])]),
  // 25 Ninja-Sterne (zwei Sterne am Band)
  W([p(GEO.cyl, 0x1a1a2a, [0, 0.3, 0], [0.012, 0.6, 0.012]), ...[0.66, 0.94].flatMap((y, k) => around(4, (a) => p(GEO.cone, STEEL, [Math.sin(a) * 0.08, y + Math.cos(a) * 0.08, 0], [0.04, 0.14, 0.012], [0, 0, -a + k * 0.4]))), ...[0.66, 0.94].map((y) => p(GEO.cyl, 0x1a1a2a, [0, y, 0], [0.035, 0.03, 0.035], FLAT))], 0.8),
  // 26 Hellebarde
  W([p(GEO.cyl, 0x6b4426, [0, 0.5, 0], [0.028, 1.0, 0.028]), p(GEO.cyl, STEEL, [0.1, 0.92, 0], [0.16, 0.035, 0.16], [HP, 0, 0], 'm'), p(GEO.cone, STEEL, [0, 1.12, 0], [0.04, 0.22, 0.03]), p(GEO.cone, STEEL, [-0.1, 0.92, 0], [0.04, 0.12, 0.03], [0, 0, HP]), p(GEO.box, 0x4d7fe0, [0, 0.78, 0.03], [0.08, 0.1, 0.01])], 0.9),
  // 27 Bienenstachel-Speer
  W([p(GEO.cyl, 0x1a1a1a, [0, 0.42, 0], [0.03, 0.84, 0.03]), ...[0.2, 0.4, 0.6].map((y) => p(GEO.cyl, 0xf5c02c, [0, y, 0], [0.034, 0.08, 0.034])), p(GEO.cone, 0x3a3020, [0, 1.0, 0], [0.06, 0.3, 0.06]), ...[-1, 1].map((s) => p(GEO.sph, 0xd8e8f0, [s * 0.1, 0.82, 0], [0.09, 0.04, 0.02], [0, 0, s * 0.5]))]),
  // 28 Blubberpistole
  W([p(GEO.box, 0x4dc3ff, [0, 0.14, 0], [0.08, 0.28, 0.08], [0, 0, 0.2]), p(GEO.cyl, 0x4dc3ff, [0.12, 0.36, 0], [0.07, 0.36, 0.07], [0, 0, -HP]), p(GEO.sph, 0xff8fbc, [0.0, 0.38, 0], [0.12, 0.1, 0.1]), ...[[0.36, 0.5, 0.06], [0.48, 0.62, 0.045], [0.42, 0.75, 0.035]].map(([x, y, r]) => p(GEO.sph, 0xbfefff, [x, y, 0], r, [0, 0, 0], 'g'))], 0.5),
  // --- neu 29–34: episch
  // 29 Giftdolch
  W([...grip(0.22, 0x2a3a1a), guard(0.24, 0.26, 0x6b7a3e), ...blade(0.27, 0.42, 0.1, 0x9be36b), p(GEO.sph, 0x6bff4a, [0, 0.45, 0.025], [0.03, 0.12, 0.01], [0, 0, 0], 'g'), ...[0.3, 0.5].map((y) => p(GEO.sph, 0x6bff4a, [0.07, y - 0.12, 0], 0.025, [0, 0, 0], 'g'))]),
  // 30 Sturmsense
  W([p(GEO.cyl, 0x3a3350, [0, 0.5, 0], [0.028, 1.0, 0.028]), p(GEO.torus, 0xbfd4ff, [0.2, 0.96, 0], [0.25, 0.25, 0.5], [0, 0, 0.3]), p(GEO.box, STEEL, [0.22, 1.0, 0], [0.42, 0.05, 0.025], [0, 0, -0.2]), ...around(3, (a) => p(GEO.torus, 0xdfe8ff, [0, 0.5 + Math.sin(a) * 0.15, 0], [0.12, 0.12, 0.3], FLAT, 'g'))], 0.8),
  // 31 Kristallbogen
  W([p(GEO.torus, 0x8fe0ff, [0, 0.5, 0], [0.42, 0.5, 0.7], [0, 0, 0], 'm'), p(GEO.box, 0xe4f6fd, [0, 0.5, 0], [0.008, 0.95, 0.008]), ...[-1, 0, 1].map((k) => gem([-0.42 + Math.abs(k) * 0.07, 0.5 + k * 0.3, 0], 0.06, 0x6ff5e0, 'm')), gem([0.05, 0.5, 0], 0.05, 0xffffff)], 0.5),
  // 32 Lavahammer
  W([...grip(0.55, 0x2a1f28, 0.04), p(GEO.box, 0x3a2a30, [0, 0.72, 0], [0.42, 0.24, 0.24]), ...[-1, 1].map((s) => p(GEO.box, 0xff5a1a, [s * 0.16, 0.72, 0.125], [0.06, 0.2, 0.01], [0, 0, 0], 'g')), p(GEO.box, 0xff8a2a, [0, 0.85, 0], [0.3, 0.02, 0.2], [0, 0, 0], 'g')]),
  // 33 Schattenklinge
  W([...grip(0.28, 0x1a1830), guard(0.3, 0.34, 0x4a3a6a), ...blade(0.33, 0.62, 0.1, 0x2a2440), p(GEO.box, 0xb36bff, [0, 0.64, 0.02], [0.02, 0.5, 0.01], [0, 0, 0], 'g'), gem([0, 0, 0], 0.05, 0xb36bff)]),
  // 34 Eiszapfen-Lanze
  W([p(GEO.cyl, 0x6f97cc, [0, 0.35, 0], [0.03, 0.7, 0.03]), p(GEO.cone, 0xbfeaff, [0, 0.92, 0], [0.08, 0.44, 0.08]), ...around(3, (a) => p(GEO.cone, 0xe4f6fd, [Math.sin(a) * 0.07, 0.72, Math.cos(a) * 0.07], [0.03, 0.14, 0.03], [Math.cos(a) * 0.6, 0, -Math.sin(a) * 0.6])), gem([0, 1.18, 0], 0.03, 0xffffff)], 0.85),
  // --- neu 35–40: legendär
  // 35 Galaxie-Schwert
  W([...grip(0.28, 0x1a1840), guard(0.3, 0.42, 0x6a4ad6), ...blade(0.33, 0.68, 0.13, 0x2a2a7a), ...[0.42, 0.58, 0.74, 0.9].map((y, i) => gem([(i % 2 ? 0.025 : -0.025), y, 0.025], 0.025, i % 2 ? 0xff8ad0 : 0x8ad0ff)), p(GEO.torus, 0xb36bff, [0, 0.31, 0], [0.12, 0.12, 0.6], FLAT, 'g')]),
  // 36 Regenbogen-Zepter
  W([p(GEO.cyl, 0xf4f1ea, [0, 0.42, 0], [0.03, 0.84, 0.03]), ...[0xff4b4b, 0xffa23d, 0xffd23d, 0x6be36b, 0x4d7fe0, 0xb36bff].map((c, i) => p(GEO.torus, c, [0, 0.92, 0], [0.2 - i * 0.022, 0.2 - i * 0.022, 0.35], [0, 0, 0], 'g')), gem([0, 0.92, 0], 0.05, 0xffffff, 'm')], 0.9),
  // 37 Drachenzahn-Klinge
  W([...grip(0.28, 0x3a1a10), guard(0.3, 0.4, 0x8a2a2a), p(GEO.cone, 0xf4ead6, [0, 0.66, 0], [0.11, 0.7, 0.05]), ...[0.45, 0.6, 0.75].map((y) => p(GEO.cone, 0xe0d0b0, [0.08, y, 0], [0.025, 0.08, 0.02], [0, 0, -1.2])), gem([0, 0.3, 0.04], 0.05, RUBY)]),
  // 38 Zeitstab
  W([p(GEO.cyl, 0x6a4a2a, [0, 0.4, 0], [0.03, 0.8, 0.03]), p(GEO.cone, 0xe8c060, [0, 0.92, 0], [0.1, 0.14, 0.1], [Math.PI, 0, 0]), p(GEO.cone, 0xe8c060, [0, 1.06, 0], [0.1, 0.14, 0.1]), p(GEO.torus, GOLDC, [0, 0.99, 0], [0.13, 0.13, 0.4], [0, 0, 0]), p(GEO.torus, GOLDC, [0, 0.99, 0], [0.13, 0.13, 0.4], [0, HP, 0]), gem([0, 0.99, 0], 0.03, 0xfff07a)], 0.95),
  // 39 Kraken-Dreizack
  W([p(GEO.cyl, 0x2a6a7a, [0, 0.45, 0], [0.03, 0.9, 0.03]), p(GEO.sph, 0x7a3b8f, [0, 0.9, 0], [0.11, 0.09, 0.1]), ...[-0.14, 0, 0.14].map((x) => p(GEO.cone, 0xb36bd0, [x, 1.05, 0], [0.04, x ? 0.22 : 0.3, 0.04], [0, 0, -x * 1.2])), ...around(4, (a) => p(GEO.sph, 0x9a5ab0, [Math.sin(a) * 0.09, 0.78, Math.cos(a) * 0.09], [0.025, 0.08, 0.025])), gem([0, 0.9, 0.1], 0.035, 0x4de0ff)], 0.95),
  // 40 Monsterkönig-Axt
  W([p(GEO.cyl, 0x2a1f28, [0, 0.45, 0], [0.04, 0.9, 0.04]), ...[-1, 1].map((s) => p(GEO.cyl, GOLDC, [s * 0.15, 0.8, 0], [0.2, 0.04, 0.2], [HP, 0, 0])), ...[-1, 1].map((s) => p(GEO.box, 0xb36bff, [s * 0.14, 0.8, 0.02], [0.08, 0.2, 0.01], [0, 0, 0], 'g')), ...around(5, (a) => p(GEO.cone, GOLDC, [Math.sin(a) * 0.08, 1.0, Math.cos(a) * 0.08], [0.03, 0.1, 0.03])), p(GEO.cyl, GOLDC, [0, 0.95, 0], [0.09, 0.04, 0.09]), gem([0, 1.08, 0], 0.045, RUBY)], 0.85),
  // 41 Blütenzepter (Album): grüner Stiel mit Blättern, große Blüte
  W([p(GEO.cyl, 0x2f8f3a, [0, 0.45, 0], [0.032, 0.9, 0.032]), ...[-1, 1].map((s) => p(GEO.sph, 0x5fce5a, [s * 0.1, 0.45 + s * 0.08, 0], [0.11, 0.035, 0.05], [0, 0, s * 0.6])), ...around(6, (a) => p(GEO.sph, 0xff7ab8, [Math.sin(a) * 0.16, 1.0 + Math.cos(a) * 0.16, 0], [0.1, 0.1, 0.045])), p(GEO.sph, 0xffd23f, [0, 1.0, 0.03], [0.09, 0.09, 0.06]), gem([0, 1.0, 0.09], 0.035, 0xfff07a)]),
  // 42 Ewigkeitsklinge (Unikat): breite Kristallklinge mit Schwingen-Parier und Sternenkern
  W([...grip(0.3, 0x2a1a5a, 0.05), ...[-1, 1].map((s) => p(GEO.cone, 0xff5ad0, [s * 0.2, 0.36, 0], [0.07, 0.34, 0.03], [0, 0, -s * 1.2])), ...blade(0.34, 0.82, 0.18, 0xbafff0), p(GEO.box, 0xff5ad0, [0, 0.75, 0.025], [0.035, 0.7, 0.01], [0, 0, 0], 'g'), ...[0.5, 0.75, 1.0].map((y) => gem([0, y, 0.035], 0.045, 0xffffff)), gem([0, 0.32, 0.06], 0.07, 0x6ff5e0), gem([0, -0.02, 0], 0.07, 0xff5ad0)], 0.95, 0.42),
  // 43 Weltenhammer (Unikat): riesiger Sternenhammer mit Ring
  W([...grip(0.62, 0x1c1048, 0.045), p(GEO.box, 0x3a2390, [0, 0.8, 0], [0.52, 0.32, 0.32]), ...[-1, 1].map((s) => p(GEO.box, GOLDC, [s * 0.27, 0.8, 0], [0.07, 0.38, 0.38])), ...[-1, 1].map((s) => p(GEO.octa, 0x6ff5e0, [s * 0.37, 0.8, 0], [0.09, 0.13, 0.09], [0, 0, 0], 'g')), p(GEO.torus, 0xff5ad0, [0, 0.8, 0], [0.34, 0.34, 0.5], [HP, 0.4, 0], 'g'), gem([0, 0.8, 0.18], 0.09, 0xff5ad0), gem([0, 1.04, 0], 0.07, 0xffffff)], 0.85, 0.45),
];

// Benannte Helme, Rüstungen, Talismane (NAMED_GEAR 0–3, 4–7, 8–11), je Seltenheit 0..3.
const NAMED_HELMETS = [
  // Topfhelm: Kochtopf mit Griffen
  ({ cap: c }) => ({
    parts: [p(GEO.cyl, 0xa3a1ba, [0, c * 0.5 + 0.02, 0], [1.06, c + 0.06, 1.06]), p(GEO.torus, 0x7c7a94, [0, 0.04, 0], [1.08, 1.08, 0.7], FLAT), ...[-1, 1].map((s) => p(GEO.box, 0x4a4660, [s * 1.18, c * 0.75, 0], [0.22, 0.08, 0.14])), p(GEO.sph, 0x4a4660, [0, c + 0.1, 0], [0.16, 0.08, 0.16])],
    lift: 0.12 - c * 0.15,
    spark: { c: [0, c * 0.7, 0], r: 1.45 },
  }),
  // Wikingerhelm: Kuppel mit Hörnern und Nasenschutz
  ({ cap: c }) => ({
    parts: [dome(0x9aa3b5, c), p(GEO.torus, 0x7a4a2a, [0, 0.03, 0], [K, K, 0.9], FLAT), p(GEO.box, 0x8a93a6, [0, 0.0, K], [0.16, 0.42, 0.06]), ...[-1, 1].map((s) => p(GEO.cone, 0xf4ead6, [s * 1.05, topOf(c) * 0.55, 0], [0.16, 0.7, 0.16], [0, 0, -s * 0.9])), p(GEO.box, null, [0, topOf(c) * 0.98, 0], [0.12, 0.08, 1.4], [0, 0, 0], 't')],
    lift: 0,
    spark: { c: [0, c * 0.7, 0], r: 1.5 },
  }),
  // Ritterhelm: Topf mit Visier-Schlitz und Federbusch
  ({ cap: c }) => ({
    parts: [dome(0xc9d0da, c), p(GEO.cyl, 0xc9d0da, [0, -0.1, 0], [1.08, 0.3, 1.08]), p(GEO.box, 0x1a1a2a, [0, 0.12, 1.06], [0.9, 0.08, 0.05]), p(GEO.box, null, [0, topOf(c) * 0.5, 1.02], [0.1, topOf(c) * 0.9, 0.06], [0.2, 0, 0], 't'), ...[0, 1, 2].map((i) => p(GEO.sph, 0xe2504a, [0, topOf(c) + 0.12 + i * 0.08, -0.25 - i * 0.18], [0.12, 0.16, 0.2], [0.5, 0, 0])), p(GEO.sph, null, [0, topOf(c) * 0.6, 1.05], 0.08, [0, 0, 0], 'g')],
    lift: 0.25,
    spark: { c: [0, c * 0.7, 0], r: 1.5 },
  }),
  // Drachenkrone: goldene Krone mit Zacken, Juwelen und kleinen Flügeln
  ({ cap: c }) => ({
    parts: [p(tube(1.1, 1.05, 0.45), GOLDC), ...around(7, (a) => p(GEO.cone, GOLDC, [Math.sin(a) * 1.08, 0.62, Math.cos(a) * 1.08], [0.13, 0.36, 0.13])), ...around(7, (a, i) => p(GEO.octa, i % 2 ? RUBY : JADE, [Math.sin(a) * 1.11, 0.22, Math.cos(a) * 1.11], [0.08, 0.11, 0.05], [0, a, 0], 'g')), ...[-1, 1].map((s) => p(GEO.cone, 0xff8a2a, [s * 1.2, 0.35, -0.2], [0.12, 0.5, 0.05], [0, 0, -s * 1.1])), p(GEO.octa, null, [0, 0.9, 1.05], [0.1, 0.14, 0.06], [0, 0, 0], 'x')],
    lift: 0.45 - c * 0.08,
    spark: { c: [0, 0.6, 0], r: 1.4 },
  }),
  // Götterkrone (Unikat)
  ({ cap: c }) => ({
    parts: [p(tube(1.12, 1.06, 0.4), 0xbafff0), ...around(9, (a, i) => p(GEO.cone, i % 2 ? 0xff5ad0 : GOLDC, [Math.sin(a) * 1.1, 0.7 + (i % 2) * 0.12, Math.cos(a) * 1.1], [0.12, 0.62, 0.12])), ...around(9, (a) => p(GEO.octa, 0x6ff5e0, [Math.sin(a) * 1.13, 0.2, Math.cos(a) * 1.13], [0.09, 0.13, 0.06], [0, a, 0], 'g')), p(GEO.torus, 0xfff0a0, [0, 1.5, 0], [0.75, 0.75, 0.6], FLAT, 'g')],
    lift: 0.5 - c * 0.08,
    spark: { c: [0, 0.8, 0], r: 1.5 },
  }),
  // Sternenhelm (Unikat)
  ({ cap: c }) => ({
    parts: [dome(0x3a2390, c), p(GEO.torus, GOLDC, [0, 0.03, 0], [K, K, 1.4], FLAT), p(GEO.octa, 0xfff0a0, [0, topOf(c) + 0.35, 0], [0.34, 0.5, 0.2], [0, 0, 0], 'g'), ...[-1, 1].map((s) => p(GEO.cone, 0xff5ad0, [s * 1.25, topOf(c) * 0.6, -0.15], [0.22, 0.95, 0.08], [0, 0, -s * 1.0])), ...around(6, (a) => p(GEO.octa, 0x6ff5e0, [Math.sin(a) * 0.95, topOf(c) * 0.55, Math.cos(a) * 0.95], 0.1, [0, a, 0], 'g'))],
    lift: 0.2,
    spark: { c: [0, c * 0.7, 0], r: 1.6 },
  }),
];
const NAMED_ARMORS = [
  // Kartonpanzer: Pappkarton mit Klebeband
  ({ taper: t, h }) => ({
    parts: [p(tube(t * 1.04, 1.06, h), 0xc89a5e), p(GEO.box, 0xe8d8a0, [0, h * 0.5, (1 + t) * 0.53], [0.22, h, 0.03]), p(GEO.box, 0x8a6a3a, [0.3, h * 0.65, (1 + t) * 0.52], [0.22, 0.12, 0.02], [0, 0, 0.3]), p(HEM, null, [0, h, 0], [t * 1.06, t * 1.06, 1.2], FLAT, 't')],
  }),
  // Kettenhemd: Ringe und Gürtel
  ({ taper: t, h }) => ({
    parts: [p(tube(t * 1.04, 1.06, h), 0x9aa3b5), ...[0.2, 0.45, 0.7].map((f) => p(HEM, 0x7c7a94, [0, h * f, 0], [1 + (t - 1) * f + 0.06, 1 + (t - 1) * f + 0.06, 1], FLAT)), p(HEM, 0x7a4a2a, [0, h * 0.08, 0], [1.08, 1.08, 2], FLAT), p(GEO.box, GOLDC, [0, h * 0.08, 1.1], [0.2, 0.14, 0.05])],
  }),
  // Ritterpanzer: glänzender Brustpanzer mit Wappen
  ({ taper: t, h }) => ({
    parts: [p(tube(t * 1.05, 1.07, h), 0xc9d0da), p(GEO.sph, 0xdce4ee, [0, h * 0.55, (1 + t) * 0.5], [0.55, h * 0.45, 0.12]), p(GEO.box, 0x4d7fe0, [0, h * 0.55, (1 + t) * 0.5 + 0.1], [0.3, 0.34, 0.03]), p(GEO.octa, GOLDC, [0, h * 0.58, (1 + t) * 0.5 + 0.12], [0.08, 0.12, 0.03]), ...[-1, 1].map((s) => p(GEO.sph, 0xc9d0da, [s * t * 1.05, h, 0], [0.35, 0.22, 0.35])), p(HEM, null, [0, h, 0], [t * 1.07, t * 1.07, 1.5], FLAT, 't')],
  }),
  // Drachenschuppen-Panzer: Schuppen in Reihen, goldener Kragen
  ({ taper: t, h }) => {
    const R = (y) => 1 + ((t - 1) * y) / h;
    return {
      parts: [
        p(tube(t * 1.05, 1.07, h), 0x8a2a2a),
        ...[0.15, 0.4, 0.65].flatMap((f, k) => around(10, (a) => p(GEO.sph, k % 2 ? 0xd9482a : 0xb03020, [Math.sin(a) * R(h * f) * 1.08, h * f, Math.cos(a) * R(h * f) * 1.08], [0.22, 0.16, 0.06], [-0.3, a, 0]), k * 0.3)),
        p(HEM, GOLDC, [0, h, 0], [t * 1.1, t * 1.1, 2], FLAT),
        p(GEO.octa, null, [0, h * 0.5, R(h * 0.5) * 1.16], [0.12, 0.16, 0.06], [0, 0, 0], 'x'),
      ],
    };
  },
  // Titanenrüstung (Unikat)
  ({ taper: t, h }) => ({
    parts: [p(tube(t * 1.08, 1.1, h), 0x3a2390), ...[-1, 1].map((s) => p(GEO.sph, GOLDC, [s * t * 1.12, h, 0], [0.55, 0.38, 0.55])), ...[-1, 1].map((s) => p(GEO.cone, 0x6ff5e0, [s * t * 1.4, h + 0.3, 0], [0.16, 0.5, 0.16], [0, 0, -s * 0.6], 'g')), p(HEM, GOLDC, [0, h * 0.1, 0], [1.12, 1.12, 2.4], FLAT), p(HEM, GOLDC, [0, h, 0], [t * 1.12, t * 1.12, 2.4], FLAT), p(GEO.octa, 0xff5ad0, [0, h * 0.55, (1 + t) * 0.56], [0.26, 0.34, 0.1], [0, 0, 0], 'g')],
  }),
  // Phönixpanzer (Unikat)
  ({ taper: t, h }) => ({
    parts: [p(tube(t * 1.06, 1.08, h), 0xd8301a), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => p(GEO.cone, i ? 0xffc23a : 0xff7a1a, [s * (t * 1.15 + i * 0.16), h * (1 - i * 0.22) + 0.15, -0.2], [0.14, 0.75 - i * 0.14, 0.05], [0, 0, -s * (0.55 + i * 0.3)], 'g'))), p(GEO.sph, GOLDC, [0, h * 0.55, (1 + t) * 0.52], [0.34, h * 0.34, 0.1]), p(GEO.octa, 0xfff0a0, [0, h * 0.55, (1 + t) * 0.52 + 0.12], [0.14, 0.2, 0.06], [0, 0, 0], 'g'), p(HEM, GOLDC, [0, h, 0], [t * 1.1, t * 1.1, 2], FLAT)],
  }),
];
const NAMED_TALISMANS = [
  // Hufeisen
  () => [p(GEO.torus, 0x8a93a6, [0, -0.05, 0], [0.34, 0.38, 1.2], [0, 0, Math.PI], 'm'), ...[-1, 1].map((s) => p(GEO.sph, 0x4a4660, [s * 0.24, -0.25, 0.05], 0.04)), p(GEO.sph, null, [0, 0.3, 0], 0.05, [0, 0, 0], 't')],
  // Kleeblatt
  () => [...around(4, (a) => p(GEO.sph, 0x3fcf5e, [Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0], [0.16, 0.16, 0.05])), p(GEO.cyl, 0x2f8a3a, [0.08, -0.3, 0], [0.025, 0.22, 0.025], [0, 0, 0.4]), p(GEO.sph, null, [0, 0, 0.05], 0.06, [0, 0, 0], 't')],
  // Kristallherz
  () => [...[-1, 1].map((s) => p(GEO.sph, 0xff6ab0, [s * 0.13, 0.08, 0], [0.18, 0.18, 0.09])), p(GEO.cone, 0xff6ab0, [0, -0.15, 0], [0.26, 0.34, 0.09], [Math.PI, Math.PI / 4, 0]), p(GEO.octa, 0xffd0ea, [0.08, 0.12, 0.08], [0.05, 0.07, 0.03], [0, 0, 0], 'g'), p(GEO.torus, null, [0, 0.36, 0], [0.06, 0.06, 0.4], [0, 0, 0], 't')],
  // Sonnenamulett
  () => [p(GEO.cyl, GOLDC, [0, 0, 0], [0.22, 0.06, 0.22], FLAT), ...around(10, (a) => p(GEO.cone, GOLDC, [Math.sin(a) * 0.3, Math.cos(a) * 0.3, 0], [0.05, 0.14, 0.03], [0, 0, -a])), p(GEO.sph, 0xff8a2a, [0, 0, 0.04], [0.12, 0.12, 0.04], [0, 0, 0], 'g'), p(GEO.octa, null, [0, 0, 0.07], [0.05, 0.07, 0.03], [0, 0, 0], 'x')],
  // Auge der Ewigkeit (Unikat)
  () => [p(GEO.sph, 0xf4f8ff, [0, 0, 0], [0.34, 0.22, 0.1]), p(GEO.sph, 0x6a2ad9, [0, 0, 0.08], [0.15, 0.15, 0.06]), p(GEO.sph, 0xff5ad0, [0, 0, 0.13], [0.07, 0.1, 0.03], [0, 0, 0], 'g'), p(GEO.torus, GOLDC, [0, 0, 0], [0.38, 0.27, 0.8]), ...around(8, (a) => p(GEO.cone, 0x6ff5e0, [Math.sin(a) * 0.46, Math.cos(a) * 0.36, 0], [0.05, 0.16, 0.03], [0, 0, -a], 'g'))],
  // Weltenkern (Unikat)
  () => [p(GEO.ico ?? GEO.sph, 0x6ff5e0, [0, 0, 0], [0.22, 0.22, 0.22], [0.3, 0.4, 0], 'g'), p(GEO.torus, GOLDC, [0, 0, 0], [0.42, 0.42, 0.5], [1.1, 0.3, 0]), p(GEO.torus, 0xff5ad0, [0, 0, 0], [0.4, 0.4, 0.5], [-0.9, -0.5, 0]), ...around(4, (a) => p(GEO.octa, 0xfff0a0, [Math.sin(a) * 0.42, Math.cos(a) * 0.42, 0], 0.07, [0, 0, 0], 'x'))],
];
// --- Beute der Welten ab Nummer 6: vier Bosse je Welt, je Platz ein Modell, VOR den benannten Gegenständen eingefügt,
// damit NAMED_BASE (= BOSSES.length) dahinter liegt. Ohne eigenes Modell: neutrale Standard-Form in der Farbe der Welt.
const standardBeute = (hex) => ({
  waffe: () => ({ parts: [p(GEO.cyl, WOOD, [0, 0.3, 0], [0.045, 0.6, 0.045]), p(GEO.sph, hex, [0, 0.72, 0], [0.2, 0.2, 0.2])], spark: { c: [0, 0.72, 0], r: 0.34 } }),
  helm: ({ cap: c }) => ({ parts: [dome(hex, c), p(GEO.torus, 0xffffff, [0, 0.02, 0], [K, K, 0.8], FLAT)] }),
  ruestung: ({ taper: t, h }) => ({ parts: [p(tube(t * 1.02, 1.02, h), hex)] }),
  talisman: () => [p(GEO.sph, hex, [0, 0, 0], [0.4, 0.4, 0.12]), p(GEO.sph, null, [0, 0, 0.07], [0.12, 0.2, 0.06], [0, 0, 0], 'g')],
});
const BEUTE_KIT = { THREE, GEO, PAL, p, around, tube, dome, domePt, topOf, K, FLAT, HP, grip, guard, blade, gem, W, WOOD, STEEL, STEEL_D, LEATHER, GOLDC };
if ([WEAPONS, HELMETS, ARMORS, TALISMANS].some((t) => t.length !== BOSSES_FEST.length)) throw new Error('items.js: Tabellen der festen Bosse haben nicht ' + BOSSES_FEST.length + ' Einträge');
WELTEN.forEach((w, k) => {
  for (let i = 0; i < 4; i++) {
    const std = standardBeute(w.hex);
    let m = {};
    const spec = beuteSpec(k, i);
    if (spec) {
      try { m = spec(BEUTE_KIT) || {}; } catch (e) { warnOnce('beute' + w.id + i, `${w.id}: optik.beute[${i}] fehlerhaft, Standard-Beute gilt: ${e && e.message}`); }
    }
    const pick = (name) => (typeof m[name] === 'function' ? m[name] : std[name]);
    if (Array.isArray(m.nick)) for (let slot = 0; slot < 4; slot++) if (typeof m.nick[slot] === 'string' && m.nick[slot]) NICK[slot][BOSSES_FEST.length + 4 * k + i] = m.nick[slot];
    WEAPONS.push(pick('waffe'));
    HELMETS.push(pick('helm'));
    ARMORS.push(pick('ruestung'));
    TALISMANS.push(pick('talisman'));
  }
});
for (const it of ITEMS) it.nick = NICK[it.slot][it.boss];
WEAPONS.push(...NAMED_WEAPONS);
HELMETS.push(...NAMED_HELMETS);
ARMORS.push(...NAMED_ARMORS);
TALISMANS.push(...NAMED_TALISMANS);

const NECK_TILT = 0.1; // die Kette liegt hinten etwas höher als vorn

function talisman(boss, fit) {
  const parts = TALISMANS[boss]();
  if (!fit.ring) return { parts, spark: null };
  // Anhänger auf die gewünschte Größe bringen und vorn unter die Kette hängen
  const k = fit.size / fit.ring;
  const oy = -Math.sin(NECK_TILT) - 0.36 * k;
  const oz = Math.max(1, fit.out) + 0.03; // fit.out: so weit vorn (in Kettenradien) ist der Körper unter der Kette am dicksten
  const hung = parts.map(([geo, color, pos, scale, rot, tag]) => {
    const s = typeof scale === 'number' ? scale * k : scale.map((v) => v * k);
    return [geo, color, [pos[0] * k, pos[1] * k + oy, pos[2] * k + oz], s, rot, tag];
  });
  hung.push(p(RING, CHAIN, [0, 0, 0], [1, 1, 1], [HP + NECK_TILT, 0, 0]));
  return { parts: hung, spark: null };
}

// ---------------------------------------------------------------------------------------------
// Zusammenbau
// ---------------------------------------------------------------------------------------------
const cache = new Map();
const tmpM = new THREE.Matrix4();
const tmpQ = new THREE.Quaternion();
const tmpE = new THREE.Euler();
const tmpC = new THREE.Color();

function mergeParts(parts, rarityColor, colored) {
  if (!parts.length) return null;
  const list = parts.map(([geo, color, pos, scale, rot]) => {
    const c = geo.index ? geo.toNonIndexed() : geo.clone();
    const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
    tmpQ.setFromEuler(tmpE.set(rot[0], rot[1], rot[2]));
    tmpM.compose(new THREE.Vector3(...pos), tmpQ, new THREE.Vector3(...s));
    c.applyMatrix4(tmpM);
    if (colored) {
      tmpC.setHex(color ?? rarityColor);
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
  return mergeGeometries(list);
}

const sparkGeos = new Map();
function sparkGeo(r) {
  const key = r.toFixed(2);
  let g = sparkGeos.get(key);
  if (!g) {
    const s = Math.max(0.03, r * 0.07);
    g = mergeParts(around(3, (a, i) => p(GEO.octa, 0, [Math.sin(a) * r, (i - 1) * r * 0.35, Math.cos(a) * r], [s, s * 1.4, s])), 0, false);
    sparkGeos.set(key, g);
  }
  return g;
}

const round2 = (v, fallback) => Math.round((Number.isFinite(v) ? v : fallback) * 50) / 50;

/**
 * Baut einen Gegenstand. slot 0..3 (Waffe, Helm, Rüstung, Talisman), boss 0..23, rarity 0..3.
 * fit passt Helm, Rüstung und Talisman an den Träger an (siehe Dateikopf); ohne fit: Katalog-Form.
 */
export function createItem(slot, boss, rarity, fit = {}) {
  slot = Math.min(3, Math.max(0, slot | 0));
  // Über BOSSES.length hinaus: benannte Gegenstände (NAMED_BASE, siehe oben).
  const table = slot === 0 ? WEAPONS : slot === 1 ? HELMETS : slot === 2 ? ARMORS : TALISMANS;
  boss = boss >= 0 && boss < table.length ? boss | 0 : 0; // Tabellen sind lückenlos bis zum letzten Boss; unbekannte Nummern bleiben beim ersten Modell
  const r = Math.min(3, Math.max(0, rarity | 0));
  const f =
    slot === 1 ? { cap: round2(fit.cap, 0.75) }
    : slot === 2 ? { taper: round2(fit.taper, 0.95), h: round2(fit.h, 0.6), drop: round2(fit.drop, 0.5) }
    : slot === 3 ? { ring: fit.ring ? round2(fit.ring, 0) : 0, size: round2(fit.size, 0.2), out: round2(fit.out, 1) }
    : {};
  const key = [slot, boss, r, ...Object.values(f)].join('|');
  let e = cache.get(key);
  if (!e) {
    const def = slot === 0 ? WEAPONS[boss]() : slot === 1 ? HELMETS[boss](f) : slot === 2 ? ARMORS[boss](f) : talisman(boss, f);
    const plain = [];
    const shiny = [];
    for (const part of def.parts) {
      const tag = part[5];
      if ((tag === 'g' && r < 2) || (tag === 'x' && r < 3)) continue;
      (tag === 'g' || tag === 'x' || (tag === 't' && r >= 2) ? shiny : plain).push(part);
    }
    e = { plain: mergeParts(plain, PAL.RARITY[r], true), shiny: mergeParts(shiny, 0, false), lift: def.lift || 0, spark: def.spark || null };
    cache.set(key, e);
  }

  const g = new THREE.Group();
  const put = (geo, material) => {
    const m = new THREE.Mesh(geo, material);
    m.castShadow = true;
    g.add(m);
    return m;
  };
  if (e.plain) put(e.plain, mat(0xffffff, { vertexColors: true, roughness: 0.42, side: THREE.DoubleSide }));
  if (e.shiny) put(e.shiny, metal(PAL.RARITY[r], r === 3 ? 0.85 : 0.5));
  g.userData.lift = e.lift;
  g.userData.spark = null;
  if (r === 3 && e.spark) {
    // Legendär: drei Funken kreisen um das Teil
    const s = put(sparkGeo(e.spark.r), glow(0xfff0a0, 1.2));
    s.position.set(...e.spark.c);
    g.userData.spark = s;
  }
  return g;
}
