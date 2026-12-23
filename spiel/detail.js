// Kleinteile für die Gebäude: Dachziegel, Bretter, Mauersteine, Fenster, Kisten, Werkzeug.
// Gezeichnet wird in den Sculpt von pets.js. Alles hier ist nur für die Nahansicht (S.fein); die Fernansicht ruft nichts davon.
// Farben wie in islands.js/scholle.js, damit der Stil gleich bleibt.

const TAU = Math.PI * 2;
const HOLZ = 0xb9824f, HOLZD = 0x8a5a36, STEIN = 0xa3a1ba, STEIND = 0x7c7a94, CREME = 0xf4e6c4, ROT = 0xe2504a,
  GOLD = 0xffcf3a, EISEN = 0x4a4860, STROH = 0xe8c860, WARM = 0xffd98a, GRUEN = 0x3fa34d, GRUENH = 0x58c466;

/** Gerader Balken von a nach b. */
export function stab(S, col, a, b, dick, k = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], len = Math.hypot(dx, dy, dz) || 0.001;
  S.add('box', col, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [len, dick, dick], [0, Math.atan2(-dz, dx), Math.asin(dy / len)], k);
}

// ---------------------------------------------------------------- Dächer

/** Ziegelreihen auf einem Pyramidendach w x d, Höhe h, Unterkante y; mit Gratbalken und Traufe. */
export function ziegel(S, col, x, y, z, w, h, d, { breit = 0.11, grat = HOLZD, knauf = GOLD, k = 1 } = {}) {
  for (let seite = 0; seite < 4; seite++) {
    const quer = seite % 2 === 1; // Seitenflächen: Breite läuft entlang z
    const vz = seite < 2 ? 1 : -1;
    const halbB = (quer ? d : w) / 2, halbT = (quer ? w : d) / 2;
    const lang = Math.hypot(h, halbT), neig = Math.atan2(h, halbT);
    const reihen = Math.max(3, Math.min(6, Math.round(lang / 0.11)));
    const ny = Math.cos(neig) * 0.012, nq = Math.sin(neig) * 0.012;
    for (let r = 0; r < reihen; r++) {
      const f = (r + 0.42) / reihen;
      const b = halbB * (1 - f), t = halbT * (1 - f);
      const n = Math.max(1, Math.round((2 * b) / breit));
      const tw = (2 * b) / n;
      for (let i = 0; i < n; i++) {
        const u = -b + tw * (i + 0.5);
        const ton = k * ((r + i) % 2 ? 0.9 : 1.08) * (r === 0 ? 0.86 : 1);
        const mass = [tw * 0.86, 0.02, (lang / reihen) * 1.06];
        if (!quer) S.add('box', col, [x + u, y + h * f + ny, z + vz * (t + nq)], mass, [vz * neig, 0, 0], ton);
        else S.add('box', col, [x + vz * (t + nq), y + h * f + ny, z + u], [mass[2], mass[1], mass[0]], [0, 0, -vz * neig], ton);
      }
    }
  }
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    stab(S, grat, [x + (sx * w) / 2, y + 0.012, z + (sz * d) / 2], [x, y + h + 0.008, z], 0.028);
    S.add('ico', grat, [x + (sx * w) / 2, y + 0.012, z + (sz * d) / 2], 0.026);
  }
  for (const s of [-1, 1]) {
    S.add('box', grat, [x, y, z + (s * d) / 2], [w, 0.032, 0.026], null, 0.92);
    S.add('box', grat, [x + (s * w) / 2, y, z], [0.026, 0.032, d], null, 0.92);
  }
  if (knauf) S.add('sph', knauf, [x, y + h + 0.025, z], 0.036);
}

