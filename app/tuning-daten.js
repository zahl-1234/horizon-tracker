/* Horizon Tracker – Inhalte der Tuning-Hilfe (Etappe 1: Nachschlagen)
   Eigene Texte auf Grundlage von forza.guide und forzatune.com (siehe SOURCES).
   Bewusst ohne Zahlenwerte: Startwerte kommen erst mit dem Rechner.
   Felder je Einstellung:
     name, what            – Name wie im deutschen Spielmenü, was sie bewirkt
     up / down             – [Beschriftung, Wirkung] in beide Richtungen
     tips                  – typische Fehler und Hinweise
     uses                  – Hinweise je Einsatz, nur wo es abweicht
                             { t: Einsatz, text, src: [...], derived: true = meine Ableitung }
     note                  – wo sich die Quellen widersprechen
     src                   – Grundlage des Abschnitts */
window.HT_TUNING = {
  sources: {
    fg: { name: 'forza.guide', url: 'https://forza.guide/' },
    ft: { name: 'forzatune.com', url: 'https://forzatune.com/guide/the-fully-updated-forza-tuning-guide/' },
    gw: { name: 'Gameswelt (Drift-Tuning FH6)', url: 'https://www.gameswelt.de/forza-horizon-6/special/so-stellt-ihr-das-ideale-drift-tuning-ein-333723' },
    fm: { name: 'fh6meta.com', url: 'https://fh6meta.com/guide/tuning?lang=de' },
  },

  /* Etappe 2: Problem → Lösung
     Karten von forza.guide (Reihenfolge laut Seite: wirksamste Stellschraube zuerst),
     dazu die Prüfreihenfolge von fh6meta zum Vergleich (fh6meta nennt keine Richtungen).
     Karten mit derived: true gibt es nur bei fh6meta – die Richtungen dort sind abgeleitet.
     Schritt-Felder: set (Einstellung), dir (Richtung), why (kurzer Grund),
       drives (nur bei diesen Antrieben: fwd/rwd/awd), src, note (Quellen uneinig), derived. */
  problems: {
    drives: [
      { id: 'fwd', name: 'Frontantrieb' },
      { id: 'rwd', name: 'Heckantrieb' },
      { id: 'awd', name: 'Allrad' },
    ],
    phases: [
      { id: 'bremsen', name: 'Bremsen' },
      { id: 'einlenken', name: 'Einlenken' },
      { id: 'mitte', name: 'Kurvenmitte' },
      { id: 'ausgang', name: 'Herausbeschleunigen' },
      { id: 'schnell', name: 'Schnelle Kurven' },
      { id: 'wellen', name: 'Wellen & Richtungswechsel' },
    ],
    cards: [
      {
        id: 'b1', phases: ['bremsen'], src: ['fg'],
        title: 'Taucht beim Bremsen vorne stark ein',
        symptom: 'Die Front taucht beim Bremsen tief ein, das Auto wird beim Anbremsen unruhig.',
        steps: [
          { set: 'Druckstufe vorne', dir: 'härter', why: 'bremst das Eintauchen der Front' },
          { set: 'Federn vorne', dir: 'härter', why: 'die Front trägt die Bremslast besser' },
          { set: 'Zugstufe vorne', dir: 'härter', why: 'die Front kommt nach dem Bremsen ruhiger zurück' },
        ],
      },
      {
        id: 'o1', phases: ['bremsen', 'einlenken'], src: ['fg'],
        title: 'Heck bricht beim Anbremsen oder Gaswegnehmen aus',
        symptom: 'Wenn du in die Kurve hineinbremst oder vom Gas gehst, dreht das Heck weg.',
        steps: [
          { set: 'Differenzial: Verzögerung hinten', dir: 'erhöhen', why: 'das Heck bleibt beim Gaswegnehmen stabiler', drives: ['rwd', 'awd'] },
          { set: 'Stabilisator hinten', dir: 'weicher', why: 'die Hinterachse hält länger' },
          { set: 'Bremsbalance', dir: 'mehr nach vorne', why: 'weniger Bremslast hinten, das Heck bleibt ruhig' },
          { set: 'Federn hinten', dir: 'weicher', why: 'mehr Grip hinten' },
          { set: 'Zugstufe vorne', dir: 'härter', why: 'die Front dreht weniger aggressiv ein' },
          {
            set: 'Sturz', dir: 'vorne negativer als hinten', why: 'laut forza.guide ruhigeres Einlenken',
            note: 'forzatune und dein Nachschlage-Teil sagen: Mehr negativer Sturz gibt einer Achse mehr Seitenhalt. Danach würde mehr negativer Sturz vorne das Heck eher unruhiger machen. Beides testen.',
          },
        ],
        fh6meta: ['Bremsbalance', 'Differenzial: Verzögerung hinten', 'Stabilisator hinten', 'Federn'],
      },
      {
        id: 'u1', phases: ['einlenken'], src: ['fg'],
        title: 'Untersteuert beim Einlenken',
        symptom: 'Beim Anbremsen und Einlenken dreht das Auto nicht ein, die Vorderräder fühlen sich tot an.',
        steps: [
          { set: 'Stabilisator vorne', dir: 'weicher', why: 'die Vorderachse hält in der Kurve länger' },
          { set: 'Federn vorne', dir: 'weicher', why: 'mehr Grip vorne beim Einlenken' },
          { set: 'Zugstufe vorne', dir: 'weicher', why: 'das Auto dreht williger ein' },
          { set: 'Bremsbalance', dir: 'mehr nach hinten', why: 'das Heck hilft beim Eindrehen unter Bremse' },
          { set: 'Differenzial: Verzögerung hinten', dir: 'senken', why: 'das Auto dreht beim Gaswegnehmen williger ein', drives: ['rwd', 'awd'], group: 'decel' },
          { set: 'Differenzial: Verzögerung vorne', dir: 'senken', why: 'die Front dreht beim Gaswegnehmen williger ein', drives: ['fwd'], src: ['ft'], group: 'decel' },
          { set: 'Nachlauf', dir: 'mehr', why: 'mehr Sturz am kurvenäußeren Vorderrad beim Einlenken' },
          {
            set: 'Sturz', dir: 'vorne weniger negativ als hinten', why: 'laut forza.guide williger beim Einlenken',
            note: 'forzatune und dein Nachschlage-Teil sagen: Mehr negativer Sturz gibt einer Achse mehr Seitenhalt. Danach wäre vorne mehr negativer Sturz die Lösung. Beides testen.',
          },
        ],
        fh6meta: ['Stabilisator vorne', 'Zugstufe vorne', 'Bremsbalance', 'Differenzial: Verzögerung'],
      },
      {
        id: 'u2', phases: ['mitte'], src: ['fg'],
        title: 'Schiebt in der Kurvenmitte',
        symptom: 'Bei gleichmäßigem Gas schiebt das Auto über die Vorderräder nach außen, die Front beißt nicht.',
        steps: [
          { set: 'Stabilisator vorne', dir: 'weicher', why: 'die Vorderachse hält länger' },
          { set: 'Reifendruck vorne', dir: 'senken', why: 'mehr Grip vorne' },
          { set: 'Abtrieb vorne', dir: 'mehr', why: 'mehr Grip vorne – wirkt aber nur bei Tempo' },
          { set: 'Fahrhöhe hinten', dir: 'tiefer', why: 'das Auto dreht williger ein' },
        ],
        fh6meta: ['Stabilisator vorne', 'Reifendruck vorne', 'Sturz', 'Aero-Balance'],
      },
      {
        id: 'o2', phases: ['mitte'], src: ['fg'],
        title: 'Heck rutscht in der Kurvenmitte',
        symptom: 'Bei gleichmäßigem Gas rutscht das Heck immer weiter nach außen.',
        steps: [
          { set: 'Stabilisator hinten', dir: 'weicher', why: 'die Hinterachse hält länger' },
          { set: 'Abtrieb hinten', dir: 'mehr', why: 'mehr Grip hinten bei Tempo' },
          { set: 'Fahrhöhe hinten', dir: 'höher', why: 'mehr Stabilität' },
        ],
      },
      {
        id: 'o4', phases: ['mitte', 'ausgang'], src: ['fg'],
        title: 'Heck kommt plötzlich ohne Vorwarnung',
        symptom: 'Das Heck schnappt schlagartig herum, ohne dass es sich vorher ankündigt.',
        hint: 'Laut forza.guide fast immer ein zu hartes Heck.',
        steps: [
          { set: 'Stabilisator hinten', dir: 'weicher', why: 'die Hinterachse gibt gutmütiger nach' },
          { set: 'Federn hinten', dir: 'weicher', why: 'mehr Grip hinten' },
          { set: 'Zugstufe hinten', dir: 'weicher', why: 'stabileres Heck' },
          { set: 'Druckstufe hinten', dir: 'weicher', why: 'mehr Grip hinten' },
          { set: 'Differenzial: Beschleunigung hinten', dir: 'senken', why: 'die Kraft kommt am Heck sanfter an', drives: ['rwd', 'awd'] },
        ],
      },
      {
        id: 'u3', phases: ['ausgang'], src: ['fg'],
        title: 'Schiebt beim Herausbeschleunigen',
        symptom: 'Beim Gasgeben am Kurvenausgang schiebt die Front nach außen, die Linie wird weit.',
        hint: 'Laut forza.guide häufig bei Allrad und Frontantrieb.',
        steps: [
          { set: 'Differenzial: Beschleunigung vorne', dir: 'senken', why: 'die Vorderräder ziehen weniger geradeaus', drives: ['fwd', 'awd'] },
          { set: 'Federn hinten', dir: 'härter', why: 'das Heck gibt etwas nach, das Auto dreht ein' },
          { set: 'Abtrieb hinten', dir: 'weniger', why: 'weniger Grip hinten, mehr Eindrehen' },
          { set: 'Druckstufe hinten', dir: 'härter', why: 'mehr Eindrehen beim Gasgeben' },
          { set: 'Spur hinten', dir: 'weniger Vorspur', why: 'das Heck wird beweglicher' },
        ],
        fh6meta: ['Differenzial: Beschleunigung vorne', 'Mittenbalance', 'Federn hinten', 'Druckstufe hinten'],
      },
      {
        id: 'o3', phases: ['ausgang'], src: ['fg'],
        title: 'Heck bricht unter Gas aus',
        symptom: 'Beim Gasgeben bricht das Heck aus oder dreht plötzlich weg.',
        hint: 'Laut forza.guide häufig bei starken Hecktrieblern.',
        steps: [
          { set: 'Differenzial: Beschleunigung hinten', dir: 'senken', why: 'die Kraft kommt am Heck sanfter an', drives: ['rwd', 'awd'] },
          { set: 'Federn hinten', dir: 'weicher', why: 'mehr Grip hinten' },
          { set: 'Druckstufe hinten', dir: 'weicher', why: 'mehr Grip beim Herausbeschleunigen' },
          { set: 'Abtrieb hinten', dir: 'mehr', why: 'mehr Grip hinten bei Tempo' },
          { set: 'Spur hinten', dir: 'mehr Vorspur', why: 'stabileres Heck' },
        ],
        fh6meta: ['Differenzial: Beschleunigung hinten', 'Federn hinten', 'Druckstufe hinten', 'Stabilisator hinten'],
      },
      {
        id: 'b5', phases: ['ausgang'], src: ['fg'], drives: ['rwd', 'awd'],
        title: 'Hinterräder drehen am Ausgang durch',
        symptom: 'Beim Herausbeschleunigen drehen die Hinterräder durch, das Auto kommt nicht vom Fleck.',
        hint: 'Laut forza.guide ein Klassiker bei starken Hecktrieblern.',
        steps: [
          { set: 'Differenzial: Beschleunigung hinten', dir: 'senken', why: 'die Kraft kommt sanfter an', drives: ['rwd', 'awd'] },
          { set: 'Federn hinten', dir: 'weicher', why: 'das Heck kann sich setzen, mehr Traktion' },
          { set: 'Druckstufe hinten', dir: 'weicher', why: 'mehr Traktion' },
          { set: 'Abtrieb hinten', dir: 'mehr', why: 'mehr Grip hinten bei Tempo' },
        ],
      },
      {
        id: 'fm-zug', phases: ['ausgang'], src: ['fm'], derived: true,
        title: 'Zu wenig Zug am Ausgang',
        symptom: 'Die Linie stimmt, aber beim Gasgeben fehlen Drehzahl und Zug.',
        steps: [
          { set: 'Achsübersetzung', dir: 'kürzer (höherer Wert)', why: 'mehr Zugkraft in allen Gängen' },
          { set: 'Untere Gänge', dir: 'kürzer', why: 'der Motor bleibt am Ausgang im Leistungsband' },
          { set: 'Differenzial: Beschleunigung', dir: 'etwas mehr Sperre, wenn das kurveninnere Rad durchdreht', why: 'mehr Vortrieb – nur solange das Auto dabei nicht ausbricht oder schiebt' },
        ],
        fh6meta: ['Achsübersetzung', 'Untere Gänge', 'Differenzial: Beschleunigung'],
        warn: 'fh6meta warnt: Zu kurz übersetzt läuft das Auto bei hohem Tempo in den Begrenzer oder verliert Zeit durch zusätzliches Schalten.',
      },
      {
        id: 'u4', phases: ['schnell'], src: ['fg'],
        title: 'Schiebt nur in schnellen Kurven',
        symptom: 'Langsame Kurven passen, in schnellen schiebt das Auto über die Vorderräder.',
        hint: 'Nur mit verstellbaren Aero-Teilen möglich.',
        steps: [
          { set: 'Abtrieb vorne', dir: 'mehr', why: 'mehr Grip vorne bei Tempo' },
          { set: 'Abtrieb hinten', dir: 'weniger', why: 'die Balance verschiebt sich nach vorne' },
        ],
      },
      {
        id: 'fm-schnell', phases: ['schnell'], src: ['fm'], derived: true,
        title: 'Unruhig in schnellen Kurven',
        symptom: 'Das Einlenken passt, aber in langen schnellen Kurven wirkt das Auto schwammig oder hinten leicht.',
        steps: [
          { set: 'Abtrieb hinten', dir: 'mehr', why: 'stabileres Heck bei Tempo' },
          { set: 'Sturz', dir: 'extreme Werte zurücknehmen', why: 'extreme Werte machen das Auto unruhig' },
          { set: 'Zugstufe hinten', dir: 'weicher', why: 'stabileres Heck' },
        ],
        fh6meta: ['Aero-Balance', 'Sturz', 'Zugstufe'],
        warn: 'fh6meta warnt: Zu viel Abtrieb hinten kostet Höchstgeschwindigkeit und Beschleunigung am Ausgang.',
      },
      {
        id: 'b2', phases: ['wellen'], src: ['fg'],
        title: 'Schwimmt und schaukelt nach',
        symptom: 'Das Auto schwingt über Wellen nach und kommt nicht zur Ruhe – die Dämpfer sind zu weich.',
        steps: [
          { set: 'Druckstufe vorne und hinten', dir: 'härter', why: 'das Auto federt kontrollierter ein' },
          { set: 'Zugstufe vorne und hinten', dir: 'härter', why: 'das Auto kommt schneller zur Ruhe' },
          { set: 'Federn', dir: 'härter', why: 'weniger Bewegung insgesamt' },
        ],
      },
      {
        id: 'b3', phases: ['wellen'], src: ['fg'],
        title: 'Springt über Bordsteine und Wellen',
        symptom: 'Das Auto hüpft über Bordsteine oder verliert auf unebenem Belag kurz den Grip.',
        steps: [
          {
            set: 'Druckstufe', dir: 'härter', why: 'so laut forza.guide',
            note: 'forzatune und dein Nachschlage-Teil sagen: Eine zu harte Druckstufe gibt harte Schläge auf Bordsteinen – danach wäre weicher die Lösung. fh6meta prüft die Druckstufe hier ebenfalls zuerst, nennt aber keine Richtung. Beides testen.',
          },
          { set: 'Federn', dir: 'weicher', why: 'schluckt Unebenheiten besser' },
          { set: 'Stabilisatoren', dir: 'weicher', why: 'jedes Rad folgt dem Boden freier' },
          { set: 'Fahrhöhe', dir: 'höher', why: 'mehr Federweg' },
        ],
        fh6meta: ['Druckstufe', 'Federn', 'Stabilisatoren', 'Fahrhöhe', 'Reifendruck'],
        warn: 'fh6meta warnt: Zu weich abgestimmt pendelt das Auto nur langsam wieder ein.',
      },
      {
        id: 'b4', phases: ['wellen'], src: ['fg'],
        title: 'Setzt auf – Federweg am Anschlag',
        symptom: 'Das Auto setzt auf, der Federweg ist am Anschlag, und der Grip bricht plötzlich ein.',
        steps: [
          { set: 'Fahrhöhe', dir: 'höher', why: 'mehr Federweg' },
          { set: 'Federn', dir: 'härter', why: 'das Auto sinkt weniger ein' },
          { set: 'Druckstufe', dir: 'härter', why: 'bremst das Einfedern' },
        ],
      },
      {
        id: 'b6', phases: ['wellen'], src: ['fg'],
        title: 'Träge bei schnellen Richtungswechseln',
        symptom: 'In Schikanen und Wechselkurven reagiert das Auto langsam – es ist zu weich für schnelle Lastwechsel.',
        steps: [
          { set: 'Stabilisatoren vorne und hinten', dir: 'härter', why: 'weniger Seitenneigung' },
          { set: 'Zugstufe vorne und hinten', dir: 'härter', why: 'das Auto kommt schneller zur Ruhe' },
          { set: 'Federn', dir: 'härter', why: 'direktere Reaktion' },
        ],
      },
      {
        id: 'fm-nervoes', phases: ['wellen'], src: ['fm'], derived: true,
        title: 'Nervös bei kleinen Lenkbewegungen',
        symptom: 'Schon kleine Lenkbewegungen bringen das Auto ins Wackeln, es beruhigt sich erst spät.',
        steps: [
          { set: 'Zugstufe und Druckstufe', dir: 'härter', why: 'das Auto kommt schneller zur Ruhe' },
          { set: 'Federn', dir: 'eher härter', why: 'weniger Nachschwingen' },
          { set: 'Stabilisatoren', dir: 'eher härter', why: 'weniger Wanken nach Lenkbewegungen' },
          { set: 'Sturz', dir: 'extreme Werte zurücknehmen', why: 'extreme Werte machen das Auto unruhig' },
        ],
        fh6meta: ['Zugstufe/Druckstufe', 'Federn', 'Stabilisatoren', 'Sturz'],
      },
    ],
  },

  /* Etappe 3: Startwerte-Rechner
     Werte von forza.guide (Hauptquelle), fh6meta als Vergleich (Straße, fast nur S1/800).
     Federn: Formel des forza.guide-Federrechners, per Test ermittelt (45/45 Werte exakt):
       Federrate = (Achslast / 2) · (2π · f)², f vorne/hinten 2,8/2,9 Hz (Straße), 2,0/2,1 Hz (Rally).
     Zeilen: { label, f, r } (vorne/hinten) oder { label, v } (ein Wert);
       range = Bereich der Quelle, fm = fh6meta, note, derived (eigene Ableitung), src. */
  calc: {
    uses: [
      { id: 'strasse', name: 'Straße' },
      { id: 'rally', name: 'Rally/Dirt' },
      { id: 'offroad', name: 'Offroad/Cross Country' },
      { id: 'drift', name: 'Drift' },
      { id: 'drag', name: 'Drag' },
    ],
    // Reifendruck laut forza.guide (psi, für Autos um 3000 lb ≈ 1360 kg); fm = fh6meta-Startbereich in bar
    tires: [
      { id: 'stock', name: 'Stock', psi: 30, fm: '1,7–1,8 bar' },
      { id: 'street', name: 'Street', psi: 30, fm: '1,7–1,8 bar' },
      { id: 'sport', name: 'Sport', psi: 30, fm: null },
      { id: 'semi', name: 'Semi-Slick', psi: 35, fm: '1,9–2,0 bar' },
      { id: 'slick', name: 'Slick', psi: 35, fm: '1,9–2,2 bar' },
      { id: 'superslick', name: 'Super Slick', psi: 35, fm: null },
      { id: 'rally', name: 'Rally', psi: 25, fm: '1,7–1,8 bar' },
      { id: 'offroad', name: 'Off-Road', psi: 15, fm: '1,0 bar' },
      { id: 'drift', name: 'Drift', psi: 35, fm: '1,6–2,2 bar' },
      { id: 'drag', name: 'Drag', psi: null, fm: '1,0 bar' },
    ],
    classes: ['D', 'C', 'B', 'A', 'S1', 'S2', 'R'],

    compute(inp) {
      const de = (n, d = 1) => n.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
      const deg = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + de(Math.abs(n)) + '°';
      const { weight, front, drive, use, tire, cls } = inp;
      const road = use === 'strasse';
      const dirt = use === 'rally' || use === 'offroad';
      const drift = use === 'drift';
      const drag = use === 'drag';
      const tireInfo = this.tires.find((t) => t.id === tire);
      const highClass = ['S1', 'S2', 'R'].includes(cls);
      const fm = (text) => (road ? text : null); // fh6meta-Werte gelten nur für die Straße
      const xfer = dirt ? { derived: true } : {}; // Asphaltwert auf Schotter übertragen
      const XFER_NOTE = 'Für Rally/Offroad nennt die Quelle hier nichts – Asphaltwert übertragen.';
      const sections = [];
      const notes = [];

      // ---- Reifen
      let tireRow;
      if (drag) tireRow = { label: 'Reifendruck', f: 'Maximum', r: 'Minimum', fm: tireInfo?.fm || null, src: ['fg'] };
      else if (drift) {
        tireRow = {
          label: 'Reifendruck', f: 'etwa Serienwert', r: 'Richtung Minimum', fm: tireInfo?.fm || null, src: ['fg', 'gw'],
          note: 'Quellen uneinig: Das Drift-Setup von Gameswelt fährt hinten deutlich mehr Druck als vorne.',
        };
      } else if (!tireInfo) tireRow = { label: 'Reifendruck', v: 'Reifenmischung wählen', src: ['fg'] };
      else if (tireInfo.psi == null) tireRow = { label: 'Reifendruck', v: 'Keine Quellenwerte für diese Mischung', fm: tireInfo.fm, src: ['fg'] };
      else {
        const bar = de(tireInfo.psi * 0.0689476, 2) + ' bar';
        tireRow = {
          label: 'Reifendruck', f: bar, r: bar, fm: tireInfo.fm, src: ['fg'],
          note: 'Quellenwert für Autos um 1360 kg: leichtere Autos etwas weniger, schwerere etwas mehr. Eingestellt wird der Kaltdruck.',
        };
      }
      sections.push({ name: 'Reifen', rows: [tireRow] });

      // ---- Ausrichtung
      const camber = { rwd: [-0.7, -0.3], fwd: [-0.3, -0.7], awd: [-0.5, -0.5] }[drive] || [-0.5, -0.5];
      const align = [];
      if (drift) align.push({ label: 'Sturz', f: deg(-5), r: deg(-1), src: ['fg'] });
      else if (drag) align.push({ label: 'Sturz', f: 'leicht negativ', r: 'leicht positiv', src: ['fg'] });
      else align.push({
        label: 'Sturz', f: deg(camber[0]), r: deg(camber[1]), range: '0° bis −1,0°', fm: fm('−0,6° / −0,3°'), src: ['fg'], ...xfer,
        note: 'Aufteilung nach Antrieb laut forza.guide (Heck: vorne mehr, Front: hinten mehr); Zahlen aus der Mitte des Bereichs.' + (dirt ? ' ' + XFER_NOTE : ''),
      });
      if (drift) align.push({ label: 'Spur', f: '+1,0° (Nachspur)', r: '−0,1° (Vorspur)', range: 'hinten −0,1° bis −0,2°', src: ['fg'], note: 'Vorzeichen wie bei forza.guide – im Spiel an der Wirkung prüfen.' });
      else align.push({ label: 'Spur', f: deg(0), r: deg(0), fm: fm('0,0° / 0,0°'), src: ['fg'] });
      if (drift || drag) align.push({ label: 'Nachlauf', v: 'Maximum', src: ['fg'] });
      else align.push({
        label: 'Nachlauf', v: de(6.5) + '°', range: '6–7°', fm: fm('7,0°'), src: ['fg'], ...xfer,
        note: use === 'offroad' ? 'Buggys und Renntrucks fahren laut forza.guide oft mit 2,0°.' : dirt ? XFER_NOTE : null,
      });
      sections.push({ name: 'Ausrichtung', rows: align });

      // ---- Stabilisatoren (Regler 1–65)
      let arb;
      if (drift) arb = { label: 'Stabilisatoren', f: 'etwa 8', r: 'etwa 8', src: ['fg'] };
      else if (drag) arb = { label: 'Stabilisatoren', f: 'hart', r: 'hart', src: ['fg'] };
      else if (dirt) arb = { label: 'Stabilisatoren', f: 'nahe Minimum', r: 'nahe Minimum', src: ['fg'] };
      else {
        const a = { awd: [1, 65], rwd: [20, 65], fwd: [65, 1] }[drive] || [1, 65];
        arb = {
          label: 'Stabilisatoren', f: String(a[0]), r: String(a[1]), fm: '1 / 65 (vorne 8–10 als Alternative)', src: ['fg'],
          note: drive === 'rwd' ? 'Bei Übersteuern vorne bis 65 erhöhen.' : drive === 'fwd' ? 'Für mehr Tempo am Kurvenausgang hinten bis 65 erhöhen.' : null,
        };
      }
      sections.push({ name: 'Stabilisatoren', rows: [arb] });

      // ---- Federn (kgf/mm)
      const springs = [];
      if (drift) springs.push({ label: 'Federn', f: 'etwa ' + de(400 * 0.017858) + ' kgf/mm', r: 'etwa ' + de(400 * 0.017858) + ' kgf/mm', src: ['fg'] });
      else if (drag) springs.push({ label: 'Federn', f: 'weich', r: 'weich', src: ['fg'] });
      else if (!(weight > 0) || !(front > 0 && front < 100)) springs.push({ label: 'Federn', v: 'Gewicht und Verteilung eintragen', src: ['fg'] });
      else {
        const [hzF, hzR] = dirt ? [2.0, 2.1] : [2.8, 2.9];
        const rate = (axleKg, hz) => ((axleKg / 2) * (2 * Math.PI * hz) ** 2) / 9.80665 / 1000;
        const fShare = front / 100;
        springs.push({
          label: 'Federn', f: de(rate(weight * fShare, hzF), 2) + ' kgf/mm', r: de(rate(weight * (1 - fShare), hzR), 2) + ' kgf/mm',
          fm: fm('hinten ≥ vorne (16 von 18 Setups)'), src: ['fg'],
          note: `Gerechnet wie der Federrechner von forza.guide (${dirt ? 'Rally' : 'Straße'}). Liegt ein Wert außerhalb des Reglers, das nächstmögliche Ende nehmen.` +
            (use === 'offroad' ? ' Für Cross Country nennt forza.guide an anderer Stelle eher harte Federn.' : ''),
        });
      }
      if (road) springs.push({ label: 'Fahrhöhe', v: 'nahe Maximum, danach hinten anpassen', fm: fm('3,0–4,5 cm Unterschied vorne/hinten'), src: ['fg'], note: 'Hinten tiefer: dreht williger ein. Hinten höher: stabiler.' });
      else if (dirt || drag) springs.push({ label: 'Fahrhöhe', v: 'Maximum', src: ['fg'] });
      else springs.push({ label: 'Fahrhöhe', v: 'keine Angabe in den Quellen' });
      sections.push({ name: 'Federn', rows: springs });

      // ---- Dämpfung
      const damp = [];
      if (drift) {
        damp.push({ label: 'Zugstufe', f: 'etwa 4', r: 'etwa 4', src: ['fg'] });
        damp.push({ label: 'Druckstufe', f: 'etwa 4', r: 'etwa 4', src: ['fg'] });
      } else if (drag) {
        damp.push({ label: 'Zugstufe', f: 'weich', r: 'hart', src: ['fg'] });
        damp.push({ label: 'Druckstufe', f: 'hart', r: 'weich', src: ['fg'] });
      } else {
        damp.push({ label: 'Zugstufe', f: de(10), r: de(10), fm: fm('10–13 (hinten eher etwas härter)'), src: ['fg'], ...xfer, note: 'Auf hügeligen Strecken höher.' + (dirt ? ' ' + XFER_NOTE : '') });
        if (dirt) damp.push({ label: 'Druckstufe', f: de(1), r: de(1), src: ['fg'], note: 'Minimum für Rally und Gelände laut forza.guide.' });
        else damp.push({ label: 'Druckstufe', f: de(3), r: de(3), range: '30–50 % der Zugstufe', fm: fm('3,0–3,5'), src: ['fg'] });
      }
      sections.push({ name: 'Dämpfung', rows: damp });

      // ---- Aerodynamik
      let aero;
      if (drag) aero = { label: 'Abtrieb', v: 'Minimum oder Teile entfernen', src: ['fg'] };
      else if (drift) aero = { label: 'Abtrieb', f: 'optional', r: 'egal', src: ['fg'] };
      else {
        let rear;
        if (drive === 'rwd') rear = 'oft Maximum';
        else if (drive === 'fwd') rear = 'Minimum';
        else if (!cls) rear = 'Klasse wählen';
        else rear = ['D', 'C', 'B'].includes(cls) ? 'niedrig bis mittel' : 'mittel bis hoch';
        aero = {
          label: 'Abtrieb', f: 'Maximum', r: rear, fm: fm('Aero-Balance 0,41–0,52'), src: ['fg'], ...xfer,
          note: 'Nur mit verstellbaren Aero-Teilen.' + (drive === 'fwd' ? '' : ' Hinten hoch anfangen und in Schritten von etwa 50 senken.') + (dirt ? ' ' + XFER_NOTE : ''),
        };
      }
      sections.push({ name: 'Aerodynamik', rows: [aero] });

      // ---- Bremsen
      const brakes = [];
      if (drag) brakes.push({ label: 'Bremsbalance', v: 'Standard', src: ['fg'] }, { label: 'Bremsdruck', v: 'Standard', src: ['fg'] });
      else if (drift) brakes.push({ label: 'Bremsbalance', v: '70 % vorne', src: ['fg'] }, { label: 'Bremsdruck', v: 'keine Angabe in den Quellen' });
      else {
        brakes.push({ label: 'Bremsbalance', v: '50 %', fm: fm('50 %'), src: ['fg', 'fm'], ...xfer, note: 'Standardwert. Anpassen nur innerhalb von 5–10 Prozentpunkten um die Mitte.' + (dirt ? ' ' + XFER_NOTE : '') });
        if (!cls) brakes.push({ label: 'Bremsdruck', v: 'Klasse wählen', src: ['fg'] });
        else if (highClass) brakes.push({ label: 'Bremsdruck', v: '140 %', range: '130–150 %', fm: fm('100 % (Korrekturen 102–115 %)'), src: ['fg'], derived: true, note: 'forza.guide: für hohe Klassen mit viel Abtrieb. Die Grenze „ab S1“ ist eigene Auslegung.' });
        else brakes.push({ label: 'Bremsdruck', v: '100 %', fm: fm('100 %'), src: ['fg'], ...xfer, note: dirt ? XFER_NOTE : null });
      }
      sections.push({ name: 'Bremsen', rows: brakes });

      // ---- Differenzial (nur die Achsen, die es beim Antrieb gibt)
      const diff = [];
      const none = '–';
      if (drift) {
        if (drive === 'rwd' || drive === 'awd') {
          diff.push({ label: 'Beschleunigung', f: drive === 'awd' ? 'keine Angabe' : none, r: '100 %', src: ['fg'] });
          diff.push({ label: 'Verzögerung', f: drive === 'awd' ? 'keine Angabe' : none, r: '10 %', src: ['fg'] });
        } else diff.push({ label: 'Differenzial', v: 'keine Angabe für Frontantrieb' });
      } else if (drag) {
        diff.push({ label: 'Beschleunigung', f: drive === 'rwd' ? none : 'etwa 85 %', r: drive === 'fwd' ? none : 'etwa 85 %', src: ['fg'] });
        diff.push({ label: 'Verzögerung', f: drive === 'rwd' ? none : 'egal', r: drive === 'fwd' ? none : 'egal', src: ['fg'] });
      } else if (drive === 'fwd') {
        diff.push({ label: 'Beschleunigung', f: '100 %', r: none, fm: fm('keine Werte für Frontantrieb'), src: ['fg', 'ft'], ...xfer, note: 'Quellen uneinig: forzatune nennt für Frontantrieb nur 20–30 %.' + (dirt ? ' ' + XFER_NOTE : '') });
        diff.push({ label: 'Verzögerung', f: '5 %', r: none, range: '0–15 %', src: ['fg'], ...xfer, note: dirt ? XFER_NOTE : null });
      } else if (drive === 'rwd') {
        diff.push({ label: 'Beschleunigung', f: none, r: '60 %', range: '60–90 %', fm: fm('100 % (oder 50 %)'), src: ['fg'], ...xfer, note: dirt ? XFER_NOTE : null });
        diff.push({ label: 'Verzögerung', f: none, r: '10 %', fm: fm('10 % (oder 0 %)'), src: ['fg'], ...xfer, note: dirt ? XFER_NOTE : null });
      } else if (dirt) {
        diff.push({ label: 'Beschleunigung', f: '88 %', r: '90 %', range: 'vorne 80–95 %', src: ['fg'] });
        diff.push({ label: 'Verzögerung', f: '5 %', r: '12 %', range: 'vorne 0–10 %, hinten 10–15 %', src: ['fg'] });
        diff.push({ label: 'Mittenbalance', v: '60 % hinten', range: '50–70 %, nie unter 50 %', src: ['fg'] });
      } else {
        diff.push({ label: 'Beschleunigung', f: '100 %', r: '100 %', fm: fm('vorne 100 %'), src: ['fg'] });
        diff.push({ label: 'Verzögerung', f: '8 %', r: '8 %', range: '5–10 %', fm: fm('vorne 0 %'), src: ['fg'] });
        diff.push({ label: 'Mittenbalance', v: '86 % hinten', range: '80–92 %, nie unter 50 %', fm: fm('60–90 %'), src: ['fg'] });
      }
      sections.push({ name: 'Differenzial', rows: diff });

      if (drift && drive !== 'rwd') notes.push('Die Drift-Basis von forza.guide ist für Heckantrieb gedacht.');
      return { sections, notes };
    },
  },

  categories: [
    {
      id: 'reifen',
      name: 'Reifen',
      settings: [
        {
          name: 'Reifendruck vorne / hinten',
          what: 'Bestimmt, wie groß und wie fest die Aufstandsfläche des Reifens ist – und damit Grip, Lenkgefühl und wie warm der Reifen wird. Entscheidend für die Balance ist der Unterschied zwischen vorne und hinten.',
          up: ['Höher', 'Direktere Lenkung, Reifen bleiben kühler. Die Achse mit dem höheren Druck verliert im Vergleich Grip: vorne höher → mehr Untersteuern, hinten höher → mehr Übersteuern.'],
          down: ['Niedriger', 'Mehr Grip an dieser Achse (bis zu einem Punkt), Reifen werden wärmer. Zu niedrig: Lenkung wird weich und träge.'],
          tips: [
            'Eingestellt wird der Kaltdruck. Beim Fahren steigt er – erst nach ein bis zwei Minuten Fahrt in der Telemetrie beurteilen.',
            'In FH6 kühlen die Reifen auf langen Geraden, bei Regen und in Wasserdurchfahrten schnell ab. Änderungen immer auf derselben Teststrecke vergleichen.',
            'Fehlt einer Achse Grip, dort den Druck senken – nicht an der anderen Achse erhöhen.',
          ],
          uses: [
            { t: 'Drag', text: 'Vorne hoch, an den angetriebenen Hinterrädern niedrig – für Traktion beim Start.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Deutlich niedriger als auf Asphalt, damit der Reifen auf losem und welligem Untergrund nachgibt. Offroad noch niedriger als Rally.', src: ['fg', 'ft'] },
            { t: 'Drift', text: 'Quellen uneinig, siehe Hinweis unten.', src: ['fg', 'gw'] },
          ],
          note: 'Drift: forza.guide setzt hinten einen niedrigen Druck (mehr Vortrieb im Drift), das Drift-Setup von Gameswelt fährt hinten deutlich mehr Druck als vorne (Heck bricht leichter aus).',
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'uebersetzung',
      name: 'Übersetzung',
      settings: [
        {
          name: 'Achsübersetzung',
          what: 'Verschiebt alle Gänge gleichzeitig – kürzer oder länger. Zuerst die Achsübersetzung einstellen, danach erst einzelne Gänge.',
          up: ['Höherer Wert (kürzer)', 'Stärkere Beschleunigung, aber niedrigere Höchstgeschwindigkeit; das Auto erreicht früher den Begrenzer.'],
          down: ['Niedrigerer Wert (länger)', 'Höhere Höchstgeschwindigkeit, aber zäher beim Start und aus Kurven.'],
          tips: [
            'Läuft das Auto auf der längsten Geraden in den Begrenzer: länger stellen. Erreicht der höchste Gang die Drehzahlgrenze nie: kürzer stellen.',
            'Nach Änderungen am Abtrieb die Übersetzung prüfen – mehr Abtrieb kostet Höchstgeschwindigkeit, dann geht sie oft kürzer.',
          ],
          uses: [
            { t: 'Drag', text: 'So abstimmen, dass das Auto im letzten benötigten Gang knapp vor dem Begrenzer über die Ziellinie fährt. Nur in kleinen Schritten ändern.', src: ['fg'] },
            { t: 'Drift', text: 'Meist nur die Achsübersetzung anpassen: Im Driftgang soll der Motor hoch drehen, aber nicht in den Begrenzer laufen.', src: ['fg'] },
          ],
          src: ['fg'],
        },
        {
          name: 'Einzelne Gänge',
          what: 'Jeder Gang lässt sich einzeln kürzer oder länger stellen. Ziel: Nach jedem Hochschalten landet der Motor wieder in seinem Leistungsband.',
          up: ['Höherer Wert (kürzer)', 'Dieser Gang zieht stärker, ist aber schneller ausgedreht.'],
          down: ['Niedrigerer Wert (länger)', 'Weniger Zugkraft, dafür länger nutzbar.'],
          tips: [
            'Erster Gang zu kurz: Die Räder drehen beim Start durch.',
            'Liegt ein wichtiger Kurvenausgang genau zwischen zwei Gängen: den kleineren Gang verlängern oder den größeren verkürzen.',
            'Heckantrieb dreht in niedrigen Gängen durch: die unteren Gänge etwas verlängern, dann lässt sich das Gas feiner dosieren.',
            'Getriebe mit acht oder mehr Gängen sind ab Werk meist schon gut abgestuft.',
          ],
          uses: [
            { t: 'Drag', text: 'Den ersten Gang auf einen sauberen Start ohne Durchdrehen abstimmen, die übrigen gleichmäßig bis zur Ziellinie.', src: ['fg'] },
          ],
          src: ['fg'],
        },
      ],
    },

    {
      id: 'ausrichtung',
      name: 'Ausrichtung',
      settings: [
        {
          name: 'Sturz vorne / hinten',
          what: 'Neigung des Rades von vorne gesehen; negativ heißt oben nach innen. In der Kurve neigt sich das Auto nach außen – negativer Sturz hält das kurvenäußere Rad dann flacher auf der Straße.',
          up: ['Mehr negativ', 'Mehr Seitenhalt dieser Achse in Kurven – bis zu einem Punkt. Dafür weniger Grip beim Bremsen und Beschleunigen geradeaus.'],
          down: ['Richtung 0', 'Besser beim Bremsen und Anfahren, weniger Seitenhalt in Kurven.'],
          tips: [
            'Viel negativer Sturz an der angetriebenen Achse kostet Traktion beim Start und aus Kurven.',
            'Extreme Werte machen das Auto unruhig. In kleinen Schritten ändern und jedes Mal testen.',
          ],
          uses: [
            { t: 'Drift', text: 'Vorne deutlich mehr negativer Sturz als hinten.', src: ['fg'] },
            { t: 'Drag', text: 'Vorne leicht negativ, hinten 0 bis leicht positiv – die Antriebsräder liegen beim Start voll auf.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Spur vorne / hinten',
          what: 'Winkel der Räder von oben gesehen. Vorspur: Die Räder zeigen vorne zueinander. Nachspur: Sie zeigen vorne auseinander. Schon Zehntelgrade wirken stark.',
          up: ['Vorne', 'Nachspur: schärferes Einlenken, aber unruhiger geradeaus. Vorspur: trägeres Einlenken.'],
          down: ['Hinten', 'Vorspur: stabileres Heck, weniger Übersteuern beim Herausbeschleunigen. Nachspur: Heck wird sehr unruhig – fast nie sinnvoll.'],
          tips: [
            'Alle drei Quellen raten: Spur auf 0 lassen und Balance-Probleme über Stabilisatoren, Federn und Differenzial lösen. Spur nur als letzten Feinschliff.',
            'Jede Spur kostet etwas Höchstgeschwindigkeit und heizt die Reifen auf.',
            'Welches Vorzeichen im Spiel Vor- oder Nachspur bedeutet, ist in den Quellen nicht eindeutig belegt – im Zweifel an der Wirkung erkennen.',
          ],
          uses: [
            { t: 'Drift', text: 'Vorne deutliche Nachspur, hinten leichte Vorspur.', src: ['fg'] },
            { t: 'Drag', text: 'Vorne und hinten 0.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Nachlauf',
          what: 'Nur vorne. Neigung der Lenkachse nach hinten: Die Lenkung will dadurch von selbst zurück in die Mitte, und das kurvenäußere Vorderrad bekommt beim Einlenken zusätzlichen negativen Sturz.',
          up: ['Mehr', 'Stabiler geradeaus, stärkere Rückstellung, mehr Sturz beim Einlenken. Zu viel: Das Auto kann beim Einlenken plötzlich zuschnappen.'],
          down: ['Weniger', 'Gutmütigeres, ruhigeres Einlenken; geradeaus kann das Auto unruhiger werden.'],
          tips: [
            'In FH6 reagiert das Auto empfindlicher auf Nachlauf als in älteren Teilen – sehr hohe Werte machen das Einlenken bissig.',
          ],
          uses: [
            { t: 'Drift', text: 'Maximum.', src: ['fg'] },
            { t: 'Drag', text: 'Maximum.', src: ['fg'] },
            { t: 'Offroad', text: 'Buggys und Renntrucks fahren oft mit sehr wenig Nachlauf.', src: ['fg'] },
          ],
          note: 'forza.guide beschreibt mehr Nachlauf vor allem als „mehr Rotation“ und nennt etwas weniger Nachlauf als Weg zu mehr Grip und Stabilität; forzatune betont dagegen die Geradeausstabilität bei mehr Nachlauf. Einig sind sich beide: zu viel macht das Einlenken unberechenbar.',
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'stabilisatoren',
      name: 'Stabilisatoren',
      settings: [
        {
          name: 'Stabilisatoren vorne / hinten',
          what: 'Verbinden linkes und rechtes Rad einer Achse und wirken nur, wenn sich das Auto in der Kurve zur Seite neigt – geradeaus tun sie nichts. Laut forza.guide das wirksamste Werkzeug für die Balance.',
          up: ['Härter', 'Weniger Seitenneigung. Die härtere Achse verliert in der Kurve zuerst Grip: vorne härter → mehr Untersteuern, hinten härter → mehr Übersteuern.'],
          down: ['Weicher', 'Mehr Seitenneigung, diese Achse hält länger: vorne weicher → Auto lenkt besser ein, hinten weicher → ruhigeres Heck.'],
          tips: [
            'Das Problem an seinem Ende lösen: Bei Untersteuern vorne weicher – nicht hinten härter.',
            'Auf unebenem Untergrund zu hart: Die Räder heben ab, das Auto springt.',
          ],
          uses: [
            { t: 'Drag', text: 'Vorne und hinten hart.', src: ['fg'] },
            { t: 'Drift', text: 'Vorne und hinten weich, aber nicht ganz am Minimum.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Beide nahe am Minimum, damit jedes Rad dem Boden für sich folgen kann.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'federn',
      name: 'Federn',
      settings: [
        {
          name: 'Federn vorne / hinten',
          what: 'Wie stark die Feder beim Einfedern dagegenhält (Federrate, im Spiel in kgf/mm). Sie trägt das Gewicht und bestimmt, wie stark das Auto beim Bremsen, Beschleunigen und in Kurven einsinkt.',
          up: ['Härter', 'Weniger Wanken und Nicken, direkteres Fahrgefühl. Die härtere Achse verliert zuerst Grip: vorne härter → Untersteuern, hinten härter → Übersteuern. Zu hart: Räder springen über Unebenheiten und verlieren Kontakt.'],
          down: ['Weicher', 'Schluckt Bodenwellen und Bordsteine, mehr Grip auf welligem Belag. Zu weich: Das Auto schaukelt und setzt auf.'],
          tips: [
            'Die schwerere Achse braucht die härtere Feder – Gewichtsverteilung beachten.',
            'Upgrades, die Gewicht verschieben, passt das Spiel bei den Federn nicht immer mit an. Nach solchen Upgrades nachprüfen.',
            'Viel Abtrieb drückt das Auto zusammen – nach mehr Abtrieb die Federn härter stellen.',
            'Stoßen die Federwege in der Telemetrie ans Maximum, ist das Auto zu weich oder zu tief.',
          ],
          uses: [
            { t: 'Drag', text: 'Weich.', src: ['fg'] },
            { t: 'Drift', text: 'Mittelhart, vorne und hinten ähnlich.', src: ['fg'] },
            { t: 'Rally/Dirt', text: 'Eher weich.', src: ['fg'] },
            { t: 'Cross Country', text: 'Laut forza.guide eher hart.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Fahrhöhe vorne / hinten',
          what: 'Abstand zwischen Karosserie und Boden. Bestimmt, wie viel Federweg bleibt und wie tief der Schwerpunkt liegt.',
          up: ['Höher', 'Mehr Federweg, kein Aufsetzen auf Bordsteinen und Wellen. Laut forza.guide in Forza oft sogar mehr Grip – anders als im echten Motorsport.'],
          down: ['Tiefer', 'Tieferer Schwerpunkt, schärferes Einlenken. Zu tief: Das Auto setzt auf und verliert schlagartig Grip.'],
          tips: [
            'Hinten höher als vorne macht das Auto stabiler, hinten tiefer lässt es williger eindrehen.',
            'Rennfahrwerke stehen ab Werk oft sehr tief – das führt zu Aufsetzen und Untersteuern.',
            'Federweg am Anschlag: zuerst höher stellen; erst wenn das nicht mehr geht, die Federn härter.',
          ],
          uses: [
            { t: 'Drag', text: 'Maximum.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Maximum – für Federweg bei Sprüngen und Wellen.', src: ['fg'] },
          ],
          note: 'forza.guide empfiehlt, nahe am Maximum zu beginnen; forzatune rät auf glatten Strecken eher zu tief und nur bei Wellen zu höher. Hier lohnt der eigene Vergleich auf der Teststrecke.',
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'daempfung',
      name: 'Dämpfung',
      settings: [
        {
          name: 'Zugstufe vorne / hinten',
          what: 'Bremst das Ausfedern – also wie schnell sich das Rad nach einer Welle oder Gewichtsverlagerung wieder ausstreckt. Bestimmt, wie schnell das Auto zur Ruhe kommt.',
          up: ['Härter', 'Ruhigeres, strafferes Auto. Vorne härter → mehr Untersteuern beim Einlenken; hinten härter → mehr Übersteuern beim Einlenken. Zu hart: Das Rad hebt nach Wellen ab.'],
          down: ['Weicher', 'Vorne weicher → Auto dreht williger ein; hinten weicher → stabileres Heck. Zu weich: Das Auto schaukelt nach und wirkt schwammig.'],
          tips: [
            'Die Zugstufe ist normalerweise deutlich härter als die Druckstufe. Gleich hart oder umgekehrt lässt das Auto hüpfen.',
            'Das Spiel passt die Dämpfer nach Gewichtsänderungen nicht automatisch an.',
          ],
          uses: [
            { t: 'Drag', text: 'Vorne weich, hinten hart.', src: ['fg'] },
            { t: 'Drift', text: 'Niedrig, vorne und hinten gleich.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Auf holprigen Strecken insgesamt weniger Dämpfung als auf glatten.', src: ['ft'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Druckstufe vorne / hinten',
          what: 'Bremst das Einfedern – wie schnell das Rad bei Wellen, Bordsteinen und beim Bremsen nach oben geht.',
          up: ['Härter', 'Weniger Nicken beim Bremsen, das Auto liegt straffer. Vorne härter → Untersteuern beim Einlenken; hinten härter → Heck hüpft und rutscht beim Herausbeschleunigen. Zu hart: harte Schläge auf Bordsteinen.'],
          down: ['Weicher', 'Schluckt Wellen besser; hinten weicher → mehr Grip beim Herausbeschleunigen. Zu weich: Das Auto nickt stark und schaukelt.'],
          tips: [
            'Die Druckstufe sollte deutlich weicher sein als die Zugstufe.',
          ],
          uses: [
            { t: 'Drag', text: 'Vorne hart, hinten weich.', src: ['fg'] },
            { t: 'Drift', text: 'Niedrig, vorne und hinten gleich.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Sehr weich.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'aerodynamik',
      name: 'Aerodynamik',
      settings: [
        {
          name: 'Abtrieb vorne / hinten',
          what: 'Splitter und Flügel drücken das Auto bei hohem Tempo auf die Straße: mehr Grip in schnellen Kurven, aber mehr Luftwiderstand. Bei niedrigem Tempo wirkt Abtrieb kaum. Einstellbar nur mit verstellbaren Aero-Teilen.',
          up: ['Mehr', 'Vorne mehr → mehr Lenkgrip in schnellen Kurven; hinten mehr → stabileres Heck bei Tempo. Kostet Höchstgeschwindigkeit.'],
          down: ['Weniger', 'Mehr Höchstgeschwindigkeit. Vorne weniger → Untersteuern bei Tempo; hinten weniger → Heck wird bei Tempo nervös.'],
          tips: [
            'Nie nur eine Seite stark verändern – vorne und hinten zusammen denken, sonst kippt die Balance bei Tempo.',
            'Auf langsamen, kurvigen Strecken bringt viel Abtrieb wenig, kostet aber Tempo.',
            'Nach mehr Abtrieb Federn und Übersetzung nachziehen.',
          ],
          uses: [
            { t: 'Drag', text: 'Minimum oder Flügel ganz weg.', src: ['fg'] },
            { t: 'Drift', text: 'Vorne optional für mehr Lenkgrip, hinten unwichtig.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'bremsen',
      name: 'Bremsen',
      settings: [
        {
          name: 'Bremsbalance',
          what: 'Verteilung der Bremskraft zwischen Vorder- und Hinterachse. Höherer Wert = mehr Bremskraft vorne. Laut forzatune ist die in FH5 verdrehte Skala in FH6 korrigiert.',
          up: ['Mehr nach vorne', 'Stabileres Bremsen, aber mehr Untersteuern, wenn du in die Kurve hineinbremst. Die Vorderräder blockieren früher.'],
          down: ['Mehr nach hinten', 'Das Auto dreht beim Anbremsen williger ein. Zu weit: Das Heck bricht beim Bremsen aus, die Hinterräder blockieren.'],
          tips: [
            'Welche Räder zuerst blockieren, sieht man nur mit ABS aus – zum Einstellen kurz abschalten.',
            'In kleinen Schritten von ein bis zwei Prozentpunkten ändern.',
          ],
          uses: [
            { t: 'Drift', text: 'Deutlich nach vorne.', src: ['fg'] },
            { t: 'Drag', text: 'Unwichtig, Standard lassen.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Bremsdruck',
          what: 'Wie stark die Bremse bei gleichem Tasten- oder Pedalweg zupackt.',
          up: ['Mehr', 'Kürzerer Bremsweg, solange nichts blockiert. Zu viel: Die Räder blockieren früh, die Bremse ist schwer zu dosieren.'],
          down: ['Weniger', 'Feiner dosierbar. Zu wenig: Das Auto verzögert zu schwach, vor allem bei hohem Tempo.'],
          tips: [
            'Mit ABS aus testen, danach ABS wieder einschalten, wenn du sonst damit fährst.',
            'Schwere Autos und Autos mit viel Abtrieb vertragen mehr Bremsdruck.',
          ],
          uses: [
            { t: 'Drag', text: 'Unwichtig, Standard lassen.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
      ],
    },

    {
      id: 'differenzial',
      name: 'Differenzial',
      settings: [
        {
          name: 'Beschleunigung',
          what: 'Wie stark das Differenzial unter Gas sperrt. 0 % = offen: Die Kraft geht zum Rad mit dem wenigsten Grip, das kurveninnere Rad dreht durch. 100 % = gesperrt: Beide Räder drehen gleich schnell.',
          up: ['Mehr Sperre', 'Weniger durchdrehendes Innenrad, mehr Vortrieb aus Kurven. Heckantrieb: mehr Übersteuern unter Gas. Frontantrieb: mehr Untersteuern beim Herausbeschleunigen.'],
          down: ['Weniger Sperre', 'Das Auto lässt sich unter Gas ruhiger um die Kurve führen, das Innenrad dreht aber eher durch.'],
          tips: [
            'Heckantrieb bricht beim Herausbeschleunigen aus: Beschleunigung in kleinen Schritten senken.',
            'Frontantrieb schiebt beim Herausbeschleunigen: Beschleunigung senken.',
          ],
          uses: [
            { t: 'Drift', text: 'Hinten voll gesperrt.', src: ['fg'] },
            { t: 'Drag', text: 'Hoch.', src: ['fg'] },
            { t: 'Rally/Offroad', text: 'Bei Allrad vorne etwas offener als auf Asphalt.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Verzögerung',
          what: 'Wie stark das Differenzial sperrt, wenn du vom Gas gehst oder bremst.',
          up: ['Mehr Sperre', 'Stabiler beim Anbremsen und Gaswegnehmen, aber mehr Untersteuern beim Einlenken.'],
          down: ['Weniger Sperre', 'Das Auto dreht beim Gaswegnehmen williger ein. Zu wenig: Das Heck kann beim Lupfen unruhig werden.'],
          tips: [
            'Heckantrieb dreht beim Einlenken weg: Verzögerung in kleinen Schritten erhöhen.',
            'Frontantrieb untersteuert beim Einlenken: Verzögerung senken.',
          ],
          uses: [
            { t: 'Drift', text: 'Niedrig.', src: ['fg'] },
            { t: 'Drag', text: 'Unwichtig.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
        {
          name: 'Mittenbalance',
          what: 'Nur bei Allrad. Verteilt die Antriebskraft zwischen Vorder- und Hinterachse; höherer Wert = mehr Kraft nach hinten.',
          up: ['Mehr nach hinten', 'Das Auto dreht unter Gas besser ein und fühlt sich eher wie ein Hecktriebler an. Zu viel: Das Heck wird unter Gas unruhig.'],
          down: ['Mehr nach vorne', 'Stabiler und gutmütiger aus Kurven, aber mehr Untersteuern.'],
          tips: [
            'Mehr Kraft nach vorne als nach hinten ist laut forza.guide fast nie sinnvoll.',
          ],
          uses: [
            { t: 'Rally/Offroad', text: 'Weniger stark nach hinten als auf Asphalt – mehr Stabilität auf losem Untergrund.', src: ['fg'] },
          ],
          src: ['fg', 'ft'],
        },
      ],
    },
  ],
};
