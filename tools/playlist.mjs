// Horizon Tracker – Festival Playlist von forza.net (offizielle Liste aller Seasons, auch künftiger)
// Quelle: https://forza.net/fh6playlists – Tabelle „Series / Season | Reward | Event Type | Event Name | Car / Requirement | Route“.
// Punkte nennt forza.net nicht; sie werden aus dem Aufgabentyp abgeleitet (geprüft an Series 8: alle vier Seasons = Wiki-Summen).

export const FORZA_PLAYLIST = 'https://forza.net/fh6playlists/_payload.json';

const SEASON_KEYS = { summer: 'summer', autumn: 'autumn', fall: 'autumn', winter: 'winter', spring: 'spring' };

// Aufgabentyp → Bezeichnung, Gruppe, Punkte
function typeInfo(type) {
  const t = type.trim();
  const fixed = {
    'Weekly Challenge': ['Wochen-Challenge', 'weekly', 5],
    'Daily Challenge': ['Tages-Challenge', 'daily', 1],
    'Photo Challenge': ['Foto-Challenge', 'extra', 2],
    'Treasure Hunt': ['Schatzsuche', 'extra', 3],
    Collectibles: ['Sammeln', 'extra', 3],
    EventLab: ['EventLab', 'events', 5],
    Championship: ['Meisterschaft', 'events', 5],
    'Horizon Life - The Trial': ['The Trial', 'online', 10],
    'Monthly Rivals': ['Rivals (monatlich)', 'monthly', 1],
    'Hide & Seek': ['Hide & Seek', 'online', 2],
    'Horizon Stunt Party': ['Horizon Stunt Party', 'online', 3],
    'Community Gift': ['Community-Geschenk', 'extra', null],
  };
  if (fixed[t]) return { label: fixed[t][0], group: fixed[t][1], pts: fixed[t][2] };
  let m;
  if ((m = t.match(/^Horizon Life - (.+)$/))) return { label: m[1], group: 'events', pts: 3 };
  if ((m = t.match(/^PR Stunt - (.+)$/))) return { label: m[1], group: 'events', pts: 2 };
  if ((m = t.match(/^Horizon Play - (.+)$/))) return { label: m[1], group: 'online', pts: 3 };
  if ((m = t.match(/^Seasonal Job - (.+)$/))) return { label: `Job: ${m[1]}`, group: 'events', pts: 3 };
  return { label: t, group: 'events', pts: null };
}

