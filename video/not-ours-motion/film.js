// THE FILM: Case File + Hazard cut. Every shot is keyed to a spoken word (score.js ev / Wt).
(function () {
  const Shots = globalThis.Shots, Studio = globalThis.Studio;
  const LIST = (globalThis.CF_SHOTS || []).slice().sort((a, b) => a.at - b.at);
  const film = Shots.film(LIST);
  Studio.film({
    draw: (ctx, t) => film(ctx, t),
    post: { grain: 0.05, vignette: 0.12 },
    fadeOut: 1.2,
    init: async () => {
      await Studio.loadFont('SerifW', 'engine/fonts/source-serif-4-latin-600-normal.woff2', '600');
      await Studio.loadFont('SerifI', 'engine/fonts/source-serif-4-latin-400-italic.woff2', '400');
      await globalThis.MAP.init();
      await globalThis.KT.init();
    },
  });
})();
