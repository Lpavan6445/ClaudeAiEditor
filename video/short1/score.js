// SHORT 1 — "Not Ours": the fragment. 9:16, one p1 take (voice.mp3), every beat keyed to a spoken word.
(function () {
  const node = typeof require !== 'undefined';
  const U = node ? require('./engine/util') : globalThis.U;
  const WORDS = node ? require('./words.js') : globalThis.WORDS;
  const FPS = 30, FORMAT = '9:16', STYLE = 'flat';
  const [W, H] = U.formatSize(FORMAT);
  const DURATION = WORDS.end;
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
  function Wt(w, n = 1) { let k = 0; for (const x of WORDS.words.s1) if (norm(x[0]).startsWith(norm(w)) && ++k === n) return x[1]; throw new Error('word ' + w + ' #' + n); }
  const ev = {
    mexico0: Wt('mexico'), look: Wt('look'), closely: Wt('closely'), says: Wt('says'), spacex0: Wt('spacex'), marks: Wt('dents'), edge: Wt('edge'), people: Wt('people'), turtle: Wt('turtle'), bite: Wt('bite'),
    s2: Wt('heres') - 0.15, spacex2: Wt('spacex', 2), starship: Wt('starship'), right: Wt('right'), next: Wt('next'), texas: Wt('texas'),
    s3: Wt('mexico', 2) - 0.2, polluting: Wt('polluting'), spacex3: Wt('spacex', 3), proven: Wt('proven'),
    s4: Wt('but') - 0.2, someone: Wt('third'), fight: Wt('fight'), almost: Wt('almost'),
    s5: Wt('full') - 0.15, linked: Wt(WORDS.cut === 'ig' ? 'link' : 'linked'), end: DURATION,
  };
  const markers = { spacex0: { t: ev.spacex0, sync: 'v' }, s2: { t: ev.s2, sync: 'v' }, s3: { t: ev.s3, sync: 'v' }, someone: { t: ev.someone, sync: 'v' } };
  const CUT = WORDS.cut || 'yt';
  const SCORE = { CUT, FPS, FORMAT, STYLE, W, H, DURATION, ev, markers, Wt, WORDS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
