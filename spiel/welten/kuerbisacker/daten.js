// Welt 12: Kürbisacker. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "kuerbisacker",
  idx: 12,
  name: "Kürbisacker",
  at: 6000, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xff8a1f, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [{ at: 6250, name: "Windmühle" }],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Vogelscheuchen-Volker", prefix: "Scheuchen", end: false, hp: 0.95, traits: [{ kind: "weak", windows: 3, ms: 3500, factor: 2.6 }] },
    { name: "Laubbläser-Lena", prefix: "Laubbläser", end: false, hp: 1, traits: [{ kind: "tempo", startMs: 25000, startFactor: 1.4, enrageMs: 45000, enrageFactor: 1.3 }] },
    { name: "Laken-Lothar", prefix: "Laken", end: false, hp: 0.9, traits: [{ kind: "shield", share: 0.06, block: 0.85, again: 0.5 }] },
    { name: "Der Kürbiskönig", prefix: "Kürbis", end: true, hp: 1.15, traits: [{ kind: "second", at: 0.5, heal: 0.2, charges: 2 }, { kind: "combo", windowMs: 3000, need: 0.55, factor: 1.6 }] },
  ],
};
