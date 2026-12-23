const $ = (s) => document.querySelector(s);
const inhalt = $('#inhalt');
const zahl = (n) => new Intl.NumberFormat('de-DE').format(n);
const kurz = (n) => new Intl.NumberFormat('de-DE', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
/** Element bauen; Texte kommen immer als Text hinein, nie als HTML (Namen sind fremde Eingaben). */
function el(tag, attr = {}, ...kinder) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) if (k === 'on') Object.entries(v).forEach(([n, f]) => e.addEventListener(n, f)); else e.setAttribute(k, v);
  e.append(...kinder.filter((k) => k !== null && k !== undefined));
  return e;
}
// Auf github.io liegen die laufend neuen Daten im Zweig „daten“ (siehe hochladen-github.sh), sonst neben der Seite.
const DATEN = location.hostname.endsWith('.github.io')
  ? `https://raw.githubusercontent.com/${location.hostname.split('.')[0]}/${location.pathname.split('/')[1] || location.hostname}/daten/`
  : 'daten/';
const json = async (f) => { const r = await fetch(DATEN + f, { cache: 'no-cache' }); if (!r.ok) throw new Error(f); return r.json(); };
let start = null, namen = null;
// Die 3D-Insel erwartet Zahlen je Platz; aus den Stufen 0–4 wird die kleinste passende Zahl.
const STUFE_ZAHL = [0, 1, 5, 20, 50];
const insel = async (k) => {
  const e = /^[0-9a-f]{12}$/.test(k) ? (await json(`inseln/${k.slice(0, 2)}.json`))[k] : undefined;
  if (e?.bild && !e.bild.pakete) e.bild.pakete = (e.bild.zier ?? []).map((s) => STUFE_ZAHL[s] ?? 0);
  return e;
};
let drei = null;
const dreiD = async () => (drei ??= await import('./insel3d.js'));
const merken = (k) => { try { if (k) localStorage.setItem('insel', k); else localStorage.removeItem('insel'); } catch { /* privat */ } };
const gemerkt = () => { try { return localStorage.getItem('insel'); } catch { return null; } };

const MEDAILLE = ['🥇', '🥈', '🥉'];
const liste = (zeilen, einheit) => el('ol', { class: 'liste' }, ...zeilen.map(([name, k, wert], i) =>
  el('li', {}, el('a', { href: '#insel/' + k }, el('span', {}, MEDAILLE[i] ?? String(i + 1)), el('span', {}, name), el('span', {}, einheit(wert))))));
const karte = (titel, unter, ...kinder) => el('section', { class: 'karte' }, el('h2', {}, titel), unter ? el('p', { class: 'unter' }, unter) : null, ...kinder);
/** Befehl, so wie man ihn im Chat schreibt: schräges Gold-Schild. */
const cmd = (wort) => el('span', { class: 'cmd' }, wort);
const buehne = () => el('div', { class: 'buehne' }, el('div', { class: 'lade' }, 'Insel wird gebaut …'));

async function male(ziel, plaetze, opt) {
  try {
    const d = await dreiD();
    if (ziel.isConnected) return d.zeige(ziel, plaetze, opt); // inzwischen woanders: nichts mehr zeichnen
  } catch (e) { console.error(e); ziel.replaceChildren(el('div', { class: 'lade' }, 'Die 3D-Ansicht geht auf diesem Gerät nicht.')); }
  return null;
}

const wert = (t, v, c) => el('div', c ? { class: c } : {}, el('b', {}, v), t);
const balken = (anteil, text) => el('div', { class: 'balken' }, el('b', { style: `width:${Math.round(Math.max(0, Math.min(1, anteil)) * 100)}%` }), el('span', {}, text));
const reiter = (arten, an, seite) => el('div', { class: 'reiter' }, ...Object.entries(arten).map(([k, [n]]) =>
  el('button', { type: 'button', class: k === an ? 'an' : '', on: { click: () => { location.hash = seite + '/' + k; } } }, n)));
const knopf = (text, titel, tun) => el('button', { type: 'button', title: titel, 'aria-label': titel, on: { click: tun } }, text);

