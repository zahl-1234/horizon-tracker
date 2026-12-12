// Horizon Tracker – Meta-Schnappschuss
// Liest tools/meta-recherche.txt (von Hand gepflegte Recherche), ordnet die Autos der
// Autoliste (daten/autos.js) zu und schreibt daten/meta.js für den Meta-Car-Finder.
// Aufruf:  node tools/meta.mjs
// Läuft NICHT im täglichen Job – die Recherche ist ein Schnappschuss.

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { carMatcher } from './playlist.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC_FILE = path.join(ROOT, 'tools', 'meta-recherche.txt');
const CARS_FILE = path.join(ROOT, 'daten', 'autos.js');
const OUT_FILE = path.join(ROOT, 'daten', 'meta.js');

const RACES = ['road', 'street', 'touge', 'dirt', 'cc', 'drift', 'drag'];
const CLASSES = ['D', 'C', 'B', 'A', 'S1', 'S2', 'R'];
const TIERS = { 'M+': 'meta+', M: 'meta', S: 'strong', T: 'tip' };
const PI = { D: 400, C: 500, B: 600, A: 700, S1: 800, S2: 900, R: 998 };
const FH_DISC = { road: 'road', dirt: 'dirt', cc: 'cross-country' };

// Schreibweisen der Quellen, die der automatische Abgleich nicht findet → Auto-ID der Liste
const ALIAS = {
  'Exomotive Exocet': 'exomotive-exocet-sport-v8-xp-5-2018',
  'Lamborghini Centenario': 'lamborghini-centenario-lp-770-4-2016',
  '2020|Chevrolet Corvette': 'chevrolet-corvette-stingray-coupe-2020',
  'Mitsubishi 269 Minicab': 'mitsubishi-269-attacking-the-clock-racing-minicab-time-attack-1990',
  '2003|Toyota Celica': 'toyota-celica-sport-specialty-ii-2003',
  'Toyota AT37': 'toyota-land-cruiser-arctic-trucks-at37-2016',
};

const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

async function main() {
  const ctx = { window: {} };
  vm.runInNewContext(await readFile(CARS_FILE, 'utf8'), ctx);
  const cars = ctx.window.HT_DATA.cars;
  const byId = new Map(cars.map((c) => [c.id, c]));
  const match = carMatcher(cars);

  // Zusätzlicher Versuch: gleicher Name ohne Jahr, wenn es ihn nur einmal gibt
  const byName = new Map();
  for (const c of cars) {
    const k = norm(`${c.make} ${c.model}`);
    byName.set(k, byName.has(k) ? null : c.id);
  }
  const find = (year, name) => {
    const a = ALIAS[`${year}|${name}`] || ALIAS[name];
    if (a) return byId.has(a) ? a : null;
    if (year) { const id = match(`${year} ${name}`); if (id) return id; }
    return byName.get(norm(name)) || null;
  };

  const sources = {};
  const picks = [];
  const unmatched = [];
  let src = null;
  let race = null;
  let cls = null;
  const lines = (await readFile(SRC_FILE, 'utf8')).split(/\r?\n/);
  lines.forEach((raw, i) => {
    const line = raw.trim();
    if (!line || line.startsWith('#') && !line.startsWith('##')) return;
    if (line.startsWith('@quelle')) {
      const [id, name, url, note] = line.slice(7).split('|').map((s) => s.trim());
      src = id;
      sources[id] = { name, url, note };
      return;
    }
    if (line.startsWith('##')) {
      const [r, k] = line.slice(2).trim().split(/\s+/);
      if (!RACES.includes(r)) throw new Error(`Zeile ${i + 1}: unbekannte Rennart „${r}“`);
      if (k !== '-' && !CLASSES.includes(k)) throw new Error(`Zeile ${i + 1}: unbekannte Klasse „${k}“`);
      race = r;
      cls = k === '-' ? null : k;
      return;
    }
    if (!src || !race) throw new Error(`Zeile ${i + 1}: Eintrag vor @quelle/##`);
    const [t, y, name, extra = ''] = line.split('|').map((s) => s.trim());
    const tier = TIERS[t];
    if (!tier) throw new Error(`Zeile ${i + 1}: unbekannte Stufe „${t}“`);
    const year = y ? Number(y) : null;
    const carId = find(year, name);
    if (!carId) { unmatched.push(`${src} ${race} ${cls || '-'}: ${y} ${name}`); return; }
    // fhstats-Straßenlisten: Event-Kennzeichen s/t zählen auch für Street bzw. Touge
    const races = [race];
    if (race === 'road' && /s/.test(extra)) races.push('street');
    if (race === 'road' && /t/.test(extra)) races.push('touge');
    const url = src === 'fhstats' && cls && FH_DISC[race]
      ? `https://fhstats.com/metacars/horizon-racing/${FH_DISC[race]}/${cls.toLowerCase()}-${PI[cls]}`
      : null;
    // Gleiches Auto, gleiche Quelle, gleiche Klasse doppelt (mehrere Tunes) → nur die beste Stufe behalten
    const rank = Object.values(TIERS).indexOf(tier);
    const dup = picks.find((p) => p.car === carId && p.src === src && p.cls === cls && p.race[0] === race);
    if (dup) {
      if (rank < Object.values(TIERS).indexOf(dup.tier)) dup.tier = tier;
      for (const r of races) if (!dup.race.includes(r)) dup.race.push(r);
      return;
    }
    picks.push({ car: carId, src, race: races, cls, tier, ...(url ? { url } : {}) });
  });

  const out = { updated: new Date().toISOString().slice(0, 10), sources, picks };
  await writeFile(OUT_FILE, `// Erzeugt von tools/meta.mjs aus tools/meta-recherche.txt (Recherche-Schnappschuss, nicht automatisch aktualisiert).\nwindow.HT_META = ${JSON.stringify(out)};\n`);
  const cnt = new Set(picks.map((p) => p.car)).size;
  console.log(`${picks.length} Nennungen für ${cnt} Autos aus ${Object.keys(sources).length} Quellen → daten/meta.js`);
  if (unmatched.length) {
    console.log(`\nNicht zugeordnet (${unmatched.length}) – in ALIAS ergänzen:`);
    for (const u of unmatched) console.log('  ' + u);
    process.exitCode = 1;
  }
}

main().catch((e) => { console.error(e.message); process.exit(1); });
