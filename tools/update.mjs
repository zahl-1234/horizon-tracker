// Horizon Tracker – Update-Skript
// Holt die offizielle Autoliste von forza.net, ergänzt sie mit Daten aus dem
// Forza-Fandom-Wiki und schreibt daten/autos.js. Deine Sammlung (im Browser
// gespeichert) wird dabei nicht angefasst.

import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { loadPlaylist } from './playlist.mjs';
import { diffCars, diffEngines, diffMastery, diffPlaylist } from './changes.mjs';
import { loadSteamNews } from './news.mjs';
import { loadTunes, TUNE_SHEET_URL } from './tunes.mjs';
import { loadEngines, ENGINES_FORZA_URL, ENGINES_WIKI_URL } from './engines.mjs';
import { loadMastery, MASTERY_URL } from './mastery.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'daten');
const DATA_FILE = path.join(DATA_DIR, 'autos.js');
const REPORT_FILE = path.join(DATA_DIR, 'abgleich.txt');
const PLAYLIST_FILE = path.join(DATA_DIR, 'playlist.js');
const NEWS_FILE = path.join(DATA_DIR, 'news.js');
const TUNES_FILE = path.join(DATA_DIR, 'tunes.js');
const ENGINES_FILE = path.join(DATA_DIR, 'motoren.js');
const MASTERY_FILE = path.join(DATA_DIR, 'mastery.js');

const UA = 'HorizonTracker/1.0 (privater Sammlungs-Tracker)';
const FORZA_PAYLOAD = 'https://forza.net/de-DE/fh6cars/_payload.json';
const WIKI_API = 'https://forza.fandom.com/api.php';
const WIKI_LIST_PAGE = 'Forza Horizon 6/Cars';
const THUMB_WIDTH = 480;

