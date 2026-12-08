/* Horizon Tracker – Season-Daten aus dem Forza-Fandom-Wiki lesen (reine Auswertung, ohne Oberfläche)
   Quelle: Seiten „Forza Horizon 6/Series N“ und „…/Series N/<Season> Season“, Vorlagen
   InfoboxFH6FestivalPlaylist, FH6SeasonSection, FH6FPEvent, FH6FPReward, FH6CarPI.
   Punkte je Aufgabentyp wie in der Wiki-Vorlage FH6FPEvent (5. Parameter überschreibt). */
(function (root) {
  'use strict';

  const SEASONS = [
    { key: 'summer', name: 'Sommer', wiki: 'Summer Season' },
    { key: 'autumn', name: 'Herbst', wiki: 'Autumn Season' },
    { key: 'winter', name: 'Winter', wiki: 'Winter Season' },
    { key: 'spring', name: 'Frühling', wiki: 'Spring Season' },
  ];

  // Aufgabentyp-Kürzel → [Bezeichnung, Standardpunkte] (Reihenfolge wie in der Wiki-Vorlage: erster Treffer gilt)
  const TYPE_TABLE = [
    [['w1', 'w2', 'w3'], 'Wochen-Challenge', 0],
    [['w4'], 'Wochen-Challenge (Abschluss)', 5],
    [['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7'], 'Tages-Challenge', 1],
    [['d8'], 'Alle Tages-Challenges', 1],
    [['pc', 'photo', 'photochallenge'], 'Foto-Challenge', 2],
    [['th', 'hunt', 'treasure', 'treasurehunt'], 'Schatzsuche', 3],
    [['c', 'collect', 'collectables'], 'Sammeln', 3],
    [['el', 'lab', 'eventlab'], 'EventLab', 5],
    [['r', 'remix'], 'Rush Remix', 5],
    [['tr', 'trial', 'thetrial'], 'The Trial', 10],
    [['pg', 'playground', 'games', 'playgroundgames'], 'Playground Games', 3],
    [['sc', 'season', 'seasonal', 'champ', 'road', 'rc', 'road circuit', 'rs', 'road sprint', 'd', 'dirt', 'dc', 'dirt circuit',
      'drs', 'dirt sprint', 'cc', 'cross', 'cross circuit', 'cs', 'cross sprint', 's', 'street', 'dg',
      'exs', 'sps', 'exc', 'spc', 'rrc', 'rrs', 'rdc', 'rdrs', 'rcc', 'rcs', 'rss'], 'Meisterschaft', 5],
    [['sp', 'stunt', 'stuntparty'], 'Stunt Party', 2],
    [['ta', 'wtac', 'time', 'attack', 'timeattack'], 'Time Attack', 2],
    [['da', 'driftattack'], 'Drift Attack', 2],
    [['dm', 'drag', 'dragmeet'], 'Drag Meet', 2],
    [['j', 'job'], 'Job', 2],
    [['st', 'trap', 'speedtrap', 'hst', 'rst'], 'Speed Trap', 2],
    [['sz', 'zone', 'speedzone', 'hsz', 'rsz'], 'Speed Zone', 2],
    [['ds', 'danger', 'sign', 'dangersign', 'hds', 'rds'], 'Danger Sign', 2],
    [['tb', 'trail', 'trailblazer', 'htb', 'rtb'], 'Trailblazer', 2],
    [['dz', 'drift', 'driftzone', 'hdz', 'rdz'], 'Drift Zone', 2],
    [['hp', 'play', 'horizonplay'], 'Horizon Play', 2],
    [['hd', 'drifto', 'horizondrift'], 'Horizon Drift', 2],
    [['tg', 'touge', 'tougebattle'], 'Touge Battle', 2],
    [['e', 'elim', 'eliminator'], 'Eliminator', 2],
    [['hs', 'hide'], 'Hide & Seek', 2],
    [['m', 'month', 'monthly', 'rivals'], 'Rivals (monatlich)', 1],
    [['test'], 'Testfahrt', null],
  ];
  const TYPES = new Map();
  for (const [codes, label, pts] of TYPE_TABLE) for (const c of codes) if (!TYPES.has(c)) TYPES.set(c, { label, pts });

  // Fahrzeugbeschränkungen (Vorlage FH6CarPI, 2. Parameter)
  const RESTRICT = {
    ag: 'Anything Goes', b: 'Buggies', cc: 'Cult Cars', cm: 'Classic Muscle', crc: 'Classic Racers', crl: 'Classic Rally',
    csc: 'Classic Sports Cars', ecd: 'Eclectic Domestics', dc: 'Drift Cars', ett: 'Extreme Track Toys', gtc: 'GT Cars',
    h: 'Hypercars', hh: 'Hot Hatch', mm: 'Modern Muscle', mr: 'Modern Rally', msp: 'Modern Sports Cars', msu: 'Modern Super Cars',
    mss: 'Modern Super Saloons', o: 'Offroad', p4: "Pickups & 4x4's", rac: 'Rods and Customs', rc: 'Rare Classics',
    rhh: 'Retro Hot Hatch', ram: 'Rally Monsters', rem: 'Retro Muscle', rra: 'Retro Rally', rrc: 'Retro Racers',
    rss: 'Retro Super Saloons', rsp: 'Retro Sports Cars', rsu: 'Retro Super Cars', sgt: 'Super GT', shh: 'Super Hot Hatch',
    suh: 'Sports Utility Heroes', tt: 'Track Toys', ub: 'Unlimited Buggies', uh: 'Utility Heroes', uo: 'Unlimited Offroad', utv: "UTV's",
  };
  const PI_CLASS = { 400: 'D', d: 'D', 500: 'C', c: 'C', 600: 'B', b: 'B', 700: 'A', a: 'A', 800: 'S1', s1: 'S1', 900: 'S2', s2: 'S2', 998: 'R', r: 'R', 999: 'X', x: 'X' };

  // Belohnungsarten (Vorlage FH6FPReward, 1. Parameter)
  const REWARD_TAG = { car: 'Auto', htf: 'Hard to Find', ex: 'Exklusiv', v: 'Wertvoll', exgift: 'Exklusiv' };

  const MONTHS = { january: 0, february: 1, march: 2, april: 3, may: 4, june: 5, july: 6, august: 7, september: 8, october: 9, november: 10, december: 11 };
  // „December 10, 2026“ → Zeitpunkt des Wechsels: 14:30 UTC (laut Guides; das Wiki nennt nur das Datum)
  function parseDate(s) {
    const m = String(s || '').trim().match(/^([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/);
    if (!m || !(m[1].toLowerCase() in MONTHS)) return null;
    return Date.UTC(Number(m[3]), MONTHS[m[1].toLowerCase()], Number(m[2]), 14, 30);
  }

  // ---- Vorlagen zerlegen (verschachtelte {{ }} und [[ ]] werden beachtet)

  function readTemplate(text, start) {
    // start zeigt auf „{{“
    let i = start + 2, depthT = 1, depthL = 0, cur = '';
    const parts = [];
    while (i < text.length) {
      const two = text.substr(i, 2);
      if (two === '{{') { depthT++; cur += two; i += 2; continue; }
      if (two === '}}') {
        depthT--;
        if (depthT === 0) { parts.push(cur); i += 2; break; }
        cur += two; i += 2; continue;
      }
      if (two === '[[') { depthL++; cur += two; i += 2; continue; }
      if (two === ']]') { depthL = Math.max(0, depthL - 1); cur += two; i += 2; continue; }
      if (text[i] === '|' && depthT === 1 && depthL === 0) { parts.push(cur); cur = ''; i++; continue; }
      cur += text[i]; i++;
    }
    const name = (parts.shift() || '').trim();
    const pos = [];
    const named = {};
    for (const p of parts) {
      const m = p.match(/^\s*([A-Za-z0-9_ ]+?)\s*=([\s\S]*)$/);
      // „6 = Drive“ ist benannt; Text mit „=“ in Beschreibungen kommt praktisch nicht vor
      if (m && !/[{[]/.test(m[1])) named[m[1].trim()] = m[2].trim();
      else pos.push(p.trim());
    }
    return { name, pos, named, end: i };
  }

  function findTemplates(text, name) {
    const out = [];
    const low = name.toLowerCase();
    let i = 0;
    while ((i = text.indexOf('{{', i)) >= 0) {
      const t = readTemplate(text, i);
      if (t.name.toLowerCase() === low) { out.push({ ...t, start: i }); i = t.end; }
      else i += 2;
    }
    return out;
  }

  // Infobox-Felder („|key = wert“ je Zeile)
  function infobox(text) {
    const t = findTemplates(text, 'InfoboxFH6FestivalPlaylist')[0];
    return t ? t.named : {};
  }

  // ---- Inline-Wikitext → Bausteine; ctx liefert esc, carHtml(target, year, text), classBadge(cls)

  function inline(text, ctx) {
    let s = String(text || '').replace(/<!--[\s\S]*?-->/g, '');
    let out = '';
    let i = 0;
    while (i < s.length) {
      if (s.startsWith('{{', i)) {
        const t = readTemplate(s, i);
        out += templateHtml(t, ctx);
        i = t.end;
        continue;
      }
      if (s.startsWith('[[', i)) {
        const end = s.indexOf(']]', i);
        if (end < 0) { out += ctx.esc(s.slice(i)); break; }
        const inner = s.slice(i + 2, end);
        i = end + 2;
        if (/^(File|Image|Category):/i.test(inner)) continue;
        const [target, label] = inner.split('|');
        const shown = (label ?? target).replace(/^:/, '');
        // Baujahr direkt davor („1995 [[Volkswagen Corrado VR6]]“) hilft bei gleichnamigen Wiki-Seiten
        const yearMatch = out.match(/(\d{4})\s*$/);
        out += ctx.carHtml(target.trim(), yearMatch ? Number(yearMatch[1]) : null, shown);
        continue;
      }
      if (s.startsWith("'''", i)) {
        const end = s.indexOf("'''", i + 3);
        if (end > 0) { out += '<b>' + inline(s.slice(i + 3, end), ctx) + '</b>'; i = end + 3; continue; }
      }
      if (s.startsWith("''", i)) {
        const end = s.indexOf("''", i + 2);
        if (end > 0) { out += '<i>' + inline(s.slice(i + 2, end), ctx) + '</i>'; i = end + 2; continue; }
      }
      // normaler Text bis zum nächsten Sonderzeichen
      let j = i + 1;
      while (j < s.length && !['{{', '[[', "''"].some((k) => s.startsWith(k, j))) j++;
      out += ctx.esc(s.slice(i, j).replace(/<br\s*\/?>/gi, ' ').replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, ''));
      i = j;
    }
    return out;
  }

  function fmt(n, d) { return Number(n).toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d }); }

  function templateHtml(t, ctx) {
    const n = t.name.toLowerCase();
    if (n === 'fh6carpi') {
      const cls = PI_CLASS[String(t.pos[0] || '').toLowerCase()] || null;
      const rest = RESTRICT[String(t.pos[1] || '').toLowerCase()] || '';
      return `<span class="se-req">${cls ? ctx.classBadge(cls) : ''}${rest ? `<span class="se-rest">${ctx.esc(rest)}</span>` : ''}</span>`;
    }
    if (n === 'distance') {
      const v = Number(t.pos[0]);
      const unit = (t.pos[1] || 'ft').toLowerCase();
      if (!Number.isFinite(v)) return '';
      const m = unit === 'ft' ? v * 0.3048 : v;
      return ctx.esc(`${fmt(m, 0)} m (${fmt(v, 0)} ${unit})`);
    }
    if (n === 'speed') {
      const v = Number(t.pos[0]);
      return Number.isFinite(v) ? ctx.esc(`${fmt(v * 1.609344, 0)} km/h (${fmt(v, 1)} mph)`) : '';
    }
    if (n === 'fh6fpreward') return rewardHtml(t, ctx);
    if (n === 'fh6fppoints' || n === 'points') return ctx.esc(t.pos[0] || '');
    // unbekannte Vorlage: letzter Positionsparameter als Text, sonst nichts
    return t.pos.length ? inline(t.pos[t.pos.length - 1], ctx) : '';
  }

  // Belohnung als HTML; Autos werden über ctx.carHtml mit der Garage verknüpft
  function rewardHtml(t, ctx) {
    const kind = String(t.pos[0] || '').toLowerCase();
    const img = t.pos[1] || '';
    const label = t.pos[2] || '';
    if (['car', 'htf', 'ex', 'v'].includes(kind)) {
      const link = label.match(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/);
      const target = link ? link[1].trim() : img.trim();
      const shown = link ? (link[2] || link[1]).trim() : label || img;
      return `<span class="se-reward">${ctx.carHtml(target, null, shown, true)}${REWARD_TAG[kind] ? `<span class="se-tag">${ctx.esc(REWARD_TAG[kind])}</span>` : ''}</span>`;
    }
    if (kind === 'cr' || kind === 'credits') return `<span class="se-reward">${ctx.esc((label || '?') + ' CR')}</span>`;
    if (['w', 'ws', 'wheelspin'].includes(kind)) return `<span class="se-reward">${ctx.esc(label ? label + ' Wheelspins' : 'Wheelspin')}</span>`;
    if (['sw', 'super', 'superwheelspin'].includes(kind)) return `<span class="se-reward">${ctx.esc(label ? label + ' Super Wheelspins' : 'Super Wheelspin')}</span>`;
    const kinds = { avatar: 'Kleidung', item: 'Kleidung', clothes: 'Kleidung', clothing: 'Kleidung', hat: 'Kleidung', boots: 'Kleidung', top: 'Kleidung', hands: 'Kleidung', emote: 'Emote', h: 'Hupe', horn: 'Hupe', l: 'Forza Link', link: 'Forza Link', song: 'Song', livery: 'Lackierung' };
    return `<span class="se-reward">${inline(label || img || '?', ctx)}${kinds[kind] ? `<span class="se-tag">${ctx.esc(kinds[kind])}</span>` : ''}</span>`;
  }

  // ---- Series-Seite

  function parseSeries(text) {
    const ib = infobox(text);
    const seasons = findTemplates(text, 'FH6SeasonSection').map((t) => ({
      key: String(t.pos[0] || '').toLowerCase(),
      start: parseDate(t.pos[2]),
      end: parseDate(t.pos[3]),
      total: Number(t.named.total) || null,
    }));
    const rewards = findTemplates(text, 'FH6FPEvent')
      .filter((t) => ['seriescar', 'seriesgift'].includes(String(t.pos[0]).toLowerCase()))
      .map((t) => ({ points: Number(String(t.pos[1]).replace(/[^\d]/g, '')) || 0, reward: t.pos[2] || '' }));
    // Abschnitt „Evolving World“ bis zur nächsten Hauptüberschrift
    const ew = text.match(/^==\s*Evolving World\s*==\s*$([\s\S]*?)(?=^==[^=]|$(?![\s\S]))/m);
    const quote = findTemplates(text, 'quote')[0];
    return {
      name: ib.name || null,
      start: parseDate(ib.start),
      end: parseDate(ib.end),
      complete: Number(String(ib.complete || '').replace(/[^\d]/g, '')) || null,
      seasons,
      rewards,
      evolving: ew ? ew[1] : '',
      intro: quote ? quote.pos[0] || '' : '',
    };
  }

  // ---- Season-Unterseite

  function parseSeason(text) {
    const ib = infobox(text);
    const lines = text.replace(/<!--[\s\S]*?-->/g, '').split('\n');
    const groups = [];
    const rewards = [];
    let h2 = null;
    let h3 = null;
    let group = null;
    const stopAt = /^(gallery|references|trivia)$/i;
    let stopped = false;
    // Zeilen sammeln, damit Vorlagen über mehrere Zeilen erhalten bleiben
    const body = lines.join('\n');
    const headings = [...body.matchAll(/^(={2,3})\s*(.*?)\s*\1\s*$/gm)].map((m) => ({ level: m[1].length, title: m[2], index: m.index }));
    const events = findTemplates(body, 'FH6FPEvent');
    let hi = 0;
    for (const ev of events) {
      while (hi < headings.length && headings[hi].index < ev.start) {
        const h = headings[hi++];
        if (h.level === 2) { h2 = h.title; h3 = null; if (stopAt.test(h2)) stopped = true; }
        else h3 = h.title;
        group = null;
      }
      if (stopped) break;
      const code = String(ev.pos[0] || '').toLowerCase();
      if (code === 'seasoncar' || code === 'seasongift') {
        rewards.push({ points: Number(String(ev.pos[1]).replace(/[^\d]/g, '')) || 0, reward: ev.pos[2] || '' });
        continue;
      }
      const type = TYPES.get(code) || { label: code || 'Aufgabe', pts: null };
      const over = ev.pos[4] ?? ev.named['5'];
      const points = over != null && String(over).trim() !== '' && Number.isFinite(Number(over)) ? Number(over) : type.pts;
      if (!group) { group = { h2, h3, tasks: [] }; groups.push(group); }
      group.tasks.push({
        code,
        label: type.label,
        name: ev.pos[1] || '',
        desc: ev.pos[2] || '',
        reward: ev.pos[3] || '',
        points: code === 'test' ? null : points,
        key: `${code}|${(ev.pos[1] || '').trim()}|${(ev.pos[2] || '').trim()}`,
      });
    }
    return {
      name: ib.name || null,
      start: parseDate(ib.start),
      end: parseDate(ib.end),
      total: Number(ib.total) || null,
      complete: Number(ib.complete) || null,
      rewards,
      groups,
    };
  }

  // ---- Block-Wikitext (Evolving World) → HTML: Überschriften, Listen, einfache Tabellen, Absätze

  function blockHtml(text, ctx, headingMap) {
    const lines = String(text || '').replace(/<!--[\s\S]*?-->/g, '').split('\n');
    let html = '';
    let listDepth = 0;
    const closeLists = (to = 0) => { while (listDepth > to) { html += '</li></ul>'; listDepth--; } };
    for (let k = 0; k < lines.length; k++) {
      const line = lines[k];
      const h = line.match(/^(={3,5})\s*(.*?)\s*\1\s*$/);
      if (h) {
        closeLists();
        const title = headingMap?.[h[2]] || h[2];
        html += `<h${h[1].length + 1} class="se-h">${inline(title, ctx)}</h${h[1].length + 1}>`;
        continue;
      }
      const li = line.match(/^(\*+)\s*(.*)$/);
      if (li) {
        const d = li[1].length;
        if (d > listDepth) { while (listDepth < d) { html += '<ul><li>'; listDepth++; } }
        else { closeLists(d); html += '</li><li>'; }
        html += inline(li[2], ctx);
        continue;
      }
      if (/^\{\|/.test(line)) {
        closeLists();
        // einfache Tabelle bis „|}“
        const rows = [[]];
        while (++k < lines.length && !/^\|\}/.test(lines[k])) {
          const l = lines[k];
          if (/^\|-/.test(l)) { rows.push([]); continue; }
          if (/^[|!]/.test(l)) {
            for (const cell of l.slice(1).split(/\|\||!!/)) {
              const c = cell.replace(/^[^|[{]*?style="[^"]*"\s*\|/, '').trim();
              rows[rows.length - 1].push(c);
            }
          }
        }
        const body = rows.filter((r) => r.length);
        if (body.length) {
          html += '<div class="se-tablewrap"><table class="se-table">' + body
            .map((r, ri) => '<tr>' + r.map((c) => (ri === 0 ? `<th>${inline(c, ctx)}</th>` : `<td>${inline(c, ctx)}</td>`)).join('') + '</tr>')
            .join('') + '</table></div>';
        }
        continue;
      }
      if (!line.trim() || /^\[\[(File|Image):/i.test(line.trim())) { closeLists(); continue; }
      closeLists();
      html += `<p>${inline(line, ctx)}</p>`;
    }
    closeLists();
    return html;
  }

  const api = { SEASONS, TYPES, parseDate, readTemplate, findTemplates, parseSeries, parseSeason, inline, blockHtml, rewardHtml };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HT_SEASON_PARSE = api;
})(typeof window !== 'undefined' ? window : globalThis);