/** Bühne mit Knöpfen: Tageszeit, Ansicht zurück, Vollbild, Teilen. */
function schaukasten(name) {
  const b = buehne();
  let griff = null;
  const rahmen = el('div', { class: 'rahmen' }, b);
  const voll = async () => {
    const an = !rahmen.classList.contains('voll');
    rahmen.classList.toggle('voll', an); document.body.classList.toggle('fest', an);
    try { if (an) await rahmen.requestFullscreen?.(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* geht auch ohne */ }
  };
  rahmen.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && rahmen.classList.contains('voll')) voll(); });
  const teilen = async (e) => {
    const ziel = e.currentTarget, url = location.href;
    try { if (navigator.share) return await navigator.share({ title: name + ' – Mini-Monster Inseln', url }); } catch { return; }
    try { await navigator.clipboard.writeText(url); ziel.textContent = '✅'; setTimeout(() => { ziel.textContent = '🔗'; }, 2000); } catch { prompt('Link zu dieser Insel:', url); }
  };
  rahmen.append(el('div', { class: 'knoepfe' }, knopf('🌇', 'Tageszeit', () => griff?.tageszeit()), knopf('🧭', 'Ansicht zurück', () => griff?.ansicht()),
    knopf('🔗', 'Teilen', teilen), knopf('⛶', 'Vollbild', voll)));
  return { rahmen, male: async (plaetze) => { griff = await male(b, plaetze); } };
}

const FUTTER = ['Futterlager', 'Trainingsplatz', 'Schmiede', 'Wachturm', 'Brutkammer'];

/** Ein nächster Schritt in Worten: Symbol, was er bringt. */
function schritt(w) {
  const b = start.bauten.find((x) => x.id === w.id);
  if (b) {
    const name = b.namen[(w.stufe ?? 1) - 1];
    const bringt = b.proMin ? `+${zahl(b.proMin * w.stufe)} Taler jede Minute`
      : w.id === 'stollen' ? 'Schürfen bringt 25 % mehr' : w.id === 'muehle' ? 'Schürfen bringt Futter dazu' : 'Schürfen bringt Taler dazu';
    return [b.icon, `${name}: ${bringt}`];
  }
  return {
    ernten: ['🌾', 'Dein Beet ist reif – hol das Futter ab'],
    bauen: ['🏗️', 'Deine Insel bekommt einen Ausbau'],
    schuerfen: ['⛏️', 'Grab Himmelstaler aus'],
    trainieren: ['💪', 'Dein Monster wird stärker'],
    angeln: ['🎣', 'Angel dir Futter und Items'],
    flug: ['🎈', 'Dein Luftschiff holt Himmelstaler'],
    saeen: ['🌱', 'Bau Futter an und ernte es später'],
    truhe: ['🧰', 'Mach eine Holztruhe auf'],
  }[w.id] ?? ['✨', 'Probier es aus'];
}
const zeile = (wort, icon, text) => el('li', {}, el('i', {}, icon), el('div', {}, cmd(wort), el('span', {}, text)));
const dauer = (min) => (min < 60 ? `${Math.max(1, Math.ceil(min))} Min` : `${(min / 60).toLocaleString('de-DE', { maximumFractionDigits: 1 })} Std`);