const clean = (s) =>
  String(s ?? '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Markdown-Links
    .replace(/\*\*|__/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
const key = (s) => norm(s).replace(/ /g, '');

// „Car: 2001 Acura Integra Type R“ → Auto der Liste (erst exakt, dann gleiches Jahr + ähnlichster Name)
export function carMatcher(cars) {
  const exact = new Map(cars.map((c) => [key(`${c.year} ${c.make} ${c.model}`), c.id]));
  const byYear = new Map();
  for (const c of cars) {
    if (!byYear.has(c.year)) byYear.set(c.year, []);
    byYear.get(c.year).push({ id: c.id, t: new Set(norm(`${c.make} ${c.model}`).split(' ')) });
  }
  const match = (text) => {
    const k = key(text);
    if (exact.has(k)) return exact.get(k);
    const m = norm(text).match(/^(\d{4}) (.+)$/);
    if (!m) return null;
    const t = new Set(m[2].split(' '));
    let best = null;
    let bestScore = 0;
    for (const c of byYear.get(Number(m[1])) || []) {
      const inter = [...t].filter((x) => c.t.has(x)).length;
      const score = inter / (t.size + c.t.size - inter);
      if (score > bestScore) { bestScore = score; best = c.id; }
    }
    return bestScore >= 0.6 ? best : null;
  };
  // Zusätze in Klammern („Ford Focus RS (Mk 2.5)“) stören den Vergleich – notfalls ohne sie versuchen
  return (text) => match(text) || (/\(/.test(text) ? match(String(text).replace(/\s*\([^)]*\)/g, '')) : null);
}

function parseReward(text, matchCar) {
  const s = clean(text);
  let m;
  if ((m = s.match(/^Car:\s*(.+)$/i))) return { kind: 'car', text: m[1], carId: matchCar(m[1]) };
  if ((m = s.match(/^Credits:\s*([\d.,]+)/i))) return { kind: 'cr', text: Number(m[1].replace(/[.,]/g, '')).toLocaleString('de-DE') + ' CR' };
  if (/^Super Wheelspin/i.test(s)) return { kind: 'sws', text: 'Super Wheelspin' };
  if (/^Wheelspin/i.test(s)) return { kind: 'ws', text: 'Wheelspin' };
  const kinds = { clothing: 'Kleidung', emote: 'Emote', quickchat: 'QuickChat', 'car horn': 'Hupe', horn: 'Hupe', badge: 'Abzeichen', livery: 'Lackierung', song: 'Song' };
  if ((m = s.match(/^([A-Za-z ]+):\s*(.+)$/)) && kinds[m[1].trim().toLowerCase()]) return { kind: 'item', tag: kinds[m[1].trim().toLowerCase()], text: m[2] };
  return { kind: 'item', text: s };
}

// „Unlimited Offroad - A Class - 853.0 feet“ → Beschränkung, Klasse, Zielwert (metrisch)
function parseRequirement(text) {
  const s = clean(text);
  const m = s.match(/^(.*?)\s*-\s*(D|C|B|A|S1|S2|R|X)\s+Class(?:\s*-\s*(.+))?$/i);
  if (!m) return { desc: s };
  let target = m[3] ? m[3].trim() : null;
  if (target) {
    let t;
    if ((t = target.match(/^([\d.,]+)\s*(?:feet|ft)$/i))) { const ft = Number(t[1].replace(/,/g, '')); target = `${Math.round(ft * 0.3048).toLocaleString('de-DE')} m (${ft.toLocaleString('de-DE')} ft)`; }
    else if ((t = target.match(/^([\d.,]+)\s*mph$/i))) { const mph = Number(t[1].replace(/,/g, '')); target = `${Math.round(mph * 1.609344).toLocaleString('de-DE')} km/h (${mph.toLocaleString('de-DE')} mph)`; }
    else if ((t = target.match(/^([\d.,]+)\s*seconds?$/i))) target = `${t[1]} Sekunden`;
    else if ((t = target.match(/^([\d.,]+)\s*pts?$/i))) target = `${t[1]} Punkte`;
  }
  return { rest: m[1].trim() || null, cls: m[2].toUpperCase(), target };
}

export function parsePlaylistTable(table, cars) {
  const matchCar = carMatcher(cars);
  const series = {};
  const lines = table.split('\n').map((l) => l.trim()).filter((l) => /\|/.test(l));
  for (const line of lines) {
    const cells = line.replace(/^\|/, '').replace(/\|\s*$/, '').split('|').map(clean);
    const label = cells[0] || '';
    const lm = label.match(/^S(\d{2,})\s+(.+?)(?:\s+-\s+(Summer|Autumn|Fall|Winter|Spring))?$/i);
    if (!lm) continue; // Kopfzeile, Trenner, Fließtext
    const n = Number(lm[1]);
    const ser = (series[n] ||= { n, name: lm[2].trim(), rewards: [], badges: [], monthly: [], seasons: {} });
    const [, rewardCell, typeCell, nameCell, reqCell, routeCell] = cells;
    const type = typeCell || '';
    const reward = parseReward(rewardCell, matchCar);
    const ptsMatch = String(reqCell || '').match(/^(\d+)\s*pts?$/i);
    if (/^Series Reward/i.test(type)) { ser.rewards.push({ points: ptsMatch ? Number(ptsMatch[1]) : null, reward }); continue; }
    if (/^Badge$/i.test(type)) { ser.badges.push({ name: nameCell, desc: clean(reqCell), reward }); continue; }
    if (/^Playlist History$/i.test(type)) continue;
    const info = typeInfo(type);
    const req = parseRequirement(reqCell);
    // Steht in der Beschreibung ein Auto (z. B. Wochen-Challenge „2024 Nissan Z NISMO“), mit der Garage verknüpfen
    const descCarId = req.desc ? matchCar(req.desc.split(';')[0].trim()) : null;
    const task = {
      key: `${key(type)}|${key(nameCell)}`,
      type,
      label: info.label,
      group: info.group,
      pts: info.pts,
      name: nameCell || '',
      ...req,
      descCarId,
      route: clean(routeCell) || null,
      reward,
    };
    if (!lm[3]) {
      // Aufgaben der ganzen Series (z. B. Monthly Rivals) – gelten in jeder Season
      if (info.group === 'monthly') ser.monthly.push(task);
      continue;
    }
    const sk = SEASON_KEYS[lm[3].toLowerCase()];
    const se = (ser.seasons[sk] ||= { rewards: [], tasks: [] });
    if (/^Season Reward/i.test(type)) { se.rewards.push({ points: ptsMatch ? Number(ptsMatch[1]) : null, reward }); continue; }
    // Schlüssel je Season eindeutig halten (für die Häkchen)
    let k = task.key;
    for (let i = 2; se.tasks.some((x) => x.key === k); i++) k = `${task.key}#${i}`;
    se.tasks.push({ ...task, key: k });
  }
  return series;
}

export async function loadPlaylist(getJson, cars) {
  const payload = await getJson(FORZA_PLAYLIST);
  let table = '';
  const walk = (x) => {
    if (typeof x === 'string') { if (x.includes('Series / Season') && x.length > table.length) table = x; }
    else if (Array.isArray(x)) x.forEach(walk);
    else if (x && typeof x === 'object') Object.values(x).forEach(walk);
  };
  walk(payload);
  if (!table) throw new Error('Auf forza.net wurde die Playlist-Tabelle nicht gefunden (Seitenaufbau geändert?).');
  const all = parsePlaylistTable(table, cars);
  // Nur die letzten drei Series behalten – ältere braucht die Seite nicht
  const nums = Object.keys(all).map(Number).sort((a, b) => a - b);
  const keep = nums.slice(-3);
  return Object.fromEntries(keep.map((n) => [n, all[n]]));
}