/** Schindeln rund um ein Kegeldach (Radius r, Höhe h, Unterkante y). */
export function kegelZiegel(S, col, x, y, z, r, h, { k = 1, breit = 0.11 } = {}) {
  const lang = Math.hypot(h, r), neig = Math.atan2(h, r);
  const reihen = Math.max(3, Math.min(5, Math.round(lang / 0.13)));
  for (let j = 0; j < reihen; j++) {
    const f = (j + 0.4) / reihen, rr = r * (1 - f);
    const n = Math.max(5, Math.min(16, Math.round((TAU * rr) / breit)));
    for (let i = 0; i < n; i++) {
      S.push([x, y + h * f, z], 1, [0, ((i + (j % 2) * 0.5) / n) * TAU, 0]);
      S.add('box', col, [0, 0.006, rr + 0.008], [((TAU * rr) / n) * 0.82, 0.02, (lang / reihen) * 1.02], [neig, 0, 0], k * ((i + j) % 2 ? 0.9 : 1.1));
      S.pop();
    }
  }
  S.add('torus', col, [x, y + 0.012, z], [r * 0.99, r * 0.99, 0.5], [Math.PI / 2, 0, 0], k * 0.75);
}

// ---------------------------------------------------------------- Wände

/** Senkrechte Bretter auf der Vorderseite eines Kastens (Mitte x, Fuß y, Vorderfläche z), mit Nägeln. */
export function bretter(S, col, x, y, z, w, h, n, { nagel = true } = {}) {
  const b = w / n;
  for (let i = 0; i < n; i++) {
    const px = x - w / 2 + b * (i + 0.5);
    S.add('box', col, [px, y + h / 2, z + 0.004], [b * 0.88, h, 0.012], null, [1.06, 0.93, 1.0][i % 3]);
    if (nagel) for (const f of [0.1, 0.9]) S.add('octa', EISEN, [px, y + h * f, z + 0.012], 0.011, null, 1.4);
  }
}
/** Bretter auf Vorder- und beiden Seitenwänden eines Kastens (Mitte x/z, Fuß y). */
export function bretterKasten(S, col, x, y, z, w, h, d) {
  bretter(S, col, x, y, z + d / 2, w, h, Math.max(3, Math.round(w / 0.13)));
  for (const s of [-1, 1]) {
    S.push([x + (s * w) / 2, y, z], 1, [0, (s * Math.PI) / 2, 0]);
    bretter(S, col, 0, 0, 0, d, h, Math.max(2, Math.round(d / 0.15)), { nagel: false });
    S.pop();
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.add('box', col, [x + (sx * w) / 2, y + h / 2, z + (sz * d) / 2], [0.045, h, 0.045], null, 0.72);
}

/** Mauersteine in versetzten Reihen auf einer Fläche (Mitte x, Fuß y, Fläche z). aussparen(px, py) lässt Türen frei. */
export function steine(S, col, x, y, z, w, h, aussparen) {
  const reihen = Math.max(1, Math.round(h / 0.11)), rh = h / reihen;
  for (let r = 0; r < reihen; r++) {
    const n = Math.max(2, Math.round(w / 0.19)), sw = w / n;
    for (let i = 0; i < n + (r % 2); i++) {
      let l = x - w / 2 + sw * (i - (r % 2) * 0.5), re = l + sw;
      l = Math.max(l, x - w / 2); re = Math.min(re, x + w / 2);
      const px = (l + re) / 2, py = y + rh * (r + 0.5);
      if (re - l < 0.03 || aussparen?.(px, py)) continue;
      S.add('box', col, [px, py, z + 0.003], [re - l - 0.016, rh - 0.018, 0.016], null, [1.1, 0.94, 1.02, 0.86][(r * 3 + i) % 4]);
    }
  }
}
export function steineKasten(S, col, x, y, z, w, h, d, aussparen) {
  steine(S, col, x, y, z + d / 2, w, h, aussparen);
  for (const s of [-1, 1]) {
    S.push([x + (s * w) / 2, y, z], 1, [0, (s * Math.PI) / 2, 0]);
    steine(S, col, 0, 0, 0, d, h);
    S.pop();
  }
}
/** Steinringe um einen runden Turm: Radius r0 unten, r1 oben. */
export function steinRing(S, col, x, z, r0, y0, y1, { r1 = r0, reihe = 0.15, aussparen } = {}) {
  const reihen = Math.max(1, Math.round((y1 - y0) / reihe)), rh = (y1 - y0) / reihen;
  for (let j = 0; j < reihen; j++) {
    const r = r0 + ((r1 - r0) * (j + 0.5)) / reihen, y = y0 + rh * (j + 0.5);
    const n = Math.max(6, Math.round((TAU * r) / 0.2));
    for (let i = 0; i < n; i++) {
      const a = ((i + (j % 2) * 0.5) / n) * TAU;
      if (aussparen?.(Math.atan2(Math.sin(a), Math.cos(a)), y)) continue;
      S.add('box', col, [x + Math.sin(a) * r, y, z + Math.cos(a) * r], [((TAU * r) / n) * 0.84, rh - 0.022, 0.026], [0, a, 0], [1.1, 0.95, 1.02, 0.86][(i + j * 3) % 4]);
    }
  }
}

// ---------------------------------------------------------------- Fenster und Türen

/** Fenster mit Rahmen, Sprossenkreuz, Sims; laden = Farbe der Klappläden, kasten = Blumen davor. */
export function fensterRahmen(S, x, y, z, w, h, { rahmen = HOLZD, scheibe = true, laden = null, kasten = false } = {}) {
  if (scheibe) S.glow('box', WARM, 1.2, [x, y, z + 0.004], [w, h, 0.014]);
  for (const s of [-1, 1]) {
    S.add('box', rahmen, [x + (s * w) / 2, y, z + 0.014], [0.024, h + 0.03, 0.026]);
    S.add('box', rahmen, [x, y + (s * h) / 2, z + 0.014], [w + 0.024, 0.024, 0.026]);
  }
  S.add('box', rahmen, [x, y, z + 0.016], [0.012, h, 0.012]);
  S.add('box', rahmen, [x, y + h * 0.06, z + 0.016], [w, 0.012, 0.012]);
  S.add('box', CREME, [x, y - h / 2 - 0.022, z + 0.03], [w + 0.08, 0.026, 0.062]);
  S.add('box', CREME, [x, y + h / 2 + 0.028, z + 0.022], [w + 0.06, 0.03, 0.036], null, 0.92);
  if (laden) for (const s of [-1, 1]) {
    const lx = x + s * (w / 2 + 0.042);
    S.add('box', laden, [lx, y, z + 0.012], [0.055, h + 0.01, 0.018]);
    for (const f of [-0.28, 0, 0.28]) S.add('box', laden, [lx, y + h * f, z + 0.024], [0.05, 0.014, 0.008], null, 0.7);
  }
  if (kasten) {
    S.add('box', HOLZ, [x, y - h / 2 - 0.07, z + 0.05], [w + 0.05, 0.06, 0.08]);
    [ROT, GOLD, 0xff7ab0, ROT].forEach((c, i) => {
      const px = x - w * 0.42 + (w * 0.84 * i) / 3;
      S.add('ico', GRUEN, [px, y - h / 2 - 0.035, z + 0.06], 0.033);
      S.add('ico', c, [px + 0.012, y - h / 2 - 0.012, z + 0.082], 0.022);
    });
  }
}

/** Beschläge und Fugen für eine Tür (Mitte x, Fuß y, Fläche z, Breite w, Höhe h). */
export function tuerBeschlag(S, x, y, z, w, h, { bogen = true, stein = STEIN, knauf = true } = {}) {
  for (const f of [-0.25, 0, 0.25]) S.add('box', HOLZD, [x + f * w, y + h / 2, z + 0.004], [0.008, h * 0.96, 0.008], null, 0.55);
  for (const f of [0.22, 0.76]) {
    S.add('box', EISEN, [x - w * 0.18, y + h * f, z + 0.01], [w * 0.62, 0.022, 0.012], null, 1.3);
    for (const g of [-0.42, -0.14, 0.08]) S.add('octa', EISEN, [x + g * w, y + h * f, z + 0.018], 0.01, null, 2);
  }
  if (knauf) {
    S.add('sph', GOLD, [x + w * 0.28, y + h * 0.48, z + 0.022], 0.022);
    S.add('box', GOLD, [x + w * 0.28, y + h * 0.4, z + 0.016], [0.012, 0.04, 0.008], null, 0.8);
  }
  // Gewände aus Steinen, oben ein Bogen
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    S.add('box', stein, [x + s * (w / 2 + 0.033), y + (h * (i + 0.5)) / 4, z + 0.006], [0.05 + (i % 2) * 0.012, h / 4 - 0.012, 0.03], null, i % 2 ? 0.9 : 1.12);
  }
  if (bogen) for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI;
    S.add('box', stein, [x - Math.cos(a) * (w / 2 + 0.028), y + h + Math.sin(a) * w * 0.3, z + 0.006], [0.072, 0.05, 0.032], [0, 0, Math.PI / 2 - a], i % 2 ? 0.9 : 1.14);
  }
  else S.add('box', stein, [x, y + h + 0.03, z + 0.008], [w + 0.14, 0.05, 0.036], null, 1.05);
}

