// Welt 6: Tiefsee. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "tiefsee",
  idx: 6,
  name: "Tiefsee",
  at: 3000, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0x1fd1b8, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [{ at: 3250, name: "Leuchtturm" }],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Admiral Quietsch", prefix: "Quietsch", end: false, hp: 1, traits: [{ kind: "shield", share: 0.04, block: 0.7, again: 0 }] },
    { name: "Wabbel-Wanda", prefix: "Quallen", end: false, hp: 1.1, traits: [{ kind: "combo", windowMs: 3000, need: 0.6, factor: 1.5 }] },
    { name: "Tropf-Tom", prefix: "Tropf", end: false, hp: 0.95, traits: [{ kind: "tempo", startMs: 20000, startFactor: 0.6, enrageMs: 40000, enrageFactor: 1.5 }] },
    { name: "Lampenfieber", prefix: "Lampen", end: true, hp: 1.1, traits: [{ kind: "weak", windows: 4, ms: 2500, factor: 3 }, { kind: "shield", share: 0.03, block: 0.7, again: 0 }] },
  ],
};
