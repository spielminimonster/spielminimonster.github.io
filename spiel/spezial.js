// Legendäre Spezial-Teile als Set im Feuer-Look: Phönix-Skin (Flammenflügel, Glut, aufsteigende Funken) und
// Laserschwert (glühende Klinge orange-rot-gold mit weißheißem Kern, flackernder Flammenrand, Funken beim Schwingen).
// Billig für viele Monster: nur Sprites/Flächen mit geteilten Leinwand-Texturen, keine Lichter, wenige Teilchen.
// Hängt sich an eine fertige Figur aus monsters.js (createMonster), ohne monsters.js zu ändern:
//   spezial(fig, { phoenix: true, saber: true })  →  fig.update wird umwickelt, Rückgabe: was angebracht wurde.
import * as THREE from 'three';

const FEUER = { weiss: 0xfff6d8, gold: 0xffc23a, orange: 0xff7a1a, rot: 0xe8321a };

function leinwand(w, h, malen) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  malen(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Flügel aus Flammenfedern: aufgefächert von der Wurzel (unten links) nach außen, heller Kern, roter Rand
const wingTex = (zacken) =>
  leinwand(256, 256, (g, w, h) => {
    g.globalCompositeOperation = 'lighter';
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = -0.15 + (i / (n - 1)) * 1.45 + (zacken ? 0.06 * Math.sin(i * 2.3) : 0); // Winkel ab der Waagrechten nach oben
      const len = (0.95 - Math.abs(i - 2.2) * 0.09) * w * (zacken ? 0.9 : 1);
      const x0 = 18, y0 = h - 30;
      const x1 = x0 + Math.cos(a) * len, y1 = y0 - Math.sin(a) * len;
      const nx = -Math.sin(a), ny = -Math.cos(a);
      const br = len * 0.11;
      for (const [farbe, k] of [['rgba(232,50,26,0.7)', 1.5], ['rgba(255,110,20,0.75)', 1.05], ['rgba(255,190,50,0.55)', 0.55], ['rgba(255,246,216,0.5)', 0.18]]) {
        g.fillStyle = farbe;
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(x0 + (x1 - x0) * 0.45 + nx * br * k * 2, y0 + (y1 - y0) * 0.45 + ny * br * k * 2, x1, y1);
        g.quadraticCurveTo(x0 + (x1 - x0) * 0.5 - nx * br * k, y0 + (y1 - y0) * 0.5 - ny * br * k, x0, y0);
        g.fill();
      }
    }
    // Glut an der Wurzel
    const r = g.createRadialGradient(18, h - 30, 0, 18, h - 30, 90);
    r.addColorStop(0, 'rgba(255,246,216,0.9)');
    r.addColorStop(0.4, 'rgba(255,160,40,0.5)');
    r.addColorStop(1, 'rgba(255,80,20,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, h);
  });

// Flammenzunge (für Klingenrand und Glutfunken): unten breit und hell, oben spitz und rot
const flameTex = () =>
  leinwand(64, 256, (g, w, h) => {
    g.globalCompositeOperation = 'lighter';
    for (const [farbe, k] of [['rgba(232,50,26,0.7)', 1], ['rgba(255,122,26,0.8)', 0.72], ['rgba(255,194,58,0.85)', 0.45], ['rgba(255,246,216,0.95)', 0.18]]) {
      g.fillStyle = farbe;
      g.beginPath();
      g.moveTo(w / 2 - (w / 2) * k, h);
      for (let y = h; y >= 0; y -= 8) {
        const f = y / h;
        const ww = (w / 2) * k * Math.pow(f, 0.6) * (1 + 0.18 * Math.sin(y * 0.13));
        g.lineTo(w / 2 - ww, y);
      }
      for (let y = 0; y <= h; y += 8) {
        const f = y / h;
        const ww = (w / 2) * k * Math.pow(f, 0.6) * (1 + 0.18 * Math.sin(y * 0.11 + 1.7));
        g.lineTo(w / 2 + ww, y);
      }
      g.closePath();
      g.fill();
    }
  });

const dotTex = () =>
  leinwand(64, 64, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,250,230,1)');
    r.addColorStop(0.25, 'rgba(255,200,80,0.9)');
    r.addColorStop(0.6, 'rgba(255,100,30,0.35)');
    r.addColorStop(1, 'rgba(255,60,20,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, w, w);
  });

// Klinge, seitlich gesehen: weißheißer Kern, nach außen gold → orange → rot, Rand ausgefranst wie Flammen
const bladeTex = () =>
  leinwand(64, 256, (g, w, h) => {
    const lin = g.createLinearGradient(0, 0, w, 0);
    lin.addColorStop(0, 'rgba(200,30,15,0)');
    lin.addColorStop(0.15, 'rgba(220,40,18,0.75)');
    lin.addColorStop(0.3, 'rgba(255,90,20,0.95)');
    lin.addColorStop(0.42, 'rgba(255,170,40,1)');
    lin.addColorStop(0.5, 'rgba(255,240,200,1)');
    lin.addColorStop(0.58, 'rgba(255,170,40,1)');
    lin.addColorStop(0.7, 'rgba(255,90,20,0.95)');
    lin.addColorStop(0.85, 'rgba(220,40,18,0.75)');
    lin.addColorStop(1, 'rgba(200,30,15,0)');
    g.fillStyle = lin;
    g.fillRect(0, 0, w, h);
    // Flammenzungen am Rand, nach oben gezogen
    g.globalCompositeOperation = 'destination-out';
    for (let y = 0; y < h; y += 10) {
      const k = 4 + 6 * Math.abs(Math.sin(y * 0.21));
      g.fillStyle = 'rgba(0,0,0,0.85)';
      g.beginPath();
      g.ellipse(0, y, k, 6, 0, 0, Math.PI * 2);
      g.ellipse(w, y + 5, k, 6, 0, 0, Math.PI * 2);
      g.fill();
    }
    // Spitze rund ausblenden
    const top = g.createLinearGradient(0, 0, 0, 30);
    top.addColorStop(0, 'rgba(0,0,0,1)');
    top.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = top;
    g.fillRect(0, 0, w, 30);
  });

