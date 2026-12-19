// Wheelspins in der Car Mastery: welche Autos einen Wheelspin- oder Super-Wheelspin-Punkt im Mastery-Baum haben.
// Quelle: „Forza Horizon 6 Mastery Explorer“ von mommel (GitHub), aus Screenshots des Spiels ausgelesen.
// Übernommen wird nur, ob ein Wheelspin bzw. Super Wheelspin im Baum steht – nicht die Bäume selbst.
import { carMatcher } from './playlist.mjs';

export const MASTERY_URL = 'https://github.com/mommel/Forza-Horizon-6-Mastery-Explorer';
const MASTERY_JSON = 'https://raw.githubusercontent.com/mommel/Forza-Horizon-6-Mastery-Explorer/main/src/mastery_all.json';

const SPIN = 'instant_wheel_spins';
const SUPER = 'instant_super_wheel_spin';

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, ' ').trim();
const key = (s) => norm(s).replace(/ /g, '');

// Lesefehler der Quelle (aus Screenshots), die sich nicht automatisch zuordnen lassen
const ALIAS = {
  '2015 bmw 18': 'bmw-i8-2015',
  '2016 honda s660 alpha': 'honda-s2260-alpha-2016',
  '2018 deberti jeep wrangler unlimited': 'deberti-jeep-wrangler-unlimited-2013',
  '2019 chevrolet corvette zri': 'chevrolet-corvette-zr1-2019',
  '1998 porsche 911 gti straenversion': 'porsche-911-gt1-strassenversion-1997',
  '2020 wuling sunshine s forza edition': 'wuling-sunshine-s-forza-edition-2013',
  '2023 meyers manx': 'meyers-manx-2-0-2023',
};

// Einträge der Quelle den Autos der Garage zuordnen: erst exakt, dann ähnlicher Name im selben Jahr,
// dann gleicher Name mit höchstens 2 Jahren Abweichung. Jedes Auto wird nur einmal vergeben.
export function matchMastery(list, cars) {
  const exact = new Map(cars.map((c) => [key(`${c.year} ${c.make} ${c.model}`), c.id]));
  const ids = new Set(cars.map((c) => c.id));
  const similar = carMatcher(cars);
  const words = (s) => new Set(norm(s).split(' '));
  const out = new Map(); // Auto-ID → Eintrag der Quelle
  const free = (id) => !out.has(id);
  const nearYear = (m) => {
    const t = words(`${m.Manufacturer} ${m.Carname}`);
    const hits = cars
      .filter((c) => free(c.id) && Math.abs(c.year - Number(m.Year)) <= 2)
      .map((c) => {
        const n = words(`${c.make} ${c.model}`);
        const inter = [...t].filter((x) => n.has(x)).length;
        return { id: c.id, s: inter / (t.size + n.size - inter) };
      })
      .filter((x) => x.s >= 0.6)
      .sort((a, b) => b.s - a.s);
    return hits.length && (hits.length === 1 || hits[0].s > hits[1].s) ? hits[0].id : null;
  };
  const unmatched = [];
  const rest = [];
  for (const m of list) {
    const t = `${m.Year} ${m.Manufacturer} ${m.Carname}`;
    const alias = ALIAS[norm(t)];
    const id = exact.get(key(t)) || (ids.has(alias) ? alias : null);
    if (!id) rest.push([t, m]);
    else if (free(id)) out.set(id, m);
  }
  const later = [];
  for (const [t, m] of rest) {
    const id = similar(t);
    if (!id) later.push([t, m]);
    else if (free(id)) out.set(id, m); // sonst doppelter Eintrag der Quelle
  }
  for (const [t, m] of later) {
    const id = nearYear(m);
    if (id) out.set(id, m);
    else unmatched.push(t);
  }
  return { out, unmatched };
}

// Ergebnis: spins = { Auto-ID: 'w' | 's' | 'ws' } (w = Wheelspin, s = Super Wheelspin), unknown = Autos ohne Angabe
export async function loadMastery(getJson, cars) {
  const list = await getJson(MASTERY_JSON);
  if (!Array.isArray(list) || list.length < 300 || !list.every((m) => Array.isArray(m.Mastery))) throw new Error('Mastery-Daten nicht lesbar (Aufbau geändert?)');
  if (!list.some((m) => m.Mastery.includes(SUPER)) || !list.some((m) => m.Mastery.includes(SPIN))) throw new Error('keine Wheelspins in den Mastery-Daten (Bezeichnungen geändert?)');
  const { out, unmatched } = matchMastery(list, cars);
  const spins = {};
  const unknown = [];
  for (const c of cars) {
    const m = out.get(c.id);
    if (!m) { unknown.push(c.id); continue; }
    const v = (m.Mastery.includes(SPIN) ? 'w' : '') + (m.Mastery.includes(SUPER) ? 's' : '');
    if (v) spins[c.id] = v;
  }
  return { spins, unknown, unmatched };
}
