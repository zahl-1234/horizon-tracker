// Motor-Swaps: offizielle Tabelle von forza.net (welches Auto welchen Motor bekommen kann, hp/Nm, Bauart,
// mögliche Lader-Umbauten) + Forza-Wiki (Gewicht, Preis, Max-Leistung, Upgrades, Herkunftsauto, Series).
// forza.net gilt; weicht das Wiki ab, wird das vermerkt.

import { carMatcher } from './playlist.mjs';

export const ENGINES_FORZA_URL = 'https://forza.net/de-DE/fh6engines';
export const ENGINES_WIKI_URL = 'https://forza.fandom.com/wiki/Forza_Horizon_6/Engine_Swap';
const FORZA_PAYLOAD = 'https://forza.net/de-DE/fh6engines/_payload.json';
const WIKI_API = 'https://forza.fandom.com/api.php';
const WIKI_PAGE = 'Forza Horizon 6/Engine Swap';

const LBFT_NM = 1.35582;
const LB_KG = 0.45359237;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const wikiUrl = (params) => `${WIKI_API}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`;
const loose = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, '');
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9.]+/g, '-').replace(/^-+|-+$/g, '');
const num = (v) => { const n = Number(String(v ?? '').replace(/,/g, '')); return v !== '' && v != null && Number.isFinite(n) ? n : null; };
const unwiki = (s) => String(s)
  .replace(/<ref[^>]*\/>/g, '').replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '')
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/<[^>]+>/g, '').trim();

// ---------------------------------------------------------------- forza.net

const LAYOUTS = new Set(['Inline', 'Flat', 'V', 'Rotary', 'W', 'E']);
const ASPS = new Set(['NA', 'ST', 'TT', 'QT', 'PDSC', 'CSC', 'E']);

function parseForzaTable(text) {
  const lines = text.split('\n');
  const hi = lines.findIndex((l) => l.startsWith('Car Name|'));
  if (hi < 0) throw new Error('Motortabelle auf forza.net nicht gefunden (Seitenaufbau geändert?)');
  const head = lines[hi].split('|').map((s) => s.trim());
  const want = ['Car Name', 'PI', 'Car Type', 'Opt', 'Engine Name', 'Disp', 'Layout', 'Cyl', 'Asp', 'HP', 'T', 'Asp Swaps'];
  if (want.some((h, i) => head[i] !== h)) throw new Error(`Unerwartete Spalten auf forza.net: ${head.join(', ')}`);
  const stand = (text.match(/\*\*Updated ([^*]+)\*\*/) || [])[1] || null;
  const rows = [];
  const bad = [];
  for (const line of lines.slice(hi + 2)) {
    if (!line.includes('|')) continue;
    const c = line.split('|').map((s) => s.trim());
    // Spalten ab dem Motornamen suchen: Name, Hubraum, Bauart, Zylinder, Aufladung, hp, Drehmoment, Umbauten.
    // So stören doppelte/fehlende „Opt“-Zellen und „|“ in der letzten Spalte nicht.
    let k = -1;
    for (let i = 3; i <= 5 && i + 6 < c.length; i++) {
      if (ASPS.has(c[i + 4]) && num(c[i + 5]) != null && num(c[i + 6]) != null) { k = i; break; }
    }
    if (k < 0) { bad.push(line); continue; }
    let [name, disp, layout, cyl, asp, hp, tq] = c.slice(k, k + 7);
    const swaps = c.slice(k + 7).join(' ').split(/\s+/).filter((x) => ASPS.has(x));
    const opt = c.slice(3, k).join(' ');
    const m = name.match(/^(Swap|Stock)(.+)$/); // „Swap1.6L I4 …“ (fehlender Trenner)
    let kind = /Stock/.test(opt) ? 'stock' : 'swap';
    if (m) { kind = m[1] === 'Stock' ? 'stock' : 'swap'; name = m[2].trim(); }
    hp = num(hp); tq = num(tq);
    if (!name) { bad.push(line); continue; }
    rows.push({
      car: c[0], pi: num(c[1]), kind, name,
      disp: /^\d/.test(disp) ? disp : null,
      layout: LAYOUTS.has(layout) ? layout : null,
      cyl: num(cyl),
      asp: ASPS.has(asp) ? asp : null,
      hp, tq,
      swaps,
    });
  }
  return { rows, bad, stand };
}