let T = null; // geteilte Texturen und Materialien, erst beim ersten Gebrauch
function teile() {
  if (T) return T;
  const add = (map, color = 0xffffff, opacity = 1) =>
    new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false });
  const spr = (map, color, opacity = 1) => new THREE.SpriteMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  const wing = [wingTex(false), wingTex(true)];
  const flame = flameTex();
  flame.wrapS = THREE.RepeatWrapping;
  const blade = bladeTex();
  blade.wrapT = THREE.RepeatWrapping;
  const dot = dotTex();
  T = {
    wingA: add(wing[0], 0xffffff, 0.8),
    wingB: add(wing[1], 0xffb070, 0.6),
    flame,
    edge: add(flame, 0xff7040, 0.8),
    blade: add(blade, 0xff9a60, 1),
    bladeMap: blade,
    // fester Glutkörper (normal gemischt): hebt die Klinge auch vor den hellen Flammenflügeln ab
    solid: new THREE.MeshBasicMaterial({ map: blade, color: 0xff8a50, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, toneMapped: false, fog: false }),
    core: new THREE.MeshBasicMaterial({ color: new THREE.Color(FEUER.weiss).multiplyScalar(1.3), toneMapped: false, fog: false }),
    glow: spr(dot, 0xffa040, 0.55),
    ember: spr(dot, 0xffffff, 1),
    halo: spr(dot, 0xff3a10, 0.5),
    gold: new THREE.MeshStandardMaterial({ color: FEUER.gold, metalness: 0.85, roughness: 0.25, emissive: 0xff8a00, emissiveIntensity: 0.25 }),
    grip: new THREE.MeshStandardMaterial({ color: 0x5a1a0e, roughness: 0.6, emissive: 0x401000, emissiveIntensity: 0.3 }),
    jewel: new THREE.MeshStandardMaterial({ color: 0xff3a1a, emissive: 0xff4010, emissiveIntensity: 1.2, roughness: 0.2 }),
    plane: new THREE.PlaneGeometry(1, 1),
    cyl: new THREE.CylinderGeometry(1, 1, 1, 10),
    cone: new THREE.ConeGeometry(1, 1, 10),
    box: new THREE.BoxGeometry(1, 1, 1),
    sph: new THREE.SphereGeometry(1, 12, 8),
  };
  return T;
}

/** Körper und rechter Arm der Figur: Arme sind Gruppen mit genau einer Kugel (Oberarm) an der Schulter. */
function anker(fig) {
  if (fig.anker) return fig.anker; // neue Monster (helden.js) nennen Körper, Waffenarm, Maße und Haut-Netze selbst
  let arms = [];
  fig.group.traverse((o) => {
    if (o.isGroup && o.children.length >= 1 && o.children[0].isMesh) {
      const m = o.children[0];
      if (Math.abs(m.scale.x - 0.062) < 1e-4 && Math.abs(m.scale.y - 0.115) < 1e-4) arms.push(o);
    }
  });
  if (arms.length < 2) return null;
  arms = arms.slice(0, 2).sort((a, b) => a.position.x - b.position.x);
  const body = arms[0].parent;
  // Größe des Rumpfs: die Hülle ist das erste Teil im Körper (monsters.js legt sie zuerst an)
  const hull = body.children.find((c) => c.isMesh && c.geometry);
  const box = new THREE.Box3();
  hull.updateMatrix();
  if (!hull.geometry.boundingBox) hull.geometry.computeBoundingBox();
  box.copy(hull.geometry.boundingBox).applyMatrix4(hull.matrix);
  const hMax = box.max.y - Math.max(0, box.min.y), rMax = (box.max.x - box.min.x) / 2, zMin = box.min.z;
  // Knochenflügel (Form 4+): Gruppen hinter dem Rumpf mit genau einem Teil
  const wings = body.children.filter((c) => c.isGroup && c.children.length === 1 && c.position.z < -0.01 && !arms.includes(c));
  // Waffe: Teil aus items.js in der rechten Hand (Maßstab 0.64)
  const weapon = arms[1].children.find((c) => c.isGroup && Math.abs(c.scale.x - 0.64) < 1e-4) || null;
  return { body, arm: arms[1], H: hMax, R: rMax, zBack: zMin, wings, weapon };
}

function phoenix(a) {
  const t = teile();
  const root = new THREE.Group();
  root.name = 'phoenix';
  const wy = a.H * 0.5;
  root.position.set(0, wy, a.zBack * 0.55);
  a.body.add(root);
  const size = Math.max(0.75, a.H * 1.7);
  const wings = [-1, 1].map((s) => {
    const piv = new THREE.Group();
    piv.position.x = s * a.R * 0.6;
    root.add(piv);
    const lay = (m, k, z) => {
      const p = new THREE.Mesh(t.plane, m);
      // Textur-Wurzel unten links → an den Drehpunkt; Flügel wächst nach außen und oben
      p.position.set(s * size * k * 0.43, size * k * 0.4, z);
      p.scale.set(s * size * k, size * k, 1);
      p.renderOrder = 3;
      piv.add(p);
      return p;
    };
    return { piv, a: lay(t.wingA, 1, 0), b: lay(t.wingB, 1.12, -0.01) };
  });
  // Glut hinter dem Körper
  const glow = new THREE.Sprite(t.glow);
  glow.position.set(0, 0, -0.02);
  glow.scale.setScalar(a.H * 2.4);
  glow.renderOrder = 2;
  root.add(glow);
  // aufsteigende Funken (wenige)
  const embers = [];
  for (let i = 0; i < 7; i++) {
    const e = new THREE.Sprite(t.ember);
    e.scale.setScalar(0.0001);
    e.renderOrder = 4;
    a.body.add(e);
    embers.push({ s: e, ph: i / 7, x: (Math.random() - 0.5) * a.R * 2.6, z: a.zBack * 0.6 + (Math.random() - 0.5) * 0.2, sp: 0.35 + Math.random() * 0.3 });
  }
  // Knochenflügel weichen den Flammenflügeln
  for (const w of a.wings) w.visible = false;
  const seed = Math.random() * 10;
  return (time, fight) => {
    const tt = time + seed;
    const flap = Math.sin(tt * (2.2 + fight * 2.5));
    wings.forEach((w, i) => {
      const s = i ? 1 : -1;
      w.piv.rotation.set(0.15, s * (0.35 + flap * 0.28), s * (0.12 + flap * 0.1));
      const fl = 1 + 0.05 * Math.sin(tt * 13 + i * 2) + 0.04 * Math.sin(tt * 21 + i);
      w.a.scale.y = Math.abs(w.a.scale.x) * fl;
      w.b.scale.y = Math.abs(w.b.scale.x) * (1.04 + 0.08 * Math.sin(tt * 9 + i * 3));
    });
    glow.material.opacity = 0.45 + 0.12 * Math.sin(tt * 7) + 0.06 * Math.sin(tt * 17);
    glow.scale.setScalar(a.H * (2.3 + 0.15 * Math.sin(tt * 5)));
    for (const e of embers) {
      const k = (tt * e.sp * 0.5 + e.ph) % 1;
      e.s.position.set(e.x + Math.sin(tt * 2 + e.ph * 9) * 0.06, a.H * (0.2 + k * 1.3), e.z);
      e.s.scale.setScalar(0.07 * Math.sin(k * Math.PI) + 0.0001);
    }
  };
}

