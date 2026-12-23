// Thumbnails (3 variants for YouTube Test & Compare). Drawn at 1920x1080, exported at 1280x720.
(function () {
  const K = globalThis.K, M = globalThis.MAP, KT = globalThis.KT, Studio = globalThis.Studio;
  const { W, H, txt } = K; const C = KT.C;
  const V = () => (location.hash || '#1').slice(1);
  const T = 99; // a time far after every reveal, so all elements sit at rest
  const fragOnSand = (ctx, x, y, w, h) => { KT.cover(ctx, KT.IMG.sand, x, y, w, h, 1.2, 0.5, 0.5); ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 20, 0.95 * w / 980, { rot: -0.1 }); };
  function big(ctx, s, x, y, size, color, o = {}) { txt(ctx, s, x, y, { size, w: 800, color, ls: o.ls ?? -4, align: o.align || 'left', shadow: o.shadow ?? 24 }); }
  const draw = {
    // 1. CASE FILE: the evidence print, circled, with the denial as the headline
    1(ctx) {
      KT.board(ctx, T);
      ctx.save(); ctx.beginPath(); ctx.rect(1080, 0, 840, H); ctx.clip(); KT.cover(ctx, KT.IMG.booster_up, 1080, 0, 840, H, 1.15, 0.5, 0.35); ctx.restore(); // the rocket, right (cropped to the booster)
      const g = ctx.createLinearGradient(1080, 0, 1500, 0); g.addColorStop(0, '#14110E'); g.addColorStop(1, 'rgba(20,17,14,0)'); ctx.fillStyle = g; ctx.fillRect(1080, 0, 420, H);
      KT.print(ctx, fragOnSand, 640, 640, 900, 560, T, 0, { rot: -0.04, grade: 'none', seed: 3 });
      KT.circle(ctx, 640, 640, 290, 130, T, 0, { seed: 2, w: 14 });
      big(ctx, 'NOT OURS?', 80, 250, 210, C.paper);
      KT.tagR(ctx, 'MEXICO vs SPACEX', 1500, 990, T, 0, { size: 64, align: 'center', rot: -0.03 });
      KT.stripes(ctx, 0, H - 40, 1080, 40, 0);
    },
    // 2. HAZARD: the Gulf map — launched in Texas, broke apart, Mexico hatched
    2(ctx) {
      const cam = { lon: -92.5, lat: 23.6, z: 62 };
      KT.mapH(ctx, cam, T, { hl: { Mexico: { color: '#3A2420', hatch: 'rgba(225,6,0,0.75)' } } });
      const path = [[-97.157, 25.997], [-94.5, 26.6], [-91.5, 26.3]];
      KT.route(ctx, cam, path, 1);
      const [bx, by] = M.proj(cam, ...path[2]);
      KT.burst(ctx, bx, by, T, T - 0.1, { r: 200, seed: 13, n: 40 });
      for (let i = 0; i < 26; i++) { const [x, y] = M.proj(cam, -97.3 + K.R(i, 5) * 1.6, 22.5 + K.R(i, 6) * 3.4); ctx.save(); ctx.translate(x, y); ctx.rotate(K.R(i, 7) * 6); ctx.fillStyle = C.yel; ctx.fillRect(-10, -6, 20, 12); ctx.restore(); }
      KT.pin(ctx, cam, -97.157, 25.997, 'TEXAS', T, 0, { color: C.yel, side: 'left', size: 44, dark: true });
      const [mx, my] = M.proj(cam, -101, 21.5); KT.tagR(ctx, 'MEXICO', mx, my, T, 0, { size: 80, align: 'center' });
      big(ctx, 'WHO CLEANS', 1860, 640, 150, '#fff', { align: 'right' });
      big(ctx, 'THIS UP?', 1860, 800, 150, C.yel, { align: 'right' });
      KT.hazardBars(ctx, T, 0, { h: 44 });
    },
    // 3. SPLIT: two neighbours, one beach
    3(ctx) {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip(); KT.cover(ctx, KT.IMG.booster_up, 0, 0, W / 2, H, 1.1, 0.5, 0.4); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip(); ctx.filter = KT.GR.bw; KT.cover(ctx, KT.IMG.sand, W / 2, 0, W / 2, H, 1.3, 0.5, 0.5); ctx.filter = 'none'; K.fragment(ctx, W * 0.75, 600, 0.6, { rot: 0.12 }); ctx.restore();
      ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(0.12); KT.stripes(ctx, -60, -H, 120, H * 2, 0); ctx.restore();
      KT.tagY(ctx, 'USA', 120, 180, T, 0, { size: 90 });
      KT.tagR(ctx, 'MEXICO', 1100, 180, T, 0, { size: 90, rot: 0 });
      big(ctx, 'THEIR ROCKET.', 90, 880, 140, '#fff');
      big(ctx, 'OUR BEACH.', 1080, 1010, 140, C.paper);
      KT.stampR(ctx, 'NOT OURS?', 1440, 330, T, 0, { size: 100, rot: -0.12 });
    },
  };
  Studio.film({
    draw: (ctx) => draw[V()](ctx),
    post: { grain: 0.04, vignette: 0.15 }, fadeOut: 0,
    init: async () => { await Studio.loadFont('SerifW', 'engine/fonts/source-serif-4-latin-600-normal.woff2', '600'); await M.init(); await KT.init(); },
  });
})();
