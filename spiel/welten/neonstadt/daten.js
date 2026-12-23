// Welt 9: Neonstadt. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "neonstadt",
  idx: 9,
  name: "Neonstadt",
  at: 4500, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xff2fd0, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Rotphase-Rolf", prefix: "Ampel", end: false, hp: 1, traits: [{ kind: "tempo", startMs: 15000, startFactor: 0.4, enrageMs: 30000, enrageFactor: 1.8 }] },
    { name: "Stau-Stefan", prefix: "Stau", end: false, hp: 1.1, traits: [{ kind: "combo", windowMs: 3000, need: 0.7, factor: 1.7 }] },
    { name: "Parkuhr-Petra", prefix: "Parkuhr", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 4, ms: 2500, factor: 2.8 }] },
    { name: "Die Dauerbaustelle", prefix: "Baustellen", end: true, hp: 1.1, traits: [{ kind: "regen", windowMs: 9000, need: 0.85, heal: 0.004 }, { kind: "weak", windows: 4, ms: 2500, factor: 2.8 }] },
  ],
};