/** Die Beratung zur Insel: ein Haupt-Tipp, alles was jetzt geht, und worauf man spart. */
function beratung(d) {
  const r = d.rat, v = d.bild;
  const jetzt = r.wege.filter((w) => !w.fehlt);
  if (v.rebirthReady) jetzt.unshift({ id: 'wg', wort: 'WIEDERGEBURT' });
  const text = (w) => (w.id === 'wg' ? ['♻️', 'Neu schlüpfen und für immer stärker sein'] : schritt(w));
  const [erster, ...rest] = jetzt;
  const immer = [['ANGRIFF', '⚔️', 'Im Bosskampf draufhauen'], ...(v.pet ? [['TIER LOS', '🐾', `${v.pet.name} wird stärker`]] : []), ['QUESTS', '📋', 'Deine Aufgaben für heute'], ['INFO', 'ℹ️', 'Krawall zeigt deinen Stand im LIVE']];
  const sparen = r.wege.filter((w) => w.fehlt).sort((a, b) => a.fehlt - b.fehlt).slice(0, 4);
  return [
    erster ? el('section', { class: 'rat' }, el('img', { src: 'profil.jpg', alt: '' }),
      el('div', {}, el('small', {}, 'Dein nächster Zug'), el('p', {}, 'Schreib ', cmd(erster.wort)), el('span', {}, text(erster)[1]))) : null,
    karte('✅ Das geht jetzt', 'Ab in den Chat damit',
      el('ul', { class: 'schritte' }, ...rest.map((w) => zeile(w.wort, ...text(w))), ...immer.map((z) => zeile(...z))),
      r.futter > 0 ? el('p', { class: 'hinweis' }, `🍖 Zum Trainieren fehlen dir ${zahl(r.futter)} Futter. Hol es mit ANGELN oder ERNTEN.`) : null,
      r.voll ? el('p', { class: 'hinweis' }, '🔝 Dein Monster ist auf Höchstlevel.') : null),
    sparen.length ? karte('🎯 Darauf sparst du', `Du bekommst ${zahl(r.je)} Taler je Minute im LIVE`,
      el('ul', { class: 'ziele' }, ...sparen.map((w) => {
        const [icon, t] = schritt(w), preis = d.taler + w.fehlt;
        return el('li', {}, el('div', { class: 'kopf' }, el('i', {}, icon), cmd(w.wort), el('span', {}, t)),
          balken(d.taler / preis, `noch ${zahl(w.fehlt)} Taler${r.je ? ' · ca. ' + dauer(w.fehlt / r.je) : ''}`));
      }))) : null,
  ];
}

/** Alles, was zur Insel gehört. */
function steckbrief(d) {
  const v = d.bild, a = v.ausbau ?? {};
  // Jede Inselstufe besteht aus fünf Ausbauten: wie viele Gebäude sind in dieser Runde schon dran?
  const unten = Math.min(...v.buildings), fertig = v.buildings.filter((s) => s > unten).length;
  return [
    ...beratung(d),
    karte('📊 Deine Werte', null,
      balken(fertig / 5, `noch ${5 - fertig}× BAUEN bis Inselstufe ${d.stufe + 1}`),
      el('div', { class: 'werte drei' }, wert('Inselstufe', zahl(d.stufe)), wert('Monster', 'Lv ' + zahl(d.lv)), wert('Taler', kurz(d.taler)),
        wert('Neugeburten', zahl(d.wg)), wert('Bester Hieb', kurz(d.staerke)), wert(v.plot ? 'Viertel ' + v.plot.viertel : 'Grundstück', v.plot ? '#' + v.plot.n : '–'))),
    karte('🏗️ Deine Gebäude', null,
      el('div', { class: 'plaketten' },
        ...v.buildings.map((s, i) => wert(FUTTER[i], s ? 'Stufe ' + s : '–')),
        ...start.bauten.map((b) => {
          const s = a[b.id] ?? 0;
          return el('div', s ? {} : { class: 'aus' }, el('b', {}, b.icon + ' ' + (s ? b.namen[Math.min(s, b.namen.length) - 1] : b.wort)), s ? 'Stufe ' + s : 'noch nicht gebaut');
        })),
      v.pet ? el('h3', {}, '🐾 Haustier') : null,
      v.pet ? el('div', { class: 'plaketten' }, wert(v.pet.stufe ? 'Stufe ' + v.pet.stufe : 'Begleiter', v.pet.name, 'breit')) : null),
  ];
}

