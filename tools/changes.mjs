// Änderungen zwischen altem und neuem Datenstand für die News (Autos, Motor-Swaps, Playlist, Wheelspins in der Car Mastery).
// Reine Vergleichsfunktionen ohne Netz und Dateien. Jede liefert eine Meldung oder null (nichts geändert).

const carLabel = (c) => `${c.year ?? ''} ${c.make} ${c.model}`.trim();
const both = (a, b) => a != null && b != null;

// Autos: neu, geändert (Klasse/PI, Preis laut Wiki), nicht mehr auf forza.net
export function diffCars(oldCars, cars) {
  if (!oldCars) return null; // erster Lauf: alles wäre „neu“
  const oldById = new Map(oldCars.map((c) => [c.id, c]));
  const ids = new Set(cars.map((c) => c.id));
  const added = cars.filter((c) => !oldById.has(c.id)).map((c) => c.id);
  const gone = oldCars.filter((c) => !ids.has(c.id)).map((c) => ({ id: c.id, t: carLabel(c) }));
  const changed = [];
  for (const c of cars) {
    const o = oldById.get(c.id);
    if (!o) continue;
    const f = [];
    // Klasse und PI zusammen, nur wenn beide Stände bekannt sind (eine neu gefundene Angabe ist keine Änderung)
    if (both(o.pi, c.pi) && (o.pi !== c.pi || o.cls !== c.cls)) f.push(['pi', `${o.cls ?? ''} ${o.pi}`.trim(), `${c.cls ?? ''} ${c.pi}`.trim()]);
    if (both(o.value, c.value) && o.value !== c.value) f.push(['value', o.value, c.value]);
    if (f.length) changed.push({ id: c.id, t: carLabel(c), f });
  }
  if (!added.length && !gone.length && !changed.length) return null;
  return { kind: 'cars', added, gone, changed };
}

// Motoren: neue Swap-Möglichkeiten je Auto, neue Motoren, geänderte Werte (hp, Nm, Preis), entfernte Swaps/Motoren.
// Die Motor-ID besteht aus Name + hp. Ändert sich nur die hp-Zahl, ist das kein neuer Motor: alte und neue ID
// werden über den Namen verbunden, wenn das eindeutig geht.
export function diffEngines(oldEng, eng, carsById) {
  if (!oldEng || !Array.isArray(oldEng.engines)) return null;
  const base = (id) => id.replace(/-\d+$/, '');
  const oldE = new Map(oldEng.engines.map((e) => [e.id, e]));
  const newE = new Map(eng.engines.map((e) => [e.id, e]));
  const map = new Map(); // alte ID → neue ID
  for (const id of oldE.keys()) if (newE.has(id)) map.set(id, id);
  const freshNew = [...newE.keys()].filter((id) => !oldE.has(id));
  for (const id of oldE.keys()) {
    if (map.has(id)) continue;
    const hits = freshNew.filter((n) => base(n) === base(id));
    const rivals = [...oldE.keys()].filter((o) => !map.has(o) && base(o) === base(id));
    if (hits.length === 1 && rivals.length === 1) map.set(id, hits[0]);
  }
  const mapped = new Set(map.values());
  const pair = (e) => [e.id, e.name];
  const newEng = eng.engines.filter((e) => !mapped.has(e.id)).map((e) => [e.id, e.name, e.hp]);
  const goneEng = oldEng.engines.filter((e) => !map.has(e.id)).map(pair);
  const changed = [];
  for (const [o, n] of map) {
    const a = oldE.get(o), b = newE.get(n);
    const f = [];
    for (const k of ['hp', 'nm', 'price']) if (both(a[k], b[k]) && a[k] !== b[k]) f.push([k, a[k], b[k]]);
    if (f.length) changed.push({ id: b.id, name: b.name, f });
  }
  const label = (carId, fallback) => (carsById.get(carId) ? carLabel(carsById.get(carId)) : fallback || carId);
  const swaps = [], goneSwaps = [];
  const carIds = new Set([...Object.keys(eng.cars), ...Object.keys(oldEng.cars || {})]);
  for (const carId of carIds) {
    const now = new Set(eng.cars[carId]?.swaps || []);
    const before = new Set((oldEng.cars?.[carId]?.swaps || []).map((id) => map.get(id) || id));
    const add = [...now].filter((id) => !before.has(id) && newE.has(id)).map((id) => pair(newE.get(id)));
    const del = [...before].filter((id) => !now.has(id)).map((id) => (newE.has(id) ? pair(newE.get(id)) : [id, oldE.get(id)?.name || id]));
    if (add.length) swaps.push({ car: carId, t: label(carId), eng: add });
    if (del.length) goneSwaps.push({ car: carId, t: label(carId), eng: del });
  }
  // nach Marke und Modell sortieren (die Jahreszahl steht vorn im Namen)
  const byT = (a, b) => a.t.replace(/^\d+\s+/, '').localeCompare(b.t.replace(/^\d+\s+/, ''), 'de', { numeric: true });
  swaps.sort(byT);
  goneSwaps.sort(byT);
  if (!swaps.length && !newEng.length && !changed.length && !goneSwaps.length && !goneEng.length) return null;
  return { kind: 'engines', swaps, newEng, changed, goneSwaps, goneEng };
}

// Playlist: neue Series, neue Seasons und neue/entfallene Aufgaben in bekannten Seasons.
// Dass forza.net alte Series aus der Liste nimmt, ist keine Meldung wert.
export function diffPlaylist(oldSeries, series) {
  if (!oldSeries) return null;
  const newSeries = [], newSeasons = [], tasks = [];
  for (const [k, s] of Object.entries(series)) {
    const o = oldSeries[k];
    if (!o) { newSeries.push({ n: s.n, name: s.name || null }); continue; }
    for (const [sk, season] of Object.entries(s.seasons || {})) {
      const os = o.seasons?.[sk];
      const nowTasks = season.tasks || [];
      if (!os || !(os.tasks || []).length) { if (nowTasks.length) newSeasons.push({ n: s.n, s: sk, count: nowTasks.length }); continue; }
      const id = (t) => `${t.key}|${t.name}`;
      const before = new Set(os.tasks.map(id));
      const now = new Set(nowTasks.map(id));
      const add = nowTasks.filter((t) => !before.has(id(t))).map((t) => t.name || t.key);
      const del = os.tasks.filter((t) => !now.has(id(t))).map((t) => t.name || t.key);
      if (add.length || del.length) tasks.push({ n: s.n, s: sk, add, del });
    }
  }
  if (!newSeries.length && !newSeasons.length && !tasks.length) return null;
  return { kind: 'playlist', series: newSeries, seasons: newSeasons, tasks };
}

// Car Mastery: Autos, deren Wheelspin-Angabe neu ist, sich geändert hat oder weggefallen ist.
// „Jetzt unbekannt“ ist keine Änderung (die Quelle führt das Auto dann nur nicht mehr).
export function diffMastery(old, spins, unknown, carsById) {
  if (!old || !old.spins) return null;
  const unk = new Set(unknown);
  const cars = [];
  for (const id of new Set([...Object.keys(spins), ...Object.keys(old.spins)])) {
    const a = old.spins[id] || '', b = spins[id] || '';
    if (a === b || (unk.has(id) && !b) || !carsById.has(id)) continue;
    cars.push({ id, t: carLabel(carsById.get(id)), a, b });
  }
  return cars.length ? { kind: 'mastery', cars } : null;
}