// ---------------------------------------------------------------- Kisten, Säcke, Fässer, Werkzeug

export function kiste(S, x, y, z, s = 0.2, dreh = 0, col = HOLZ) {
  S.push([x, y, z], 1, [0, dreh, 0]);
  S.add('box', col, [0, s / 2, 0], [s * 0.92, s * 0.92, s * 0.92], null, 1.02);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) S.add('box', HOLZD, [sx * s * 0.45, s / 2, sz * s * 0.45], [s * 0.13, s, s * 0.13]);
  for (const sy of [0.06, 0.94]) {
    for (const sz of [-1, 1]) S.add('box', HOLZD, [0, s * sy, sz * s * 0.465], [s, s * 0.11, s * 0.06]);
    for (const sx of [-1, 1]) S.add('box', HOLZD, [sx * s * 0.465, s * sy, 0], [s * 0.06, s * 0.11, s]);
  }
  S.add('box', HOLZD, [0, s / 2, s * 0.47], [s * 1.12, s * 0.09, s * 0.03], [0, 0, 0.74]);
  S.pop();
}

export function fass(S, x, y, z, r = 0.1, h = 0.24, { deckel = true, inhalt = null } = {}) {
  S.add('cyl', HOLZ, [x, y + h / 2, z], [r, h, r], null, 0.96);
  S.add('cyl', HOLZ, [x, y + h / 2, z], [r * 1.09, h * 0.5, r * 1.09], null, 1.05);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    S.add('box', HOLZD, [x + Math.sin(a) * r * 1.09, y + h / 2, z + Math.cos(a) * r * 1.09], [0.008, h * 0.5, 0.006], [0, a, 0]);
  }
  for (const f of [0.14, 0.34, 0.66, 0.86]) S.add('torus', EISEN, [x, y + h * f, z], [r * (f > 0.25 && f < 0.75 ? 1.11 : 1.04), r * (f > 0.25 && f < 0.75 ? 1.11 : 1.04), r * 0.9], [Math.PI / 2, 0, 0], 1.25);
  if (inhalt != null) S.add('disc', inhalt, [x, y + h + 0.004, z], [r * 0.84, 0.01, r * 0.84]);
  else if (deckel) {
    S.add('disc', HOLZD, [x, y + h + 0.003, z], [r * 0.86, 0.01, r * 0.86]);
    for (const f of [-0.3, 0.3]) S.add('box', HOLZ, [x + r * f, y + h + 0.01, z], [0.008, 0.004, r * 1.5], null, 0.8);
  }
}

