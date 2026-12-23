// Welt 8: Klötzchenland. Reine Daten (kein three-Import), Server und Spielbild lesen dieselbe Datei.
// Format: notizen/welten-format.md. Platzhalter: Name, Tor, Bosse und Texte stehen, die Optik (optik.js) folgt.
export default {
  id: "kloetzchenland",
  idx: 8,
  name: "Klötzchenland",
  at: 4000, // Tor: ab so vielen Followern ist das Portal voll
  hex: 0xffd22a, // Farbe des Portals und der Weltkarten-Beschriftung
  // Wahrzeichen dieser Welt (Feld `at`, nie auf einem Tor, innerhalb der Welt). Text mark<at> steht in src/i18n/de.json.
  wahrzeichen: [{ at: 4250, name: "Burgturm" }],
  // Vier Bosse: drei gewöhnliche, zuletzt der Endboss. Boss-Index = 24 + 4 * (idx - 6) + Platz.
  bosse: [
    { name: "Autsch-Klotz", prefix: "Klotz", end: false, hp: 0.9, traits: [{ kind: "weak", windows: 2, ms: 4000, factor: 2.8 }] },
    { name: "Gleis-Gerd", prefix: "Gleis", end: false, hp: 1.05, traits: [{ kind: "combo", windowMs: 3500, need: 0.5, factor: 1.7 }] },
    { name: "Plüsch-Paula", prefix: "Plüsch", end: false, hp: 1, traits: [{ kind: "second", at: 0.5, heal: 0.18, charges: 2 }] },
    { name: "Kramkiste", prefix: "Kramkisten", end: true, hp: 1.15, traits: [{ kind: "shield", share: 0.04, block: 0.75, again: 0 }, { kind: "combo", windowMs: 3000, need: 0.5, factor: 1.6 }] },
  ],
};