const SO_GEHTS = [
  ['🏝️ Start', '#7fe3ff', [['INSEL', 'du bekommst Insel und Monster'], ['BAUEN', 'deine Insel wächst'], ['INFO', 'dein Stand im LIVE'], ['HILFE', 'Krawall sagt, was geht']]],
  ['⚔️ Monster', '#ff7aa8', [['ANGRIFF', 'auf den Boss'], ['TRAINIEREN', 'stärker werden'], ['AUSRÜSTUNG', 'was du anhast'], ['WIEDERGEBURT', 'ab Höchstlevel']]],
  ['🎣 Sammeln', '#ffb35a', [['SCHÜRFEN', 'Taler ausgraben'], ['ANGELN', 'Futter und Items'], ['ERNTEN', 'Futter anbauen'], ['FLUG', 'Luftschiff holt Taler']]],
  ['🪙 Ausgeben', '#ffcf3a', [['HAUS', 'mehr Taler je Minute'], ['HAFEN', 'mehr Taler je Minute'], ['TRUHE', 'Beute für Taler'], ['QUESTS', 'Aufgaben für heute']]],
];
const soGehts = () => karte('❓ So spielst du', 'Komm ins LIVE von @spielminimonster und schreib einfach in den Chat',
  el('div', { class: 'gruppen' }, ...SO_GEHTS.map(([titel, farbe, zeilen]) => el('div', { class: 'gruppe', style: '--c:' + farbe },
    el('h3', {}, titel), ...zeilen.map(([w, t]) => el('p', {}, cmd(w), el('span', {}, t)))))));

// Monster-Galerie: Art, Farbe, Stufe und Wiedergeburt durchprobieren (Werte wie im Spiel: src/config.ts, public/monsters.js).
const ARTEN = ['Drako', 'Zyklop', 'Breitmaul', 'Saurier', 'Schlängler'];
const TOENE = [['Feuer', '#ff6b3d'], ['Wasser', '#3da5ff'], ['Pflanze', '#5fd35f'], ['Blitz', '#ffd23d'], ['Schatten', '#9a6bff'], ['Gold', '#f2b824']];
const STUFEN = [[0, 'Jungtier'], [4, 'Hörner'], [10, 'Stacheln und Fangzähne'], [20, 'Flügel'], [35, 'Große Flügel, Ring und Aura']];
const GLANZ = ['Funke', 'Mond', 'Sonne', 'Polarlicht', 'Komet', 'Nebel', 'Phönix', 'Supernova', 'Galaxie', 'Unendlich', 'Lava', 'Donner', 'Gift', 'Frost', 'Blutmond', 'Leere', 'Drache', 'Plasma', 'Zenit', 'Ewigkeit'];
const NEU_AB = [[1, 'Juwelenkranz'], [2, 'Körperleuchten'], [3, 'Leuchtaugen'], [5, 'Bodenglühen'], [8, 'Leuchtkontur'], [12, 'Lichthörner'], [16, 'Funkenregen'], [20, 'Aura'], [25, 'Lichtflügel'], [30, 'Glühpuls'], [35, 'Lichtkrone'], [40, 'zweiter Juwelenkranz'], [45, 'Funkensturm'], [50, 'Regenbogen'], [51, 'Schulterpanzer'], [55, 'Rückenstacheln'], [60, 'Dämonenhörner'], [65, 'Herzkristall'], [70, 'zweites Flügelpaar'], [75, 'Strahlenkranz'], [80, 'Klingenring'], [85, 'Königskrone'], [90, 'Lichtsäule'], [95, 'Kreiselringe'], [100, 'Endform']];
const wahl = { art: 0, ton: 0, stufe: 1, wg: 0 };