export function sackDetail(S, x, y, z, s = 1, col = CREME) {
  S.add('sph', col, [x, y + 0.11 * s, z], [0.12 * s, 0.13 * s, 0.11 * s], null, 0.94);
  S.add('sph', col, [x, y + 0.045 * s, z], [0.135 * s, 0.05 * s, 0.125 * s], null, 0.86);
  S.add('cyl', col, [x, y + 0.245 * s, z], [0.038 * s, 0.05 * s, 0.038 * s]);
  S.add('torus', HOLZD, [x, y + 0.232 * s, z], [0.042 * s, 0.042 * s, 0.09 * s], [Math.PI / 2, 0, 0]);
  for (const a of [-0.5, 0.5]) S.add('cone', col, [x + a * 0.06 * s, y + 0.29 * s, z], [0.028 * s, 0.06 * s, 0.022 * s], [0, 0, -a], 1.05);
  S.add('box', HOLZD, [x, y + 0.12 * s, z + 0.11 * s], [0.06 * s, 0.05 * s, 0.008], null, 1.1); // Stempel
}

/** Korb mit Beeren. */
export function korb(S, x, y, z, r = 0.11) {
  S.add('cyl', STROH, [x, y + r * 0.45, z], [r, r * 0.9, r], null, 0.82);
  for (const f of [0.25, 0.55]) S.add('torus', HOLZD, [x, y + r * f, z], [r * 1.02, r * 1.02, r * 0.7], [Math.PI / 2, 0, 0]);
  S.add('ring', STROH, [x, y + r * 0.9, z], [r, r, r * 0.7], [Math.PI / 2, 0, 0]);
  [0xff4b7a, 0xffa23d, 0xb36bff, 0xff4b7a, 0xffd23d, 0xff4b7a].forEach((c, i) => {
    const a = i * 1.15, f = i ? r * 0.55 : 0;
    S.add('sph', c, [x + Math.cos(a) * f, y + r * (i ? 0.98 : 1.16), z + Math.sin(a) * f], r * 0.34);
  });
}