async function loadForzaEngines(getJson) {
  const payload = await getJson(FORZA_PAYLOAD);
  const text = payload.find((x) => typeof x === 'string' && x.includes('Car Name|PI|Car Type|Opt|Engine Name'));
  if (!text) throw new Error('Motortabelle auf forza.net nicht gefunden (Seitenaufbau geändert?)');
  return parseForzaTable(text);
}

// ---------------------------------------------------------------- Wiki

// Hauptliste: {{EngSwap|[[Seite|Name]]|[[Herkunftsauto]]|hp|lb-ft|aufladung|preis|[[…/Series N|…]]}}
function parseWikiList(wt) {
  const engines = [];
  for (const m of wt.matchAll(/\{\{EngSwap\|([\s\S]*?)\}\}\n/g)) {
    const parts = m[1].split(/\|(?![^[]*\]\])/).map((s) => s.trim());
    const link = parts[0].match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
    if (!link) continue;
    const origin = parts[1] && parts[1].match(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/);
    engines.push({
      page: link[1].trim(),
      name: (link[2] || link[1]).trim(),
      originPage: origin ? origin[1].trim() : null,
      originText: origin ? (origin[2] || origin[1]).trim() : null,
      hp: num(parts[2]),
      lbft: num(parts[3]),
      aspCode: (parts[4] || '').toLowerCase(),
      price: num(parts[5]),
      series: num(((parts[6] || '').match(/Series (\d+)/) || [])[1]),
    });
  }
  return engines;
}

// Auto ↔ Motor laut Wiki: {{EngSwapList|Jahr|[[Auto]]|Kürzel}} + Kürzeltabelle aus Vorlage:EngSwapList
function parseWikiSwaps(wt, codeTpl) {
  const codes = new Map();
  for (const line of codeTpl.split('\n')) {
    const m = line.match(/^\|([^=]+?)\s*=\s*(.+?)\s*$/);
    if (!m) continue;
    for (const k of m[1].split('|')) codes.set(k.trim().toLowerCase(), m[2].trim());
  }
  const out = [];
  for (const m of wt.matchAll(/\{\{EngSwapList\|(\d{4})\|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]\|([^}]+)\}\}/g)) {
    out.push({ year: Number(m[1]), car: (m[3] || m[2]).trim(), engine: codes.get(m[4].trim().toLowerCase()) || null, code: m[4].trim() });
  }
  return out;
}

const UPG_ALIAS = {
  'pistons / compressions': 'Pistons / Compression',
  'intake manifold and throttle body': 'Intake Manifold / Throttle Body',
  'oil and cooling': 'Oil / Cooling',
  'rotors and compression': 'Rotors / Compression',
  carbueretor: 'Carburetor',
  'restrictor plate': 'Remove Restrictor Plate',
  'remove restrictor plate': 'Remove Restrictor Plate',
  'camshaft / cams and valves': 'Camshaft',
  'displacement / engine blocks': 'Displacement',
  'air filter': 'Intake',
};