function monsterSeite() {
  const b = el('div', { class: 'buehne mbuehne' }, el('span', { class: 'lade' }, 'Monster schlüpft …'));
  const name = el('p', { class: 'mname' }), neu = el('p', { class: 'unter' });
  let buehne3d = null;
  const zeichne = () => {
    const { art, ton, stufe, wg } = wahl;
    name.textContent = `${ARTEN[art]} · ${TOENE[ton][0]} · Stufe ${stufe}`;
    neu.textContent = `${STUFEN[stufe - 1][1]}${wg ? ` · ✨ ${GLANZ[Math.floor((wg - 1) / 5)]} (Wiedergeburt ${wg})` : ''}`;
    buehne3d?.setze({ id: 'galerie', name: ARTEN[art], egg: false, look: art, element: ton % 5, exclusive: ton === 5, stage: stufe, rebirths: wg, base: 0, accessory: 0, follower: false, gear: [-1, -1, -1, -1], gearBoss: [-1, -1, -1, -1] });
  };
  /** Reihe aus Auswahlknöpfen; der gewählte leuchtet. */
  const wahlReihe = (klasse, feld, eintraege) => {
    const reihe = el('div', { class: 'wahl ' + klasse }, ...eintraege.map(([wert, inhalt, farbe]) =>
      el('button', { type: 'button', style: farbe ? '--c:' + farbe : '', on: { click: () => { wahl[feld] = wert; markiere(); zeichne(); } } }, ...inhalt)));
    const markiere = () => [...reihe.children].forEach((k, i) => k.classList.toggle('an', eintraege[i][0] === wahl[feld]));
    markiere();
    return reihe;
  };
  const freigeschaltet = el('ul', { class: 'neues' });
  const regler = el('input', { type: 'range', min: '0', max: '100', value: String(wahl.wg), 'aria-label': 'Wiedergeburten' });
  const zahlWg = el('b', {});
  const setzeWg = (n) => {
    wahl.wg = n; regler.value = String(n);
    zahlWg.textContent = n ? `${n}× · ${GLANZ[Math.floor((n - 1) / 5)]}` : 'noch keine';
    freigeschaltet.replaceChildren(...NEU_AB.map(([ab, was]) => el('li', {}, el('button', { type: 'button', class: n >= ab ? 'an' : '', on: { click: () => { setzeWg(ab); zeichne(); } } }, el('small', {}, ab + '×'), was))));
  };
  regler.addEventListener('input', () => { setzeWg(Number(regler.value)); zeichne(); });
  setzeWg(wahl.wg);
  inhalt.replaceChildren(
    el('section', { class: 'karte mkarte' }, el('h2', {}, '🐲 Die Monster'), name, b, neu, el('p', { class: 'unter' }, '👆 wischen zum Drehen'),
      wahlReihe('arten', 'art', ARTEN.map((n, i) => [i, [n]])),
      wahlReihe('toene', 'ton', TOENE.map(([n, c], i) => [i, [el('i', {}), n], c]))),
    karte('💪 Stufen', 'So wächst es mit TRAINIEREN',
      wahlReihe('stufen', 'stufe', STUFEN.map(([lv, n], i) => [i + 1, [el('b', {}, String(i + 1)), el('span', {}, n), el('small', {}, lv ? 'ab Level ' + lv : 'Start')]]))),
    karte('✨ Wiedergeburten', 'Ab Level 50 neu schlüpfen – jedes Mal mit mehr Glanz', el('p', { class: 'mname' }, zahlWg), regler, freigeschaltet));
  import('./insel3d.js').then((m) => {
    if (!b.isConnected) return;
    buehne3d = m.monsterBuehne(b);
    zeichne();
  }).catch(() => b.replaceChildren(el('span', { class: 'lade' }, '3D geht auf diesem Gerät nicht.')));
  zeichne();
}