export function eimer(S, x, y, z, r = 0.07) {
  S.add('cyl', HOLZ, [x, y + r * 0.9, z], [r, r * 1.8, r]);
  for (const f of [0.35, 1.5]) S.add('torus', EISEN, [x, y + r * f, z], [r * 1.03, r * 1.03, r * 0.9], [Math.PI / 2, 0, 0], 1.4);
  S.add('disc', 0x7fd4ff, [x, y + r * 1.8, z], [r * 0.82, 0.008, r * 0.82]);
  S.add('torus', EISEN, [x, y + r * 1.8, z], [r, r, r * 0.6], [0, 0.4, 0], 1.6);
}

/** Werkzeug, angelehnt: art 'schaufel' | 'gabel' | 'hammer' | 'saege' | 'schwert'. dreh um z (Neigung). */
export function werkzeug(S, art, x, y, z, neig = 0.12, s = 1) {
  S.push([x, y, z], s, [0, 0, neig]);
  if (art === 'schwert') {
    S.add('box', 0xd8d6e0, [0, 0.24, 0], [0.038, 0.24, 0.012], null, 1.05);
    S.add('roof', 0xd8d6e0, [0, 0.385, 0], [0.027, 0.05, 0.008], [0, Math.PI / 4, 0]);
    S.add('box', GOLD, [0, 0.115, 0], [0.11, 0.024, 0.026]);
    S.add('cyl', HOLZD, [0, 0.065, 0], [0.016, 0.085, 0.016]);
    S.add('sph', GOLD, [0, 0.016, 0], 0.022);
  } else {
    S.add('cyl', HOLZ, [0, 0.25, 0], [0.017, 0.46, 0.017]);
    if (art === 'schaufel') {
      S.add('box', EISEN, [0, 0.055, 0], [0.11, 0.11, 0.018], null, 1.8);
      S.add('torus', HOLZD, [0, 0.5, 0], [0.036, 0.036, 0.11]);
    } else if (art === 'gabel') {
      S.add('box', EISEN, [0, 0.45, 0], [0.13, 0.02, 0.02], null, 1.6);
      for (const g of [-0.06, 0, 0.06]) S.add('cone', EISEN, [g, 0.52, 0], [0.012, 0.13, 0.012], null, 1.9);
    } else if (art === 'hammer') {
      S.add('box', EISEN, [0, 0.48, 0], [0.14, 0.075, 0.075], null, 1.6);
      for (const g of [-0.075, 0.075]) S.add('box', EISEN, [g, 0.48, 0], [0.012, 0.088, 0.088], null, 2.1);
    } else if (art === 'saege') {
      S.add('box', 0xd8d6e0, [0.055, 0.34, 0], [0.09, 0.22, 0.008]);
      for (let i = 0; i < 6; i++) S.add('roof', 0xd8d6e0, [0.108, 0.25 + i * 0.036, 0], [0.012, 0.02, 0.004], [0, 0, -Math.PI / 2]);
    }
  }
  S.pop();
}

