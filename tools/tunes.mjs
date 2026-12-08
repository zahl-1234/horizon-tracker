// Horizon Tracker – Tune-Codes aus LogikJs öffentlicher Tabelle „FH6 Weekly Tunes“ (Google Sheets)
// Die Codes sind im Spiel für alle veröffentlicht; im Tracker stehen sie mit Tunername und Link zur Originalliste.
// Gelesen werden nur die Reiter dieser einen Tabelle (LogikJ, OxGRIDRUNR, Wochen-Tunes, Online-Picks).

import { carMatcher } from './playlist.mjs';

export const TUNE_SHEET_ID = '1ZDLQ1Jg6E6VWfMZUZX-GWflVRl75xSYPj4NHUYwZnLo';
export const TUNE_SHEET_URL = `https://docs.google.com/spreadsheets/d/${TUNE_SHEET_ID}/edit`;

function parseCsv(t) {
  const rows = [];
  let row = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (q) {
      if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (c !== '\r') cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const unesc = (s) => s.replace(/\\x([0-9a-f]{2})/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\\//g, '/');

// Rennart(en) aus Tune-Name, Typ, Untergrund und Event ableiten
function raceTypes({ name, type, surface, event, drift }) {
  const s = `${name} ${type} ${event}`.toLowerCase();
  const out = new Set();
  if (drift || /drift/.test(s)) out.add('drift');
  if (/\bdrag\b/.test(s)) out.add('drag');
  if (/tou?ge|togue/.test(s)) out.add('touge');
  if (/\bstreet\b/.test(s)) out.add('street');
  if (/\broad\b/.test(s)) out.add('road');
  if (/\bdirt\b|\brally\b|scramble/.test(s)) out.add('dirt');
  if (/\bcc\b|cross ?country/.test(s)) out.add('cc');
  if (!out.size) {
    const surf = String(surface).toLowerCase();
    if (/road/.test(surf)) out.add('road');
    if (/off|dirt/.test(surf)) { out.add('dirt'); out.add('cc'); }
    if (/both|any/.test(surf)) { out.add('road'); out.add('dirt'); out.add('cc'); }
  }
  return [...out];
}

const CLASSES = ['D', 'C', 'B', 'A', 'S1', 'S2', 'R', 'X'];

function readTab(rows, tab, matchCar) {
  const hi = rows.findIndex((r) => r.some((c) => /Share Code/.test(c)));
  if (hi < 0) return [];
  const head = rows[hi].map(clean);
  // Erste passende Spalte nehmen (OxGRIDRUNRs Reiter hat rechts eine zweite Tabelle)
  const col = (n) => head.findIndex((c) => c === n || c.endsWith(' ' + n));
  const get = (r, n) => { const i = col(n); return i < 0 ? '' : clean(r[i]); };
  const out = [];
  for (const r of rows.slice(hi + 1)) {
    const codeRaw = get(r, 'Share Code');
    const digits = codeRaw.replace(/\D/g, '');
    if (digits.length !== 9) continue; // Share-Codes sind neunstellig
    const year = Number(get(r, 'Year')) || null;
    const make = get(r, 'Make');
    const model = get(r, 'Model');
    if (!make || !model) continue;
    const carText = `${year ?? ''} ${make} ${model}`.trim();
    const cls = get(r, 'Class').toUpperCase();
    const name = get(r, 'Tune Name');
    const event = get(r, 'Event');
    out.push({
      code: `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`,
      carId: matchCar(carText),
      car: carText,
      year,
      carType: get(r, 'Car Type') || null,
      cls: CLASSES.includes(cls) ? cls : null,
      drive: get(r, 'Drivetrain') || null,
      tires: get(r, 'Tires') || get(r, 'Tire Compound') || null,
      surface: get(r, 'Road Surface') || null,
      types: raceTypes({ name, type: get(r, 'Tune Type'), surface: get(r, 'Road Surface'), event, drift: tab.drift }),
      name: name || null,
      notes: (get(r, 'Notes') || get(r, 'Tune Notes')).slice(0, 160) || null,
      date: get(r, 'Tune Date') || null,
      tuner: get(r, 'Tuner') || tab.tuner,
      list: tab.label,
      event: event ? event.replace(/\s*Reward:.*$/i, '').replace(/\s*Notes:.*$/i, '').trim() || null : null,
    });
  }
  return out;
}

export async function loadTunes(getText, cars) {
  const matchCar = carMatcher(cars);
  const H = (u) => getText(u);
  const hv = await H(`https://docs.google.com/spreadsheets/d/${TUNE_SHEET_ID}/htmlview`);
  const tabs = [...hv.matchAll(/items\.push\(\{name: "((?:[^"\\]|\\.)*)"[^}]*?gid: "(-?\d+)"/g)].map((m) => ({ name: unesc(m[1]), gid: m[2] }));
  if (!tabs.length) throw new Error('Reiter der Tune-Tabelle nicht gefunden (Aufbau geändert?)');
  const wanted = tabs
    .map((t) => {
      if (/LogikJ's Tunes/i.test(t.name)) return { ...t, tuner: 'LogikJ', label: 'LogikJs Tunes' };
      if (/OxGRIDRUNR/i.test(t.name)) return { ...t, tuner: 'OxGRIDRUNR', label: 'OxGRIDRUNRs Drift-Tunes', drift: true };
      if (/Online Racing Tune Picks/i.test(t.name)) return { ...t, tuner: 'LogikJ', label: 'Online-Racing-Picks' };
      const m = t.name.match(/^Series\s+(\d+)\s+(Summer|Autumn|Fall|Winter|Spring)/i);
      if (m) return { ...t, tuner: 'LogikJ', label: `Wochen-Tunes Series ${m[1]} ${m[2]}` };
      return null;
    })
    .filter(Boolean);
  const all = [];
  for (const t of wanted) {
    const csv = await H(`https://docs.google.com/spreadsheets/d/${TUNE_SHEET_ID}/gviz/tq?tqx=out:csv&gid=${t.gid}`);
    all.push(...readTab(parseCsv(csv), t, matchCar));
  }
  // Gleicher Code mehrfach (z. B. Hauptliste und Wochen-Tunes): zusammenführen, Listen/Events sammeln
  const byCode = new Map();
  for (const t of all) {
    const prev = byCode.get(t.code);
    if (!prev) { byCode.set(t.code, { ...t, lists: [t.list], events: t.event ? [t.event] : [] }); continue; }
    if (!prev.lists.includes(t.list)) prev.lists.push(t.list);
    if (t.event && !prev.events.includes(t.event)) prev.events.push(t.event);
    for (const k of ['carType', 'cls', 'drive', 'tires', 'surface', 'name', 'notes', 'date']) if (!prev[k] && t[k]) prev[k] = t[k];
    prev.types = [...new Set([...prev.types, ...t.types])];
  }
  const tunes = [...byCode.values()].map(({ list, event, ...rest }) => rest);
  return { tunes, tabs: wanted.map((t) => t.label) };
}
