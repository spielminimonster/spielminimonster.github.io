// Welt 11: Zuckerland. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "zuckerland",
  idx: 11,
  name: "Zuckerland",
  at: 5500, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xff8ac8, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Gummi-Gisela", prefix: "Gummi", end: false, hp: 1, traits: [{ kind: "regen", windowMs: 10000, need: 0.75, heal: 0.006 }] },
    { name: "Lolli-Lutz", prefix: "Lolli", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 3, ms: 3000, factor: 2.7 }] },
    { name: "Zuckerwatte-Willi", prefix: "Watte", end: false, hp: 1, traits: [{ kind: "combo", windowMs: 3000, need: 0.6, factor: 1.5 }] },
    { name: "Etagen-Erna", prefix: "Torten", end: true, hp: 1.15, traits: [{ kind: "second", at: 0.66, heal: 0.12, charges: 2 }, { kind: "combo", windowMs: 3000, need: 0.5, factor: 1.6 }] },
  ],
};