/** Holzscheite, liegend gestapelt (3-2-1), Stirnseite nach +z. */
export function holzstapel(S, x, y, z, r = 0.05, lang = 0.26) {
  for (const [dx, dy] of [[-2, 0], [0, 0], [2, 0], [-1, 1.7], [1, 1.7], [0, 3.4]]) {
    const px = x + dx * r, py = y + r + dy * r;
    S.add('cyl', HOLZD, [px, py, z], [r, lang, r], [Math.PI / 2, 0, 0], 1.05);
    S.add('disc', CREME, [px, py, z + lang / 2 + 0.002], [r * 0.82, 0.006, r * 0.82], [Math.PI / 2, 0, 0], 0.92);
    S.add('torus', HOLZ, [px, py, z + lang / 2 + 0.006], [r * 0.45, r * 0.45, r * 0.5]);
  }
}

export function heuballen(S, x, y, z, dreh = 0, s = 1) {
  S.push([x, y, z], s, [0, dreh, 0]);
  S.add('box', STROH, [0, 0.08, 0], [0.24, 0.16, 0.15]);
  for (const sx of [-0.065, 0.065]) S.add('box', HOLZD, [sx, 0.081, 0], [0.018, 0.168, 0.158]);
  for (let i = 0; i < 9; i++) S.add('box', STROH, [-0.1 + (i % 5) * 0.05, 0.162 + (i % 2) * 0.008, -0.05 + (i % 3) * 0.05], [0.05, 0.006, 0.006], [0, i * 1.3, 0.2], 1.2);
  S.pop();
}

export function grasbueschel(S, x, z, y = 0, col = GRUENH) {
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7;
    S.add('cone', col, [x + Math.cos(a) * 0.022, y + 0.04 - (i % 2) * 0.008, z + Math.sin(a) * 0.022], [0.012, 0.09 - (i % 2) * 0.022, 0.012], [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], i % 2 ? 0.88 : 1.08);
  }
}
export function blume(S, x, z, col, y = 0) {
  S.add('cyl', GRUEN, [x, y + 0.045, z], [0.006, 0.09, 0.006]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; S.add('ico', col, [x + Math.cos(a) * 0.022, y + 0.095, z + Math.sin(a) * 0.022], [0.018, 0.01, 0.018]); }
  S.add('ico', GOLD, [x, y + 0.103, z], 0.013);
}
export function kiesel(S, x, z, r = 0.035, y = 0) {
  S.add('ico', STEIN, [x, y + r * 0.4, z], [r, r * 0.6, r * 0.85], [0, x * 9, 0], 0.96);
  S.add('ico', STEIND, [x + r * 1.5, y + r * 0.25, z + r * 0.5], [r * 0.55, r * 0.4, r * 0.55], [0, z * 7, 0]);
}

/** Hängende Laterne mit Eisenkäfig (Mitte der Flamme bei x,y,z). */
export function laterneKaefig(S, x, y, z, r = 0.05) {
  S.glow('sph', WARM, 1.5, [x, y, z], r * 0.82);
  S.add('cone', EISEN, [x, y + r * 1.25, z], [r * 1.25, r * 0.8, r * 1.25], null, 1.2);
  S.add('disc', EISEN, [x, y - r * 0.95, z], [r * 0.95, r * 0.3, r * 0.95], null, 1.2);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.6; S.add('box', EISEN, [x + Math.cos(a) * r * 0.86, y, z + Math.sin(a) * r * 0.86], [r * 0.16, r * 1.9, r * 0.16]); }
  S.add('torus', EISEN, [x, y + r * 1.85, z], [r * 0.4, r * 0.4, r * 0.8], null, 1.3);
}

/** Wimpelkette zwischen zwei Punkten, hängt leicht durch. */
export function wimpelKette(S, a, b, n = 7, farben = [ROT, GOLD, 0x4d7fe0, 0x6fcf5a]) {
  const pt = (f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - Math.sin(f * Math.PI) * 0.08, a[2] + (b[2] - a[2]) * f];
  for (let i = 0; i < n; i++) stab(S, HOLZD, pt(i / n), pt((i + 1) / n), 0.008);
  for (let i = 0; i < n; i++) {
    const p = pt((i + 0.5) / n);
    S.add('roof', farben[i % farben.length], [p[0], p[1] - 0.045, p[2]], [0.038, 0.075, 0.006], [Math.PI, Math.PI / 4, 0]);
  }
}
