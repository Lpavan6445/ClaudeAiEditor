// CASE FILE scenes, part 1: cold open, title, chapter 1 (THE NEIGHBOURS), chapter 2 (WHAT GOES UP)
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, KT = globalThis.KT, FOOT = globalThis.FOOT;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, hit, R, txt } = K;
  const { C } = KT;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const SH = (globalThis.CF_SHOTS = globalThis.CF_SHOTS || []);
  const add = (at, draw, tin) => SH.push({ at, draw, in: tin });
  const ILL = 'NASA FOOTAGE · FLORIDA · ILLUSTRATIVE';
  const SB = [-97.157, 25.997], BAG = [-97.15, 25.935], RGM = [-97.146, 25.956];

  // chapter tag: a typed case-file index card, top-left
  function chapter(ctx, t, t0, n, name) {
    const a = clamp((t - t0) / 0.2) * clamp((t0 + 3.4 - t) / 0.4); if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = C.red; ctx.fillRect(80, 60, 70, 70); ctx.fillStyle = 'rgba(17,17,17,0.85)'; ctx.fillRect(150, 60, K.tw(ctx, name, 30, 700, 'JBM', 4) + 50, 70); ctx.restore();
    txt(ctx, String(n).padStart(2, '0'), 115, 108, { size: 34, w: 800, color: '#fff', align: 'center', alpha: a });
    KT.mono(ctx, name, 175, 106, t, t0 + 0.1, { size: 30, ls: 4, dur: 0.5 });
  }
  KT.chapter = chapter;

  // ===== COLD OPEN =====
  const fWalk = FOOT.use('walk', -1, 2.8, { from: 0.3 }), fCrate = FOOT.use('crate', 2.6, 5.4, { from: 0.4, freeze: 4.75 });
  add(0, (ctx, t) => {
    if (t < 2.75) KT.full(ctx, fWalk, t, 0, 2.8, { grade: 'fade', from: [1.12, 0.5, 0.6], to: [1.05, 0.5, 0.5] });
    else KT.full(ctx, fCrate, t, 2.75, 5.2, { grade: t > 4.75 ? 'bw' : 'fade', from: [1.05, 0.5, 0.5], to: [1.2, 0.55, 0.5] });
    KT.scrim(ctx, 'bottom', 0.8);
    KT.mono(ctx, 'ON A BEACH IN MEXICO', 90, 110, t, 1.05, { size: 26, out: 4.8 });
    KT.say(ctx, 'A volunteer picks up a piece of plastic.', 90, 960, t, 2.7, { size: 58, w: 600, fam: 'serif', color: C.cream, shadow: 10 });
    K.flashScreen(ctx, t, 4.75, 0.6, 12);
    KT.credit(ctx, ILL, t, 0.3);
  });

  // ===== EXHIBIT A: the fragment =====
  const fragDraw = (ctx, x, y, w, h, t) => { ctx.fillStyle = '#E4DED2'; ctx.fillRect(x, y, w, h); ctx.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 9; i++) ctx.fillRect(x, y + i * h / 9, w, 1); K.fragment(ctx, x + w / 2, y + h / 2 + 10, 0.92, { rot: -0.08, labelU: 1 }); };
  add(Wt('c0', 'it', 1) - 0.1, (ctx, t) => {
    const t0 = Wt('c0', 'it', 1) - 0.1;
    KT.board(ctx, t);
    const cam = KT.camPush ? 1 : 1, z = lerp(1, 1.05, clamp((t - t0) / 8));
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    KT.print(ctx, fragDraw, 720, 560, 980, 620, t, t0, { rot: -0.025, grade: 'none', seed: 3, label: 'EXHIBIT A · FOUND ON PLAYA BAGDAD' });
    KT.circle(ctx, 720, 540, 250, 95, t, ev.spacex0 - 0.05, { seed: 2 });
    // bite marks: bottom-right edge of the fragment
    KT.arrow(ctx, 1080, 900, 965, 790, t, ev.bites - 3.2, { bend: -0.2 });
    KT.arrow(ctx, 1180, 760, 1060, 720, t, ev.bites - 3.0, { bend: 0.2 });
    KT.tagR(ctx, 'BITES?', 1110, 960, t, ev.bites - 0.05, { size: 46, rot: 0.04 });
    KT.print(ctx, 'kemps_hold', 1560, 420, 470, 330, t, ev.turtle0 - 0.4, { rot: 0.05, grade: 'bw', seed: 7, fx: 0.62, fy: 0.55, z: 1.5, label: "KEMP'S RIDLEY · NASA PHOTO" });
    KT.string(ctx, [1010, 760], [1420, 520], t, ev.turtle0 - 0.1);
    ctx.restore();
    KT.mono(ctx, 'PRINTED ON IT:', 90, 110, t, Wt('c0', 'printed') - 0.2, { size: 26, out: ev.bites - 3.4 });
    KT.mono(ctx, 'MARKS ALONG THE EDGE', 90, 110, t, ev.bites - 3.3, { size: 26, out: ev.turtle0 - 0.6 });
    KT.mono(ctx, 'FROM A SEA TURTLE?', 90, 110, t, ev.turtle0 - 0.5, { size: 26 });
  }, 'flash');

  // ===== the biggest rocket ever built =====
  add(Wt('c0', 'that', 2) - 0.25, (ctx, t) => {
    const t0 = Wt('c0', 'that', 2) - 0.25;
    KT.full(ctx, 'booster_up', t, t0, t0 + 3.2, { grade: 'color', from: [1.25, 0.5, 1], to: [1.25, 0.5, 0.15] });
    KT.scrim(ctx, 'left', 0.8);
    KT.say(ctx, 'THAT PIECE CAME FROM', 90, 300, t, t0 + 0.25, { size: 40, w: 800, color: C.paper2, ls: 2 });
    KT.head(ctx, 'THE BIGGEST', 90, 470, t, ev.biggest - 0.2, { size: 140 });
    KT.head(ctx, 'ROCKET EVER', 90, 610, t, Wt('c0', 'rocket', 1), { size: 140 });
    KT.head(ctx, 'BUILT.', 90, 750, t, Wt('c0', 'built'), { size: 140, color: C.red });
    KT.credit(ctx, 'NASA PHOTO · SPACEX SUPER HEAVY BOOSTER', t, t0);
  }, 'whip');

  // ===== launched from Texas, Mexico asks =====
  add(ev.launched - 0.45, (ctx, t) => {
    const t0 = ev.launched - 0.45;
    const cam = M.cam(t, [[t0, -97.2, 26.0, 520], [ev.texas0 + 0.3, -97.3, 26.1, 260], [Wt('c0', 'mexico', 2) + 0.2, -99.5, 24.5, 34], [ev.who - 0.2, -99.5, 24.5, 30]]);
    KT.mapA(ctx, cam, t, { hl: { Mexico: { color: '#C9BDA3', hatch: t > Wt('c0', 'mexico', 2) ? 'rgba(225,6,0,0.35)' : null } } });
    KT.pin(ctx, cam, ...SB, 'STARBASE, TEXAS', t, t0 + 0.2, { side: 'left' });
    if (t > Wt('c0', 'mexico', 2) - 0.1) { const [x, y] = M.proj(cam, -102.5, 23.5); KT.tagR(ctx, 'MEXICO', x, y, t, Wt('c0', 'mexico', 2) - 0.05, { size: 54, align: 'center' }); }
    KT.mono(ctx, 'LAUNCHED FROM:', 90, 110, t, t0 + 0.1, { size: 26, out: Wt('c0', 'and', 2), plate: true });
    KT.tagR(ctx, 'TEXAS', 110, 240, t, ev.texas0 - 0.05, { size: 100, out: Wt('c0', 'and', 2) });
    KT.cap(ctx, 'Mexico is now asking a simple question.', 90, 990, t, Wt('c0', 'mexico', 2), { out: ev.who - 0.1 });
    // WHO CLEANS THIS UP?
    const dk = io(t, ev.who - 0.12, 0.15);
    if (dk > 0) { ctx.fillStyle = `rgba(14,12,10,${0.9 * dk})`; ctx.fillRect(0, 0, W, H);
      const tm = KT.wt(ev.who, 4);
      K.rise(ctx, 'WHO CLEANS THIS', W / 2, 560, t, 0, { times: tm.slice(0, 3), size: 150, w: 800, color: C.paper, align: 'center', ls: -3, d: 0.25 });
      K.rise(ctx, 'UP?', W / 2, 740, t, 0, { times: [tm[3]], size: 190, w: 800, color: C.red, align: 'center', ls: -3, d: 0.25 }); }
    K.flashScreen(ctx, t, ev.who, 0.35, 14);
  }, 'flash');

  // ===== TITLE =====
  const fSurfT = FOOT.use('surf', ev.title - 0.5, CH.c1.start + 0.5, { speed: 0.6 });
  add(ev.title, (ctx, t) => {
    const t0 = ev.title;
    KT.full(ctx, fSurfT, t, t0, t0 + 3.5, { grade: 'bwd', from: [1.1, 0.5, 0.5], to: [1.18, 0.5, 0.5] });
    const p = ease.outExpo(clamp((t - t0) / 0.5));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 300, W, 330); ctx.clip();
    txt(ctx, 'NOT OURS.', W / 2, 590 + (1 - p) * 300, { size: 250, w: 800, color: C.paper, align: 'center', ls: -8 });
    ctx.restore();
    KT.tagR(ctx, 'MEXICO vs SPACEX', W / 2, 735, t, t0 + 0.45, { size: 50, align: 'center', rot: -0.02, ls: 2 });
    KT.credit(ctx, ILL, t, t0);
  }, 'flash');

  // ===== CHAPTER 1: THE NEIGHBOURS =====
  add(CH.c1.start - 0.35, (ctx, t) => {
    const t0 = CH.c1.start - 0.35;
    const cam = M.cam(t, [[t0, -98.2, 26.6, 70], [Wt('c1', 'few') - 0.2, -97.35, 26.05, 330], [Wt('c1', 'there') + 0.3, -97.16, 25.975, 1500], [ev.starbase + 1, -97.16, 25.975, 1600]]);
    KT.mapA(ctx, cam, t, {});
    const [sx, sy] = M.proj(cam, ...SB), [rx, ry] = M.proj(cam, ...RGM);
    if (t > Wt('c1', 'few') - 0.2) { // a red bracket between the launch site and the border
      const u = io(t, Wt('c1', 'few') - 0.2, 0.5), bx = Math.min(sx, rx) - 120; K.lineP(ctx, [[bx + 30, sy], [bx, sy], [bx, ry], [bx + 30, ry]], C.red, 6, u);
      txt(ctx, 'A FEW KM', bx - 20, (sy + ry) / 2 + 12, { size: 34, w: 800, fam: 'JBM', color: C.red, align: 'right', alpha: io(t, Wt('c1', 'few'), 0.3), halo: 'rgba(238,231,216,0.9)' });
    }
    KT.pin(ctx, cam, ...RGM, 'MEXICAN BORDER', t, Wt('c1', 'border') - 0.1, { side: 'right' });
    KT.pin(ctx, cam, ...SB, 'STARBASE', t, ev.starbase - 0.1, { side: 'right', size: 34 });
    chapter(ctx, t, t0 + 0.1, 1, 'THE NEIGHBOURS');
    KT.cap(ctx, 'The southern tip of Texas.', 90, 990, t, Wt('c1', 'the', 1), { out: Wt('c1', 'there') - 0.25 });
    KT.cap(ctx, "There's a city called Starbase.", 90, 990, t, Wt('c1', 'there'));
  }, 'paper');

  add(Wt('c1', 'it', 1) - 0.3, (ctx, t) => {
    const t0 = Wt('c1', 'it', 1) - 0.3;
    KT.board(ctx, t);
    KT.card(ctx, 420, 250, 900, t, t0, { head: 'TEXAS · MAY 2025', text: 'Starbase votes to become an official city.', size: 64, rot: -0.03, out: Wt('c1', 'most') - 0.3 });
    if (t < Wt('c1', 'most') - 0.3) { KT.stampR(ctx, 'INCORPORATED', 1330, 620, t, ev.may, { size: 72, rot: -0.14 }); KT.under(ctx, 470, 860, 520, t, ev.may + 0.15); }
    // the vote: most voters work for SpaceX
    const v0 = Wt('c1', 'most') - 0.3;
    if (t > v0) {
      const p = ease.outCubic(clamp((t - v0) / 0.35));
      ctx.save(); ctx.globalAlpha = p; ctx.translate(0, (1 - p) * 60); ctx.translate(W / 2, 520); ctx.rotate(-0.015); ctx.translate(-W / 2, -520);
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = C.paper; ctx.fillRect(300, 200, 1320, 640); ctx.restore();
      txt(ctx, 'WHO VOTED TO CREATE THE CITY', 360, 280, { size: 30, w: 800, color: C.red, ls: 3 });
      for (let r = 0; r < 2; r++) for (let g = 0; g < 9; g++) { const gi = r * 9 + g, a0 = v0 + 0.3 + gi * 0.06; const x0 = 380 + g * 135, y0 = 360 + r * 200;
        for (let k = 0; k < 4; k++) { const a = io(t, a0 + k * 0.01, 0.12); if (a > 0) K.lineP(ctx, [[x0 + k * 22, y0], [x0 + k * 22 + 4, y0 + 110]], C.ink, 6, a); }
        const a = io(t, a0 + 0.05, 0.12); if (a > 0) K.lineP(ctx, [[x0 - 14, y0 + 80], [x0 + 86, y0 + 26]], C.ink, 6, a); }
      ctx.restore();
      KT.circle(ctx, W / 2, 520, 660, 250, t, Wt('c1', 'spacex') - 0.3, { dur: 0.5 });
      KT.tagR(ctx, 'MOSTLY SPACEX EMPLOYEES', W / 2, 920, t, Wt('c1', 'spacex') - 0.05, { size: 60, align: 'center' });
    }
  }, 'push');

  const fTest = FOOT.use('rs25', ev.tests1 - 1.2, Wt('c1', 'texas', 2) + 0.4, { from: 1 });
  add(ev.tests1 - 0.55, (ctx, t) => {
    const t0 = ev.tests1 - 0.55;
    KT.full(ctx, fTest, t, t0, t0 + 2.4, { grade: 'hot', from: [1.3, 0.5, 0.5], to: [1.4, 0.5, 0.55] });
    KT.scrim(ctx, 'left', 0.7);
    KT.mono(ctx, 'STARSHIP TEST SITE', 90, 110, t, t0 + 0.1, { size: 26 });
    KT.say(ctx, 'The company tests Starship there.', 90, 980, t, Wt('c1', 'company') - 0.12, { size: 56, w: 600, fam: 'serif', color: C.cream, shadow: 12 });
    KT.credit(ctx, 'NASA ENGINE TEST · ILLUSTRATIVE', t, t0);
  }, 'whip');

  // [HAZARD] beach closures
  const fSurf1 = FOOT.use('surf', Wt('c1', 'texas', 2) - 0.6, Wt('c1', 'on') + 0.2, { from: 1.5 });
  add(Wt('c1', 'texas', 2) - 0.3, (ctx, t) => {
    const t0 = Wt('c1', 'texas', 2) - 0.3, tc = ev.closed;
    KT.full(ctx, fSurf1, t, t0, t0 + 5.5, { grade: 'color', from: [1.05, 0.4, 0.5], to: [1.12, 0.6, 0.5] });
    KT.scrim(ctx, 'bottom', 0.75);
    // the barrier arm swings down on "closed"
    const sw = ease.outBounce(clamp((t - (tc - 0.35)) / 0.7)), ang = lerp(-1.25, 0, sw);
    ctx.save(); ctx.translate(140, 560); ctx.rotate(ang); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = C.ink; ctx.fillRect(-10, -36, 1820, 72); ctx.restore(); KT.stripes(ctx, 0, -30, 1800, 60, 0, { period: 90 }); ctx.restore();
    ctx.fillStyle = C.ink; ctx.fillRect(110, 520, 60, 560); K.circ(ctx, 140, 560, 30, C.yel);
    KT.hazardBars(ctx, t, t0 + 0.1);
    KT.mono(ctx, 'TEXAS GAVE THE NEW CITY A SAY OVER', 90, 130, t, Wt('c1', 'gave') - 0.1, { size: 26, color: '#fff' });
    KT.say(ctx, 'When the public beach next door gets closed.', 90, 960, t, Wt('c1', 'when'), { size: 54, w: 600, fam: 'serif', color: C.cream, shadow: 12, out: tc + 0.2 });
    KT.tagY(ctx, 'BEACH CLOSED', W / 2 + 80, 440, t, tc + 0.15, { size: 96, align: 'center' });
    KT.tagY(ctx, 'FOR LAUNCHES', W / 2 + 80, 560, t, Wt('c1', 'launches', 1) - 0.05, { size: 56, align: 'center', inv: true });
    K.flashScreen(ctx, t, tc + 0.15, 0.25, 14, '255,210,0');
    KT.credit(ctx, ILL, t, t0);
  }, 'flash');

  add(Wt('c1', 'on') - 0.3, (ctx, t) => {
    const t0 = Wt('c1', 'on') - 0.3;
    const cam = M.cam(t, [[t0, -97.17, 26.02, 700], [Wt('c1', 'playa') + 0.3, -97.2, 25.9, 520], [Wt('c1', 'tamaulipas') + 1, -97.5, 25.6, 160]]);
    KT.mapA(ctx, cam, t, { hl: { Mexico: { color: '#C9BDA3' } } });
    KT.pin(ctx, cam, ...SB, 'STARBASE', t, t0 - 1, { side: 'left' });
    KT.pin(ctx, cam, ...BAG, 'PLAYA BAGDAD', t, Wt('c1', 'playa') - 0.05, { side: 'right', size: 34, sub: 'TAMAULIPAS, MEXICO' });
    KT.cap(ctx, 'On the other side of the border:', 90, 990, t, t0 + 0.3);
  }, 'push');

  const fHatchS = FOOT.use('hatchsand', ev.eggs - 1.2, ev.two + 0.3);
  add(Wt('c1', 'beach', 2) - 0.35, (ctx, t) => {
    const t0 = Wt('c1', 'beach', 2) - 0.35;
    KT.board(ctx, t);
    KT.card(ctx, 110, 170, 560, t, t0, { head: 'PLAYA BAGDAD', text: 'Fishermen work this beach.', size: 48, rot: -0.04 });
    KT.print(ctx, 'kemps_swim', 1180, 470, 980, 620, t, Wt('c1', 'most', 2) - 0.25, { rot: 0.02, grade: 'bw', seed: 9, z: 2.2, fx: 0.42, fy: 0.55, label: "KEMP'S RIDLEY · NASA PHOTO" });
    KT.tagR(ctx, 'THE MOST ENDANGERED SEA TURTLE ON EARTH', 1180, 900, t, ev.endangered - 0.1, { size: 40, align: 'center', rot: -0.02 });
    KT.print(ctx, fHatchS, 420, 700, 520, 300, t, ev.eggs - 0.25, { rot: -0.05, grade: 'bw', seed: 11, label: 'NESTING SAND · NASA · ILLUSTRATIVE' });
    KT.arrow(ctx, 700, 640, 830, 560, t, ev.eggs, { bend: -0.3 });
    KT.mono(ctx, "KEMP'S RIDLEY · COMES HERE TO LAY ITS EGGS", 90, 1030, t, Wt('c1', 'comes') - 0.1, { size: 24 });
  }, 'whip');

  const fRlab = FOOT.use('rlab', ev.two - 0.6, CH.c2.start, { from: 0.5 }), fSurf2 = FOOT.use('surf', ev.two - 0.6, CH.c2.start, { from: 3 });
  add(ev.two - 0.3, (ctx, t) => {
    const t0 = ev.two - 0.3;
    KT.board(ctx, t);
    KT.print(ctx, fRlab, 510, 560, 760, 480, t, t0, { rot: -0.03, grade: t > ev.launches1 ? 'color' : 'bw', seed: 12, label: 'STARBASE, USA · ILLUSTRATIVE LAUNCH' });
    KT.print(ctx, fSurf2, 1410, 560, 760, 480, t, t0 + 0.12, { rot: 0.03, grade: 'bw', seed: 13, label: 'PLAYA BAGDAD, MEXICO · ILLUSTRATIVE' });
    // the border between them
    K.lineP(ctx, [[W / 2, 220], [W / 2, 960]], C.red, 5, io(t, t0 + 0.3, 0.5), [18, 14]);
    KT.head(ctx, 'TWO NEIGHBOURS.', W / 2, 190, t, ev.two, { size: 96, align: 'center' });
    KT.tagR(ctx, 'ONE LAUNCHES ROCKETS.', 510, 930, t, ev.launches1 - 0.05, { size: 44, align: 'center' });
    K.flashScreen(ctx, t, ev.launches1, 0.2, 10);
  }, 'push');

  // ===== CHAPTER 2: WHAT GOES UP =====
  const fFire = FOOT.use('slsfire', CH.c2.start - 0.6, ev.january, { from: 0.5 });
  add(CH.c2.start - 0.3, (ctx, t) => {
    const t0 = CH.c2.start - 0.3;
    const [x, y] = K.shake(t, [[ev.fail, 26, 5]]);
    ctx.save(); ctx.translate(x, y);
    KT.full(ctx, fFire, t, t0, ev.january, { grade: 'hot', from: [1.08, 0.6, 0.5], to: [1.2, 0.7, 0.5] });
    ctx.restore();
    KT.scrim(ctx, 'left', 0.75);
    KT.hazardBars(ctx, t, t0 + 0.05);
    chapter(ctx, t, t0 + 0.1, 2, 'WHAT GOES UP');
    KT.say(ctx, 'Starship is a test programme,', 90, 820, t, Wt('c2', 'starship'), { size: 58, w: 600, fam: 'serif', color: C.cream, shadow: 12 });
    KT.say(ctx, 'and tests', 90, 940, t, Wt('c2', 'and'), { size: 90, w: 800, color: '#fff', shadow: 12 });
    KT.tagY(ctx, 'FAIL.', 560, 940, t, ev.fail - 0.03, { size: 110 });
    K.flashScreen(ctx, t, ev.fail, 0.7, 9);
    KT.credit(ctx, 'NASA BOOSTER TEST · ILLUSTRATIVE', t, t0);
  }, 'flash');

  // Flight 7, seen from orbit, then the map
  const fTrail = FOOT.use('trail', ev.january - 0.6, ev.broke + 0.2, { from: 0.5 });
  add(ev.january - 0.25, (ctx, t) => {
    const t0 = ev.january - 0.25;
    KT.full(ctx, fTrail, t, t0, ev.broke, { grade: 'color', from: [1.3, 0.55, 0.3], to: [1.45, 0.58, 0.32] });
    KT.hazardBars(ctx, t, t0);
    KT.tagY(ctx, 'JANUARY 2025', 90, 190, t, ev.january - 0.05, { size: 54 });
    KT.mono(ctx, 'STARSHIP · SEEN FROM THE SPACE STATION', 90, 1010, t, t0 + 0.2, { size: 22, color: '#fff' });
    KT.credit(ctx, 'NASA · ISS VIEW OF A STARSHIP FLIGHT', t, t0);
  }, 'flash');

  const F7 = [[-97.157, 25.997], [-90, 25.4], [-83, 24.6], [-77.5, 23.6], [-72.6, 22.4]];
  const F8 = [[-97.157, 25.997], [-90, 25.6], [-84, 25.6], [-79.6, 25.9]];
  function planes(ctx, cam, t, a0, n, seed) {
    for (let i = 0; i < n; i++) {
      const lo = -80 + R(i, seed) * 9, la = 20 + R(i, seed + 1) * 7, h = R(i, seed + 2) * 6.28, st = a0 + i * 0.08;
      if (t < st - 0.3) continue; const [px, py] = M.proj(cam, lo, la), turn = io(t, st + 0.3, 0.8, ease.inOutCubic);
      const d = (t - st) * 26, fx = px + Math.cos(h) * d * (1 - turn) - Math.cos(h) * turn * d * 0.4, fy = py + Math.sin(h) * d * (1 - turn) - Math.sin(h) * turn * d * 0.4;
      K.plane(ctx, fx, fy, 0.7, h + turn * Math.PI, turn > 0.05 ? C.yel : '#fff', io(t, st - 0.3, 0.3));
    }
  }
  add(ev.broke - 0.12, (ctx, t) => {
    const t0 = ev.broke - 0.12;
    const cam = M.cam(t, [[t0, -82, 23.5, 52], [ev.turks + 1.5, -76.5, 22.6, 80]]);
    KT.mapH(ctx, cam, t, {});
    const u = lerp(0.82, 1, clamp((t - t0) / 0.12));
    const [hx, hy] = KT.route(ctx, cam, F7, u);
    if (t < ev.broke) K.circ(ctx, hx, hy, 10, '#fff');
    const [bx, by] = M.proj(cam, ...F7[4]);
    KT.burst(ctx, bx, by, t, ev.broke, { r: 150, seed: 7 });
    planes(ctx, cam, t, ev.planes - 0.9, 9, 41);
    KT.pin(ctx, cam, -71.8, 21.75, 'TURKS AND CAICOS', t, ev.turks - 0.1, { color: C.yel, side: 'right', dark: true });
    KT.tagY(ctx, 'BROKE APART OVER THE CARIBBEAN', 90, 980, t, ev.broke, { size: 46, out: Wt('c2', 'air') - 0.15 });
    KT.tagY(ctx, 'PLANES TURNED AROUND', 90, 980, t, Wt('c2', 'air') - 0.05, { size: 46, out: Wt('c2', 'debris') - 0.15 });
    KT.tagY(ctx, 'DEBRIS LANDED ON TURKS AND CAICOS', 90, 980, t, Wt('c2', 'debris') - 0.05, { size: 46 });
    KT.hazardBars(ctx, t, t0 - 1);
    K.flashScreen(ctx, t, ev.broke, 0.6, 10);
  }, 'cut');

  add(ev.march - 0.35, (ctx, t) => {
    const t0 = ev.march - 0.35;
    const cam = M.cam(t, [[t0, -86, 25, 54], [ev.forty + 1, -85, 25.2, 58]]);
    KT.mapH(ctx, cam, t, {});
    ctx.save(); ctx.globalAlpha = 0.35; KT.route(ctx, cam, F7.slice(0, 4), 1, { glow: false }); ctx.restore();
    const u = io(t, t0 + 0.1, ev.happened - t0 - 0.1, ease.inOutQuad);
    const [hx, hy] = KT.route(ctx, cam, F8, u);
    if (t < ev.happened) K.circ(ctx, hx, hy, 10, '#fff');
    const [bx, by] = M.proj(cam, ...F8[3]);
    KT.burst(ctx, bx, by, t, ev.happened, { r: 140, seed: 9 });
    KT.tagY(ctx, 'MARCH 2025', 90, 190, t, ev.march - 0.05, { size: 54 });
    KT.tagY(ctx, 'IT HAPPENED AGAIN', 90, 980, t, ev.happened - 0.05, { size: 46, out: ev.twenty - 0.3 });
    // the numbers
    const pa = io(t, ev.twenty - 0.25, 0.4, ease.outExpo);
    if (pa > 0) {
      ctx.save(); ctx.translate((1 - pa) * 800, 0);
      ctx.fillStyle = C.yel; ctx.fillRect(1120, 250, 720, 620); KT.stripes(ctx, 1120, 250, 720, 24, t);
      globalThis.Data.counter(ctx, { x: 1170, y: 440, from: 0, to: 28, t, t0: ev.twenty, t1: ev.twenty + 0.8, size: 150, color: C.ink, align: 'left', fam: 'Inter', weight: 800 });
      txt(ctx, 'FLIGHTS DIVERTED', 1400, 420, { size: 38, w: 800, color: C.ink });
      for (let i = 0; i < 28; i++) K.plane(ctx, 1190 + (i % 14) * 44, 500 + Math.floor(i / 14) * 44, 0.48, -Math.PI / 2 + 1.6 * io(t, ev.twenty + i * 0.03, 0.3), C.ink, io(t, ev.twenty + i * 0.03, 0.2));
      if (t > ev.forty - 0.2) {
        globalThis.Data.counter(ctx, { x: 1170, y: 720, from: 0, to: 40, t, t0: ev.forty, t1: ev.forty + 0.8, size: 150, color: C.ink, align: 'left', fam: 'Inter', weight: 800 });
        txt(ctx, 'MORE HELD IN THE AIR', 1400, 700, { size: 38, w: 800, color: C.ink });
        for (let i = 0; i < 40; i++) { const a = t * 1.6 + i; K.plane(ctx, 1200 + (i % 20) * 30 + Math.cos(a) * 5, 780 + Math.floor(i / 20) * 36 + Math.sin(a) * 5, 0.32, a + 1.57, C.ink, io(t, ev.forty + i * 0.02, 0.2)); }
      }
      ctx.restore();
    }
    KT.hazardBars(ctx, t, t0 - 1);
    K.flashScreen(ctx, t, ev.happened, 0.6, 10);
  }, 'whip');

  const fNight = FOOT.use('nightplume', ev.nov13 - 0.8, ev.exploded, { from: 0.3 });
  add(Wt('c2', 'then') - 0.25, (ctx, t) => {
    const t0 = Wt('c2', 'then') - 0.25;
    KT.full(ctx, fNight, t, t0, ev.exploded, { grade: 'hot', from: [1.05, 0.5, 0.6], to: [1.2, 0.5, 0.3] });
    KT.hazardBars(ctx, t, t0);
    KT.tagY(ctx, 'NOVEMBER 13, 2026', 90, 190, t, ev.nov13 - 0.05, { size: 54 });
    KT.credit(ctx, 'NASA NIGHT LAUNCH · ILLUSTRATIVE', t, t0);
  }, 'flash');

  add(Wt('c2', 'booster') - 0.4, (ctx, t) => {
    const t0 = Wt('c2', 'booster') - 0.4;
    const cam = M.cam(t, [[t0, -96.4, 26.15, 170], [ev.exploded + 0.3, -96.6, 26.05, 230], [ev.four - 0.2, -96.9, 25.95, 300]]);
    const [sx, sy] = K.shake(t, [[ev.exploded, 22, 5]]);
    ctx.save(); ctx.translate(sx, sy);
    KT.mapH(ctx, cam, t, {});
    KT.pin(ctx, cam, ...SB, 'STARBASE', t, t0, { color: C.yel, side: 'left', dark: true });
    const p0 = M.proj(cam, -94.4, 26.6), p1 = M.proj(cam, -96.55, 26.08), arc = K.arcPts(p0, p1, 30, 40);
    const u = io(t, t0, ev.exploded - t0, ease.outQuad);
    if (t < ev.exploded) { K.lineP(ctx, arc, 'rgba(255,255,255,0.6)', 4, u, [10, 10]); const [x, y] = K.at(arc, u); K.circ(ctx, x, y, 10, '#fff'); }
    KT.burst(ctx, p1[0], p1[1], t, ev.exploded, { r: 170, seed: 13, n: 34 });
    const bg = M.proj(cam, ...BAG);
    for (let i = 0; i < 24; i++) { const a = io(t, ev.exploded + 0.9 + R(i, 51) * 1.3, 2.4, ease.inOutQuad); if (a <= 0) continue;
      K.circ(ctx, lerp(p1[0] + (R(i, 52) - 0.5) * 150, bg[0] + 20 + R(i, 53) * 30, a), lerp(p1[1] + (R(i, 54) - 0.5) * 90, bg[1] - 60 + R(i, 55) * 150, a), 5, C.yel); }
    KT.pin(ctx, cam, ...BAG, 'PLAYA BAGDAD', t, ev.exploded + 1.6, { color: C.yel, side: 'left', dark: true });
    ctx.restore();
    KT.tagY(ctx, 'BOOSTER EXPLODED OVER THE GULF', 90, 980, t, ev.exploded - 0.05, { size: 46, out: ev.aborted - 0.15 });
    KT.tagY(ctx, 'AFTER IT ABORTED ITS RETURN', 90, 980, t, ev.aborted - 0.05, { size: 46 });
    KT.hazardBars(ctx, t, t0 - 1);
    K.flashScreen(ctx, t, ev.exploded, 0.8, 9);
  }, 'cut');

  // four days later: Mexico's environmental prosecutor
  const fPick = FOOT.use('crate', ev.prosecutor - 1, CH.c3.start, { from: 0, speed: 0.8 });
  add(ev.four - 0.3, (ctx, t) => {
    const t0 = ev.four - 0.3;
    KT.board(ctx, t);
    // torn calendar page, 13 -> 17
    const flip = clamp((t - t0 - 0.2) / 0.8), day = 13 + Math.min(4, Math.floor(flip * 5));
    const cp = pop(t, t0, 0.4), cx = 420, cy = 520;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.05); ctx.scale(cp, cp); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = C.paper; ctx.fillRect(-190, -220, 380, 440); ctx.restore();
    ctx.fillStyle = C.red; ctx.fillRect(-190, -220, 380, 90); txt(ctx, 'NOV 2026', 0, -158, { size: 40, w: 800, color: '#fff', align: 'center', fam: 'JBM' });
    txt(ctx, String(day), 0, 120, { size: 230, w: 800, color: C.ink, align: 'center' }); ctx.restore();
    KT.head(ctx, 'FOUR DAYS LATER', 90, 900, t, ev.four, { size: 70, out: ev.prosecutor - 0.2 });
    KT.print(ctx, fPick, 1240, 470, 900, 560, t, Wt('c2', 'mexico') - 0.1, { rot: 0.03, grade: 'bw', seed: 15, label: ILL });
    KT.tagR(ctx, 'PROFEPA', 840, 820, t, ev.prosecutor - 0.3, { size: 54 });
    KT.card(ctx, 820, 860, 860, t, ev.prosecutor - 0.1, { text: "Mexico's environmental prosecutor, on Playa Bagdad, collecting pieces.", size: 34, rot: 0.01, dy: 40 });
  }, 'paper');
})();
