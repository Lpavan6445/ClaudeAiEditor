// NOT OURS: Mexico vs SpaceX. A 4:43 motion-graphics documentary on the existing voiceover (assets/narration.wav).
// Every visual beat is keyed to a WORD of the narration (words.js, from the voice's own timestamps), and the
// music's hits are the same times, so voice, picture and score cannot drift apart.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const MU = node ? require('./engine/music') : globalThis.MUSIC;
  const WORDS = node ? require('./words.js') : globalThis.WORDS;
  const { m, makeClock, makeChords } = MU;

  const FPS = 30;
  const FORMAT = '16:9';
  const STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const SAFE = U.safeArea(W, H);
  const DURATION = WORDS.end;
  const clock = makeClock({ bpm: 92, offset: 0 });
  const { T, BEAT } = clock;

  // ---- word clock: Wt('c2', 'january') = the time that word starts (occurrence n, 1-based) ----
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  const CH = {}; WORDS.chapters.forEach((c) => (CH[c.id] = c));
  function word(cid, w, n = 1) {
    const key = norm(w); let k = 0;
    for (const x of WORDS.words[cid]) { if (norm(x[0]).startsWith(key)) { k++; if (k === n) return x; } }
    throw new Error(`word not found: ${cid} ${w} #${n}`);
  }
  const Wt = (cid, w, n) => word(cid, w, n)[1];
  const We = (cid, w, n) => word(cid, w, n)[2];

  // ---- the hits: picture and sound both read these ----
  const ev = {
    picks: Wt('c0', 'picks'), spacex0: Wt('c0', 'spacex'), bites: Wt('c0', 'bites'), turtle0: Wt('c0', 'turtle'),
    biggest: Wt('c0', 'biggest'), launched: Wt('c0', 'launched'), texas0: Wt('c0', 'texas'), who: Wt('c0', 'who', 2), cleans: Wt('c0', 'cleans'), up0: Wt('c0', 'up'),
    title: CH.c0.end + 0.45,
    starbase: Wt('c1', 'starbase'), may: Wt('c1', 'may'), voted: Wt('c1', 'voted'), tests1: Wt('c1', 'tests'), closed: Wt('c1', 'closed'),
    bagdad: Wt('c1', 'bagdad'), fishermen: Wt('c1', 'fishermen'), endangered: Wt('c1', 'endangered'), eggs: Wt('c1', 'eggs'),
    two: Wt('c1', 'two'), launches1: Wt('c1', 'launches', 2),
    fail: Wt('c2', 'fail'), january: Wt('c2', 'january'), broke: Wt('c2', 'broke'), planes: Wt('c2', 'planes'), turks: Wt('c2', 'turks'),
    march: Wt('c2', 'march'), happened: Wt('c2', 'happened'), twenty: Wt('c2', 'twenty'), forty: Wt('c2', 'forty'),
    nov13: Wt('c2', 'november'), exploded: Wt('c2', 'exploded'), aborted: Wt('c2', 'aborted'), four: Wt('c2', 'four'), prosecutor: Wt('c2', 'prosecutor'), collecting: Wt('c2', 'collecting'),
    weren: Wt('c3', 'weren'), conibio: Wt('c3', 'conibio'), ton: Wt('c3', 'ton'), five: Wt('c3', 'five'),
    plastic: Wt('c3', 'plastic'), rubber: Wt('c3', 'rubber'), adhesive: Wt('c3', 'adhesive'), fifteen: Wt('c3', 'fifteen'), volunteers: Wt('c3', 'volunteers'),
    dead: Wt('c3', 'dead'), honest: Wt('c3', 'honest'), nobody: Wt('c3', 'nobody'),
    notV: Wt('c3', 'not', 1), notG: Wt('c3', 'not', 2), notS: Wt('c3', 'not', 3), every: Wt('c3', 'every'), baby: Wt('c3', 'baby'), past: Wt('c3', 'past'), parts3: Wt('c3', 'parts'),
    say4: Wt('c4', 'say'), conclusively: Wt('c4', 'conclusively'), chemical: Wt('c4', 'chemical'), trespassing1: Wt('c4', 'trespassing', 1), ready: Wt('c4', 'ready'),
    president: Wt('c4', 'president'), contamination1: Wt('c4', 'contamination', 1), contamination2: Wt('c4', 'contamination', 2), trespassing2: Wt('c4', 'trespassing', 2),
    printed: Wt('c4', 'printed'), sure: Wt('c4', 'sure'), study: Wt('c4', 'study'), july: Wt('c4', 'july'), public4: Wt('c4', 'public'),
    dec7: Wt('c5', 'december'), seven: Wt('c5', 'seven'), sixteen: Wt('c5', 'sixteen'), federal: Wt('c5', 'federal'), pay: Wt('c5', 'pay'), waters: Wt('c5', 'waters'),
    realtime: Wt('c5', 'real', 1), explodes: Wt('c5', 'explodes'), navy: Wt('c5', 'navy'), fifty: Wt('c5', 'fifty'), faa5: Wt('c5', 'faa'), diplomatic: Wt('c5', 'diplomatic'),
    thatsit: Wt('c5', 'thats'), strange: Wt('c5', 'strange'), treaties: Wt('c5', 'treaties'), responsible: Wt('c5', 'responsible'), notco: Wt('c5', 'not'),
    opponent: Wt('c5', 'opponent'), washington: Wt('c5', 'washington'), rules5: Wt('c5', 'rules'), companies5: Wt('c5', 'companies'),
    beginning: Wt('c6', 'beginning'), october: Wt('c6', 'october'), n456: Wt('c6', 'four'), n912: Wt('c6', 'nine'), cross: Wt('c6', 'cross'),
    cuba: Wt('c6', 'cuba'), jamaica: Wt('c6', 'jamaica'), airspace: Wt('c6', 'airspace'), think: Wt('c6', 'think'), american: Wt('c6', 'american'),
    clear: Wt('c6', 'clear'), ask: Wt('c6', 'ask'), mexicanco: Wt('c6', 'mexican'), texasbeach: Wt('c6', 'texas'), wait: Wt('c6', 'wait'),
    right7: Wt('c7', 'right', 1), else7: Wt('c7', 'else'), questions: Wt('c7', 'questions'), point: Wt('c7', 'point'), bags7: Wt('c7', 'bags'),
    nobody7: Wt('c7', 'nobody'), space7: Wt('c7', 'space', 2), countries7: Wt('c7', 'countries'), companies7: Wt('c7', 'companies'), someone: Wt('c7', 'someone'),
  };
  ev.end = CH.c7.end + 0.4;

  // sections (one per chapter), and the shot list's cut points live in film.js (all from ev / Wt)
  const S = {};
  WORDS.chapters.forEach((c, i) => { S[c.id] = [i === 0 ? 0 : c.start - 0.3, i + 1 < WORDS.chapters.length ? WORDS.chapters[i + 1].start - 0.3 : DURATION]; });

  // harmony: E phrygian-dominant colour, documentary tension. One chord per bar (2.61 s at 92 bpm).
  const prog = ['Em', 'Em', 'C', 'B'];
  const nBars = Math.ceil(DURATION / clock.BAR) + 1;
  const { chords, chordAt } = makeChords(clock, {
    Em: { notes: ['E3', 'G3', 'B3'], bass: 'E1' }, C: { notes: ['E3', 'G3', 'C4'], bass: 'C2' }, B: { notes: ['D#3', 'F#3', 'B3'], bass: 'B1' },
    Am: { notes: ['E3', 'A3', 'C4'], bass: 'A1' }, F: { notes: ['F3', 'A3', 'C4'], bass: 'F1' },
  }, Array.from({ length: nBars }, (_, b) => [b, 0, 4, prog[b % 4]]));

  // big hits (timpani + sub + flash/stamp in the picture). sync 'av' = verify measures both sides.
  const HITS = ['who', 'title', 'fail', 'broke', 'happened', 'exploded', 'contamination2', 'trespassing2', 'washington', 'n456', 'ask', 'end'];
  const markers = {};
  for (const k of HITS) markers[k] = { t: ev[k], sync: 'v' };
  // small ticks (pops in the score when a graphic lands)
  const TICKS = ['picks', 'spacex0', 'starbase', 'may', 'bagdad', 'turks', 'twenty', 'forty', 'prosecutor', 'conibio', 'ton', 'plastic', 'rubber', 'adhesive', 'fifteen',
    'notV', 'notG', 'notS', 'conclusively', 'chemical', 'trespassing1', 'ready', 'printed', 'study', 'seven', 'sixteen', 'pay', 'realtime', 'fifty', 'responsible', 'notco',
    'october', 'n912', 'cuba', 'jamaica', 'clear', 'mexicanco', 'nobody7', 'countries7', 'companies7'];

  const SCORE = { FPS, FORMAT, STYLE, W, H, SAFE, DURATION, clock, T, BEAT, S, m, chords, chordAt, ev, markers, HITS, TICKS, Wt, We, CH, WORDS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