// Abschnitt „==Upgrades==“ einer Motorseite → [[Teil, [Stufen]], …]
function parseUpgrades(content) {
  const sec = content.match(/==\s*Upgrades\s*==([\s\S]*?)(?:\n==[^=]|$)/);
  if (!sec) return null;
  const parts = [];
  let group = '';
  for (const raw of sec[1].split('\n')) {
    const line = raw.trim();
    if (/^\*[^*]/.test(line)) { group = unwiki(line.slice(1)).toLowerCase(); continue; }
    if (!/^\*\*/.test(line) || !group.startsWith('engine')) continue;
    let text = unwiki(line.slice(2));
    if (/not in Forza Horizon 6|^max (power|torque)|^no (upgrades|conversions|aspiration)/i.test(text)) continue;
    const [nameRaw, levelsRaw] = text.split(/\s+-\s+/);
    let name = nameRaw.replace(/\s*\([^)]*\)\s*$/, '').trim();
    name = UPG_ALIAS[name.toLowerCase()] || name;
    const levels = levelsRaw ? levelsRaw.split(/\s*,\s*/).map((s) => s.trim()).filter(Boolean) : [];
    if (!parts.some(([n]) => n === name)) parts.push([name, levels]);
  }
  return parts;
}

function infobox(content) {
  const start = content.indexOf('{{EngineSwapInfobox');
  if (start < 0) return null;
  const end = content.indexOf('\n}}', start);
  const out = {};
  for (const line of content.slice(start, end).split('\n')) {
    const m = line.match(/^\s*\|\s*([a-z ]+?)\s*=\s*(.*?)\s*$/i);
    if (m) out[m[1].toLowerCase()] = m[2].replace(/<!--.*?-->/g, '').trim();
  }
  return out;
}

async function loadWiki(getJson) {
  const page = await getJson(wikiUrl({ action: 'parse', page: WIKI_PAGE, prop: 'wikitext' }));
  const wt = page.parse?.wikitext;
  if (!wt) throw new Error('Wiki-Seite „Engine Swap“ nicht lesbar');
  const tpl = await getJson(wikiUrl({ action: 'parse', page: 'Template:EngSwapList', prop: 'wikitext' }));
  const list = parseWikiList(wt);
  const swaps = parseWikiSwaps(wt, tpl.parse?.wikitext || '');
  const pages = new Map();
  const titles = [...new Set(list.map((e) => e.page))];
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const j = await getJson(wikiUrl({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: batch.join('|') }));
    const back = new Map();
    for (const n of j.query.normalized || []) back.set(n.to, n.from);
    for (const r of j.query.redirects || []) back.set(r.to, back.get(r.from) || r.from);
    for (const p of j.query.pages || []) pages.set(back.get(p.title) || p.title, p.revisions?.[0]?.slots?.main?.content || '');
    await sleep(400);
  }
  for (const e of list) {
    const content = pages.get(e.page) || '';
    const ib = infobox(content) || {};
    e.lb = num(ib.weight);
    e.maxHp = num(ib['max power']);
    e.maxLbft = num(ib['max torque']);
    e.config = ib.configuration || null;
    e.upgrades = parseUpgrades(content);
    e.ibHp = num(ib.power);
    e.ibLbft = num(ib.torque);
  }
  return { list, swaps };
}

// ---------------------------------------------------------------- Zusammenführen

