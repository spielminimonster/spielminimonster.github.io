// Welt 14: Mondbasis. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "mondbasis",
  idx: 14,
  name: "Mondbasis",
  at: 7000, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0x3a7bd8, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Akku-Anton", prefix: "Akku", end: false, hp: 1.05, traits: [{ kind: "tempo", startMs: 20000, startFactor: 1.4, enrageMs: 0, enrageFactor: 1 }] },
    { name: "Meteor-Mia", prefix: "Meteor", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 3, ms: 3000, factor: 2.8 }] },
    { name: "Schwerelos-Sepp", prefix: "Schwerelos", end: false, hp: 1, traits: [{ kind: "combo", windowMs: 3000, need: 0.6, factor: 1.6 }] },
    { name: "Der Käsemond", prefix: "Mond", end: true, hp: 1.2, traits: [{ kind: "combo", windowMs: 3000, need: 0.65, factor: 1.7 }, { kind: "second", at: 0.5, heal: 0.2, charges: 2 }] },
  ],
};