function saber(a) {
  const t = teile();
  let w = a.weapon;
  if (w) for (const c of w.children) c.visible = false; // das alte Teil weicht dem Schwert
  else {
    // keine Waffe im Ausrüstungsplatz: Halter an derselben Stelle wie in monsters.js (rechte Hand)
    w = new THREE.Group();
    w.position.set(...(a.hand ? a.hand.pos : [0.01, -0.17, 0.05]));
    w.rotation.set(...(a.hand ? a.hand.rot : [0.35, 0, -0.85]));
    w.scale.setScalar(a.hand ? a.hand.scale : 0.64);
    a.arm.add(w);
  }
  const g = new THREE.Group();
  g.name = 'saber';
  w.add(g);
  const put = (geo, m, pos, scl, rot) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(...pos);
    o.scale.set(...scl);
    if (rot) o.rotation.set(...rot);
    g.add(o);
    return o;
  };
  // Griff mit Goldparierstange und rotem Juwel, Knauf
  put(t.cyl, t.grip, [0, 0.12, 0], [0.04, 0.24, 0.04]);
  put(t.sph, t.gold, [0, -0.01, 0], [0.055, 0.055, 0.055]);
  put(t.box, t.gold, [0, 0.26, 0], [0.32, 0.05, 0.08]);
  put(t.cone, t.gold, [0.19, 0.27, 0], [0.04, 0.1, 0.04], [0, 0, -Math.PI / 2 - 0.35]);
  put(t.cone, t.gold, [-0.19, 0.27, 0], [0.04, 0.1, 0.04], [0, 0, Math.PI / 2 + 0.35]);
  put(t.sph, t.jewel, [0, 0.26, 0.045], [0.035, 0.035, 0.02]);
  // Klinge: weißheißer Kern + zwei gekreuzte Glutflächen + Flammenrand
  const L = 1.0, y0 = 0.29;
  put(t.cyl, t.core, [0, y0 + L / 2, 0], [0.012, L, 0.012]);
  put(t.cone, t.core, [0, y0 + L + 0.03, 0], [0.012, 0.06, 0.012]);
  for (const r of [0, Math.PI / 2]) put(t.plane, t.solid, [0, y0 + L / 2, 0], [0.11, L, 1], [0, r, 0]).renderOrder = 3;
  const blades = [0, Math.PI / 2].map((r) => {
    const p = put(t.plane, t.blade, [0, y0 + L / 2 + 0.02, 0], [0.2, L + 0.08, 1], [0, r, 0]);
    p.renderOrder = 4;
    return p;
  });
  const edges = [0, Math.PI / 2].map((r) => {
    const p = put(t.plane, t.edge, [0, y0 + L / 2 + 0.1, 0], [0.32, L + 0.25, 1], [0, r + Math.PI / 4, 0]);
    p.renderOrder = 5;
    return p;
  });
  const halo = new THREE.Sprite(t.halo);
  halo.position.set(0, y0 + L * 0.5, 0);
  halo.scale.set(0.6, 1.4, 1);
  halo.renderOrder = 3;
  g.add(halo);
  // Funken beim Schwingen: kleiner Vorrat im Körper (fliegen frei, nicht mit der Hand)
  const sparks = [];
  for (let i = 0; i < 8; i++) {
    const s = new THREE.Sprite(t.ember);
    s.scale.setScalar(0.0001);
    s.renderOrder = 6;
    a.body.add(s);
    sparks.push({ s, v: new THREE.Vector3(), life: 0 });
  }
  const tip = new THREE.Vector3(), last = new THREE.Vector3(), inv = new THREE.Matrix4();
  let have = false, next = 0, prevT = 0;
  const seed = Math.random() * 10;
  return (time) => {
    const tt = time + seed;
    const dt = Math.min(0.1, Math.max(0, time - prevT));
    prevT = time;
    // Flackern: Rand wabert, Klinge pulsiert
    blades.forEach((b, i) => (b.scale.x = 0.2 * (1 + 0.1 * Math.sin(tt * 19 + i * 2))));
    edges.forEach((e, i) => {
      e.scale.x = 0.32 * (1 + 0.15 * Math.sin(tt * 11 + i * 1.7));
      e.scale.y = (L + 0.25) * (1 + 0.04 * Math.sin(tt * 15 + i));
    });
    halo.material.opacity = 0.35 + 0.1 * Math.sin(tt * 9);
    // Spitze im Körperraum; schnelle Bewegung → Funken
    tip.set(0, y0 + L * 0.85, 0);
    g.localToWorld(tip);
    a.body.updateWorldMatrix(true, false);
    inv.copy(a.body.matrixWorld).invert();
    tip.applyMatrix4(inv);
    const speed = have && dt > 0 ? tip.distanceTo(last) / dt : 0;
    if (have && speed > 1.2 && time >= next) {
      next = time + 0.035;
      const sp = sparks.find((x) => x.life <= 0);
      if (sp) {
        sp.life = 0.45;
        sp.s.position.copy(tip);
        sp.v.subVectors(tip, last).multiplyScalar(0.4 / Math.max(dt, 0.016)).add(new THREE.Vector3((Math.random() - 0.5) * 0.8, Math.random() * 0.8, (Math.random() - 0.5) * 0.8));
      }
    }
    last.copy(tip);
    have = true;
    for (const sp of sparks) {
      if (sp.life <= 0) continue;
      sp.life -= dt;
      sp.v.y -= 3 * dt;
      sp.s.position.addScaledVector(sp.v, dt);
      sp.s.scale.setScalar(Math.max(0.0001, 0.13 * (sp.life / 0.45)));
      if (sp.life <= 0) sp.s.scale.setScalar(0.0001);
    }
  };
}

