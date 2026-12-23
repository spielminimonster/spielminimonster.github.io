// Gemeinsamer Zugriff der Spielbild-Dateien auf die Welten ab Index 6 (public/welten/<id>/).
// Nur Phase-2-Grundlage: Welt-Sitzungen ändern diese Datei NICHT. Kein Import von three.
//
// Regel für alle Tabellen im Spielbild: Welt-Nummern 0 bis 5 liegen in den alten Tabellen der jeweiligen Datei,
// Welt-Nummern ab 6 kommen aus optik.js der Welt. Fehlt dort etwas oder ist die Nummer unbekannt, gilt ein
// neutraler Standard (nie eine fremde Welt per `% length`), und es gibt genau eine Warnung in der Konsole.
import { WELTEN } from './index.js';
import { OPTIK } from './optik-index.js';

export { WELTEN };
/** Zahl der festen Welten (0 bis 5), die in den alten Tabellen stehen. */
export const FESTE_WELTEN = 6;
/** Zahl aller Welten. */
export const WELT_ANZAHL = FESTE_WELTEN + WELTEN.length;
/** Boss-Index des ersten Bosses der ersten Datei-Welt (davor stehen die 24 festen Bosse). */
export const FESTE_BOSSE = 24;

const gewarnt = new Set();
/** Warnung höchstens einmal je Schlüssel (kein Konsolen-Spam im Dauerbetrieb). */
export function warnOnce(key, msg) {
  if (gewarnt.has(key)) return;
  gewarnt.add(key);
  if (typeof console !== 'undefined') console.warn('[welten] ' + msg);
}

/** Ist `idx` eine bekannte Welt-Nummer (0 bis WELT_ANZAHL - 1)? */
export function weltGueltig(idx) {
  return Number.isInteger(idx) && idx >= 0 && idx < WELT_ANZAHL;
}
/** Daten der Welt ab Index 6 (daten.js) oder null (feste Welten, unbekannte Nummern). */
export function weltOf(idx) {
  return Number.isInteger(idx) && idx >= FESTE_WELTEN ? WELTEN[idx - FESTE_WELTEN] ?? null : null;
}
/** optik.js der Welt ab Index 6 oder {} (feste Welten, unbekannte Nummern, fehlende Datei). */
export function optikOf(idx) {
  const w = weltOf(idx);
  return (w && OPTIK[w.id]) || {};
}
/** Welt, zu der ein Boss-Index ab 24 gehört: { welt (Nummer), platz (0 bis 3) }; sonst null. */
export function bossWelt(look) {
  if (!Number.isInteger(look) || look < FESTE_BOSSE) return null;
  const k = look - FESTE_BOSSE;
  const welt = FESTE_WELTEN + Math.floor(k / 4);
  return welt < WELT_ANZAHL ? { welt, platz: k % 4 } : null;
}
