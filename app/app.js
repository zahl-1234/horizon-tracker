/* Horizon Tracker – Programmlogik
   Daten: daten/autos.js (window.HT_DATA), erzeugt von tools/update.mjs
   Deine Sammlung: localStorage dieses Browsers, Schlüssel "horizonTracker.v1" */
(() => {
  'use strict';

  // ------------------------------------------------------------ Grundlagen

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
  const fold = (s) =>
    String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const slugify = (s) => fold(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const nf = new Intl.NumberFormat('de-DE');
  const pctOf = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  const fmtPct = (p) => nf.format(p) + ' %';

  const DATA = window.HT_DATA;
  // Online (GitHub Pages) aktualisiert ein Job die Daten automatisch; lokal macht das „Liste aktualisieren.cmd“.
  const ONLINE = /^https?:$/.test(location.protocol);
  if (!DATA || !Array.isArray(DATA.cars) || !DATA.cars.length) {
    document.body.innerHTML =
      '<div class="fatal"><h1>Autoliste fehlt</h1><p>Die Datei <code>daten/autos.js</code> wurde nicht gefunden oder ist leer.</p>' +
      '<p>Starte im Ordner „Horizon Tracker“ per Doppelklick <b>Liste aktualisieren.cmd</b> und lade diese Seite danach neu (F5).</p></div>';
    return;
  }

  const ICONS = {
    check: '<path d="M20 6 9 17l-5-5"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    ext: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    sort: '<path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="m21 8-4-4-4 4"/><path d="M17 4v16"/>',
    note: '<path d="M16 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8Z"/><path d="M15 3v4a2 2 0 0 0 2 2h4"/>',
    spin: '<circle cx="12" cy="12" r="10"/><path d="M12 12h10a10 10 0 0 1-2.93 7.07ZM12 12v10a10 10 0 0 1-7.07-2.93ZM12 12H2a10 10 0 0 1 2.93-7.07ZM12 12V2a10 10 0 0 1 7.07 2.93Z" fill="currentColor" stroke="none"/>',
    superspin: '<circle cx="12" cy="12" r="10"/><path d="m12 5.2 2.1 4.3 4.7.7-3.4 3.3.8 4.7-4.2-2.2-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="currentColor" stroke="none"/>',
  };
  const icon = (name) =>
    `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

  const COMPARE_MAX = 5; // so viele Autos passen in den Vergleich
  const CLASS_ORDER = ['R', 'S2', 'S1', 'A', 'B', 'C', 'D'];
  const RARITY_ORDER = ['Legendary', 'Forza Edition', 'Epic', 'Rare', 'Common', 'Treasure Car', 'Barn Find'];
  const TAG_ORDER = [
    'Autoshow', 'Wheelspin', 'Wheelspin Exclusive', 'Hard to Find', 'Aftermarket', 'Collection Journal',
    'Wristband', 'Barn Find', 'Treasure Car', 'Car Mastery', 'Car Pass', 'Welcome Pack', 'DLC-Pakete', 'Promo',
  ];
  // Welcher Erwerbsweg auf der Karte zuerst steht: der speziellste.
  const TAG_PRIORITY = [
    'Wheelspin Exclusive', 'Hard to Find', 'Barn Find', 'Treasure Car', 'Car Mastery', 'Car Pass', 'Welcome Pack',
    'DLC-Pakete', 'Promo', 'Wristband', 'Collection Journal', 'Aftermarket', 'Wheelspin', 'Autoshow',
  ];

  const CARS = DATA.cars;
  const BY_ID = new Map();
  CARS.forEach((c, i) => {
    c._i = i;
    c._decade = c.year ? Math.floor(c.year / 10) * 10 + 's' : '—';
    c._s = fold(`${c.make} ${c.model} ${c.year} ${c.type || ''} ${c.country || ''}`);
    c._tagsSorted = TAG_PRIORITY.filter((t) => c.tags.includes(t));
    BY_ID.set(c.id, c);
  });
  const TOTAL = CARS.length;

  // Standard-Reihenfolge wie auf fh6collection.com: Marke A–Z, innerhalb der Marke
  // neuestes Baujahr zuerst, bei gleichem Jahr höherer PI zuerst.
  CARS.slice()
    .sort(
      (a, b) =>
        a.make.localeCompare(b.make, 'de', { sensitivity: 'base' }) ||
        (b.year ?? 0) - (a.year ?? 0) ||
        (b.pi ?? 0) - (a.pi ?? 0) ||
        a._i - b._i,
    )
    .forEach((c, rank) => { c._d = rank; });

  // ------------------------------------------------------------ Speicher

  const STORE_KEY = 'horizonTracker.v1';
  const defaultFilters = () => ({
    q: '', sort: 'default', min: null, max: null,
    status: 'all', photo: 'all', tune: 'all', mastery: 'all',
    classes: [], rarities: [], makes: [], types: [], countries: [], decades: [], tags: [],
  });

  function loadStore() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch { s = null; }
    s = s && typeof s === 'object' ? s : {};
    return {
      cars: s.cars && typeof s.cars === 'object' ? s.cars : {},
      settings: { showPrices: true, discount: false, ...(s.settings || {}) },
      compare: Array.isArray(s.compare) ? s.compare.filter((id) => BY_ID.has(id)).slice(0, COMPARE_MAX) : [],
      filters: { ...defaultFilters(), ...(s.filters || {}) },
      ui: { dashMode: 'all', brandHideDone: false, brandShowAll: false, collTab: 'owned', collView: 'list', collSort: 'name', collDir: 'asc', tuneTab: 'reifen', tuneMode: 'problem', tuneDrive: 'rwd', tunePhase: 'bremsen', tuneProblem: null, ...(s.ui || {}) },
      season: s.season && typeof s.season === 'object' ? s.season : {}, // Häkchen im Season-Bereich
      news: s.news && typeof s.news === 'object' ? s.news : null, // gelesene News
      engNotes: s.engNotes && typeof s.engNotes === 'object' && !Array.isArray(s.engNotes) ? s.engNotes : {}, // eigene Notizen je Motor
      lastBackup: s.lastBackup || null,
    };
  }
  const store = loadStore();
  if (store.ui.collSort === 'acquired') store.ui.collSort = 'name'; // Sortierung nach Erwerbsdatum gibt es nicht mehr
  let filters = store.filters;

  let saveWarned = false;
  function save() {
    store.filters = filters;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch {
      if (!saveWarned) { toast('Speichern im Browser fehlgeschlagen. Bitte ein Backup exportieren.'); saveWarned = true; }
    }
  }

  const st = (id) => store.cars[id] || {};
  const isOwned = (id) => !!st(id).owned;
  const isTuned = (id) => !!(st(id).owned && st(id).tuned);

  function setCar(id, patch) {
    const next = { ...st(id), ...patch };
    for (const k of Object.keys(next)) if (next[k] === false || next[k] === '' || next[k] == null) delete next[k];
    if (Object.keys(next).length) store.cars[id] = next; else delete store.cars[id];
    save();
    onCarChanged(id);
  }

  function toggleOwned(id) {
    const s = st(id);
    if (s.owned) {
      setCar(id, { owned: false });
    } else if (s.wish) {
      setCar(id, { owned: true, wish: false });
      toast('Im Besitz – von der Wunschliste genommen');
    } else {
      setCar(id, { owned: true });
    }
  }

  // ------------------------------------------------------------ Formatierung

  function effPrice(c) {
    if (c.value == null) return null;
    return store.settings.discount && c.tags.includes('Autoshow') ? Math.round(c.value * 0.95) : c.value;
  }
  function shortCR(v) {
    if (v == null) return '–';
    const trim = (n, d) => String(Number(n.toFixed(d)));
    if (v >= 1e6) return trim(v / 1e6, 2) + 'M';
    if (v >= 1e3) return trim(v / 1e3, 1) + 'K';
    return String(v);
  }
  const fullCR = (v) => (v == null ? 'unbekannt' : nf.format(v) + ' CR');
  const rarityHtml = (r) => (r ? `<span class="rar rar-${slugify(r)}">${esc(r)}</span>` : '<span class="rar">–</span>');
  const classBadge = (c, big = false) =>
    c.cls ? `<span class="cls cls-${esc(c.cls)}${big ? ' big' : ''}" title="Klasse ${esc(c.cls)}, PI ${esc(c.pi)}"><b>${esc(c.cls)}</b><i>${esc(c.pi ?? '')}</i></span>` : '';
  const carTitle = (c) => `${c.make} ${c.model}`;
  const imgHtml = (c, cls = 'car-img') =>
    c.img
      ? `<img class="${cls}" src="${esc(c.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">`
      : `<span class="noimg">${icon('car')}<span>Kein Bild</span></span>`;
  const seriesText = (c) => (c.series == null ? 'unbekannt' : c.series === 0 ? 'Release' : `Series ${c.series}`);
  // Grunddaten (Wiki-Infobox, Serienzustand) und FH6-Messwerte – für Detailfenster und Vergleich.
  // best: 'max'/'min' = welcher Wert im Vergleich grün markiert wird; ohne best keine Markierung.
  const fmtN = (n, d = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
  const DRIVE_NAME = { fwd: 'Frontantrieb', rwd: 'Heckantrieb', awd: 'Allrad' };
  const SPEC_ROWS = [
    { l: 'Leistung', v: (c) => c.specs?.hp, f: (n) => fmtN(n) + ' hp', best: 'max' },
    { l: 'Dreh\u00ADmoment', v: (c) => c.specs?.nm, f: (n) => fmtN(n) + ' Nm', best: 'max' },
    // auf die angezeigte Stelle gerundet, damit gleich aussehende Werte auch gleich gewertet werden
    { l: 'Leistungs\u00ADgewicht', v: (c) => (c.weight && c.specs?.hp ? Math.round((c.weight / c.specs.hp) * 10) / 10 : null), f: (n) => fmtN(n, 1) + ' kg/hp', best: 'min' },
    { l: 'Motor', t: (c) => [c.specs?.engine, c.specs?.disp ? fmtN(c.specs.disp, 1) + ' l' : null, c.specs?.asp].filter(Boolean).join(' · ') },
    { l: 'Gewicht', v: (c) => c.weight, f: (n) => fmtN(n) + ' kg', best: 'min' },
    { l: 'Gewichts\u00ADverteilung', v: (c) => c.front, f: (n) => fmtN(n) + ' % vorne' },
    { l: 'Antrieb', t: (c) => [DRIVE_NAME[c.drive], c.specs?.pos].filter(Boolean).join(' · ') },
    { l: 'Getriebe', v: (c) => c.specs?.gears, f: (n) => fmtN(n) + ' Gänge' },
  ];
  const FH6_ROWS = [
    { l: 'Höchst\u00ADgeschwindigkeit', k: 'vmax', f: (n) => fmtN(n, 1) + ' km/h', best: 'max' },
    { l: '0–97 km/h (0–60 mph)', k: 'a60', f: (n) => fmtN(n, 2) + ' s', best: 'min' },
    { l: '0–161 km/h (0–100 mph)', k: 'a100', f: (n) => fmtN(n, 2) + ' s', best: 'min' },
    { l: 'Bremsweg 97–0 km/h', k: 'b60', f: (n) => fmtN(n, 1) + ' m', best: 'min' },
    { l: 'Bremsweg 161–0 km/h', k: 'b100', f: (n) => fmtN(n, 1) + ' m', best: 'min' },
    { l: 'Querbeschl. bei 97 km/h', k: 'g60', f: (n) => fmtN(n, 2) + ' g', best: 'max' },
    { l: 'Querbeschl. bei 193 km/h', k: 'g120', f: (n) => fmtN(n, 2) + ' g', best: 'max' },
  ].map((r) => ({ ...r, v: (c) => c.fh6?.[r.k] }));
  // Text einer Zeile; „f“ steht im Wiki für „nicht geschafft“
  const specText = (r, c) => {
    if (r.t) return r.t(c) || '–';
    const n = r.v(c);
    return n === 'f' ? 'nicht geschafft' : typeof n === 'number' ? r.f(n) : '–';
  };
  const wikiLink = (c) => (c.wiki ? `https://forza.fandom.com/wiki/${encodeURIComponent(c.wiki.replace(/ /g, '_'))}` : null);

  // Bilder, die nicht laden: einmal neu versuchen, danach Platzhalter anzeigen.
  document.addEventListener(
    'error',
    (e) => {
      const t = e.target;
      if (t instanceof HTMLImageElement && !t.dataset.retried && t.getAttribute('src')) {
        t.dataset.retried = '1';
        const src = t.getAttribute('src');
        setTimeout(() => { t.src = src + (src.includes('?') ? '&' : '?') + 'retry=1'; }, 1500);
        return;
      }
      if (t instanceof HTMLImageElement && t.parentElement) {
        t.parentElement.classList.add('broken');
        if (!t.parentElement.querySelector('.noimg')) t.insertAdjacentHTML('afterend', `<span class="noimg">${icon('car')}<span>Bild nicht geladen</span></span>`);
      }
    },
    true,
  );

  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  // ------------------------------------------------------------ Filtern & Sortieren

  function parsePrice(text) {
    const t = String(text || '').trim().toLowerCase().replace(/\s|cr/g, '');
    if (!t) return null;
    const m = t.match(/^([\d.,]+)(k|m|tsd|mio)?$/);
    if (!m) return NaN;
    let n;
    if (m[2]) {
      n = parseFloat(m[1].replace(',', '.'));
      n *= m[2] === 'k' || m[2] === 'tsd' ? 1e3 : 1e6;
    } else {
      n = parseFloat(m[1].replace(/[.,]/g, ''));
    }
    return isFinite(n) ? Math.round(n) : NaN;
  }

  // Wheelspins in der Car Mastery (daten/mastery.js): 'w' = Wheelspin, 's' = Super Wheelspin, 'ws' = beides, '' = keiner
  const MASTERY = window.HT_MASTERY && window.HT_MASTERY.spins ? window.HT_MASTERY : null;
  const MASTERY_UNKNOWN = new Set(MASTERY ? MASTERY.unknown || [] : []);
  const carSpin = (id) => (MASTERY && MASTERY.spins[id]) || '';
  const spinText = (v) => [v.includes('w') ? 'Wheelspin' : '', v.includes('s') ? 'Super Wheelspin' : ''].filter(Boolean).join(' + ');
  const spinMarks = (id) => {
    const v = carSpin(id);
    return `${v.includes('s') ? `<span class="m-sspin" role="img" aria-label="Super Wheelspin in der Car Mastery" title="Super Wheelspin in der Car Mastery">${icon('superspin')}</span>` : ''}${v.includes('w') ? `<span class="m-spin" role="img" aria-label="Wheelspin in der Car Mastery" title="Wheelspin in der Car Mastery">${icon('spin')}</span>` : ''}`;
  };

  // Komma trennt mehrere Suchen („Supra, Skyline“ = beide zeigen); innerhalb einer Suche muss jedes Wort passen
  const searchTerms = (q) => fold(q).split(',').map((p) => p.split(/\s+/).filter(Boolean)).filter((p) => p.length);

  function matches(c, f = filters) {
    if (f.q) {
      const searches = searchTerms(f.q);
      if (searches.length && !searches.some((words) => words.every((w) => c._s.includes(w)))) return false;
    }
    const s = st(c.id);
    if (f.status === 'owned' && !s.owned) return false;
    if (f.status === 'missing' && s.owned) return false;
    if (f.status === 'wish' && !s.wish) return false;
    if (f.photo === 'yes' && !s.photo) return false;
    if (f.photo === 'no' && s.photo) return false;
    if (f.tune === 'stock' && !(s.owned && !s.tuned)) return false;
    if (f.tune === 'tuned' && !(s.owned && s.tuned)) return false;
    if (MASTERY && f.mastery !== 'all') {
      const sp = carSpin(c.id);
      if (f.mastery === 'any' ? !sp : !sp.includes(f.mastery)) return false;
    }
    if (f.classes.length && !f.classes.includes(c.cls)) return false;
    if (f.rarities.length && !f.rarities.includes(c.rarity)) return false;
    if (f.makes.length && !f.makes.includes(c.make)) return false;
    if (f.types.length && !f.types.includes(c.type)) return false;
    if (f.countries.length && !f.countries.includes(c.country)) return false;
    if (f.decades.length && !f.decades.includes(c._decade)) return false;
    if (f.tags.length && !f.tags.some((t) => c.tags.includes(t))) return false;
    if (f.min != null || f.max != null) {
      const p = effPrice(c);
      if (p == null) return false;
      if (f.min != null && p < f.min) return false;
      if (f.max != null && p > f.max) return false;
    }
    return true;
  }

  function sortList(list, sort) {
    const byIndex = (a, b) => a._d - b._d;
    const arr = list.slice();
    if (sort === 'priceAsc' || sort === 'priceDesc') {
      const dir = sort === 'priceAsc' ? 1 : -1;
      arr.sort((a, b) => {
        const pa = effPrice(a), pb = effPrice(b);
        if (pa == null && pb == null) return byIndex(a, b);
        if (pa == null) return 1;
        if (pb == null) return -1;
        return (pa - pb) * dir || byIndex(a, b);
      });
    } else if (sort === 'newest') {
      arr.sort((a, b) => (b.series ?? -1) - (a.series ?? -1) || String(b.added).localeCompare(String(a.added)) || byIndex(a, b));
    } else {
      arr.sort(byIndex);
    }
    return arr;
  }

  const SINGLE_FILTERS = ['status', 'photo', 'tune', ...(MASTERY ? ['mastery'] : [])];
  const LIST_FILTERS = ['classes', 'rarities', 'makes', 'types', 'countries', 'decades', 'tags'];
  function activeFilterCount() {
    let n = 0;
    if (filters.q) n++;
    if (filters.min != null || filters.max != null) n++;
    for (const k of SINGLE_FILTERS) if (filters[k] !== 'all') n++;
    for (const k of LIST_FILTERS) n += filters[k].length;
    return n;
  }

  // ------------------------------------------------------------ Seitenleiste (Filter)

  function countBy(fn) {
    const m = new Map();
    for (const c of CARS) for (const v of [].concat(fn(c))) if (v != null && v !== '') m.set(v, (m.get(v) || 0) + 1);
    return m;
  }
  const COUNTS = {
    classes: countBy((c) => c.cls),
    rarities: countBy((c) => c.rarity),
    makes: countBy((c) => c.make),
    types: countBy((c) => c.type),
    countries: countBy((c) => c.country),
    decades: countBy((c) => c._decade),
    tags: countBy((c) => c.tags),
  };
  const sortedKeys = (m, cmp) => [...m.keys()].sort(cmp || ((a, b) => String(a).localeCompare(String(b), 'de')));
  const OPTIONS = {
    classes: CLASS_ORDER.filter((k) => COUNTS.classes.has(k)),
    rarities: RARITY_ORDER.filter((k) => COUNTS.rarities.has(k)),
    tags: TAG_ORDER.filter((k) => COUNTS.tags.has(k)),
    decades: sortedKeys(COUNTS.decades, (a, b) => parseInt(b) - parseInt(a)),
    countries: sortedKeys(COUNTS.countries),
    types: sortedKeys(COUNTS.types),
    makes: sortedKeys(COUNTS.makes),
  };
  const LABELS = {
    classes: 'Klasse', rarities: 'Seltenheit', makes: 'Marke', types: 'Typ', countries: 'Land', decades: 'Jahrzehnt', tags: 'Erwerb',
  };
  const SINGLE = {
    sort: { label: 'Sortierung', opts: [['default', 'Standard'], ['priceAsc', 'Preis ↑'], ['priceDesc', 'Preis ↓'], ['newest', 'Neueste']] },
    status: { label: 'Status', opts: [['all', 'Alle'], ['owned', 'Im Besitz'], ['missing', 'Fehlend'], ['wish', 'Wunschliste']] },
    photo: { label: 'Fotografiert', opts: [['all', 'Alle'], ['yes', 'Fotografiert'], ['no', 'Nicht fotografiert']] },
    tune: { label: 'Tuning', opts: [['all', 'Alle'], ['stock', 'Serie'], ['tuned', 'Getunt']] },
    mastery: { label: 'Car Mastery', opts: [['all', 'Alle'], ['any', 'Mit Wheelspin'], ['w', 'Wheelspin'], ['s', 'Super Wheelspin']], hint: 'Autos, die einen Wheelspin geben, wenn du ihn in ihrer Car Mastery freischaltest. „Mit Wheelspin“ zeigt beide Arten.' },
  };
  const PRICE_PRESETS = [
    ['Unter 50K', null, 49999], ['50K–250K', 50000, 250000], ['250K–1M', 250000, 1000000], ['Über 1M', 1000001, null],
  ];

  function singleGroup(key) {
    const g = SINGLE[key];
    return `<div class="fgroup"><h3>${g.label}</h3><div class="chips">${g.opts
      .map(([v, l]) => `<button type="button" class="chip" data-single="${key}" data-v="${v}" aria-pressed="${filters[key] === v}">${l}</button>`)
      .join('')}</div>${g.hint ? `<p class="hint fhint">${esc(g.hint)}</p>` : ''}</div>`;
  }

  function chipGroup(key, labelFn) {
    const on = filters[key].length;
    return `<div class="fgroup"><h3>${LABELS[key]}${on ? `<button type="button" class="link-btn" data-clear="${key}">zurücksetzen</button>` : ''}</h3><div class="chips">${OPTIONS[key]
      .map(
        (v) =>
          `<button type="button" class="chip${key === 'classes' ? ' cls-chip' : ''}" data-multi="${key}" data-v="${esc(v)}" aria-pressed="${filters[key].includes(v)}" title="${COUNTS[key].get(v)} Autos">${labelFn ? labelFn(v) : esc(v)}</button>`,
      )
      .join('')}</div></div>`;
  }

  function listGroup(key, withSearch) {
    const on = filters[key].length;
    return `<div class="fgroup" data-list="${key}"><h3>${LABELS[key]}${on ? ` <button type="button" class="link-btn" data-clear="${key}">zurücksetzen (${on})</button>` : ''}</h3>${
      withSearch ? `<input type="search" class="list-search" data-listsearch="${key}" placeholder="${LABELS[key]} suchen …">` : ''
    }<div class="checklist">${OPTIONS[key]
      .map((v) => {
        const checked = filters[key].includes(v);
        return `<label class="${checked ? 'checked' : ''}" data-name="${esc(fold(v))}"><input type="checkbox" data-multi="${key}" data-v="${esc(v)}" ${checked ? 'checked' : ''}><span>${esc(v)}</span><span class="cnt">${COUNTS[key].get(v)}</span></label>`;
      })
      .join('')}</div></div>`;
  }

  function renderSidebar() {
    const sb = $('#sidebar');
    const keepScroll = sb.scrollTop;
    const searchVals = Object.fromEntries($$('[data-listsearch]', sb).map((i) => [i.dataset.listsearch, i.value]));
    // Der Filter wird komplett neu aufgebaut: Scrollposition der Listen (Marke, Typ, Land) und Fokus merken
    const listScroll = Object.fromEntries($$('[data-list]', sb).map((g) => [g.dataset.list, $('.checklist', g).scrollTop]));
    const active = document.activeElement;
    const focusSel = active && sb.contains(active)
      ? Object.entries(active.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${CSS.escape(v)}"]`).join('')
      : '';
    const n = activeFilterCount();
    sb.innerHTML = `
      <div class="side-head"><h2>Filter</h2><button type="button" class="link-btn" data-act="reset-filters" ${n ? '' : 'disabled'}>Alle zurücksetzen</button></div>
      <div class="fgroup"><h3>Anzeige</h3>
        <label class="switch"><span>Preise anzeigen</span><input type="checkbox" role="switch" data-setting="showPrices" ${store.settings.showPrices ? 'checked' : ''}></label>
        <label class="switch"><span>Autoshow −5 %<small>Rabatt auf Autoshow-Preise</small></span><input type="checkbox" role="switch" data-setting="discount" ${store.settings.discount ? 'checked' : ''}></label>
      </div>
      ${singleGroup('sort')}
      <div class="fgroup"><h3>Preis${filters.min != null || filters.max != null ? '<button type="button" class="link-btn" data-clear="price">zurücksetzen</button>' : ''}</h3>
        <div class="price-inputs">
          <input type="text" inputmode="decimal" data-price="min" placeholder="Min" value="${filters.min != null ? shortCR(filters.min) : ''}" aria-label="Mindestpreis">
          <span>–</span>
          <input type="text" inputmode="decimal" data-price="max" placeholder="Max" value="${filters.max != null ? shortCR(filters.max) : ''}" aria-label="Höchstpreis">
        </div>
        <p class="hint">z. B. 45k, 1,5m oder 250000</p>
        <div class="chips">${PRICE_PRESETS.map(
          ([l, a, b]) => `<button type="button" class="chip" data-preset="${a ?? ''}|${b ?? ''}" aria-pressed="${filters.min === a && filters.max === b}">${l}</button>`,
        ).join('')}</div>
      </div>
      ${singleGroup('status')}
      ${singleGroup('photo')}
      ${singleGroup('tune')}
      ${MASTERY ? singleGroup('mastery') : ''}
      ${chipGroup('classes', (v) => `<span class="cls-letter cls-${v}">${v}</span>`)}
      ${chipGroup('rarities', (v) => rarityHtml(v))}
      ${chipGroup('tags')}
      ${chipGroup('decades')}
      ${listGroup('makes', true)}
      ${listGroup('types', true)}
      ${listGroup('countries', false)}`;
    for (const [k, v] of Object.entries(searchVals)) {
      const inp = $(`[data-listsearch="${k}"]`, sb);
      if (inp && v) { inp.value = v; filterChecklist(k, v); }
    }
    for (const [k, top] of Object.entries(listScroll)) {
      const list = $(`[data-list="${k}"] .checklist`, sb);
      if (list) list.scrollTop = top;
    }
    const again = focusSel ? $(focusSel, sb) : null;
    if (again) again.focus({ preventScroll: true });
    sb.scrollTop = keepScroll;
  }

  function filterChecklist(key, q) {
    const f = fold(q.trim());
    $$(`[data-list="${key}"] .checklist label`).forEach((l) => { l.hidden = !!f && !l.dataset.name.includes(f); });
  }

  function setFilters(patch) {
    Object.assign(filters, patch);
    save();
    renderSidebar();
    renderGarage();
  }

  function toggleMulti(key, v) {
    const arr = filters[key];
    setFilters({ [key]: arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v] });
  }

  function resetFilters() {
    const sort = filters.sort;
    filters = { ...defaultFilters(), sort };
    $('#search').value = '';
    save();
    renderSidebar();
    renderGarage();
  }

  function initSidebarEvents() {
    const sb = $('#sidebar');
    sb.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.single) setFilters({ [b.dataset.single]: b.dataset.v });
      else if (b.dataset.multi) toggleMulti(b.dataset.multi, b.dataset.v);
      else if (b.dataset.clear === 'price') setFilters({ min: null, max: null });
      else if (b.dataset.clear) setFilters({ [b.dataset.clear]: [] });
      else if (b.dataset.preset != null) {
        const [a, z] = b.dataset.preset.split('|').map((x) => (x === '' ? null : Number(x)));
        const same = filters.min === a && filters.max === z;
        setFilters(same ? { min: null, max: null } : { min: a, max: z });
      }
    });
    sb.addEventListener('change', (e) => {
      const t = e.target;
      if (t.dataset.setting) {
        store.settings[t.dataset.setting] = t.checked;
        save();
        refreshAllCards();
        renderGarage();
        if (!$('#view-sammlung').hidden) renderSammlung();
      } else if (t.dataset.multi) {
        toggleMulti(t.dataset.multi, t.dataset.v);
      } else if (t.dataset.price) {
        const v = parsePrice(t.value);
        if (Number.isNaN(v)) { toast('Preis nicht erkannt – z. B. 45k, 1,5m oder 250000'); t.value = ''; return; }
        setFilters({ [t.dataset.price]: v });
      }
    });
    sb.addEventListener('input', (e) => {
      if (e.target.dataset.listsearch) filterChecklist(e.target.dataset.listsearch, e.target.value);
    });
    $('#filterToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
  }

  // ------------------------------------------------------------ Garage (Karten)

  const cardCache = new Map();

  function cardInner(c) {
    const s = st(c.id);
    const p = effPrice(c);
    const tags = c._tagsSorted;
    return `
      <button type="button" class="card-open" data-act="open" aria-label="Details: ${esc(carTitle(c))} ${esc(c.year)}">
        <span class="media">
          ${imgHtml(c)}
          <span class="marks">${spinMarks(c.id)}${s.photo ? `<span class="m-photo" title="Fotografiert">${icon('camera')}</span>` : ''}${s.owned && s.tuned ? `<span class="m-tune" title="Getunt">${icon('wrench')}</span>` : ''}</span>
          <span class="owned-mark" title="Im Besitz">${icon('check')}</span>
          ${classBadge(c)}
          ${store.settings.showPrices && p != null ? `<span class="price">${shortCR(p)} CR</span>` : ''}
        </span>
        <span class="card-body">
          <span class="make">${esc(c.make)}</span>
          <span class="model" title="${esc(c.model)}">${esc(c.model)}</span>
          <span class="meta">${esc(c.year)} · ${rarityHtml(c.rarity)}</span>
          <span class="tags">${tags.length ? `<span class="tag">${esc(tags[0])}</span>` : ''}${tags.length > 1 ? `<span class="tag more" title="${esc(tags.slice(1).join(', '))}">+${tags.length - 1}</span>` : ''}</span>
        </span>
      </button>
      <div class="card-actions">
        <button type="button" class="btn-own${s.owned ? ' on' : ''}" data-act="own" aria-pressed="${!!s.owned}">${icon('check')}${s.owned ? 'Im Besitz' : 'Besitz'}</button>
        <button type="button" class="icon-btn wish${s.wish ? ' on' : ''}" data-act="wish" aria-pressed="${!!s.wish}" title="${s.wish ? 'Von der Wunschliste nehmen' : 'Auf die Wunschliste'}">${icon('heart')}</button>
        <button type="button" class="icon-btn cmp${store.compare.includes(c.id) ? ' on' : ''}" data-act="compare" aria-pressed="${store.compare.includes(c.id)}" title="Vergleichen">${icon('scale')}</button>
      </div>`;
  }

  function cardEl(c) {
    let el = cardCache.get(c.id);
    if (!el) {
      el = document.createElement('article');
      el.className = 'card';
      el.dataset.id = c.id;
      el.innerHTML = cardInner(c);
      el.classList.toggle('owned', isOwned(c.id));
      cardCache.set(c.id, el);
    }
    return el;
  }

  function refreshCard(id) {
    const el = cardCache.get(id);
    const c = BY_ID.get(id);
    if (!el || !c) return;
    el.innerHTML = cardInner(c);
    el.classList.toggle('owned', isOwned(id));
  }
  const refreshAllCards = () => cardCache.forEach((_, id) => refreshCard(id));

  function renderActiveFilters() {
    const chips = [];
    const add = (label, patch) => chips.push({ label, patch });
    if (filters.q) add(`Suche: „${filters.q}“`, { q: '' });
    for (const k of SINGLE_FILTERS) {
      if (filters[k] !== 'all') add((k === 'mastery' ? 'Car Mastery: ' : '') + SINGLE[k].opts.find(([v]) => v === filters[k])[1], { [k]: 'all' });
    }
    if (filters.min != null || filters.max != null) {
      add(`Preis: ${filters.min != null ? shortCR(filters.min) : '0'} – ${filters.max != null ? shortCR(filters.max) : '∞'}`, { min: null, max: null });
    }
    for (const k of LIST_FILTERS) for (const v of filters[k]) add(`${LABELS[k]}: ${v}`, { [k]: filters[k].filter((x) => x !== v) });
    const box = $('#activeFilters');
    box.innerHTML = chips
      .map((ch, i) => `<span class="af-chip">${esc(ch.label)}<button type="button" data-af="${i}" aria-label="Filter entfernen">${icon('x')}</button></span>`)
      .join('');
    box.onclick = (e) => {
      const b = e.target.closest('[data-af]');
      if (!b) return;
      const ch = chips[Number(b.dataset.af)];
      if ('q' in ch.patch) $('#search').value = '';
      setFilters(ch.patch);
    };
  }

  function renderGarage() {
    const list = sortList(CARS.filter((c) => matches(c)), filters.sort);
    $('#grid').replaceChildren(...list.map(cardEl));
    $('#shownCount').textContent = list.length;
    $('#totalCount').textContent = TOTAL;
    $('#garageEmpty').hidden = list.length > 0;
    renderActiveFilters();
  }

  function initGarageEvents() {
    $('#grid').addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      const card = e.target.closest('.card');
      if (!b || !card) return;
      const id = card.dataset.id;
      if (b.dataset.act === 'open') openDetail(id);
      else if (b.dataset.act === 'own') toggleOwned(id);
      else if (b.dataset.act === 'wish') setCar(id, { wish: !st(id).wish });
      else if (b.dataset.act === 'compare') toggleCompare(id);
    });
    let t;
    const search = $('#search');
    search.value = filters.q || '';
    search.addEventListener('input', () => {
      clearTimeout(t);
      t = setTimeout(() => { filters.q = search.value.trim(); save(); renderGarage(); }, 120);
    });
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-act="reset-filters"]')) resetFilters();
    });
  }

  // ------------------------------------------------------------ Änderungen verteilen

  let pending = null;
  function onCarChanged(id) {
    refreshCard(id);
    renderTopProgress();
    if (detailId === id) renderDetailMine();
    // Abhängige Ansichten gesammelt neu zeichnen
    clearTimeout(pending);
    pending = setTimeout(() => {
      if (['status', 'photo', 'tune'].some((k) => filters[k] !== 'all') && !$('#view-garage').hidden) renderGarage();
      if (!$('#view-dashboard').hidden) renderDashboard();
      if (!$('#view-sammlung').hidden) renderSammlung();
      if (!$('#view-season').hidden) renderSeason();
    }, 60);
  }

  function ownedCount() {
    let n = 0;
    for (const c of CARS) if (isOwned(c.id)) n++;
    return n;
  }

  function renderTopProgress() {
    const n = ownedCount();
    $('#topCount').textContent = `${n} / ${TOTAL} · ${fmtPct(pctOf(n, TOTAL))}`;
    $('#topBar').style.width = pctOf(n, TOTAL) + '%';
  }

  // ------------------------------------------------------------ Detailfenster

  let detailId = null;
  const detailDlg = $('#detailDlg');

  function openDetail(id) {
    const c = BY_ID.get(id);
    if (!c) return;
    detailId = id;
    const p = effPrice(c);
    const link = wikiLink(c);
    detailDlg.innerHTML = `
      <button type="button" class="dlg-close" data-close aria-label="Schließen">${icon('x')}</button>
      <div class="detail-media media">${imgHtml(c)}</div>
      <div class="dlg-inner">
        <div class="eyebrow">${esc(c.make)} · ${esc(c.year)}</div>
        <h2>${esc(c.model)}</h2>
        <div class="detail-chips">
          ${classBadge(c, true)}
          <span class="pill">${rarityHtml(c.rarity)}</span>
          <span class="pill num" title="${store.settings.discount && p !== c.value ? 'mit Autoshow-Rabatt' : ''}">${p != null ? fullCR(p) : 'Preis unbekannt'}</span>
          ${c.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>
        <div class="info-grid">
          <div><span>Typ</span><b>${esc(c.type || '–')}</b></div>
          <div><span>Land</span><b>${esc(c.country || '–')}</b></div>
          <div><span>Im Spiel seit</span><b>${esc(seriesText(c))}</b></div>
          <div><span>Laut forza.net</span><b>${esc([c.fzCollection, c.addon].filter(Boolean).join(' · ') || '–')}</b></div>
          ${MASTERY ? `<div class="wide"><span>Wheelspin in der Car Mastery (<a class="ext" href="${esc(MASTERY.source)}" target="_blank" rel="noopener noreferrer">Mastery Explorer</a>)</span><b class="spin-line">${carSpin(id) ? `${spinMarks(id)}${esc(spinText(carSpin(id)))}` : MASTERY_UNKNOWN.has(id) ? 'Keine Angabe in der Quelle' : 'Keiner'}</b></div>` : ''}
          <div class="wide"><span>So bekommst du es (Wiki)</span><b>${esc(c.how || 'Keine Angabe im Wiki')}</b></div>
        </div>
        <h3>Grunddaten</h3>
        ${
          c.specs
            ? `<div class="info-grid spec-grid">${SPEC_ROWS.map((r) => `<div><span>${r.l}</span><b>${esc(specText(r, c))}</b></div>`).join('')}</div>
               <p class="hint">Serienzustand laut Forza-Wiki – allgemeine Fahrzeugdaten, nicht speziell aus FH6.</p>`
            : '<p class="hint">Für dieses Auto gibt es im Wiki keine Grunddaten.</p>'
        }
        <h3>FH6-Messwerte</h3>
        ${
          c.fh6
            ? `<div class="info-grid spec-grid">${FH6_ROWS.map((r) => `<div><span>${r.l}</span><b>${esc(specText(r, c))}</b></div>`).join('')}</div>
               <p class="hint">Im Spiel gemessen, Serienzustand (laut Forza-Wiki).</p>`
            : '<p class="hint">Für dieses Auto hat das Wiki noch keine FH6-Messwerte.</p>'
        }
        <h3>Deine Sammlung</h3>
        <div id="detailMine"></div>
        <div class="dlg-foot">
          <button type="button" class="btn ghost" data-detail="compare">${icon('scale')}<span>${store.compare.includes(id) ? 'Aus Vergleich nehmen' : 'Vergleichen'}</span></button>
          ${TUNE && TUNE.calc ? `<button type="button" class="btn ghost" data-detail="tune">${icon('wrench')}<span>Tuning-Rechner</span></button>` : ''}
          ${engSwapCount(id) ? `<button type="button" class="btn ghost" data-detail="engines">${icon('wrench')}<span>Mögliche Motoren (${engSwapCount(id)})</span></button>` : ''}
          <span class="spacer"></span>
          ${link ? `<a class="ext" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Im Forza-Wiki ansehen ${icon('ext')}</a>` : ''}
        </div>
      </div>`;
    renderDetailMine();
    if (!detailDlg.open) detailDlg.showModal();
    detailDlg.scrollTop = 0;
  }

  function renderDetailMine() {
    const box = $('#detailMine');
    if (!box || !detailId) return;
    const id = detailId;
    const s = st(id);
    const focused = document.activeElement && box.contains(document.activeElement) ? document.activeElement.id : null;
    box.innerHTML = `
      <div class="mine">
        <button type="button" class="toggle t-own${s.owned ? ' on' : ''}" data-mine="owned" aria-pressed="${!!s.owned}">${icon('check')}${s.owned ? 'Im Besitz' : 'Besitz'}</button>
        <button type="button" class="toggle t-wish${s.wish ? ' on' : ''}" data-mine="wish" aria-pressed="${!!s.wish}">${icon('heart')}Wunschliste</button>
        <button type="button" class="toggle t-photo${s.photo ? ' on' : ''}" data-mine="photo" aria-pressed="${!!s.photo}">${icon('camera')}Fotografiert</button>
        <button type="button" class="toggle t-tune${s.owned && s.tuned ? ' on' : ''}" data-mine="tuned" aria-pressed="${!!(s.owned && s.tuned)}" ${s.owned ? '' : 'disabled title="Erst als Besitz markieren"'}>${icon('wrench')}Getunt</button>
      </div>
      <div class="mine-fields">
        <div class="field">
          <label for="notes">Notizen</label>
          <textarea id="notes" rows="2" placeholder="z. B. Tuning, Lackierung, wo gesehen …">${esc(s.notes || '')}</textarea>
        </div>
      </div>`;
    if (focused) { const el = document.getElementById(focused); if (el) el.focus(); }
  }

  function initDetailEvents() {
    let noteTimer;
    detailDlg.addEventListener('click', (e) => {
      if (e.target === detailDlg) { detailDlg.close(); return; } // Klick auf den Hintergrund
      const b = e.target.closest('button');
      if (!b || !detailId) return;
      const id = detailId;
      if (b.hasAttribute('data-close')) detailDlg.close();
      else if (b.dataset.mine === 'owned') toggleOwned(id);
      else if (b.dataset.mine === 'wish') setCar(id, { wish: !st(id).wish });
      else if (b.dataset.mine === 'photo') setCar(id, { photo: !st(id).photo });
      else if (b.dataset.mine === 'tuned') setCar(id, { tuned: !st(id).tuned });
      else if (b.dataset.detail === 'tune') openTuningCalc(id);
      else if (b.dataset.detail === 'engines') openEngines(id);
      else if (b.dataset.detail === 'compare') {
        toggleCompare(id);
        b.querySelector('span').textContent = store.compare.includes(id) ? 'Aus Vergleich nehmen' : 'Vergleichen';
      }
    });
    detailDlg.addEventListener('input', (e) => {
      if (e.target.id !== 'notes' || !detailId) return;
      const id = detailId;
      const val = e.target.value;
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => {
        // Notizen speichern, ohne das Textfeld neu zu zeichnen
        const next = { ...st(id), notes: val.trim() ? val : '' };
        if (!next.notes) delete next.notes;
        if (Object.keys(next).length) store.cars[id] = next; else delete store.cars[id];
        save();
        if (!$('#view-sammlung').hidden) renderSammlung();
      }, 350);
    });
    detailDlg.addEventListener('close', () => { detailId = null; });
  }

  // ------------------------------------------------------------ Vergleich

  function toggleCompare(id) {
    const i = store.compare.indexOf(id);
    if (i >= 0) store.compare.splice(i, 1);
    else if (store.compare.length >= COMPARE_MAX) { toast(`Maximal ${COMPARE_MAX} Autos – entferne erst eines aus dem Vergleich.`); return; }
    else store.compare.push(id);
    save();
    refreshCard(id);
    renderTray();
  }

  function renderTray() {
    const tray = $('#compareTray');
    const ids = store.compare;
    tray.hidden = ids.length === 0;
    if (!ids.length) return;
    const slots = Array.from({ length: COMPARE_MAX }, (_, i) => {
      const c = BY_ID.get(ids[i]);
      if (!c) return `<div class="tray-slot">${i + 1}</div>`;
      return `<div class="tray-slot filled" title="${esc(carTitle(c))}">${c.img ? `<img src="${esc(c.img)}" alt="" referrerpolicy="no-referrer">` : ''}<span>${esc(c.model)}</span><button type="button" data-tray-remove="${esc(c.id)}" aria-label="Entfernen">${icon('x')}</button></div>`;
    });
    tray.innerHTML = `${slots.join('')}<span class="tray-info">${ids.length} / ${COMPARE_MAX}</span>
      <button type="button" class="btn ghost small" data-tray="clear">Leeren</button>
      <button type="button" class="btn primary" data-tray="open" ${ids.length < 2 ? 'disabled title="Mindestens 2 Autos auswählen"' : ''}>${icon('scale')}Vergleichen</button>`;
  }

  function openCompare() {
    const cars = store.compare.map((id) => BY_ID.get(id)).filter(Boolean);
    if (cars.length < 2) return;
    // Medaillen je Zeile: 0 = Gold, 1 = Silber, 2 = Bronze, -1 = keine.
    // Gleiche Werte teilen sich eine Medaille, der nächste Wert rückt auf. Der schlechteste Wert
    // bekommt nie eine (2 Autos: nur Gold, 3 Autos: Gold + Silber, ab 4 Autos: alle drei).
    const medalRanks = (vals, dir) => {
      const nums = vals.map((v) => (typeof v === 'number' ? v : null));
      const levels = [...new Set(nums.filter((v) => v != null))].sort((a, b) => (dir === 'min' ? a - b : b - a));
      const tiers = Math.min(3, levels.length - 1);
      return nums.map((v) => { const i = v == null ? -1 : levels.indexOf(v); return i >= 0 && i < tiers ? i : -1; });
    };
    const MEDAL_NAME = ['Gold', 'Silber', 'Bronze'];
    const medalCell = (rank, content, cls = '') =>
      rank < 0
        ? `<td class="${cls}">${content}</td>`
        : `<td class="${cls} medal-${rank + 1}" title="${MEDAL_NAME[rank]}"><span class="medal" aria-hidden="true">${rank + 1}</span>${content}<span class="sr-only"> (${MEDAL_NAME[rank]})</span></td>`;
    const row = (label, cells) => `<tr><th>${label}</th>${cells.join('')}</tr>`;
    // Grunddaten und FH6-Messwerte mit Medaillen, wo es ein „besser“ gibt
    const specRow = (r) => {
      const ranks = r.best ? medalRanks(cars.map((c) => r.v(c)), r.best) : cars.map(() => -1);
      return row(r.l, cars.map((c, i) => medalCell(ranks[i], esc(specText(r, c)), 'num')));
    };
    const sec = (title) => `<tr class="cmp-sec"><th colspan="${cars.length + 1}"><span>${title}</span></th></tr>`;
    const statRows = [sec('Grunddaten (Serie, Forza-Wiki)'), ...SPEC_ROWS.map(specRow), sec('FH6-Messwerte (Serie, im Spiel gemessen)'), ...FH6_ROWS.map(specRow)];
    const prices = cars.map(effPrice);
    const dlg = $('#compareDlg');
    dlg.style.width = `min(${360 + cars.length * 176}px, 96vw)`;
    dlg.innerHTML = `
      <button type="button" class="dlg-close" data-close aria-label="Schließen">${icon('x')}</button>
      <div class="dlg-inner">
        <h2 style="margin-bottom:4px">Vergleich</h2>
        <p class="cmp-legend"><span class="medal m1">1</span>Gold <span class="medal m2">2</span>Silber <span class="medal m3">3</span>Bronze – bei gleichem Wert dieselbe Medaille, der schlechteste Wert bekommt keine.</p>
        <div class="cmp-scroll">
        <table class="cmp-table" style="min-width:${150 + cars.length * 140}px">
          <tr><th></th>${cars.map((c) => `<td><div class="cmp-img media">${imgHtml(c)}</div></td>`).join('')}</tr>
          ${row('Auto', cars.map((c) => `<td class="cmp-name"><b>${esc(c.model)}</b><span>${esc(c.make)} · ${esc(c.year)}</span></td>`))}
          ${row('Klasse / PI', cars.map((c) => `<td>${classBadge(c)}</td>`))}
          ${row('Preis', cars.map((c, i) => `<td class="num">${fullCR(prices[i])}</td>`))}
          ${row('Seltenheit', cars.map((c) => `<td>${rarityHtml(c.rarity)}</td>`))}
          ${row('Typ', cars.map((c) => `<td>${esc(c.type || '–')}</td>`))}
          ${row('Land', cars.map((c) => `<td>${esc(c.country || '–')}</td>`))}
          ${row('Erwerb', cars.map((c) => `<td>${esc(c.how || '–')}</td>`))}
          ${statRows.join('')}
          ${row('Status', cars.map((c) => `<td>${isOwned(c.id) ? '<b style="color:var(--accent)">Im Besitz</b>' : st(c.id).wish ? 'Wunschliste' : 'Fehlt'}</td>`))}
        </table>
        </div>
      </div>`;
    dlg.showModal();
  }

  function initCompareEvents() {
    $('#compareTray').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.trayRemove) toggleCompare(b.dataset.trayRemove);
      else if (b.dataset.tray === 'clear') {
        const ids = store.compare.slice();
        store.compare = [];
        save();
        ids.forEach(refreshCard);
        renderTray();
      } else if (b.dataset.tray === 'open') openCompare();
    });
    $('#compareDlg').addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('[data-close]')) e.currentTarget.close();
    });
  }

  // ------------------------------------------------------------ Dashboard

  function groupStats(getter, keys) {
    const tot = new Map(), own = new Map();
    for (const c of CARS) {
      for (const v of [].concat(getter(c))) {
        if (v == null || v === '') continue;
        tot.set(v, (tot.get(v) || 0) + 1);
        if (isOwned(c.id)) own.set(v, (own.get(v) || 0) + 1);
      }
    }
    return (keys || [...tot.keys()]).filter((k) => tot.has(k)).map((k) => ({ key: k, total: tot.get(k), owned: own.get(k) || 0 }));
  }

  function drows(fkey, rows, labelFn) {
    return `<div class="drows">${rows
      .map((r) => {
        const p = pctOf(r.owned, r.total);
        return `<button type="button" class="drow${r.owned === r.total ? ' done' : ''}" data-f="${fkey}" data-v="${esc(r.key)}" title="${esc(r.key)}: ${r.owned} von ${r.total} (${fmtPct(p)})">
          <span class="lbl">${labelFn ? labelFn(r.key) : esc(r.key)}</span>
          <span class="bar"><i style="width:${p}%"></i></span>
          <span class="n">${r.owned} / ${r.total}</span></button>`;
      })
      .join('')}</div>`;
  }

  function renderDashboard() {
    const owned = ownedCount();
    const p = pctOf(owned, TOTAL);
    let wish = 0, photo = 0, tuned = 0;
    for (const c of CARS) {
      const s = st(c.id);
      if (s.wish) wish++;
      if (s.photo) photo++;
      if (s.owned && s.tuned) tuned++;
    }
    const ui = store.ui;
    let brands = groupStats((c) => c.make).sort((a, b) => b.total - a.total || a.key.localeCompare(b.key, 'de'));
    if (ui.brandHideDone) brands = brands.filter((b) => b.owned < b.total);
    const brandCount = brands.length;
    if (!ui.brandShowAll) brands = brands.slice(0, 16);

    $('#view-dashboard').innerHTML = `
      <div class="page-head"><div><h1>Dashboard</h1><p>Dein Fortschritt über alle ${TOTAL} Autos.</p></div></div>
      <div class="panel hero">
        <div>
          <div class="hero-pct">${nf.format(p)}<small>%</small></div>
          <div class="hero-label">gesammelt · ${owned} von ${TOTAL} Autos</div>
          <span class="bar big"><i style="width:${p}%"></i></span>
        </div>
        <div class="hero-stats">
          <button type="button" data-goto="status:missing"><b>${TOTAL - owned}</b><span>fehlen noch</span></button>
          <button type="button" data-goto="status:wish"><b>${wish}</b><span>${icon('heart')}auf der Wunschliste</span></button>
          <button type="button" data-goto="photo:yes"><b>${photo}</b><span>${icon('camera')}fotografiert</span></button>
          <button type="button" data-goto="tune:tuned"><b>${tuned}</b><span>${icon('wrench')}getunt</span></button>
        </div>
      </div>
      <div class="dash-mode">Ein Klick auf eine Zeile öffnet die Garage mit
        <span class="seg"><button type="button" data-dashmode="all" aria-pressed="${ui.dashMode === 'all'}">allen Autos</button><button type="button" data-dashmode="missing" aria-pressed="${ui.dashMode === 'missing'}">nur fehlenden</button></span>
      </div>
      <div class="dash-grid">
        <div class="panel"><h2>Klassen</h2>${drows('classes', groupStats((c) => c.cls, CLASS_ORDER), (k) => `<span class="cls-letter cls-${k}">${k}</span>`)}</div>
        <div class="panel"><h2>Seltenheit</h2>${drows('rarities', groupStats((c) => c.rarity, RARITY_ORDER), rarityHtml)}</div>
        <div class="panel"><h2>Erwerb</h2>${drows('tags', groupStats((c) => c.tags, TAG_ORDER))}</div>
        <div class="panel"><h2>Jahrzehnt</h2>${drows('decades', groupStats((c) => c._decade, OPTIONS.decades))}</div>
        <div class="panel"><h2>Land</h2>${drows('countries', groupStats((c) => c.country).sort((a, b) => b.total - a.total))}</div>
        <div class="panel"><h2>Typ <small>${OPTIONS.types.length} Typen</small></h2><div class="scrolly">${drows('types', groupStats((c) => c.type).sort((a, b) => b.total - a.total))}</div></div>
        <div class="panel span-all">
          <h2>Marken
            <span class="panel-tools">
              <label><input type="checkbox" data-ui="brandHideDone" ${ui.brandHideDone ? 'checked' : ''}>Komplette ausblenden</label>
              ${brandCount > 16 ? `<button type="button" class="link-btn" data-ui-toggle="brandShowAll">${ui.brandShowAll ? 'Weniger anzeigen' : `Alle ${brandCount} anzeigen`}</button>` : ''}
            </span>
          </h2>
          ${brands.length ? `<div class="brand-cols">${drows('makes', brands).replace(/^<div class="drows">|<\/div>$/g, '')}</div>` : '<p class="hint">Alle Marken komplett – stark!</p>'}
        </div>
      </div>`;
  }

  function initDashboardEvents() {
    const v = $('#view-dashboard');
    v.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.dashmode) { store.ui.dashMode = b.dataset.dashmode; save(); renderDashboard(); }
      else if (b.dataset.uiToggle) { store.ui[b.dataset.uiToggle] = !store.ui[b.dataset.uiToggle]; save(); renderDashboard(); }
      else if (b.dataset.f) {
        filters = { ...defaultFilters(), sort: filters.sort, [b.dataset.f]: [b.dataset.v], status: store.ui.dashMode === 'missing' ? 'missing' : 'all' };
        goGarage();
      } else if (b.dataset.goto) {
        const [k, val] = b.dataset.goto.split(':');
        filters = { ...defaultFilters(), sort: filters.sort, [k]: val };
        goGarage();
      }
    });
    v.addEventListener('change', (e) => {
      if (e.target.dataset.ui) { store.ui[e.target.dataset.ui] = e.target.checked; save(); renderDashboard(); }
    });
  }

  function goGarage() {
    $('#search').value = filters.q || '';
    save();
    renderSidebar();
    renderGarage();
    if (location.hash !== '#garage') location.hash = '#garage';
    window.scrollTo(0, 0);
  }

  // ------------------------------------------------------------ Sammlung

  let collQuery = '';

  function renderSammlung() {
    const ui = store.ui;
    const ownedIds = CARS.filter((c) => isOwned(c.id));
    const wishIds = CARS.filter((c) => st(c.id).wish);
    let list = ui.collTab === 'wish' ? wishIds : ownedIds;
    if (collQuery) {
      const terms = fold(collQuery).split(/\s+/).filter(Boolean);
      list = list.filter((c) => terms.every((t) => c._s.includes(t)));
    }
    const dir = ui.collDir === 'desc' ? -1 : 1;
    const cmp = {
      name: (a, b) => carTitle(a).localeCompare(carTitle(b), 'de') || a.year - b.year,
      pi: (a, b) => (a.pi ?? 0) - (b.pi ?? 0),
      price: (a, b) => (effPrice(a) ?? -1) - (effPrice(b) ?? -1),
      year: (a, b) => a.year - b.year,
    }[ui.collSort] || ((a, b) => a._i - b._i);
    list = list.slice().sort((a, b) => cmp(a, b) * dir || a._i - b._i);

    const row = (c) => {
      const s = st(c.id);
      const p = effPrice(c);
      return `<div class="crow" data-id="${esc(c.id)}" role="button" tabindex="0" aria-label="Details: ${esc(carTitle(c))}">
        <span class="thumb">${imgHtml(c)}</span>
        <div style="min-width:0"><div class="t">${esc(carTitle(c))}</div><div class="s">${esc(c.year)} · ${rarityHtml(c.rarity)} · ${esc(c.type || '–')}</div>${s.notes ? `<div class="note">${esc(s.notes)}</div>` : ''}</div>
        <div>${classBadge(c)}</div>
        <div class="c-price">${store.settings.showPrices ? (p != null ? shortCR(p) + ' CR' : '–') : ''}</div>
        <div class="c-icons">${s.photo ? `<span class="on-photo" title="Fotografiert">${icon('camera')}</span>` : ''}${s.owned && s.tuned ? `<span class="on-tune" title="Getunt">${icon('wrench')}</span>` : ''}${ui.collTab === 'owned' && s.wish ? `<span class="on-wish" title="Wunschliste">${icon('heart')}</span>` : ''}</div>
      </div>`;
    };

    let body;
    if (!list.length) {
      body = `<div class="empty">${
        collQuery
          ? 'Kein Auto passt zu deiner Suche.'
          : ui.collTab === 'wish'
            ? 'Deine Wunschliste ist leer. Markiere Autos in der Garage mit dem Herz.'
            : 'Noch keine Autos im Besitz. Markiere sie in der Garage mit „Besitz“.'
      }</div>`;
    } else if (ui.collView === 'make') {
      const groups = new Map();
      for (const c of list) { if (!groups.has(c.make)) groups.set(c.make, []); groups.get(c.make).push(c); }
      const makes = [...groups.keys()].sort((a, b) => a.localeCompare(b, 'de'));
      body = makes
        .map((m) => {
          const total = COUNTS.makes.get(m);
          const own = CARS.filter((c) => c.make === m && isOwned(c.id)).length;
          return `<div class="cgroup"><h2>${esc(m)} <small>${own} von ${total} im Besitz</small><span class="bar small"><i style="width:${pctOf(own, total)}%"></i></span></h2><div class="crows">${groups.get(m).map(row).join('')}</div></div>`;
        })
        .join('');
    } else {
      body = `<div class="crows">${list.map(row).join('')}</div>`;
    }

    const v = $('#view-sammlung');
    const hadFocus = document.activeElement && document.activeElement.id === 'collSearch';
    const caret = hadFocus ? document.activeElement.selectionStart : null;
    v.innerHTML = `
      <div class="page-head">
        <div><h1>Sammlung</h1><p>${ownedIds.length} im Besitz · ${wishIds.length} auf der Wunschliste</p></div>
        <div class="coll-tools">
          <span class="seg"><button type="button" data-coll-tab="owned" aria-pressed="${ui.collTab === 'owned'}">Im Besitz (${ownedIds.length})</button><button type="button" data-coll-tab="wish" aria-pressed="${ui.collTab === 'wish'}">Wunschliste (${wishIds.length})</button></span>
          <input type="search" id="collSearch" placeholder="Name oder Marke suchen …" value="${esc(collQuery)}">
          <span class="seg"><button type="button" data-coll-view="list" aria-pressed="${ui.collView === 'list'}">Liste</button><button type="button" data-coll-view="make" aria-pressed="${ui.collView === 'make'}">Nach Marke</button></span>
          <select id="collSort" aria-label="Sortierung">
            ${[['name', 'Name'], ['year', 'Baujahr'], ['pi', 'Klasse / PI'], ['price', 'Preis']]
              .map(([k, l]) => `<option value="${k}" ${ui.collSort === k ? 'selected' : ''}>${l}</option>`)
              .join('')}
          </select>
          <button type="button" class="icon-btn" data-coll-dir title="${ui.collDir === 'asc' ? 'Aufsteigend' : 'Absteigend'}" aria-label="Reihenfolge umkehren">${icon('sort')}</button>
        </div>
      </div>
      ${body}`;
    if (hadFocus) { const inp = $('#collSearch'); inp.focus(); inp.setSelectionRange(caret, caret); }
  }

  function initSammlungEvents() {
    const v = $('#view-sammlung');
    v.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        if (b.dataset.collTab) {
          store.ui.collTab = b.dataset.collTab;
        } else if (b.dataset.collView) store.ui.collView = b.dataset.collView;
        else if (b.hasAttribute('data-coll-dir')) store.ui.collDir = store.ui.collDir === 'asc' ? 'desc' : 'asc';
        else return;
        save();
        renderSammlung();
        return;
      }
      const r = e.target.closest('.crow');
      if (r) openDetail(r.dataset.id);
    });
    v.addEventListener('keydown', (e) => {
      const r = e.target.closest('.crow');
      if (r && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openDetail(r.dataset.id); }
    });
    v.addEventListener('change', (e) => {
      if (e.target.id === 'collSort') { store.ui.collSort = e.target.value; save(); renderSammlung(); }
    });
    let t;
    v.addEventListener('input', (e) => {
      if (e.target.id !== 'collSearch') return;
      clearTimeout(t);
      t = setTimeout(() => { collQuery = e.target.value.trim(); renderSammlung(); }, 150);
    });
  }

  // ------------------------------------------------------------ Season (Festival Playlist, live aus dem Wiki)
  // Auswertung in app/season-parse.js (window.HT_SEASON_PARSE). Die Seite lädt die Wiki-Seiten direkt
  // (die Wiki-API erlaubt das mit origin=*), merkt sie sich 30 Minuten und zeigt sie bei Fehlern weiter an.

  const SP = window.HT_SEASON_PARSE || null;
  const WIKI_API = 'https://forza.fandom.com/api.php';
  const WIKI_CACHE_KEY = 'horizonTracker.wikiCache.v1';
  const WIKI_TTL = 30 * 60 * 1000;
  // Bezugspunkt: Series 8 begann am 3. Dezember 2026; eine Series dauert vier Wochen.
  const SERIES_ANCHOR = { n: 8, start: Date.UTC(2026, 11, 3, 14, 30) };
  const WEEK = 7 * 864e5;

  let seasonData = null; // { fetched, pages: {titel: wikitext} }
  let seasonLoading = false;
  let seasonError = null;
  let seasonTab = null; // gewählte Jahreszeit (Schlüssel), null = aktuelle
  let seasonTimer = null;

  function loadWikiCache() {
    try { const c = JSON.parse(localStorage.getItem(WIKI_CACHE_KEY) || 'null'); return c && c.pages ? c : null; } catch { return null; }
  }
  function saveWikiCache(c) {
    try { localStorage.setItem(WIKI_CACHE_KEY, JSON.stringify(c)); } catch { /* Speicher voll: dann eben ohne Cache */ }
  }

  const seriesTitle = (n) => `Forza Horizon 6/Series ${n}`;
  const seasonTitle = (n, s) => `${seriesTitle(n)}/${s.wiki}`;

  async function fetchWikiPages(titles) {
    const u = new URL(WIKI_API);
    Object.entries({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: titles.join('|'), format: 'json', formatversion: '2', origin: '*' })
      .forEach(([k, v]) => u.searchParams.set(k, v));
    const res = await fetch(u, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Wiki antwortet mit ${res.status}`);
    const j = await res.json();
    const pages = {};
    for (const p of j.query?.pages || []) pages[p.title] = p.revisions?.[0]?.slots?.main?.content || null;
    return pages;
  }

  // Aktuelle Series schätzen und mit ihren Nachbarn in einer Abfrage holen
  async function refreshSeason(force = false) {
    if (!SP || seasonLoading) return;
    if (!force && seasonData && Date.now() - seasonData.fetched < WIKI_TTL) return;
    seasonLoading = true;
    seasonError = null;
    if (!$('#view-season').hidden) renderSeason();
    try {
      let est = SERIES_ANCHOR.n + Math.floor((Date.now() - SERIES_ANCHOR.start) / (4 * WEEK));
      let pages = null;
      for (let attempt = 0; attempt < 3; attempt++) {
        const ns = [est - 1, est, est + 1, est + 2].filter((n) => n > 0);
        const titles = ns.flatMap((n) => [seriesTitle(n), ...(n === est - 1 || n === est || n === est + 1 ? SP.SEASONS.map((s) => seasonTitle(n, s)) : [])]);
        pages = await fetchWikiPages(titles);
        const cur = pickSeries(pages);
        if (cur) break;
        // Schätzung daneben: Fenster verschieben
        const firstStart = SP.parseSeries(pages[seriesTitle(est)] || '').start;
        est += firstStart && firstStart > Date.now() ? -3 : 3;
      }
      seasonData = { fetched: Date.now(), pages };
      saveWikiCache(seasonData);
    } catch (err) {
      seasonError = err.message || String(err);
    } finally {
      seasonLoading = false;
      if (!$('#view-season').hidden) renderSeason();
      renderNewsBadge();
    }
  }

  // Aus den geladenen Seiten die laufende Series finden (Start ≤ jetzt < Ende)
  function pickSeries(pages) {
    const now = Date.now();
    const list = Object.entries(pages)
      .map(([title, txt]) => {
        const m = title.match(/^Forza Horizon 6\/Series (\d+)$/);
        return m && txt ? { n: Number(m[1]), ...SP.parseSeries(txt) } : null;
      })
      .filter((s) => s && s.start && s.end)
      .sort((a, b) => a.n - b.n);
    const cur = list.find((s) => s.start <= now && now < s.end);
    if (!cur) return null;
    return { cur, next: list.find((s) => s.n === cur.n + 1) || null };
  }

  // Wiki-Seite → Auto(s) der Garage; bei gleichnamigen Seiten entscheidet das Baujahr
  let wikiIndex = null;
  function carForWiki(target, year) {
    if (!wikiIndex) {
      wikiIndex = new Map();
      for (const c of CARS) if (c.wiki) {
        const k = c.wiki.toLowerCase().replace(/_/g, ' ');
        if (!wikiIndex.has(k)) wikiIndex.set(k, []);
        wikiIndex.get(k).push(c);
      }
    }
    const list = wikiIndex.get(String(target || '').toLowerCase().replace(/_/g, ' ').trim());
    if (!list) return null;
    return (year && list.find((c) => c.year === year)) || list.find((c) => !/forza edition/i.test(c.model)) || list[0];
  }

  const seasonCtx = {
    esc,
    classBadge: (k) => `<span class="cls cls-${esc(k)}"><b>${esc(k)}</b></span>`,
    carHtml: (target, year, text) => {
      const c = carForWiki(target, year);
      if (!c) return esc(text);
      const own = isOwned(c.id);
      return `<button type="button" class="se-car${own ? ' own' : ''}" data-se-car="${esc(c.id)}" title="${own ? 'Im Besitz – Details öffnen' : 'Noch nicht im Besitz – Details öffnen'}">${own ? icon('check') : ''}${esc(text)}</button>`;
    },
  };

  const SEASON_GROUP_NAMES = {
    'Daily Challenges': 'Tages-Challenges',
    'Additional Challenges': 'Weitere Challenges',
    'Seasonal Events': 'Saison-Events',
    'Monthly Events': 'Monatliche Events',
    'Test Drive': 'Testfahrten (ohne Punkte)',
  };
  const groupTitle = (g) => {
    const t = g.h3 || g.h2 || 'Aufgaben';
    const weekly = t.match(/^Weekly Challenge:\s*"?(.*?)"?$/i);
    if (weekly) return `Wochen-Challenge „${weekly[1]}“`;
    return SEASON_GROUP_NAMES[t] || t;
  };
  const EW_HEADINGS = {
    'Added Cars': 'Neue Autos', 'Treasure Car': 'Schatz-Auto', 'Festival Playlist': 'Festival-Playlist-Belohnungen', 'Car Pass': 'Car Pass',
    'Limited-Time Aftermarket Takeover': 'Aftermarket (befristet)', 'Horizon Play Changes': 'Horizon Play', 'Additional Levels': 'Zusätzliche Stufen',
    'New Spec Racing Cars': 'Neue Spec-Racing-Autos', 'New Race Route': 'Neue Rennstrecke', 'New Engine Swaps': 'Neue Motortausche',
    'Limited Time Collectible': 'Befristetes Sammelobjekt', 'New Event Lab Props': 'Neue EventLab-Objekte', 'New Clothing': 'Neue Kleidung',
    'New Car Horns': 'Neue Hupen', 'New Badges': 'Neue Abzeichen',
  };

  const fmtWhen = (ms) => new Date(ms).toLocaleString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' Uhr';
  const fmtDay = (ms) => new Date(ms).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  function fmtLeft(ms) {
    if (ms <= 0) return 'jetzt';
    const m = Math.floor(ms / 60000);
    const d = Math.floor(m / 1440);
    const h = Math.floor((m % 1440) / 60);
    const min = m % 60;
    if (d > 0) return `${d} ${d === 1 ? 'Tag' : 'Tagen'} ${h} Std.`;
    if (h > 0) return `${h} Std. ${min} Min.`;
    return `${min} Min.`;
  }

  // Fortschritt: store.season[„8:summer“] = { Aufgabenschlüssel: true }
  const seasonDone = (n, key) => store.season[`${n}:${key}`] || {};
  function seasonPoints(n, key, tasks) {
    const done = seasonDone(n, key);
    return tasks.reduce((a, t) => a + (done[t.key] && t.pts ? t.pts : 0), 0);
  }

  // Offizielle Playlist von forza.net (daten/playlist.js, vom Update-Skript erzeugt)
  const PLAYLIST = window.HT_PLAYLIST && window.HT_PLAYLIST.series ? window.HT_PLAYLIST : null;
  let seasonModelCache = null; // zuletzt gezeichnete Series (für die Häkchen)

  // Auto-Verweis aus der forza.net-Liste (carId vom Update-Skript zugeordnet)
  function carButton(id, text) {
    const c = id ? BY_ID.get(id) : null;
    if (!c) return esc(text);
    const own = isOwned(c.id);
    return `<button type="button" class="se-car${own ? ' own' : ''}" data-se-car="${esc(c.id)}" title="${own ? 'Im Besitz – Details öffnen' : 'Noch nicht im Besitz – Details öffnen'}">${own ? icon('check') : ''}${esc(text)}</button>`;
  }
  function fzRewardHtml(r) {
    if (!r) return '';
    if (r.kind === 'car') return `<span class="se-reward">${carButton(r.carId, r.text)}<span class="se-tag">Auto</span></span>`;
    return `<span class="se-reward">${esc(r.text)}${r.tag ? `<span class="se-tag">${esc(r.tag)}</span>` : ''}</span>`;
  }

  // Einheitliches Modell der laufenden Series aus Wiki (Termine, Infos) und forza.net (Aufgaben)
  function seasonModel() {
    if (!seasonData) seasonData = loadWikiCache();
    const picked = seasonData ? pickSeries(seasonData.pages) : null;
    const now = Date.now();
    let n;
    let cur = null;
    if (picked) { n = picked.cur.n; cur = picked.cur; }
    else {
      // Ohne Wiki: Series aus dem Vierwochenrhythmus schätzen, Daten aus der Playlist
      n = SERIES_ANCHOR.n + Math.floor((now - SERIES_ANCHOR.start) / (4 * WEEK));
      if (!PLAYLIST?.series[n]) return null;
    }
    const pl = PLAYLIST?.series[n] || null;
    const start = cur?.start ?? SERIES_ANCHOR.start + (n - SERIES_ANCHOR.n) * 4 * WEEK;
    const end = cur?.end ?? start + 4 * WEEK;
    const seasons = SP.SEASONS.map((s, i) => {
      const meta = cur?.seasons.find((x) => x.key === s.key) || {};
      const sStart = meta.start ?? start + i * WEEK;
      const sEnd = meta.end ?? sStart + WEEK;
      const ps = pl?.seasons[s.key];
      if (ps) {
        const tasks = [...ps.tasks, ...pl.monthly];
        const derived = tasks.reduce((a, t) => a + (t.pts || 0), 0);
        return { ...s, start: sStart, end: sEnd, source: 'forza', tasks, rewards: ps.rewards, total: meta.total ?? derived, derived };
      }
      const txt = seasonData?.pages[seasonTitle(n, s)];
      const parsed = txt ? SP.parseSeason(txt) : null;
      if (parsed) {
        const tasks = parsed.groups.flatMap((g) => g.tasks.map((t) => ({ ...t, pts: t.points, wikiGroup: groupTitle(g) })));
        return { ...s, start: sStart, end: sEnd, source: 'wiki', tasks, rewards: parsed.rewards, total: parsed.total ?? meta.total ?? null, derived: null };
      }
      return { ...s, start: sStart, end: sEnd, source: null, tasks: [], rewards: [], total: meta.total ?? null, derived: null };
    });
    const nextWiki = picked?.next || null;
    const nextPl = PLAYLIST?.series[n + 1];
    return {
      n,
      name: cur?.name || pl?.name || '',
      start,
      end,
      complete: cur?.complete ?? (pl ? seasons.reduce((a, s) => a + (s.derived || 0), 0) : null),
      seriesRewards: pl ? pl.rewards.map((r) => ({ points: r.points, fz: r.reward })) : (cur?.rewards || []).map((r) => ({ points: r.points, wiki: r.reward })),
      evolving: cur?.evolving || '',
      seasons,
      next: nextWiki ? { n: nextWiki.n, name: nextWiki.name, start: nextWiki.start } : nextPl ? { n: n + 1, name: nextPl.name, start: end } : null,
      fromWiki: !!picked,
    };
  }

  function milestonesHtml(rewards, pts) {
    if (!rewards.length) return '';
    return `<div class="se-miles">${rewards
      .map((r) => {
        const reached = r.points != null && pts >= r.points;
        const what = r.fz ? fzRewardHtml(r.fz) : r.wiki ? SP.inline(r.wiki, seasonCtx) : r.reward && r.reward.kind ? fzRewardHtml(r.reward) : SP.inline(r.reward || '', seasonCtx);
        return `<div class="se-mile${reached ? ' done' : ''}"><span class="se-mile-pts">${reached ? icon('check') : ''}${r.points ?? '?'} Punkte</span>${what}</div>`;
      })
      .join('')}</div>`;
  }
  const bar = (val, max) => `<span class="bar se-bar"><i style="width:${max ? Math.min(100, (val / max) * 100) : 0}%"></i></span>`;

  const FZ_GROUPS = [
    ['weekly', null],
    ['daily', 'Tages-Challenges'],
    ['extra', 'Weitere Challenges'],
    ['events', 'Saison-Events'],
    ['online', 'Online & Horizon Play'],
    ['monthly', 'Monatliche Rivals'],
  ];

  function taskRowHtml(t, done) {
    const checkable = t.pts != null;
    const on = !!done[t.key];
    let detail;
    if (t.wikiGroup !== undefined) detail = SP.inline(t.desc, seasonCtx);
    else {
      const req = t.cls || t.rest ? `<span class="se-req">${t.cls ? seasonCtx.classBadge(t.cls) : ''}${t.rest ? `<span class="se-rest">${esc(t.rest)}</span>` : ''}</span>` : '';
      const desc = t.desc ? (t.descCarId ? carButton(t.descCarId, t.desc) : esc(t.desc)) : '';
      detail = `${req}${t.target ? esc(t.target) : ''}${desc}${t.route ? `<div class="se-route">${esc(t.route)}</div>` : ''}`;
    }
    const reward = t.wikiGroup !== undefined ? (t.reward ? SP.inline(t.reward, seasonCtx) : '') : fzRewardHtml(t.reward);
    const name = t.wikiGroup !== undefined ? SP.inline(t.name, seasonCtx) : esc(t.name);
    return `<li class="se-task${on ? ' done' : ''}">
      ${checkable ? `<label class="se-check"><input type="checkbox" data-se-task="${esc(t.key)}" ${on ? 'checked' : ''}><span class="sr-only">erledigt</span></label>` : '<span class="se-check"></span>'}
      <div class="se-main"><span class="se-type">${esc(t.label)}</span>${t.name ? `<b class="se-name">${name}</b>` : ''}<div class="se-desc">${detail}</div></div>
      <div class="se-rew">${reward}</div>
      <div class="se-pts">${t.pts ? `${t.pts}<small> P.</small>` : '–'}</div>
    </li>`;
  }

  function seasonTasksHtml(sel, done) {
    if (sel.source === 'wiki') {
      const groups = [];
      for (const t of sel.tasks) {
        let g = groups[groups.length - 1];
        if (!g || g.title !== t.wikiGroup) { g = { title: t.wikiGroup, tasks: [] }; groups.push(g); }
        g.tasks.push(t);
      }
      return groups.map((g) => `<div class="se-group"><h3>${esc(g.title)}</h3><ul class="se-tasks">${g.tasks.map((t) => taskRowHtml(t, done)).join('')}</ul></div>`).join('');
    }
    return FZ_GROUPS.map(([gk, title]) => {
      const ts = sel.tasks.filter((t) => t.group === gk);
      if (!ts.length) return '';
      const head = gk === 'weekly' ? `Wochen-Challenge „${ts[0].name}“` : title;
      return `<div class="se-group"><h3>${esc(head)}</h3><ul class="se-tasks">${ts.map((t) => taskRowHtml(t, done)).join('')}</ul></div>`;
    }).join('');
  }

  function renderSeason() {
    const v = $('#view-season');
    if (!SP) { v.innerHTML = '<div class="empty">Die Season-Auswertung fehlt (<code>app/season-parse.js</code>).</div>'; return; }
    const m = seasonModel();
    seasonModelCache = m;
    const status = seasonLoading
      ? '<span class="se-status">Lade aktuelle Daten aus dem Wiki …</span>'
      : seasonError
        ? `<span class="se-status warn">Wiki nicht erreichbar (${esc(seasonError)})${seasonData ? ' – zeige gespeicherten Stand' : ''}.</span>`
        : seasonData ? `<span class="se-status">Wiki-Stand: ${esc(new Date(seasonData.fetched).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }))} Uhr</span>` : '';
    const head = (title, sub) => `
      <div class="page-head">
        <div><h1>${title}</h1><p>${sub}</p></div>
        <div class="se-head-tools">${status}<button type="button" class="btn ghost small" data-se="reload" ${seasonLoading ? 'disabled' : ''}>Neu laden</button></div>
      </div>`;
    if (!m) {
      v.innerHTML = head('Season', 'Festival Playlist der laufenden Series') +
        `<div class="empty">${seasonLoading ? 'Lade …' : seasonError ? 'Keine Daten – das Wiki ist gerade nicht erreichbar.' : 'Im Wiki ist gerade keine laufende Series eingetragen.'}</div>`;
      return;
    }
    const now = Date.now();
    const n = m.n;
    const running = m.seasons.find((s) => s.start <= now && now < s.end) || null;
    const sel = m.seasons.find((s) => s.key === seasonTab) || running || m.seasons[0];
    const seriesPts = m.seasons.reduce((a, s) => a + seasonPoints(n, s.key, s.tasks), 0);

    const tabs = m.seasons
      .map((s) => {
        const state = now >= s.end ? 'vorbei' : now >= s.start ? 'läuft' : `ab ${new Date(s.start).toLocaleDateString('de-DE', { day: 'numeric', month: 'numeric' })}`;
        const pts = seasonPoints(n, s.key, s.tasks);
        return `<button type="button" role="tab" data-se-tab="${s.key}" aria-selected="${s === sel}" tabindex="${s === sel ? 0 : -1}" class="se-tab${s === running ? ' now' : ''}">
          <b>${esc(s.name)}</b><span>${esc(state)}${s.tasks.length ? ` · ${pts}/${s.total ?? '?'}` : ''}</span></button>`;
      })
      .join('');

    const done = seasonDone(n, sel.key);
    const selPts = seasonPoints(n, sel.key, sel.tasks);
    const when = `${esc(fmtWhen(sel.start))} bis ${esc(fmtWhen(sel.end))}`;
    const pointsNote = sel.source === 'forza' && sel.derived != null && sel.total != null && sel.derived !== sel.total
      ? `<p class="hint">Punkte je Aufgabe sind aus dem Aufgabentyp abgeleitet (Summe ${sel.derived}); das Wiki nennt ${sel.total} Punkte für diese Season.</p>`
      : '';
    const seasonBody = sel.tasks.length
      ? `<div class="se-season-head">
           <div><h2>${esc(sel.name)}-Season</h2><p>${when}</p></div>
           <div class="se-score"><b>${selPts}</b> / ${sel.total ?? '?'} Punkte ${bar(selPts, sel.total)}</div>
         </div>
         ${milestonesHtml(sel.rewards, selPts)}
         ${pointsNote}
         ${seasonTasksHtml(sel, done)}
         ${Object.keys(done).length ? '<div class="se-foot-tools"><button type="button" class="btn ghost small" data-se="reset">Häkchen dieser Season zurücksetzen</button></div>' : ''}`
      : `<div class="se-season-head"><div><h2>${esc(sel.name)}-Season</h2><p>${when}</p></div>
           ${sel.total ? `<div class="se-score">${sel.total} Punkte erreichbar</div>` : ''}</div>
         <p class="hint">Für diese Season gibt es noch keine Aufgaben – weder in der Playlist von forza.net noch im Wiki.${PLAYLIST || ONLINE ? '' : ' Tipp: Einmal „Liste aktualisieren.cmd“ ausführen, dann kommen die Aufgaben von forza.net dazu.'}</p>`;

    const plStand = PLAYLIST ? new Date(PLAYLIST.updated).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : null;
    v.innerHTML = head(`Series ${n} · ${esc(m.name)}`, `${esc(fmtDay(m.start))} bis ${esc(fmtDay(m.end))} · <a class="ext" href="https://forza.fandom.com/wiki/${encodeURI(seriesTitle(n).replace(/ /g, '_'))}" target="_blank" rel="noopener noreferrer">im Wiki ${icon('ext')}</a>`) + `
      <div class="se-hero">
        <div class="panel se-time">
          ${running ? `<div class="se-count"><span>${esc(running.name)}-Season endet in</span><b data-se-left="${running.end}">${esc(fmtLeft(running.end - now))}</b><small>${esc(fmtWhen(running.end))}</small></div>` : ''}
          <div class="se-count"><span>Series endet in</span><b data-se-left="${m.end}">${esc(fmtLeft(m.end - now))}</b><small>${esc(fmtWhen(m.end))}</small></div>
          <p class="hint">Wechselzeit 14:30 UTC laut mehreren Guides – Wiki und forza.net nennen nur das Datum.</p>
        </div>
        <div class="panel se-series">
          <div class="se-score"><span>Series-Punkte</span><b>${seriesPts}</b> / ${m.complete ?? '?'} ${bar(seriesPts, m.complete)}</div>
          ${milestonesHtml(m.seriesRewards, seriesPts)}
          ${m.next ? `<p class="se-next">Danach: <b>Series ${m.next.n}${m.next.name ? ` · ${esc(m.next.name)}` : ''}</b> ab ${esc(fmtWhen(m.next.start))}</p>` : ''}
        </div>
      </div>
      <div class="se-tabs" role="tablist" aria-label="Jahreszeiten">${tabs}</div>
      <div class="panel se-season" role="tabpanel">${seasonBody}</div>
      ${m.evolving.trim() ? `<details class="panel se-ew" open><summary><h2>Evolving World, neue Autos &amp; Car Pass</h2></summary><div class="se-ew-body">${SP.blockHtml(m.evolving, seasonCtx, EW_HEADINGS)}</div></details>` : ''}
      <p class="tune-foot">Aufgaben und Belohnungen: <a class="ext" href="https://forza.net/fh6playlists" target="_blank" rel="noopener noreferrer">offizielle Playlist auf forza.net ${icon('ext')}</a>${plStand ? ` (Stand ${esc(plStand)}, ${ONLINE ? 'wird täglich automatisch aktualisiert' : 'neu holen mit „Liste aktualisieren.cmd“'})` : ''}. Termine, Punktsummen und Evolving World: <a class="ext" href="https://forza.fandom.com/wiki/Forza_Horizon_6/Festival_Playlist" target="_blank" rel="noopener noreferrer">Forza-Fandom-Wiki ${icon('ext')}</a>. Texte auf Englisch wie in den Quellen. Häkchen werden nur in diesem Browser gespeichert.</p>`;
  }

  // Countdown jede Minute nachziehen, solange die Ansicht offen ist
  function tickSeason() {
    for (const el of $('#view-season [data-se-left]')) el.textContent = fmtLeft(Number(el.dataset.seLeft) - Date.now());
    const anyOver = $('#view-season [data-se-left]').some((el) => Number(el.dataset.seLeft) <= Date.now());
    if (anyOver) refreshSeason(true);
  }

  function openSeason() {
    renderSeason();
    refreshSeason();
    clearInterval(seasonTimer);
    seasonTimer = setInterval(() => { if ($('#view-season').hidden) { clearInterval(seasonTimer); return; } tickSeason(); }, 60000);
  }

  function initSeasonEvents() {
    const v = $('#view-season');
    v.addEventListener('click', async (e) => {
      const car = e.target.closest('[data-se-car]');
      if (car) { openDetail(car.dataset.seCar); return; }
      const tab = e.target.closest('[data-se-tab]');
      if (tab) { seasonTab = tab.dataset.seTab; renderSeason(); const b = $(`[data-se-tab="${seasonTab}"]`, v); if (b) b.focus(); return; }
      const b = e.target.closest('[data-se]');
      if (!b) return;
      if (b.dataset.se === 'reload') refreshSeason(true);
      else if (b.dataset.se === 'reset') {
        const m = seasonModelCache;
        const key = $('[data-se-tab][aria-selected="true"]', v)?.dataset.seTab;
        if (!m || !key) return;
        if (!(await confirmBox('Häkchen zurücksetzen?', 'Alle erledigten Aufgaben dieser Season werden wieder als offen markiert.', 'Zurücksetzen'))) return;
        delete store.season[`${m.n}:${key}`];
        save();
        renderSeason();
      }
    });
    v.addEventListener('change', (e) => {
      const box = e.target.closest('[data-se-task]');
      if (!box) return;
      const m = seasonModelCache;
      const key = $('[data-se-tab][aria-selected="true"]', v)?.dataset.seTab;
      if (!m || !key) return;
      const id = `${m.n}:${key}`;
      const done = { ...(store.season[id] || {}) };
      if (box.checked) done[box.dataset.seTask] = true; else delete done[box.dataset.seTask];
      if (Object.keys(done).length) store.season[id] = done; else delete store.season[id];
      save();
      const y = window.scrollY;
      renderSeason();
      window.scrollTo(0, y);
      const again = $(`[data-se-task="${CSS.escape(box.dataset.seTask)}"]`, v);
      if (again) again.focus();
    });
    v.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      const tab = e.target.closest('[data-se-tab]');
      if (!tab) return;
      e.preventDefault();
      const tabs = $('[data-se-tab]', v);
      const i = tabs.indexOf(tab);
      tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length].click();
    });
  }

  // ------------------------------------------------------------ Karte: Links zu den interaktiven Karten von MapGenie und Wand
  const MAP_LINKS = [
    {
      name: 'MapGenie',
      url: 'https://mapgenie.io/forza-horizon-6/maps/japan',
      text: 'Interaktive Japan-Karte mit Filtern je Kategorie: Rennen, PR-Stunts, Bonus Boards, Scheunenfunde, Schatzautos, Maskottchen, Wahrzeichen, Häuser u. v. m. Umschalter für die vier Jahreszeiten.',
      note: 'Fortschritt speichern mit kostenlosem Konto · mit Werbung, Pro-Abo optional',
    },
    {
      name: 'Wand',
      url: 'https://wand.com/de/maps/forza-horizon-6/japan',
      text: 'Interaktive Japan-Karte auf Deutsch mit denselben Kategorien, Filtern zum An- und Ausschalten und „Nur nicht gefunden“-Ansicht.',
      note: 'Fortschritt speichern mit kostenlosem Konto · fragt beim ersten Öffnen nach Cookies',
    },
  ];

  function renderKarte() {
    const v = $('#view-karte');
    v.innerHTML = `
      <div class="page-head"><div><h1>Karte</h1><p>Interaktive Karten mit allen Orten – öffnen sich in einem neuen Tab.</p></div></div>
      <div class="map-links">${MAP_LINKS.map((m) => `
        <a class="panel map-link" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">
          <h2>${esc(m.name)} ${icon('ext')}</h2>
          <p>${esc(m.text)}</p>
          <small>${esc(m.note)}</small>
        </a>`).join('')}</div>`;
  }

  // ------------------------------------------------------------ News-Feed (Glocke oben rechts)
  // Quellen: daten/news.js (Steam-Meldungen und Änderungen an Autos, Motor-Swaps und Playlist, vom Update-Skript)
  // und – live berechnet – Series-/Season-Start und „Season endet bald“ aus dem Season-Bereich.
  // Gelesen-Status: store.news = { since: erster Start, seen: { id: true } }. Ältere Meldungen als
  // 7 Tage vor dem ersten Start zählen nie als ungelesen.

  const NEWS_GRACE = 7 * 864e5;

  function newsState() {
    if (!store.news || typeof store.news !== 'object') store.news = { since: Date.now(), seen: {} };
    if (!store.news.seen) store.news.seen = {};
    return store.news;
  }

  // Änderungsmeldungen aus dem täglichen Update (Autos, Motor-Swaps, Playlist)
  const SEASON_DE = { summer: 'Sommer', autumn: 'Herbst', winter: 'Winter', spring: 'Frühling' };
  const CHANGE_FIELD = { pi: 'Klasse/PI', value: 'Preis', hp: 'hp', nm: 'Nm', price: 'Preis' };
  const changeVal = (k, v) => (k === 'value' || k === 'price' ? fullCR(v) : typeof v === 'number' ? fmtN(v) : String(v));
  const changeText = (f) => f.map(([k, a, b]) => `${CHANGE_FIELD[k] || k} ${changeVal(k, a)} → ${changeVal(k, b)}`).join(' · ');
  const newsSec = (head, rows, max = 8) => {
    if (!rows.length) return '';
    const ul = (r) => `<ul class="news-changes">${r.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    const more = rows.length > max + 2 ? `<details class="news-more"><summary>… und ${rows.length - max} weitere</summary>${ul(rows.slice(max))}</details>` : '';
    return `<div class="news-sec">${head ? `<h4>${esc(head)}</h4>` : ''}${ul(more ? rows.slice(0, max) : rows)}${more}</div>`;
  };
  const engNames = (list) => list.map(([, name]) => esc(name)).join(', ');

  function newsEventItem(e) {
    const base = { id: e.id, date: e.date, kind: e.kind };
    if (e.kind === 'cars') {
      const added = (e.added || []).filter((id) => BY_ID.has(id));
      const changed = e.changed || [];
      const gone = e.gone || [];
      const parts = [];
      if (added.length) parts.push(added.length === 1 ? 'Ein neues Auto' : `${added.length} neue Autos`);
      if (changed.length) parts.push(`${changed.length} ${changed.length === 1 ? 'Auto' : 'Autos'} geändert`);
      if (gone.length) parts.push(`${gone.length} nicht mehr auf forza.net`);
      if (!parts.length) return null;
      const heads = [added, changed, gone].filter((x) => x.length).length > 1;
      return {
        ...base,
        title: parts.length === 1 && added.length ? `${parts[0]} in der Liste` : parts.join(' · '),
        body: () => newsSec(heads ? 'Neu' : '', added.map((id) => { const c = BY_ID.get(id); return carButton(id, `${c.year} ${c.make} ${c.model}`); }), 30)
          + newsSec(heads ? 'Geändert' : '', changed.map((c) => `${carButton(c.id, c.t)}: ${esc(changeText(c.f))}`))
          + newsSec(heads ? 'Nicht mehr auf forza.net' : '', gone.map((c) => esc(c.t))),
      };
    }
    if (e.kind === 'engines') {
      const swaps = e.swaps || [], newEng = e.newEng || [], changed = e.changed || [], goneSwaps = e.goneSwaps || [], goneEng = e.goneEng || [];
      const nSwaps = swaps.reduce((n, x) => n + x.eng.length, 0);
      const nGone = goneSwaps.reduce((n, x) => n + x.eng.length, 0);
      const parts = [];
      if (nSwaps) parts.push(`${nSwaps} ${nSwaps === 1 ? 'neuer Motor-Swap' : 'neue Motor-Swaps'} bei ${swaps.length} ${swaps.length === 1 ? 'Auto' : 'Autos'}`);
      if (newEng.length) parts.push(`${newEng.length} ${newEng.length === 1 ? 'neuer Motor' : 'neue Motoren'}`);
      if (changed.length) parts.push(`${changed.length} ${changed.length === 1 ? 'Motor' : 'Motoren'} geändert`);
      if (nGone) parts.push(`${nGone} ${nGone === 1 ? 'Swap' : 'Swaps'} entfernt`);
      if (goneEng.length) parts.push(`${goneEng.length} ${goneEng.length === 1 ? 'Motor' : 'Motoren'} entfernt`);
      if (!parts.length) return null;
      return {
        ...base,
        title: parts.join(' · '),
        tune: 'engines',
        body: () => newsSec('Neue Swaps (nach Auto)', swaps.map((x) => `${carButton(x.car, x.t)}: ${engNames(x.eng)}`))
          + newsSec('Neue Motoren', newEng.map(([, name, hp]) => `${esc(name)}${hp != null ? ` (${fmtN(hp)} hp)` : ''}`))
          + newsSec('Geänderte Werte', changed.map((x) => `${esc(x.name)}: ${esc(changeText(x.f))}`))
          + newsSec('Entfernte Swaps (nach Auto)', goneSwaps.map((x) => `${carButton(x.car, x.t)}: ${engNames(x.eng)}`))
          + newsSec('Entfernte Motoren', goneEng.map(([, name]) => esc(name))),
      };
    }
    if (e.kind === 'playlist') {
      const series = e.series || [], seasons = e.seasons || [], tasks = e.tasks || [];
      const nTasks = tasks.reduce((n, x) => n + Math.max(x.add.length, x.del.length), 0);
      const parts = [];
      for (const x of series) parts.push(`Series ${x.n}${x.name ? ` „${x.name}“` : ''} veröffentlicht`);
      if (seasons.length === 1) parts.push(`${SEASON_DE[seasons[0].s] || seasons[0].s}-Season von Series ${seasons[0].n} veröffentlicht`);
      else if (seasons.length) parts.push(`${seasons.length} neue Seasons veröffentlicht`);
      if (nTasks) parts.push(`${nTasks} ${nTasks === 1 ? 'Aufgabe' : 'Aufgaben'} geändert`);
      if (!parts.length) return null;
      const where = (x) => `Series ${x.n} · ${SEASON_DE[x.s] || x.s}`;
      return {
        ...base,
        title: `Playlist: ${parts.join(' · ')}`,
        link: '#season',
        body: () => newsSec(seasons.length > 1 ? 'Neue Seasons' : '', seasons.length > 1 ? seasons.map((x) => `${esc(where(x))} (${x.count} Aufgaben)`) : [])
          + newsSec('Geänderte Aufgaben', tasks.map((x) => `<b>${esc(where(x))}</b>: ${[x.add.length ? `neu: ${esc(x.add.join(', '))}` : '', x.del.length ? `entfällt: ${esc(x.del.join(', '))}` : ''].filter(Boolean).join(' · ')}`)),
      };
    }
    if (e.kind === 'mastery') {
      const cars = (e.cars || []).filter((x) => BY_ID.has(x.id));
      if (!cars.length) return null;
      const fresh = cars.filter((x) => !x.a);
      const changed = cars.filter((x) => x.a);
      const parts = [];
      if (fresh.length) parts.push(`${fresh.length} ${fresh.length === 1 ? 'Auto' : 'Autos'} neu mit Wheelspin`);
      if (changed.length) parts.push(`${changed.length} ${changed.length === 1 ? 'Angabe' : 'Angaben'} geändert`);
      return {
        ...base,
        title: `Car Mastery: ${parts.join(' · ')}`,
        body: () => newsSec(changed.length ? 'Neu' : '', fresh.map((x) => `${carButton(x.id, x.t)}: ${esc(spinText(x.b))}`))
          + newsSec(fresh.length ? 'Geändert' : '', changed.map((x) => `${carButton(x.id, x.t)}: ${esc(spinText(x.a))} → ${esc(spinText(x.b) || 'keiner')}`)),
      };
    }
    return null;
  }

  function collectNews() {
    const items = [];
    const N = window.HT_NEWS || {};
    for (const s of N.steam || []) items.push({ id: s.id, date: s.date, kind: 'steam', title: s.title, text: s.text, url: s.url });
    // ältere news.js: nur neue Autos
    for (const e of N.cars || []) {
      const cars = (e.ids || []).map((id) => BY_ID.get(id)).filter(Boolean);
      if (cars.length) items.push({ id: e.id, date: e.date, kind: 'cars', title: `${cars.length === 1 ? 'Ein neues Auto' : `${cars.length} neue Autos`} in der Liste`, cars });
    }
    for (const e of N.events || []) {
      const it = newsEventItem(e);
      if (it) items.push(it);
    }
    const m = SP ? seasonModel() : null;
    if (m) {
      const now = Date.now();
      const summer = m.seasons.find((s) => s.key === 'summer');
      if (m.start <= now) {
        items.push({
          id: `series-${m.n}`, date: m.start, kind: 'series', link: '#season',
          title: `Series ${m.n} „${m.name}“ hat begonnen`,
          text: `${fmtDay(m.start)} bis ${fmtDay(m.end)} · ${m.complete ?? '?'} Punkte in vier Seasons. Los geht's mit der Sommer-Season${summer?.total ? ` (${summer.total} Punkte)` : ''}.`,
          rewards: [...m.seriesRewards, ...(summer?.rewards || [])],
        });
      }
      for (const s of m.seasons) {
        if (s.start > now) continue;
        if (s.key !== 'summer') {
          items.push({
            id: `season-${m.n}-${s.key}`, date: s.start, kind: 'season', link: '#season',
            title: `${s.name}-Season hat begonnen`,
            text: `Bis ${fmtWhen(s.end)} · ${s.total ?? '?'} Punkte${s.tasks.length ? ` · ${s.tasks.length} Aufgaben` : ''}.`,
            rewards: s.rewards,
          });
        }
        if (now >= s.end - 864e5 && now < s.end) {
          items.push({
            id: `ending-${m.n}-${s.key}`, date: s.end - 864e5, kind: 'ending', link: '#season',
            title: `${s.name}-Season endet bald`,
            text: `Noch ${fmtLeft(s.end - now)} (bis ${fmtWhen(s.end)}). Du hast ${seasonPoints(m.n, s.key, s.tasks)} von ${s.total ?? '?'} Punkten abgehakt.`,
          });
        }
      }
    }
    return items.sort((a, b) => b.date - a.date);
  }

  const isUnread = (it, st) => !st.seen[it.id] && it.date >= st.since - NEWS_GRACE;

  function renderNewsBadge() {
    const btn = $('#newsBtn');
    if (!btn) return;
    const st = newsState();
    const n = collectNews().filter((it) => isUnread(it, st)).length;
    btn.innerHTML = `${icon('bell')}${n > 0 ? `<span class="news-badge">${n > 99 ? '99+' : n}</span>` : ''}`;
    btn.setAttribute('aria-label', n > 0 ? `News, ${n} ungelesen` : 'News');
    btn.title = n > 0 ? `${n} neue ${n === 1 ? 'Meldung' : 'Meldungen'}` : 'News';
  }

  function relDate(ms) {
    const d = new Date(ms);
    const today = new Date();
    const days = Math.round((new Date(today.toDateString()) - new Date(d.toDateString())) / 864e5);
    const time = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    if (days === 0) return `heute, ${time}`;
    if (days === 1) return `gestern, ${time}`;
    if (days > 1 && days < 7) return `vor ${days} Tagen`;
    return d.toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  const NEWS_KIND = { steam: 'Offiziell (Steam)', cars: 'Autos', engines: 'Motor-Swaps', playlist: 'Playlist', mastery: 'Car Mastery', series: 'Neue Series', season: 'Neue Season', ending: 'Endet bald' };

  function openNews() {
    const st = newsState();
    const items = collectNews();
    const unread = new Set(items.filter((it) => isUnread(it, st)).map((it) => it.id));
    const rewardsHtml = (rs) => (rs && rs.length ? `<div class="news-rewards">${rs.map((r) => `<span>${r.points ?? '?'} P.: ${r.fz ? fzRewardHtml(r.fz) : r.reward && r.reward.kind ? fzRewardHtml(r.reward) : SP.inline(r.wiki || r.reward || '', seasonCtx)}</span>`).join('')}</div>` : '');
    const N = window.HT_NEWS;
    const dlg = $('#newsDlg');
    dlg.innerHTML = `
      <button type="button" class="dlg-close" data-close aria-label="Schließen">${icon('x')}</button>
      <div class="dlg-inner">
        <h2>News</h2>
        ${items.length ? `<ul class="news-list">${items.map((it) => `
          <li class="news-item news-k-${it.kind}${unread.has(it.id) ? ' unread' : ''}">
            <div class="news-meta"><span class="news-kind">${esc(NEWS_KIND[it.kind] || '')}</span><span>${esc(relDate(it.date))}</span>${unread.has(it.id) ? '<span class="news-new">neu</span>' : ''}</div>
            <b class="news-title">${esc(it.title)}</b>
            ${it.text ? `<p>${esc(it.text)}</p>` : ''}
            ${it.cars ? `<div class="news-cars">${it.cars.map((c) => carButton(c.id, `${c.year} ${c.make} ${c.model}`)).join('')}</div>` : ''}
            ${it.body ? it.body() : ''}
            ${rewardsHtml(it.rewards)}
            ${it.url ? `<a class="ext" href="${esc(it.url)}" target="_blank" rel="noopener noreferrer">Ganze Meldung auf Steam ${icon('ext')}</a>` : ''}
            ${it.link ? `<a class="news-link" href="${it.link}" data-close>Zum Season-Bereich</a>` : ''}
            ${it.tune ? `<a class="news-link" href="#tuning" data-news-tune="${esc(it.tune)}" data-close>Zum Motoren-Bereich</a>` : ''}
          </li>`).join('')}</ul>` : '<p class="hint">Noch keine Meldungen.</p>'}
        <p class="hint news-foot">Steam-Meldungen${N?.updated ? ` vom ${esc(new Date(N.updated).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))} Uhr` : ''} – ${ONLINE ? 'neue kommen mehrmals täglich automatisch' : 'neue holt „Liste aktualisieren.cmd“'}. Änderungen an Autos, Motor-Swaps, Playlist und Car Mastery kommen mit der täglichen Aktualisierung (meist vormittags). Season-Meldungen kommen live aus dem Season-Bereich. Texte der offiziellen Meldungen auf Englisch.</p>
      </div>`;
    // Alles, was jetzt angezeigt wird, gilt als gelesen; alte Einträge aus dem Speicher räumen
    const ids = new Set(items.map((it) => it.id));
    const seen = {};
    for (const id of ids) seen[id] = true;
    st.seen = seen;
    save();
    renderNewsBadge();
    dlg.showModal();
    dlg.scrollTop = 0;
  }

  function initNewsEvents() {
    $('#newsBtn').addEventListener('click', openNews);
    $('#newsDlg').addEventListener('click', (e) => {
      const dlg = e.currentTarget;
      const car = e.target.closest('[data-se-car]');
      if (car) { dlg.close(); openDetail(car.dataset.seCar); return; }
      const tl = e.target.closest('[data-news-tune]');
      if (tl) {
        // Tuning-Hilfe im passenden Bereich öffnen (Motoren: Tabelle „Nach Motor“)
        store.ui.tuneMode = tl.dataset.newsTune;
        if (tl.dataset.newsTune === 'engines') engState.view = 'engine';
        save();
        if (location.hash === '#tuning') renderTuning();
      }
      if (e.target === dlg || e.target.closest('[data-close]')) dlg.close();
    });
  }

  // ------------------------------------------------------------ Tuning-Hilfe
  // Inhalte stehen in app/tuning-daten.js (window.HT_TUNING).
  // Etappe 1: Nachschlagen · Etappe 2: Problem lösen

  const TUNE = window.HT_TUNING && Array.isArray(window.HT_TUNING.categories) ? window.HT_TUNING : null;

  function tuneSrcLinks(keys) {
    return keys
      .map((k) => TUNE.sources[k])
      .filter(Boolean)
      .map((s) => `<a class="ext" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)}</a>`)
      .join(' · ');
  }
  const uniq = (arr) => [...new Set(arr)];
  const DERIVED_TAG = '<span class="tag-derived" title="Eigene Übertragung, nicht aus den Quellen">Ableitung</span>';

  // ---- Nachschlagen

  function tuneCard(s) {
    const uses = s.uses || [];
    const keys = uniq([...(s.src || []), ...uses.flatMap((u) => u.src || [])]);
    return `
      <article class="panel tune-card">
        <h2>${esc(s.name)}</h2>
        <p class="tune-what">${esc(s.what)}</p>
        <div class="tune-dir">
          <div><h3>${esc(s.up[0])}</h3><p>${esc(s.up[1])}</p></div>
          <div><h3>${esc(s.down[0])}</h3><p>${esc(s.down[1])}</p></div>
        </div>
        ${s.tips && s.tips.length ? `<h3 class="tune-sub">Typische Fehler &amp; Hinweise</h3><ul class="tune-list">${s.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${uses.length ? `<h3 class="tune-sub">Je nach Einsatz</h3><dl class="tune-uses">${uses
          .map((u) => `<dt>${esc(u.t)}</dt><dd>${esc(u.text)}${u.derived ? ' ' + DERIVED_TAG : ''}</dd>`)
          .join('')}</dl>` : ''}
        ${s.note ? `<p class="tune-note"><b>Quellen uneinig:</b> ${esc(s.note)}</p>` : ''}
        ${keys.length ? `<p class="tune-src">Grundlage: ${tuneSrcLinks(keys)}</p>` : ''}
      </article>`;
  }

  function tuneLookupView() {
    const cats = TUNE.categories;
    const cat = cats.find((c) => c.id === store.ui.tuneTab) || cats[0];
    const src = uniq(cats.flatMap((c) => c.settings.flatMap((s) => [...(s.src || []), ...(s.uses || []).flatMap((u) => u.src || [])])));
    return {
      lead: 'Nachschlagen: was jede Einstellung bewirkt. Die Reiter folgen der Reihenfolge im Tuning-Menü des Spiels.',
      foot: 'Bewusst ohne Zahlenwerte – Startwerte kommen mit dem Rechner.',
      src,
      html: `
      <div class="tune-tabs" role="tablist" aria-label="Tuning-Kategorien">${cats
        .map((c) => `<button type="button" role="tab" data-tune-tab="${esc(c.id)}" aria-selected="${c === cat}" tabindex="${c === cat ? 0 : -1}">${esc(c.name)}</button>`)
        .join('')}</div>
      <div class="tune-legend">
        <span><b>Untersteuern:</b> Das Auto schiebt über die Vorderräder geradeaus, obwohl du lenkst.</span>
        <span><b>Übersteuern:</b> Das Heck drängt nach außen oder bricht aus.</span>
        <span><b>Rally/Offroad:</b> Wo dafür nichts Eigenes steht, gelten die Asphalt-Regeln – eigene Übertragung, nicht aus den Quellen.</span>
      </div>
      <div class="tune-cards" role="tabpanel" aria-label="${esc(cat.name)}">${cat.settings.map(tuneCard).join('')}</div>`,
    };
  }

  // ---- Problem lösen

  function tuneSolution(card, drive, driveName) {
    const fits = (x) => !x.drives || x.drives.includes(drive);
    const steps = card.steps.filter(fits);
    const shownGroups = new Set(steps.map((s) => s.group).filter(Boolean));
    const hidden = card.steps.filter((s) => !fits(s) && !(s.group && shownGroups.has(s.group))).length;
    const keys = uniq([...(card.src || []), ...steps.flatMap((s) => s.src || []), ...(card.fh6meta ? ['fm'] : [])]);
    const stepHtml = (s) => `
      <li>
        <div class="st-main"><b>${esc(s.set)}</b><span class="st-dir">${esc(s.dir)}</span>${s.src && s.src.length ? `<span class="st-src">laut ${tuneSrcLinks(s.src)}</span>` : ''}</div>
        <div class="st-why">${esc(s.why)}</div>
        ${s.note ? `<p class="tune-note"><b>Quellen uneinig:</b> ${esc(s.note)}</p>` : ''}
      </li>`;
    return `
      <article class="panel tune-card tune-sol" aria-live="polite">
        <h2>${esc(card.title)}${card.derived ? ' ' + DERIVED_TAG : ''}</h2>
        <p class="tune-what">${esc(card.symptom)}</p>
        ${card.hint ? `<p class="tune-hint">${esc(card.hint)}</p>` : ''}
        ${card.derived ? '<p class="tune-note"><b>Ableitung:</b> Diese Karte gibt es nur bei fh6meta, dort nur als Prüfreihenfolge ohne Richtungen. Die Richtungen hier sind aus dem Nachschlage-Teil abgeleitet.</p>' : ''}
        <h3 class="tune-sub">Probier-Reihenfolge – immer nur einen Schritt</h3>
        <ol class="tune-steps">${steps.map(stepHtml).join('')}</ol>
        ${hidden ? `<p class="tune-hidden">${hidden} ${hidden === 1 ? 'Schritt' : 'Schritte'} ausgeblendet – die Einstellung gibt es bei ${esc(driveName)} nicht.</p>` : ''}
        ${card.fh6meta && !card.derived ? `<p class="tune-cmp"><b>Vergleich fh6meta:</b> prüft ${card.fh6meta.map(esc).join(' → ')} <span>(nur Reihenfolge, ohne Richtung)</span></p>` : ''}
        ${card.warn ? `<p class="tune-warn">${esc(card.warn)}</p>` : ''}
        <p class="tune-src">Grundlage: ${tuneSrcLinks(keys)}</p>
      </article>`;
  }

  function tuneProblemView() {
    const P = TUNE.problems;
    const drive = P.drives.some((d) => d.id === store.ui.tuneDrive) ? store.ui.tuneDrive : 'rwd';
    const driveName = P.drives.find((d) => d.id === drive).name;
    const phase = P.phases.some((p) => p.id === store.ui.tunePhase) ? store.ui.tunePhase : P.phases[0].id;
    const fits = (x) => !x.drives || x.drives.includes(drive);
    const inPhase = P.cards.filter((c) => c.phases.includes(phase));
    const cards = inPhase.filter(fits);
    const card = cards.find((c) => c.id === store.ui.tuneProblem) || cards[0];
    const src = uniq(P.cards.flatMap((c) => [...(c.src || []), ...c.steps.flatMap((s) => s.src || []), ...(c.fh6meta ? ['fm'] : [])]));
    return {
      lead: 'Problem lösen: Wähle, wann das Problem auftritt und was passiert. Dann die Stellschrauben von oben nach unten probieren.',
      foot: 'Reihenfolge nach forza.guide (wirksamste Stellschraube zuerst).',
      src,
      html: `
      <div class="tune-ctl">
        <span class="tune-ctl-label" id="tuneDriveLbl">Antrieb</span>
        <span class="seg" role="group" aria-labelledby="tuneDriveLbl">${P.drives
          .map((d) => `<button type="button" data-tune-drive="${d.id}" aria-pressed="${d.id === drive}">${esc(d.name)}</button>`)
          .join('')}</span>
      </div>
      <div class="tune-ctl-label">Wann tritt es auf?</div>
      <div class="tune-tabs" role="tablist" aria-label="Kurvenphase">${P.phases
        .map((p) => `<button type="button" role="tab" data-tune-phase="${p.id}" aria-selected="${p.id === phase}" tabindex="${p.id === phase ? 0 : -1}">${esc(p.name)}</button>`)
        .join('')}</div>
      <div class="tune-ctl-label">Was passiert?</div>
      <div class="tune-probs">${cards
        .map((c) => `<button type="button" class="tune-prob" data-tune-prob="${esc(c.id)}" aria-pressed="${c === card}"><b>${esc(c.title)}</b><span>${esc(c.symptom)}</span></button>`)
        .join('')}</div>
      ${inPhase.length > cards.length ? `<p class="tune-hidden">${inPhase.length - cards.length === 1 ? 'Eine Karte gilt' : `${inPhase.length - cards.length} Karten gelten`} nicht für ${esc(driveName)} und ${inPhase.length - cards.length === 1 ? 'ist' : 'sind'} ausgeblendet.</p>` : ''}
      <div class="tune-cards">${card ? tuneSolution(card, drive, driveName) : ''}</div>
      <div class="tune-legend tune-legend-foot">
        <span><b>Grundregel:</b> Immer nur eine Stellschraube ändern, dann testen. Wird es schlechter: zurückstellen.</span>
        <span><b>Rally/Offroad:</b> Die Karten stammen aus Asphalt-Quellen. Auf Schotter gelten sie als eigene Übertragung, nicht aus den Quellen.</span>
        <span><b>Drift und Drag:</b> Dafür gibt es in keiner Quelle Problemkarten. Hinweise stehen im Nachschlagen.</span>
      </div>`,
    };
  }

  // ---- Rechner (Etappe 3) – Eingaben werden bewusst nicht gespeichert

  const calcState = { carId: null, weight: '', front: '', drive: 'rwd', use: 'strasse', tire: '', cls: '' };
  const calcCarLabel = (c) => `${c.make} ${c.model} (${c.year})`;
  let calcLabels = null; // Name -> ID, für das Suchfeld

  function calcSetCar(id) {
    const c = BY_ID.get(id);
    if (!c) return;
    calcState.carId = id;
    calcState.weight = c.weight ?? '';
    calcState.front = c.front ?? '';
    if (c.drive) calcState.drive = c.drive;
    calcState.cls = c.cls || '';
  }

  function openTuningCalc(id) {
    calcSetCar(id);
    store.ui.tuneMode = 'calc';
    save();
    if (detailDlg.open) detailDlg.close();
    if (location.hash === '#tuning') renderTuning();
    else location.hash = '#tuning';
    window.scrollTo(0, 0);
  }

  function calcInput() {
    const num = (v) => (v === '' || v == null || !Number.isFinite(Number(v)) ? null : Number(v));
    return { weight: num(calcState.weight), front: num(calcState.front), drive: calcState.drive, use: calcState.use, tire: calcState.tire || null, cls: calcState.cls || null };
  }

  function calcResultHtml() {
    const C = TUNE.calc;
    const res = C.compute(calcInput());
    const cell = (x) => esc(x ?? '');
    const noteHtml = (n) => {
      const m = /^Quellen uneinig:\s*/.exec(n);
      return m ? `<b class="warnish">Quellen uneinig:</b> ${esc(n.slice(m[0].length))}` : esc(n);
    };
    const rows = res.sections
      .map((s) => `<tr class="sec"><th colspan="5" scope="colgroup">${esc(s.name)}</th></tr>` + s.rows
        .map((r) => `
          <tr${r.note ? ' class="has-note"' : ''}>
            <th scope="row" data-l="">${esc(r.label)}${r.derived ? ' ' + DERIVED_TAG : ''}</th>
            ${r.v != null ? `<td colspan="2" class="val" data-l="Wert">${cell(r.v)}</td>` : `<td class="val" data-l="Vorne">${cell(r.f)}</td><td class="val" data-l="Hinten">${cell(r.r)}</td>`}
            <td class="rng" data-l="Bereich">${cell(r.range)}</td>
            <td class="fm" data-l="fh6meta">${cell(r.fm)}</td>
          </tr>${r.note ? `<tr class="note-row"><td colspan="5">${noteHtml(r.note)}</td></tr>` : ''}`)
        .join(''))
      .join('');
    const used = uniq(res.sections.flatMap((s) => s.rows.flatMap((r) => r.src || [])));
    return `
      <div class="panel calc-res">
        <h2>Startwerte <small>ohne Übersetzung – dafür gibt es keine Quellenwerte</small></h2>
        ${res.notes.map((n) => `<p class="tune-note">${esc(n)}</p>`).join('')}
        <table class="calc-table">
          <thead><tr><th scope="col">Einstellung</th><th scope="col">Vorne</th><th scope="col">Hinten</th><th scope="col">Bereich (Quelle)</th><th scope="col">fh6meta</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <p class="tune-src">fh6meta-Spalte: Werte für die Straße, fast nur aus Klasse S1/800 – bei anderen Einsätzen leer (außer beim Reifendruck).</p>
        <p class="tune-src">Grundlage: ${tuneSrcLinks(uniq([...used, 'fm']))}</p>
      </div>`;
  }

  function tuneCalcView() {
    const C = TUNE.calc;
    const P = TUNE.problems;
    if (!calcLabels) { calcLabels = new Map(); CARS.forEach((c) => calcLabels.set(calcCarLabel(c), c.id)); }
    const car = calcState.carId ? BY_ID.get(calcState.carId) : null;
    const segBtns = (attr, items, cur) => items.map(([id, name]) => `<button type="button" data-${attr}="${esc(id)}" aria-pressed="${id === cur}">${esc(name)}</button>`).join('');
    const missing = car && (!car.weight || !car.front || !car.drive);
    return {
      lead: 'Rechner: Startwerte für dein Auto. Werte ins Tuning-Menü übertragen und danach mit „Problem lösen“ feinjustieren.',
      foot: 'Startwerte nach forza.guide, fh6meta zum Vergleich. Die Eingaben werden nicht gespeichert.',
      src: ['fg', 'fm', 'ft', 'gw'],
      html: `
      <div class="calc-grid">
        <section class="panel calc-in" aria-label="Eingaben">
          <h2>Dein Auto</h2>
          <div class="field">
            <label for="calcCar">Auto aus der Liste (optional)</label>
            <div class="calc-car-row">
              <input id="calcCar" type="search" list="calcCarList" placeholder="Marke oder Modell suchen …" autocomplete="off" value="${car ? esc(calcCarLabel(car)) : ''}">
              ${car ? '<button type="button" class="btn small ghost" data-calc-clear>Leeren</button>' : ''}
            </div>
            <datalist id="calcCarList">${CARS.map((c) => `<option value="${esc(calcCarLabel(c))}"></option>`).join('')}</datalist>
          </div>
          ${car ? `<p class="calc-hint">${missing ? 'Für dieses Auto hat das Wiki keine vollständigen Fahrzeugdaten – bitte selbst eintragen.' : 'Vorausgefüllt mit Serienwerten aus dem Wiki. Nach Upgrades wie Gewichtsreduktion, Motor- oder Antriebstausch die Werte aus dem Spiel eintragen.'}</p>` : ''}
          <div class="calc-row2">
            <div class="field"><label for="calcWeight">Gewicht (kg)</label><input id="calcWeight" type="number" inputmode="numeric" min="100" max="8000" step="1" value="${esc(calcState.weight)}"></div>
            <div class="field"><label for="calcFront">Gewicht vorne (%)</label><input id="calcFront" type="number" inputmode="numeric" min="20" max="80" step="1" value="${esc(calcState.front)}"></div>
          </div>
          <div class="field"><span class="lbl" id="calcDriveLbl">Antrieb</span>
            <span class="seg seg-wrap" role="group" aria-labelledby="calcDriveLbl">${segBtns('calc-drive', P.drives.map((d) => [d.id, d.name]), calcState.drive)}</span></div>
          <div class="field"><span class="lbl" id="calcClsLbl">Leistungsklasse</span>
            <span class="seg seg-wrap" role="group" aria-labelledby="calcClsLbl">${segBtns('calc-cls', C.classes.map((k) => [k, k]), calcState.cls)}</span></div>
          <div class="field"><span class="lbl" id="calcUseLbl">Einsatzzweck</span>
            <span class="seg seg-wrap" role="group" aria-labelledby="calcUseLbl">${segBtns('calc-use', C.uses.map((u) => [u.id, u.name]), calcState.use)}</span></div>
          <div class="field">
            <label for="calcTire">Reifenmischung</label>
            <select id="calcTire">
              <option value="">– bitte wählen –</option>
              ${C.tires.map((t) => `<option value="${t.id}" ${t.id === calcState.tire ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
            </select>
          </div>
        </section>
        <div class="calc-out" id="calcOut" aria-live="polite">${calcResultHtml()}</div>
      </div>`,
    };
  }

  // ---- Tune-Codes (Finder) – Daten in daten/tunes.js (window.HT_TUNES), Filter nur für diese Sitzung

  const TUNES = window.HT_TUNES && Array.isArray(window.HT_TUNES.tunes) ? window.HT_TUNES : null;
  const RACE_TYPES = [['all', 'Alle'], ['road', 'Straße'], ['street', 'Street'], ['dirt', 'Dirt'], ['cc', 'Cross Country'], ['drift', 'Drift'], ['touge', 'Touge'], ['drag', 'Drag']];
  const RACE_NAME = Object.fromEntries(RACE_TYPES);
  const codeState = { race: 'all', cls: 'all', type: '', yFrom: '', yTo: '', q: '', mine: false, shown: 30 };

  // Rangfolge nach LogikJs eigener Einstufung (aus seiner Online-Bestenliste und Wörtern in Tune-Name/Notiz abgeleitet):
  // 1 Top-Pick (Liste „Online Racing Tune Picks“) · 2 Meta · 3 sehr stark · 4 stark · 5 ohne Einstufung
  const TIER_LABEL = { 1: 'Top-Pick', 2: 'Meta', 3: 'Sehr stark', 4: 'Stark' };
  const tierCache = new Map();
  function tuneTier(t) {
    if (tierCache.has(t.code)) return tierCache.get(t.code);
    const s = `${t.name || ''} ${t.notes || ''}`.toLowerCase();
    const noOffMeta = s.replace(/off[\s/-]?meta/g, ' '); // „Off Meta“ heißt ausdrücklich nicht Meta
    const tier = (t.lists || []).includes('Online-Racing-Picks') ? 1
      : /\bmeta\b/.test(noOffMeta) ? 2
      : /very strong/.test(s) ? 3
      : /\bstrong\b/.test(s) ? 4
      : 5;
    tierCache.set(t.code, tier);
    return tier;
  }

  function codeMatches(t) {
    const c = t.carId ? BY_ID.get(t.carId) : null;
    if (codeState.race !== 'all' && !t.types.includes(codeState.race)) return false;
    if (codeState.cls !== 'all' && t.cls !== codeState.cls) return false;
    if (codeState.type && (c?.type || t.carType) !== codeState.type) return false;
    const y = c?.year ?? t.year;
    if (codeState.yFrom && !(y >= Number(codeState.yFrom))) return false;
    if (codeState.yTo && !(y <= Number(codeState.yTo))) return false;
    if (codeState.mine && !(c && isOwned(c.id))) return false;
    if (codeState.q) {
      const hay = fold(`${t.car} ${c ? `${c.make} ${c.model}` : ''}`);
      if (!fold(codeState.q).split(/\s+/).filter(Boolean).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function codesResultHtml() {
    const hits = TUNES.tunes.filter(codeMatches);
    // Nach Auto gruppieren (Reihenfolge wie in der Garage: Marke A–Z, neuere Baujahre zuerst)
    const groups = new Map();
    for (const t of hits) {
      const k = t.carId || `x:${t.car}`;
      if (!groups.has(k)) groups.set(k, { car: t.carId ? BY_ID.get(t.carId) : null, text: t.car, tunes: [] });
      groups.get(k).tunes.push(t);
    }
    // Rangfolge: innerhalb eines Autos beste Einstufung zuerst; Autos nach ihrem besten Tune, dann Anzahl starker Tunes, dann Garage-Reihenfolge
    for (const g of groups.values()) {
      g.tunes.sort((a, b) => tuneTier(a) - tuneTier(b));
      g.best = tuneTier(g.tunes[0]);
      g.strong = g.tunes.filter((t) => tuneTier(t) <= 4).length;
    }
    const list = [...groups.values()].sort((a, b) => a.best - b.best || b.strong - a.strong || (a.car?._d ?? 1e9) - (b.car?._d ?? 1e9) || a.text.localeCompare(b.text, 'de'));
    if (!list.length) return '<div class="empty">Keine Tune-Codes passen zu diesen Filtern.</div>';
    const shown = list.slice(0, codeState.shown);
    const clsTag = (k) => (k ? `<span class="cls cls-${esc(k)}"><b>${esc(k)}</b></span>` : '');
    const card = (g) => {
      const c = g.car;
      const own = c && isOwned(c.id);
      return `<article class="panel code-card${own ? ' owned' : ''}">
        <div class="code-head">
          ${c ? `<button type="button" class="code-thumb media" data-code-car="${esc(c.id)}" aria-label="Details: ${esc(carTitle(c))}">${imgHtml(c)}</button>` : '<span class="code-thumb media"><span class="noimg">' + icon('car') + '</span></span>'}
          <div class="code-car">
            <b>${c ? esc(`${c.make} ${c.model}`) : esc(g.text)}</b>
            <span>${c ? `${esc(c.year)} · ${esc(c.type || '')}` : 'nicht in deiner Autoliste gefunden'}</span>
            <span class="code-badges">${c ? classBadge(c) : ''}${own ? `<span class="code-own">${icon('check')}Im Besitz</span>` : ''}</span>
          </div>
        </div>
        <ul class="code-list">${g.tunes.map((t) => `
          <li>
            <div class="code-main">
              <div class="code-title">${TIER_LABEL[tuneTier(t)] ? `<span class="code-tier t${tuneTier(t)}" title="LogikJs Einstufung (aus seiner Bestenliste bzw. Tune-Name/Notiz abgeleitet)">${esc(TIER_LABEL[tuneTier(t)])}</span>` : ''}${clsTag(t.cls)}<b>${esc(t.name || 'Tune')}</b>${t.types.map((r) => `<span class="se-tag">${esc(RACE_NAME[r] || r)}</span>`).join('')}</div>
              <div class="code-meta">${esc(t.tuner)}${t.date ? ` · ${esc(t.date)}` : ''}${t.drive ? ` · ${esc(t.drive)}` : ''}${t.tires ? ` · Reifen: ${esc(t.tires)}` : ''}</div>
              ${t.notes ? `<div class="code-notes">${esc(t.notes)}</div>` : ''}
              ${t.events?.length ? `<div class="code-notes">Für: ${esc(t.events.join(' · '))}</div>` : ''}
            </div>
            <button type="button" class="code-copy" data-code-copy="${esc(t.code)}" title="Code kopieren"><span>${esc(t.code)}</span>${icon('copy')}</button>
          </li>`).join('')}</ul>
      </article>`;
    };
    return `<p class="code-count"><b>${hits.length}</b> ${hits.length === 1 ? 'Code' : 'Codes'} für <b>${list.length}</b> ${list.length === 1 ? 'Auto' : 'Autos'} · sortiert nach LogikJs Einstufung: <span class="code-tier t1">Top-Pick</span> <span class="code-tier t2">Meta</span> <span class="code-tier t3">Sehr stark</span> <span class="code-tier t4">Stark</span> <span class="code-hint">– abgeleitet aus seiner Online-Bestenliste und den Wörtern in Tune-Name und Notiz, keine gemessene Rangfolge</span></p>
      <div class="code-grid">${shown.map(card).join('')}</div>
      ${list.length > shown.length ? `<div class="code-more"><button type="button" class="btn" data-code-more>Weitere ${Math.min(30, list.length - shown.length)} Autos zeigen (${list.length - shown.length} übrig)</button></div>` : ''}`;
  }

  function tuneCodesView() {
    const types = [...new Set(CARS.map((c) => c.type).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
    const seg = (attr, items, cur) => items.map(([id, name]) => `<button type="button" data-${attr}="${esc(id)}" aria-pressed="${id === cur}">${esc(name)}</button>`).join('');
    return {
      lead: 'Tune-Codes finden: Rennart, Klasse, Fahrzeugkategorie und Baujahr wählen – Codes zum Kopieren, nach Auto sortiert.',
      foot: 'Codes im Spiel unter „Tunes suchen“ eingeben. Ob ein Tune noch zum aktuellen Spielstand passt, zeigt erst das Spiel.',
      src: [],
      html: `
      <div class="panel code-filters">
        <div class="field"><span class="lbl">Rennart</span><span class="seg seg-wrap">${seg('code-race', RACE_TYPES, codeState.race)}</span></div>
        <div class="field"><span class="lbl">Klasse des Tunes</span><span class="seg seg-wrap">${seg('code-cls', [['all', 'Alle'], ...['D', 'C', 'B', 'A', 'S1', 'S2', 'R'].map((k) => [k, k])], codeState.cls)}</span></div>
        <div class="code-row">
          <div class="field"><label for="codeType">Fahrzeugkategorie</label><select id="codeType"><option value="">Egal</option>${types.map((t) => `<option ${t === codeState.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
          <div class="field"><label for="codeYFrom">Baujahr von</label><input id="codeYFrom" type="number" inputmode="numeric" min="1900" max="2100" placeholder="z. B. 1990" value="${esc(codeState.yFrom)}"></div>
          <div class="field"><label for="codeYTo">bis</label><input id="codeYTo" type="number" inputmode="numeric" min="1900" max="2100" placeholder="z. B. 2005" value="${esc(codeState.yTo)}"></div>
          <div class="field"><label for="codeQ">Marke oder Auto</label><input id="codeQ" type="search" placeholder="z. B. Nissan, Supra …" autocomplete="off" value="${esc(codeState.q)}"></div>
          <label class="code-mine"><input type="checkbox" id="codeMine" ${codeState.mine ? 'checked' : ''}> Nur meine Autos</label>
        </div>
      </div>
      <div id="codesOut" aria-live="polite">${codesResultHtml()}</div>
      <p class="tune-foot">Quelle: <a class="ext" href="${esc(TUNES.source)}" target="_blank" rel="noopener noreferrer">LogikJs öffentliche Tune-Tabelle „FH6 Weekly Tunes“ ${icon('ext')}</a> – Tunes von LogikJ, OxGRIDRUNR und K1Z Gray, Stand ${esc(new Date(TUNES.updated).toLocaleDateString('de-DE'))}. Codes sind im Spiel für alle veröffentlicht; Rennart aus Tune-Name und Untergrund abgeleitet.</p>`,
    };
  }

  async function copyCode(code, btn) {
    const digits = code.replace(/\D/g, '');
    let ok = false;
    try { await navigator.clipboard.writeText(digits); ok = true; } catch {
      const ta = document.createElement('textarea');
      ta.value = digits; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove();
    }
    toast(ok ? `Code ${code} kopiert` : `Kopieren ging nicht – Code: ${code}`);
    if (ok && btn) { btn.classList.add('copied'); setTimeout(() => btn.classList.remove('copied'), 1200); }
  }

  // ---- Meta-Car-Finder – Recherche-Schnappschuss in daten/meta.js (window.HT_META) + LogikJs Einstufung aus daten/tunes.js

  const META = window.HT_META && Array.isArray(window.HT_META.picks) ? window.HT_META : null;
  const CLS_ORDER = ['D', 'C', 'B', 'A', 'S1', 'S2', 'R'];
  const MT_STRENGTH = { 'meta+': 3, meta: 2, strong: 1, tip: 1 };
  const MT_LABEL = { 'meta+': 'Meta+', meta: 'Meta', strong: 'Stark', tip: 'Empfehlung' };
  const MT_CLASS = { 'meta+': 't1', meta: 't2', strong: 't4', tip: 't4' };
  const MT_SRC_ORDER = ['fhstats', 'fh6meta', 'logikj', 'pcgamer', 'redbull'];
  // Gleichstand-Entscheider: Serienwerte des Autos, eigene Gewichtung je Rennart (Wiki-Werte 0–10)
  const MT_STAT_W = {
    road: { speed: 0.3, handling: 0.35, accel: 0.2, braking: 0.15 },
    street: { speed: 0.25, handling: 0.3, accel: 0.3, braking: 0.15 },
    touge: { handling: 0.45, accel: 0.25, braking: 0.2, speed: 0.1 },
    dirt: { offroad: 0.4, handling: 0.25, accel: 0.2, speed: 0.15 },
    cc: { offroad: 0.5, accel: 0.2, speed: 0.15, handling: 0.15 },
    drift: { handling: 0.5, accel: 0.5 },
    drag: { accel: 0.4, launch: 0.35, speed: 0.25 },
    all: { speed: 0.2, handling: 0.2, accel: 0.2, launch: 0.1, braking: 0.1, offroad: 0.2 },
  };
  const metaState = { race: 'all', cls: 'all', type: '', yFrom: '', yTo: '', shown: 30 };

  function statScore(c, race) {
    const w = MT_STAT_W[race] || MT_STAT_W.all;
    if (!c.stats) return 0;
    return Object.entries(w).reduce((s, [k, f]) => s + (Number(c.stats[k]) || 0) * f, 0);
  }

  function metaRanking() {
    const { race, cls } = metaState;
    const rows = new Map();
    const row = (id) => {
      if (!rows.has(id)) rows.set(id, { car: BY_ID.get(id), src: new Map(), tunes: [] });
      return rows.get(id);
    };
    // Quellen ohne Klasse (Guides) zählen nur, wenn das Auto serienmäßig nicht über der gewählten Klasse liegt
    const stockFits = (c) => cls === 'all' || CLS_ORDER.indexOf(c.cls) <= CLS_ORDER.indexOf(cls);
    for (const p of META.picks) {
      const c = BY_ID.get(p.car);
      if (!c) continue;
      if (race !== 'all' && !p.race.includes(race)) continue;
      if (p.cls ? cls !== 'all' && p.cls !== cls : !stockFits(c)) continue;
      const r = row(p.car);
      const prev = r.src.get(p.src);
      const classes = new Set(prev ? prev.classes : []);
      if (p.cls) classes.add(p.cls);
      const better = !prev || MT_STRENGTH[p.tier] > MT_STRENGTH[prev.tier];
      r.src.set(p.src, {
        tier: better ? p.tier : prev.tier,
        label: MT_LABEL[better ? p.tier : prev.tier],
        url: (better ? p.url : prev.url) || META.sources[p.src]?.url,
        classes,
      });
    }
    if (TUNES) {
      for (const t of TUNES.tunes) {
        if (!t.carId || !BY_ID.has(t.carId)) continue;
        if (race !== 'all' && !t.types.includes(race)) continue;
        if (cls !== 'all' && t.cls !== cls) continue;
        row(t.carId).tunes.push(t);
      }
    }
    const list = [];
    for (const r of rows.values()) {
      const c = r.car;
      if (metaState.type && c.type !== metaState.type) continue;
      if (metaState.yFrom && !(c.year >= Number(metaState.yFrom))) continue;
      if (metaState.yTo && !(c.year <= Number(metaState.yTo))) continue;
      r.tunes.sort((a, b) => tuneTier(a) - tuneTier(b));
      r.best = r.tunes[0] || null;
      r.lt = r.best ? tuneTier(r.best) : 9;
      if (r.lt <= 4) {
        r.src.set('logikj', {
          tier: r.lt === 1 ? 'meta+' : r.lt === 2 ? 'meta' : 'strong',
          label: TIER_LABEL[r.lt],
          url: TUNES.source,
          classes: new Set(r.tunes.filter((t) => tuneTier(t) === r.lt).map((t) => t.cls).filter(Boolean)),
        });
      }
      r.count = r.src.size;
      r.sum = [...r.src.values()].reduce((s, v) => s + MT_STRENGTH[v.tier], 0);
      r.stat = statScore(c, race);
      list.push(r);
    }
    // Rangfolge: Anzahl Quellen → Stärke der Nennungen → LogikJs Einstufung → Serienwerte
    list.sort((a, b) => b.count - a.count || b.sum - a.sum || a.lt - b.lt || b.stat - a.stat || a.car._d - b.car._d);
    return list;
  }

  function metaResultHtml() {
    const list = metaRanking();
    if (!list.length) return '<div class="empty">Für diese Filter nennt keine Quelle ein Auto, und LogikJs Liste hat keinen passenden Tune.</div>';
    const named = list.filter((r) => r.count > 0);
    const shown = list.slice(0, metaState.shown);
    const srcName = (id) => (id === 'logikj' ? 'LogikJ' : META.sources[id]?.name || id);
    const chip = (id, s) => {
      const k = metaState.cls === 'all' && s.classes.size ? ` · ${[...s.classes].sort((a, b) => CLS_ORDER.indexOf(a) - CLS_ORDER.indexOf(b)).join('/')}` : '';
      return `<a class="mt-src" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${esc(srcName(id))}: ${esc(s.label)}${esc(k)} – Quelle öffnen"><span>${esc(srcName(id))}</span><span class="code-tier ${MT_CLASS[s.tier]}">${esc(s.label)}</span>${k ? `<span class="mt-k">${esc(k.slice(3))}</span>` : ''}</a>`;
    };
    let dividerDone = false;
    const rowHtml = (r, i) => {
      const c = r.car;
      const own = isOwned(c.id);
      const srcs = [...r.src.entries()].sort((a, b) => MT_SRC_ORDER.indexOf(a[0]) - MT_SRC_ORDER.indexOf(b[0]));
      let divider = '';
      if (!r.count && !dividerDone) {
        dividerDone = true;
        divider = '<li class="mt-divider">Ohne Meta-Nennung – nur ein Tune in LogikJs Liste, nach Serienwerten sortiert</li>';
      }
      const t = r.best;
      return `${divider}<li class="panel mt-row${own ? ' owned' : ''}">
        <span class="mt-rank">${i + 1}</span>
        <button type="button" class="code-thumb media" data-code-car="${esc(c.id)}" aria-label="Details: ${esc(carTitle(c))}">${imgHtml(c)}</button>
        <div class="mt-car">
          <b>${esc(`${c.make} ${c.model}`)}</b>
          <span>${esc(c.year)} · ${esc(c.type || '')}</span>
          <span class="code-badges">${classBadge(c)}${own ? `<span class="code-own">${icon('check')}Im Besitz</span>` : ''}</span>
        </div>
        <div class="mt-srcs">
          <span class="mt-count">${r.count ? `${r.count} ${r.count === 1 ? 'Quelle' : 'Quellen'}` : 'keine Meta-Nennung'}</span>
          ${srcs.map(([id, s]) => chip(id, s)).join('')}
        </div>
        <div class="mt-code">
          ${t ? `<button type="button" class="code-copy" data-code-copy="${esc(t.code)}" title="Code kopieren"><span>${esc(t.code)}</span>${icon('copy')}</button>
          <span class="mt-tune">${t.cls && !(t.name || '').includes(t.cls) ? `${esc(t.cls)} · ` : ''}${esc(t.name || 'Tune')}${r.tunes.length > 1 ? ` · +${r.tunes.length - 1} weitere unter „Tune-Codes“` : ''}</span>` : '<span class="mt-tune">Kein passender Tune in LogikJs Liste</span>'}
        </div>
      </li>`;
    };
    return `<p class="code-count"><b>${named.length}</b> ${named.length === 1 ? 'Auto' : 'Autos'} mit Meta-Nennung${list.length > named.length ? ` · ${list.length - named.length} weitere nur mit Tune` : ''} · Rang nach Anzahl Quellen, dann Stärke der Nennung, dann LogikJs Einstufung, bei Gleichstand nach Serienwerten <span class="code-hint">(eigene Gewichtung)</span></p>
      <ol class="mt-list">${shown.map(rowHtml).join('')}</ol>
      ${list.length > shown.length ? `<div class="code-more"><button type="button" class="btn" data-meta-more>Weitere ${Math.min(30, list.length - shown.length)} Autos zeigen (${list.length - shown.length} übrig)</button></div>` : ''}`;
  }

  function tuneMetaView() {
    const types = [...new Set(CARS.map((c) => c.type).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de'));
    const seg = (attr, items, cur) => items.map(([id, name]) => `<button type="button" data-${attr}="${esc(id)}" aria-pressed="${id === cur}">${esc(name)}</button>`).join('');
    const srcLinks = Object.entries(META.sources).map(([, s]) => `<a class="ext" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.name)} ${icon('ext')}</a> (${esc(s.note)})`).join(' · ');
    return {
      lead: 'Meta-Autos finden: Rennart, Klasse, Kategorie und Baujahr wählen – die Autos, die die meisten Quellen als stark führen, mit dem besten passenden Tune-Code.',
      foot: 'Die Recherche ist ein Schnappschuss und aktualisiert sich nicht von selbst – LogikJs Tunes schon (täglich). Quellen überschneiden sich teilweise (fhstats nutzt für R auch arpanjprs Tabelle, fh6meta wertet Noa Miyakos Tabelle aus), „3 Quellen“ heißt also nicht drei unabhängige Tests.',
      src: [],
      html: `
      <div class="panel code-filters">
        <div class="field"><span class="lbl">Rennart</span><span class="seg seg-wrap">${seg('meta-race', RACE_TYPES, metaState.race)}</span></div>
        <div class="field"><span class="lbl">Klasse</span><span class="seg seg-wrap">${seg('meta-cls', [['all', 'Alle'], ...CLS_ORDER.map((k) => [k, k])], metaState.cls)}</span></div>
        <div class="code-row mt-filter-row">
          <div class="field"><label for="metaType">Fahrzeugkategorie</label><select id="metaType"><option value="">Egal</option>${types.map((t) => `<option ${t === metaState.type ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
          <div class="field"><label for="metaYFrom">Baujahr von</label><input id="metaYFrom" type="number" inputmode="numeric" min="1900" max="2100" placeholder="z. B. 1990" value="${esc(metaState.yFrom)}"></div>
          <div class="field"><label for="metaYTo">bis</label><input id="metaYTo" type="number" inputmode="numeric" min="1900" max="2100" placeholder="z. B. 2005" value="${esc(metaState.yTo)}"></div>
        </div>
      </div>
      <div id="metaOut" aria-live="polite">${metaResultHtml()}</div>
      <p class="tune-foot">Recherche vom ${esc(new Date(META.updated).toLocaleDateString('de-DE'))}: ${srcLinks}. Dazu <a class="ext" href="${esc(TUNES ? TUNES.source : '#')}" target="_blank" rel="noopener noreferrer">LogikJs Tune-Tabelle ${icon('ext')}</a> (Top-Pick/Meta/Sehr stark/Stark, aus seiner Liste abgeleitet). Zum Gegenprüfen ohne Übernahme: <a class="ext" href="https://forza.labsgg.com/top-lists" target="_blank" rel="noopener noreferrer">ForzaLabs Top-Lists ${icon('ext')}</a> · <a class="ext" href="https://forzahub.io/" target="_blank" rel="noopener noreferrer">forzahub ${icon('ext')}</a>. Übernommen sind nur die oberen Stufen (Meta+, Meta, Strong bzw. Guide-Empfehlungen), „Offmeta“ und tiefere Stufen nicht.</p>`,
    };
  }

  // ---- Motoren (Engine Swaps): forza.net = welches Auto welchen Motor bekommt, Wiki = Gewicht, Preis, Max-Werte, Upgrades

  const ENG = window.HT_ENGINES && Array.isArray(window.HT_ENGINES.engines) ? window.HT_ENGINES : null;
  const ENG_BY_ID = new Map();
  const ENG_CARS = new Map(); // Motor → [{id, stock}]
  const ENG_WIKI_ONLY = new Map(); // Motor → [carId] (nur im Wiki, bei forza.net nicht)
  const CAR_WIKI_ONLY = new Map(); // Auto → [engId]
  if (ENG) {
    ENG.engines.forEach((e) => { ENG_BY_ID.set(e.id, e); ENG_CARS.set(e.id, []); ENG_WIKI_ONLY.set(e.id, []); });
    for (const [carId, s] of Object.entries(ENG.cars)) {
      if (!BY_ID.has(carId)) continue;
      if (s.stock && ENG_CARS.has(s.stock)) ENG_CARS.get(s.stock).push({ id: carId, stock: true });
      for (const e of s.swaps) if (ENG_CARS.has(e)) ENG_CARS.get(e).push({ id: carId, stock: false });
    }
    for (const [carId, e] of ENG.wikiOnly || []) {
      if (!BY_ID.has(carId) || !ENG_WIKI_ONLY.has(e)) continue;
      ENG_WIKI_ONLY.get(e).push(carId);
      if (!CAR_WIKI_ONLY.has(carId)) CAR_WIKI_ONLY.set(carId, []);
      CAR_WIKI_ONLY.get(carId).push(e);
    }
  }
  const engSwapCount = (carId) => (ENG && ENG.cars[carId] ? ENG.cars[carId].swaps.length : 0);

  // Eigene Notizen je Motor (z. B. zum Sound). Schlüssel ist die Motor-ID aus Name + hp.
  // Ändert ein Daten-Update die hp eines Motors, wandert die Notiz zum gleichnamigen Motor – aber nur, wenn es genau einen gibt.
  function engRemapNotes() {
    if (!ENG) return false;
    const base = (id) => id.replace(/-\d+$/, '');
    let moved = false;
    for (const [id, text] of Object.entries(store.engNotes)) {
      if (ENG_BY_ID.has(id)) continue;
      const hits = ENG.engines.filter((e) => base(e.id) === base(id));
      if (hits.length === 1 && !store.engNotes[hits[0].id]) { store.engNotes[hits[0].id] = text; delete store.engNotes[id]; moved = true; }
    }
    return moved;
  }
  if (engRemapNotes()) save();
  const engNote = (id) => (typeof store.engNotes[id] === 'string' ? store.engNotes[id] : '');
  const engNoteTip = (n) => (n.length > 300 ? n.slice(0, 300) + ' …' : n);
  const engNoteIco = (e) => {
    const n = engNote(e.id);
    return `<span class="eng-note-ico" data-eng-note-ico="${esc(e.id)}" role="img" aria-label="${n ? esc('Notiz: ' + engNoteTip(n)) : ''}" title="${esc(engNoteTip(n))}"${n ? '' : ' hidden'}>${icon('note')}</span>`;
  };
  let engNoteTimer;
  function engSetNote(id, val) {
    // sofort im Speicher (damit ein Neuaufbau nichts verliert), in den Browser-Speicher kurz verzögert
    if (val.trim()) store.engNotes[id] = val; else delete store.engNotes[id];
    const n = engNote(id);
    $$(`[data-eng-note-ico="${id}"]`).forEach((el) => {
      el.hidden = !n;
      el.title = engNoteTip(n);
      el.setAttribute('aria-label', n ? 'Notiz: ' + engNoteTip(n) : '');
    });
    clearTimeout(engNoteTimer);
    engNoteTimer = setTimeout(save, 350);
  }
  const engFlushNote = () => { clearTimeout(engNoteTimer); save(); };
  // Textfeld wächst mit dem Inhalt (für Browser ohne CSS field-sizing)
  const ENG_NOTE_CSS_SIZING = typeof CSS !== 'undefined' && CSS.supports && CSS.supports('field-sizing', 'content');
  const engAutosize = (el) => { if (ENG_NOTE_CSS_SIZING || !el) return; el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; };
  const engAutosizeAll = (root) => { if (!ENG_NOTE_CSS_SIZING && root) $$('textarea.eng-note', root).forEach(engAutosize); };
  const ASP_NAME = { NA: 'Sauger', ST: 'Turbo', TT: 'Biturbo', QT: 'Vierfach-Turbo', PDSC: 'Kompressor', CSC: 'Zentrifugal-Kompressor', E: 'Elektro' };
  const ASP_FILTER = [['NA', 'Sauger'], ['ST', 'Turbo'], ['TT', 'Biturbo'], ['QT', 'Vierfach-Turbo'], ['SC', 'Kompressor'], ['E', 'Elektro'], ['H', 'Hybrid']];
  const LAYOUT_NAME = { Inline: 'Reihe', V: 'V', Flat: 'Boxer', W: 'W', Rotary: 'Wankel', E: 'Elektro' };
  const ENG_COLS = [
    ['name', 'Motor'], ['origin', 'Herkunftsauto'], ['hp', 'hp'], ['nm', 'Nm'], ['kg', 'Gewicht'], ['price', 'Preis'], ['maxHp', 'Max-hp'], ['maxNm', 'Max-Nm'],
  ];
  const engState = { view: 'engine', q: '', asp: '', layout: '', cyl: '', hpFrom: '', hpTo: '', basis: 'stock', sort: 'maxHp', dir: 'desc', open: null, mine: false, carId: null };
  // Sortierung der Motortabelle bleibt gespeichert; Standard: Max-hp, stärkster zuerst
  if (ENG_COLS.some(([k]) => k === store.ui.engSort)) engState.sort = store.ui.engSort;
  if (['asc', 'desc'].includes(store.ui.engDir)) engState.dir = store.ui.engDir;
  const engSaveSort = () => { store.ui.engSort = engState.sort; store.ui.engDir = engState.dir; save(); };
  let engLabels = null; // Auto-Name → ID fürs Suchfeld

  const engAspText = (e) => (e.asp === 'E' ? 'Elektro' : (ASP_NAME[e.asp] || e.asp) + (e.hybrid ? ' + Hybrid' : ''));
  const engBuildText = (e) => (e.layout === 'E' ? 'Elektromotor' : [e.layout ? (LAYOUT_NAME[e.layout] || e.layout) + (e.cyl ? '-' + e.cyl : '') : null, e.disp ? e.disp.replace('L', ' l').replace('.', ',') : null].filter(Boolean).join(' · '));
  const engNum = (n, unit) => (n == null ? '<span class="eng-na">–</span>' : `${fmtN(n)}${unit ? ' ' + unit : ''}`);
  // lowerBetter: beim Gewicht ist weniger besser (grün), mehr schlechter (rot)
  const engDelta = (a, b, unit, lowerBetter = false) => {
    if (a == null || b == null) return '';
    const d = a - b;
    const good = lowerBetter ? d < 0 : d > 0;
    return `<span class="eng-delta ${d === 0 ? '' : good ? 'up' : 'down'}">${d > 0 ? '+' : d < 0 ? '−' : '±'}${fmtN(Math.abs(d))}${unit ? ' ' + unit : ''}</span>`;
  };
  const engStand = () => {
    const d = ENG && ENG.stand ? new Date(ENG.stand + ' UTC') : null;
    return d && !isNaN(d) ? d.toLocaleDateString('de-DE') : ENG && ENG.stand ? ENG.stand : 'unbekannt';
  };
  const engDiffNote = (e) => (e.diff ? `Wiki nennt ${fmtN(e.diff.hp)} hp / ${fmtN(e.diff.nm)} Nm – hier gilt forza.net` : '');

  function engFiltered() {
    const q = fold(engState.q).trim();
    const from = engState.hpFrom === '' ? null : Number(engState.hpFrom);
    const to = engState.hpTo === '' ? null : Number(engState.hpTo);
    const list = ENG.engines.filter((e) => {
      if (q && !fold(`${e.name} ${e.origin ? e.origin.text : ''} ${e.origin && e.origin.carId && BY_ID.has(e.origin.carId) ? carTitle(BY_ID.get(e.origin.carId)) : ''} ${engNote(e.id)}`).includes(q)) return false;
      if (engState.asp) {
        const a = engState.asp;
        if (a === 'H' ? !e.hybrid : a === 'SC' ? !['PDSC', 'CSC'].includes(e.asp) : e.asp !== a) return false;
      }
      if (engState.layout && e.layout !== engState.layout) return false;
      if (engState.cyl && String(e.cyl) !== engState.cyl) return false;
      const hp = engState.basis === 'max' ? e.maxHp : e.hp;
      if ((from != null || to != null) && hp == null) return false;
      if (from != null && hp < from) return false;
      if (to != null && hp > to) return false;
      return true;
    });
    const k = engState.sort;
    const originName = (e) => (e.origin ? (e.origin.carId && BY_ID.has(e.origin.carId) ? carTitle(BY_ID.get(e.origin.carId)) : e.origin.text) : null);
    const val = (e) => (k === 'name' ? e.name : k === 'origin' ? originName(e) : e[k]);
    const dir = engState.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => {
      const x = val(a), y = val(b);
      if (x == null && y == null) return a.hp - b.hp;
      if (x == null) return 1; // fehlende Werte immer ans Ende
      if (y == null) return -1;
      const r = typeof x === 'string' ? x.localeCompare(y, 'de', { numeric: true }) : x - y;
      return r * dir || (b.hp - a.hp);
    });
  }

  // Herkunftsauto: Auto aus der Liste (Klick öffnet das Detailfenster), sonst nur der Wiki-Text
  function engOriginHtml(e) {
    const o = e.origin;
    const oc = o && o.carId ? BY_ID.get(o.carId) : null;
    if (oc) return `<button type="button" class="eng-car-link" data-eng-car="${esc(oc.id)}">${esc(carTitle(oc))}</button>${oc.year ? ` <span class="eng-year">${esc(oc.year)}</span>` : ''}`;
    return o ? esc(o.text) : '<span class="eng-na">–</span>';
  }

  function engCarItem(carId, stock) {
    const c = BY_ID.get(carId);
    if (!c) return '';
    const own = isOwned(carId);
    return `<li>
        <span class="eng-own${own ? ' on' : ''}" title="${own ? 'Im Besitz' : 'Nicht im Besitz'}">${own ? icon('check') : ''}</span>
        ${classBadge(c)}
        <button type="button" class="eng-car-link" data-eng-car="${esc(carId)}">${esc(carTitle(c))} <span class="eng-year">${esc(c.year ?? '')}</span></button>
        ${stock ? '<span class="eng-stock-tag">Serie</span>' : ''}
      </li>`;
  }

  function engDetailHtml(e) {
    const all = ENG_CARS.get(e.id) || [];
    const sorted = all.slice().sort((a, b) => (b.stock - a.stock) || carTitle(BY_ID.get(a.id)).localeCompare(carTitle(BY_ID.get(b.id)), 'de'));
    const cars = engState.mine ? sorted.filter((x) => isOwned(x.id)) : sorted;
    const wikiOnly = (ENG_WIKI_ONLY.get(e.id) || []).filter((id) => !engState.mine || isOwned(id));
    const facts = [
      ['Bauart', engBuildText(e) || '–'],
      ['Aufladung', engAspText(e)],
      ['Lader-Umbau möglich', e.conv && e.conv.length ? e.conv.map((a) => ASP_NAME[a] || a).join(', ') : 'keiner'],
      ['Im Spiel seit', e.series != null ? `Series ${e.series}` : 'unbekannt'],
    ];
    const upg = e.upgrades && e.upgrades.length
      ? `<ul class="eng-upg">${e.upgrades.map(([part, stages]) => `<li><span>${esc(part)}</span><span class="eng-stages">${stages.map((s) => `<i>${esc(s)}</i>`).join('')}</span></li>`).join('')}</ul>`
      : `<p class="hint">${e.asp === 'E' || e.wiki ? 'Laut Wiki keine Motor-Upgrades.' : 'Keine Angabe – der Motor fehlt im Wiki.'}</p>`;
    return `
      <div class="eng-detail-grid">
        <div>
          <div class="info-grid eng-facts">${facts.map(([l, v]) => `<div><span>${l}</span><b>${esc(v)}</b></div>`).join('')}</div>
          <div class="field eng-note-field"><label for="engNoteD">Deine Notiz</label><textarea id="engNoteD" class="eng-note" data-eng-note="${esc(e.id)}" rows="2" placeholder="z. B. Sound, Eindruck, auf welchem Auto ausprobiert …">${esc(engNote(e.id))}</textarea></div>
          ${e.diff ? `<p class="tune-note"><b>Abweichung:</b> ${esc(engDiffNote(e))}.</p>` : ''}
          <h4>Motor-Upgrades <small>(Wiki, englische Bezeichnungen)</small></h4>
          ${upg}
          <p class="hint">Gewicht nach Upgrades: dafür gibt es keine Quelle. „Gewicht“ ist das Motorgewicht ab Werk.${e.wiki ? ` <a class="ext" href="https://forza.fandom.com/wiki/${esc(encodeURIComponent(e.wiki.replace(/ /g, '_')))}" target="_blank" rel="noopener noreferrer">Wiki-Seite ${icon('ext')}</a>` : ''}</p>
        </div>
        <div>
          <div class="eng-cars-head">
            <h4>Autos mit diesem Motor <small>(${cars.length}${engState.mine ? ` von ${all.length}` : ''})</small></h4>
            <label class="code-mine"><input type="checkbox" data-eng-mine ${engState.mine ? 'checked' : ''}> Nur meine Autos</label>
          </div>
          ${cars.length ? `<ul class="eng-cars">${cars.map((x) => engCarItem(x.id, x.stock)).join('')}</ul>` : `<p class="hint">${engState.mine ? 'Keines deiner Autos kann diesen Motor bekommen.' : 'forza.net nennt kein Auto für diesen Motor.'}</p>`}
          ${wikiOnly.length ? `<details class="eng-wiki-only"><summary><span class="warnish">Nur im Wiki gelistet (${wikiOnly.length})</span> – bei forza.net nicht, daher nicht bestätigt</summary><ul class="eng-cars">${wikiOnly.map((id) => engCarItem(id, false)).join('')}</ul></details>` : ''}
        </div>
      </div>`;
  }

  function engTableHtml() {
    const list = engFiltered();
    const head = ENG_COLS.map(([k, l]) => {
      const on = engState.sort === k;
      return `<th scope="col" class="c-${k}" aria-sort="${on ? (engState.dir === 'asc' ? 'ascending' : 'descending') : 'none'}"><button type="button" data-eng-sort="${k}">${l}<span class="eng-arrow">${on ? (engState.dir === 'asc' ? '▲' : '▼') : ''}</span></button></th>`;
    }).join('');
    const rows = list.map((e) => {
      const open = engState.open === e.id;
      return `<tr class="eng-row${open ? ' open' : ''}">
          <th scope="row" class="c-name" data-l=""><button type="button" class="eng-toggle" data-eng-open="${esc(e.id)}" aria-expanded="${open}"><span class="eng-chev">${open ? '▾' : '▸'}</span><span class="eng-name">${esc(e.name)}</span></button>${engNoteIco(e)}<span class="eng-asp">${esc(engAspText(e))}</span></th>
          <td class="c-origin" data-l="Herkunft">${engOriginHtml(e)}</td>
          <td class="c-hp num" data-l="hp">${engNum(e.hp)}${e.diff ? ` <span class="eng-warn" title="${esc(engDiffNote(e))}">!</span>` : ''}</td>
          <td class="c-nm num" data-l="Nm">${engNum(e.nm)}</td>
          <td class="c-kg num" data-l="Gewicht">${engNum(e.kg, 'kg')}</td>
          <td class="c-price num" data-l="Preis">${e.price == null ? '<span class="eng-na">–</span>' : fullCR(e.price)}</td>
          <td class="c-maxHp num" data-l="Max-hp">${engNum(e.maxHp)}</td>
          <td class="c-maxNm num" data-l="Max-Nm">${engNum(e.maxNm)}</td>
        </tr>${open ? `<tr class="eng-detail"><td colspan="8">${engDetailHtml(e)}</td></tr>` : ''}`;
    }).join('');
    const sortSel = `<label class="eng-sort-m">Sortieren <select id="engSortM">${ENG_COLS.flatMap(([k, l]) => [['desc', '↓'], ['asc', '↑']].map(([d, a]) => `<option value="${k}|${d}" ${engState.sort === k && engState.dir === d ? 'selected' : ''}>${l} ${a}</option>`)).join('')}</select></label>`;
    return `<div class="eng-count-row"><p class="code-count"><b>${list.length}</b> von ${ENG.engines.length} Motoren · Zeile anklicken für Upgrades und Autos</p>${sortSel}</div>
      ${list.length ? `<div class="eng-scroll"><table class="eng-table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="empty">Kein Motor passt zu den Filtern.</div>'}`;
  }

  function engCarHtml() {
    const c = engState.carId ? BY_ID.get(engState.carId) : null;
    if (!c) return '<p class="hint">Auto suchen, um alle möglichen Motoren mit dem Serienmotor zu vergleichen.</p>';
    const s = ENG.cars[c.id];
    const stock = s && s.stock ? ENG_BY_ID.get(s.stock) : null;
    const base = stock ? { hp: stock.hp, nm: stock.nm, kg: stock.kg } : { hp: c.specs?.hp ?? null, nm: c.specs?.nm ?? null, kg: null };
    const stockHtml = stock
      ? `<div class="eng-stock-card"><span class="lbl">Serienmotor (forza.net)</span>
          <b>${esc(stock.name)}</b> <span class="eng-asp">${esc(engAspText(stock))}</span>
          <span class="eng-stock-vals">${engNum(stock.hp, 'hp')} · ${engNum(stock.nm, 'Nm')} · ${engNum(stock.kg, 'kg')}</span></div>`
      : `<div class="eng-stock-card"><span class="lbl">Serienmotor</span>
          ${c.specs ? `<b>${esc([c.specs.engine, c.specs.disp ? fmtN(c.specs.disp, 1) + ' l' : null, c.specs.asp].filter(Boolean).join(' · ') || 'Motor')}</b>
          <span class="eng-stock-vals">${engNum(c.specs.hp, 'hp')} · ${engNum(c.specs.nm, 'Nm')} · Gewicht unbekannt</span>
          <span class="hint">forza.net führt den Serienmotor dieses Autos nicht. Werte aus den Wiki-Fahrzeugdaten (Serienzustand, nicht speziell FH6).</span>` : '<span class="hint">Keine Angaben zum Serienmotor.</span>'}</div>`;
    // Sortierung: hp (Serie) oder Max-hp, jeweils stärkster zuerst; fehlende Werte ans Ende
    const byMax = store.ui.engCarSort === 'max';
    const sortKey = byMax ? 'maxHp' : 'hp';
    const bySort = (a, b) => (a[sortKey] == null) - (b[sortKey] == null) || (b[sortKey] ?? 0) - (a[sortKey] ?? 0) || b.hp - a.hp;
    const swaps = (s ? s.swaps : []).map((id) => ENG_BY_ID.get(id)).filter(Boolean).sort(bySort);
    const wikiOnly = (CAR_WIKI_ONLY.get(c.id) || []).map((id) => ENG_BY_ID.get(id)).filter(Boolean).sort(bySort);
    const arrow = (on) => (on ? ' <span class="eng-arrow">▼</span>' : '');
    const row = (e) => `<tr class="eng-cmp-row">
        <th scope="row" data-l=""><button type="button" class="eng-car-link" data-eng-goto="${esc(e.id)}" title="Details zu diesem Motor">${esc(e.name)}</button><span class="eng-asp">${esc(engAspText(e))}</span></th>
        <td class="c-origin" data-l="Herkunft">${engOriginHtml(e)}</td>
        <td class="num" data-l="hp">${engNum(e.hp)} ${engDelta(e.hp, base.hp)}${e.diff ? ` <span class="eng-warn" title="${esc(engDiffNote(e))}">!</span>` : ''}</td>
        <td class="num" data-l="Nm">${engNum(e.nm)} ${engDelta(e.nm, base.nm)}</td>
        <td class="num" data-l="Gewicht">${engNum(e.kg, 'kg')} ${engDelta(e.kg, base.kg, 'kg', true)}</td>
        <td class="num" data-l="Preis">${e.price == null ? '<span class="eng-na">–</span>' : fullCR(e.price)}</td>
        <td class="num" data-l="Max-hp">${engNum(e.maxHp)}</td>
      </tr>
      <tr class="eng-note-row"><td colspan="7"><textarea class="eng-note eng-note-inline" data-eng-note="${esc(e.id)}" rows="1" placeholder="Notiz, z. B. Sound …" aria-label="Notiz zu ${esc(e.name)}">${esc(engNote(e.id))}</textarea></td></tr>`;
    const table = (list) => `<div class="eng-scroll"><table class="eng-table eng-cmp"><thead><tr><th scope="col">Motor</th><th scope="col">Herkunftsauto</th><th scope="col" aria-sort="${byMax ? 'none' : 'descending'}">hp (± Serie)${arrow(!byMax)}</th><th scope="col">Nm (± Serie)</th><th scope="col">Gewicht (± Serie)</th><th scope="col">Preis</th><th scope="col" aria-sort="${byMax ? 'descending' : 'none'}">Max-hp${arrow(byMax)}</th></tr></thead><tbody>${list.map(row).join('')}</tbody></table></div>`;
    return `
      <div class="eng-car-head">
        <button type="button" class="code-thumb media" data-eng-car="${esc(c.id)}" aria-label="Details: ${esc(carTitle(c))}">${imgHtml(c)}</button>
        <div><div class="eyebrow">${esc(c.make)} · ${esc(c.year ?? '')}</div><h3>${esc(c.model)} ${classBadge(c)}</h3>${stockHtml}</div>
      </div>
      ${swaps.length ? `<div class="eng-count-row"><p class="code-count"><b>${swaps.length}</b> mögliche ${swaps.length === 1 ? 'Motor' : 'Motoren'} laut forza.net${base.kg == null ? ' · Gewichtsvergleich nur, wenn das Gewicht des Serienmotors bekannt ist' : ''}</p>
        <span class="eng-carsort"><span class="lbl" id="engCarSortLbl">Sortieren nach</span><span class="seg" role="group" aria-labelledby="engCarSortLbl"><button type="button" data-eng-carsort="hp" aria-pressed="${!byMax}">hp</button><button type="button" data-eng-carsort="max" aria-pressed="${byMax}">Max-hp</button></span></span></div>${table(swaps)}` : '<p class="hint">forza.net nennt für dieses Auto keine Motor-Swaps.</p>'}
      ${wikiOnly.length ? `<details class="eng-wiki-only"><summary><span class="warnish">Nur im Wiki gelistet (${wikiOnly.length})</span> – bei forza.net nicht, daher nicht bestätigt</summary>${table(wikiOnly)}</details>` : ''}
      <p class="hint">Gewicht nach Upgrades: dafür gibt es keine Quelle. Verglichen wird das Motorgewicht ab Werk.</p>`;
  }

  function engResultHtml() {
    return engState.view === 'car' ? engCarHtml() : engTableHtml();
  }

  function openEngines(carId) {
    engState.view = 'car';
    engState.carId = carId;
    store.ui.tuneMode = 'engines';
    save();
    if (detailDlg.open) detailDlg.close();
    if (location.hash === '#tuning') renderTuning();
    else location.hash = '#tuning';
    window.scrollTo(0, 0);
  }

  function tuneEnginesView() {
    const seg = (attr, items, cur) => items.map(([id, name]) => `<button type="button" data-${attr}="${esc(id)}" aria-pressed="${id === cur}">${esc(name)}</button>`).join('');
    const opt = (items, cur) => items.map(([v, l]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(l)}</option>`).join('');
    const layouts = Object.entries(LAYOUT_NAME).filter(([k]) => ENG.engines.some((e) => e.layout === k));
    const cyls = [...new Set(ENG.engines.map((e) => e.cyl).filter((n) => n != null))].sort((a, b) => a - b);
    if (!engLabels) { engLabels = new Map(); CARS.forEach((c) => engLabels.set(calcCarLabel(c), c.id)); }
    const car = engState.carId ? BY_ID.get(engState.carId) : null;
    const filters = engState.view === 'car'
      ? `<div class="field"><label for="engCar">Auto</label>
          <div class="calc-car-row">
            <input id="engCar" type="search" list="engCarList" placeholder="Marke oder Modell suchen …" autocomplete="off" value="${car ? esc(calcCarLabel(car)) : ''}">
            ${car ? '<button type="button" class="btn small ghost" data-eng-clear>Leeren</button>' : ''}
          </div>
          <datalist id="engCarList">${CARS.filter((c) => ENG.cars[c.id] || CAR_WIKI_ONLY.has(c.id)).map((c) => `<option value="${esc(calcCarLabel(c))}"></option>`).join('')}</datalist></div>`
      : `<div class="code-row eng-filter-row">
          <div class="field"><label for="engQ">Suche</label><input id="engQ" type="search" placeholder="Motor, Herkunftsauto oder Notiz …" autocomplete="off" value="${esc(engState.q)}"></div>
          <div class="field"><label for="engAsp">Aufladung</label><select id="engAsp"><option value="">Alle</option>${opt(ASP_FILTER, engState.asp)}</select></div>
          <div class="field"><label for="engLayout">Bauart</label><select id="engLayout"><option value="">Alle</option>${opt(layouts, engState.layout)}</select></div>
          <div class="field"><label for="engCyl">Zylinder</label><select id="engCyl"><option value="">Alle</option>${opt(cyls.map((n) => [n, n]), engState.cyl)}</select></div>
        </div>
        <div class="code-row eng-ps-row">
          <div class="field"><label for="engHpFrom">hp von</label><input id="engHpFrom" type="number" inputmode="numeric" min="0" max="5000" placeholder="z. B. 300" value="${esc(engState.hpFrom)}"></div>
          <div class="field"><label for="engHpTo">bis</label><input id="engHpTo" type="number" inputmode="numeric" min="0" max="5000" placeholder="z. B. 600" value="${esc(engState.hpTo)}"></div>
          <div class="field"><span class="lbl">hp-Bereich gilt für</span><span class="seg">${seg('eng-basis', [['stock', 'Serien-hp'], ['max', 'Max-hp']], engState.basis)}</span></div>
        </div>`;
    return {
      lead: 'Motor-Swaps: alle Motoren mit Leistung, Gewicht, Preis und Upgrades – und welche Autos welchen Motor bekommen können.',
      foot: 'forza.net gilt für die Zuordnung Auto ↔ Motor sowie hp und Nm. Gewicht, Preis, Max-Werte und Upgrades stammen aus dem Forza-Wiki. Leistung in hp wie in den Quellen, Drehmoment und Gewicht umgerechnet von lb-ft und lb. Weichen die Quellen ab, steht ein gelbes Ausrufezeichen dabei. Beides wird täglich neu eingelesen.',
      src: [],
      html: `
      <div class="panel code-filters">
        <div class="field"><span class="lbl">Ansicht</span><span class="seg">${seg('eng-view', [['engine', 'Nach Motor'], ['car', 'Nach Auto']], engState.view)}</span></div>
        ${filters}
      </div>
      <div id="engOut" aria-live="polite">${engResultHtml()}</div>
      <p class="tune-foot">Quellen: <a class="ext" href="${esc(ENG.sources.forza)}" target="_blank" rel="noopener noreferrer">forza.net Engine-Swap-Liste ${icon('ext')}</a> (Stand ${esc(engStand())}) · <a class="ext" href="${esc(ENG.sources.wiki)}" target="_blank" rel="noopener noreferrer">Forza-Wiki: Engine Swap ${icon('ext')}</a> und die einzelnen Motorseiten.</p>`,
    };
  }

  // ---- Gerüst

  const TUNE_MODES = [['problem', 'Problem lösen'], ['lookup', 'Nachschlagen'], ['calc', 'Rechner'], ['codes', 'Tune-Codes'], ['meta', 'Meta-Autos'], ['engines', 'Motoren']];

  function renderTuning(focusSel) {
    const v = $('#view-tuning');
    if (!TUNE) {
      v.innerHTML = '<div class="empty">Die Inhalte der Tuning-Hilfe fehlen (<code>app/tuning-daten.js</code>).</div>';
      return;
    }
    const modes = TUNE_MODES.filter(([m]) => m === 'lookup' || (m === 'problem' && TUNE.problems) || (m === 'calc' && TUNE.calc) || (m === 'codes' && TUNES) || (m === 'meta' && META) || (m === 'engines' && ENG));
    const mode = modes.some(([m]) => m === store.ui.tuneMode) ? store.ui.tuneMode : modes[0][0];
    const view = mode === 'lookup' ? tuneLookupView() : mode === 'calc' ? tuneCalcView() : mode === 'codes' ? tuneCodesView() : mode === 'meta' ? tuneMetaView() : mode === 'engines' ? tuneEnginesView() : tuneProblemView();
    v.innerHTML = `
      <div class="page-head">
        <div><h1>Tuning-Hilfe</h1><p>${esc(view.lead)}</p></div>
        ${modes.length > 1 ? `<span class="seg seg-wrap tune-modes" role="group" aria-label="Bereich der Tuning-Hilfe">${modes
          .map(([m, name]) => `<button type="button" data-tune-mode="${m}" aria-pressed="${m === mode}">${name}</button>`)
          .join('')}</span>` : ''}
      </div>
      ${view.html}
      <p class="tune-foot">${view.src.length ? `Eigene Texte auf Grundlage von ${tuneSrcLinks(view.src)}. ` : ''}${esc(view.foot)}</p>`;
    if (mode === 'engines') engAutosizeAll(v);
    if (focusSel) { const el = $(focusSel, v); if (el) el.focus(); }
  }

  function initTuningEvents() {
    const v = $('#view-tuning');
    const KEYS = [
      ['tuneMode', 'tuneMode'],
      ['tuneDrive', 'tuneDrive'],
      ['tunePhase', 'tunePhase'],
      ['tuneProb', 'tuneProblem'],
      ['tuneTab', 'tuneTab'],
    ];
    const CALC_KEYS = [['calcDrive', 'drive'], ['calcCls', 'cls'], ['calcUse', 'use']];
    const attr = (k) => 'data-' + k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
    v.addEventListener('click', (e) => {
      for (const [k, uiKey] of KEYS) {
        const b = e.target.closest(`[${attr(k)}]`);
        if (!b) continue;
        const val = b.dataset[k];
        store.ui[uiKey] = val;
        if (k === 'tunePhase') store.ui.tuneProblem = null;
        save();
        renderTuning(`[${attr(k)}="${val}"]`);
        return;
      }
      for (const [k, stKey] of CALC_KEYS) {
        const b = e.target.closest(`[${attr(k)}]`);
        if (!b) continue;
        calcState[stKey] = b.dataset[k];
        renderTuning(`[${attr(k)}="${b.dataset[k]}"]`);
        return;
      }
      // Tune-Codes
      const race = e.target.closest('[data-code-race]');
      if (race) { codeState.race = race.dataset.codeRace; codeState.shown = 30; renderTuning(`[data-code-race="${codeState.race}"]`); return; }
      const cls = e.target.closest('[data-code-cls]');
      if (cls) { codeState.cls = cls.dataset.codeCls; codeState.shown = 30; renderTuning(`[data-code-cls="${codeState.cls}"]`); return; }
      const cp = e.target.closest('[data-code-copy]');
      if (cp) { copyCode(cp.dataset.codeCopy, cp); return; }
      const cc = e.target.closest('[data-code-car]');
      if (cc) { openDetail(cc.dataset.codeCar); return; }
      if (e.target.closest('[data-code-more]')) { codeState.shown += 30; refreshCodes(); return; }
      // Meta-Autos
      const mr = e.target.closest('[data-meta-race]');
      if (mr) { metaState.race = mr.dataset.metaRace; metaState.shown = 30; renderTuning(`[data-meta-race="${metaState.race}"]`); return; }
      const mc = e.target.closest('[data-meta-cls]');
      if (mc) { metaState.cls = mc.dataset.metaCls; metaState.shown = 30; renderTuning(`[data-meta-cls="${metaState.cls}"]`); return; }
      if (e.target.closest('[data-meta-more]')) { metaState.shown += 30; refreshMeta(); return; }
      // Motoren
      const ev = e.target.closest('[data-eng-view]');
      if (ev) { engState.view = ev.dataset.engView; renderTuning(`[data-eng-view="${engState.view}"]`); return; }
      const eb = e.target.closest('[data-eng-basis]');
      if (eb) { engState.basis = eb.dataset.engBasis; renderTuning(`[data-eng-basis="${engState.basis}"]`); return; }
      const es = e.target.closest('[data-eng-sort]');
      if (es) {
        const k = es.dataset.engSort;
        if (engState.sort === k) engState.dir = engState.dir === 'asc' ? 'desc' : 'asc';
        else { engState.sort = k; engState.dir = ['name', 'origin'].includes(k) ? 'asc' : 'desc'; }
        engSaveSort();
        refreshEng(`[data-eng-sort="${k}"]`);
        return;
      }
      const eo = e.target.closest('[data-eng-open]');
      if (eo) { engState.open = engState.open === eo.dataset.engOpen ? null : eo.dataset.engOpen; refreshEng(`[data-eng-open="${eo.dataset.engOpen}"]`); return; }
      const ec = e.target.closest('[data-eng-car]');
      if (ec) { openDetail(ec.dataset.engCar); return; }
      const eg = e.target.closest('[data-eng-goto]');
      if (eg) {
        Object.assign(engState, { view: 'engine', open: eg.dataset.engGoto, q: '', asp: '', layout: '', cyl: '', hpFrom: '', hpTo: '' });
        renderTuning(`[data-eng-open="${eg.dataset.engGoto}"]`);
        const row = $(`[data-eng-open="${eg.dataset.engGoto}"]`, v);
        if (row) row.scrollIntoView({ block: 'start' });
        return;
      }
      if (e.target.closest('[data-eng-clear]')) { engState.carId = null; renderTuning('#engCar'); return; }
      const ecs = e.target.closest('[data-eng-carsort]');
      if (ecs) { store.ui.engCarSort = ecs.dataset.engCarsort; save(); refreshEng(`[data-eng-carsort="${store.ui.engCarSort}"]`); return; }
      if (e.target.closest('[data-calc-clear]')) {
        calcState.carId = null;
        renderTuning('#calcCar');
      }
    });
    // Rechner: Zahlenfelder und Auswahl ohne Neuaufbau der Eingaben
    const refreshOut = () => { const out = $('#calcOut'); if (out) out.innerHTML = calcResultHtml(); };
    const refreshCodes = () => { const out = $('#codesOut'); if (out) out.innerHTML = codesResultHtml(); };
    const refreshMeta = () => { const out = $('#metaOut'); if (out) out.innerHTML = metaResultHtml(); };
    const refreshEng = (focusSel) => {
      const out = $('#engOut');
      if (!out) return;
      out.innerHTML = engResultHtml();
      engAutosizeAll(out);
      if (focusSel) { const el = $(focusSel, out); if (el) el.focus(); }
    };
    let codeTimer;
    v.addEventListener('input', (e) => {
      if (e.target.matches('[data-eng-note]')) { engSetNote(e.target.dataset.engNote, e.target.value); engAutosize(e.target); return; }
      if (['codeYFrom', 'codeYTo', 'codeQ'].includes(e.target.id)) {
        const k = { codeYFrom: 'yFrom', codeYTo: 'yTo', codeQ: 'q' }[e.target.id];
        codeState[k] = e.target.value.trim();
        codeState.shown = 30;
        clearTimeout(codeTimer);
        codeTimer = setTimeout(refreshCodes, 150);
        return;
      }
      if (['metaYFrom', 'metaYTo'].includes(e.target.id)) {
        metaState[e.target.id === 'metaYFrom' ? 'yFrom' : 'yTo'] = e.target.value.trim();
        metaState.shown = 30;
        clearTimeout(codeTimer);
        codeTimer = setTimeout(refreshMeta, 150);
        return;
      }
      if (['engQ', 'engHpFrom', 'engHpTo'].includes(e.target.id)) {
        engState[{ engQ: 'q', engHpFrom: 'hpFrom', engHpTo: 'hpTo' }[e.target.id]] = e.target.value.trim();
        clearTimeout(codeTimer);
        codeTimer = setTimeout(() => refreshEng(), 150);
        return;
      }
      if (e.target.id === 'engCar') {
        const id = engLabels && engLabels.get(e.target.value.trim());
        if (id) { engState.carId = id; renderTuning('#engCar'); }
        return;
      }
      if (e.target.id === 'calcWeight') { calcState.weight = e.target.value; refreshOut(); }
      else if (e.target.id === 'calcFront') { calcState.front = e.target.value; refreshOut(); }
      else if (e.target.id === 'calcCar') {
        const id = calcLabels && calcLabels.get(e.target.value.trim());
        if (id) { calcSetCar(id); renderTuning('#calcWeight'); }
      }
    });
    v.addEventListener('change', (e) => {
      if (e.target.matches('[data-eng-note]')) { engFlushNote(); return; } // beim Verlassen des Feldes sofort speichern
      if (e.target.id === 'calcTire') { calcState.tire = e.target.value; refreshOut(); }
      if (e.target.id === 'codeType') { codeState.type = e.target.value; codeState.shown = 30; refreshCodes(); }
      if (e.target.id === 'codeMine') { codeState.mine = e.target.checked; codeState.shown = 30; refreshCodes(); }
      if (e.target.id === 'metaType') { metaState.type = e.target.value; metaState.shown = 30; refreshMeta(); }
      if (e.target.id === 'engAsp') { engState.asp = e.target.value; refreshEng(); }
      if (e.target.id === 'engLayout') { engState.layout = e.target.value; refreshEng(); }
      if (e.target.id === 'engCyl') { engState.cyl = e.target.value; refreshEng(); }
      if (e.target.id === 'engSortM') { [engState.sort, engState.dir] = e.target.value.split('|'); engSaveSort(); refreshEng('#engSortM'); }
      if (e.target.matches('[data-eng-mine]')) {
        engState.mine = e.target.checked;
        const out = $('#engOut');
        const det = out && $('.eng-detail td', out);
        if (det && engState.open && ENG_BY_ID.get(engState.open)) { det.innerHTML = engDetailHtml(ENG_BY_ID.get(engState.open)); engAutosizeAll(det); const cb = $('[data-eng-mine]', det); if (cb) cb.focus(); }
      }
    });
    // Pfeiltasten in Reiterleisten (Kategorien, Kurvenphasen)
    v.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const tab = e.target.closest('[role="tab"]');
      const list = tab && tab.closest('[role="tablist"]');
      if (!list) return;
      e.preventDefault();
      const tabs = $$('[role="tab"]', list);
      const i = tabs.indexOf(tab);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
      tabs[next].click();
    });
  }

  // ------------------------------------------------------------ Daten & Backup

  const fmtDateTime = (iso) =>
    iso ? new Date(iso).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'noch nie';

  function openData() {
    const n = Object.keys(store.cars).length;
    const old = !store.lastBackup || Date.now() - new Date(store.lastBackup).getTime() > 14 * 864e5;
    const dlg = $('#dataDlg');
    dlg.innerHTML = `
      <button type="button" class="dlg-close" data-close aria-label="Schließen">${icon('x')}</button>
      <div class="dlg-inner">
        <h2>Daten &amp; Backup</h2>
        <div class="data-block">
          <h3>Deine Sammlung</h3>
          <p>Deine Markierungen (${ownedCount()} im Besitz, ${n} Autos mit Einträgen) sind in <b>diesem Browser</b> gespeichert. Wenn du die Browserdaten löschst oder einen anderen Browser nimmst, sind sie dort nicht da. Ein Backup sichert sie als Datei.</p>
          <p class="${old && n ? 'warn' : ''}">Letztes Backup: ${fmtDateTime(store.lastBackup)}</p>
          <div class="data-row">
            <button type="button" class="btn primary" data-data="export">${icon('download')}Backup speichern</button>
            <button type="button" class="btn" data-data="import">${icon('upload')}Backup laden</button>
          </div>
        </div>
        <div class="data-block">
          <h3>Autoliste</h3>
          <p>${TOTAL} Autos · Stand: ${fmtDateTime(DATA.updated)}<br>
          Quellen: <a class="ext" href="${esc(DATA.sources?.forza || 'https://forza.net/de-DE/fh6cars')}" target="_blank" rel="noopener noreferrer">forza.net ${icon('ext')}</a> und
          <a class="ext" href="${esc(DATA.sources?.wiki || 'https://forza.fandom.com/wiki/Forza_Horizon_6/Cars')}" target="_blank" rel="noopener noreferrer">Forza-Fandom-Wiki ${icon('ext')}</a></p>
          ${ONLINE ? '<p>Die Autoliste wird online täglich automatisch aktualisiert, die News stündlich. Neu laden mit F5. Deine Sammlung bleibt dabei erhalten.</p>' : '<p>Neue Autos holen: im Ordner <code>Horizon Tracker</code> doppelt auf <code>Liste aktualisieren.cmd</code> klicken, danach diese Seite mit F5 neu laden. Deine Sammlung bleibt dabei erhalten.</p>'}
        </div>
      </div>`;
    dlg.showModal();
  }

  function exportBackup() {
    const now = new Date();
    const payload = { app: 'Horizon Tracker', version: 1, exported: now.toISOString(), cars: store.cars, settings: store.settings, engNotes: store.engNotes };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `horizon-tracker-backup-${now.toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    store.lastBackup = now.toISOString();
    save();
    toast('Backup gespeichert (Download-Ordner)');
    if ($('#dataDlg').open) openData();
  }

  function confirmBox(title, text, okLabel) {
    return new Promise((resolve) => {
      const dlg = $('#confirmDlg');
      dlg.innerHTML = `<div class="dlg-inner"><h2 style="font-size:18px">${esc(title)}</h2><p style="color:var(--muted)">${text}</p>
        <div class="dlg-foot"><span class="spacer"></span><button type="button" class="btn ghost" data-c="0">Abbrechen</button><button type="button" class="btn primary" data-c="1">${esc(okLabel)}</button></div></div>`;
      const done = (v) => { dlg.close(); resolve(v); };
      dlg.onclick = (e) => { const b = e.target.closest('[data-c]'); if (b) done(b.dataset.c === '1'); };
      dlg.oncancel = () => resolve(false);
      dlg.showModal();
    });
  }

  async function importBackup(file) {
    let data;
    try { data = JSON.parse(await file.text()); } catch { toast('Die Datei ist kein gültiges Backup.'); return; }
    if (!data || typeof data.cars !== 'object' || Array.isArray(data.cars)) { toast('Die Datei ist kein Horizon-Tracker-Backup.'); return; }
    const entries = Object.entries(data.cars).filter(([, v]) => v && typeof v === 'object');
    const owned = entries.filter(([, v]) => v.owned).length;
    const unknown = entries.filter(([id]) => !BY_ID.has(id)).length;
    // Motor-Notizen gibt es erst in neueren Backups; ältere lassen die vorhandenen Notizen unverändert
    const hasNotes = data.engNotes && typeof data.engNotes === 'object' && !Array.isArray(data.engNotes);
    const notes = hasNotes ? Object.entries(data.engNotes).filter(([, v]) => typeof v === 'string' && v.trim()) : [];
    const notesTxt = (n) => `${n} Motor-${n === 1 ? 'Notiz' : 'Notizen'}`;
    const ok = await confirmBox(
      'Backup laden?',
      `Backup vom ${esc(fmtDateTime(data.exported))}: ${owned} Autos im Besitz, ${entries.length} Autos mit Einträgen${unknown ? ` (davon ${unknown} nicht in der aktuellen Liste)` : ''}${hasNotes ? `, ${notesTxt(notes.length)}` : ''}.<br><br>Deine aktuelle Sammlung (${ownedCount()} im Besitz${hasNotes ? `, ${notesTxt(Object.keys(store.engNotes).length)}` : ''}) wird dadurch <b>ersetzt</b>.`,
      'Backup laden',
    );
    if (!ok) return;
    store.cars = Object.fromEntries(entries);
    if (hasNotes) { store.engNotes = Object.fromEntries(notes); engRemapNotes(); }
    if (data.settings && typeof data.settings === 'object') store.settings = { ...store.settings, ...data.settings };
    save();
    refreshAllCards();
    renderAll();
    toast('Backup geladen');
    if ($('#dataDlg').open) openData();
  }

  function initDataEvents() {
    $('#openData').addEventListener('click', openData);
    $('#dataDlg').addEventListener('click', (e) => {
      if (e.target === e.currentTarget || e.target.closest('[data-close]')) { e.currentTarget.close(); return; }
      const b = e.target.closest('[data-data]');
      if (!b) return;
      if (b.dataset.data === 'export') exportBackup();
      else if (b.dataset.data === 'import') $('#importFile').click();
    });
    $('#importFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      if (f) importBackup(f);
    });
  }

  // ------------------------------------------------------------ Ansichten & Start

  function showView() {
    const name = (location.hash || '#garage').slice(1);
    const views = ['garage', 'dashboard', 'sammlung', 'season', 'karte', 'tuning'];
    const view = views.includes(name) ? name : 'garage';
    for (const v of views) $(`#view-${v}`).hidden = v !== view;
    $$('.tabs a').forEach((a) => a.classList.toggle('active', a.dataset.view === view));
    // Schmale Fenster: Die Reiterleiste scrollt seitlich – den aktiven Reiter sichtbar halten.
    const bar = $('.tabs');
    const act = $('.tabs a.active');
    if (act && bar.scrollWidth > bar.clientWidth) {
      const left = act.offsetLeft - bar.offsetLeft;
      if (left < bar.scrollLeft) bar.scrollLeft = left;
      else if (left + act.offsetWidth > bar.scrollLeft + bar.clientWidth) bar.scrollLeft = left + act.offsetWidth - bar.clientWidth;
    }
    if (view === 'dashboard') renderDashboard();
    if (view === 'sammlung') renderSammlung();
    if (view === 'tuning') renderTuning();
    if (view === 'season') openSeason();
    if (view === 'karte') renderKarte();
    if (view === 'garage') renderGarage();
    $('#sidebar').classList.remove('open');
  }

  function renderAll() {
    renderSidebar();
    renderTopProgress();
    renderTray();
    showView();
  }

  initSidebarEvents();
  initGarageEvents();
  initDetailEvents();
  initCompareEvents();
  initDashboardEvents();
  initSammlungEvents();
  initTuningEvents();
  initSeasonEvents();
  initNewsEvents();
  initDataEvents();
  window.addEventListener('hashchange', showView);
  renderAll();
  // News: Zähler sofort aus vorhandenen Daten, dann Season-Daten im Hintergrund nachladen
  renderNewsBadge();
  if (SP) refreshSeason();
  setInterval(renderNewsBadge, 10 * 60 * 1000);
})();