// ---------------------------------------------------------------------------------------------
// Weitere Skins (Item-Ausbau 10.12., src/config.ts SKINS 1–8): eine Haut über dem Rumpf (gleiche Geometrie wie die
// Hülle, per polygonOffset davor; Augen und Mund liegen weiter vorn und bleiben sichtbar) plus wenige Teilchen.
// Materialien und Texturen je Skin einmal für alle Monster; keine Lichter.
// ---------------------------------------------------------------------------------------------
function muster(art) {
  return leinwand(256, 256, (g, w, h) => {
    const R = (() => { let s = art * 977 + 13; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
    const blobs = (cols, n, rmin, rmax, alpha = 1) => {
      for (let i = 0; i < n; i++) {
        g.globalAlpha = alpha;
        g.fillStyle = cols[i % cols.length];
        const x = R() * w, y = R() * h, r = rmin + R() * (rmax - rmin);
        for (const dx of [-w, 0, w]) {
          g.beginPath();
          g.ellipse(x + dx, y, r, r * (0.6 + R() * 0.5), R() * 3, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    };
    if (art === 1) { // Tarn: Flecken in Grün, Oliv, Braun
      g.fillStyle = '#6b7a3e'; g.fillRect(0, 0, w, h);
      blobs(['#3f5a2a', '#8a7a4a', '#2a3a1e', '#9aa85a'], 38, 14, 34);
    } else if (art === 2) { // Bonbon: rosa-weiße Schrägstreifen mit Zuckerpunkten
      g.fillStyle = '#fff4f8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ff6ab0';
      for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 16, 0); g.lineTo(i * 32 + 16 + h * 0.6, h); g.lineTo(i * 32 + h * 0.6, h); g.fill(); }
      blobs(['#ffe14d', '#6be3ff', '#ffffff'], 40, 2, 4);
    } else if (art === 3) { // Frost: Eiskristall-Linien, halb durchsichtig
      g.fillStyle = 'rgba(190,235,255,0.55)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 2;
      for (let i = 0; i < 26; i++) { const x = R() * w, y = R() * h, l = 8 + R() * 14; for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3; g.beginPath(); g.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    } else if (art === 4) { // Moos: grüne Polster, dazwischen bleibt die Haut sichtbar
      g.clearRect(0, 0, w, h);
      blobs(['#3f8a2a', '#5ab03a', '#2f6a22', '#7ac850'], 70, 8, 22, 0.95);
    } else if (art === 5) { // Lava: dunkles Gestein
      g.fillStyle = '#2a1f24'; g.fillRect(0, 0, w, h);
      blobs(['#3a2a30', '#1a1418', '#4a3036'], 30, 10, 26);
    } else if (art === 50) { // Lava-Risse (leuchtend, additiv)
      g.clearRect(0, 0, w, h);
      g.strokeStyle = '#ff7a1a'; g.lineCap = 'round';
      for (let i = 0; i < 14; i++) {
        let x = R() * w, y = R() * h;
        g.lineWidth = 2 + R() * 3;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 50; y += (R() - 0.3) * 40; g.lineTo(x, y); }
        g.stroke();
      }
    } else if (art === 6) { // Schatten: Violett-Schwarz, wolkig
      g.fillStyle = '#1c1430'; g.fillRect(0, 0, w, h);
      blobs(['#2e1f4e', '#120c20', '#3a2860'], 40, 12, 30, 0.8);
    } else if (art === 7) { // Gold: leicht gehämmert
      g.fillStyle = '#e8b830'; g.fillRect(0, 0, w, h);
      blobs(['#ffd84a', '#c8961a', '#fff0a0'], 60, 4, 12, 0.5);
    } else if (art === 8) { // Galaxie: Nachthimmel mit Nebeln und Sternen
      g.fillStyle = '#0e0c30'; g.fillRect(0, 0, w, h);
      blobs(['#3a1a6a', '#1a3a7a', '#6a1a5a'], 14, 20, 50, 0.55);
      g.fillStyle = '#ffffff';
      for (let i = 0; i < 90; i++) { const r = R() < 0.1 ? 2.2 : 1; g.beginPath(); g.arc(R() * w, R() * h, r, 0, Math.PI * 2); g.fill(); }
    } else if (art === 9) { // Wüste: Sand mit Dünenwellen
      g.fillStyle = '#e2c27a'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(160,110,50,0.55)'; g.lineWidth = 3;
      for (let y = 8; y < h; y += 22) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x / 20 + y) * 6); g.stroke(); }
      blobs(['#f2d898', '#c89a52'], 40, 2, 4, 0.7);
    } else if (art === 10) { // Pirat: Matrosenstreifen
      g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#1f2c5a';
      for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 14);
    } else if (art === 11) { // Meer: Wellen in Blau
      g.fillStyle = '#1c6fc4'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(160,230,255,0.85)'; g.lineWidth = 4;
      for (let y = 10; y < h; y += 26) { g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, y + Math.sin(x / 14 + y * 0.3) * 5); g.stroke(); }
      blobs(['#2f9ae0', '#0f4a96'], 18, 10, 20, 0.35);
    } else if (art === 12) { // Gift: giftgrün mit Blasen
      g.fillStyle = '#4fae1a'; g.fillRect(0, 0, w, h);
      blobs(['#9bff3a', '#2a6a10', '#c8ff6a'], 50, 5, 16, 0.85);
      g.strokeStyle = '#1a3a08'; g.lineWidth = 2;
      for (let i = 0; i < 20; i++) { g.beginPath(); g.arc(R() * w, R() * h, 4 + R() * 8, 0, Math.PI * 2); g.stroke(); }
    } else if (art === 13) { // Ritter: Metallplatten mit Nieten
      g.fillStyle = '#a8adbb'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#5a5f70'; g.lineWidth = 3;
      for (let y = 0; y <= h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      for (let x = 0; x <= w; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      g.fillStyle = '#e8eaf0';
      for (let y = 8; y < h; y += 64) for (let x = 8; x < w; x += 32) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
    } else if (art === 14) { // Blitz: Nachtblau mit gelben Zacken
      g.fillStyle = '#1a2266'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#ffe94a'; g.lineWidth = 5; g.lineJoin = 'miter';
      for (let i = 0; i < 7; i++) { let x = R() * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < h) { x += (R() - 0.5) * 40; y += 18 + R() * 16; g.lineTo(x, y); } g.stroke(); }
    } else if (art === 15) { // Roboter: Paneele mit Schaltlinien
      g.fillStyle = '#8c96a8'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#3a4252'; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) g.strokeRect(R() * w, R() * h, 30 + R() * 60, 20 + R() * 40);
      g.strokeStyle = '#3affd0'; g.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y); g.lineTo(x + 30, y + 20); g.stroke(); g.fillStyle = '#3affd0'; g.fillRect(x + 27, y + 18, 6, 6); }
    } else if (art === 16) { // Geist: bleich, wolkig
      g.fillStyle = '#e6f0ff'; g.fillRect(0, 0, w, h);
      blobs(['#c4d6f4', '#ffffff', '#b8c8ea'], 30, 14, 34, 0.6);
    } else if (art === 17) { // Eisdrache: blaue Schuppen
      g.fillStyle = '#5aa8e6'; g.fillRect(0, 0, w, h);
      for (let y = 0; y < h + 16; y += 16) for (let x = (y / 16) % 2 ? 0 : 12; x < w + 24; x += 24) {
        g.fillStyle = (x + y) % 3 ? '#8fd0ff' : '#3a86cc';
        g.beginPath(); g.arc(x, y, 12, 0, Math.PI); g.fill();
        g.strokeStyle = '#e8f8ff'; g.lineWidth = 1.5; g.stroke();
      }
    } else if (art === 18) { // Engel: weiß mit goldenen Federbögen
      g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h);
      g.strokeStyle = 'rgba(230,180,60,0.7)'; g.lineWidth = 2;
      for (let y = 0; y < h + 20; y += 20) for (let x = (y / 20) % 2 ? 0 : 16; x < w + 32; x += 32) { g.beginPath(); g.arc(x, y, 16, 0.2, Math.PI - 0.2); g.stroke(); }
    } else if (art === 19) { // Dämon: dunkelrot mit schwarzen Rissen
      g.fillStyle = '#7a0e14'; g.fillRect(0, 0, w, h);
      blobs(['#a0141e', '#4a060a'], 30, 10, 26, 0.7);
      g.strokeStyle = '#120204'; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < 12; i++) { let x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (R() - 0.5) * 40; y += (R() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
    } else if (art === 90 || art === 91 || art === 92) { // Flügel: 90 Federn (Engel), 91 Eisdrache, 92 Fledermaus (Dämon)
      g.clearRect(0, 0, w, h);
      if (art === 90) {
        for (let k = 0; k < 7; k++) {
          g.fillStyle = k % 2 ? '#ffffff' : '#f4ecd8';
          g.beginPath(); g.ellipse(30 + k * 26, 120 + k * 8, 22, 90 - k * 8, -0.5 + k * 0.08, 0, Math.PI * 2); g.fill();
        }
        g.strokeStyle = '#e6b43c'; g.lineWidth = 4; g.beginPath(); g.moveTo(10, 40); g.quadraticCurveTo(130, 20, 240, 110); g.stroke();
      } else {
        const col = art === 91 ? '#9fdcff' : '#3a0a10', rib = art === 91 ? '#e8f8ff' : '#c8202c';
        g.fillStyle = col;
        g.beginPath(); g.moveTo(8, 30);
        g.lineTo(248, 40); g.quadraticCurveTo(220, 120, 240, 200);
        g.quadraticCurveTo(190, 160, 170, 220); g.quadraticCurveTo(120, 150, 90, 230); g.quadraticCurveTo(60, 140, 8, 160); g.closePath(); g.fill();
        g.strokeStyle = rib; g.lineWidth = 5;
        for (const [x, y] of [[248, 40], [240, 200], [170, 220], [90, 230]]) { g.beginPath(); g.moveTo(8, 34); g.lineTo(x, y); g.stroke(); }
      }
    }
  });
}