const seiten = {
  async monster() { monsterSeite(); },
  async start() {
    const top = start.listen.stufe.slice(0, 3);
    const b = buehne(), k = gemerkt();
    const mein = k ? await insel(k).catch(() => null) : null;
    if (seitenName() !== 'start') return; // inzwischen woanders
    inhalt.replaceChildren(
      ...(mein ? [el('a', { class: 'gross', href: '#insel/' + k }, `🏝️ Zu deiner Insel, ${mein.name} ➜`)] : []),
      karte('🏆 Die Top 3', 'Wer baut die dickste Insel?', b, liste(top, (w) => 'Stufe ' + w)),
      soGehts());
    const daten = await Promise.all(top.map(([, id]) => insel(id)));
    // Podest: Platz 1 oben in der Mitte, 2 links, 3 rechts – den Abstand misst insel3d.js an den Inseln selbst.
    await male(b, daten.flatMap((d) => (d ? [{ bild: d.bild, x: 0, y: 0 }] : [])), { podest: true });
  },
  async insel(k) {
    k = k || gemerkt();
    const d = k ? await insel(k) : null;
    if (seitenName() !== 'insel') return;
    if (!d) return void inhalt.replaceChildren(karte('🏝️ Such deine Insel', 'Tipp oben deinen TikTok-Namen ein. Dann siehst du deine Insel in 3D und was du als Nächstes schreiben solltest.'), soGehts());
    const s = schaukasten(d.name), meine = gemerkt() === d.k;
    inhalt.replaceChildren(karte(d.name, d.titel, s.rahmen, el('p', { class: 'unter' }, '👆 drehen · 🤏 zoomen'),
      el('button', { type: 'button', class: 'merken' + (meine ? ' an' : ''), on: { click: () => { merken(meine ? '' : d.k); zeigen(); } } }, meine ? '💛 Meine Insel' : '🤍 Das ist meine Insel')),
      ...steckbrief(d).filter(Boolean));
    await s.male([{ bild: d.bild, x: 0, y: 0 }]);
  },
  async rang(welche = 'stufe') {
    const arten = { stufe: ['🏝️ Stufe', (w) => 'Stufe ' + w], dank: ['💛 Danke', (w) => 'Stufe ' + w], taler: ['🪙 Taler', (w) => kurz(w)], wg: ['✨ Neugeburt', (w) => w + '×'], staerke: ['💥 Stärke', (w) => kurz(w)], viertel: ['🏘️ Viertel', (w) => w + ' Stufen'] };
    const unter = { stufe: 'Die höchsten Inseln', dank: 'Danke an unsere größten Unterstützer! 💛', taler: 'Wer hortet am meisten?', wg: 'Am öftesten neu geschlüpft', staerke: 'Der härteste Treffer', viertel: 'Welches Viertel führt?' };
    if (!arten[welche]) welche = 'stufe';
    inhalt.replaceChildren(karte('🏅 Ranglisten', unter[welche], reiter(arten, welche, 'rang'), liste(start.listen[welche], arten[welche][1])));
  },
  async arena(welche = 'saison') {
    const arten = { woche: ['Diese Woche', start.arenaWoche], saison: ['Dieser Monat', start.arena] };
    if (!arten[welche]) welche = 'saison';
    const jetzt = new Date(), ende = new Date(jetzt.getFullYear(), jetzt.getMonth() + 1, 1);
    const std = Math.floor((ende - jetzt) / 3_600_000);
    inhalt.replaceChildren(
      karte('⚔️ PvP-Arena', 'Monster gegen Monster nach jedem Bosskampf',
        el('div', { class: 'werte' }, wert('Tage bis Saison-Ende', String(Math.floor(std / 24))), wert('Kämpfer diesen Monat', zahl(start.arenaKaempfer))),
        el('ul', { class: 'schritte' }, zeile('PVPTRUHE', '🛡️', 'Arena-Ausrüstung für deine Siegpunkte'))),
      karte('🏅 Bestenliste', null, reiter(arten, welche, 'arena'), arten[welche][1]?.length ? liste(arten[welche][1], (w) => zahl(w) + ' P') : el('p', { class: 'unter' }, 'Noch keine Kämpfe.')));
  },
  async zahlen() {
    const z = start.zahlen, f = start.stadtfest;
    inhalt.replaceChildren(
      karte('📊 Unsere Welt', 'So groß ist Mini-Monster gerade', el('div', { class: 'werte' },
        wert('Inseln', zahl(z.inseln), 'breit'), wert('heute neu', '+' + zahl(z.neuHeute)), wert('neue Follower', zahl(z.follower)))),
      karte('🏗️ Gebaut', null, el('div', { class: 'werte' },
        wert('Gebäude', zahl(z.gebaeude)), wert('Inselstufen', zahl(z.stufen)), wert('Taler gesamt', kurz(z.taler)), wert('Neugeburten', zahl(z.wiedergeburten)))),
      karte('⚔️ Gekämpft', null, el('div', { class: 'werte' }, wert('Boss-Level', zahl(z.boss)), wert('Trophäen', zahl(z.trophaeen)))),
      ...(f ? [karte(`${f.icon} Stadt-Baustelle`, `${f.name} – jedes BAUEN ist ein Stein`, balken(f.da / f.steine, `${zahl(f.da)} / ${zahl(f.steine)} Steine`))] : []));
  },
};

