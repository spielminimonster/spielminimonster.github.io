// Mini-Monster: kleine Bewohner der Insel. Jedes gebaute Bauwerk hat eins mit Beruf, je 20 Ausbauten zieht ein Bote dazu
// (höchstens 10). Sie sehen aus wie kleine Ausgaben des Hauptmonsters (gleiche Farbe), arbeiten an ihrem Hof und laufen
// zwischendurch zum Bürgermeister (dem Hauptmonster) und zurück. Nur Bild: keine Spielregel hängt daran.
//
//   const minis = createMinis();
//   minis.set({ color, scale, mayor: [x, z], mayorR, spots: [{ job, home: [x, z], look: [x, z] }] });
//   minis.update(t, dt, froh);   froh = true: alle jubeln (Ausbau)
//   minis.group  in die Schwebe-Gruppe der Insel hängen;  minis.dispose()
//
// Je Mini ein Netz aus dem gemeinsamen Material SOLID (höchstens 10 Zeichenaufrufe je Insel). Die Netze je Farbe und
// Beruf werden einmal gebaut und geteilt.
import { THREE, PAL } from './kit.js';
import { Sculpt, SOLID } from './pets.js';

export const MINI_MAX = 10;
export const MINI_JOBS = ['bauer', 'trainer', 'schmied', 'waechter', 'hueter', 'bote'];

const NETZE = new Map();
const hell = (hex, k) => { const c = new THREE.Color(hex); c.lerp(new THREE.Color(k > 0 ? 0xffffff : 0x000000), Math.abs(k)); return c.getHex(); };

function netz(color, job) {
  const key = color + '|' + job;
  let g = NETZE.get(key);
  if (g) return g;
  const S = new Sculpt();
  const dunkel = hell(color, -0.25);
  // Körper, Bauch, Füße, Augen: wie das Hauptmonster in klein
  S.add('sph', color, [0, 0.27, 0], [0.21, 0.23, 0.19]);
  S.add('sph', hell(color, 0.5), [0, 0.22, 0.075], [0.15, 0.15, 0.13]);
  for (const s of [-1, 1]) {
    S.add('half', dunkel, [s * 0.1, 0, 0.03], [0.075, 0.06, 0.1]);
    S.add('sph', dunkel, [s * 0.2, 0.25, 0.02], [0.05, 0.085, 0.05]); // Ärmchen
    S.add('sph', 0xf4eee0, [s * 0.08, 0.36, 0.16], [0.055, 0.06, 0.035]);
    S.add('sph', PAL.ink, [s * 0.08, 0.355, 0.185], [0.028, 0.032, 0.02]);
  }
  if (job === 'bauer') {
    S.add('disc', 0xe8c35a, [0, 0.49, 0], [0.27, 0.025, 0.27]); // Strohhut
    S.add('half', 0xd9ae45, [0, 0.5, 0], [0.14, 0.11, 0.14]);
    S.add('torus', 0xb5452f, [0, 0.515, 0], 0.14, [Math.PI / 2, 0, 0]);
    S.add('cyl', 0x9a6b3c, [0.24, 0.2, 0.06], [0.085, 0.11, 0.085]); // Korb mit Beeren
    for (const [x, z] of [[0.21, 0.04], [0.27, 0.05], [0.24, 0.1]]) S.add('sph', 0xd8324a, [x, 0.27, z], 0.04);
  } else if (job === 'trainer') {
    S.add('torus', 0xe23b3b, [0, 0.43, 0], [0.19, 0.19, 0.5], [Math.PI / 2, 0, 0]); // Stirnband
    S.add('box', 0xe23b3b, [-0.17, 0.4, -0.12], [0.03, 0.12, 0.05], [0.5, 0, 0.4]);
    for (const s of [-1, 1]) S.add('sph', 0xe23b3b, [s * 0.235, 0.3, 0.07], 0.07); // Boxhandschuhe
  } else if (job === 'schmied') {
    S.add('box', 0x4a3a30, [0, 0.2, 0.17], [0.2, 0.2, 0.04]); // Lederschürze
    S.add('cyl', 0x8a5a2b, [0.25, 0.36, 0.08], [0.018, 0.3, 0.018], [0.5, 0, 0]); // Hammer
    S.add('box', 0x8d939c, [0.25, 0.5, 0.16], [0.09, 0.08, 0.13], [0.5, 0, 0]);
    S.add('half', 0x3a3d44, [0, 0.44, 0], [0.16, 0.08, 0.16]); // Kappe
  } else if (job === 'waechter') {
    S.add('half', 0x9aa3b0, [0, 0.4, 0], [0.2, 0.17, 0.19]); // Helm
    S.add('spire', 0xe23b3b, [0, 0.62, 0], [0.04, 0.12, 0.04]);
    S.add('cyl', 0x8a5a2b, [0.25, 0.36, 0.04], [0.016, 0.72, 0.016]); // Speer
    S.add('spire', 0xcfd6df, [0.25, 0.77, 0.04], [0.04, 0.12, 0.04]);
    S.add('disc', 0x3b6fd6, [-0.22, 0.26, 0.1], [0.11, 0.03, 0.11], [Math.PI / 2, 0, 0.3]); // Schild
  } else if (job === 'hueter') {
    S.add('cone', 0xf0a6c8, [0.02, 0.55, -0.03], [0.14, 0.24, 0.14], [-0.35, 0, -0.25]); // Schlafmütze
    S.add('sph', 0xffffff, [0.1, 0.65, -0.1], 0.045);
    S.add('torus', 0xf0a6c8, [0, 0.185, 0], [0.19, 0.19, 0.9], [Math.PI / 2, 0, 0]); // Schal
  } else {
    S.add('box', 0x9a6b3c, [0, 0.27, -0.19], [0.2, 0.2, 0.1]); // Rucksack
    S.add('box', 0xe8c35a, [0, 0.36, -0.2], [0.21, 0.04, 0.11]);
    S.add('half', 0x3b6fd6, [0, 0.45, 0], [0.15, 0.07, 0.15]); // Mütze
    S.add('disc', 0x3b6fd6, [0, 0.45, 0.12], [0.1, 0.015, 0.09]);
  }
  g = S.geos().solid;
  g.computeBoundingSphere();
  NETZE.set(key, g);
  return g;
}