const SKIN_LOOK = {
  // haut: Material der Haut; extra: Zusatzteile; teil: Art der Teilchen
  1: { name: 'Tarn-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(1), roughness: 0.85 }) }) },
  2: { name: 'Bonbon-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(2), roughness: 0.25 }), teil: 'zucker' }) },
  3: { name: 'Frost-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(3), transparent: true, roughness: 0.1, metalness: 0.2, emissive: 0x6fc8ff, emissiveIntensity: 0.25 }), zacken: 0xbfefff, teil: 'schnee' }) },
  4: { name: 'Moos-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(4), transparent: true, alphaTest: 0.3, roughness: 0.95 }), pilz: true, teil: 'blatt' }) },
  5: { name: 'Lava-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(5), roughness: 0.9 }), glut: new THREE.MeshBasicMaterial({ map: m(50), color: 0xffa040, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), teil: 'glut' }) },
  6: { name: 'Schatten-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(6), transparent: true, opacity: 0.88, roughness: 0.6, emissive: 0x3a1a6a, emissiveIntensity: 0.35 }), aura: 0x8a4aff, teil: 'rauch' }) },
  7: { name: 'Gold-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(7), metalness: 0.95, roughness: 0.22, emissive: 0x6a4a00, emissiveIntensity: 0.25 }), aura: 0xffcf3a, teil: 'glitzer' }) },
  8: { name: 'Galaxie-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(8), emissiveMap: m(8), emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.4 }), aura: 0x6a8aff, teil: 'sterne' }) },
  // Zweiter Schwung (20 Skins insgesamt): Zusatzteile fluegel (90 Federn, 91 Eis, 92 Fledermaus), hoerner, ring
  // (Heiligenschein), antenne, feder (Helmbusch), kappe (Kopftuch).
  9: { name: 'Wüsten-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(9), roughness: 0.95 }), teil: 'sand' }) },
  10: { name: 'Piraten-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(10), roughness: 0.7 }), kappe: 0xd2232a }) },
  11: { name: 'Meeres-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(11), roughness: 0.15, metalness: 0.1 }), teil: 'blasen' }) },
  12: { name: 'Gift-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(12), roughness: 0.4, emissive: 0x3aff1a, emissiveIntensity: 0.15 }), teil: 'blasen', teilFarbe: 0x9bff3a, aura: 0x6aff2a }) },
  13: { name: 'Ritter-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(13), metalness: 0.85, roughness: 0.3 }), feder: 0xd2232a }) },
  14: { name: 'Blitz-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(14), emissiveMap: m(14), emissive: 0xfff06a, emissiveIntensity: 0.6, roughness: 0.4 }), aura: 0x6a9aff, teil: 'funken' }) },
  15: { name: 'Roboter-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(15), emissiveMap: m(15), emissive: 0x3affd0, emissiveIntensity: 0.25, metalness: 0.8, roughness: 0.35 }), antenne: 0x3affd0 }) },
  16: { name: 'Geister-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(16), transparent: true, opacity: 0.72, emissive: 0x9ab8ff, emissiveIntensity: 0.45, roughness: 0.8 }), aura: 0xbcd0ff, teil: 'rauch', teilFarbe: 0xe8f0ff }) },
  17: { name: 'Eisdrachen-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(17), roughness: 0.2, metalness: 0.3, emissive: 0x3a8aff, emissiveIntensity: 0.2 }), fluegel: 91, hoerner: 0xe8f8ff, aura: 0x8fdcff, teil: 'schnee' }) },
  18: { name: 'Engel-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(18), roughness: 0.5, emissive: 0xfff0c8, emissiveIntensity: 0.25 }), fluegel: 90, ring: 0xffd84a, aura: 0xfff0a0, teil: 'glitzer' }) },
  19: { name: 'Dämonen-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(19), roughness: 0.6, emissive: 0x6a0008, emissiveIntensity: 0.35 }), fluegel: 92, hoerner: 0x1a0a0a, aura: 0xff2a1a, teil: 'glut' }) },
  20: { name: 'Blumen-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(2), color: 0xffa8d8, roughness: 0.5, emissive: 0x5a1a40, emissiveIntensity: 0.25 }), ring: 0x9bff7a, aura: 0xff9ad0, teil: 'blatt', teilFarbe: 0xff8ac8 }) },
  // Unikate
  21: { name: 'Kosmos-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(8), emissiveMap: m(8), color: 0xff9ae8, emissive: 0xff7ae0, emissiveIntensity: 0.9, metalness: 0.4, roughness: 0.3 }), fluegel: 92, ring: 0x6ff5e0, hoerner: 0x2a1a6a, aura: 0xff5ad0, teil: 'sterne' }) },
  22: { name: 'Kristallgott-Skin', make: (m) => ({ haut: new THREE.MeshStandardMaterial({ map: m(17), color: 0xbafff0, metalness: 0.7, roughness: 0.08, emissive: 0x2affd0, emissiveIntensity: 0.55 }), fluegel: 91, ring: 0xff5ad0, hoerner: 0xbafff0, aura: 0x6ff5e0, teil: 'glitzer' }) },
};
const SKIN_MAT = new Map();
let RING = null;
const ringGeo = () => RING || (RING = new THREE.TorusGeometry(1, 0.09, 6, 28));
const MUSTER = new Map();
function skinTeile(id) {
  let e = SKIN_MAT.get(id);
  if (e) return e;
  const m = (art) => {
    let t = MUSTER.get(art);
    if (!t) { t = muster(art); t.wrapS = t.wrapT = THREE.RepeatWrapping; MUSTER.set(art, t); }
    return t;
  };
  e = SKIN_LOOK[id].make(m);
  e.haut.polygonOffset = true;
  e.haut.polygonOffsetFactor = -1;
  e.haut.polygonOffsetUnits = -1;
  const dot = teile().ember.map;
  const farbe = e.teilFarbe ?? { zucker: 0xffb4e0, schnee: 0xffffff, blatt: 0x7ac850, glut: 0xff8a2a, rauch: 0x6a3aaa, glitzer: 0xfff0a0, sterne: 0xbfd4ff, sand: 0xd8b070, blasen: 0xbfefff, funken: 0xfff06a }[e.teil];
  const normal = e.teil === 'blatt' || e.teil === 'rauch' || e.teil === 'sand';
  if (e.teil) e.punkt = new THREE.SpriteMaterial({ map: dot, color: farbe, transparent: true, blending: normal ? THREE.NormalBlending : THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  if (e.fluegel) e.fluegelMat = new THREE.MeshBasicMaterial({ map: m(e.fluegel), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, fog: false, ...(e.fluegel === 92 ? {} : { color: 0xf0f0f0 }) });
  if (e.hoerner !== undefined) e.hornMat = new THREE.MeshStandardMaterial({ color: e.hoerner, roughness: 0.35, metalness: 0.2 });
  if (e.ring !== undefined) e.ringMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(e.ring).multiplyScalar(1.4), toneMapped: false, fog: false });
  if (e.antenne !== undefined) { e.metallMat = new THREE.MeshStandardMaterial({ color: 0x5a6272, metalness: 0.9, roughness: 0.3 }); e.lampeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(e.antenne).multiplyScalar(1.5), toneMapped: false, fog: false }); }
  if (e.feder !== undefined) e.federMat = new THREE.MeshStandardMaterial({ color: e.feder, roughness: 0.8 });
  if (e.kappe !== undefined) { e.kappeMat = new THREE.MeshStandardMaterial({ color: e.kappe, roughness: 0.75 }); e.punkteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 }); }
  if (e.aura) e.auraMat = new THREE.SpriteMaterial({ map: dot, color: e.aura, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });
  if (e.zacken) e.zackenMat = new THREE.MeshStandardMaterial({ color: e.zacken, roughness: 0.1, metalness: 0.3, emissive: 0x4ab0ff, emissiveIntensity: 0.4 });
  if (e.pilz) { e.pilzRot = new THREE.MeshStandardMaterial({ color: 0xe2372b, roughness: 0.6 }); e.pilzStiel = new THREE.MeshStandardMaterial({ color: 0xf3e6c8, roughness: 0.8 }); }
  SKIN_MAT.set(id, e);
  return e;
}

function skinLook(a, id) {
  if (!SKIN_LOOK[id]) return null;
  const e = skinTeile(id);
  const t = teile();
  // Haut: beim alten Monster die eine Hülle, beim neuen (helden.js) alle Haut-Netze (Rumpf, Kopf, Kiefer, Arme, Beine, Schwanz)
  const huellen = a.haut && a.haut.length ? a.haut : [a.body.children.find((c) => c.isMesh && c.geometry)].filter(Boolean);
  if (!huellen.length) return null;
  let glut = null;
  const paare = []; // [Hülle, Haut, Glut]
  for (const hull of huellen) {
    const haut = new THREE.Mesh(hull.geometry, e.haut);
    haut.position.copy(hull.position);
    haut.rotation.copy(hull.rotation);
    haut.scale.copy(hull.scale);
    haut.name = 'skin';
    hull.parent.add(haut);
    if (e.glut) {
      glut = new THREE.Mesh(hull.geometry, e.glut);
      glut.position.copy(hull.position);
      glut.rotation.copy(hull.rotation);
      glut.scale.copy(hull.scale);
      hull.parent.add(glut);
    }
    paare.push([hull, haut, e.glut ? glut : null]);
  }
  // Zusatzteile
  if (e.zackenMat) { // Frost: Eiszacken auf Kopf und Schultern
    for (const [x, y, s, rz] of [[0, 1.0, 0.13, 0], [-0.35, 0.95, 0.09, 0.5], [0.35, 0.95, 0.09, -0.5], [-0.75, 0.62, 0.07, 1.0], [0.75, 0.62, 0.07, -1.0]]) {
      const z = new THREE.Mesh(t.cone, e.zackenMat);
      z.position.set(x * a.R, y * a.H, 0);
      z.scale.set(s * a.H * 0.6, s * a.H * 2.2, s * a.H * 0.6);
      z.rotation.z = rz;
      a.body.add(z);
    }
  }
  if (e.pilzRot) { // Moos: zwei kleine Pilze auf dem Kopf
    for (const [x, s] of [[-0.25, 1], [0.2, 0.7]]) {
      const st = new THREE.Mesh(t.cyl, e.pilzStiel);
      st.position.set(x * a.R, a.H * (0.97 + 0.04 * s), 0);
      st.scale.set(0.03 * s * a.H, 0.12 * s * a.H, 0.03 * s * a.H);
      const hut = new THREE.Mesh(t.sph, e.pilzRot);
      hut.position.set(x * a.R, a.H * (0.97 + 0.04 * s) + 0.07 * s * a.H, 0);
      hut.scale.set(0.09 * s * a.H, 0.05 * s * a.H, 0.09 * s * a.H);
      a.body.add(st, hut);
    }
  }
  if (e.hornMat) { // Hörner auf dem Kopf, nach außen gebogen
    for (const sx of [-1, 1]) {
      const hn = new THREE.Mesh(t.cone, e.hornMat);
      hn.position.set(sx * a.R * 0.32, a.H * 1.0, 0);
      hn.scale.set(a.H * 0.07, a.H * 0.28, a.H * 0.07);
      hn.rotation.z = -sx * 0.45;
      a.body.add(hn);
    }
  }
  if (e.ringMat) { // Heiligenschein
    const ring = new THREE.Mesh(ringGeo(), e.ringMat);
    ring.position.set(0, a.H * 1.22, 0);
    ring.rotation.x = Math.PI / 2 - 0.25;
    ring.scale.setScalar(a.R * 0.42);
    a.body.add(ring);
  }
  if (e.metallMat) { // Antenne mit Leuchtkugel
    const st = new THREE.Mesh(t.cyl, e.metallMat);
    st.position.set(0, a.H * 1.08, 0);
    st.scale.set(a.H * 0.015, a.H * 0.22, a.H * 0.015);
    const ku = new THREE.Mesh(t.sph, e.lampeMat);
    ku.position.set(0, a.H * 1.2, 0);
    ku.scale.setScalar(a.H * 0.05);
    a.body.add(st, ku);
    for (const sx of [-1, 1]) { // Bolzen an den Seiten
      const b = new THREE.Mesh(t.cyl, e.metallMat);
      b.position.set(sx * a.R * 0.98, a.H * 0.62, 0);
      b.rotation.z = Math.PI / 2;
      b.scale.set(a.H * 0.05, a.H * 0.08, a.H * 0.05);
      a.body.add(b);
    }
  }
  if (e.federMat) { // Helmbusch
    for (let k = 0; k < 3; k++) {
      const f = new THREE.Mesh(t.sph, e.federMat);
      f.position.set(0, a.H * (1.02 + k * 0.02), -a.R * (0.05 + k * 0.18));
      f.scale.set(a.H * 0.05, a.H * 0.12, a.H * 0.1);
      f.rotation.x = -0.5 - k * 0.25;
      a.body.add(f);
    }
  }
  if (e.kappeMat) { // Kopftuch mit Punkten und Knoten
    const k = new THREE.Mesh(t.sph, e.kappeMat);
    k.position.set(0, a.H * 0.9, 0);
    k.scale.set(a.R * 0.72, a.H * 0.16, a.R * 0.7);
    a.body.add(k);
    for (const sx of [-1, 1]) {
      const kn = new THREE.Mesh(t.sph, e.kappeMat);
      kn.position.set(a.R * 0.55, a.H * 0.88, a.zBack * 0.7 + sx * 0.02);
      kn.scale.set(a.H * 0.05, a.H * 0.09, a.H * 0.04);
      kn.rotation.z = sx * 0.6;
      a.body.add(kn);
    }
    for (const [px, pz] of [[-0.3, 0.55], [0.2, 0.62], [0.45, 0.35]]) {
      const d = new THREE.Mesh(t.sph, e.punkteMat);
      d.position.set(px * a.R, a.H * 0.98, pz * a.R);
      d.scale.setScalar(a.H * 0.025);
      a.body.add(d);
    }
  }
  const fl = [];
  if (e.fluegelMat) { // Flügel hinten: je Seite ein Drehpunkt, die Fläche schlägt sanft
    for (const sx of [-1, 1]) {
      const piv = new THREE.Group();
      piv.position.set(sx * a.R * 0.35, a.H * 0.62, a.zBack * 0.85);
      const w = new THREE.Mesh(t.plane, e.fluegelMat);
      const L = a.H * 1.15;
      w.scale.set(L * sx, L * 0.8, 1);
      w.position.set(sx * L * 0.5, L * 0.12, 0);
      piv.add(w);
      a.body.add(piv);
      fl.push({ piv, sx });
    }
  }
  let aura = null;
  if (e.auraMat) {
    aura = new THREE.Sprite(e.auraMat);
    aura.position.set(0, a.H * 0.5, a.zBack * 1.3);
    aura.scale.setScalar(a.H * 2.4);
    aura.renderOrder = 2;
    a.body.add(aura);
  }
  // Teilchen: wenige Sprites, die je nach Art steigen, fallen oder kreisen
  const n = e.punkt ? 5 : 0;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const s = new THREE.Sprite(e.punkt);
    s.renderOrder = 3;
    a.body.add(s);
    pts.push({ s, ph: i / n });
  }
  const seed = Math.random() * 10;
  const art = e.teil;
  return (time) => {
    const tt = time + seed;
    for (const [hull, haut, gl] of paare) {
      haut.scale.copy(hull.scale); haut.position.copy(hull.position);
      if (gl) { gl.scale.copy(hull.scale); gl.position.copy(hull.position); }
    }
    if (glut) glut.material.opacity = 0.7 + 0.3 * Math.sin(tt * 2.3);
    if (aura) aura.material.opacity = 0.2 + 0.08 * Math.sin(tt * 1.7);
    for (const f of fl) { f.piv.rotation.y = f.sx * (0.55 + 0.3 * Math.sin(tt * 3.2)); f.piv.rotation.z = f.sx * 0.15; }
    for (const p of pts) {
      const u = (tt * (art === 'sterne' ? 0.25 : 0.35) + p.ph) % 1;
      const ang = p.ph * Math.PI * 2;
      let x, y, z, sc;
      if (art === 'sterne' || art === 'glitzer') { // kreisen bzw. funkeln um den Körper
        const w = art === 'sterne' ? tt * 0.9 + ang : ang;
        x = Math.cos(w) * a.R * 1.35; z = Math.sin(w) * a.R * 1.1; y = a.H * (0.3 + 0.6 * ((p.ph * 1.7) % 1));
        sc = a.H * (art === 'sterne' ? 0.11 : 0.16) * (0.5 + 0.5 * Math.abs(Math.sin(tt * 3 + ang * 3)));
      } else if (art === 'funken') { // springen kurz am Körper auf
        const k = Math.floor(tt * 4 + p.ph * 7);
        const w = k * 2.4 + ang;
        x = Math.cos(w) * a.R * 1.05; z = Math.sin(w) * a.R * 0.9; y = a.H * (0.25 + 0.7 * (((k * 0.37 + p.ph) % 1)));
        sc = a.H * 0.16 * Math.max(0, Math.sin(((tt * 4 + p.ph * 7) % 1) * Math.PI));
      } else if (art === 'blasen') { // steigen in Schlangenlinien auf
        x = Math.cos(ang * 2) * a.R * 0.9 + Math.sin(tt * 3 + ang) * 0.04; z = Math.sin(ang * 2) * a.R * 0.6; y = a.H * (0.2 + u * 1.2);
        sc = a.H * 0.07 * Math.min(1, (1 - u) * 3);
      } else if (art === 'schnee' || art === 'blatt' || art === 'zucker' || art === 'sand') { // fallen langsam
        x = Math.cos(ang * 2) * a.R * 1.2; z = Math.sin(ang * 2) * a.R; y = a.H * (1.3 - u * 1.3);
        sc = a.H * (art === 'blatt' ? 0.08 : 0.07) * Math.min(1, (1 - u) * 4);
      } else { // glut, rauch: steigen auf
        x = Math.cos(ang * 3) * a.R * 0.6 + Math.sin(tt + ang) * 0.03; z = a.zBack * 0.3; y = a.H * (0.6 + u * 0.9);
        sc = a.H * (art === 'rauch' ? 0.25 : 0.09) * Math.sin(u * Math.PI);
      }
      p.s.position.set(x, y, z);
      p.s.scale.setScalar(Math.max(0.0001, sc));
    }
  };
}

/** Hängt Phönix-Skin, weitere Skins (want.skin 1–19) und/oder Laserschwert an eine Figur aus createMonster und umwickelt fig.update. */
export function spezial(fig, want = {}) {
  const mehr = Number.isInteger(want.skin) && want.skin >= 1 && !!SKIN_LOOK[want.skin];
  if (!fig || !fig.group || !(want.phoenix || want.saber || mehr)) return { phoenix: false, saber: false, skin: 0 };
  const a = anker(fig);
  if (!a) return { phoenix: false, saber: false, skin: 0 };
  const ticks = [];
  if (want.phoenix) ticks.push(phoenix(a));
  const sk = mehr && !want.phoenix ? skinLook(a, want.skin) : null;
  if (sk) ticks.push(sk);
  const sb = want.saber ? saber(a) : null;
  if (sb) ticks.push(sb);
  const orig = fig.update;
  let fight = 0;
  fig.update = function (t, dt, state) {
    const r = orig ? orig.call(this, t, dt, state) : undefined;
    fight += ((state && state.fighting ? 1 : 0) - fight) * Math.min(1, (dt || 0.016) * 5);
    for (const f of ticks) f(t || 0, fight);
    return r;
  };
  return { phoenix: !!want.phoenix, saber: !!sb, skin: sk ? want.skin : 0 };
}