const seitenName = () => { const n = location.hash.slice(1).split('/')[0]; return seiten[n] ? n : 'start'; };

async function zeigen() {
  document.body.classList.remove('fest');
  const [seite, arg] = location.hash.slice(1).split('/');
  const name = seiten[seite] ? seite : 'start';
  drei?.weg();
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('an', a.hash === '#' + name));
  try { await seiten[name](arg); } catch (e) { console.error(e); inhalt.replaceChildren(karte('Hoppla', 'Das konnte nicht geladen werden. Versuch es gleich noch einmal.')); }
}

function kopf() {
  const z = start.zahlen;
  const w = (v, t) => el('div', {}, el('b', {}, v), t);
  // „LIVE“ nur, solange der Auszug frisch ist.
  const live = start.live && Date.now() - start.stand < 15 * 60_000;
  $('#wimpel').replaceChildren(w(kurz(z.inseln), 'Inseln'), w(live ? '🔴 LIVE' : 'Pause', live ? 'jetzt dabei sein' : 'bald wieder'),
    w(zahl(start.arenaKaempfer), 'Arena-Kämpfer'), w('+' + kurz(z.neuHeute), 'neu heute'));
  standZeit();
}

function standZeit() {
  const min = Math.max(0, Math.round((Date.now() - start.stand) / 60_000));
  $('#stand').textContent = 'Spielstand ' + (min < 2 ? 'von gerade eben' : min < 90 ? `von vor ${min} Min.` : min < 2880 ? `von vor ${Math.round(min / 60)} Std.` : 'vom ' + new Date(start.stand).toLocaleDateString('de-DE'));
}

const glatt = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
let suchNr = 0, zuletzt = [];
function oeffnen(k) {
  $('#treffer').replaceChildren(); $('#name').blur();
  if (!gemerkt()) merken(k); // die erste selbst gesuchte Insel gilt als die eigene
  if (location.hash === '#insel/' + k) zeigen(); else location.hash = 'insel/' + k;
}
async function suchen() {
  const q = glatt($('#name').value), nr = ++suchNr, ziel = $('#treffer');
  zuletzt = [];
  if (q.length < 2) return ziel.replaceChildren();
  try { namen ??= await json('namen.json'); } catch { return ziel.replaceChildren(karte('Hoppla', 'Die Suche geht gerade nicht.')); }
  if (nr !== suchNr) return;
  zuletzt = namen.filter(([n]) => glatt(n).includes(q))
    .sort((a, b) => (glatt(b[0]) === q) - (glatt(a[0]) === q) || b[2] - a[2]).slice(0, 12);
  ziel.replaceChildren(zuletzt.length ? liste(zuletzt, (s) => 'Stufe ' + s) : karte('Keine Insel gefunden', 'Schreib im LIVE INSEL, dann bekommst du eine.'));
}

$('#name').addEventListener('input', suchen);
$('#suche').addEventListener('submit', async (e) => { e.preventDefault(); await suchen(); if (zuletzt.length === 1) oeffnen(zuletzt[0][1]); });
$('#treffer').addEventListener('click', (e) => { const link = e.target.closest('a'); if (link) { e.preventDefault(); oeffnen(link.hash.split('/')[1]); } });
addEventListener('hashchange', () => { $('#treffer').replaceChildren(); zeigen(); scrollTo(0, 0); });
start = await json('start.json');
kopf();
zeigen();
setInterval(async () => {
  if (document.hidden) return;
  try { start = await json('start.json'); } catch { standZeit(); return; }
  namen = null; kopf();
  // Listen und Zahlen frisch zeichnen; 3D-Ansichten bleiben stehen, damit nichts springt.
  if (/^#(rang|arena|zahlen)/.test(location.hash)) zeigen();
}, 60_000);
