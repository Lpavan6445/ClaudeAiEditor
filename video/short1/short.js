// SHORT 1 (9:16): the fragment. Case file (black/red) for evidence, hazard (yellow) for the rocket.
// Safe area: keep words and faces between y 230 and 1480 and x 60..960 (Shorts UI covers the rest).
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, KT = globalThis.KT, Shots = globalThis.Shots, Studio = globalThis.Studio;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, R, txt } = K;
  const C = KT.C, ev = S.ev, Wt = S.Wt;
  const SB = [-97.157, 25.997], BAG = [-97.15, 25.935];
  const fragOnSand = (ctx, x, y, w, h) => { KT.cover(ctx, KT.IMG.sand, x, y, w, h, 1.25, 0.5, 0.5); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 20, 0.98 * w / 980, { rot: -0.1 }); };
  const fragPlain = (ctx, x, y, w, h) => { ctx.fillStyle = '#E4DED2'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 10, 0.95 * w / 980, { rot: -0.08 }); };
  const SH = [];
  const add = (at, draw, tin) => SH.push({ at, draw, in: tin });

  // ---------- 1. THE FRAGMENT (frame 1 is already the evidence: no fade-in) ----------
  function s1(ctx, t) {
    KT.board(ctx, t);
    // camera: settles on the print, pushes in on "SpaceX", then slides to the bitten edge on "marks"
    const z = lerp(1, 1.12, ease.outCubic(clamp((t - ev.spacex0 + 0.1) / 0.5))) + lerp(0, 0.1, ease.inOutCubic(clamp((t - ev.marks + 0.15) / 0.6)));
    const fx = lerp(0, -90, ease.inOutCubic(clamp((t - ev.marks + 0.15) / 0.6))), fy = lerp(0, -110, ease.inOutCubic(clamp((t - ev.marks + 0.15) / 0.6)));
    const pull = ease.inOutCubic(clamp((t - ev.think + 0.2) / 0.6)); // pull back out for the turtle
    const zz = lerp(z, 0.8, pull), ox = lerp(fx, 90, pull), oy = lerp(fy, -120, pull);
    const [sx, sy] = K.shake(t, [[ev.spacex0, 14, 4]]);
    ctx.save(); ctx.translate(W / 2 + ox + sx, 820 + oy + sy); ctx.scale(zz, zz); ctx.translate(-W / 2, -820);
    KT.print(ctx, fragOnSand, W / 2, 820, 940, 680, t, -1, { rot: -0.035, grade: 'none', seed: 3, label: 'RECONSTRUCTION · NOT A PHOTO' });
    KT.circle(ctx, W / 2 - 10, 812, 300, 120, t, ev.spacex0 - 0.05, { seed: 2, w: 12 });
    KT.arrow(ctx, 900, 1150, 790, 1010, t, ev.marks, { bend: -0.25 });
    KT.arrow(ctx, 1010, 1000, 880, 960, t, ev.edge - 0.1, { bend: 0.25 });
    KT.tagR(ctx, 'BITE MARKS?', 700, 1215, t, ev.edge + 0.1, { size: 52, rot: -0.04, out: ev.think - 0.1 });
    ctx.restore();
    // the turtle print joins the board, tied to the fragment with red string
    KT.print(ctx, 'kemps_hold', 330, 1110, 500, 320, t, ev.turtle - 0.35, { rot: 0.05, grade: 'bw', seed: 7, z: 1.45, fx: 0.6, fy: 0.55, label: "KEMP'S RIDLEY · NASA PHOTO" });
    KT.string(ctx, [440, 960], [380, 1010], t, ev.turtle - 0.1);
    // top line: where we are
    KT.mono(ctx, 'FOUND ON A BEACH IN MEXICO', 80, 330, t, -1, { size: 34, plate: true });
    if (t > ev.spacex0 - 0.05) K.flashScreen(ctx, t, ev.spacex0, 0.45, 10);
  }
  add(0, s1, 'cut');

  // ---------- 2. THE ROCKET (hazard) then THE BORDER (archive map) ----------
  add(ev.s2, (ctx, t) => {
    const t0 = ev.s2, tm = ev.texas - 0.2;
    if (t < tm + 0.35) {
      ctx.save(); if (t > tm) ctx.globalAlpha = 1 - clamp((t - tm) / 0.35);
      KT.full(ctx, 'booster_up', t, t0, tm, { grade: 'color', from: [1.15, 0.5, 0.9], to: [1.3, 0.5, 0.3] });
      KT.scrim(ctx, 'bottom', 0.6);
      KT.hazardBars(ctx, t, t0, { h: 40 });
      KT.tagY(ctx, 'STARSHIP', 80, 360, t, ev.starship - 0.05, { size: 88 });
      KT.tagY(ctx, 'THE BIGGEST ROCKET EVER BUILT', 80, 450, t, ev.starship + 0.35, { size: 40, inv: true });
      KT.credit(ctx, 'NASA PHOTO · SPACEX SUPER HEAVY', t, t0);
      ctx.restore();
    }
    if (t > tm) {
      ctx.save(); ctx.globalAlpha = clamp((t - tm) / 0.35);
      const cam = M.cam(t, [[tm, -97.4, 26.3, 260], [ev.border + 0.4, -97.3, 25.97, 950], [ev.s3, -97.3, 25.97, 1000]]);
      KT.mapA(ctx, cam, t, { hl: { Mexico: { color: '#C9BDA3' } } });
      KT.pin(ctx, cam, ...SB, 'LAUNCH SITE · TEXAS', t, ev.texas, { side: 'left', size: 30 });
      KT.pin(ctx, cam, ...BAG, 'THIS BEACH · MEXICO', t, ev.beach2 - 0.15, { side: 'left', size: 30 });
      KT.mono(ctx, 'ACROSS THE BORDER', 80, 330, t, ev.across, { size: 34, plate: true });
      ctx.restore();
    }
  }, 'whip');

  // ---------- 3. TWO SIDES: Mexico (case file, top) vs SpaceX (hazard, bottom) ----------
  add(ev.s3, (ctx, t) => {
    const t0 = ev.s3, mid = 860;
    KT.board(ctx, t);
    // top: Mexico
    KT.tagR(ctx, 'MEXICO', 80, 330, t, t0 + 0.05, { size: 64, rot: 0 });
    KT.print(ctx, 'cleanup', 560, 610, 820, 400, t, t0 + 0.1, { rot: -0.03, grade: 'bw', seed: 11, label: 'BEACH CLEAN-UP · NASA PHOTO · ILLUSTRATIVE' });
    KT.stampR(ctx, 'POLLUTION', 560, 630, t, ev.polluting - 0.03, { size: 96, rot: -0.12 });
    // divider
    ctx.save(); ctx.fillStyle = C.yel; ctx.fillRect(0, mid - 22, W * ease.outExpo(clamp((t - ev.spacex3 + 0.4) / 0.4)), 44); ctx.restore();
    KT.stripes(ctx, 0, mid - 22, W * ease.outExpo(clamp((t - ev.spacex3 + 0.4) / 0.4)), 44, t);
    // bottom: SpaceX
    if (t > ev.spacex3 - 0.3) {
      KT.tagY(ctx, 'SPACEX', 80, 990, t, ev.spacex3 - 0.05, { size: 64 });
      KT.print(ctx, fragPlain, 540, 1175, 600, 240, t, ev.spacex3 - 0.1, { rot: 0.03, grade: 'none', seed: 12, label: 'RECONSTRUCTION' });
      KT.tagY(ctx, 'NOT PROVEN', 540, 1300, t, ev.proven - 0.03, { size: 66, inv: true, align: 'center' });
    }
    K.flashScreen(ctx, t, ev.polluting, 0.25, 10);
    K.flashScreen(ctx, t, ev.proven, 0.25, 10, '255,210,0');
  }, 'flash');

  // ---------- 4. SOMEONE ELSE IN THIS FIGHT ----------
  add(ev.s4, (ctx, t) => {
    const t0 = ev.s4, ts = ev.someone - 0.05;
    KT.board(ctx, t);
    const z = lerp(1, 1.18, ease.inOutQuad(clamp((t - ev.almost) / 2.2)));
    ctx.save(); ctx.translate(W / 2, 800); ctx.scale(z, z); ctx.translate(-W / 2, -800);
    const dim = 1 - 0.55 * io(t, ev.almost, 0.6);
    ctx.save(); ctx.globalAlpha *= dim;
    KT.card(ctx, 90, 420, 400, t, t0, { head: 'SIDE 1', text: 'Mexico', size: 64, rot: -0.04 });
    KT.card(ctx, 590, 420, 400, t, t0 + 0.12, { head: 'SIDE 2', text: 'SpaceX', size: 64, rot: 0.04 });
    ctx.restore();
    KT.string(ctx, [290, 600], [W / 2, 980], t, ts + 0.05, { dur: 0.4 });
    KT.string(ctx, [790, 600], [W / 2, 980], t, ts + 0.12, { dur: 0.4 });
    // the third card: face down, a red question mark
    const p = ease.outBack(clamp((t - ts) / 0.45));
    if (p > 0) {
      ctx.save(); ctx.translate(W / 2, 1080); ctx.rotate(-0.03 + (1 - p) * 0.3); ctx.scale(p, p);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = C.paper; ctx.fillRect(-230, -200, 460, 400); ctx.restore();
      txt(ctx, 'SIDE 3', -190, -140, { size: 30, w: 700, fam: 'JBM', color: C.red, ls: 4 });
      txt(ctx, '?', 0, 150, { size: 300, w: 800, color: C.red, align: 'center' });
      ctx.restore();
      KT.pinDot(ctx, W / 2, 900);
    }
    ctx.restore();
    KT.mono(ctx, 'SOMEONE ELSE IN THIS FIGHT', 80, 330, t, ev.someone, { size: 34, plate: true });
    K.flashScreen(ctx, t, ev.someone, 0.35, 12);
  }, 'push');

  // ---------- 5. FULL STORY (then straight back to frame 1, so it loops) ----------
  add(ev.s5, (ctx, t) => {
    const t0 = ev.s5;
    KT.board(ctx, t);
    KT.hazardBars(ctx, t, t0, { h: 40 });
    const p = ease.outExpo(clamp((t - t0) / 0.45));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 520, W, 420); ctx.clip();
    txt(ctx, 'NOT', W / 2, 700 + (1 - p) * 300, { size: 230, w: 800, color: C.paper, align: 'center', ls: -6 });
    txt(ctx, 'OURS.', W / 2, 900 + (1 - p) * 300, { size: 230, w: 800, color: C.paper, align: 'center', ls: -6 });
    ctx.restore();
    KT.tagR(ctx, 'MEXICO vs SPACEX', W / 2, 1030, t, t0 + 0.3, { size: 52, align: 'center', rot: -0.03 });
    // the link plate, pointing down to the related-video link under the Short
    const b = io(t, ev.linked - 0.1, 0.25, ease.outBack);
    if (b > 0) { ctx.save(); ctx.translate(W / 2, 1180); ctx.scale(b, b); ctx.fillStyle = C.yel; ctx.fillRect(-330, -60, 660, 120); txt(ctx, 'FULL STORY  ↓', 0, 22, { size: 60, w: 800, color: C.ink, align: 'center' }); ctx.restore(); }
  }, 'whip');
  add(S.DURATION - 0.12, (ctx) => s1(ctx, 0), 'cut');

  // ---------- captions: up to 3 words, the spoken word in yellow, on a dark plate ----------
  const WD = S.WORDS.words.s1, CH = [];
  { let cur = []; for (const w of WD) { cur.push(w); if (cur.length >= 3 || /[.,?!]$/.test(w[0])) { CH.push(cur); cur = []; } } if (cur.length) CH.push(cur); }
  function captions(ctx, t) {
    let ci = -1; for (let i = 0; i < CH.length; i++) if (t >= CH[i][0][1] - 0.05) ci = i;
    if (ci < 0) return; const ch = CH[ci], nxt = ci + 1 < CH.length ? CH[ci + 1][0][1] : 1e9;
    if (t > Math.min(nxt, ch[ch.length - 1][2] + 0.6)) return;
    const size = 74, words = ch.map((w) => w[0].replace(/\.\.\.$/, '…').toUpperCase());
    const sp = K.tw(ctx, ' ', size, 800), ws = words.map((w) => K.tw(ctx, w, size, 800)), tot = ws.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    const y = 1420, a = clamp((t - ch[0][1] + 0.05) / 0.08);
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(14,12,10,0.86)'; ctx.fillRect(W / 2 - tot / 2 - 28, y - size * 0.95, tot + 56, size * 1.32); ctx.restore();
    let x = W / 2 - tot / 2;
    words.forEach((w, i) => { const on = t >= ch[i][1] - 0.03; const k = on && t < (ch[i + 1] ? ch[i + 1][1] : ch[i][2] + 0.3); txt(ctx, w, x, y, { size, w: 800, color: k ? C.yel : C.paper, alpha: a * (on ? 1 : 0.45) }); x += ws[i] + sp; });
  }

  const film = Shots.film(SH.sort((a, b) => a.at - b.at), { end: S.DURATION });
  Studio.film({
    draw: (ctx, t) => { film(ctx, t); if (t < S.DURATION - 0.12) captions(ctx, t); },
    post: { grain: 0.05, vignette: 0.1 }, fadeOut: 0,
    init: async () => { await M.init(); await KT.init(); },
  });
})();
