// CASE FILE scenes, part 2: chapter 3 (THE BEACH) and chapter 4 (NOT OURS)
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE, KT = globalThis.KT, FOOT = globalThis.FOOT;
  const { clamp, lerp, ease } = U;
  const { W, H, io, pop, hit, R, txt } = K;
  const { C } = KT;
  const ev = S.ev, Wt = S.Wt, CH = S.CH;
  const SH = (globalThis.CF_SHOTS = globalThis.CF_SHOTS || []);
  const add = (at, draw, tin) => SH.push({ at, draw, in: tin });
  const ILL = 'NASA FOOTAGE · FLORIDA · ILLUSTRATIVE', ILLP = 'NASA PHOTO · FLORIDA · ILLUSTRATIVE';
  const fragDraw = (ctx, x, y, w, h) => { ctx.fillStyle = '#E4DED2'; ctx.fillRect(x, y, w, h); K.fragment(ctx, x + w / 2, y + h / 2 + 10, 0.92 * w / 980, { rot: -0.08, labelU: 1 }); };

  // ===== CHAPTER 3: THE BEACH =====
  const fWalk = FOOT.use('walk', CH.c3.start - 0.8, Wt('c3', 'they', 2), { from: 1, speed: 0.8 });
  add(CH.c3.start - 0.35, (ctx, t) => {
    const t0 = CH.c3.start - 0.35;
    KT.board(ctx, t);
    KT.print(ctx, fWalk, 1330, 500, 940, 580, t, t0, { rot: 0.025, grade: 'bw', seed: 21, label: ILL });
    KT.chapter(ctx, t, t0 + 0.1, 3, 'THE BEACH');
    KT.head(ctx, "THEY WEREN'T", 90, 360, t, Wt('c3', 'they', 1), { size: 92 });
    KT.head(ctx, 'THE FIRST', 90, 470, t, Wt('c3', 'the', 1), { size: 92 });
    KT.head(ctx, 'ONES THERE.', 90, 580, t, Wt('c3', 'ones'), { size: 92, color: C.red });
    KT.card(ctx, 110, 690, 640, t, ev.conibio - 0.25, { head: 'CONIBIO GLOBAL', text: 'A small local group, cleaning Playa Bagdad since late 2024.', size: 38, rot: -0.02 });
    KT.circle(ctx, 1330, 560, 440, 210, t, ev.conibio + 0.2, { dur: 0.55, seed: 4 });
  }, 'paper');

  add(Wt('c3', 'they', 2) - 0.3, (ctx, t) => {
    const t0 = Wt('c3', 'they', 2) - 0.3;
    KT.board(ctx, t);
    KT.print(ctx, 'bags', 1290, 470, 960, 620, t, t0, { rot: -0.02, grade: 'bw', seed: 23, z: 1.15, label: ILLP });
    KT.say(ctx, "THEY SAY THEY'VE PULLED", 90, 250, t, t0 + 0.3, { size: 34, w: 800, color: C.paper2, ls: 2 });
    const p = ease.outExpo(clamp((t - ev.ton + 0.1) / 0.4));
    if (p > 0) { ctx.save(); ctx.beginPath(); ctx.rect(60, 250, 900, 280); ctx.clip(); txt(ctx, '1 TON', 90, 480 + (1 - p) * 250, { size: 230, w: 800, color: C.paper, ls: -8 }); txt(ctx, '+', 90 + K.tw(ctx, '1 TON', 230, 800, 'sans', -8) + 10, 480 + (1 - p) * 250, { size: 230, w: 800, color: C.red }); ctx.restore(); }
    KT.say(ctx, 'of debris', 96, 560, t, Wt('c3', 'of', 1), { size: 44, w: 600, fam: 'serif', color: C.paper2 });
    KT.tagR(ctx, 'FROM 500 M OF SAND', 100, 680, t, ev.five - 0.05, { size: 50 });
    KT.tagR(ctx, 'PLASTIC', 960, 300, t, ev.plastic - 0.05, { size: 44, rot: -0.06 });
    KT.tagR(ctx, 'RUBBER', 1420, 560, t, ev.rubber - 0.05, { size: 44, rot: 0.05 });
    KT.tagR(ctx, 'ADHESIVE', 1060, 760, t, ev.adhesive - 0.05, { size: 44, rot: -0.03 });
  }, 'push');

  add(Wt('c3', 'more', 2) - 0.3, (ctx, t) => {
    const t0 = Wt('c3', 'more', 2) - 0.3;
    KT.board(ctx, t);
    const N = 1500, cols = 75, fill = io(t, ev.fifteen - 0.1, 1.6, ease.inOutQuad);
    for (let i = 0; i < N * fill; i++) { const c = i % cols, r = Math.floor(i / cols); ctx.fillStyle = R(i, 7) < 0.12 ? C.red : 'rgba(238,231,216,0.85)'; ctx.fillRect(200 + c * 20.5, 330 + r * 30, 13, 20); }
    globalThis.Data.counter(ctx, { x: W / 2, y: 260, from: 0, to: 1500, t, t0: ev.fifteen - 0.1, t1: ev.fifteen + 1.5, size: 150, color: C.paper, align: 'center', fam: 'Inter', weight: 800, suffix: '+' });
    KT.mono(ctx, 'PIECES', W / 2 + 330, 250, t, ev.fifteen + 0.3, { size: 30, color: C.red });
    KT.print(ctx, 'cleanup', W / 2, 640, 900, 560, t, ev.volunteers - 0.2, { rot: 0.03, grade: 'bw', seed: 25, label: ILLP });
    KT.tagR(ctx, 'VOLUNTEERS, WITH BAGS', W / 2, 990, t, ev.volunteers, { size: 50, align: 'center' });
  }, 'whip');

  add(Wt('c3', 'they', 4) - 0.3, (ctx, t) => {
    const t0 = Wt('c3', 'they', 4) - 0.3;
    KT.full(ctx, 'sand', t, t0, t0 + 3, { grade: 'bwd', from: [1.05, 0.5, 0.5], to: [1.15, 0.5, 0.6] });
    KT.say(ctx, "They've also found", W / 2, 470, t, t0 + 0.3, { size: 56, w: 600, fam: 'serif', color: C.paper2, align: 'center' });
    KT.say(ctx, 'dead turtles and dolphins.', W / 2, 590, t, ev.dead, { size: 86, w: 600, fam: 'serif', color: C.paper, align: 'center' });
    KT.credit(ctx, ILLP, t, t0);
  }, 'fade');

  add(ev.honest - 0.6, (ctx, t) => {
    const t0 = ev.honest - 0.6;
    KT.board(ctx, t);
    KT.head(ctx, "HERE'S THE HONEST PART.", W / 2, 560, t, Wt('c3', 'here'), { size: 96, align: 'center', out: ev.nobody - 0.2 });
    if (t > ev.nobody - 0.25) {
      KT.card(ctx, 560, 120, 800, t, ev.nobody - 0.25, { head: 'CAUSE OF DEATH', text: 'Nobody has proven what killed them.', size: 46, rot: -0.01, dy: 40 });
      KT.stampR(ctx, 'NOT PROVEN', 1340, 300, t, Wt('c3', 'killed'), { size: 64, rot: -0.12 });
      const who = [['the volunteers.', ev.notV], ['the government.', ev.notG], ['SpaceX.', ev.notS]];
      who.forEach(([s, a], i) => { const x = 150 + i * 560; KT.card(ctx, x, 520, 500, t, a - 0.1, { text: 'Not ' + s, size: 52, rot: (i - 1) * 0.03, dy: 50 }); });
    }
  }, 'push');

  const fHatch = FOOT.use('hatch', ev.every - 1, CH.c4.start, { from: 0.2, speed: 0.7, freeze: ev.past - 0.1 });
  add(ev.every - 0.55, (ctx, t) => {
    const t0 = ev.every - 0.55, tp = ev.past - 0.15;
    const k = ease.inOutCubic(clamp((t - tp) / 0.6));
    if (k < 1) { ctx.save(); ctx.globalAlpha = 1 - k; KT.full(ctx, fHatch, t, t0, tp, { grade: 'bw', from: [1.05, 0.5, 0.5], to: [1.2, 0.5, 0.4] }); ctx.restore(); }
    if (k > 0) {
      ctx.save(); ctx.globalAlpha = k; KT.board(ctx, t); ctx.restore();
      KT.print(ctx, 'kemps_release', 600, 520, 820, 500, t, tp + 0.1, { rot: -0.03, grade: 'bw', seed: 31, label: "KEMP'S RIDLEY · NASA PHOTO · ILLUSTRATIVE" });
      KT.print(ctx, fragDraw, 1440, 470, 620, 400, t, tp + 0.3, { rot: 0.04, grade: 'none', seed: 32, label: 'EXHIBIT A' });
      KT.string(ctx, [760, 450], [1300, 420], t, ev.parts3 - 0.3);
      KT.tagR(ctx, 'ROCKET PARTS', 1440, 790, t, Wt('c3', 'rocket') - 0.05, { size: 50, align: 'center' });
    }
    if (k < 1) KT.say(ctx, 'Every year, baby turtles crawl from their nests to the sea.', 90, 980, t, ev.every, { size: 52, w: 600, fam: 'serif', color: C.cream, shadow: 14, out: tp, alpha: 1 - k });
    KT.cap(ctx, 'Now some crawl past rocket parts to get there.', 90, 1000, t, Wt('c3', 'now'), { size: 46 });
  }, 'fade');

  // ===== CHAPTER 4: NOT OURS =====
  const CL = [
    ["It says it hasn't been conclusively shown that the debris on Mexican beaches came from its rockets.", Wt('c4', 'it', 1), 'conclusively shown'],
    ['It says its materials pose no chemical or toxic risk.', Wt('c4', 'it', 4), 'no chemical or'],
    ['It says its own recovery efforts were slowed down by people trespassing.', Wt('c4', 'it', 6), 'people trespassing.'],
    ["It says it's ready to help if Mexico asks.", Wt('c4', 'it', 8), 'ready to help'],
  ];
  const fCrew = FOOT.use('crew', CL[2][1] - 0.6, CL[3][1] + 0.5, { from: 0.5 });
  add(CH.c4.start - 0.3, (ctx, t) => {
    const t0 = CH.c4.start - 0.3;
    KT.board(ctx, t);
    KT.chapter(ctx, t, t0 + 0.1, 4, 'NOT OURS');
    KT.head(ctx, 'SO WHAT DOES', 90, 300, t, Wt('c4', 'so'), { size: 80, out: CL[0][1] - 0.3 });
    KT.head(ctx, 'SPACEX SAY?', 90, 400, t, Wt('c4', 'spacex'), { size: 80, color: C.red, out: CL[0][1] - 0.3 });
    // the statement sheet
    const p = ease.outCubic(clamp((t - t0 - 0.3) / 0.5)), sx = lerp(W + 100, 120, p);
    ctx.save(); ctx.translate(sx, 0); ctx.rotate(-0.01);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = C.paper; ctx.fillRect(0, 150, 1040, 860); ctx.restore();
    txt(ctx, 'SPACEX · PUBLIC STATEMENTS', 50, 220, { size: 26, w: 700, fam: 'JBM', color: C.grey, ls: 3 });
    ctx.fillStyle = C.ink; ctx.fillRect(50, 240, 940, 3);
    let y = 310;
    CL.forEach(([s, a, key], i) => {
      const ap = clamp((t - a + 0.1) / 0.25); if (t < a - 0.1) return;
      // wrap
      const lines = []; let cur = ''; for (const wd of s.split(' ')) { const tr = cur ? cur + ' ' + wd : wd; if (K.tw(ctx, tr, 40, 600, 'serif') > 860 && cur) { lines.push(cur); cur = wd; } else cur = tr; } lines.push(cur);
      txt(ctx, String(i + 1), 50, y, { size: 40, w: 800, color: C.red, alpha: ap });
      const times = KT.wt(a, s.split(' ').length); let wi = 0;
      lines.forEach((ln, li) => { const n = ln.split(' ').length; K.rise(ctx, ln, 100, y + li * 52, t, 0, { times: times.slice(wi, wi + n), size: 40, w: 600, fam: 'serif', color: C.ink, d: 0.3 }); wi += n; });
      // red highlight under the key phrase (on its line)
      const li = lines.findIndex((ln) => ln.includes(key)); if (li >= 0) { const pre = lines[li].slice(0, lines[li].indexOf(key)); const kx = 100 + K.tw(ctx, pre, 40, 600, 'serif'), kw = K.tw(ctx, key, 40, 600, 'serif'); const ki = s.split(' ').indexOf(key.split(' ').pop()); ctx.save(); ctx.globalCompositeOperation = 'multiply'; KT.highlight(ctx, kx - 4, y + li * 52 - 36, kw + 8, 48, t, (times[ki] ?? a + 2) + 0.3); ctx.restore(); }
      y += lines.length * 52 + 46;
    });
    ctx.restore();
    // evidence for each claim, on the right
    const act = CL.reduce((k, c, i) => (t >= c[1] - 0.1 ? i : k), -1);
    if (act === 0) { KT.print(ctx, fragDraw, 1560, 430, 520, 340, t, CL[0][1] + 0.2, { rot: 0.05, grade: 'none', seed: 41, out: CL[1][1] - 0.1 }); KT.stampR(ctx, '?', 1700, 640, t, ev.conclusively + 0.4, { size: 120, rot: 0.1 }); }
    if (act === 1) { KT.print(ctx, 'booster_side', 1560, 460, 520, 600, t, CL[1][1], { rot: -0.04, grade: 'bw', seed: 42, z: 1.1, label: 'NASA PHOTO · SPACEX HARDWARE' }); }
    if (act === 2) { KT.print(ctx, fCrew, 1560, 460, 560, 360, t, CL[2][1], { rot: 0.04, grade: 'bw', seed: 43, label: 'ILLUSTRATIVE' }); KT.tagR(ctx, 'TRESPASSING', 1560, 760, t, ev.trespassing1, { size: 52, align: 'center' }); }
    if (act === 3) { KT.stampR(ctx, 'IF ASKED', 1560, 480, t, Wt('c4', 'if') - 0.05, { size: 86, rot: -0.1 }); }
  }, 'push');

  const fSurfP = FOOT.use('surf', ev.president - 1.2, Wt('c4', 'so', 2) + 0.3, { speed: 0.5, from: 2 });
  add(ev.president - 0.75, (ctx, t) => {
    const t0 = ev.president - 0.75;
    KT.full(ctx, fSurfP, t, t0, t0 + 5, { grade: 'bwd', from: [1.08, 0.5, 0.5], to: [1.16, 0.45, 0.5] });
    KT.mono(ctx, "CLAUDIA SHEINBAUM · MEXICO'S PRESIDENT", 140, 320, t, ev.president - 0.6, { size: 28, color: C.paper2 });
    txt(ctx, '\u201C', 90, 560, { size: 260, w: 600, fam: 'serif', color: C.red, alpha: io(t, ev.contamination1 - 0.6, 0.3) });
    KT.say(ctx, 'There is', 220, 520, t, Wt('c4', 'there'), { size: 130, w: 600, fam: 'serif', color: C.paper });
    KT.say(ctx, 'contamination.\u201D', 220, 680, t, ev.contamination1, { size: 130, w: 600, fam: 'serif', color: C.paper });
    KT.under(ctx, 220, 1060, 710, t, ev.contamination1 + 0.4, { w: 9 });
    KT.credit(ctx, ILL, t, t0);
  }, 'fade');

  const fRel = FOOT.use('release', Wt('c4', 'so', 2) - 0.6, ev.printed, { from: 1 }), fCrew2 = FOOT.use('crew', Wt('c4', 'so', 2) - 0.6, ev.printed, { from: 2 });
  add(Wt('c4', 'so', 2) - 0.3, (ctx, t) => {
    const t0 = Wt('c4', 'so', 2) - 0.3, o = ease.outExpo(clamp((t - t0) / 0.5));
    // left: Mexico (case file)
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2 * o, H); ctx.clip(); KT.board(ctx, t);
    KT.print(ctx, fRel, W / 4, 540, 760, 500, t, t0 + 0.1, { rot: -0.02, grade: 'bw', seed: 51 });
    KT.mono(ctx, 'MEXICO', W / 4, 200, t, t0 + 0.2, { size: 34, align: 'center', ls: 8 });
    KT.stampR(ctx, 'CONTAMINATION', W / 4, 560, t, ev.contamination2 - 0.03, { size: 76, rot: -0.1 });
    ctx.restore();
    // right: United States (hazard sign)
    ctx.save(); ctx.beginPath(); ctx.rect(W - W / 2 * o, 0, W / 2, H); ctx.clip();
    KT.cover(ctx, KT.source(fCrew2, t), W / 2, 0, W / 2, H, 1.1, 0.5, 0.5);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(W / 2, 0, W / 2, H);
    KT.stripes(ctx, W / 2, 0, W / 2, 30, t); KT.stripes(ctx, W / 2, H - 30, W / 2, 30, -t);
    KT.mono(ctx, 'UNITED STATES', W * 0.75, 200, t, t0 + 0.3, { size: 34, align: 'center', ls: 8, color: '#fff' });
    KT.tagY(ctx, 'TRESPASSING', W * 0.75, 600, t, ev.trespassing2 - 0.03, { size: 96, align: 'center' });
    ctx.restore();
    ctx.fillStyle = C.red; ctx.fillRect(W / 2 - 4, 0, 8, H * o);
    KT.cap(ctx, 'So on one side of the border, the word is contamination.', 90, 1000, t, Wt('c4', 'so', 2), { size: 40, out: Wt('c4', 'other') - 0.5 });
    KT.cap(ctx, "On the other side, it's trespassing.", 1010, 1000, t, Wt('c4', 'other') - 0.3, { size: 40 });
    K.flashScreen(ctx, t, ev.contamination2, 0.25, 12); K.flashScreen(ctx, t, ev.trespassing2, 0.3, 12, '255,210,0');
  }, 'whip');

  add(ev.printed - 0.8, (ctx, t) => {
    const t0 = ev.printed - 0.8;
    KT.board(ctx, t);
    KT.print(ctx, fragDraw, 760, 520, 980, 620, t, t0, { rot: -0.02, grade: 'none', seed: 61, label: 'EXHIBIT A' });
    KT.circle(ctx, 760, 505, 260, 100, t, ev.printed - 0.1, { seed: 6 });
    KT.say(ctx, 'Some of the pieces have SpaceX printed on them.', 90, 120, t, t0 + 0.2, { size: 44, w: 600, fam: 'serif', color: C.paper, out: ev.sure - 1.3 });
    KT.card(ctx, 1260, 520, 560, t, Wt('c4', 'spacex', 3) - 0.2, { head: 'SPACEX SAYS', text: "It isn't sure they're SpaceX's.", size: 50, rot: 0.04, spoken: [Wt('c4', 'isn')] });
    KT.stampR(ctx, '?', 1700, 380, t, ev.sure, { size: 150, rot: 0.12 });
  }, 'push');

  add(Wt('c4', 'and', 2) - 0.3, (ctx, t) => {
    const t0 = Wt('c4', 'and', 2) - 0.3;
    KT.board(ctx, t);
    const p = ease.outCubic(clamp((t - t0) / 0.45));
    ctx.save(); ctx.translate(W / 2, 560 + (1 - p) * 120); ctx.rotate(-0.03); ctx.globalAlpha = p;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; ctx.fillStyle = '#D9B66E'; ctx.fillRect(-560, -380, 340, 90); ctx.fillRect(-560, -320, 1120, 680); ctx.restore();
    txt(ctx, "MEXICO'S GOVERNMENT", -480, -200, { size: 34, w: 700, fam: 'JBM', color: '#5A4314', ls: 4 });
    txt(ctx, 'Debris study', -480, -90, { size: 110, w: 600, fam: 'serif', color: C.ink });
    ctx.restore();
    KT.stampR(ctx, 'FINISHED · JULY 2025', W / 2 - 120, 700, t, ev.july - 0.05, { size: 52, rot: -0.05, color: C.ink, alpha: 0.85 });
    // sealed: red tape across, then NOT PUBLIC
    const tp = io(t, ev.public4 - 0.9, 0.35, ease.outExpo);
    if (tp > 0) { ctx.save(); ctx.translate(W / 2, 560); ctx.rotate(0.2); ctx.fillStyle = C.red; ctx.fillRect(-900, -36, 1800 * tp, 72); ctx.rotate(-0.4); ctx.fillRect(-900 + 1800 * (1 - tp), -36, 1800 * tp, 72); ctx.restore(); }
    KT.stampR(ctx, 'NOT PUBLIC', W / 2 + 330, 330, t, ev.public4 - 0.05, { size: 90, rot: 0.1 });
    KT.cap(ctx, 'Still not public.', 90, 1000, t, Wt('c4', 'still'), { size: 44 });
  }, 'paper');
})();
