// Welt 10: Dünenmeer. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "duenenmeer",
  idx: 10,
  name: "Dünenmeer",
  at: 5000, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xf0c060, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Sonnenbrand-Sabine", prefix: "Sonnenbrand", end: false, hp: 1, traits: [{ kind: "tempo", startMs: 20000, startFactor: 0.7, enrageMs: 50000, enrageFactor: 1.7 }] },
    { name: "Fata-Morgana-Max", prefix: "Morgana", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 3, ms: 3500, factor: 2.8 }] },
    { name: "Kamel-Kalle", prefix: "Kamel", end: false, hp: 1.05, traits: [{ kind: "shield", share: 0.045, block: 0.75, again: 0.5 }] },
    { name: "Die Sanduhr", prefix: "Sanduhr", end: true, hp: 1.1, traits: [{ kind: "second", at: 0.5, heal: 0.15, charges: 2 }, { kind: "tempo", startMs: 25000, startFactor: 0.8, enrageMs: 35000, enrageFactor: 1.6 }] },
  ],
};
