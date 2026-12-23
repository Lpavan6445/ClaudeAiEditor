// Scenes: cold open + chapter 1 (THE NEIGHBOURS). Each scene: (ctx, t) => draws the full frame.
(function () {
  const U = globalThis.U, K = globalThis.K, M = globalThis.MAP, S = globalThis.SCORE;
  const { clamp, lerp, ease } = U;
  const { P, W, H, io, vis, pop, hit, R, txt, rise, stamp, label, chip, rr, circ, poly, lineP, arcPts, at } = K;
  const ev = S.ev, Wt = S.Wt, We = S.We;
  const SC = globalThis.SCN = globalThis.SCN || {};

  // side-view flat figure. bend: 0 upright .. 1 bent to the ground. arm: radians from straight down (+ = forward)
  function figure(ctx, x, y, s, o = {}) {
    const { bend = 0, arm = 0.2, walk = 0, shirt = P.teal, pants = '#2F3E55', skin = '#C68B5E', cap = P.orange, bag = null, hold = null, facing = -1 } = o;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * facing, s);
    const lw = Math.sin(walk) * 0.35;
    for (const [k, a] of [[0, lw], [1, -lw]]) { ctx.save(); ctx.translate(0, -120); ctx.rotate(a); rr(ctx, -13, 0, 26, 122, 12, k ? '#263447' : pants); ctx.restore(); }
    ctx.save(); ctx.translate(0, -120); ctx.rotate(bend * 1.25);
    rr(ctx, -30, -150, 60, 160, 26, shirt);
    circ(ctx, 6, -190, 34, skin);
    ctx.beginPath(); ctx.ellipse(4, -212, 38, 18, 0, Math.PI, 0); ctx.fillStyle = cap; ctx.fill(); rr(ctx, 20, -214, 40, 9, 4, cap);
    if (bag) { ctx.save(); ctx.translate(-26, -70); ctx.rotate(-bend * 1.25 + 0.05); rr(ctx, -40, 0, 56, 80, 14, bag); ctx.restore(); }
    ctx.save(); ctx.translate(0, -128); ctx.rotate(-arm + Math.sin(walk) * 0.3 * (1 - bend)); rr(ctx, -10, 0, 20, 118, 10, skin);
    if (hold) hold(ctx, 0, 122);
    ctx.restore();
    ctx.restore(); ctx.restore();
  }
  SC.figure = figure;

  // ---- 0a. a beach, a volunteer, a piece of plastic ----
  SC.beach0 = (ctx, t) => {
    const tp = ev.picks;
    ctx.save(); ctx.translate(-io(t, 0, 5, ease.linear) * 60, 0);
    K.sky(ctx, '#86C3DF', '#E9F3EF'); K.sun(ctx, 1500, 210, 70, t); K.cloud(ctx, 400 + t * 8, 220, 1.1); K.cloud(ctx, 1200 + t * 5, 160, 0.8, 0.7);
    K.beach(ctx, t, { horizon: 520, shore: 690 });
    // the piece on the sand
    const bendU = Math.min(io(t, tp - 0.55, 0.5, ease.inOutCubic), 1 - io(t, tp + 0.45, 0.6, ease.inOutCubic));
    const lifted = t > tp + 0.05;
    const wx = lerp(1500, 930, io(t, 0.2, tp - 0.7, ease.outCubic));
    const walk = t < tp - 0.5 ? t * 7 : 0;
    if (!lifted) K.fragment(ctx, 760, 905, 0.11, { rot: 0.4, labelU: 0 });
    figure(ctx, wx, 930, 1.05, { bend: bendU, arm: 0.15 + bendU * 0.55 + (lifted ? io(t, tp + 0.4, 0.6) * 1.0 : 0), walk, bag: '#2B2F35', facing: -1,
      hold: lifted ? (c, hx, hy) => K.fragment(c, hx, hy + 10, 0.09, { rot: 1.2, labelU: 0 }) : null });
    ctx.restore();
    label(ctx, 'A BEACH IN MEXICO', 120, 170, t, 1.1, { fg: P.ink });
    rise(ctx, 'A volunteer picks up a piece of plastic.', 120, 240, t, Wt('c0', 'volunteer'), { size: 52, w: 700, stagger: 0.09 });
  };
  // ---- 0b. the word on it, the bite marks, the turtle ----
  SC.close0 = (ctx, t) => {
    const t0 = Wt('c0', 'it', 1) - 0.4;
    K.bgGrad(ctx, '#E9D3A6', '#D9BC86');
    ctx.fillStyle = 'rgba(150,110,50,0.15)'; for (let i = 0; i < 260; i++) ctx.fillRect(R(i, 2) * W, R(i, 3) * H, 6, 4);
    const turtleIn = io(t, ev.turtle0 - 0.3, 1.2, ease.outCubic);
    const c = K.camKeys(t, [[t0, 960, 540, 1], [ev.bites - 0.9, 960, 540, 1], [ev.bites + 0.4, 1060, 760, 1.5], [ev.turtle0 - 0.4, 1070, 770, 1.6], [ev.turtle0 + 0.8, 820, 500, 0.72]]);
    ctx.save(); K.applyCam(ctx, c);
    K.fragment(ctx, 960, 540 + Math.sin(t * 0.8) * 6, 1.05 * (0.92 + 0.08 * io(t, t0, 1)), { rot: -0.06 + Math.sin(t * 0.5) * 0.02, labelU: io(t, ev.spacex0 - 0.05, 0.35, ease.outCubic), bites: clamp((t - ev.bites + 0.4) / 1.4) });
    if (turtleIn > 0) {
      const tx = lerp(-200, 560, turtleIn), ty = lerp(1350, 1000, turtleIn);
      K.turtle(ctx, tx, ty, 1.5, { rot: -0.35, t });
      const mouth = [tx + 150 * Math.cos(-0.35), ty + 150 * Math.sin(-0.35)];
      lineP(ctx, [mouth, [1080, 815]], P.orange, 6, io(t, ev.turtle0 + 0.4, 0.6), [14, 12]);
    }
    ctx.restore();
    K.flashScreen(ctx, t, ev.spacex0, 0.35, 12);
    label(ctx, 'PRINTED ON IT', 120, 150, t, t0 + 0.2, { out: ev.bites - 0.6 });
    label(ctx, 'MARKS ALONG THE EDGE', 120, 150, t, ev.bites - 0.4, { out: ev.turtle0 - 0.2, plate: true });
    chip(ctx, 'bites?', 1400, 330, t, ev.bites + 0.1, { bg: P.orange, size: 40, out: ev.turtle0 - 0.2 });
    label(ctx, 'THE VOLUNTEERS WHO FOUND IT SAY', 120, 150, t, ev.turtle0 - 0.1);
    rise(ctx, 'A sea turtle.', 120, 232, t, ev.turtle0, { size: 76, w: 800, fam: 'serif' });
  };
  // ---- 0c. the biggest rocket ever built (scale) ----
  SC.scale0 = (ctx, t) => {
    const t0 = ev.biggest - 1.0;
    K.bgGrad(ctx, '#EEF3F6', '#D7E3EA');
    const gy = 960;
    rr(ctx, -10, gy, W + 20, 200, 0, '#C9D4DC');
    // grid
    ctx.strokeStyle = 'rgba(40,60,90,0.08)'; ctx.lineWidth = 2; for (let y = gy; y > 80; y -= 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    const k = 6.6; // px per metre
    const grow = io(t, t0 + 0.2, 1.4, ease.outExpo);
    // statue of liberty 93 m silhouette
    const sl = io(t, t0 + 0.1, 0.8, ease.outBack);
    ctx.save(); ctx.translate(520, gy); ctx.scale(sl * 0.87, sl * 0.87);
    rr(ctx, -70, -300, 140, 300, 6, '#9FB1BE'); rr(ctx, -40, -560, 80, 270, 30, '#6FA39A'); circ(ctx, 0, -585, 28, '#6FA39A'); rr(ctx, 26, -680, 14, 120, 6, '#6FA39A'); circ(ctx, 33, -690, 16, P.gold);
    ctx.restore();
    txt(ctx, 'Statue of Liberty', 520, gy + 50, { size: 30, w: 700, color: P.ink2, align: 'center', alpha: sl });
    txt(ctx, '93 m', 380, gy - 93 * k + 20, { size: 34, w: 800, color: P.ink2, align: 'center', alpha: sl });
    // starship 121 m
    const sh = 121 * k;
    ctx.save(); ctx.beginPath(); ctx.rect(0, gy - sh * grow - 40, W, sh * grow + 40); ctx.clip();
    K.starship(ctx, 1100, gy, sh / 683, {});
    ctx.restore();
    lineP(ctx, [[1260, gy], [1260, gy - sh * grow]], P.orange, 6);
    lineP(ctx, [[1240, gy - sh * grow], [1280, gy - sh * grow]], P.orange, 6);
    globalThis.Data.counter(ctx, { x: 1300, y: gy - sh * grow + 20, from: 0, to: 121, t, t0: t0 + 0.2, t1: t0 + 1.6, size: 64, color: P.orange, align: 'left', fam: 'Inter', weight: 800, suffix: ' m' });
    // a person for scale
    K.person(ctx, 820, gy, 0.5, { color: P.ink });
    txt(ctx, 'you', 820, gy + 40, { size: 26, w: 700, color: P.ink2, align: 'center' });
    label(ctx, 'STARSHIP', 120, 170, t, t0 + 0.3);
    rise(ctx, 'The biggest rocket ever built.', 120, 245, t, ev.biggest - 0.1, { size: 58, w: 800 });
  };
  // ---- 0d. launched from Texas ----
  SC.launch0 = (ctx, t) => {
    const t0 = ev.launched - 0.25;
    const up = Math.max(0, t - t0);
    const [sx, sy] = K.shake(t, [[t0, 16, 2.2]]);
    ctx.save(); ctx.translate(sx, sy);
    K.sky(ctx, '#6FB1D6', '#F3E5C8');
    K.cloud(ctx, 300, 200, 1.2); K.cloud(ctx, 1500, 140, 0.9, 0.8);
    rr(ctx, -50, 900, W + 100, 300, 0, '#CDB98E');
    K.tower(ctx, 1080, 905, 0.95);
    const ry = 900 - 160 * up * up;
    K.smoke(ctx, 960, 900, t, t0, { n: 22, spread: 700, rise: 140, seed: 4, life: 2.4 });
    K.starship(ctx, 960, ry, 0.95, { flame: clamp(up * 3) * (0.9 + 0.1 * Math.sin(t * 40)), t });
    ctx.restore();
    label(ctx, 'LAUNCHED FROM', 120, 170, t, t0 + 0.1, { fg: P.ink });
    K.flagUS(ctx, 120, 205, 110);
    stamp(ctx, 'TEXAS', 400, 236, t, Wt('c0', 'texas'), { size: 92, w: 800, color: P.ink });
  };
  // ---- 0e. map: Texas -> Mexico, and the question ----
  SC.question0 = (ctx, t) => {
    const t0 = Wt('c0', 'and', 2) - 0.2;
    const cam = M.cam(t, [[t0, -95, 25.2, 150], [ev.who, -96.6, 25.9, 420], [ev.who + 3, -96.9, 25.95, 480]]);
    M.draw(ctx, cam, { hl: { Mexico: { color: P.mxLand, a: io(t, t0 + 0.4, 0.8) } }, t, borderU: 1 });
    const sb = M.proj(cam, -97.157, 25.997), bd = M.proj(cam, -97.15, 25.94);
    M.place(ctx, cam, -98.6, 27.2, 'TEXAS', t, t0, { size: 40 });
    M.place(ctx, cam, -98.7, 24.7, 'MEXICO', t, t0 + 0.3, { size: 40 });
    M.pin(ctx, cam, -97.157, 25.997, 'Launch site', t, t0 + 0.3, { color: P.ink, side: 'right', size: 28 });
    const pts = arcPts([sb[0], sb[1]], [bd[0] + 6, bd[1] + 8], 0, 2);
    // debris falling from the sky onto the Mexican beach
    for (let i = 0; i < 9; i++) { const a = io(t, t0 + 0.8 + i * 0.12, 0.9, ease.inQuad); if (a > 0) { const px = bd[0] + (R(i, 9) - 0.5) * 120, py = lerp(-60, bd[1] + (R(i, 10) - 0.3) * 40, a); K.debrisPiece(ctx, px, py, 0.35, R(i, 11) * 6 + t, i % 4); } }
    M.pin(ctx, cam, -97.15, 25.94, 'Mexican beach', t, t0 + 1.3, { color: P.orange, side: 'left', size: 28 });
    // the question
    const dim = io(t, ev.who - 0.25, 0.3);
    ctx.fillStyle = `rgba(14,22,36,${0.62 * dim})`; ctx.fillRect(0, 0, W, H);
    if (dim > 0) {
      const ws = ['Who', 'cleans', 'this', 'up?'], times = [ev.who, ev.cleans, Wt('c0', 'this', 1) > ev.cleans ? Wt('c0', 'this', 1) : ev.cleans + 0.25, ev.up0];
      const tt = [ev.who, ev.cleans, S.WORDS.words.c0.find((w) => w[1] > ev.cleans && /this/i.test(w[0]))?.[1] ?? ev.cleans + 0.25, ev.up0];
      rise(ctx, ws.join(' '), W / 2, H / 2 + 50, t, 0, { size: 150, w: 600, fam: 'serif', color: '#fff', align: 'center', times: tt, d: 0.35 });
    }
    rise(ctx, 'Mexico is now asking a simple question.', 120, 980, t, Wt('c0', 'mexico', 2), { size: 44, w: 700, color: P.ink, out: ev.who - 0.2 });
  };
  // ---- title ----
  SC.title = (ctx, t) => {
    const t0 = ev.title;
    K.bgGrad(ctx, '#F5EFE3', '#EADFCB');
    // a slow drift of the fragment behind the type
    ctx.save(); ctx.globalAlpha = 0.13; K.fragment(ctx, 1560, 900, 0.9, { rot: -0.2 + (t - t0) * 0.03, labelU: 1 }); ctx.restore();
    const L = 'Not Ours.';
    const p = io(t, t0, 0.7, ease.outExpo);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 300, W, 330); ctx.clip();
    txt(ctx, L, W / 2, 560 + (1 - p) * 300, { size: 230, w: 600, fam: 'serif', color: P.ink, align: 'center' });
    ctx.restore();
    const lu = io(t, t0 + 0.35, 0.7, ease.inOutCubic);
    rr(ctx, W / 2 - 300 * lu, 620, 600 * lu, 8, 4, P.orange);
    txt(ctx, 'MEXICO, SPACEX, AND THE BEACH IN BETWEEN', W / 2, 700, { size: 34, w: 800, ls: 6, color: P.ink2, align: 'center', alpha: io(t, t0 + 0.6, 0.6) });
  };

  // ================= CHAPTER 1: THE NEIGHBOURS =================
  function chapterCard(ctx, t, t0, n, name) { // small chapter tag top-left, used at chapter starts
    const a = io(t, t0, 0.4) * clamp((t0 + 3.2 - t) / 0.4);
    if (a <= 0) return;
    const w = K.tw(ctx, name, 40, 800, 'sans', 4);
    ctx.save(); ctx.globalAlpha *= a; rr(ctx, 100, 70, 126 + w, 74, 14, 'rgba(22,32,46,0.88)'); rr(ctx, 100, 70, 74, 74, 14, P.orange); ctx.restore();
    txt(ctx, String(n), 137, 124, { size: 44, w: 800, color: '#fff', align: 'center', alpha: a });
    txt(ctx, name, 196, 122, { size: 40, w: 800, ls: 4, color: '#fff', alpha: a });
  }
  SC.chapterCard = chapterCard;
  SC.tip1 = (ctx, t) => {
    const t0 = S.CH.c1.start - 0.3;
    const cam = M.cam(t, [[t0, -94, 27, 70], [t0 + 2.6, -97.35, 26.2, 360], [ev.starbase + 0.3, -97.17, 25.99, 2600], [ev.may, -97.17, 25.985, 2900]]);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: P.mxLand, a: 0.9 } } });
    M.place(ctx, cam, -99.2, 29.5, 'TEXAS', t, t0, { size: 46, out: t0 + 2.8 });
    M.place(ctx, cam, -100.2, 25.2, 'MEXICO', t, t0, { size: 46, out: t0 + 2.8 });
    M.place(ctx, cam, -97.35, 26.02, 'Rio Grande', t, t0 + 2.6, { italic: true, size: 30, color: '#1E5E82' });
    const sb = M.pin(ctx, cam, -97.157, 25.997, 'Starbase', t, ev.starbase, { color: P.ink, side: 'right', size: 46, sub: 'Texas' });
    // distance bracket: Starbase -> border
    const bu = io(t, Wt('c1', 'kilometres') - 0.2, 0.7);
    if (bu > 0) {
      const a = M.proj(cam, -97.165, 25.997), b = M.proj(cam, -97.165, 25.962);
      lineP(ctx, [[a[0] - 60, a[1]], [a[0] - 60, lerp(a[1], b[1], bu)]], P.orange, 6);
      lineP(ctx, [[a[0] - 78, a[1]], [a[0] - 42, a[1]]], P.orange, 6); if (bu > 0.98) lineP(ctx, [[b[0] - 78, b[1]], [b[0] - 42, b[1]]], P.orange, 6);
      txt(ctx, 'a few km', a[0] - 90, (a[1] + b[1]) / 2 + 12, { size: 40, w: 800, color: P.orange, halo: 'rgba(246,240,228,0.9)', align: 'right', alpha: bu });
      txt(ctx, 'MEXICAN BORDER', b[0] + 10, b[1] + 60, { size: 26, w: 800, ls: 3, color: P.red, halo: 'rgba(246,240,228,0.9)', alpha: io(t, Wt('c1', 'border') - 0.1, 0.4) });
    }
    chapterCard(ctx, t, t0 + 0.2, 1, 'THE NEIGHBOURS');
    rise(ctx, 'The southern tip of Texas.', 120, 990, t, Wt('c1', 'southern'), { size: 46, w: 700, color: P.ink, out: ev.starbase - 0.2 });
  };
  SC.city1 = (ctx, t) => {
    const t0 = Wt('c1', 'it', 1) - 0.3;
    K.sky(ctx, '#7DB8DA', '#F2E4C4');
    rr(ctx, -10, 760, W + 20, 400, 0, '#D8C597');
    rr(ctx, -10, 830, W + 20, 70, 0, '#5B6270'); for (let i = 0; i < 12; i++) rr(ctx, i * 200 - (t * 300 % 200), 860, 100, 10, 4, '#F2E9D0');
    // sign swings in on a hinge
    const p = pop(t, t0 + 0.1, 0.6);
    ctx.save(); ctx.translate(960, 760); ctx.scale(p, p);
    rr(ctx, -10, -60, 20, 120, 4, '#8A939C');
    rr(ctx, -330, -360, 660, 320, 26, '#1F6B45', '#fff', 10);
    txt(ctx, 'CITY OF', 0, -280, { size: 44, w: 800, ls: 6, color: '#fff', align: 'center' });
    txt(ctx, 'STARBASE', 0, -180, { size: 120, w: 800, color: '#fff', align: 'center' });
    txt(ctx, 'INCORPORATED', 0, -100, { size: 34, w: 700, ls: 6, color: '#CDE6D7', align: 'center' });
    ctx.restore();
    const c = pop(t, ev.may - 0.05, 0.5);
    ctx.save(); ctx.translate(1580, 420); ctx.rotate(0.06); ctx.scale(c, c); K.calendar(ctx, 0, 0, 1, 'MAY', '2025', '', { color: P.orange }); ctx.restore();
    rise(ctx, 'It became a city in May 2025.', 120, 180, t, t0 + 0.2, { size: 56, w: 800 });
  };
  SC.voters1 = (ctx, t) => {
    const t0 = Wt('c1', 'most') - 0.2;
    K.bgGrad(ctx, '#F4EEE2', '#E6DCC8');
    const cols = 14, rows = 5;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, a = pop(t, t0 + 0.02 * i, 0.4);
      const x = 300 + c * 95, y = 470 + r * 120;
      const sp = R(i, 77) < 0.82, flip = io(t, Wt('c1', 'work') - 0.1 + R(i, 78) * 0.5, 0.25);
      const col = sp ? (flip > 0.5 ? P.slate : '#A9A39A') : '#A9A39A';
      ctx.save(); ctx.translate(x, y); ctx.scale(a, a); K.person(ctx, 0, 0, 0.9, { color: col }); if (sp && flip > 0.5) { rr(ctx, -16, -52, 32, 16, 5, P.orange); } ctx.restore();
    }
    // ballot box
    const b = pop(t, ev.voted - 0.1, 0.5);
    ctx.save(); ctx.translate(1620, 330); ctx.scale(b, b);
    rr(ctx, -110, -80, 220, 170, 14, '#fff', P.ink, 6); rr(ctx, -60, -84, 120, 12, 6, P.ink);
    const v = (t - ev.voted) % 1.2; doc(ctx, 0, -120 + 70 * clamp(v / 0.6), 70, 90, { lines: 3, alpha: clamp(1 - v) });
    txt(ctx, 'VOTE', 0, 40, { size: 40, w: 800, ls: 4, color: P.ink, align: 'center' });
    ctx.restore();
    rise(ctx, 'Most people who voted to create it', 120, 170, t, t0, { size: 52, w: 800 });
    rise(ctx, 'work for SpaceX.', 120, 240, t, Wt('c1', 'work'), { size: 52, w: 800, color: P.orange });
    chip(ctx, 'SPACEX EMPLOYEES', 820, 1020, t, Wt('c1', 'spacex') + 0.2, { bg: P.slate, size: 26 });
  };
  function doc(ctx, x, y, w, h, o) { K.doc(ctx, x, y, w, h, o); }
  SC.pad1 = (ctx, t) => {
    const t0 = ev.tests1 - 0.9;
    K.sky(ctx, '#5E9DC7', '#EADCC0');
    rr(ctx, -10, 880, W + 20, 300, 0, '#CDBA8E');
    const pan = io(t, t0, 2.4, ease.inOutQuad);
    ctx.save(); ctx.translate(-pan * 120, 0);
    K.tower(ctx, 1420, 885, 1.1); K.starship(ctx, 1300, 885, 1.1, {});
    // venting
    for (let i = 0; i < 5; i++) { const ph = ((t * 0.6 + i / 5) % 1); ctx.save(); ctx.globalAlpha = 0.6 * (1 - ph); circ(ctx, 1270 - ph * 140, 640 - i * 60 - ph * 40, 18 + ph * 60, '#fff'); ctx.restore(); }
    ctx.restore();
    label(ctx, 'STARSHIP TEST SITE', 120, 170, t, t0 + 0.1);
    rise(ctx, 'The company tests Starship there.', 120, 245, t, t0 + 0.3, { size: 54, w: 800 });
  };
  SC.beachclose1 = (ctx, t) => {
    const t0 = Wt('c1', 'texas', 2) - 0.3;
    K.sky(ctx, '#86C3DF', '#EEF3EC');
    K.beach(ctx, t, { horizon: 470, shore: 640 });
    // road + gate
    rr(ctx, -10, 860, W + 20, 120, 0, '#5B6270');
    const g = io(t, ev.closed - 0.15, 0.45, ease.outBounce);
    ctx.save(); ctx.translate(560, 860); rr(ctx, -22, -150, 44, 150, 6, '#E9E4D8'); ctx.rotate(-Math.PI / 2 * (1 - g));
    for (let k = 0; k < 7; k++) rr(ctx, 0 + k * 110, -130, 110, 30, 0, k % 2 ? '#fff' : P.red);
    ctx.restore();
    const sg = pop(t, ev.closed + 0.1, 0.4);
    ctx.save(); ctx.translate(1300, 760); ctx.scale(sg, sg); rr(ctx, -260, -110, 520, 160, 14, P.red, '#fff', 8);
    txt(ctx, 'BEACH CLOSED', 0, -10, { size: 64, w: 800, color: '#fff', align: 'center' }); txt(ctx, 'FOR LAUNCHES', 0, 34, { size: 30, w: 800, ls: 5, color: '#FFE3D8', align: 'center' }); ctx.restore();
    // "a say": a key passes from Texas to the city
    const k1 = io(t, Wt('c1', 'say') - 0.3, 0.9, ease.inOutCubic);
    chip(ctx, 'STATE OF TEXAS', 300, 140, t, t0, { bg: P.us, size: 28, out: ev.closed + 3 });
    chip(ctx, 'CITY OF STARBASE', 1160, 140, t, t0 + 0.3, { bg: '#1F6B45', size: 28, out: ev.closed + 3 });
    if (k1 > 0 && k1 < 1.2) { const x = lerp(460, 980, k1), y = 150 - Math.sin(k1 * Math.PI) * 90; ctx.save(); ctx.translate(x, y); ctx.rotate(k1 * 6.3); circ(ctx, -22, 0, 20, null, P.gold, 9); rr(ctx, -4, -6, 60, 12, 4, P.gold); rr(ctx, 40, 4, 8, 16, 2, P.gold); ctx.restore(); }
    lineP(ctx, [[460, 150], [980, 150]], 'rgba(22,32,46,0.25)', 4, io(t, Wt('c1', 'say') - 0.3, 0.9), [10, 10]);
    rise(ctx, 'A say over when the public beach gets closed.', 120, 300, t, Wt('c1', 'say') - 0.05, { size: 46, w: 700 });
  };
  SC.bagdad1 = (ctx, t) => {
    const t0 = Wt('c1', 'on') - 0.3;
    const cam = M.cam(t, [[t0, -97.17, 25.99, 2900], [t0 + 1.6, -97.2, 25.92, 1700], [t0 + 4, -97.3, 25.6, 260]]);
    M.draw(ctx, cam, { t, hl: { Mexico: { color: P.mxLand, a: 1 } } });
    M.pin(ctx, cam, -97.157, 25.997, 'Starbase', t, t0 - 1, { color: P.ink, side: 'left', size: 34 });
    M.pin(ctx, cam, -97.15, 25.935, 'Playa Bagdad', t, ev.bagdad, { color: P.orange, side: 'right', size: 46, sub: 'Mexico' });
    M.place(ctx, cam, -98.4, 24.7, 'TAMAULIPAS', t, Wt('c1', 'tamaulipas') - 0.1, { size: 44, color: '#9A4B12' });
    rise(ctx, 'On the other side of the border:', 120, 990, t, t0 + 0.15, { size: 44, w: 700, color: P.ink });
  };
  SC.life1 = (ctx, t) => {
    const t0 = Wt('c1', 'beach', 2) - 0.3;
    // left: fishermen
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    K.sky(ctx, '#8CC6E2', '#F4E6CB'); K.seaBand(ctx, 560, t);
    K.boat(ctx, 480, 640, 1.4, t);
    label(ctx, 'FISHERMEN', 80, 160, t, ev.fishermen - 0.1, { fg: P.ink });
    ctx.restore();
    // right: nesting beach
    const rx = W / 2 + io(t, t0, 0.01) * 0;
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
    K.sky(ctx, '#F2B98C', '#F7E3C6'); K.seaBand(ctx, 440, t, { c1: '#5BA0B8', c2: '#3D7E99' });
    rr(ctx, W / 2 - 10, 560, W / 2 + 20, 600, 0, P.sand);
    const crawl = io(t, ev.endangered - 1.2, 2.2, ease.inOutQuad);
    const tx = lerp(1340, 1460, crawl), ty = lerp(620, 800, crawl);
    // tracks
    for (let i = 0; i < 14 * crawl; i++) { const u = i / 14; circ(ctx, lerp(1340, 1460, u) - 30, lerp(600, 800, u), 7, 'rgba(120,90,40,0.35)'); circ(ctx, lerp(1340, 1460, u) + 30, lerp(600, 800, u), 7, 'rgba(120,90,40,0.35)'); }
    // nest + eggs
    const ne = io(t, ev.eggs - 0.4, 0.4);
    if (ne > 0) { ctx.beginPath(); ctx.ellipse(1460, 920, 120 * ne, 46 * ne, 0, 0, 7); ctx.fillStyle = '#C9A86B'; ctx.fill(); for (let i = 0; i < 9; i++) { const e = pop(t, ev.eggs + i * 0.1, 0.3); circ(ctx, 1400 + (i % 5) * 30, 905 + Math.floor(i / 5) * 26, 13 * e, '#FBF6EA'); } }
    K.turtle(ctx, tx, ty, 1.0, { rot: Math.PI / 2 + 0.5, t: t * 0.6 });
    ctx.restore();
    lineP(ctx, [[W / 2, 0], [W / 2, H]], '#fff', 8);
    label(ctx, "KEMP'S RIDLEY SEA TURTLE", W / 2 + 80, 160, t, ev.endangered - 0.3, { fg: P.ink });
    rise(ctx, 'The most endangered sea turtle on Earth', W / 2 + 80, 232, t, ev.endangered - 0.2, { size: 40, w: 700 });
  };
  SC.two1 = (ctx, t) => {
    const t0 = ev.two - 0.25;
    // left: Starbase, USA   right: Playa Bagdad, Mexico
    const sp = io(t, t0, 0.5, ease.outExpo);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W / 2, H); ctx.clip();
    K.sky(ctx, '#5E9DC7', '#EADCC0'); rr(ctx, -10, 860, W, 300, 0, '#CDBA8E');
    const L = io(t, ev.launches1 - 0.1, 0.01);
    const up = Math.max(0, t - ev.launches1);
    K.tower(ctx, 460, 865, 0.66);
    K.smoke(ctx, 380, 865, t, ev.launches1, { n: 20, spread: 900, rise: 160, seed: 9, life: 3 });
    K.starship(ctx, 380, 865 - 120 * up * up, 0.66, { flame: clamp(up * 3), t });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(W / 2, 0, W / 2, H); ctx.clip();
    K.sky(ctx, '#8CC6E2', '#F4E6CB'); K.seaBand(ctx, 560, t); rr(ctx, W / 2 - 10, 720, W, 400, 0, P.sand);
    K.turtle(ctx, 1450, 880, 0.7, { rot: -Math.PI / 2, t: t * 0.4 });
    // smoke drifts across the border into Mexico
    const drift = io(t, ev.launches1 + 0.3, 2.5, ease.outQuad);
    if (drift > 0) { ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 8; i++) circ(ctx, W / 2 - 200 + drift * (500 + 200 * R(i, 5)), 760 + R(i, 6) * 120, 70 + 40 * R(i, 7), '#F2EFEA'); ctx.restore(); }
    ctx.restore();
    lineP(ctx, [[W / 2, 0], [W / 2, H]], P.red, 8, sp, [24, 16]);
    K.flagUS(ctx, 120, 110, 110); K.flagMX(ctx, W / 2 + 80, 110, 110, 3, t);
    txt(ctx, 'STARBASE, USA', 250, 160, { size: 34, w: 800, ls: 3, color: P.ink });
    txt(ctx, 'PLAYA BAGDAD, MEXICO', W / 2 + 210, 160, { size: 34, w: 800, ls: 3, color: P.ink });
    stamp(ctx, 'Two neighbours.', W / 2, 300, t, ev.two, { size: 96, w: 600, fam: 'serif', color: P.ink, alpha: clamp((ev.launches1 - 0.4 - t) / 0.3) });
    rise(ctx, 'One of them launches rockets.', W / 2, 320, t, Wt('c1', 'one', 1) > ev.two ? Wt('c1', 'one', 1) : ev.launches1 - 0.5, { size: 72, w: 600, fam: 'serif', align: 'center' });
  };
})();