export async function loadEngines(getJson, cars) {
  const fz = await loadForzaEngines(getJson);
  const wiki = await loadWiki(getJson);
  const exactMatch = carMatcher(cars);
  // Abweichende Baujahre (forza-Motortabelle vs. Autoliste): notfalls gleicher Name, wenn eindeutig
  const nameOnly = new Map();
  for (const c of cars) {
    const k = loose(`${c.make} ${c.model}`);
    nameOnly.set(k, nameOnly.has(k) ? null : c.id);
  }
  // Tippfehler auf forza.net (beide Listen weichen unterschiedlich ab)
  const CAR_ALIAS = { '2016 honta s660 alpha': 'honda-s2260-alpha-2016' };
  const matchCar = (text) => {
    const al = CAR_ALIAS[String(text).trim().toLowerCase()];
    if (al && cars.some((c) => c.id === al)) return al;
    return exactMatch(text) || nameOnly.get(loose(String(text).replace(/^\d{4}\s+/, ''))) || null;
  };
  const toks = (t) => new Set(String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
  const carToks = cars.map((c) => [c.id, toks(`${c.make} ${c.model}`)]);
  const fuzzyCar = (text) => {
    const t = toks(text);
    const scored = carToks.map(([id, ct]) => {
      let inter = 0;
      for (const x of t) if (ct.has(x)) inter++;
      return [id, inter / (t.size + ct.size - inter || 1)];
    }).sort((a, b) => b[1] - a[1]);
    return scored[0] && scored[0][1] >= 0.6 && (!scored[1] || scored[1][1] < scored[0][1]) ? scored[0][0] : null;
  };

  // Motorvarianten von forza.net: gleicher Name + (fast) gleiche hp/Drehmoment = ein Motor
  // (die Tabelle schwankt teils um 1 hp bzw. 1–2 lb-ft beim selben Motor)
  const variants = [];
  const rowVariant = new Map();
  for (const r of fz.rows) {
    const sq = r.name.replace(/\s+/g, '').toLowerCase(); // „1.6LV6-T“ = „1.6L V6-T“
    let v = variants.find((x) => x.sq === sq && Math.abs(x.hp0 - r.hp) <= 1 && Math.abs(x.tq0 - r.tq) <= 3);
    if (!v) { v = { sq, name: r.name, hp0: r.hp, tq0: r.tq, names: new Map(), hpv: new Map(), tqv: new Map(), disp: new Map(), layout: new Map(), cyl: new Map(), asp: new Map(), swaps: new Map() }; variants.push(v); }
    const vote = (m, x) => { if (x != null && x !== '') m.set(x, (m.get(x) || 0) + 1); };
    vote(v.names, r.name); vote(v.hpv, r.hp); vote(v.tqv, r.tq); vote(v.disp, r.disp); vote(v.layout, r.layout); vote(v.cyl, r.cyl); vote(v.asp, r.asp); vote(v.swaps, r.swaps.join(' '));
    rowVariant.set(r, v);
  }
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  // forza-Variante → Wiki-Motor: gleicher Name (lose verglichen) und ±3 hp, sonst eindeutig gleiche hp + Drehmoment
  const wikiUsed = new Set();
  const base = (n) => loose(String(n).replace(/(\s*\([^)]*\))+\s*$/, ''));
  const findWiki = (v) => {
    const dist = (w) => Math.abs((w.hp ?? 1e6) - v.hp) + Math.abs((w.lbft ?? 1e6) - v.tq);
    const byName = wiki.list.filter((w) => base(w.name) === loose(v.name) || base(w.page) === loose(v.name)).sort((a, b) => dist(a) - dist(b));
    const near = byName.filter((w) => w.hp != null && Math.abs(w.hp - v.hp) <= 3);
    if (near.length) return near[0];
    if (byName.length === 1) return byName[0]; // gleicher Name, andere Werte → als Abweichung markiert
    const hit = wiki.list.filter((w) => w.hp != null && Math.abs(w.hp - v.hp) <= 3 && w.lbft != null && Math.abs(w.lbft - v.tq) <= 3);
    return hit.length === 1 ? hit[0] : null;
  };

  const engines = [];
  for (const v of variants) {
    v.name = top(v.names);
    v.hp = top(v.hpv);
    v.tq = top(v.tqv);
    const w = findWiki(v);
    if (w) wikiUsed.add(w);
    let id = slug(`${v.name}-${v.hp}`);
    while (engines.some((e) => e.id === id)) id += '-b';
    v.id = id;
    const asp = top(v.asp);
    const diff = w && ((w.hp != null && Math.abs(w.hp - v.hp) > 2) || (w.lbft != null && Math.abs(w.lbft - v.tq) > 2))
      ? { hp: w.hp != null ? Math.round(w.hp) : null, nm: w.lbft != null ? Math.round(w.lbft * LBFT_NM) : null }
      : null;
    engines.push({
      id,
      name: v.name,
      hp: Math.round(v.hp), // Leistung in hp wie bei forza.net und im Spiel
      nm: Math.round(v.tq * LBFT_NM),
      disp: top(v.disp),
      layout: top(v.layout),
      cyl: top(v.cyl),
      asp,
      hybrid: !!(w && /h$/.test(w.aspCode)),
      conv: (top(v.swaps) || '').split(' ').filter(Boolean),
      wiki: w ? w.page : null,
      origin: w && w.originText ? { text: w.originText, carId: null, page: w.originPage } : null,
      kg: w && w.lb ? Math.round(w.lb * LB_KG) : null,
      price: w ? w.price : null,
      series: w ? w.series : null,
      maxHp: w && w.maxHp ? Math.round(w.maxHp) : null,
      maxNm: w && w.maxLbft ? Math.round(w.maxLbft * LBFT_NM) : null,
      upgrades: w ? w.upgrades : null,
      diff,
    });
  }

  // Herkunftsauto der Liste zuordnen (Wiki-Seitentitel enthält meist kein Jahr)
  for (const e of engines) {
    if (!e.origin) continue;
    const t = e.origin.page.replace(/\s*\((\d{4})\)\s*$/, '');
    const y = (e.origin.page.match(/\((\d{4})\)\s*$/) || [])[1];
    e.origin.carId = (y && exactMatch(`${y} ${t}`)) || nameOnly.get(loose(t)) || nameOnly.get(loose(e.origin.text)) || fuzzyCar(e.origin.text) || null;
    delete e.origin.page;
  }

  // Auto → Motoren (offiziell)
  const carMap = {};
  const unmatchedCars = new Set();
  for (const r of fz.rows) {
    const carId = matchCar(r.car);
    if (!carId) { unmatchedCars.add(r.car); continue; }
    const id = rowVariant.get(r).id;
    const slot = (carMap[carId] ||= { stock: null, swaps: [] });
    if (r.kind === 'stock') slot.stock = id;
    else if (!slot.swaps.includes(id)) slot.swaps.push(id);
  }

  // Kombis, die nur das Wiki kennt (forza.net gilt – werden nur als Hinweis gezeigt)
  const wikiEngineId = new Map();
  for (const e of engines) if (e.wiki) wikiEngineId.set(loose(e.wiki), e.id);
  const wikiOnly = [];
  for (const s of wiki.swaps) {
    if (!s.engine) continue;
    const engId = wikiEngineId.get(loose(s.engine)) || wikiEngineId.get(loose(wiki.list.find((w) => loose(w.name) === loose(s.engine))?.page || ''));
    const carId = matchCar(`${s.year} ${s.car}`);
    if (!engId || !carId) continue;
    const slot = carMap[carId];
    if (slot && (slot.swaps.includes(engId) || slot.stock === engId)) continue;
    wikiOnly.push([carId, engId]);
  }

  engines.sort((a, b) => a.hp - b.hp || a.name.localeCompare(b.name));
  return {
    stand: fz.stand,
    engines,
    cars: carMap,
    wikiOnly,
    report: {
      forzaRows: fz.rows.length,
      badRows: fz.bad,
      unmatchedCars: [...unmatchedCars],
      noWiki: engines.filter((e) => !e.wiki).map((e) => `${e.name} (${e.hp} hp)`),
      wikiUnused: wiki.list.filter((w) => !wikiUsed.has(w)).map((w) => `${w.page} (${w.hp} hp)`),
      noOrigin: engines.filter((e) => e.origin && !e.origin.carId).map((e) => `${e.name}: ${e.origin.text}`),
      diffs: engines.filter((e) => e.diff).map((e) => `${e.name}: forza ${e.hp} hp/${e.nm} Nm, Wiki ${e.diff.hp} hp/${e.diff.nm} Nm`),
    },
  };
}
