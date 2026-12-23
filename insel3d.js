// Zeichnet Inseln mit denselben Bausteinen wie das Spiel (islands.js). Ein Zeichner je Bühne, beim Wechsel wird alles freigegeben.
import * as THREE from 'three';
import { createIsland } from './spiel/islands.js';
import { createMonster } from './spiel/monsters.js';

let aktiv = null;
export function weg() { if (aktiv) { aktiv(); aktiv = null; } }

// Tag, Abend, Nacht: [Himmel oben, Boden, Stärke, Sonne, Stärke, Randlicht]
const ZEITEN = [
  [0xcfc4ff, 0x2a9c92, 1.5, 0xffd9b0, 2.3, 0.9],
  [0xffb08a, 0x4a3a80, 1.2, 0xff8a4a, 2.2, 1.2],
  [0x5a66c8, 0x101840, 1.0, 0x9fb4ff, 0.9, 1.6],
];

/** @param plaetze Liste aus { bild, x, y } – x/y in Insel-Einheiten. Gibt die Knöpfe der Bühne zurück. */
export function zeige(ziel, plaetze, { podest = false } = {}) {
  weg();
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const himmel = new THREE.HemisphereLight(); scene.add(himmel);
  const sonne = new THREE.DirectionalLight(); sonne.position.set(6, 10, 8); scene.add(sonne);
  const rand = new THREE.DirectionalLight(0x4fe6ff); rand.position.set(-8, 4, -6); scene.add(rand);
  let zeit = 0;
  const licht = () => {
    const [h, b, hs, s, ss, rs] = ZEITEN[zeit];
    himmel.color.set(h); himmel.groundColor.set(b); himmel.intensity = hs; sonne.color.set(s); sonne.intensity = ss; rand.intensity = rs;
  };
  licht();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 2000);

  const inseln = plaetze.map((p, i) => {
    const isl = createIsland(p.bild, { detail: 'full', phase: i * 2, sign: false, schilder: false });
    const g = new THREE.Group(); g.position.set(p.x, p.y, 0); g.add(isl.group); scene.add(g);
    return { isl, g };
  });
  // Kamera so weit weg, dass alles hineinpasst.
  scene.updateMatrixWorld(true);
  // Platz je Insel messen. Nur die Breite zählt: der Berg dahinter reicht weit nach hinten.
  const sichtbar = (g) => { // nur, was man wirklich sieht (ausgeblendete Teile blähen den Rahmen auf)
    const b = new THREE.Box3();
    g.traverseVisible((o) => { if (o.geometry && !o.isSprite) { o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); b.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
    return b;
  };
  const masse = inseln.map(({ g }) => {
    const b = sichtbar(g);
    return { r: Math.max(b.max.x - g.position.x, g.position.x - b.min.x), unten: b.min.y - g.position.y, oben: b.max.y - g.position.y };
  });
  if (podest && inseln.length === 3) {
    const [eins, zwei, drei] = masse, luft = Math.max(eins.r, zwei.r, drei.r) * 0.16;
    inseln[1].g.position.set(-(zwei.r + luft / 2), 0, 0);
    inseln[2].g.position.set(drei.r + luft / 2, -luft, 0);
    inseln[0].g.position.set(0, Math.max(zwei.oben, drei.oben - luft) + luft - eins.unten, 0);
  }
  const box = new THREE.Box3();
  inseln.forEach(({ g }, i) => {
    const { r, unten, oben } = masse[i], { x, y } = g.position;
    box.expandByPoint(new THREE.Vector3(x - r, y + unten, -r)).expandByPoint(new THREE.Vector3(x + r, y + oben, r));
  });
  const mitte = box.getCenter(new THREE.Vector3()), mass = box.getSize(new THREE.Vector3());
  const weite = mass.x;
  const abstand = (Math.max(weite, mass.y) / 2) / Math.tan(THREE.MathUtils.degToRad(16)) * (podest ? 1 : 1.14); // einzelne Insel: Platz für die Knöpfe rechts
  let zoom = 1, winkel = 0;
  const kamera = () => { camera.position.set(mitte.x, mitte.y + abstand * zoom * 0.32, mitte.z + abstand * zoom * 0.95); camera.lookAt(mitte); };
  const zoomen = (f) => { zoom = Math.min(1.8, Math.max(0.45, zoom * f)); kamera(); };
  kamera();

  ziel.replaceChildren(canvas);
  const groesse = () => {
    const w = ziel.clientWidth || 300, h = ziel.clientHeight || w;
    renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = w < h ? 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(16)) * h / w)) : 32;
    camera.updateProjectionMatrix();
  };
  const beobachter = new ResizeObserver(groesse); beobachter.observe(ziel); groesse();

  // Ein Finger dreht, zwei Finger (oder das Mausrad) zoomen.
  const finger = new Map();
  const spanne = () => { const [a, b] = [...finger.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.onpointerdown = (e) => { finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => {
    const alt = finger.get(e.pointerId); if (!alt) return;
    const vorher = finger.size === 2 ? spanne() : 0;
    finger.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (finger.size === 2) zoomen(vorher / (spanne() || 1)); else if (!podest) winkel += (e.clientX - alt.x) * 0.01;
  };
  canvas.onpointerup = canvas.onpointercancel = (e) => { finger.delete(e.pointerId); };
  canvas.onwheel = (e) => { e.preventDefault(); zoomen(Math.exp(e.deltaY * 0.001)); };

  let t = 0, alt = performance.now(), lauf = 0;
  const bild = (jetzt) => {
    lauf = requestAnimationFrame(bild);
    const dt = Math.min(0.05, (jetzt - alt) / 1000);
    if (dt < 1 / 32) return; // 30 Bilder reichen und schonen den Handy-Akku
    alt = jetzt; t += dt;
    for (const { isl, g } of inseln) { isl.update(t, dt); g.rotation.y = winkel + Math.sin(t * 0.25) * (podest ? 0.18 : 0.5); }
    renderer.render(scene, camera);
  };
  lauf = requestAnimationFrame(bild);
  aktiv = () => { cancelAnimationFrame(lauf); beobachter.disconnect(); for (const { isl } of inseln) isl.dispose?.(); renderer.dispose(); renderer.forceContextLoss(); };
  return {
    tageszeit: () => { zeit = (zeit + 1) % ZEITEN.length; licht(); },
    ansicht: () => { zoom = 1; winkel = 0; kamera(); },
  };
}

/** Ein einzelnes Monster zum Durchprobieren. Gibt setze(view) zurück, das die Figur austauscht. */
export function monsterBuehne(ziel) {
  weg();
  const canvas = document.createElement('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const [h, b, hs, s, ss, rs] = ZEITEN[0];
  scene.add(new THREE.HemisphereLight(h, b, hs));
  const sonne = new THREE.DirectionalLight(s, ss); sonne.position.set(3, 6, 6); scene.add(sonne);
  const rand = new THREE.DirectionalLight(0x4fe6ff, rs); rand.position.set(-6, 3, -5); scene.add(rand);
  // Fester Ausschnitt: so sieht man, dass das Monster mit jeder Stufe wirklich größer wird.
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 1.6, 5.6); camera.lookAt(0, 1, 0);
  ziel.replaceChildren(canvas);
  const groesse = () => {
    const w = ziel.clientWidth || 300, h = ziel.clientHeight || w;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const beobachter = new ResizeObserver(groesse); beobachter.observe(ziel); groesse();
  let figur = null, winkel = 0, x = null;
  canvas.onpointerdown = (e) => { x = e.clientX; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove = (e) => { if (x === null) return; winkel += (e.clientX - x) * 0.012; x = e.clientX; };
  canvas.onpointerup = canvas.onpointercancel = () => { x = null; };
  let t = 0, alt = performance.now(), lauf = 0;
  const bild = (jetzt) => {
    lauf = requestAnimationFrame(bild);
    const dt = Math.min(0.05, (jetzt - alt) / 1000);
    if (dt < 1 / 32) return;
    alt = jetzt; t += dt;
    if (figur) { figur.update(t, dt, {}); figur.group.rotation.y = winkel + Math.sin(t * 0.4) * 0.35; }
    renderer.render(scene, camera);
  };
  lauf = requestAnimationFrame(bild);
  aktiv = () => { cancelAnimationFrame(lauf); beobachter.disconnect(); renderer.dispose(); renderer.forceContextLoss(); };
  return {
    setze(view) { if (figur) scene.remove(figur.group); figur = createMonster(view); scene.add(figur.group); },
  };
}