const sanft = (x) => x * x * (3 - 2 * x);

export function createMinis() {
  const group = new THREE.Group();
  let list = [];
  let sig = '';

  function set(spec) {
    const spots = (spec.spots || []).slice(0, MINI_MAX);
    const s = [spec.color, spec.scale.toFixed(2), spec.mayor.map((v) => v.toFixed(2)).join(','), ...spots.map((p) => p.job + p.home.map((v) => v.toFixed(2)).join(','))].join('|');
    if (s === sig) return;
    sig = s;
    for (const m of list) group.remove(m.mesh);
    list = spots.map((p, i) => {
      const mesh = new THREE.Mesh(netz(spec.color, p.job), SOLID);
      mesh.scale.setScalar(spec.scale);
      mesh.castShadow = true;
      group.add(mesh);
      // Treffpunkt: vor dem Bürgermeister, auf der Seite des eigenen Hofs
      const dx = p.home[0] - spec.mayor[0], dz = p.home[1] - spec.mayor[1];
      const d = Math.hypot(dx, dz) || 1;
      const ziel = p.ziel ?? [spec.mayor[0] + (dx / d) * spec.mayorR, spec.mayor[1] + (dz / d) * spec.mayorR];
      return { mesh, job: p.job, home: p.home, look: p.look ?? spec.mayor, ziel, zielBlick: p.ziel ? p.home : spec.mayor, i, T: 15 + (i * 2.3) % 7, off: i * 4.7, sc: spec.scale };
    });
  }

  function update(t, dt, froh, hub) {
    for (const m of list) {
      const o = m.mesh;
      const u = (t + m.off) % m.T;
      const arbeit = m.T - 8.5; // so lange am Hof, dann 3 s hin, 2,5 s beim Bürgermeister, 3 s zurück
      const grund = (m.home[2] || 0) + (hub && m.home[3] >= 0 ? hub[m.home[3]] || 0 : 0); // Höhe der Neben-Scholle
      let x = m.home[0], z = m.home[1], y = 0, blick = m.look, rx = 0, rz = 0, sy = 1, geht = false;
      if (u > arbeit) {
        const w = u - arbeit;
        const k = w < 3 ? sanft(w / 3) : w < 5.5 ? 1 : 1 - sanft((w - 5.5) / 3);
        x += (m.ziel[0] - x) * k;
        z += (m.ziel[1] - z) * k;
        geht = w < 3 || w >= 5.5;
        blick = w < 3 ? m.ziel : w < 5.5 ? m.zielBlick : m.home;
        if (geht) { y = Math.abs(Math.sin(t * 9 + m.i)) * 0.07; rz = Math.sin(t * 9 + m.i) * 0.12; }
        else { y = Math.abs(Math.sin(t * 5 + m.i)) * 0.04; } // beim Bürgermeister: kleines Winken
      } else if (m.job === 'bauer') {
        rx = 0.25 + Math.sin(t * 2.2 + m.i) * 0.22; // bückt sich zum Beet
      } else if (m.job === 'trainer') {
        const h = Math.abs(Math.sin(t * 5.5)); y = h * 0.12; sy = 1 + (h - 0.5) * 0.12; rz = Math.sin(t * 5.5) * 0.1; // Hampelmann
      } else if (m.job === 'schmied') {
        const h = (t * 1.8 + m.i) % 1; rx = h < 0.7 ? -0.3 * (h / 0.7) : -0.3 + 0.75 * ((h - 0.7) / 0.3); // ausholen, zuschlagen
      } else if (m.job === 'waechter') {
        x += Math.sin(t * 0.5 + m.i) * 0.28 * m.sc; rz = Math.sin(t * 1.2) * 0.03; // Streife
      } else if (m.job === 'hueter') {
        rz = Math.sin(t * 1.6 + m.i) * 0.14; y = 0.01 + Math.sin(t * 1.6 + m.i) * 0.01; // wiegt sich
      } else {
        y = Math.abs(Math.sin(t * 3 + m.i)) * 0.03;
      }
      if (froh) { y = Math.abs(Math.sin(t * 8 + m.i * 1.3)) * 0.2; rx = 0; rz = Math.sin(t * 8 + m.i) * 0.15; sy = 1; blick = [x, z + 5]; }
      o.position.set(x, grund + y, z);
      const bx = blick[0] - x, bz = blick[1] - z;
      if (bx * bx + bz * bz > 1e-4) {
        let d = Math.atan2(bx, bz) - o.rotation.y;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        o.rotation.y += d * Math.min(1, dt * 8 + (dt === 0 ? 1 : 0));
      }
      o.rotation.x = rx;
      o.rotation.z = rz;
      o.scale.set(m.sc, m.sc * sy, m.sc);
    }
  }

  function dispose() {
    for (const m of list) group.remove(m.mesh);
    list = [];
    sig = '';
  }

  return { group, set, update, dispose, get count() { return list.length; } };
}

/** Wer auf der Insel wohnt: je gebautem Bauwerk ein Mini mit Beruf, dazu je 20 Ausbauten ein Bote (zusammen höchstens 10). */
export function miniJobs(buildings) {
  const jobs = [];
  (buildings || []).forEach((lv, i) => { if (lv > 0) jobs.push({ job: MINI_JOBS[i], bau: i }); });
  const n = (buildings || []).reduce((a, b) => a + b, 0);
  for (let k = 0; k < Math.floor(n / 20) && jobs.length < MINI_MAX; k++) jobs.push({ job: 'bote', bau: k % 5, k });
  return jobs;
}
