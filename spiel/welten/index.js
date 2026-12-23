// Welt-Index: die EINZIGE gemeinsame Datei der Welten. Eine Zeile je Welt, Reihenfolge = idx (6, 7, 8 ...).
// Server (src/welten.ts) und Spielbild lesen die Welten nur über diese Datei. Reine Daten, kein three.
import tiefsee from './tiefsee/daten.js';
import kritzelheft from './kritzelheft/daten.js';
import kloetzchenland from './kloetzchenland/daten.js';
import neonstadt from './neonstadt/daten.js';
import duenenmeer from './duenenmeer/daten.js';
import zuckerland from './zuckerland/daten.js';
import kuerbisacker from './kuerbisacker/daten.js';
import schrottplatz from './schrottplatz/daten.js';
import mondbasis from './mondbasis/daten.js';
import sturmgipfel from './sturmgipfel/daten.js';

export const WELTEN = [
  tiefsee,
  kritzelheft,
  kloetzchenland,
  neonstadt,
  duenenmeer,
  zuckerland,
  kuerbisacker,
  schrottplatz,
  mondbasis,
  sturmgipfel,
];
