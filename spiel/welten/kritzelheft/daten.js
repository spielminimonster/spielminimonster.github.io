// Welt 7: Kritzelheft. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "kritzelheft",
  idx: 7,
  name: "Kritzelheft",
  at: 3500, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0x5aa0e8, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Radier-Rudi", prefix: "Radier", end: false, hp: 1, traits: [{ kind: "regen", windowMs: 10000, need: 0.8, heal: 0.007 }] },
    { name: "Klecks-Karin", prefix: "Klecks", end: false, hp: 0.95, traits: [{ kind: "shield", share: 0.035, block: 0.65, again: 0.5 }] },
    { name: "Abgabe-Alex", prefix: "Abgabe", end: false, hp: 1, traits: [{ kind: "tempo", startMs: 30000, startFactor: 0.5, enrageMs: 45000, enrageFactor: 1.7 }] },
    { name: "Die Klassenarbeit", prefix: "Klassenarbeits", end: true, hp: 1.1, traits: [{ kind: "second", at: 0.5, heal: 0.15, charges: 2 }, { kind: "weak", windows: 4, ms: 3000, factor: 2.8 }] },
  ],
};