// ---------------------------------------------------------------- Hilfen

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getText(url, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': UA, Accept: 'application/json,text/plain,*/*' },
        signal: AbortSignal.timeout(30000),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} bei ${url}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      await sleep(1500 * (i + 1));
    }
  }
  throw lastErr;
}

const getJson = async (url) => JSON.parse(await getText(url));

function wikiUrl(params) {
  const q = new URLSearchParams({ format: 'json', formatversion: '2', ...params });
  return `${WIKI_API}?${q}`;
}

function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

// Für den Abgleich: Kleinbuchstaben, ohne Akzente, nur Buchstaben/Ziffern.
function norm(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '');
}

function slug(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const tokens = (s) =>
  new Set(
    String(s)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean),
  );

function jaccard(a, b) {
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter || 1);
}

// ---------------------------------------------------------------- forza.net

async function loadForza() {
  const payload = await getJson(FORZA_PAYLOAD);
  const table = payload.find((x) => typeof x === 'string' && x.includes('|Make|Car Name|'));
  if (!table) throw new Error('Auf forza.net wurde die Autotabelle nicht gefunden (Seitenaufbau geändert?).');

  const lines = table.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|'));
  const header = lines[0].replace(/^\||\|$/g, '').split('|').map((s) => s.trim());
  const expected = ['Make', 'Car Name', 'Car Type', 'Car Class', 'Country', 'Collection', 'Add-Ons'];
  if (expected.some((h, i) => header[i] !== h)) {
    throw new Error(`Unerwartete Spalten auf forza.net: ${header.join(', ')}`);
  }

  const cars = [];
  for (const line of lines.slice(2)) {
    const cells = line.replace(/^\|/, '').replace(/\|$/, '').split('|').map((s) => s.trim());
    while (cells.length < 7) cells.push('');
    const [make, fullName, type, classCell, country, collection, addon] = cells;
    if (!make || !fullName) continue;
    const m = fullName.match(/^(\d{4})\s+(.*)$/);
    const year = m ? Number(m[1]) : null;
    const name = m ? m[2] : fullName;
    const model = name.toLowerCase().startsWith(make.toLowerCase() + ' ') ? name.slice(make.length + 1) : name;
    const cm = classCell.match(/(\d+)\s*([A-Z]\d?)/);
    cars.push({
      make,
      model,
      name,
      year,
      pi: cm ? Number(cm[1]) : null,
      cls: cm ? cm[2] : null,
      type: type || null,
      country: country || null,
      fzCollection: collection || null,
      addon: addon || null,
    });
  }
  return cars;
}

// ---------------------------------------------------------------- Wiki

const RARITY = {
  c: 'Common', common: 'Common',
  r: 'Rare', rare: 'Rare',
  e: 'Epic', epic: 'Epic',
  l: 'Legendary', leg: 'Legendary', legendary: 'Legendary',
  fe: 'Forza Edition', h: 'Forza Edition', forza: 'Forza Edition', hor: 'Forza Edition', horizon: 'Forza Edition',
  tr: 'Treasure Car', treasure: 'Treasure Car',
  b: 'Barn Find', barn: 'Barn Find', barnfind: 'Barn Find',
};

// Bausteine je Erwerbs-Code (nach der Wiki-Vorlage CarListStatsFH6).
const FLAG_PARTS = {
  auto: ['A'], awh: ['A', 'WH'], wh: ['WH'], w: ['W'], whw: ['WH', 'W'],
  barn: ['BARN'], treasure: ['TREASURE'], cm: ['CM'], htf: ['HTF'],
  as: ['A', 'PROLOG'], awhs: ['A', 'WH', 'PROLOG'], ay: ['A', 'WY'], awhy: ['A', 'WH', 'WY'],
  awhl: ['A', 'WH', 'LOYAL'], af: ['AF'], aaf: ['A', 'AF'], awhaf: ['A', 'WH', 'AF'],
  j: ['J'], aj: ['A', 'J'], whj: ['WH', 'J'], awhj: ['A', 'WH', 'J'], aafj: ['A', 'AF', 'J'],
  whafj: ['WH', 'AF', 'J'], awhafj: ['A', 'WH', 'AF', 'J'],
  pass: ['PASS'], wtac: ['WTAC'], ita: ['ITA'], wp: ['WP'], vip: ['VIP'], preorder: ['PREORDER'],
  promo: ['PROMO'], apromo: ['A', 'PROMO'], un: ['UN'],
};

const PART_TEXT = {
  A: () => 'Autoshow',
  WH: () => 'Wheelspin',
  W: (p) => `${p.band || '?'} Wristband verdienen`,
  WY: () => 'Yellow Wristband verdienen',
  BARN: (p) => `Barn Find: ${p.barn || '?'}`,
  TREASURE: (p) => `Treasure Car: ${p.treasure || '?'}`,
  CM: (p) => `Car Mastery: ${p.cm || '?'}`,
  HTF: () => 'Hard to Find',
  PROLOG: () => 'Prolog abschließen',
  LOYAL: () => 'Loyalty Reward',
  AF: (p) => (p.location ? `Aftermarket Car (${p.location})` : 'Aftermarket Car'),
  J: (p) => `Collection Journal: ${p.points || '?'} Punkte in „${p.cat || '?'}“`,
  PASS: () => 'DLC: Car Pass',
  WTAC: () => 'DLC: Time Attack Car Pack',
  ITA: () => 'DLC: Italian Passion Car Pack',
  WP: () => 'DLC: Welcome Pack',
  VIP: () => 'Geschenk (DLC: VIP Membership)',
  PREORDER: () => 'Geschenk (Vorbestellerbonus)',
  PROMO: (p) => `Promo: ${p.promo || '?'}`,
  UN: () => 'Nicht erhältlich',
};

// Filter-Kategorien („Erwerb“) je Baustein.
const PART_TAG = {
  A: 'Autoshow', WH: 'Wheelspin', AF: 'Aftermarket', J: 'Collection Journal',
  W: 'Wristband', WY: 'Wristband', BARN: 'Barn Find', CM: 'Car Mastery', TREASURE: 'Treasure Car',
  HTF: 'Hard to Find', PASS: 'Car Pass', WP: 'Welcome Pack',
  WTAC: 'DLC-Pakete', ITA: 'DLC-Pakete', VIP: 'DLC-Pakete', PREORDER: 'DLC-Pakete', PROMO: 'Promo',
};

function cleanWikiValue(s) {
  return String(s)
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1') // [[Ziel|Text]] -> Text
    .replace(/'''?/g, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

function parseWikiList(wikitext) {
  // Links mit | im Text vorab auflösen, damit das Aufteilen nach | klappt.
  const text = wikitext.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
  const rows = [];
  for (const m of text.matchAll(/\{\{\s*CarListStatsFH6\s*\|([^{}]*)\}\}/g)) {
    const parts = m[1].split('|').map((s) => s.trim());
    const pos = [];
    const named = {};
    for (const p of parts) {
      const nm = p.match(/^([a-z]+)\s*=\s*([\s\S]*)$/i);
      if (nm) named[nm[1].toLowerCase()] = cleanWikiValue(nm[2]);
      else pos.push(p);
    }
    const [page, display, year, rar, value, flag, sp, ha, ac, la, br, of, pi, country] = pos;
    const num = (v) => (v && !isNaN(parseFloat(v)) ? parseFloat(v) : null);
    const f = String(flag || '').toLowerCase();
    const partsOf = FLAG_PARTS[f] || [];
    const tags = [...new Set(partsOf.map((x) => PART_TAG[x]).filter(Boolean))];
    if (partsOf.includes('WH') && !partsOf.includes('A')) tags.push('Wheelspin Exclusive');
    rows.push({
      page,
      display: display || page.replace(/\s*\(\d{4}\)\s*$/, ''),
      year: num(year),
      rarity: RARITY[String(rar || '').toLowerCase()] || null,
      value: value ? Number(String(value).replace(/[^\d]/g, '')) || null : null,
      flag: f || null,
      how: partsOf.length ? partsOf.map((x) => PART_TEXT[x](named)).join(' · ') : 'Unbekannt',
      tags,
      stats: [sp, ha, ac, la, br, of].every((v) => num(v) !== null)
        ? { speed: num(sp), handling: num(ha), accel: num(ac), launch: num(la), braking: num(br), offroad: num(of) }
        : null,
      pi: num(pi),
      unobtainable: f === 'un',
    });
  }
  return rows;
}

async function loadWikiList() {
  const j = await getJson(wikiUrl({ action: 'parse', page: WIKI_LIST_PAGE, prop: 'wikitext' }));
  const wt = j.parse && j.parse.wikitext;
  if (!wt) throw new Error('Die Wiki-Seite „Forza Horizon 6/Cars“ konnte nicht gelesen werden.');
  // Nur der Abschnitt mit den spielbaren Autos (vor „Unreleased“/„Traffic“).
  const cut = wt.search(/^===\s*Unreleased\s*===/m);
  return parseWikiList(cut > 0 ? wt.slice(0, cut) : wt);
}

// Fahrzeugdaten aus der Wiki-Infobox (gilt für alle Forza-Teile, Serienzustand).
// Einheiten laut Wiki-Vorlage: Leistung bhp, Drehmoment lb·ft, Gewicht lb, Hubraum L.
// Layout-Kürzel: 1. Buchstabe Motorlage (f/m/r), 2. Buchstabe Antrieb (f = vorne, r = hinten, a/4 = Allrad).
const LAYOUT_DRIVE = { f: 'fwd', r: 'rwd', a: 'awd', 4: 'awd' };
const ENGINE_POS = { f: 'Frontmotor', m: 'Mittelmotor', r: 'Heckmotor' };
// Aufladung: Kürzel wie in der Wiki-Vorlage CarInfobox
const ASPIRATION = [
  [['na', 'naturally'], 'Saugmotor'],
  [['st', 't', 'turbo', 'single'], 'Turbo'],
  [['tt', 't2', 'twin'], 'Biturbo'],
  [['qt', 't4', 'quad'], 'Quad-Turbo'],
  [['tw', 'ts', 'screw', 'rs', 'roots', 'pd', 'pds', 'pos', 'positive', 's', 'sc', 'super'], 'Kompressor'],
  [['2sc', 'tsc'], 'Doppelkompressor'],
  [['tc', 'charge', 'charged'], 'Turbo + Kompressor'],
  [['tch', 'twincharge', 'twincharged'], 'Turbo + Kompressor, Hybrid'],
  [['nah'], 'Saugmotor, Hybrid'],
  [['th'], 'Turbo, Hybrid'],
  [['tth', 't2h'], 'Biturbo, Hybrid'],
  [['h', 'hybrid'], 'Hybrid'],
  [['hy', 'hydro', 'hydrogen'], 'Wasserstoff'],
  [['e', 'elec', 'electric'], 'Elektro'],
  [['eh', 'elech', 'electrich'], 'Elektro, Hybrid'],
];
const ASP = new Map(ASPIRATION.flatMap(([keys, label]) => keys.map((k) => [k, label])));

// Alle „| name = wert“-Felder eines Vorlagenblocks
function templateFields(content, opener) {
  const start = content.indexOf(opener);
  const end = start >= 0 ? content.indexOf('\n}}', start) : -1;
  const out = {};
  if (start < 0 || end < 0) return null;
  for (const line of content.slice(start, end).split('\n')) {
    for (const part of line.split('|')) {
      const m = part.match(/^\s*([a-z0-9_]+)\s*=\s*(.*?)\s*$/i);
      if (m) out[m[1].toLowerCase()] = m[2].replace(/<!--.*?-->/g, '').trim();
    }
  }
  return out;
}
const numOf = (v) => { const n = Number(String(v ?? '').replace(/,/g, '')); return v !== '' && v != null && Number.isFinite(n) ? n : null; };
const round = (n, d = 0) => (n == null ? null : Math.round(n * 10 ** d) / 10 ** d);

function parseInfobox(content) {
  const b = templateFields(content, '{{CarInfobox');
  if (!b) return { weight: null, front: null, drive: null, specs: null };
  const lb = numOf(b.weight);
  const front = numOf(b.front);
  const layout = (b.layout || '').toLowerCase();
  const hp = numOf(b.power);
  const lbft = numOf(b.torque);
  const disp = numOf(b.disp);
  const gears = numOf(b.gears);
  return {
    weight: lb > 0 ? Math.round(lb * 0.45359237) : null,
    front: front > 0 && front < 100 ? front : null,
    drive: LAYOUT_DRIVE[layout[1]] || null,
    specs: {
      hp: hp > 0 ? Math.round(hp) : null, // Leistung bleibt in hp (wie im Spiel), ohne Umrechnung
      nm: lbft > 0 ? Math.round(lbft * 1.35582) : null,
      engine: b.engine || null,
      disp: disp > 0 ? disp : null,
      asp: ASP.get((b.aspiration || '').toLowerCase()) || null,
      pos: ENGINE_POS[layout[0]] || null,
      gears: gears > 0 ? gears : null,
    },
  };
}

// Im Spiel gemessene FH6-Werte (Vorlage CarStats|fh6): mph → km/h, ft → m; „f“ = nicht geschafft
function parseFh6Stats(content) {
  const s = templateFields(content, '{{CarStats|fh6');
  if (!s) return null;
  const v = (k, conv = 1, d = 1) => (s[k] === 'f' ? 'f' : numOf(s[k]) != null ? round(numOf(s[k]) * conv, d) : null);
  const out = {
    vmax: v('ts', 1.609344, 1), a60: v('a60', 1, 2), a100: v('a100', 1, 2),
    b60: v('b60', 0.3048, 1), b100: v('b100', 0.3048, 1), g60: v('g60', 1, 2), g120: v('g120', 1, 2),
  };
  return Object.values(out).some((x) => x != null) ? out : null;
}

// Liest die Wiki-Seiten der Autos: FH6-Bildname, „Series“, in der das Auto kam, und Infobox-Daten.
async function loadWikiPages(titles) {
  const info = new Map();
  for (const batch of chunk(titles, 50)) {
    const j = await getJson(
      wikiUrl({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: batch.join('|') }),
    );
    const back = new Map(); // Zieltitel -> Ausgangstitel
    for (const n of j.query.normalized || []) back.set(n.to, n.from);
    for (const r of j.query.redirects || []) back.set(r.to, back.get(r.from) || r.from);
    for (const p of j.query.pages || []) {
      const content = p.revisions?.[0]?.slots?.main?.content || '';
      const orig = back.get(p.title) || p.title;
      const img = content.match(/(?:File:|Image:)?\s*(FH6[ _][^|\n\]=<>{}]+?\.(?:png|jpe?g|webp))/i);
      // Nur der Satz „… Forza Horizon 6 as part of Series N“ sagt, wann das Auto ins Spiel kam.
      // Andere Series-Links (Challenges, Aftermarket-Händler) betreffen etwas anderes.
      const series = content.match(/Forza Horizon 6(?:\]\])?'*\s+(?:as part of|since)\s+(?:the\s+)?\[\[Forza Horizon 6\/Series (\d+)/i);
      info.set(orig, { image: img ? img[1].trim().replace(/_/g, ' ') : null, series: series ? Number(series[1]) : null, ...parseInfobox(content), fh6: parseFh6Stats(content) });
    }
    await sleep(400);
  }
  return info;
}

async function loadImageUrls(files) {
  const urls = new Map();
  for (const batch of chunk(files, 50)) {
    const j = await getJson(
      wikiUrl({
        action: 'query', prop: 'imageinfo', iiprop: 'url|timestamp', iiurlwidth: String(THUMB_WIDTH),
        titles: batch.map((f) => 'File:' + f).join('|'),
      }),
    );
    const back = new Map();
    for (const n of j.query.normalized || []) back.set(n.to, n.from);
    for (const p of j.query.pages || []) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const orig = (back.get(p.title) || p.title).replace(/^File:/, '');
      urls.set(orig, { url: ii.thumburl || ii.url, ts: ii.timestamp });
    }
    await sleep(400);
  }
  return urls;
}

// ---------------------------------------------------------------- Abgleich

// Name, wie er im Spiel/auf forza.net steht: Das Wiki führt „Forza Edition“ und
// „Welcome Pack“ nicht im Namen, sondern als Seltenheit bzw. Erwerbs-Code.
function wikiFullName(w) {
  let n = w.display;
  if (w.rarity === 'Forza Edition' && !/forza edition/i.test(n)) n += ' Forza Edition';
  if (w.flag === 'wp' && !/welcome pack/i.test(n)) n += ' Welcome Pack';
  return n;
}

function matchCars(fz, wikiAll) {
  // Nicht erhältliche Sonderversionen stehen nicht auf forza.net; doppelte Wiki-Zeilen zusammenfassen.
  const seen = new Set();
  const wiki = wikiAll.filter((w) => {
    if (w.unobtainable) return false;
    const k = `${w.page}|${w.year}|${w.pi}`;
    if (seen.has(k)) { w.duplicate = true; return false; }
    seen.add(k);
    return true;
  });
  for (const w of wiki) {
    w.fullName = wikiFullName(w);
    w.nameKey = norm(w.fullName);
    w.tok = tokens(w.fullName);
  }
  const isFE = (s) => /forza edition/i.test(s);

  const used = new Set();
  const result = new Map();
  const take = (c, w) => { result.set(c, w); used.add(w); };
  const open = () => fz.filter((c) => !result.has(c));
  const free = () => wiki.filter((w) => !used.has(w));

  // 1) gleicher Name + gleiches Jahr
  const byKey = new Map();
  for (const w of wiki) {
    const k = `${w.year}|${w.nameKey}`;
    if (!byKey.has(k)) byKey.set(k, w);
  }
  for (const c of fz) {
    const w = byKey.get(`${c.year}|${norm(c.name)}`);
    if (w && !used.has(w)) take(c, w);
  }
  // 2) gleicher Name, anderes Jahr (forza.net und Wiki weichen beim Baujahr manchmal ab) – nur wenn eindeutig
  for (const c of open()) {
    const cands = free().filter((w) => w.nameKey === norm(c.name));
    if (cands.length === 1 && Math.abs(cands[0].year - c.year) <= 8) take(c, cands[0]);
  }
  // 3) gleiches Jahr + gleicher PI + ähnlicher Name, 4) Jahr ±2 + sehr ähnlicher Name
  for (const pass of [3, 4]) {
    for (const c of open()) {
      const tc = tokens(c.name);
      let best = null, bestScore = 0;
      for (const w of free()) {
        if (isFE(c.name) !== isFE(w.fullName)) continue;
        if (pass === 3 && (w.year !== c.year || w.pi !== c.pi)) continue;
        if (pass === 4 && Math.abs(w.year - c.year) > 2) continue;
        const s = jaccard(tc, w.tok);
        if (s > bestScore) { best = w; bestScore = s; }
      }
      if (best && bestScore >= (pass === 3 ? 0.3 : 0.7)) take(c, best);
    }
  }
  return { result, unusedWiki: wikiAll.filter((w) => !used.has(w) && !w.duplicate) };
}

// ---------------------------------------------------------------- Ablauf

async function readOldNews() {
  if (!existsSync(NEWS_FILE)) return null;
  try {
    const ctx = { window: {} };
    vm.runInNewContext(await readFile(NEWS_FILE, 'utf8'), ctx);
    return ctx.window.HT_NEWS || null;
  } catch {
    return null;
  }
}

async function readDataFile(file, key) {
  if (!existsSync(file)) return null;
  try {
    const ctx = { window: {} };
    vm.runInNewContext(await readFile(file, 'utf8'), ctx);
    return ctx.window[key] || null;
  } catch {
    return null;
  }
}

async function readOldData() {
  if (!existsSync(DATA_FILE)) return null;
  try {
    const ctx = { window: {} };
    vm.runInNewContext(await readFile(DATA_FILE, 'utf8'), ctx);
    return ctx.window.HT_DATA || null;
  } catch {
    return null;
  }
}

async function main() {
  console.log('Horizon Tracker – Autoliste aktualisieren\n');

  process.stdout.write('1/10  forza.net lesen … ');
  const fz = await loadForza();
  console.log(`${fz.length} Autos`);

  process.stdout.write('2/10  Wiki-Liste lesen … ');
  const wiki = await loadWikiList();
  console.log(`${wiki.length} Einträge`);

  process.stdout.write('3/10  forza.net und Wiki abgleichen … ');
  const { result, unusedWiki } = matchCars(fz, wiki);
  console.log(`${result.size} von ${fz.length} zugeordnet`);

  process.stdout.write('4/10  Bilder, Series und Fahrzeugdaten aus dem Wiki holen … ');
  const pageInfo = await loadWikiPages([...new Set([...result.values()].map((w) => w.page))]);
  const files = [...new Set([...pageInfo.values()].map((i) => i.image).filter(Boolean))];
  const imgUrls = await loadImageUrls(files);
  console.log(`${imgUrls.size} Bilder gefunden`);

  process.stdout.write('5/10  Datei schreiben … ');
  const old = await readOldData();
  const oldCars = old?.cars || [];
  const oldById = new Map(oldCars.map((c) => [c.id, c]));
  // Wiki-Seiten, die in der alten Liste genau einem Auto gehörten (Basis- und Welcome-Pack-Variante teilen sich manchmal eine Seite).
  const wikiUse = new Map();
  for (const c of oldCars) if (c.wiki) wikiUse.set(c.wiki, (wikiUse.get(c.wiki) || 0) + 1);
  const oldByWiki = new Map(oldCars.filter((c) => c.wiki && wikiUse.get(c.wiki) === 1).map((c) => [c.wiki, c]));
  const today = new Date().toISOString().slice(0, 10);

  // Die ID hängt am forza.net-Namen und bleibt damit über Updates gleich. Deine Sammlung ist an diese IDs gebunden.
  const baseIds = fz.map((c) => slug(`${c.make} ${c.model} ${c.year}`));
  const baseIdSet = new Set(baseIds);
  const usedIds = new Set();
  const cars = fz.map((c, idx) => {
    const w = result.get(c) || null;
    const pinfo = w ? pageInfo.get(w.page) : null;
    const img = pinfo?.image ? imgUrls.get(pinfo.image) : null;
    let id = baseIds[idx];
    // Hat forza.net ein Auto umbenannt, die alte ID über die (eindeutige) Wiki-Seite weiterverwenden.
    if (old && !oldById.has(id) && w && oldByWiki.has(w.page)) {
      const prevId = oldByWiki.get(w.page).id;
      if (!baseIdSet.has(prevId) && !usedIds.has(prevId)) id = prevId;
    }
    while (usedIds.has(id)) id += '-2';
    usedIds.add(id);
    const prev = oldById.get(id);
    return {
      id,
      make: c.make,
      model: c.model,
      year: c.year,
      cls: c.cls,
      pi: c.pi,
      type: c.type,
      country: c.country,
      fzCollection: c.fzCollection,
      addon: c.addon,
      wiki: w ? w.page : null,
      rarity: w ? w.rarity : null,
      value: w ? w.value : null,
      flag: w ? w.flag : null,
      how: w ? w.how : null,
      tags: w ? w.tags : [],
      stats: w ? w.stats : null,
      img: img ? img.url : null,
      // Ohne Series-Angabe: zum Release dabei – außer Car-Pass-Autos, die kamen nach und nach.
      series: !pinfo ? null : pinfo.series ?? (w.flag === 'pass' ? null : 0),
      // Für den Tuning-Rechner: Serienwerte laut Wiki (kg, % vorne, fwd/rwd/awd)
      weight: pinfo?.weight ?? null,
      front: pinfo?.front ?? null,
      drive: pinfo?.drive ?? null,
      // Grunddaten (Wiki-Infobox, Serienzustand) und im Spiel gemessene FH6-Werte
      specs: pinfo?.specs ?? null,
      fh6: pinfo?.fh6 ?? null,
      added: img?.ts ? img.ts.slice(0, 10) : prev?.added || today,
      firstSeen: prev?.firstSeen || today,
    };
  });

  await mkdir(DATA_DIR, { recursive: true });
  const data = { updated: new Date().toISOString(), sources: { forza: 'https://forza.net/de-DE/fh6cars', wiki: 'https://forza.fandom.com/wiki/Forza_Horizon_6/Cars' }, cars };
  await writeFile(
    DATA_FILE,
    '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_DATA = ' + JSON.stringify(data) + ';\n',
    'utf8',
  );
  console.log('fertig');

  // Änderungen gegenüber dem letzten Stand sammeln – sie landen am Ende als Meldungen in den News
  const events = [];
  const carEv = diffCars(old ? oldCars : null, cars);
  if (carEv) events.push(carEv);

  // Festival Playlist (alle Seasons, auch künftige). Ein Fehler hier stoppt die Autoliste nicht.
  process.stdout.write('6/10  Festival Playlist von forza.net holen … ');
  try {
    const oldPl = await readDataFile(PLAYLIST_FILE, 'HT_PLAYLIST');
    const playlist = await loadPlaylist(getJson, cars);
    const plEv = diffPlaylist(oldPl?.series || null, playlist);
    if (plEv) events.push(plEv);
    const summary = Object.values(playlist).map((p) => `S${p.n} (${Object.keys(p.seasons).length} Seasons)`).join(', ');
    await writeFile(
      PLAYLIST_FILE,
      '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_PLAYLIST = ' +
        JSON.stringify({ updated: new Date().toISOString(), source: 'https://forza.net/fh6playlists', series: playlist }) + ';\n',
      'utf8',
    );
    console.log(summary || 'keine Daten');
  } catch (err) {
    console.log('übersprungen (' + err.message + ')');
  }

  // Bericht
  const noWiki = cars.filter((c) => !c.wiki);
  const noImg = cars.filter((c) => c.wiki && !c.img);
  const noSpecs = cars.filter((c) => c.wiki && (!c.weight || !c.front || !c.drive));
  const newCars = old ? cars.filter((c) => !oldById.has(c.id)) : [];
  const gone = old ? old.cars.filter((c) => !usedIds.has(c.id)) : [];
  const lines = [
    `Abgleich vom ${new Date().toLocaleString('de-DE')}`,
    `forza.net: ${fz.length} Autos · Wiki: ${wiki.length} Einträge · zugeordnet: ${result.size}`,
    '',
    `Ohne Wiki-Daten (${noWiki.length}):`,
    ...noWiki.map((c) => `  - ${c.year} ${c.make} ${c.model}`),
    '',
    `Mit Wiki-Daten, aber ohne Bild (${noImg.length}):`,
    ...noImg.map((c) => `  - ${c.year} ${c.make} ${c.model} (Wiki: ${c.wiki})`),
    '',
    `Mit Wiki-Daten, aber ohne Gewicht/Verteilung/Antrieb für den Tuning-Rechner (${noSpecs.length}):`,
    ...noSpecs.map((c) => `  - ${c.year} ${c.make} ${c.model} (Wiki: ${c.wiki})`),
    '',
    `Im Wiki, aber nicht auf forza.net (${unusedWiki.length}):`,
    ...unusedWiki.map((w) => `  - ${w.year} ${w.fullName || w.display}${w.unobtainable ? ' (nicht erhältlich)' : ''}`),
  ];
  if (old) {
    lines.push('', `Neu seit dem letzten Update (${newCars.length}):`, ...newCars.map((c) => `  - ${c.year} ${c.make} ${c.model}`));
    lines.push('', `Nicht mehr auf forza.net (${gone.length}):`, ...gone.map((c) => `  - ${c.year} ${c.make} ${c.model}`));
  }
  await writeFile(REPORT_FILE, lines.join('\n') + '\n', 'utf8');

  // Tune-Codes aus LogikJs öffentlicher Tabelle (mit Tunername und Link zur Quelle)
  process.stdout.write('7/10  Tune-Codes (LogikJ-Tabelle) holen … ');
  try {
    const { tunes, tabs } = await loadTunes(getText, cars);
    const payload = { source: TUNE_SHEET_URL, tabs, tunes };
    let oldTunes = null;
    if (existsSync(TUNES_FILE)) { try { const c = { window: {} }; vm.runInNewContext(await readFile(TUNES_FILE, 'utf8'), c); oldTunes = c.window.HT_TUNES; } catch { oldTunes = null; } }
    if (oldTunes && JSON.stringify({ source: oldTunes.source, tabs: oldTunes.tabs, tunes: oldTunes.tunes }) === JSON.stringify(payload)) console.log(`${tunes.length} Codes, unverändert`);
    else {
      await writeFile(TUNES_FILE, '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_TUNES = ' + JSON.stringify({ updated: new Date().toISOString(), ...payload }) + ';\n', 'utf8');
      console.log(`${tunes.length} Codes (${tunes.filter((t) => t.carId).length} der Garage zugeordnet)`);
    }
  } catch (err) {
    console.log('übersprungen (' + err.message + ')');
  }

  // Motor-Swaps: forza.net (welches Auto welchen Motor) + Wiki (Gewicht, Preis, Max-Leistung, Upgrades)
  process.stdout.write('8/10  Motor-Swaps (forza.net + Wiki) holen … ');
  try {
    const res = await loadEngines(getJson, cars);
    const payload = { stand: res.stand, sources: { forza: ENGINES_FORZA_URL, wiki: ENGINES_WIKI_URL }, engines: res.engines, cars: res.cars, wikiOnly: res.wikiOnly };
    let oldEng = null;
    if (existsSync(ENGINES_FILE)) { try { const c = { window: {} }; vm.runInNewContext(await readFile(ENGINES_FILE, 'utf8'), c); oldEng = c.window.HT_ENGINES; } catch { oldEng = null; } }
    const same = oldEng && JSON.stringify({ stand: oldEng.stand, sources: oldEng.sources, engines: oldEng.engines, cars: oldEng.cars, wikiOnly: oldEng.wikiOnly }) === JSON.stringify(payload);
    const engEv = same ? null : diffEngines(oldEng, payload, new Map(cars.map((c) => [c.id, c])));
    if (engEv) events.push(engEv);
    if (!same) await writeFile(ENGINES_FILE, '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_ENGINES = ' + JSON.stringify({ updated: new Date().toISOString(), ...payload }) + ';\n', 'utf8');
    console.log(`${res.engines.length} Motoren, ${Object.keys(res.cars).length} Autos${same ? ', unverändert' : ''}${res.report.unmatchedCars.length ? ` (nicht zugeordnet: ${res.report.unmatchedCars.join(', ')})` : ''}`);
  } catch (err) {
    console.log('übersprungen (' + err.message + ')');
  }

  // Car Mastery: welche Autos einen Wheelspin / Super Wheelspin im Mastery-Baum haben (nur diese Angabe)
  process.stdout.write('9/10  Wheelspins in der Car Mastery holen … ');
  try {
    const { spins, unknown, unmatched } = await loadMastery(getJson, cars);
    const payload = { source: MASTERY_URL, spins, unknown };
    const oldMas = await readDataFile(MASTERY_FILE, 'HT_MASTERY');
    const same = oldMas && JSON.stringify({ source: oldMas.source, spins: oldMas.spins, unknown: oldMas.unknown }) === JSON.stringify(payload);
    const masEv = same ? null : diffMastery(oldMas, spins, unknown, new Map(cars.map((c) => [c.id, c])));
    if (!same) await writeFile(MASTERY_FILE, '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_MASTERY = ' + JSON.stringify({ updated: new Date().toISOString(), ...payload }) + ';\n', 'utf8');
    if (masEv) events.push(masEv);
    console.log(`${Object.keys(spins).length} Autos mit Wheelspin, ${unknown.length} ohne Angabe${same ? ', unverändert' : ''}${unmatched.length ? ` (nicht zugeordnet: ${unmatched.join(', ')})` : ''}`);
  } catch (err) {
    console.log('übersprungen (' + err.message + ')');
  }

  process.stdout.write('10/10  News (Steam + Änderungen) … ');
  await updateNews(events);

  console.log(`\n${cars.length} Autos gespeichert.`);
  if (old) console.log(`Neu: ${newCars.length} · nicht mehr gelistet: ${gone.length}`);
  console.log(`Ohne Wiki-Daten: ${noWiki.length} · ohne Bild: ${noImg.length + noWiki.length}`);
  console.log('Details: daten\\abgleich.txt');
  console.log('\nDeine Sammlung bleibt unverändert. Seite neu laden (F5), um die neue Liste zu sehen.');
}

// News für den Feed: offizielle Steam-Meldungen + eigene Meldungen über Änderungen an Autos, Motor-Swaps und
// Playlist (Verlauf bleibt erhalten, die letzten 60). Ältere Dateien hatten nur „cars“ – die werden übernommen.
const NEWS_KEEP = 60;
const KIND_NAME = { cars: 'Autos', engines: 'Motor-Swaps', playlist: 'Playlist', mastery: 'Car Mastery' };
async function updateNews(newEvents = []) {
  try {
    const oldNews = await readOldNews();
    const legacy = (oldNews?.cars || []).map((e) => ({ id: e.id, date: e.date, kind: 'cars', added: e.ids || [], gone: [], changed: [] }));
    const now = Date.now();
    const events = [...legacy, ...(oldNews?.events || []), ...newEvents.map((e) => ({ id: `${e.kind}-${now}`, date: now, ...e }))].slice(-NEWS_KEEP);
    let steam = oldNews?.steam || [];
    let steamNote = '';
    try { steam = await loadSteamNews(getJson); } catch (err) { steamNote = ` (Steam nicht erreichbar: ${err.message} – alte Meldungen behalten)`; }
    // Unveränderte Meldungen nicht neu schreiben (sonst entstünde online jede Stunde eine neue Version)
    if (oldNews && JSON.stringify(oldNews.steam) === JSON.stringify(steam) && !legacy.length && JSON.stringify(oldNews.events || []) === JSON.stringify(events)) {
      console.log(`keine neuen Meldungen${steamNote}`);
      return;
    }
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(
      NEWS_FILE,
      '// Automatisch erzeugt von tools/update.mjs – nicht von Hand bearbeiten.\nwindow.HT_NEWS = ' +
        JSON.stringify({ updated: new Date().toISOString(), steam, events }) + ';\n',
      'utf8',
    );
    console.log(`${steam.length} Steam-Meldungen${newEvents.length ? ` · neu: ${newEvents.map((e) => KIND_NAME[e.kind] || e.kind).join(', ')}` : ''}${steamNote}`);
  } catch (err) {
    console.log('übersprungen (' + err.message + ')');
  }
}

// „--nur-news“: nur die Steam-Meldungen auffrischen (für den stündlichen Job), Autoliste bleibt unberührt
if (process.argv.includes('--nur-news')) {
  process.stdout.write('News (Steam) holen … ');
  updateNews().catch((err) => { console.error('FEHLER: ' + err.message); process.exitCode = 1; });
} else {
  main().catch((err) => {
    console.error('\nFEHLER: ' + err.message);
    console.error('Die bisherige Autoliste bleibt unverändert.');
    process.exitCode = 1;
  });
}
