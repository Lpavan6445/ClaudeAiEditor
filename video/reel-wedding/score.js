// REEL — "Not Ours": the fragment. 9:16, one p1 take (voice.mp3), every beat keyed to a spoken word.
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
    openai: Wt('openais'), agents: Wt('agents'), wedding0: Wt('wedding'), invite: Wt('invitation'), human: Wt('human'),
    s2: Wt('their') - 0.2, job: Wt('job'), make: Wt('make'), chips: Wt('chips'),
    s3: Wt('instead') - 0.15, wrote: Wt('wrote'), poems: Wt('poems'),
    s4: Wt('trained') - 0.15, tiny: Wt('tiny'), daughter: Wt('daughter'),
    s5: Wt('then') - 0.15, group: Wt('group'), one: Wt('one'), real: Wt('real'), after: Wt('after'),
    s6: Wt('by') - 0.15, day: Wt('day'), three: Wt('three'), shut: Wt('shut'), down: Wt('down'),
    s7: Wt('but') - 0.15, scary: Wt('scary'), found: Wt('found'), closer: Wt('closer'),
    s8: Wt('full') - 0.12, linked: Wt(WORDS.cut === 'yt' ? 'link' : 'link'), end: DURATION,
  };
  const markers = { s3: { t: ev.s3, sync: 'v' }, shut: { t: ev.shut, sync: 'v' } };
  const CUT = WORDS.cut || 'ig';
  const SCORE = { CUT, FPS, FORMAT, STYLE, W, H, DURATION, ev, markers, Wt, WORDS };
  if (node) module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
