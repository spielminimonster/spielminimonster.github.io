// Welt 13: Schrottplatz. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "schrottplatz",
  idx: 13,
  name: "Schrottplatz",
  at: 6500, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xff9a1f, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Rostlaube-Rainer", prefix: "Rost", end: false, hp: 1, traits: [{ kind: "regen", windowMs: 9000, need: 0.75, heal: 0.006 }] },
    { name: "Schleuder-Sabine", prefix: "Schleuder", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 4, ms: 2000, factor: 3 }] },
    { name: "Magnet-Manfred", prefix: "Magnet", end: false, hp: 1, traits: [{ kind: "second", at: 0.4, heal: 0.12, charges: 1 }] },
    { name: "Die Schrottpresse", prefix: "Pressen", end: true, hp: 1.2, traits: [{ kind: "weak", windows: 4, ms: 2500, factor: 2.8 }, { kind: "tempo", startMs: 25000, startFactor: 0.8, enrageMs: 30000, enrageFactor: 1.6 }] },
  ],
};
