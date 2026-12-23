// THE FILM: the shot list. Each shot starts on a word of the narration (score.js ev / Wt) and brings in its own transition.
(function () {
  const U = globalThis.U, K = globalThis.K, S = globalThis.SCORE, SC = globalThis.SCN, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const sh = (at, draw, tin, cam) => ({ at, draw: (ctx, t) => draw(ctx, t), in: tin, cam });
  const LIST = [
    sh(0, SC.beach0),
    sh(Wt('c0', 'it', 1) - 0.45, SC.close0, 'zoom'),
    sh(ev.biggest - 1.0, SC.scale0, 'whip'),
    sh(ev.launched - 0.4, SC.launch0, 'flash'),
    sh(Wt('c0', 'and', 2) - 0.25, SC.question0, 'whip'),
    sh(ev.title, SC.title, 'irisIn'),
    sh(CH.c1.start - 0.3, SC.tip1, 'zoom'),
    sh(Wt('c1', 'it', 1) - 0.35, SC.city1, 'whip'),
    sh(Wt('c1', 'most') - 0.3, SC.voters1, 'push'),
    sh(ev.tests1 - 0.9, SC.pad1, 'whip'),
    sh(Wt('c1', 'texas', 2) - 0.35, SC.beachclose1, 'wipe'),
    sh(Wt('c1', 'on') - 0.35, SC.bagdad1, 'zoom'),
    sh(Wt('c1', 'beach', 2) - 0.35, SC.life1, 'whip'),
    sh(ev.two - 0.3, SC.two1, 'push'),
  ];
  for (const extra of (globalThis.SHOTS_MORE || [])) LIST.push(extra(sh));
  LIST.sort((a, b) => a.at - b.at);
  const film = Shots.film(LIST);
  Studio.film({
    draw: (ctx, t) => film(ctx, t),
    post: { paper: 0.08, vignette: 0.18, grain: 0.035 },
    fadeOut: 1.2,
    init: async () => {
      await Studio.loadFont('SerifW', 'engine/fonts/source-serif-4-latin-600-normal.woff2', '600');
      await Studio.loadFont('SerifI', 'engine/fonts/source-serif-4-latin-400-italic.woff2', '400');
      await globalThis.MAP.init();
    },
  });
})();
