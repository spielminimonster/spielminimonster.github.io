// Welt 15: Sturmgipfel. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "sturmgipfel",
  idx: 15,
  name: "Sturmgipfel",
  at: 7500, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xffe84a, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Blitz-Birgit", prefix: "Blitz", end: false, hp: 1, traits: [{ kind: "tempo", startMs: 20000, startFactor: 0.6, enrageMs: 40000, enrageFactor: 1.8 }] },
    { name: "Hagel-Hartmut", prefix: "Hagel", end: false, hp: 0.95, traits: [{ kind: "weak", windows: 5, ms: 1800, factor: 3.2 }] },
    { name: "Donner-Dieter", prefix: "Donner", end: false, hp: 1.1, traits: [{ kind: "combo", windowMs: 3000, need: 0.7, factor: 1.8 }] },
    { name: "Orkan Olga", prefix: "Orkan", end: true, hp: 1.25, traits: [{ kind: "second", at: 0.5, heal: 0.2, charges: 2 }, { kind: "combo", windowMs: 3000, need: 0.55, factor: 1.6 }] },
  ],
};
